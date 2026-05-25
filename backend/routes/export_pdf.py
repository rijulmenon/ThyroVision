from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from models.schemas import PDFRequest
from services import pdf_service

router = APIRouter()


@router.post("/pdf")
async def export_pdf(request: PDFRequest):
    """Generate and return a PDF report."""
    try:
        pdf_bytes = pdf_service.generate_report_pdf(
            patient_name=request.patient_name or "Anonymous Patient",
            analysis_type=request.analysis_type,
            result=request.result,
            inputs=request.inputs,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {str(e)}")

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="thyrosense_report.pdf"',
            "Content-Length": str(len(pdf_bytes)),
        },
    )
