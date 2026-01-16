from ninja import Router, Schema
from django.shortcuts import get_object_or_404
from typing import List, Optional
from datetime import datetime
from uuid import UUID

from apps.tracking.models import Package, TrackingUpdate
from .api import AuthBearer

router = Router()


# ============ SCHEMAS ============

class TrackingUpdateSchema(Schema):
    id: str
    status: str
    location: str
    latitude: Optional[float]
    longitude: Optional[float]
    notes: str
    created_at: datetime


class PackageSchema(Schema):
    id: str
    tracking_code: str
    sender_name: str
    receiver_name: str
    receiver_address: str
    description: str
    status: str
    estimated_delivery: Optional[datetime]
    delivered_at: Optional[datetime]
    created_at: datetime


class PackageDetailSchema(PackageSchema):
    tracking_updates: List[TrackingUpdateSchema]


class ErrorSchema(Schema):
    error: str


# ============ ENDPOINTS ============

@router.get("/{tracking_code}", response={200: PackageDetailSchema, 404: ErrorSchema})
def track_package(request, tracking_code: str):
    """Get package details by tracking code (public endpoint)."""
    package = Package.objects.filter(tracking_code=tracking_code.upper()).first()
    
    if not package:
        return 404, {"error": "Package not found"}
    
    updates = package.tracking_updates.all()
    
    return 200, {
        "id": str(package.id),
        "tracking_code": package.tracking_code,
        "sender_name": package.sender_name,
        "receiver_name": package.receiver_name,
        "receiver_address": package.receiver_address,
        "description": package.description,
        "status": package.status,
        "estimated_delivery": package.estimated_delivery,
        "delivered_at": package.delivered_at,
        "created_at": package.created_at,
        "tracking_updates": [
            {
                "id": str(u.id),
                "status": u.status,
                "location": u.location,
                "latitude": float(u.latitude) if u.latitude else None,
                "longitude": float(u.longitude) if u.longitude else None,
                "notes": u.notes,
                "created_at": u.created_at,
            }
            for u in updates
        ]
    }


@router.get("/my-packages", response={200: List[PackageSchema]}, auth=AuthBearer())
def my_packages(request):
    """Get all packages for the authenticated user."""
    packages = Package.objects.filter(sender=request.auth)
    
    return 200, [
        {
            "id": str(p.id),
            "tracking_code": p.tracking_code,
            "sender_name": p.sender_name,
            "receiver_name": p.receiver_name,
            "receiver_address": p.receiver_address,
            "description": p.description,
            "status": p.status,
            "estimated_delivery": p.estimated_delivery,
            "delivered_at": p.delivered_at,
            "created_at": p.created_at,
        }
        for p in packages
    ]
