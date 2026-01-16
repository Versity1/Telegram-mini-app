from ninja import NinjaAPI
from ninja.security import HttpBearer
from django.contrib.auth import get_user_model
import jwt
from django.conf import settings
from datetime import datetime

User = get_user_model()


class AuthBearer(HttpBearer):
    """JWT authentication for API endpoints."""
    
    def authenticate(self, request, token):
        try:
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
            user_id = payload.get("user_id")
            if user_id:
                user = User.objects.get(id=user_id)
                return user
        except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, User.DoesNotExist):
            return None


# Create the main API instance
api = NinjaAPI(
    title="Logistics Telegram Mini App API",
    version="1.0.0",
    description="API for logistics tracking, hiring, and vendor marketplace",
)

# Import and register routers
from .auth import router as auth_router
from .tracking import router as tracking_router
from .logistics import router as logistics_router
from .vendors import router as vendors_router
from .reports import router as reports_router

api.add_router("/auth", auth_router, tags=["Authentication"])
api.add_router("/tracking", tracking_router, tags=["Package Tracking"])
api.add_router("/logistics", logistics_router, tags=["Logistics & Hiring"])
api.add_router("/vendors", vendors_router, tags=["Vendor Shop"])
api.add_router("/reports", reports_router, tags=["Reports"])
