from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import SubjectAllocation, AcademicClass, Subject, Staff, Room
from schemas import SubjectAllocationCreate, SubjectAllocationOut

router = APIRouter(prefix="/api/allocations", tags=["Subject Allocations"])

@router.get("", response_model=List[SubjectAllocationOut])
def get_allocations(db: Session = Depends(get_db)):
    allocs = db.query(SubjectAllocation).all()
    out = []
    for a in allocs:
        c_name = f"{a.academic_class.year} {a.academic_class.department.code} Sec {a.academic_class.section}" if a.academic_class and a.academic_class.department else "N/A"
        out.append(SubjectAllocationOut(
            id=a.id,
            class_id=a.class_id,
            subject_id=a.subject_id,
            staff_id=a.staff_id,
            room_id=a.room_id,
            extra_hours=a.extra_hours,
            class_name=c_name,
            subject_name=a.subject.name if a.subject else None,
            subject_code=a.subject.code if a.subject else None,
            subject_type=a.subject.subject_type if a.subject else None,
            weekly_hours=a.subject.weekly_hours if a.subject else None,
            staff_name=a.staff.name if a.staff else None,
            room_name=a.room.name if a.room else None
        ))
    return out

@router.post("", response_model=SubjectAllocationOut)
def create_allocation(payload: SubjectAllocationCreate, db: Session = Depends(get_db)):
    cls = db.query(AcademicClass).filter(AcademicClass.id == payload.class_id).first()
    sub = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    st = db.query(Staff).filter(Staff.id == payload.staff_id).first()
    rm = db.query(Room).filter(Room.id == payload.room_id).first() if payload.room_id else None

    if not cls or not sub or not st:
        raise HTTPException(status_code=400, detail="Class, Subject or Staff missing.")

    alloc = SubjectAllocation(
        class_id=payload.class_id,
        subject_id=payload.subject_id,
        staff_id=payload.staff_id,
        room_id=payload.room_id,
        extra_hours=payload.extra_hours
    )
    db.add(alloc)
    db.commit()
    db.refresh(alloc)

    c_name = f"{cls.year} {cls.department.code} Sec {cls.section}" if cls.department else "N/A"
    return SubjectAllocationOut(
        id=alloc.id,
        class_id=alloc.class_id,
        subject_id=alloc.subject_id,
        staff_id=alloc.staff_id,
        room_id=alloc.room_id,
        extra_hours=alloc.extra_hours,
        class_name=c_name,
        subject_name=sub.name,
        subject_code=sub.code,
        subject_type=sub.subject_type,
        weekly_hours=sub.weekly_hours,
        staff_name=st.name,
        room_name=rm.name if rm else None
    )

@router.delete("/{alloc_id}")
def delete_allocation(alloc_id: int, db: Session = Depends(get_db)):
    alloc = db.query(SubjectAllocation).filter(SubjectAllocation.id == alloc_id).first()
    if not alloc:
        raise HTTPException(status_code=404, detail="Allocation not found.")
    db.delete(alloc)
    db.commit()
    return {"message": "Allocation deleted successfully."}

@router.put("/{alloc_id}", response_model=SubjectAllocationOut)
def update_allocation(alloc_id: int, payload: SubjectAllocationCreate, db: Session = Depends(get_db)):
    alloc = db.query(SubjectAllocation).filter(SubjectAllocation.id == alloc_id).first()
    if not alloc:
        raise HTTPException(status_code=404, detail="Allocation not found.")
        
    cls = db.query(AcademicClass).filter(AcademicClass.id == payload.class_id).first()
    sub = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    st = db.query(Staff).filter(Staff.id == payload.staff_id).first()
    rm = db.query(Room).filter(Room.id == payload.room_id).first() if payload.room_id else None

    if not cls or not sub or not st:
        raise HTTPException(status_code=400, detail="Class, Subject or Staff missing.")
        
    alloc.class_id = payload.class_id
    alloc.subject_id = payload.subject_id
    alloc.staff_id = payload.staff_id
    alloc.room_id = payload.room_id
    alloc.extra_hours = payload.extra_hours
    
    db.commit()
    db.refresh(alloc)
    
    c_name = f"{cls.year} {cls.department.code} Sec {cls.section}" if cls.department else "N/A"
    return SubjectAllocationOut(
        id=alloc.id,
        class_id=alloc.class_id,
        subject_id=alloc.subject_id,
        staff_id=alloc.staff_id,
        room_id=alloc.room_id,
        extra_hours=alloc.extra_hours,
        class_name=c_name,
        subject_name=sub.name,
        subject_code=sub.code,
        subject_type=sub.subject_type,
        weekly_hours=sub.weekly_hours,
        staff_name=st.name,
        room_name=rm.name if rm else None
    )
