import sys
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add app to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

import models
from models import Base
from main import seed_initial_data
from solver.validator import pre_validate_timetable
from solver.scheduler import TimetableScheduler
from services.importer import generate_sample_excel_template, process_bulk_excel_import
from services.exporter_docx import generate_docx_timetable
from services.exporter_pdf import generate_pdf_timetable
from routers.timetable import swap_cells, duplicate_cell
from schemas import CellSwapPayload, CellDuplicatePayload

def test_full_pipeline():
    print("--- 1. Initializing In-Memory DB & Seed Data ---")
    test_engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(bind=test_engine)
    
    TestSession = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    db = TestSession()

    try:
        # Seed test data directly
        cfg = models.InstitutionConfig(
            institution_name="Imperial Institute of Engineering & Technology",
            working_days='["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]',
            periods_per_day=7
        )
        db.add(cfg)

        d1 = models.Department(name="Computer Science & Engineering", code="CSE")
        db.add(d1)
        db.commit()

        c1 = models.AcademicClass(department_id=d1.id, year="1st Year", section="A", semester="Sem 1")
        db.add(c1)
        db.commit()

        s1 = models.Staff(name="Dr. Alan Turing", department_id=d1.id, max_hours_per_week=20)
        s2 = models.Staff(name="Prof. Ada Lovelace", department_id=d1.id, max_hours_per_week=22)
        db.add_all([s1, s2])
        db.commit()

        r1 = models.Room(name="LH-101", room_type="theory")
        r2 = models.Room(name="CS Lab 1", room_type="lab")
        db.add_all([r1, r2])
        db.commit()

        sub1 = models.Subject(code="CS101", name="Data Structures", subject_type="theory", weekly_hours=4)
        sub2 = models.Subject(code="CS102L", name="Python Lab", subject_type="lab", weekly_hours=4, consecutive_periods=2, preferred_room_type="lab")
        db.add_all([sub1, sub2])
        db.commit()

        a1 = models.SubjectAllocation(class_id=c1.id, subject_id=sub1.id, staff_id=s1.id, room_id=r1.id)
        a2 = models.SubjectAllocation(class_id=c1.id, subject_id=sub2.id, staff_id=s2.id, room_id=r2.id)
        db.add_all([a1, a2])
        db.commit()

        print("--- 2. Running Pre-Validation Feasibility Check ---")
        val = pre_validate_timetable(db)
        print("Pre-validation status:", val)
        assert val["valid"] == True, f"Validation failed with errors: {val['errors']}"

        print("--- 3. Running OR-Tools Timetable Scheduler ---")
        scheduler = TimetableScheduler(db)
        drafts = scheduler.generate_drafts(num_drafts=3)
        assert len(drafts) > 0, "Scheduler should yield valid drafts"
        print(f"Successfully generated {len(drafts)} drafts:")
        for idx, d in enumerate(drafts):
            print(f"  - Draft {idx+1}: {d['name']} (Balance Score: {d['balance_score']}%)")

        print("--- 4. Verifying Hard Constraints on Active Grid ---")
        grid = drafts[0]["grid_data"]
        
        # Check Teacher Double Booking
        teacher_slots = {}
        room_slots = {}
        for item in grid:
            if item.get("subject_code") != "FREE":
                d = item["day"]
                p = item["period_index"]
                st_id = item["staff_id"]
                rm_id = item["room_id"]

                if st_id:
                    t_key = (st_id, d, p)
                    assert t_key not in teacher_slots, f"Teacher double-booked! Teacher ID {st_id} at {d} P{p}"
                    teacher_slots[t_key] = item

                if rm_id:
                    r_key = (rm_id, d, p)
                    assert r_key not in room_slots, f"Room double-booked! Room ID {rm_id} at {d} P{p}"
                    room_slots[r_key] = item

        print("SUCCESS: 0 Teacher Double-Bookings, 0 Room Collisions!")

        print("--- 5. Testing Cell Swap and Cell Duplicate Endpoints ---")
        draft_obj = models.TimetableDraft(name="Test Draft", description="Test", is_active=True, balance_score=95.0)
        draft_obj.set_grid_data(grid)
        db.add(draft_obj)
        db.commit()
        db.refresh(draft_obj)

        swap_res = swap_cells(CellSwapPayload(
            draft_id=draft_obj.id,
            class_id=c1.id,
            source_day="Monday",
            source_period=1,
            target_day="Monday",
            target_period=3
        ), db)
        assert swap_res["success"] == True, "Cell swap should succeed"
        print("Cell Swap Test: Success")

        dup_res = duplicate_cell(CellDuplicatePayload(
            draft_id=draft_obj.id,
            class_id=c1.id,
            source_day="Monday",
            source_period=3,
            target_day="Tuesday",
            target_period=1
        ), db)
        assert dup_res["success"] == True, "Cell duplicate should succeed"
        print("Cell Duplicate Test: Success")

        print("--- 6. Testing Word (.docx) Exporter ---")
        class_grid = [item for item in draft_obj.get_grid_data() if item["class_id"] == c1.id]
        config_info = {"institution_name": cfg.institution_name, "working_days": cfg.get_working_days(), "periods_per_day": cfg.periods_per_day}
        class_info = {"department_name": c1.department.name, "year": c1.year, "section": c1.section, "semester": c1.semester}

        docx_bytes = generate_docx_timetable(config_info, class_info, class_grid)
        assert len(docx_bytes) > 0, "Docx file should not be empty"
        print(f"Generated .docx file size: {len(docx_bytes)} bytes")

        print("--- 7. Testing PDF Exporter ---")
        pdf_bytes = generate_pdf_timetable(config_info, class_info, class_grid)
        assert len(pdf_bytes) > 0, "PDF file should not be empty"
        print(f"Generated .pdf file size: {len(pdf_bytes)} bytes")

        print("\n==========================================")
        print("ALL BACKEND & SCHEDULER TESTS PASSED 100%!")
        print("==========================================")

    finally:
        db.close()

if __name__ == "__main__":
    test_full_pipeline()
