import sys
import os

# Ensure app directory is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import json
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
import models

# Routers
from routers import config, classes, staff, subjects, rooms, allocations, timetable, import_export, dashboard

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Automated Timetable Generator API",
    description="Backend service powered by FastAPI & OR-Tools for automated school/college timetable scheduling.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(config.router)
app.include_router(classes.router)
app.include_router(staff.router)
app.include_router(subjects.router)
app.include_router(rooms.router)
app.include_router(allocations.router)
app.include_router(timetable.router)
app.include_router(import_export.router)
app.include_router(dashboard.router)

@app.on_event("startup")
def seed_initial_data():
    db = SessionLocal()
    try:
        # Seed default config if empty
        if not db.query(models.InstitutionConfig).first():
            cfg = models.InstitutionConfig(
                institution_name="Imperial Institute of Engineering & Technology",
                working_days=json.dumps(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]),
                periods_per_day=7,
                period_duration_mins=50,
                start_time="09:00",
                break_slots=json.dumps([
                    {"name": "Tea Break", "after_period": 2, "duration_mins": 15},
                    {"name": "Lunch Break", "after_period": 4, "duration_mins": 45}
                ])
            )
            db.add(cfg)

        # Seed sample department if empty
        if not db.query(models.Department).first():
            d1 = models.Department(name="Computer Science & Engineering", code="CSE")
            d2 = models.Department(name="Electronics & Communication", code="ECE")
            db.add_all([d1, d2])
            db.commit()

            c1 = models.AcademicClass(department_id=d1.id, year="1st Year", section="A", semester="Sem 1")
            c2 = models.AcademicClass(department_id=d1.id, year="2nd Year", section="A", semester="Sem 3")
            c3 = models.AcademicClass(department_id=d2.id, year="1st Year", section="A", semester="Sem 1")
            db.add_all([c1, c2, c3])
            db.commit()

            s1 = models.Staff(name="Dr. Alan Turing", email="alan@iiet.edu", department_id=d1.id, max_hours_per_week=20)
            s2 = models.Staff(name="Prof. Ada Lovelace", email="ada@iiet.edu", department_id=d1.id, max_hours_per_week=22)
            s3 = models.Staff(name="Dr. Claude Shannon", email="claude@iiet.edu", department_id=d2.id, max_hours_per_week=20)
            s4 = models.Staff(name="Dr. Margaret Hamilton", email="margaret@iiet.edu", department_id=d1.id, max_hours_per_week=20)
            db.add_all([s1, s2, s3, s4])
            db.commit()

            r1 = models.Room(name="LH-101", building="Main Block", capacity=60, room_type="theory")
            r2 = models.Room(name="LH-102", building="Main Block", capacity=60, room_type="theory")
            r3 = models.Room(name="CS Lab 1", building="IT Block", capacity=35, room_type="lab")
            r4 = models.Room(name="ECE Lab", building="Electronics Block", capacity=40, room_type="lab")
            db.add_all([r1, r2, r3, r4])
            db.commit()

            sub1 = models.Subject(code="CS101", name="Data Structures", subject_type="theory", weekly_hours=4, consecutive_periods=1, preferred_room_type="theory")
            sub2 = models.Subject(code="CS102L", name="Python Programming Lab", subject_type="lab", weekly_hours=4, consecutive_periods=2, preferred_room_type="lab")
            sub3 = models.Subject(code="CS103", name="Discrete Mathematics", subject_type="theory", weekly_hours=4, consecutive_periods=1, preferred_room_type="theory")
            sub4 = models.Subject(code="EC101", name="Basic Electronics", subject_type="theory", weekly_hours=3, consecutive_periods=1, preferred_room_type="theory")
            sub5 = models.Subject(code="CS201", name="Database Systems", subject_type="theory", weekly_hours=4, consecutive_periods=1, preferred_room_type="theory")
            db.add_all([sub1, sub2, sub3, sub4, sub5])
            db.commit()

            a1 = models.SubjectAllocation(class_id=c1.id, subject_id=sub1.id, staff_id=s1.id, room_id=r1.id)
            a2 = models.SubjectAllocation(class_id=c1.id, subject_id=sub2.id, staff_id=s2.id, room_id=r3.id)
            a3 = models.SubjectAllocation(class_id=c1.id, subject_id=sub3.id, staff_id=s4.id, room_id=r1.id)
            a4 = models.SubjectAllocation(class_id=c1.id, subject_id=sub4.id, staff_id=s3.id, room_id=r2.id)
            a5 = models.SubjectAllocation(class_id=c2.id, subject_id=sub5.id, staff_id=s1.id, room_id=r2.id)
            db.add_all([a1, a2, a3, a4, a5])
            db.commit()

    finally:
        db.close()

@app.get("/")
def read_root():
    return {"message": "Automated Timetable Generator API is running."}
