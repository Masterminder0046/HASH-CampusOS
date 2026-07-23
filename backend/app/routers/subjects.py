from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Subject
from schemas import SubjectCreate, SubjectOut

router = APIRouter(prefix="/api/subjects", tags=["Subjects"])

@router.get("", response_model=List[SubjectOut])
def get_subjects(db: Session = Depends(get_db)):
    return db.query(Subject).all()

@router.post("", response_model=SubjectOut)
def create_subject(payload: SubjectCreate, db: Session = Depends(get_db)):
    existing = db.query(Subject).filter(Subject.code == payload.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Subject with code already exists.")

    subject = Subject(
        code=payload.code,
        name=payload.name,
        subject_type=payload.subject_type,
        weekly_hours=payload.weekly_hours,
        consecutive_periods=payload.consecutive_periods,
        preferred_room_type=payload.preferred_room_type
    )
    db.add(subject)
    db.commit()
    db.refresh(subject)
    return subject

@router.delete("/{subject_id}")
def delete_subject(subject_id: int, db: Session = Depends(get_db)):
    sub = db.query(Subject).filter(Subject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found.")
    db.delete(sub)
    db.commit()
    return {"message": "Subject deleted successfully."}

@router.put("/{subject_id}", response_model=SubjectOut)
def update_subject(subject_id: int, payload: SubjectCreate, db: Session = Depends(get_db)):
    sub = db.query(Subject).filter(Subject.id == subject_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subject not found.")
    
    # Check if new code conflicts with another subject
    existing = db.query(Subject).filter(Subject.code == payload.code, Subject.id != subject_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Subject with code already exists.")
        
    sub.code = payload.code
    sub.name = payload.name
    sub.subject_type = payload.subject_type
    sub.weekly_hours = payload.weekly_hours
    sub.consecutive_periods = payload.consecutive_periods
    sub.preferred_room_type = payload.preferred_room_type
    
    db.commit()
    db.refresh(sub)
    return sub
