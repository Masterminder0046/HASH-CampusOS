import json
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import TimetableDraft, Subject, Staff, Room, AcademicClass
from schemas import TimetableDraftOut, GenerateRequest, CellEditPayload, CellSwapPayload, CellDuplicatePayload
from solver.validator import pre_validate_timetable
from solver.scheduler import TimetableScheduler

router = APIRouter(prefix="/api/timetable", tags=["Timetable Engine"])

@router.get("/pre-validate")
def pre_validate(db: Session = Depends(get_db)):
    return pre_validate_timetable(db)

@router.post("/generate", response_model=List[TimetableDraftOut])
def generate_timetable(payload: GenerateRequest = GenerateRequest(), db: Session = Depends(get_db)):
    val = pre_validate_timetable(db)
    if not val["valid"]:
        raise HTTPException(status_code=400, detail={"message": "Feasibility pre-validation failed.", "errors": val["errors"]})

    scheduler = TimetableScheduler(db)
    draft_objs = scheduler.generate_drafts(num_drafts=payload.num_drafts)

    if not draft_objs:
        raise HTTPException(status_code=422, detail="Unable to satisfy timetable constraints. Try reducing hours or adding rooms/staff.")

    # Save to database
    saved_drafts = []
    # Clear existing drafts
    db.query(TimetableDraft).delete()

    for idx, d_data in enumerate(draft_objs):
        draft = TimetableDraft(
            name=d_data["name"],
            description=d_data["description"],
            is_active=(idx == 0),
            balance_score=d_data["balance_score"]
        )
        draft.set_grid_data(d_data["grid_data"])
        db.add(draft)
        db.commit()
        db.refresh(draft)

        saved_drafts.append(TimetableDraftOut(
            id=draft.id,
            name=draft.name,
            description=draft.description,
            is_active=draft.is_active,
            balance_score=draft.balance_score,
            grid_data=draft.get_grid_data(),
            created_at=draft.created_at
        ))

    return saved_drafts

@router.get("/drafts", response_model=List[TimetableDraftOut])
def get_drafts(db: Session = Depends(get_db)):
    drafts = db.query(TimetableDraft).all()
    out = []
    for d in drafts:
        out.append(TimetableDraftOut(
            id=d.id,
            name=d.name,
            description=d.description,
            is_active=d.is_active,
            balance_score=d.balance_score,
            grid_data=d.get_grid_data(),
            created_at=d.created_at
        ))
    return out

@router.put("/drafts/{draft_id}/active")
def set_active_draft(draft_id: int, db: Session = Depends(get_db)):
    drafts = db.query(TimetableDraft).all()
    found = False
    for d in drafts:
        if d.id == draft_id:
            d.is_active = True
            found = True
        else:
            d.is_active = False
    if not found:
        raise HTTPException(status_code=404, detail="Draft not found.")
    db.commit()
    return {"message": f"Draft {draft_id} activated successfully."}

