import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import InstitutionConfig
from schemas import InstitutionConfigSchema

router = APIRouter(prefix="/api/config", tags=["Configuration"])

@router.get("", response_model=InstitutionConfigSchema)
def get_config(db: Session = Depends(get_db)):
    config = db.query(InstitutionConfig).first()
    if not config:
        config = InstitutionConfig()
        db.add(config)
        db.commit()
        db.refresh(config)

    return InstitutionConfigSchema(
        id=config.id,
        institution_name=config.institution_name,
        working_days=config.get_working_days(),
        periods_per_day=config.periods_per_day,
        period_duration_mins=config.period_duration_mins,
        start_time=config.start_time,
        break_slots=config.get_break_slots()
    )

@router.put("", response_model=InstitutionConfigSchema)
def update_config(payload: InstitutionConfigSchema, db: Session = Depends(get_db)):
    config = db.query(InstitutionConfig).first()
    if not config:
        config = InstitutionConfig()
        db.add(config)

    config.institution_name = payload.institution_name
    config.set_working_days(payload.working_days)
    config.periods_per_day = payload.periods_per_day
    config.period_duration_mins = payload.period_duration_mins
    config.start_time = payload.start_time
    config.set_break_slots([b.dict() for b in payload.break_slots])

    db.commit()
    db.refresh(config)

    return InstitutionConfigSchema(
        id=config.id,
        institution_name=config.institution_name,
        working_days=config.get_working_days(),
        periods_per_day=config.periods_per_day,
        period_duration_mins=config.period_duration_mins,
        start_time=config.start_time,
        break_slots=config.get_break_slots()
    )
