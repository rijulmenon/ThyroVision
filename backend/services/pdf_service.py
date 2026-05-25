import io
from datetime import datetime
from typing import Dict, Any, List

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY


RISK_COLORS = {
    "Normal": colors.HexColor("#16a34a"),
    "Mild": colors.HexColor("#ca8a04"),
    "Moderate": colors.HexColor("#ea580c"),
    "Severe": colors.HexColor("#dc2626"),
    "Urgent": colors.HexColor("#7c3aed"),
}

MARKER_STATUS_COLORS = {
    "normal": colors.HexColor("#16a34a"),
    "low": colors.HexColor("#2563eb"),
    "high": colors.HexColor("#dc2626"),
    "critical": colors.HexColor("#7c3aed"),
}


def generate_report_pdf(
    patient_name: str,
    analysis_type: str,
    result: Dict[str, Any],
    inputs: Dict[str, Any],
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2 * cm,
        leftMargin=2 * cm,
        topMargin=2 * cm,
        bottomMargin=2 * cm,
    )

    styles = getSampleStyleSheet()
    story = []

    # ── Header ──────────────────────────────────────────────────────────────
    header_style = ParagraphStyle(
        "Header",
        parent=styles["Title"],
        fontSize=24,
        textColor=colors.HexColor("#1e40af"),
        spaceAfter=4,
        alignment=TA_CENTER,
    )
    sub_header_style = ParagraphStyle(
        "SubHeader",
        parent=styles["Normal"],
        fontSize=11,
        textColor=colors.HexColor("#6b7280"),
        alignment=TA_CENTER,
        spaceAfter=2,
    )
    story.append(Paragraph("🩺 ThyroSense", header_style))
    story.append(Paragraph("AI-Powered Thyroid Health Screening Report", sub_header_style))
    story.append(HRFlowable(width="100%", thickness=2, color=colors.HexColor("#1e40af")))
    story.append(Spacer(1, 0.4 * cm))

    # ── Patient Info ─────────────────────────────────────────────────────────
    section_style = ParagraphStyle(
        "Section",
        parent=styles["Heading2"],
        fontSize=13,
        textColor=colors.HexColor("#1e40af"),
        spaceBefore=12,
        spaceAfter=6,
    )
    normal_style = ParagraphStyle(
        "Body",
        parent=styles["Normal"],
        fontSize=10,
        leading=16,
    )
    bold_style = ParagraphStyle(
        "Bold",
        parent=styles["Normal"],
        fontSize=10,
        fontName="Helvetica-Bold",
    )

    story.append(Paragraph("Patient Information", section_style))
    info_data = [
        ["Patient Name:", patient_name],
        ["Report Date:", datetime.now().strftime("%B %d, %Y at %I:%M %p")],
        ["Analysis Type:", "Symptom Analysis" if analysis_type == "symptoms" else "Blood Report Analysis"],
    ]
    info_table = Table(info_data, colWidths=[4 * cm, 12 * cm])
    info_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 0.3 * cm))

    # ── Risk Summary ─────────────────────────────────────────────────────────
    risk_level = result.get("risk_level", "Unknown")
    confidence = result.get("confidence", 0)
    condition = result.get("condition", "Unknown")
    risk_color = RISK_COLORS.get(risk_level, colors.grey)

    story.append(Paragraph("Risk Assessment Summary", section_style))

    risk_data = [
        ["Risk Level", "Condition", "Confidence"],
        [risk_level, condition.title(), f"{confidence}%"],
    ]
    risk_table = Table(risk_data, colWidths=[5.3 * cm, 5.3 * cm, 5.3 * cm])
    risk_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 11),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#eff6ff")]),
        ("TEXTCOLOR", (0, 1), (0, 1), risk_color),
        ("FONTNAME", (0, 1), (0, 1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 1), (0, 1), 14),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#bfdbfe")),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("ROUNDEDCORNERS", [4, 4, 4, 4]),
    ]))
    story.append(risk_table)
    story.append(Spacer(1, 0.3 * cm))

    # ── ML Prediction (if hybrid analysis) ───────────────────────────────────
    ml_prediction = result.get("ml_prediction")
    if ml_prediction:
        story.append(Paragraph("Machine Learning Prediction", section_style))
        ml_data = [
            ["ML Model", "ML Condition", "ML Confidence", "Model Accuracy"],
            [
                ml_prediction.get("model_used", "N/A"),
                ml_prediction.get("condition", "N/A").title(),
                f"{ml_prediction.get('confidence', 0):.1f}%",
                f"{ml_prediction.get('model_accuracy', 0) * 100:.1f}%"
            ],
        ]
        ml_table = Table(ml_data, colWidths=[4 * cm, 4 * cm, 4 * cm, 4 * cm])
        ml_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2563eb")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.HexColor("#dbeafe")]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#93c5fd")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(ml_table)
        story.append(Spacer(1, 0.2 * cm))
        
        # Add hybrid analysis note
        hybrid_note = ParagraphStyle(
            "HybridNote",
            parent=styles["Normal"],
            fontSize=9,
            textColor=colors.HexColor("#2563eb"),
            leading=14,
            leftIndent=10,
            rightIndent=10,
        )
        story.append(Paragraph(
            "🤖 This report uses hybrid AI analysis combining machine learning predictions "
            "with natural language AI explanations for comprehensive assessment.",
            hybrid_note
        ))
        story.append(Spacer(1, 0.2 * cm))

    # ── Explanation ──────────────────────────────────────────────────────────
    explanation = result.get("explanation", "")
    if explanation:
        story.append(Paragraph("AI Analysis Explanation", section_style))
        story.append(Paragraph(explanation, normal_style))
        story.append(Spacer(1, 0.2 * cm))

    # ── Contributing Factors ─────────────────────────────────────────────────
    factors = result.get("contributing_factors", [])
    if factors:
        story.append(Paragraph("Contributing Factors", section_style))
        for f in factors:
            story.append(Paragraph(f"• {f}", normal_style))
        story.append(Spacer(1, 0.2 * cm))

    # ── Blood Markers Table (if blood report) ────────────────────────────────
    markers = result.get("markers", [])
    if markers:
        story.append(Paragraph("Blood Biomarker Results", section_style))
        marker_data = [["Biomarker", "Value", "Unit", "Status", "Reference Range"]]
        for m in markers:
            status = m.get("status", "")
            marker_data.append([
                m.get("name", ""),
                str(m.get("value", "N/A")),
                m.get("unit", ""),
                status.upper(),
                m.get("reference_range", ""),
            ])
        marker_table = Table(marker_data, colWidths=[3.5 * cm, 2.5 * cm, 2 * cm, 2.5 * cm, 5.4 * cm])
        ts = TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("ALIGN", (1, 0), (-1, -1), "CENTER"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#bfdbfe")),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#eff6ff")]),
        ])
        # Color status cells
        for i, m in enumerate(markers, start=1):
            status = m.get("status", "normal")
            sc = MARKER_STATUS_COLORS.get(status, colors.black)
            ts.add("TEXTCOLOR", (3, i), (3, i), sc)
            ts.add("FONTNAME", (3, i), (3, i), "Helvetica-Bold")
        marker_table.setStyle(ts)
        story.append(marker_table)
        story.append(Spacer(1, 0.2 * cm))

    # ── Input Summary ────────────────────────────────────────────────────────
    if analysis_type == "symptoms" and inputs.get("symptoms"):
        story.append(Paragraph("Reported Symptoms", section_style))
        syms = inputs["symptoms"]
        sym_data = [["Symptom", "Severity"]]
        for s in syms:
            sym_data.append([s.get("name", ""), s.get("severity", "").title()])
        sym_table = Table(sym_data, colWidths=[8 * cm, 8 * cm])
        sym_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1e40af")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 10),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#bfdbfe")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#eff6ff")]),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(sym_table)
        story.append(Spacer(1, 0.2 * cm))

    # ── Recommendations ──────────────────────────────────────────────────────
    recs = result.get("recommendations", [])
    if recs:
        story.append(Paragraph("Recommendations", section_style))
        for i, r in enumerate(recs, 1):
            story.append(Paragraph(f"{i}. {r}", normal_style))
        story.append(Spacer(1, 0.3 * cm))

    # ── Disclaimer ───────────────────────────────────────────────────────────
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#fca5a5")))
    story.append(Spacer(1, 0.2 * cm))
    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontSize=9,
        textColor=colors.HexColor("#dc2626"),
        leading=14,
        alignment=TA_JUSTIFY,
    )
    story.append(Paragraph(
        "⚠️ DISCLAIMER: ThyroSense is an AI-assisted early screening tool. "
        "It is NOT a replacement for professional medical advice, diagnosis, or treatment. "
        "Always consult a qualified healthcare provider for medical concerns. "
        "Do not make medical decisions based solely on this report.",
        disclaimer_style,
    ))
    story.append(Spacer(1, 0.2 * cm))
    story.append(Paragraph(
        "Generated by ThyroSense AI Platform | For informational purposes only",
        ParagraphStyle("Footer", parent=styles["Normal"], fontSize=8,
                       textColor=colors.grey, alignment=TA_CENTER),
    ))

    doc.build(story)
    return buffer.getvalue()
