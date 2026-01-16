from django.contrib import admin
from .models import Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('title', 'reporter', 'report_type', 'status', 'created_at')
    list_filter = ('report_type', 'status', 'created_at')
    search_fields = ('title', 'reporter__username', 'description')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Report Info', {'fields': ('reporter', 'report_type', 'title', 'description')}),
        ('Related Entities', {'fields': ('related_order', 'related_booking', 'related_vendor', 'related_driver')}),
        ('Evidence', {'fields': ('evidence_image',)}),
        ('Status', {'fields': ('status', 'admin_notes', 'resolved_at')}),
        ('Timestamps', {'fields': ('created_at', 'updated_at')}),
    )
