# Telegram Mini App - Logistics Backend

A Django + Django Ninja API for a logistics tracking Telegram Mini App.

## Features

- **User Authentication**: Register, login, Telegram auth, password reset
- **Package Tracking**: Track packages with unique tracking codes
- **Logistics Hiring**: Book trucks/riders for deliveries
- **Vendor Marketplace**: Browse products and place orders
- **Violation Reports**: Report fraudulent activities

## Quick Start

### 1. Setup Environment

```bash
cd back-end
python -m venv venv
.\venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac

pip install -r requirements.txt
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

For Telegram Mini App integration, get a bot token from [@BotFather](https://t.me/botfather) and add it to `.env`.

### 3. Run Migrations

```bash
python manage.py migrate
```

### 4. Create Admin User

```bash
python manage.py createsuperuser
```

### 5. Run Development Server

```bash
python manage.py runserver
```

## API Documentation

API documentation is available at: `http://localhost:8000/api/v1/docs`

## API Endpoints

| Module | Endpoint | Method | Auth | Description |
|--------|----------|--------|------|-------------|
| **Auth** | `/api/v1/auth/register` | POST | ❌ | User registration |
| | `/api/v1/auth/login` | POST | ❌ | Login |
| | `/api/v1/auth/telegram` | POST | ❌ | Telegram auth |
| | `/api/v1/auth/password-reset` | POST | ❌ | Request reset |
| | `/api/v1/auth/password-reset/confirm` | POST | ❌ | Confirm reset |
| **Tracking** | `/api/v1/tracking/{code}` | GET | ❌ | Track package |
| | `/api/v1/tracking/my-packages` | GET | ✅ | User's packages |
| **Logistics** | `/api/v1/logistics/vehicles` | GET | ❌ | List vehicles |
| | `/api/v1/logistics/book` | POST | ✅ | Create booking |
| | `/api/v1/logistics/bookings` | GET | ✅ | User's bookings |
| **Vendors** | `/api/v1/vendors` | GET | ❌ | List vendors |
| | `/api/v1/vendors/{id}/products` | GET | ❌ | Vendor products |
| | `/api/v1/vendors/orders` | POST | ✅ | Create order |
| | `/api/v1/vendors/orders` | GET | ✅ | User's orders |
| **Reports** | `/api/v1/reports` | POST | ✅ | Submit report |
| | `/api/v1/reports` | GET | ✅ | User's reports |

## Project Structure

```
back-end/
├── api/                 # Django Ninja API
│   ├── api.py          # Main API config
│   ├── auth.py         # Auth endpoints
│   ├── tracking.py     # Tracking endpoints
│   ├── logistics.py    # Logistics endpoints
│   ├── vendors.py      # Vendor endpoints
│   └── reports.py      # Report endpoints
├── apps/
│   ├── accounts/       # User management
│   ├── logistics/      # Drivers & bookings
│   ├── tracking/       # Package tracking
│   ├── vendors/        # Marketplace
│   └── reports/        # Violation reports
├── config/             # Django project config
├── .env               # Environment variables
└── requirements.txt
```
