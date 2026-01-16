from ninja import Router, Schema
from typing import List, Optional
from datetime import datetime
from decimal import Decimal

from apps.logistics.models import Driver, Booking
from .api import AuthBearer

router = Router()


# ============ SCHEMAS ============

class DriverSchema(Schema):
    id: str
    username: str
    vehicle_type: str
    vehicle_model: str
    vehicle_color: str
    max_weight: float
    rating: float
    total_deliveries: int
    is_available: bool


class BookingCreateSchema(Schema):
    vehicle_type: str
    pickup_address: str
    pickup_latitude: Optional[float] = None
    pickup_longitude: Optional[float] = None
    dropoff_address: str
    dropoff_latitude: Optional[float] = None
    dropoff_longitude: Optional[float] = None
    package_description: str
    estimated_weight: float
    scheduled_pickup: Optional[datetime] = None
    notes: Optional[str] = ""


class BookingSchema(Schema):
    id: str
    vehicle_type: str
    pickup_address: str
    dropoff_address: str
    package_description: str
    estimated_weight: float
    estimated_price: Optional[float]
    final_price: Optional[float]
    status: str
    scheduled_pickup: Optional[datetime]
    picked_up_at: Optional[datetime]
    delivered_at: Optional[datetime]
    driver_name: Optional[str]
    created_at: datetime


class BookingDetailSchema(BookingSchema):
    pickup_latitude: Optional[float]
    pickup_longitude: Optional[float]
    dropoff_latitude: Optional[float]
    dropoff_longitude: Optional[float]
    notes: str


class MessageSchema(Schema):
    message: str


class ErrorSchema(Schema):
    error: str


# ============ HELPER FUNCTIONS ============

def calculate_price(vehicle_type: str, weight: float) -> Decimal:
    """Calculate estimated price based on vehicle type and weight."""
    base_prices = {
        'motorcycle': Decimal('500'),
        'car': Decimal('1000'),
        'van': Decimal('2000'),
        'truck': Decimal('5000'),
    }
    weight_rate = Decimal('50')  # per kg
    
    base = base_prices.get(vehicle_type, Decimal('1000'))
    return base + (Decimal(str(weight)) * weight_rate)


# ============ ENDPOINTS ============

@router.get("/vehicles", response={200: List[DriverSchema]})
def list_available_vehicles(request, vehicle_type: Optional[str] = None):
    """List available drivers/vehicles."""
    queryset = Driver.objects.filter(is_available=True, is_verified=True)
    
    if vehicle_type:
        queryset = queryset.filter(vehicle_type=vehicle_type)
    
    return 200, [
        {
            "id": str(d.id),
            "username": d.user.username,
            "vehicle_type": d.vehicle_type,
            "vehicle_model": d.vehicle_model,
            "vehicle_color": d.vehicle_color,
            "max_weight": float(d.max_weight),
            "rating": float(d.rating),
            "total_deliveries": d.total_deliveries,
            "is_available": d.is_available,
        }
        for d in queryset
    ]


@router.post("/book", response={201: BookingSchema, 400: ErrorSchema}, auth=AuthBearer())
def create_booking(request, data: BookingCreateSchema):
    """Create a new logistics booking."""
    valid_types = ['motorcycle', 'car', 'van', 'truck']
    if data.vehicle_type not in valid_types:
        return 400, {"error": f"Invalid vehicle type. Must be one of: {', '.join(valid_types)}"}
    
    estimated_price = calculate_price(data.vehicle_type, data.estimated_weight)
    
    booking = Booking.objects.create(
        customer=request.auth,
        vehicle_type=data.vehicle_type,
        pickup_address=data.pickup_address,
        pickup_latitude=data.pickup_latitude,
        pickup_longitude=data.pickup_longitude,
        dropoff_address=data.dropoff_address,
        dropoff_latitude=data.dropoff_latitude,
        dropoff_longitude=data.dropoff_longitude,
        package_description=data.package_description,
        estimated_weight=data.estimated_weight,
        estimated_price=estimated_price,
        scheduled_pickup=data.scheduled_pickup,
        notes=data.notes or "",
    )
    
    return 201, {
        "id": str(booking.id),
        "vehicle_type": booking.vehicle_type,
        "pickup_address": booking.pickup_address,
        "dropoff_address": booking.dropoff_address,
        "package_description": booking.package_description,
        "estimated_weight": float(booking.estimated_weight),
        "estimated_price": float(booking.estimated_price) if booking.estimated_price else None,
        "final_price": float(booking.final_price) if booking.final_price else None,
        "status": booking.status,
        "scheduled_pickup": booking.scheduled_pickup,
        "picked_up_at": booking.picked_up_at,
        "delivered_at": booking.delivered_at,
        "driver_name": booking.driver.user.username if booking.driver else None,
        "created_at": booking.created_at,
    }


