from django.contrib import admin
from .models import Package, TrackingUpdate


class TrackingUpdateInline(admin.TabularInline):
    model = TrackingUpdate
    extra = 0
    readonly_fields = ('created_at',)


@admin.register(Package)
class PackageAdmin(admin.ModelAdmin):
    list_display = ('tracking_code', 'sender', 'receiver_name', 'status', 'estimated_delivery', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('tracking_code', 'sender__username', 'receiver_name', 'receiver_phone')
    readonly_fields = ('tracking_code', 'created_at', 'updated_at')
    inlines = [TrackingUpdateInline]
    
    fieldsets = (
        ('Tracking', {'fields': ('tracking_code', 'status')}),
        ('Sender Info', {'fields': ('sender', 'sender_name', 'sender_phone', 'sender_address')}),
        ('Receiver Info', {'fields': ('receiver_name', 'receiver_phone', 'receiver_email', 'receiver_address')}),
        ('Package Details', {'fields': ('description', 'weight', 'booking')}),
        ('Delivery', {'fields': ('estimated_delivery', 'delivered_at')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )


@admin.register(TrackingUpdate)
class TrackingUpdateAdmin(admin.ModelAdmin):
    list_display = ('package', 'status', 'location', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('package__tracking_code', 'location')
