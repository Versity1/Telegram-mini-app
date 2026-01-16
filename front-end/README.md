# TrackLogistics - Telegram Mini App Frontend

A React + Tailwind CSS frontend for the logistics tracking Telegram Mini App.

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Tailwind CSS 4** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will run at `http://localhost:3000` with API proxy to the Django backend.

## Features

- 🏠 **Dashboard** - Welcome section, quick actions, stats
- 📦 **Package Tracking** - Track packages by code
- 🚚 **Hire Logistics** - Book trucks/riders
- 🛒 **Vendor Shop** - Browse products, cart, checkout
- 🚨 **Report Issues** - Submit violation reports
- 🔐 **Authentication** - Login, register, Telegram auth
- 🌓 **Theme Switching** - Light/Dark/System modes

## Project Structure

```
src/
├── components/         # Reusable components
│   ├── Layout.jsx     # Main layout with nav
│   ├── TopNav.jsx     # Header with menu
│   ├── BottomNav.jsx  # Mobile bottom nav
│   └── LoadingSpinner.jsx
├── context/           # React contexts
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── pages/             # Page components
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   ├── TrackPackage.jsx
│   ├── HireLogistics.jsx
│   ├── VendorShop.jsx
│   └── ReportIssue.jsx
├── services/          # API services
│   └── api.js
├── App.jsx
├── main.jsx
└── index.css
```

## API Proxy

The Vite dev server proxies `/api` requests to `http://localhost:8000` (Django backend).

## Telegram Mini App

The app includes the Telegram Web App SDK for integration with Telegram. Make sure to configure your Telegram Bot before deploying.
