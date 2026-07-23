import io
import pandas as pd
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from models import Department, AcademicClass, Staff, Subject, Room, SubjectAllocation, StaffUnavailability

def generate_sample_excel_template() -> bytes:
    """Generates an Excel workbook with sample data sheets for Bulk Import."""
    output = io.BytesIO()
    with pd.ExcelWriter(output, engine='openpyxl') as writer:
        # Sheet 1: Departments
        df_depts = pd.DataFrame([
            {"Department Name": "Computer Science & Engineering", "Department Code": "CSE"},
            {"Department Name": "Electronics & Communication Engineering", "Department Code": "ECE"},
            {"Department Name": "Mechanical Engineering", "Department Code": "MECH"}
        ])
        df_depts.to_excel(writer, sheet_name='Departments', index=False)

        # Sheet 2: Academic Classes
        df_classes = pd.DataFrame([
            {"Department Code": "CSE", "Year": "1st Year", "Section": "A", "Semester": "Sem 1"},
            {"Department Code": "CSE", "Year": "2nd Year", "Section": "A", "Semester": "Sem 3"},
            {"Department Code": "ECE", "Year": "1st Year", "Section": "A", "Semester": "Sem 1"}
        ])
        df_classes.to_excel(writer, sheet_name='Classes', index=False)

        # Sheet 3: Staff
        df_staff = pd.DataFrame([
            {"Staff Name": "Dr. Alan Turing", "Email": "turing@college.edu", "Department Code": "CSE", "Max Hours/Week": 20, "Max Hours/Day": 4},
            {"Staff Name": "Prof. Ada Lovelace", "Email": "ada@college.edu", "Department Code": "CSE", "Max Hours/Week": 22, "Max Hours/Day": 5},
            {"Staff Name": "Dr. Claude Shannon", "Email": "shannon@college.edu", "Department Code": "ECE", "Max Hours/Week": 20, "Max Hours/Day": 4}
        ])
        df_staff.to_excel(writer, sheet_name='Staff', index=False)

        # Sheet 4: Rooms
        df_rooms = pd.DataFrame([
            {"Room Name": "LH-101", "Building": "Main Block", "Capacity": 60, "Room Type": "theory"},
            {"Room Name": "CS Lab 1", "Building": "IT Block", "Capacity": 35, "Room Type": "lab"},
            {"Room Name": "ECE Lab", "Building": "Electronics Block", "Capacity": 40, "Room Type": "lab"}
        ])
        df_rooms.to_excel(writer, sheet_name='Rooms', index=False)

        # Sheet 5: Subjects
        df_subjects = pd.DataFrame([
            {"Subject Code": "CS101", "Subject Name": "Data Structures", "Subject Type": "theory", "Weekly Hours": 4, "Consecutive Periods": 1, "Preferred Room Type": "theory"},
            {"Subject Code": "CS102L", "Subject Name": "Python Lab", "Subject Type": "lab", "Weekly Hours": 4, "Consecutive Periods": 2, "Preferred Room Type": "lab"},
            {"Subject Code": "EC101", "Subject Name": "Basic Electronics", "Subject Type": "theory", "Weekly Hours": 3, "Consecutive Periods": 1, "Preferred Room Type": "theory"}
        ])
        df_subjects.to_excel(writer, sheet_name='Subjects', index=False)

        # Sheet 6: Allocations
        df_allocs = pd.DataFrame([
            {"Department Code": "CSE", "Year": "1st Year", "Section": "A", "Subject Code": "CS101", "Staff Name": "Dr. Alan Turing", "Room Name": "LH-101"},
            {"Department Code": "CSE", "Year": "1st Year", "Section": "A", "Subject Code": "CS102L", "Staff Name": "Prof. Ada Lovelace", "Room Name": "CS Lab 1"},
            {"Department Code": "ECE", "Year": "1st Year", "Section": "A", "Subject Code": "EC101", "Staff Name": "Dr. Claude Shannon", "Room Name": "LH-101"}
        ])
        df_allocs.to_excel(writer, sheet_name='Allocations', index=False)

    return output.getvalue()


