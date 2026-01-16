from ninja import Router, Schema
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from django.utils import timezone
from datetime import timedelta
import jwt
import secrets
from django.conf import settings
from typing import Optional
from pydantic import EmailStr

from apps.accounts.models import PasswordResetToken

User = get_user_model()
router = Router()


# ============ SCHEMAS ============

class RegisterSchema(Schema):
    username: str
    email: EmailStr
    password: str
    phone: Optional[str] = ""


class LoginSchema(Schema):
    username: str
    password: str


class TelegramAuthSchema(Schema):
    telegram_id: int
    telegram_username: Optional[str] = ""
    first_name: Optional[str] = ""
    last_name: Optional[str] = ""


class PasswordResetRequestSchema(Schema):
    email: EmailStr


class PasswordResetConfirmSchema(Schema):
    token: str
    new_password: str


class UserOutSchema(Schema):
    id: str
    username: str
    email: str
    phone: Optional[str]
    telegram_id: Optional[int]
    telegram_username: Optional[str]
    theme_preference: str


class TokenSchema(Schema):
    access_token: str
    token_type: str = "bearer"
    user: UserOutSchema


class MessageSchema(Schema):
    message: str


class ErrorSchema(Schema):
    error: str


# ============ HELPER FUNCTIONS ============

def generate_jwt_token(user):
    """Generate JWT token for user."""
    payload = {
        "user_id": str(user.id),
        "username": user.username,
        "exp": timezone.now() + timedelta(days=7),
        "iat": timezone.now(),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


# ============ ENDPOINTS ============

@router.post("/register", response={201: TokenSchema, 400: ErrorSchema})
def register(request, data: RegisterSchema):
    """Register a new user."""
    # Check if username exists
    if User.objects.filter(username=data.username).exists():
        return 400, {"error": "Username already exists"}
    
    # Check if email exists
    if User.objects.filter(email=data.email).exists():
        return 400, {"error": "Email already exists"}
    
    # Create user
    user = User.objects.create(
        username=data.username,
        email=data.email,
        password=make_password(data.password),
        phone=data.phone or "",
    )
    
    token = generate_jwt_token(user)
    
    return 201, {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "phone": user.phone,
            "telegram_id": user.telegram_id,
            "telegram_username": user.telegram_username,
            "theme_preference": user.theme_preference,
        }
    }


@router.post("/login", response={200: TokenSchema, 401: ErrorSchema})
def login(request, data: LoginSchema):
    """Login with username and password."""
    user = authenticate(username=data.username, password=data.password)
    
    if user is None:
        return 401, {"error": "Invalid credentials"}
    
    if not user.is_active:
        return 401, {"error": "Account is disabled"}
    
    token = generate_jwt_token(user)
    
    return 200, {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "phone": user.phone,
            "telegram_id": user.telegram_id,
            "telegram_username": user.telegram_username,
            "theme_preference": user.theme_preference,
        }
    }


@router.post("/telegram", response={200: TokenSchema, 201: TokenSchema})
def telegram_auth(request, data: TelegramAuthSchema):
    """Authenticate or register via Telegram."""
    # Try to find existing user by telegram_id
    user = User.objects.filter(telegram_id=data.telegram_id).first()
    
    if user:
        # Existing user - login
        token = generate_jwt_token(user)
        return 200, {
            "access_token": token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "username": user.username,
                "email": user.email,
                "phone": user.phone,
                "telegram_id": user.telegram_id,
                "telegram_username": user.telegram_username,
                "theme_preference": user.theme_preference,
            }
        }
    
    # New user - register
    username = data.telegram_username or f"tg_{data.telegram_id}"
    # Ensure unique username
    base_username = username
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f"{base_username}_{counter}"
        counter += 1
    
    user = User.objects.create(
        username=username,
        telegram_id=data.telegram_id,
        telegram_username=data.telegram_username,
        first_name=data.first_name or "",
        last_name=data.last_name or "",
    )
    
    token = generate_jwt_token(user)
    
    return 201, {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
            "phone": user.phone,
            "telegram_id": user.telegram_id,
            "telegram_username": user.telegram_username,
            "theme_preference": user.theme_preference,
        }
    }


@router.post("/password-reset", response={200: MessageSchema, 404: ErrorSchema})
def request_password_reset(request, data: PasswordResetRequestSchema):
    """Request a password reset email."""
    try:
        user = User.objects.get(email=data.email)
    except User.DoesNotExist:
        # Don't reveal if email exists
        return 200, {"message": "If an account exists with this email, a reset link has been sent."}
    
    # Generate token
    token = secrets.token_urlsafe(32)
    expires_at = timezone.now() + timedelta(hours=24)
    
    # Invalidate old tokens
    PasswordResetToken.objects.filter(user=user, is_used=False).update(is_used=True)
    
    # Create new token
    PasswordResetToken.objects.create(
        user=user,
        token=token,
        expires_at=expires_at,
    )
    
    # Send email (console backend for testing)
    send_mail(
        subject="Password Reset Request",
        message=f"Use this token to reset your password: {token}\n\nThis token expires in 24 hours.",
        from_email="noreply@logistics.app",
        recipient_list=[user.email],
    )
    
    return 200, {"message": "If an account exists with this email, a reset link has been sent."}


@router.post("/password-reset/confirm", response={200: MessageSchema, 400: ErrorSchema})
def confirm_password_reset(request, data: PasswordResetConfirmSchema):
    """Confirm password reset with token."""
    try:
        reset_token = PasswordResetToken.objects.get(
            token=data.token,
            is_used=False,
            expires_at__gt=timezone.now(),
        )
    except PasswordResetToken.DoesNotExist:
        return 400, {"error": "Invalid or expired token"}
    
    # Update password
    user = reset_token.user
    user.password = make_password(data.new_password)
    user.save()
    
    # Mark token as used
    reset_token.is_used = True
    reset_token.save()
    
    return 200, {"message": "Password has been reset successfully"}


@router.post("/logout", response={200: MessageSchema})
def logout(request):
    """Logout (client-side token invalidation)."""
    return 200, {"message": "Logged out successfully"}
