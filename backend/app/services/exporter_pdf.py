import io
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_pdf_timetable(config_info: dict, class_info: dict, grid_data: list) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        rightMargin=0.4*inch,
        leftMargin=0.4*inch,
        topMargin=0.4*inch,
        bottomMargin=0.4*inch
    )

    story = []
    styles = getSampleStyleSheet()

    # Title & Subtitle Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        alignment=1, # Center
        textColor=colors.HexColor('#1E293B')
    )

    sub_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        alignment=1,
        textColor=colors.HexColor('#475569')
    )

    cell_code_style = ParagraphStyle(
        'CellCode',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=10,
        alignment=1,
        textColor=colors.HexColor('#0F172A')
    )

    cell_sub_style = ParagraphStyle(
        'CellSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=7.5,
        leading=9,
        alignment=1,
        textColor=colors.HexColor('#475569')
    )

    inst_name = config_info.get("institution_name", "Engineering & Technology College").upper()
    dept_name = class_info.get("department_name", "ENGINEERING").upper()
    year_sec = f"{class_info.get('year', '')} ({class_info.get('section', '')})"
    semester = class_info.get("semester", "Sem 1")

    story.append(Paragraph(inst_name, title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph(f"DEPARTMENT OF {dept_name} — CLASS TIMETABLE ({year_sec} | {semester})", sub_style))
    story.append(Spacer(1, 10))

    days = config_info.get("working_days", ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"])
    periods_count = config_info.get("periods_per_day", 7)

    # Table Header Data
    table_data = []
    header_row = ["DAY / PERIOD"] + [f"Period {p}" for p in range(1, periods_count + 1)]
    table_data.append(header_row)

    # Grid mapping
    grid_map = {(item["day"], item["period_index"]): item for item in grid_data}

    table_styles = [
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#1E293B')),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('TOPPADDING', (0,0), (-1,0), 6),
    ]

    for r_idx, day_name in enumerate(days):
        row = [day_name]
        r_num = r_idx + 1

        # Style Day header column
        table_styles.append(('BACKGROUND', (0, r_num), (0, r_num), colors.HexColor('#F1F5F9')))
        table_styles.append(('FONTNAME', (0, r_num), (0, r_num), 'Helvetica-Bold'))
        table_styles.append(('TEXTCOLOR', (0, r_num), (0, r_num), colors.HexColor('#0F172A')))

        for p in range(1, periods_count + 1):
            c_num = p
            item = grid_map.get((day_name, p))
            if item and item.get("subject_code") != "FREE":
                s_code = item.get("subject_code", "")
                st_name = item.get("staff_name", "-")
                r_name = item.get("room_name", "-")
                s_type = item.get("subject_type", "theory")

                cell_content = [
                    Paragraph(f"<b>{s_code}</b>", cell_code_style),
                    Paragraph(f"{st_name}<br/>{r_name}", cell_sub_style)
                ]
                row.append(cell_content)

                if s_type == "lab":
                    table_styles.append(('BACKGROUND', (c_num, r_num), (c_num, r_num), colors.HexColor('#E0F2FE')))
                elif s_type == "elective":
                    table_styles.append(('BACKGROUND', (c_num, r_num), (c_num, r_num), colors.HexColor('#FEF3C7')))
                else:
                    table_styles.append(('BACKGROUND', (c_num, r_num), (c_num, r_num), colors.HexColor('#F8FAFC')))
            else:
                row.append(Paragraph("FREE", cell_sub_style))
                table_styles.append(('BACKGROUND', (c_num, r_num), (c_num, r_num), colors.HexColor('#FFFFFF')))

        table_data.append(row)

    # Column widths calculation: Total width ~ 10.8 inches
    col_width = (10.8 * inch) / (periods_count + 1)
    col_widths = [col_width] * (periods_count + 1)

    t = Table(table_data, colWidths=col_widths)
    t.setStyle(TableStyle(table_styles))
    story.append(t)

    story.append(Spacer(1, 15))
    footer_text = Paragraph("Effective Date: Immediate &nbsp;&nbsp;|&nbsp;&nbsp; Generated by Timetable Scheduler", cell_sub_style)
    story.append(footer_text)

    doc.build(story)
    return buffer.getvalue()
