from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from fastapi.responses import Response, StreamingResponse
from sqlalchemy.orm import Session
import io

from database import get_db
from models import InstitutionConfig, AcademicClass, TimetableDraft
from services.importer import generate_sample_excel_template, process_bulk_excel_import
from services.exporter_docx import generate_docx_timetable
from services.exporter_pdf import generate_pdf_timetable

router = APIRouter(prefix="/api/io", tags=["Import / Export"])

@router.get("/template/excel")
def download_sample_template():
    content = generate_sample_excel_template()
    return StreamingResponse(
        io.BytesIO(content),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=Timetable_Bulk_Import_Template.xlsx"}
    )

@router.post("/import/excel")
async def bulk_import_excel(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith(('.xlsx', '.xls')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an Excel (.xlsx) file.")

    contents = await file.read()
    try:
        result = process_bulk_excel_import(db, contents)
        return {"message": "Bulk import completed successfully.", "summary": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process Excel import: {str(e)}")

@router.get("/export/docx/{class_id}")
def export_docx(class_id: int, draft_id: int = None, db: Session = Depends(get_db)):
    config = db.query(InstitutionConfig).first()
    cls = db.query(AcademicClass).filter(AcademicClass.id == class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Academic class not found.")

    if draft_id:
        draft = db.query(TimetableDraft).filter(TimetableDraft.id == draft_id).first()
    else:
        draft = db.query(TimetableDraft).filter(TimetableDraft.is_active == True).first()

    if not draft:
        raise HTTPException(status_code=404, detail="No active timetable draft found.")

    all_grid = draft.get_grid_data()
    class_grid = [item for item in all_grid if item["class_id"] == class_id]

    config_info = {
        "institution_name": config.institution_name if config else "Engineering College",
        "working_days": config.get_working_days() if config else [],
        "periods_per_day": config.periods_per_day if config else 7
    }

    class_info = {
        "department_name": cls.department.name if cls.department else "Engineering",
        "year": cls.year,
        "section": cls.section,
        "semester": cls.semester
    }

    docx_bytes = generate_docx_timetable(config_info, class_info, class_grid)
    filename = f"Timetable_{cls.year}_{cls.department.code}_{cls.section}.docx"

    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )

@router.get("/export/pdf/{class_id}")
def export_pdf(class_id: int, draft_id: int = None, db: Session = Depends(get_db)):
    config = db.query(InstitutionConfig).first()
    cls = db.query(AcademicClass).filter(AcademicClass.id == class_id).first()
    if not cls:
        raise HTTPException(status_code=404, detail="Academic class not found.")

    if draft_id:
        draft = db.query(TimetableDraft).filter(TimetableDraft.id == draft_id).first()
    else:
        draft = db.query(TimetableDraft).filter(TimetableDraft.is_active == True).first()

    if not draft:
        raise HTTPException(status_code=404, detail="No active timetable draft found.")

    all_grid = draft.get_grid_data()
    class_grid = [item for item in all_grid if item["class_id"] == class_id]

    config_info = {
        "institution_name": config.institution_name if config else "Engineering College",
        "working_days": config.get_working_days() if config else [],
        "periods_per_day": config.periods_per_day if config else 7
    }

    class_info = {
        "department_name": cls.department.name if cls.department else "Engineering",
        "year": cls.year,
        "section": cls.section,
        "semester": cls.semester
    }

    pdf_bytes = generate_pdf_timetable(config_info, class_info, class_grid)
    filename = f"Timetable_{cls.year}_{cls.department.code}_{cls.section}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )
