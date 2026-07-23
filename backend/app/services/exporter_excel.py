import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

def generate_excel_timetable(config_info: dict, class_info: dict, grid_data: list, allocations_data: list = None) -> bytes:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Class Timetable"

    # Enable gridlines & Page setup
    ws.views.sheetView[0].showGridLines = True
    ws.page_setup.orientation = ws.ORIENTATION_LANDSCAPE
    ws.page_setup.paperSize = ws.PAPERSIZE_A4

    # Styles
    font_title = Font(name="Calibri", size=14, bold=True, color="1E293B")
    font_subtitle = Font(name="Calibri", size=9, color="475569")
    font_dept = Font(name="Calibri", size=11, bold=True, color="0F172A")
    font_meta = Font(name="Calibri", size=9.5, bold=True, color="1E293B")
    
    font_tbl_hdr = Font(name="Calibri", size=9.5, bold=True, color="FFFFFF")
    font_cell_bold = Font(name="Calibri", size=9.5, bold=True, color="0F172A")
    font_cell_sub = Font(name="Calibri", size=8, color="475569")
    
    fill_hdr = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    fill_break = PatternFill(start_color="FEF3C7", end_color="FEF3C7", fill_type="solid")
    fill_day_hdr = PatternFill(start_color="F1F5F9", end_color="F1F5F9", fill_type="solid")
    fill_lab = PatternFill(start_color="E0F2FE", end_color="E0F2FE", fill_type="solid")
    fill_free = PatternFill(start_color="F8FAFC", end_color="F8FAFC", fill_type="solid")

    align_center = Alignment(horizontal="center", vertical="center", wrap_text=True)
    align_left = Alignment(horizontal="left", vertical="center")

    thin_border_side = Side(border_style="thin", color="CBD5E1")
    thick_border_side = Side(border_style="medium", color="1E293B")
    cell_border = Border(left=thin_border_side, right=thin_border_side, top=thin_border_side, bottom=thin_border_side)
    hdr_border = Border(left=thin_border_side, right=thin_border_side, top=thick_border_side, bottom=thick_border_side)

    # 1. Header Information
    inst_name = config_info.get("institution_name", "ST. ANNE'S COLLEGE OF ENGINEERING AND TECHNOLOGY").upper()
    dept_name = class_info.get("department_name", "COMPUTER SCIENCE AND ENGINEERING").upper()

    ws.merge_cells("A1:K1")
    ws["A1"] = inst_name
    ws["A1"].font = font_title
    ws["A1"].alignment = align_center

    ws.merge_cells("A2:K2")
    ws["A2"] = "Approved by AICTE, New Delhi, Affiliated to Anna University, Chennai | Accredited by NAAC"
    ws["A2"].font = font_subtitle
    ws["A2"].alignment = align_center

    ws.merge_cells("A3:K3")
    ws["A3"] = "ANGUCHETTYPALAYAM, PANRUTI - 607 106."
    ws["A3"].font = font_subtitle
    ws["A3"].alignment = align_center

    ws.merge_cells("A4:K4")
    ws["A4"] = f"DEPARTMENT OF {dept_name}"
    ws["A4"].font = font_dept
    ws["A4"].alignment = align_center

    ws.row_dimensions[1].height = 22
    ws.row_dimensions[2].height = 15
    ws.row_dimensions[3].height = 15
    ws.row_dimensions[4].height = 18

    # Metadata Row (Row 5)
    year_sec = f"{class_info.get('year', '1st Year')} ({class_info.get('section', 'A')})"
    sem = class_info.get('semester', 'Sem 1')
    
    ws["A5"] = f"Class Room No.: LH-101"
    ws["A5"].font = font_meta
    ws["D5"] = f"Year/Semester: {year_sec} / {sem}"
    ws["D5"].font = font_meta
    ws["I5"] = f"Term: Aug 2025 - Dec 2025"
    ws["I5"].font = font_meta
    ws.row_dimensions[5].height = 20

    # 2. Timetable Grid Header (Row 6 & 7)
    days = config_info.get("working_days", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])
    periods_count = config_info.get("periods_per_day", 7)
    break_slots = config_info.get("break_slots", [
        {"name": "Tea Break", "after_period": 2, "duration_mins": 15},
        {"name": "Lunch Break", "after_period": 4, "duration_mins": 45}
    ])
    break_after_map = {b["after_period"]: b for b in break_slots}

    # Map columns
    # Col 1 (A) = Day
    col_idx = 1
    ws.cell(row=6, column=col_idx, value="Day").font = font_tbl_hdr
    ws.cell(row=6, column=col_idx).fill = fill_hdr
    ws.cell(row=6, column=col_idx).alignment = align_center
    ws.cell(row=6, column=col_idx).border = hdr_border
    
    ws.cell(row=7, column=col_idx, value="").font = font_tbl_hdr
    ws.cell(row=7, column=col_idx).fill = fill_hdr
    ws.cell(row=7, column=col_idx).alignment = align_center
    ws.cell(row=7, column=col_idx).border = hdr_border
    ws.merge_cells(start_row=6, start_column=col_idx, end_row=7, end_column=col_idx)
    col_idx += 1

    period_cols = {} # period_num -> col_index
    break_cols = {} # after_period -> col_index

    # Sample period timings
    period_timings = [
        "09.15 AM - 10.10 AM",
        "10.25 AM - 11.20 AM",
        "11.20 AM - 12.15 PM",
        "01.00 PM - 01.55 PM",
        "01.55 PM - 02.45 PM",
        "02.55 PM - 03.45 PM",
        "03.45 PM - 04.30 PM"
    ]

    for p in range(1, periods_count + 1):
        # Check if break before period p
        if (p - 1) in break_after_map and p > 1:
            b_info = break_after_map[p - 1]
            ws.cell(row=6, column=col_idx, value=b_info["name"].upper()).font = Font(name="Calibri", size=8, bold=True, color="B45309")
            ws.cell(row=6, column=col_idx).fill = fill_break
            ws.cell(row=6, column=col_idx).alignment = align_center
            ws.cell(row=6, column=col_idx).border = hdr_border
            
            ws.cell(row=7, column=col_idx, value="BREAK").font = Font(name="Calibri", size=8, bold=True, color="B45309")
            ws.cell(row=7, column=col_idx).fill = fill_break
            ws.cell(row=7, column=col_idx).alignment = align_center
            ws.cell(row=7, column=col_idx).border = hdr_border
            
            break_cols[p - 1] = col_idx
            col_idx += 1

        # Period Header
        timing_str = period_timings[p - 1] if p <= len(period_timings) else f"Period {p}"
        ws.cell(row=6, column=col_idx, value=timing_str).font = font_tbl_hdr
        ws.cell(row=6, column=col_idx).fill = fill_hdr
        ws.cell(row=6, column=col_idx).alignment = align_center
        ws.cell(row=6, column=col_idx).border = hdr_border

        ws.cell(row=7, column=col_idx, value=p).font = font_tbl_hdr
        ws.cell(row=7, column=col_idx).fill = fill_hdr
        ws.cell(row=7, column=col_idx).alignment = align_center
        ws.cell(row=7, column=col_idx).border = hdr_border

        period_cols[p] = col_idx
        col_idx += 1

    ws.row_dimensions[6].height = 24
    ws.row_dimensions[7].height = 18

    # Map grid_data by (day, period_index)
    grid_map = {(item["day"], item["period_index"]): item for item in grid_data}

    # Data Rows
    current_row = 8
    for day_name in days:
        ws.row_dimensions[current_row].height = 36
        
        # Day column
        c_cell = ws.cell(row=current_row, column=1, value=day_name)
        c_cell.font = font_cell_bold
        c_cell.fill = fill_day_hdr
        c_cell.alignment = align_center
        c_cell.border = cell_border

        # Fill break columns for this day
        for b_p, b_c in break_cols.items():
            b_cell = ws.cell(row=current_row, column=b_c, value="BREAK")
            b_cell.font = Font(name="Calibri", size=8, bold=True, color="B45309")
            b_cell.fill = fill_break
            b_cell.alignment = align_center
            b_cell.border = cell_border

        # Fill Period Columns
        for p in range(1, periods_count + 1):
            p_col = period_cols[p]
            p_cell = ws.cell(row=current_row, column=p_col)
            p_cell.border = cell_border
            p_cell.alignment = align_center

            item = grid_map.get((day_name, p))
            if item and item.get("subject_code") != "FREE":
                s_code = item.get("subject_code", "")
                s_name = item.get("subject_name", "")
                st_name = item.get("staff_name", "-")
                s_type = item.get("subject_type", "theory")

                p_cell.value = f"{s_code}\n({st_name})"
                p_cell.font = font_cell_bold

                if s_type == "lab":
                    p_cell.fill = fill_lab
                else:
                    p_cell.fill = PatternFill(start_color="FFFFFF", end_color="FFFFFF", fill_type="solid")
            else:
                p_cell.value = "FREE"
                p_cell.font = Font(name="Calibri", size=8.5, color="94A3B8")
                p_cell.fill = fill_free

        current_row += 1

    current_row += 1 # Empty spacing row

    # 3. Subject Key & Staff Legend Table
    ws.merge_cells(start_row=current_row, start_column=1, end_row=current_row, end_column=8)
    lbl_cell = ws.cell(row=current_row, column=1, value="SUBJECT & FACULTY ALLOCATION KEY")
    lbl_cell.font = Font(name="Calibri", size=10, bold=True, color="0F172A")
    current_row += 1

    # Key Table Header
    key_headers = ["S. No.", "Dept.", "Sub. Code", "Subject Name", "Acronym", "Staff Name"]
    key_widths = [8, 10, 12, 32, 10, 24]

    for h_idx, h_text in enumerate(key_headers, start=1):
        k_cell = ws.cell(row=current_row, column=h_idx, value=h_text)
        k_cell.font = font_tbl_hdr
        k_cell.fill = fill_hdr
        k_cell.alignment = align_center
        k_cell.border = hdr_border
    ws.row_dimensions[current_row].height = 20
    current_row += 1

    # Extract distinct subjects from grid_data
    seen_subs = {}
    for item in grid_data:
        s_code = item.get("subject_code")
        if s_code and s_code != "FREE" and s_code not in seen_subs:
            seen_subs[s_code] = {
                "dept": class_info.get("department_name", "CSE")[:3].upper(),
                "code": s_code,
                "name": item.get("subject_name", ""),
                "acronym": "".join(w[0] for w in item.get("subject_name", "").split()).upper()[:4],
                "staff": item.get("staff_name", "-")
            }

    s_no = 1
    for s_code, s_info in seen_subs.items():
        ws.row_dimensions[current_row].height = 18
        
        ws.cell(row=current_row, column=1, value=s_no).alignment = align_center
        ws.cell(row=current_row, column=2, value=s_info["dept"]).alignment = align_center
        ws.cell(row=current_row, column=3, value=s_info["code"]).alignment = align_center
        ws.cell(row=current_row, column=4, value=s_info["name"]).alignment = align_left
        ws.cell(row=current_row, column=5, value=s_info["acronym"]).alignment = align_center
        ws.cell(row=current_row, column=6, value=s_info["staff"]).alignment = align_left

        for col_c in range(1, 7):
            ws.cell(row=current_row, column=col_c).font = Font(name="Calibri", size=9, color="0F172A")
            ws.cell(row=current_row, column=col_c).border = cell_border

        s_no += 1
        current_row += 1

    current_row += 2

    # 4. Signatures Block
    ws.cell(row=current_row, column=1, value="PREPARED BY").font = Font(name="Calibri", size=9.5, bold=True)
    ws.cell(row=current_row, column=1).alignment = align_center

    ws.cell(row=current_row, column=4, value="VERIFIED BY").font = Font(name="Calibri", size=9.5, bold=True)
    ws.cell(row=current_row, column=4).alignment = align_center

    ws.cell(row=current_row, column=7, value="APPROVED BY").font = Font(name="Calibri", size=9.5, bold=True)
    ws.cell(row=current_row, column=7).alignment = align_center

    # Column Widths Optimization
    ws.column_dimensions['A'].width = 14
    for col_i in range(2, col_idx + 1):
        col_letter = get_column_letter(col_i)
        ws.column_dimensions[col_letter].width = 16

    buffer = io.BytesIO()
    wb.save(buffer)
    return buffer.getvalue()
