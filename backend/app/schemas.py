from typing import List, Optional, Any
from pydantic import BaseModel

class BreakSlot(BaseModel):
    name: str
    after_period: int
    duration_mins: int

class InstitutionConfigSchema(BaseModel):
    id: Optional[int] = None
    institution_name: str = "Engineering & Technology College"
    working_days: List[str] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    periods_per_day: int = 7
    period_duration_mins: int = 50
    start_time: str = "09:00"
    break_slots: List[BreakSlot] = []

    class Config:
        from_attributes = True

class DepartmentBase(BaseModel):
    name: str
    code: str

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    id: int
    class Config:
        from_attributes = True

class AcademicClassBase(BaseModel):
    department_id: int
    year: str
    section: str
    semester: Optional[str] = "Sem 1"

class AcademicClassCreate(AcademicClassBase):
    pass

class AcademicClassOut(AcademicClassBase):
    id: int
    department_name: Optional[str] = None

    class Config:
        from_attributes = True

class StaffUnavailabilitySchema(BaseModel):
    day: str
    period_index: int

class StaffBase(BaseModel):
    name: str
    email: Optional[str] = None
    department_id: Optional[int] = None
    max_hours_per_week: int = 24
    max_hours_per_day: int = 5

class StaffCreate(StaffBase):
    unavailabilities: Optional[List[StaffUnavailabilitySchema]] = []

class StaffOut(StaffBase):
    id: int
    unavailabilities: List[StaffUnavailabilitySchema] = []
    department_name: Optional[str] = None

    class Config:
        from_attributes = True

class RoomBase(BaseModel):
    name: str
    building: str = "Main Block"
    capacity: int = 60
    room_type: str = "theory"

class RoomCreate(RoomBase):
    pass

class RoomOut(RoomBase):
    id: int
    class Config:
        from_attributes = True

class SubjectBase(BaseModel):
    code: str
    name: str
    subject_type: str = "theory"
    weekly_hours: int = 3
    consecutive_periods: int = 1
    preferred_room_type: str = "theory"

class SubjectCreate(SubjectBase):
    pass

class SubjectOut(SubjectBase):
    id: int
    class Config:
        from_attributes = True

class SubjectAllocationCreate(BaseModel):
    class_id: int
    subject_id: int
    staff_id: int
    room_id: Optional[int] = None
    extra_hours: int = 0

class SubjectAllocationOut(BaseModel):
    id: int
    class_id: int
    subject_id: int
    staff_id: int
    room_id: Optional[int] = None
    extra_hours: int = 0
    class_name: Optional[str] = None
    subject_name: Optional[str] = None
    subject_code: Optional[str] = None
    subject_type: Optional[str] = None
    weekly_hours: Optional[int] = None
    staff_name: Optional[str] = None
    room_name: Optional[str] = None

    class Config:
        from_attributes = True

class TimetableCell(BaseModel):
    class_id: int
    day: str
    period_index: int
    subject_id: Optional[int] = None
    subject_name: Optional[str] = None
    subject_code: Optional[str] = None
    subject_type: Optional[str] = None
    staff_id: Optional[int] = None
    staff_name: Optional[str] = None
    room_id: Optional[int] = None
    room_name: Optional[str] = None
    is_break: bool = False
    break_name: Optional[str] = None

class TimetableDraftOut(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    is_active: bool
    balance_score: float
    grid_data: List[TimetableCell]
    created_at: Any

    class Config:
        from_attributes = True

class GenerateRequest(BaseModel):
    num_drafts: int = 3

class CellEditPayload(BaseModel):
    draft_id: int
    class_id: int
    day: str
    period_index: int
    subject_id: Optional[int] = None
    staff_id: Optional[int] = None
    room_id: Optional[int] = None

class CellSwapPayload(BaseModel):
    draft_id: int
    class_id: int
    source_day: str
    source_period: int
    target_day: str
    target_period: int

class CellDuplicatePayload(BaseModel):
    draft_id: int
    class_id: int
    source_day: str
    source_period: int
    target_day: str
    target_period: int

