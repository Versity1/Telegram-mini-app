from django.db import models
from django.conf import settings
import uuid


class Report(models.Model):
    """Violation and fraud reports from users."""
    
    TYPE_CHOICES = [
        ('fake_product', 'Fake Product'),
        ('scam', 'Scam/Fraud'),
        ('non_delivery', 'Non-Delivery'),
        ('damaged', 'Damaged Package'),
        ('wrong_item', 'Wrong Item'),
        ('driver_issue', 'Driver Issue'),
        ('vendor_issue', 'Vendor Issue'),
        ('other', 'Other'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('investigating', 'Under Investigation'),
        ('resolved', 'Resolved'),
        ('dismissed', 'Dismissed'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reports')
    
    report_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    description = models.TextField()
    
    # Optional links to related entities
    related_order = models.ForeignKey('vendors.Order', on_delete=models.SET_NULL, null=True, blank=True, related_name='reports')
    related_booking = models.ForeignKey('logistics.Booking', on_delete=models.SET_NULL, null=True, blank=True, related_name='reports')
    related_vendor = models.ForeignKey('vendors.Vendor', on_delete=models.SET_NULL, null=True, blank=True, related_name='reports')
    related_driver = models.ForeignKey('logistics.Driver', on_delete=models.SET_NULL, null=True, blank=True, related_name='reports')
    
    # Evidence
    evidence_image = models.ImageField(upload_to='reports/', null=True, blank=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    admin_notes = models.TextField(blank=True)
    resolved_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_report_type_display()} - {self.title}"
