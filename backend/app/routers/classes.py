from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Department, AcademicClass
from schemas import DepartmentCreate, DepartmentOut, AcademicClassCreate, AcademicClassOut

router = APIRouter(prefix="/api/classes", tags=["Departments & Classes"])

# Departments
@router.get("/departments", response_model=List[DepartmentOut])
def get_departments(db: Session = Depends(get_db)):
    return db.query(Department).all()

@router.post("/departments", response_model=DepartmentOut)
def create_department(payload: DepartmentCreate, db: Session = Depends(get_db)):
    existing = db.query(Department).filter((Department.code == payload.code) | (Department.name == payload.name)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Department with same code or name already exists.")
    dept = Department(name=payload.name, code=payload.code)
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept

@router.delete("/departments/{dept_id}")
def delete_department(dept_id: int, db: Session = Depends(get_db)):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")
    db.delete(dept)
    db.commit()
    return {"message": "Department deleted successfully."}

@router.put("/departments/{dept_id}", response_model=DepartmentOut)
def update_department(dept_id: int, payload: DepartmentCreate, db: Session = Depends(get_db)):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found.")
    
    existing = db.query(Department).filter(Department.code == payload.code, Department.id != dept_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Department code already exists.")
        
    dept.name = payload.name
    dept.code = payload.code
    db.commit()
    db.refresh(dept)
    return dept

# Classes
@router.get("", response_model=List[AcademicClassOut])
def get_classes(db: Session = Depends(get_db)):
    classes = db.query(AcademicClass).all()
    out = []
    for c in classes:
        out.append(AcademicClassOut(
            id=c.id,
            department_id=c.department_id,
            year=c.year,
            section=c.section,
            semester=c.semester,
            department_name=c.department.name if c.department else None
        ))
    return out

@router.post("", response_model=AcademicClassOut)
def create_class(payload: AcademicClassCreate, db: Session = Depends(get_db)):
    dept = db.query(Department).filter(Department.id == payload.department_id).first()
    if not dept:
        raise HTTPException(status_code=400, detail="Department does not exist.")
    
    existing = db.query(AcademicClass).filter(
        AcademicClass.department_id == payload.department_id,
        AcademicClass.year == payload.year,
        AcademicClass.section == payload.section
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Class already exists.")

    cls = AcademicClass(
        department_id=payload.department_id,
        year=payload.year,
        section=payload.section,
        semester=payload.semester
    )
    db.add(cls)
    db.commit()
    db.refresh(cls)
    return AcademicClassOut(
        id=cls.id,
        department_id=cls.department_id,
        year=cls.year,
        section=cls.section,
        semester=cls.semester,
        department_name=dept.name
    )

@router.delete("/{class_id}")
def delete_class(class_id: int, db: Session = Depends(get_db)):
    cls = db.query(AcademicClass).filter(AcademicClass.id == class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Class not found.")
    db.delete(cls)
    db.commit()
    return {"message": "Class deleted successfully."}

@router.put("/{class_id}", response_model=AcademicClassOut)
def update_class(class_id: int, payload: AcademicClassCreate, db: Session = Depends(get_db)):
    cls = db.query(AcademicClass).filter(AcademicClass.id == class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Class not found.")
        
    dept = db.query(Department).filter(Department.id == payload.department_id).first()
    if not dept:
        raise HTTPException(status_code=400, detail="Invalid department ID.")
        
    cls.department_id = payload.department_id
    cls.year = payload.year
    cls.section = payload.section
    cls.semester = payload.semester
    
    db.commit()
    db.refresh(cls)
    return AcademicClassOut(
        id=cls.id,
        department_id=cls.department_id,
        year=cls.year,
        section=cls.section,
        semester=cls.semester,
        department_name=dept.name
    )
