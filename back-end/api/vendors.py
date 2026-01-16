from ninja import Router, Schema
from typing import List, Optional
from datetime import datetime
from decimal import Decimal

from apps.vendors.models import Vendor, Category, Product, Order, OrderItem
from .api import AuthBearer

router = Router()


# ============ SCHEMAS ============

class CategorySchema(Schema):
    id: str
    name: str
    slug: str
    icon: str


class VendorSchema(Schema):
    id: str
    name: str
    description: str
    address: str
    phone: str
    rating: float
    total_orders: int
    is_verified: bool


class ProductSchema(Schema):
    id: str
    vendor_id: str
    vendor_name: str
    category_name: Optional[str]
    name: str
    description: str
    price: float
    discount_price: Optional[float]
    current_price: float
    stock: int
    is_available: bool
    weight: float
    image_url: Optional[str]


class OrderItemCreateSchema(Schema):
    product_id: str
    quantity: int


class OrderCreateSchema(Schema):
    vendor_id: str
    delivery_address: str
    delivery_phone: str
    items: List[OrderItemCreateSchema]
    notes: Optional[str] = ""


class OrderItemSchema(Schema):
    id: str
    product_name: str
    quantity: int
    price: float
    total: float


class OrderSchema(Schema):
    id: str
    vendor_name: str
    delivery_address: str
    subtotal: float
    delivery_fee: float
    total: float
    status: str
    created_at: datetime


class OrderDetailSchema(OrderSchema):
    items: List[OrderItemSchema]
    notes: str
    tracking_code: Optional[str]


class MessageSchema(Schema):
    message: str


class ErrorSchema(Schema):
    error: str


# ============ ENDPOINTS ============
# IMPORTANT: Static routes must come BEFORE dynamic routes like /{vendor_id}

@router.get("/categories", response={200: List[CategorySchema]})
def list_categories(request):
    """List all product categories."""
    categories = Category.objects.all()
    
    return 200, [
        {
            "id": str(c.id),
            "name": c.name,
            "slug": c.slug,
            "icon": c.icon,
        }
        for c in categories
    ]


# Order routes - MUST come before /{vendor_id} to avoid route conflicts
@router.post("/orders", response={201: OrderDetailSchema, 400: ErrorSchema}, auth=AuthBearer())
def create_order(request, data: OrderCreateSchema):
    """Create a new order."""
    vendor = Vendor.objects.filter(id=data.vendor_id, is_active=True).first()
    
    if not vendor:
        return 400, {"error": "Vendor not found"}
    
    if not data.items:
        return 400, {"error": "Order must have at least one item"}
    
    # Calculate totals
    subtotal = Decimal('0')
    order_items_data = []
    
    for item in data.items:
        product = Product.objects.filter(id=item.product_id, vendor=vendor, is_available=True).first()
        if not product:
            return 400, {"error": f"Product {item.product_id} not found or unavailable"}
        
        if product.stock < item.quantity:
            return 400, {"error": f"Insufficient stock for {product.name}"}
        
        item_price = product.current_price
        item_total = item_price * item.quantity
        subtotal += item_total
        
        order_items_data.append({
            "product": product,
            "quantity": item.quantity,
            "price": item_price,
        })
    
    # Calculate delivery fee (simplified)
    delivery_fee = Decimal('500')  # Flat fee
    total = subtotal + delivery_fee
    
    # Create order
    order = Order.objects.create(
        customer=request.auth,
        vendor=vendor,
        delivery_address=data.delivery_address,
        delivery_phone=data.delivery_phone,
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total=total,
        notes=data.notes or "",
    )
    
    # Create order items and update stock
    for item_data in order_items_data:
        OrderItem.objects.create(
            order=order,
            product=item_data["product"],
            quantity=item_data["quantity"],
            price=item_data["price"],
        )
        # Reduce stock
        item_data["product"].stock -= item_data["quantity"]
        item_data["product"].save()
    
    # Update vendor order count
    vendor.total_orders += 1
    vendor.save()
    
    # Return order details
    items = order.items.all()
    
    return 201, {
        "id": str(order.id),
        "vendor_name": order.vendor.name,
        "delivery_address": order.delivery_address,
        "subtotal": float(order.subtotal),
        "delivery_fee": float(order.delivery_fee),
        "total": float(order.total),
        "status": order.status,
        "created_at": order.created_at,
        "items": [
            {
                "id": str(i.id),
                "product_name": i.product.name,
                "quantity": i.quantity,
                "price": float(i.price),
                "total": float(i.total),
            }
            for i in items
        ],
        "notes": order.notes,
        "tracking_code": order.delivery_booking.packages.first().tracking_code if order.delivery_booking and order.delivery_booking.packages.exists() else None,
    }