def process_bulk_excel_import(db: Session, file_contents: bytes) -> Dict[str, Any]:
    """Parses uploaded Excel file and populates database."""
    xls = pd.ExcelFile(io.BytesIO(file_contents))
    summary = {"departments_added": 0, "classes_added": 0, "staff_added": 0, "rooms_added": 0, "subjects_added": 0, "allocations_added": 0}

    # 1. Departments
    if "Departments" in xls.sheet_names:
        df = pd.read_excel(xls, "Departments")
        for _, row in df.iterrows():
            name = str(row.get("Department Name", "")).strip()
            code = str(row.get("Department Code", "")).strip()
            if name and code:
                existing = db.query(Department).filter((Department.code == code) | (Department.name == name)).first()
                if not existing:
                    dept = Department(name=name, code=code)
                    db.add(dept)
                    summary["departments_added"] += 1
        db.commit()

    # 2. Classes
    if "Classes" in xls.sheet_names:
        df = pd.read_excel(xls, "Classes")
        for _, row in df.iterrows():
            code = str(row.get("Department Code", "")).strip()
            year = str(row.get("Year", "")).strip()
            sec = str(row.get("Section", "")).strip()
            sem = str(row.get("Semester", "Sem 1")).strip()
            dept = db.query(Department).filter(Department.code == code).first()
            if dept and year and sec:
                existing = db.query(AcademicClass).filter(
                    AcademicClass.department_id == dept.id,
                    AcademicClass.year == year,
                    AcademicClass.section == sec
                ).first()
                if not existing:
                    cls = AcademicClass(department_id=dept.id, year=year, section=sec, semester=sem)
                    db.add(cls)
                    summary["classes_added"] += 1
        db.commit()

    # 3. Staff
    if "Staff" in xls.sheet_names:
        df = pd.read_excel(xls, "Staff")
        for _, row in df.iterrows():
            s_name = str(row.get("Staff Name", "")).strip()
            s_email = str(row.get("Email", "")).strip()
            code = str(row.get("Department Code", "")).strip()
            max_wk = int(row.get("Max Hours/Week", 24))
            max_dy = int(row.get("Max Hours/Day", 5))
            dept = db.query(Department).filter(Department.code == code).first()
            if s_name:
                existing = db.query(Staff).filter(Staff.name == s_name).first()
                if not existing:
                    st = Staff(name=s_name, email=s_email, department_id=dept.id if dept else None, max_hours_per_week=max_wk, max_hours_per_day=max_dy)
                    db.add(st)
                    summary["staff_added"] += 1
        db.commit()

    # 4. Rooms
    if "Rooms" in xls.sheet_names:
        df = pd.read_excel(xls, "Rooms")
        for _, row in df.iterrows():
            r_name = str(row.get("Room Name", "")).strip()
            bldg = str(row.get("Building", "Main Block")).strip()
            cap = int(row.get("Capacity", 60))
            r_type = str(row.get("Room Type", "theory")).strip().lower()
            if r_name:
                existing = db.query(Room).filter(Room.name == r_name).first()
                if not existing:
                    rm = Room(name=r_name, building=bldg, capacity=cap, room_type=r_type)
                    db.add(rm)
                    summary["rooms_added"] += 1
        db.commit()

    # 5. Subjects
    if "Subjects" in xls.sheet_names:
        df = pd.read_excel(xls, "Subjects")
        for _, row in df.iterrows():
            sub_code = str(row.get("Subject Code", "")).strip()
            sub_name = str(row.get("Subject Name", "")).strip()
            sub_type = str(row.get("Subject Type", "theory")).strip().lower()
            wk_hrs = int(row.get("Weekly Hours", 3))
            consec = int(row.get("Consecutive Periods", 1))
            pref_rm = str(row.get("Preferred Room Type", "theory")).strip().lower()
            if sub_code and sub_name:
                existing = db.query(Subject).filter(Subject.code == sub_code).first()
                if not existing:
                    sb = Subject(code=sub_code, name=sub_name, subject_type=sub_type, weekly_hours=wk_hrs, consecutive_periods=consec, preferred_room_type=pref_rm)
                    db.add(sb)
                    summary["subjects_added"] += 1
        db.commit()

    # 6. Allocations
    if "Allocations" in xls.sheet_names:
        df = pd.read_excel(xls, "Allocations")
        for _, row in df.iterrows():
            code = str(row.get("Department Code", "")).strip()
            year = str(row.get("Year", "")).strip()
            sec = str(row.get("Section", "")).strip()
            sub_code = str(row.get("Subject Code", "")).strip()
            s_name = str(row.get("Staff Name", "")).strip()
            r_name = str(row.get("Room Name", "")).strip()

            dept = db.query(Department).filter(Department.code == code).first()
            cls = db.query(AcademicClass).filter(AcademicClass.department_id == dept.id, AcademicClass.year == year, AcademicClass.section == sec).first() if dept else None
            sb = db.query(Subject).filter(Subject.code == sub_code).first()
            st = db.query(Staff).filter(Staff.name == s_name).first()
            rm = db.query(Room).filter(Room.name == r_name).first() if r_name else None

            if cls and sb and st:
                existing = db.query(SubjectAllocation).filter(
                    SubjectAllocation.class_id == cls.id,
                    SubjectAllocation.subject_id == sb.id,
                    SubjectAllocation.staff_id == st.id
                ).first()
                if not existing:
                    alloc = SubjectAllocation(class_id=cls.id, subject_id=sb.id, staff_id=st.id, room_id=rm.id if rm else None)
                    db.add(alloc)
                    summary["allocations_added"] += 1
        db.commit()

    return summary
