from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, PasswordResetToken


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'telegram_username', 'telegram_id', 'is_active', 'created_at')
    list_filter = ('is_active', 'is_staff', 'theme_preference', 'created_at')
    search_fields = ('username', 'email', 'telegram_username', 'phone')
    ordering = ('-created_at',)
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Telegram Info', {'fields': ('telegram_id', 'telegram_username', 'phone', 'profile_picture')}),
        ('Preferences', {'fields': ('theme_preference',)}),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Telegram Info', {'fields': ('telegram_id', 'telegram_username', 'phone')}),
    )


@admin.register(PasswordResetToken)
class PasswordResetTokenAdmin(admin.ModelAdmin):
    list_display = ('user', 'is_used', 'expires_at', 'created_at')
    list_filter = ('is_used', 'created_at')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('token', 'created_at')