@router.get("/orders", response={200: List[OrderSchema]}, auth=AuthBearer())
def my_orders(request):
    """Get all orders for the authenticated user."""
    orders = Order.objects.filter(customer=request.auth)
    
    return 200, [
        {
            "id": str(o.id),
            "vendor_name": o.vendor.name,
            "delivery_address": o.delivery_address,
            "subtotal": float(o.subtotal),
            "delivery_fee": float(o.delivery_fee),
            "total": float(o.total),
            "status": o.status,
            "created_at": o.created_at,
        }
        for o in orders
    ]


@router.get("/orders/{order_id}", response={200: OrderDetailSchema, 404: ErrorSchema}, auth=AuthBearer())
def order_detail(request, order_id: str):
    """Get order details."""
    order = Order.objects.filter(id=order_id, customer=request.auth).first()
    
    if not order:
        return 404, {"error": "Order not found"}
    
    items = order.items.all()
    
    return 200, {
        "id": str(order.id),
        "vendor_name": order.vendor.name,
        "delivery_address": order.delivery_address,
        "subtotal": float(order.subtotal),
        "delivery_fee": float(order.delivery_fee),
        "total": float(order.total),
        "status": order.status,
        "created_at": order.created_at,
        "items": [
            {
                "id": str(i.id),
                "product_name": i.product.name,
                "quantity": i.quantity,
                "price": float(i.price),
                "total": float(i.total),
            }
            for i in items
        ],
        "notes": order.notes,
        "tracking_code": order.delivery_booking.packages.first().tracking_code if order.delivery_booking and order.delivery_booking.packages.exists() else None,
    }


# Vendor list - root path
@router.get("", response={200: List[VendorSchema]})
def list_vendors(request):
    """List all active vendors."""
    vendors = Vendor.objects.filter(is_active=True)
    
    return 200, [
        {
            "id": str(v.id),
            "name": v.name,
            "description": v.description,
            "address": v.address,
            "phone": v.phone,
            "rating": float(v.rating),
            "total_orders": v.total_orders,
            "is_verified": v.is_verified,
        }
        for v in vendors
    ]


# Dynamic vendor routes - MUST come AFTER static routes
@router.get("/{vendor_id}", response={200: VendorSchema, 404: ErrorSchema})
def vendor_detail(request, vendor_id: str):
    """Get vendor details."""
    vendor = Vendor.objects.filter(id=vendor_id, is_active=True).first()
    
    if not vendor:
        return 404, {"error": "Vendor not found"}
    
    return 200, {
        "id": str(vendor.id),
        "name": vendor.name,
        "description": vendor.description,
        "address": vendor.address,
        "phone": vendor.phone,
        "rating": float(vendor.rating),
        "total_orders": vendor.total_orders,
        "is_verified": vendor.is_verified,
    }


@router.get("/{vendor_id}/products", response={200: List[ProductSchema], 404: ErrorSchema})
def vendor_products(request, vendor_id: str, category: Optional[str] = None):
    """List products from a vendor."""
    vendor = Vendor.objects.filter(id=vendor_id, is_active=True).first()
    
    if not vendor:
        return 404, {"error": "Vendor not found"}
    
    products = Product.objects.filter(vendor=vendor, is_available=True)
    
    if category:
        products = products.filter(category__slug=category)
    
    return 200, [
        {
            "id": str(p.id),
            "vendor_id": str(p.vendor.id),
            "vendor_name": p.vendor.name,
            "category_name": p.category.name if p.category else None,
            "name": p.name,
            "description": p.description,
            "price": float(p.price),
            "discount_price": float(p.discount_price) if p.discount_price else None,
            "current_price": float(p.current_price),
            "stock": p.stock,
            "is_available": p.is_available,
            "weight": float(p.weight),
            "image_url": p.image.url if p.image else None,
        }
        for p in products
    ]
