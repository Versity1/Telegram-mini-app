from ninja import Router, Schema
from typing import List, Optional
from datetime import datetime

from apps.reports.models import Report
from .api import AuthBearer

router = Router()


# ============ SCHEMAS ============

class ReportCreateSchema(Schema):
    report_type: str
    title: str
    description: str
    related_order_id: Optional[str] = None
    related_booking_id: Optional[str] = None
    related_vendor_id: Optional[str] = None
    related_driver_id: Optional[str] = None


class ReportSchema(Schema):
    id: str
    report_type: str
    title: str
    description: str
    status: str
    created_at: datetime


class ReportDetailSchema(ReportSchema):
    related_order_id: Optional[str]
    related_booking_id: Optional[str]
    related_vendor_id: Optional[str]
    admin_notes: str
    resolved_at: Optional[datetime]


class MessageSchema(Schema):
    message: str


class ErrorSchema(Schema):
    error: str


# ============ ENDPOINTS ============

@router.post("", response={201: ReportSchema, 400: ErrorSchema}, auth=AuthBearer())
def create_report(request, data: ReportCreateSchema):
    """Submit a new violation report."""
    valid_types = ['fake_product', 'scam', 'non_delivery', 'damaged', 'wrong_item', 'driver_issue', 'vendor_issue', 'other']
    
    if data.report_type not in valid_types:
        return 400, {"error": f"Invalid report type. Must be one of: {', '.join(valid_types)}"}
    
    report = Report.objects.create(
        reporter=request.auth,
        report_type=data.report_type,
        title=data.title,
        description=data.description,
        related_order_id=data.related_order_id,
        related_booking_id=data.related_booking_id,
        related_vendor_id=data.related_vendor_id,
        related_driver_id=data.related_driver_id,
    )
    
    return 201, {
        "id": str(report.id),
        "report_type": report.report_type,
        "title": report.title,
        "description": report.description,
        "status": report.status,
        "created_at": report.created_at,
    }


@router.get("", response={200: List[ReportSchema]}, auth=AuthBearer())
def my_reports(request):
    """Get all reports submitted by the authenticated user."""
    reports = Report.objects.filter(reporter=request.auth)
    
    return 200, [
        {
            "id": str(r.id),
            "report_type": r.report_type,
            "title": r.title,
            "description": r.description,
            "status": r.status,
            "created_at": r.created_at,
        }
        for r in reports
    ]


@router.get("/{report_id}", response={200: ReportDetailSchema, 404: ErrorSchema}, auth=AuthBearer())
def report_detail(request, report_id: str):
    """Get report details."""
    report = Report.objects.filter(id=report_id, reporter=request.auth).first()
    
    if not report:
        return 404, {"error": "Report not found"}
    
    return 200, {
        "id": str(report.id),
        "report_type": report.report_type,
        "title": report.title,
        "description": report.description,
        "status": report.status,
        "created_at": report.created_at,
        "related_order_id": str(report.related_order.id) if report.related_order else None,
        "related_booking_id": str(report.related_booking.id) if report.related_booking else None,
        "related_vendor_id": str(report.related_vendor.id) if report.related_vendor else None,
        "admin_notes": report.admin_notes,
        "resolved_at": report.resolved_at,
    }
