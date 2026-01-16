from django.contrib import admin
from .models import Vendor, Category, Product, Order, OrderItem


@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'phone', 'is_verified', 'is_active', 'rating', 'total_orders')
    list_filter = ('is_verified', 'is_active', 'created_at')
    search_fields = ('name', 'owner__username', 'phone', 'email')
    readonly_fields = ('rating', 'total_orders', 'created_at', 'updated_at')


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'vendor', 'category', 'price', 'discount_price', 'stock', 'is_available')
    list_filter = ('vendor', 'category', 'is_available', 'created_at')
    search_fields = ('name', 'vendor__name', 'description')
    readonly_fields = ('created_at', 'updated_at')


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('price',)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'vendor', 'status', 'total', 'created_at')
    list_filter = ('status', 'vendor', 'created_at')
    search_fields = ('customer__username', 'vendor__name', 'delivery_phone')
    readonly_fields = ('created_at', 'updated_at')
    inlines = [OrderItemInline]
