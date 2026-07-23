from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import TimetableDraft, Staff, Room, AcademicClass, InstitutionConfig

router = APIRouter(prefix="/api/dashboard", tags=["Admin Master Dashboard"])

@router.get("/master-grid")
def get_master_grid(draft_id: int = None, db: Session = Depends(get_db)):
    config = db.query(InstitutionConfig).first()
    if draft_id:
        draft = db.query(TimetableDraft).filter(TimetableDraft.id == draft_id).first()
    else:
        draft = db.query(TimetableDraft).filter(TimetableDraft.is_active == True).first()

    if not draft:
        return {"master_grid": [], "staff_matrix": [], "classes": []}

    grid = draft.get_grid_data()
    classes = db.query(AcademicClass).all()
    staff_list = db.query(Staff).all()
    days = config.get_working_days() if config else []
    periods_count = config.periods_per_day if config else 7

    classes_out = [
        {
            "id": c.id,
            "name": f"{c.year} {c.department.code} Sec {c.section}" if c.department else f"Class {c.id}",
            "department_id": c.department_id,
            "department_code": c.department.code if c.department else ""
        }
        for c in classes
    ]

    # Staff occupancy matrix: staff_id -> day -> period_index -> list of classes assigned
    staff_matrix = []
    for s in staff_list:
        s_schedule = {}
        for d in days:
            s_schedule[d] = {}
            for p in range(1, periods_count + 1):
                s_schedule[d][p] = []

        # Populate from grid
        for item in grid:
            if item.get("staff_id") == s.id and item.get("subject_code") != "FREE":
                d = item["day"]
                p = item["period_index"]
                c_id = item["class_id"]
                c_obj = next((c for c in classes_out if c["id"] == c_id), None)
                c_label = c_obj["name"] if c_obj else f"Class {c_id}"
                
                if d in s_schedule and p in s_schedule[d]:
                    s_schedule[d][p].append({
                        "class_id": c_id,
                        "class_name": c_label,
                        "subject_code": item.get("subject_code"),
                        "room_name": item.get("room_name")
                    })

        # Calculate collisions (if any array length > 1)
        collision_count = sum(
            1 for d in days for p in range(1, periods_count + 1) if len(s_schedule[d][p]) > 1
        )

        staff_matrix.append({
            "staff_id": s.id,
            "staff_name": s.name,
            "department_name": s.department.name if s.department else "-",
            "collision_count": collision_count,
            "schedule": s_schedule
        })

    return {
        "classes": classes_out,
        "grid_data": grid,
        "staff_matrix": staff_matrix,
        "days": days,
        "periods_per_day": periods_count
    }
