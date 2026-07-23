from typing import List, Dict, Any
from sqlalchemy.orm import Session
from models import InstitutionConfig, AcademicClass, SubjectAllocation, Staff, StaffUnavailability, Room

def pre_validate_timetable(db: Session) -> Dict[str, Any]:
    errors = []
    warnings = []

    config = db.query(InstitutionConfig).first()
    if not config:
        return {"valid": False, "errors": ["Institution configuration not found."], "warnings": []}

    working_days = config.get_working_days()
    num_days = len(working_days)
    periods_per_day = config.periods_per_day
    break_slots = config.get_break_slots()
    break_period_indices = {b["after_period"] for b in break_slots}
    
    # Active teaching periods per day
    active_periods_per_day = periods_per_day
    total_weekly_slots_per_class = active_periods_per_day * num_days

    classes = db.query(AcademicClass).all()
    allocations = db.query(SubjectAllocation).all()
    staff_members = db.query(Staff).all()
    rooms = db.query(Room).all()

    if not classes:
        errors.append("No academic classes found. Please add at least one year/section.")

    if not allocations:
        errors.append("No subject allocations found. Please assign subjects and staff to classes.")

    # Check 1: Per-Class Total Required Hours vs Available Slots
    for cls in classes:
        cls_allocations = [a for a in allocations if a.class_id == cls.id]
        total_req = sum((a.subject.weekly_hours + a.extra_hours) for a in cls_allocations if a.subject)
        
        dept_code = cls.department.code if cls.department else ""
        cls_name = f"{cls.year} {dept_code} Sec {cls.section}"

        if total_req > total_weekly_slots_per_class:
            errors.append(
                f"Class '{cls_name}' requires {total_req} hours/week, but only {total_weekly_slots_per_class} slots are available."
            )
        elif total_req == 0:
            warnings.append(f"Class '{cls_name}' has 0 subjects assigned.")

    # Check 2: Staff Load vs Staff Capacity & Unavailability
    for s in staff_members:
        s_allocations = [a for a in allocations if a.staff_id == s.id]
        total_staff_req = sum((a.subject.weekly_hours + a.extra_hours) for a in s_allocations if a.subject)
        
        unavail_count = db.query(StaffUnavailability).filter(StaffUnavailability.staff_id == s.id).count()
        available_slots = (total_weekly_slots_per_class * len(classes)) - unavail_count

        if total_staff_req > s.max_hours_per_week:
            warnings.append(
                f"Staff '{s.name}' assigned {total_staff_req} hrs/week, exceeding configured max of {s.max_hours_per_week} hrs/week."
            )
        
        if total_staff_req > (total_weekly_slots_per_class - unavail_count):
            errors.append(
                f"Staff '{s.name}' requires {total_staff_req} hours, but only {total_weekly_slots_per_class - unavail_count} slots are available after unavailability."
            )

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "warnings": warnings,
        "total_classes": len(classes),
        "total_allocations": len(allocations),
        "total_staff": len(staff_members),
        "weekly_slots_per_class": total_weekly_slots_per_class
    }
