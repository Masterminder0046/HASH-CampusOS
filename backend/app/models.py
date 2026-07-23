import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Text, Float, DateTime
from sqlalchemy.orm import relationship
from database import Base

class InstitutionConfig(Base):
    __tablename__ = "institution_config"

    id = Column(Integer, primary_key=True, index=True)
    institution_name = Column(String, default="Engineering & Technology College")
    working_days = Column(Text, default=json.dumps(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]))
    periods_per_day = Column(Integer, default=7)
    period_duration_mins = Column(Integer, default=50)
    start_time = Column(String, default="09:00")
    break_slots = Column(Text, default=json.dumps([
        {"name": "Tea Break", "after_period": 2, "duration_mins": 15},
        {"name": "Lunch Break", "after_period": 4, "duration_mins": 45}
    ]))

    def get_working_days(self):
        return json.loads(self.working_days) if self.working_days else []

    def set_working_days(self, days_list):
        self.working_days = json.dumps(days_list)

    def get_break_slots(self):
        return json.loads(self.break_slots) if self.break_slots else []

    def set_break_slots(self, breaks_list):
        self.break_slots = json.dumps(breaks_list)


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    code = Column(String, unique=True, index=True, nullable=False)

    classes = relationship("AcademicClass", back_populates="department", cascade="all, delete-orphan")
    staff = relationship("Staff", back_populates="department", cascade="all, delete-orphan")


class AcademicClass(Base):
    __tablename__ = "academic_classes"

    id = Column(Integer, primary_key=True, index=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    year = Column(String, nullable=False)  # e.g., "1st Year", "2nd Year", "3rd Year", "4th Year"
    section = Column(String, nullable=False)  # e.g., "A", "B", "C"
    semester = Column(String, default="Sem 1")

    department = relationship("Department", back_populates="classes")
    allocations = relationship("SubjectAllocation", back_populates="academic_class", cascade="all, delete-orphan")


class Staff(Base):
    __tablename__ = "staff"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=True)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)
    max_hours_per_week = Column(Integer, default=24)
    max_hours_per_day = Column(Integer, default=5)

    department = relationship("Department", back_populates="staff")
    unavailabilities = relationship("StaffUnavailability", back_populates="staff", cascade="all, delete-orphan")
    allocations = relationship("SubjectAllocation", back_populates="staff")


class StaffUnavailability(Base):
    __tablename__ = "staff_unavailability"

    id = Column(Integer, primary_key=True, index=True)
    staff_id = Column(Integer, ForeignKey("staff.id"), nullable=False)
    day = Column(String, nullable=False)
    period_index = Column(Integer, nullable=False)  # 1-indexed

    staff = relationship("Staff", back_populates="unavailabilities")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    building = Column(String, default="Main Block")
    capacity = Column(Integer, default=60)
    room_type = Column(String, default="theory")  # "theory", "lab", "computer_lab", "workshop"

    allocations = relationship("SubjectAllocation", back_populates="room")


class Subject(Base):
    __tablename__ = "subjects"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, nullable=False, index=True)
    name = Column(String, nullable=False)
    subject_type = Column(String, default="theory")  # "theory", "lab", "elective"
    weekly_hours = Column(Integer, default=3)
    consecutive_periods = Column(Integer, default=1)  # 1 for theory, 2 for continuous labs
    preferred_room_type = Column(String, default="theory")

    allocations = relationship("SubjectAllocation", back_populates="subject", cascade="all, delete-orphan")


class SubjectAllocation(Base):
    __tablename__ = "subject_allocations"

    id = Column(Integer, primary_key=True, index=True)
    class_id = Column(Integer, ForeignKey("academic_classes.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    staff_id = Column(Integer, ForeignKey("staff.id"), nullable=False)
    room_id = Column(Integer, ForeignKey("rooms.id"), nullable=True)
    extra_hours = Column(Integer, default=0)

    academic_class = relationship("AcademicClass", back_populates="allocations")
    subject = relationship("Subject", back_populates="allocations")
    staff = relationship("Staff", back_populates="allocations")
    room = relationship("Room", back_populates="allocations")


class TimetableDraft(Base):
    __tablename__ = "timetable_drafts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=True)
    is_active = Column(Boolean, default=False)
    balance_score = Column(Float, default=100.0)
    grid_data = Column(Text, nullable=False)  # JSON string of schedule entries
    created_at = Column(DateTime, default=datetime.utcnow)

    def get_grid_data(self):
        return json.loads(self.grid_data) if self.grid_data else []

    def set_grid_data(self, data):
        self.grid_data = json.dumps(data)
