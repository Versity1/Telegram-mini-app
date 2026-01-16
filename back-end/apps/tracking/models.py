from django.db import models
from django.conf import settings
import uuid
import secrets
import string


def generate_tracking_code():
    """Generate a unique tracking code like 'TRK-ABC12345'."""
    chars = string.ascii_uppercase + string.digits
    random_part = ''.join(secrets.choice(chars) for _ in range(8))
    return f"TRK-{random_part}"


class Package(models.Model):
    """Package being tracked through the system."""
    
    STATUS_CHOICES = [
        ('pending', 'Pending Pickup'),
        ('picked_up', 'Picked Up'),
        ('in_transit', 'In Transit'),
        ('out_for_delivery', 'Out for Delivery'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
        ('returned', 'Returned'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tracking_code = models.CharField(max_length=20, unique=True, default=generate_tracking_code)
    
    # Sender info
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='sent_packages')
    sender_name = models.CharField(max_length=100)
    sender_phone = models.CharField(max_length=20)
    sender_address = models.TextField()
    
    # Receiver info
    receiver_name = models.CharField(max_length=100)
    receiver_phone = models.CharField(max_length=20)
    receiver_email = models.EmailField(blank=True)
    receiver_address = models.TextField()
    
    # Package details
    description = models.TextField()
    weight = models.DecimalField(max_digits=10, decimal_places=2, help_text="Weight in kg")
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Optional link to booking
    booking = models.ForeignKey('logistics.Booking', on_delete=models.SET_NULL, null=True, blank=True, related_name='packages')
    
    estimated_delivery = models.DateTimeField(null=True, blank=True)
    delivered_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'packages'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.tracking_code} - {self.description[:30]}"


class TrackingUpdate(models.Model):
    """Timeline of status updates for a package."""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    package = models.ForeignKey(Package, on_delete=models.CASCADE, related_name='tracking_updates')
    
    status = models.CharField(max_length=20, choices=Package.STATUS_CHOICES)
    location = models.CharField(max_length=200, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    
    notes = models.TextField(blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'tracking_updates'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.package.tracking_code} - {self.status} at {self.created_at}"
