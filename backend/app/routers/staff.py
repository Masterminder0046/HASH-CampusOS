from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Staff, StaffUnavailability, Department
from schemas import StaffCreate, StaffOut, StaffUnavailabilitySchema

router = APIRouter(prefix="/api/staff", tags=["Staff"])

@router.get("", response_model=List[StaffOut])
def get_staff(db: Session = Depends(get_db)):
    staff_members = db.query(Staff).all()
    out = []
    for s in staff_members:
        unav = [StaffUnavailabilitySchema(day=u.day, period_index=u.period_index) for u in s.unavailabilities]
        out.append(StaffOut(
            id=s.id,
            name=s.name,
            email=s.email,
            department_id=s.department_id,
            max_hours_per_week=s.max_hours_per_week,
            max_hours_per_day=s.max_hours_per_day,
            unavailabilities=unav,
            department_name=s.department.name if s.department else None
        ))
    return out

@router.post("", response_model=StaffOut)
def create_staff(payload: StaffCreate, db: Session = Depends(get_db)):
    staff = Staff(
        name=payload.name,
        email=payload.email,
        department_id=payload.department_id,
        max_hours_per_week=payload.max_hours_per_week,
        max_hours_per_day=payload.max_hours_per_day
    )
    db.add(staff)
    db.commit()
    db.refresh(staff)

    if payload.unavailabilities:
        for u in payload.unavailabilities:
            un = StaffUnavailability(staff_id=staff.id, day=u.day, period_index=u.period_index)
            db.add(un)
        db.commit()
        db.refresh(staff)

    unav = [StaffUnavailabilitySchema(day=u.day, period_index=u.period_index) for u in staff.unavailabilities]
    return StaffOut(
        id=staff.id,
        name=staff.name,
        email=staff.email,
        department_id=staff.department_id,
        max_hours_per_week=staff.max_hours_per_week,
        max_hours_per_day=staff.max_hours_per_day,
        unavailabilities=unav,
        department_name=staff.department.name if staff.department else None
    )

@router.put("/{staff_id}/unavailability")
def update_unavailability(staff_id: int, unavailabilities: List[StaffUnavailabilitySchema], db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found.")

    db.query(StaffUnavailability).filter(StaffUnavailability.staff_id == staff_id).delete()
    for u in unavailabilities:
        un = StaffUnavailability(staff_id=staff_id, day=u.day, period_index=u.period_index)
        db.add(un)
    db.commit()
    return {"message": "Staff unavailability updated successfully."}

@router.delete("/{staff_id}")
def delete_staff(staff_id: int, db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found.")
    db.delete(staff)
    db.commit()
    return {"message": "Staff deleted successfully."}

@router.put("/{staff_id}", response_model=StaffOut)
def update_staff(staff_id: int, payload: StaffCreate, db: Session = Depends(get_db)):
    staff = db.query(Staff).filter(Staff.id == staff_id).first()
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found.")
        
    staff.name = payload.name
    staff.email = payload.email
    staff.department_id = payload.department_id
    staff.max_hours_per_week = payload.max_hours_per_week
    staff.max_hours_per_day = payload.max_hours_per_day
    
    db.commit()
    db.refresh(staff)
    
    unav = [StaffUnavailabilitySchema(day=u.day, period_index=u.period_index) for u in staff.unavailabilities]
    return StaffOut(
        id=staff.id,
        name=staff.name,
        email=staff.email,
        department_id=staff.department_id,
        max_hours_per_week=staff.max_hours_per_week,
        max_hours_per_day=staff.max_hours_per_day,
        unavailabilities=unav,
        department_name=staff.department.name if staff.department else None
    )