@router.get("/bookings", response={200: List[BookingSchema]}, auth=AuthBearer())
def my_bookings(request):
    """Get all bookings for the authenticated user."""
    bookings = Booking.objects.filter(customer=request.auth)
    
    return 200, [
        {
            "id": str(b.id),
            "vehicle_type": b.vehicle_type,
            "pickup_address": b.pickup_address,
            "dropoff_address": b.dropoff_address,
            "package_description": b.package_description,
            "estimated_weight": float(b.estimated_weight),
            "estimated_price": float(b.estimated_price) if b.estimated_price else None,
            "final_price": float(b.final_price) if b.final_price else None,
            "status": b.status,
            "scheduled_pickup": b.scheduled_pickup,
            "picked_up_at": b.picked_up_at,
            "delivered_at": b.delivered_at,
            "driver_name": b.driver.user.username if b.driver else None,
            "created_at": b.created_at,
        }
        for b in bookings
    ]


@router.get("/bookings/{booking_id}", response={200: BookingDetailSchema, 404: ErrorSchema}, auth=AuthBearer())
def booking_detail(request, booking_id: str):
    """Get booking details."""
    booking = Booking.objects.filter(id=booking_id, customer=request.auth).first()
    
    if not booking:
        return 404, {"error": "Booking not found"}
    
    return 200, {
        "id": str(booking.id),
        "vehicle_type": booking.vehicle_type,
        "pickup_address": booking.pickup_address,
        "pickup_latitude": float(booking.pickup_latitude) if booking.pickup_latitude else None,
        "pickup_longitude": float(booking.pickup_longitude) if booking.pickup_longitude else None,
        "dropoff_address": booking.dropoff_address,
        "dropoff_latitude": float(booking.dropoff_latitude) if booking.dropoff_latitude else None,
        "dropoff_longitude": float(booking.dropoff_longitude) if booking.dropoff_longitude else None,
        "package_description": booking.package_description,
        "estimated_weight": float(booking.estimated_weight),
        "estimated_price": float(booking.estimated_price) if booking.estimated_price else None,
        "final_price": float(booking.final_price) if booking.final_price else None,
        "status": booking.status,
        "scheduled_pickup": booking.scheduled_pickup,
        "picked_up_at": booking.picked_up_at,
        "delivered_at": booking.delivered_at,
        "driver_name": booking.driver.user.username if booking.driver else None,
        "notes": booking.notes,
        "created_at": booking.created_at,
    }


@router.delete("/bookings/{booking_id}", response={200: MessageSchema, 400: ErrorSchema, 404: ErrorSchema}, auth=AuthBearer())
def cancel_booking(request, booking_id: str):
    """Cancel a booking (only if pending)."""
    booking = Booking.objects.filter(id=booking_id, customer=request.auth).first()
    
    if not booking:
        return 404, {"error": "Booking not found"}
    
    if booking.status != 'pending':
        return 400, {"error": "Can only cancel pending bookings"}
    
    booking.status = 'cancelled'
    booking.save()
    
    return 200, {"message": "Booking cancelled successfully"}