@router.post("/cell-edit")
def edit_cell(payload: CellEditPayload, db: Session = Depends(get_db)):
    draft = db.query(TimetableDraft).filter(TimetableDraft.id == payload.draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")

    grid = draft.get_grid_data()
    
    # Target lookup
    sub = db.query(Subject).filter(Subject.id == payload.subject_id).first() if payload.subject_id else None
    st = db.query(Staff).filter(Staff.id == payload.staff_id).first() if payload.staff_id else None
    rm = db.query(Room).filter(Room.id == payload.room_id).first() if payload.room_id else None

    # Check staff/room collision across ALL classes in this slot
    conflicts = []
    if st:
        for item in grid:
            if item["day"] == payload.day and item["period_index"] == payload.period_index:
                if item["class_id"] != payload.class_id and item["staff_id"] == st.id:
                    cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                    cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                    conflicts.append(f"Staff '{st.name}' is already assigned to '{cls_name}' at {payload.day} Period {payload.period_index}.")

    if rm:
        for item in grid:
            if item["day"] == payload.day and item["period_index"] == payload.period_index:
                if item["class_id"] != payload.class_id and item["room_id"] == rm.id:
                    cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                    cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                    conflicts.append(f"Room '{rm.name}' is already occupied by '{cls_name}' at {payload.day} Period {payload.period_index}.")

    # Update cell in grid
    updated = False
    for item in grid:
        if item["class_id"] == payload.class_id and item["day"] == payload.day and item["period_index"] == payload.period_index:
            if sub:
                item["subject_id"] = sub.id
                item["subject_name"] = sub.name
                item["subject_code"] = sub.code
                item["subject_type"] = sub.subject_type
                item["staff_id"] = st.id if st else None
                item["staff_name"] = st.name if st else "-"
                item["room_id"] = rm.id if rm else None
                item["room_name"] = rm.name if rm else "-"
            else:
                item["subject_id"] = None
                item["subject_name"] = "Free Period"
                item["subject_code"] = "FREE"
                item["subject_type"] = "free"
                item["staff_id"] = None
                item["staff_name"] = "-"
                item["room_id"] = None
                item["room_name"] = "-"
            updated = True
            break

    if updated:
        draft.set_grid_data(grid)
        db.commit()

    return {
        "success": True,
        "conflicts": conflicts,
        "grid_data": grid
    }

@router.post("/cell-swap")
def swap_cells(payload: CellSwapPayload, db: Session = Depends(get_db)):
    draft = db.query(TimetableDraft).filter(TimetableDraft.id == payload.draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")

    grid = draft.get_grid_data()

    source_idx = None
    target_idx = None

    for idx, item in enumerate(grid):
        if item["class_id"] == payload.class_id:
            if item["day"] == payload.source_day and item["period_index"] == payload.source_period:
                source_idx = idx
            elif item["day"] == payload.target_day and item["period_index"] == payload.target_period:
                target_idx = idx

    if source_idx is None or target_idx is None:
        raise HTTPException(status_code=400, detail="Invalid source or target cell slot.")

    # Swap items data but keep their class_id, day, period_index metadata intact
    src_data = {k: v for k, v in grid[source_idx].items() if k not in ["class_id", "day", "period_index"]}
    tgt_data = {k: v for k, v in grid[target_idx].items() if k not in ["class_id", "day", "period_index"]}

    grid[source_idx].update(tgt_data)
    grid[target_idx].update(src_data)

    # Collision Check
    conflicts = []
    for cell_idx, day_val, period_val in [(source_idx, payload.source_day, payload.source_period), (target_idx, payload.target_day, payload.target_period)]:
        st_id = grid[cell_idx].get("staff_id")
        rm_id = grid[cell_idx].get("room_id")
        st_name = grid[cell_idx].get("staff_name")
        rm_name = grid[cell_idx].get("room_name")

        if st_id:
            for item in grid:
                if item["day"] == day_val and item["period_index"] == period_val:
                    if item["class_id"] != payload.class_id and item["staff_id"] == st_id:
                        cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                        cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                        conflicts.append(f"Staff '{st_name}' collision with '{cls_name}' at {day_val} Period {period_val}.")

        if rm_id:
            for item in grid:
                if item["day"] == day_val and item["period_index"] == period_val:
                    if item["class_id"] != payload.class_id and item["room_id"] == rm_id:
                        cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                        cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                        conflicts.append(f"Room '{rm_name}' collision with '{cls_name}' at {day_val} Period {period_val}.")

    draft.set_grid_data(grid)
    db.commit()

    return {
        "success": True,
        "conflicts": conflicts,
        "grid_data": grid
    }

@router.post("/cell-duplicate")
def duplicate_cell(payload: CellDuplicatePayload, db: Session = Depends(get_db)):
    draft = db.query(TimetableDraft).filter(TimetableDraft.id == payload.draft_id).first()
    if not draft:
        raise HTTPException(status_code=404, detail="Draft not found.")

    grid = draft.get_grid_data()

    source_item = None
    target_idx = None

    for idx, item in enumerate(grid):
        if item["class_id"] == payload.class_id:
            if item["day"] == payload.source_day and item["period_index"] == payload.source_period:
                source_item = item
            if item["day"] == payload.target_day and item["period_index"] == payload.target_period:
                target_idx = idx

    if not source_item or target_idx is None:
        raise HTTPException(status_code=400, detail="Invalid source or target cell slot.")

    # Copy source attributes to target
    src_data = {k: v for k, v in source_item.items() if k not in ["class_id", "day", "period_index"]}
    grid[target_idx].update(src_data)

    # Collision Check on target
    conflicts = []
    st_id = grid[target_idx].get("staff_id")
    rm_id = grid[target_idx].get("room_id")
    st_name = grid[target_idx].get("staff_name")
    rm_name = grid[target_idx].get("room_name")

    if st_id:
        for item in grid:
            if item["day"] == payload.target_day and item["period_index"] == payload.target_period:
                if item["class_id"] != payload.class_id and item["staff_id"] == st_id:
                    cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                    cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                    conflicts.append(f"Staff '{st_name}' collision with '{cls_name}' at {payload.target_day} Period {payload.target_period}.")

    if rm_id:
        for item in grid:
            if item["day"] == payload.target_day and item["period_index"] == payload.target_period:
                if item["class_id"] != payload.class_id and item["room_id"] == rm_id:
                    cls_obj = db.query(AcademicClass).filter(AcademicClass.id == item["class_id"]).first()
                    cls_name = f"{cls_obj.year} {cls_obj.department.code} Sec {cls_obj.section}" if cls_obj and cls_obj.department else f"Class {item['class_id']}"
                    conflicts.append(f"Room '{rm_name}' collision with '{cls_name}' at {payload.target_day} Period {payload.target_period}.")

    draft.set_grid_data(grid)
    db.commit()

    return {
        "success": True,
        "conflicts": conflicts,
        "grid_data": grid
    }
