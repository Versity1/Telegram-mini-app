from django.contrib import admin
from .models import Driver, Booking


@admin.register(Driver)
class DriverAdmin(admin.ModelAdmin):
    list_display = ('user', 'vehicle_type', 'vehicle_plate', 'is_available', 'is_verified', 'rating', 'total_deliveries')
    list_filter = ('vehicle_type', 'is_available', 'is_verified')
    search_fields = ('user__username', 'vehicle_plate', 'vehicle_model')
    readonly_fields = ('rating', 'total_deliveries', 'created_at', 'updated_at')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'driver', 'vehicle_type', 'status', 'estimated_price', 'created_at')
    list_filter = ('status', 'vehicle_type', 'created_at')
    search_fields = ('customer__username', 'driver__user__username', 'pickup_address', 'dropoff_address')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Users', {'fields': ('customer', 'driver', 'vehicle_type')}),
        ('Pickup', {'fields': ('pickup_address', 'pickup_latitude', 'pickup_longitude')}),
        ('Dropoff', {'fields': ('dropoff_address', 'dropoff_latitude', 'dropoff_longitude')}),
        ('Package', {'fields': ('package_description', 'estimated_weight')}),
        ('Pricing', {'fields': ('estimated_price', 'final_price')}),
        ('Status & Timing', {'fields': ('status', 'scheduled_pickup', 'picked_up_at', 'delivered_at', 'notes')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )
