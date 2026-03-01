# Flagship Couriers (FCX) - Shipment Tracking System PRD

## Original Problem Statement
Create a professional shipment tracking website for a logistics company called "flagship couriers (FCX)" with:
- Real database with admin panel for managing shipments
- Standard statuses: Pending, In Transit, Out for Delivery, Delivered, Exception
- Simple contact information display (no form)
- Theme: Deep Blue primary, Emerald Green secondary, Black accent, White/light gray backgrounds
- **JWT Authentication** to protect admin panel with login/registration

## Architecture
- **Frontend**: React 19 with React Router, Tailwind CSS, Shadcn UI components
- **Backend**: FastAPI with async MongoDB (Motor)
- **Database**: MongoDB
- **Authentication**: JWT-based with bcrypt password hashing
- **Fonts**: Barlow (headings), Manrope (body), JetBrains Mono (tracking numbers)

## Database Schema

### Shipments Collection
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| tracking_number | text | Yes (unique) | Auto-generated FCX-XXXX-XXXX-XXXX format |
| sender_name | text | Yes | Sender's name |
| receiver_name | text | Yes | Receiver's name |
| receiver_address | text | Yes | Full delivery address |
| origin_country | text | Yes | Country of origin |
| destination_country | text | Yes | Destination country |
| current_location | text | No | Current shipment location |
| shipment_status | text | Yes | Pending/In Transit/Out for Delivery/Delivered/Exception |
| shipment_weight | number | Yes | Weight in kg |
| shipping_method | text | Yes | Air/Sea/Road |
| estimated_delivery_date | date | No | Expected delivery date |
| last_updated | datetime | Auto | Timestamp of last update |
| shipment_history | long text | Auto | Format: [timestamp] Status - Location: Description |

### Users Collection
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| id | text | Yes (unique) | UUID |
| email | text | Yes (unique) | User email |
| password | text | Yes | Bcrypt hashed password |
| name | text | Yes | User full name |
| created_at | datetime | Auto | Registration timestamp |

## User Personas
1. **Customer** - Tracks shipments using tracking number (public, no auth required)
2. **Admin** - Full CRUD access to shipments database (requires admin role)
3. **Regular User** - Can register/login but has no admin access (read-only via tracking)

## Role-Based Access Control (RBAC)

### Roles
| Role | Description | Permissions |
|------|-------------|-------------|
| admin | System administrator | Full CRUD on shipments, access admin panel |
| user | Regular user (default) | Track shipments only (read-only via tracking number) |

### Protected Endpoints (Admin Only)
- `GET /api/shipments` - List all shipments
- `GET /api/shipments/{id}` - Get single shipment by ID
- `POST /api/shipments` - Create shipment
- `PUT /api/shipments/{id}` - Update shipment
- `DELETE /api/shipments/{id}` - Delete shipment
- `POST /api/shipments/{id}/history` - Add history entry

### Public Endpoints (No Auth Required)
- `GET /api/statuses` - Get valid status options
- `POST /api/auth/register` - Register (creates 'user' role by default)
- `POST /api/auth/login` - Login

### Authenticated Endpoints (Require Login)
- `GET /api/track/{tracking_number}` - Track by tracking number (any authenticated user)

## Core Requirements (Static)
- [x] Shipment tracking by tracking number (FCX-XXXX-XXXX-XXXX format)
- [x] Real-time status display with visual indicators
- [x] Tracking history timeline
- [x] Admin panel with sidebar navigation
- [x] Admin CRUD operations for shipments
- [x] Add history/status updates to shipments
- [x] Contact page with company information
- [x] Mobile responsive design
- [x] **JWT Authentication for admin panel**
- [x] **User registration and login**
- [x] **Protected admin routes**

## What's Been Implemented

### March 2026 - Authentication Update
- Added JWT-based authentication system
- User registration with email/password
- User login with JWT token generation
- Protected all admin shipment routes
- Login page with Sign In/Sign Up tabs
- AuthContext for state management
- ProtectedRoute component for route guarding
- Admin sidebar shows user info and logout button
- Token stored in localStorage
- **Added "Admin Login" button to homepage header**
- Header dynamically shows "Admin Panel" when logged in

### Backend Auth Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info (protected)

### Dec 2025 - Initial Implementation
- `POST /api/shipments` - Create shipment (protected)
- `GET /api/shipments` - List all shipments (protected)
- `GET /api/shipments/{id}` - Get single shipment (protected)
- `PUT /api/shipments/{id}` - Update shipment (protected)
- `DELETE /api/shipments/{id}` - Delete shipment (protected)
- `GET /api/track/{tracking_number}` - Track by tracking number (public)
- `POST /api/shipments/{id}/history` - Add history entry (protected)
- `GET /api/statuses` - Get valid status options

### Frontend Pages
- **Homepage** (`/`) - Large centered tracking form with inline results display
  - "Track Your Shipment" heading with subtext
  - Large tracking number input field
  - "Track Shipment" button
  - **Dynamic Progress Tracker** with 6 stages:
    - Shipment Created → Picked Up → In Transit → Arrived at Facility → Out for Delivery → Delivered
    - Green checkmarks for completed stages
    - Blue highlight with ring for current stage
    - Gray for pending stages
    - Animated progress line
  - Shipment details card (when found): tracking number, status, location, origin/destination, weight, shipping method, delivery date, sender/receiver info, last updated
  - Shipment history timeline with all status changes
  - "Tracking Number Not Found" error message (when not found)
  - "Track Another Shipment" button to clear results
- **Tracking Result** (`/track/:trackingNumber`) - Legacy tracking page (still functional)
- **Contact** (`/contact`) - Company info (email, phone, address, countries)
- **Login** (`/login`) - Sign in and sign up forms
- **Admin Panel** (`/admin`) - Protected, requires authentication
  - All Shipments list with search
  - Create/Edit shipment forms
  - View shipment details with history management
  - User info display and logout

## Prioritized Backlog

### P0 (Completed)
- [x] Basic tracking functionality
- [x] Admin CRUD operations
- [x] Contact page
- [x] Responsive design
- [x] **JWT Authentication**

### P1 (Future)
- [ ] Email notifications for status changes
- [ ] Bulk shipment import (CSV)
- [ ] Password reset functionality

### P2 (Nice to Have)
- [ ] Map visualization for tracking
- [ ] Estimated delivery date calculator
- [ ] Customer feedback/rating system
- [ ] Multi-language support
- [ ] Dashboard analytics (shipments by status, daily volume)
- [ ] Export shipments to CSV

## Next Tasks
1. Email notifications when shipment status changes
2. Password reset/forgot password flow
3. Export shipments to CSV
4. Dashboard analytics (shipments by status, daily volume)
