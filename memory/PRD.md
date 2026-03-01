# Flagship Couriers (FCX) - Shipment Tracking System PRD

## Original Problem Statement
Create a professional shipment tracking website for a logistics company called "flagship couriers (FCX)" with:
- Real database with admin panel for managing shipments
- Standard statuses: Pending, In Transit, Out for Delivery, Delivered, Exception
- Simple contact information display (no form)
- Theme: Deep Blue primary, Emerald Green secondary, Black accent, White/light gray backgrounds

## Architecture
- **Frontend**: React 19 with React Router, Tailwind CSS, Shadcn UI components
- **Backend**: FastAPI with async MongoDB (Motor)
- **Database**: MongoDB
- **Fonts**: Barlow (headings), Manrope (body), JetBrains Mono (tracking numbers)

## Database Schema - Shipments Collection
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

## User Personas
1. **Customer** - Tracks shipments using tracking number
2. **Admin** - Manages shipments (CRUD), updates status, adds history entries

## Core Requirements (Static)
- [x] Shipment tracking by tracking number (FCX-XXXX-XXXX-XXXX format)
- [x] Real-time status display with visual indicators
- [x] Tracking history timeline
- [x] Admin panel with sidebar navigation
- [x] Admin CRUD operations for shipments
- [x] Add history/status updates to shipments
- [x] Contact page with company information
- [x] Mobile responsive design

## What's Been Implemented (Dec 2025)
### Backend
- `POST /api/shipments` - Create shipment with auto-generated tracking number
- `GET /api/shipments` - List all shipments
- `GET /api/shipments/{id}` - Get single shipment
- `PUT /api/shipments/{id}` - Update shipment
- `DELETE /api/shipments/{id}` - Delete shipment
- `GET /api/track/{tracking_number}` - Track by tracking number
- `POST /api/shipments/{id}/history` - Add history entry
- `GET /api/statuses` - Get valid status options

### Frontend Pages
- **Homepage** (`/`) - Hero section with tracking form, features section
- **Tracking Result** (`/track/:trackingNumber`) - Shipment details, timeline, status
- **Contact** (`/contact`) - Company info (email, phone, address, countries)
- **Admin Panel** (`/admin`) - Sidebar with shipment management
  - All Shipments list with search
  - Create/Edit shipment forms
  - View shipment details with history management

## Prioritized Backlog

### P0 (Completed)
- [x] Basic tracking functionality
- [x] Admin CRUD operations
- [x] Contact page
- [x] Responsive design

### P1 (Future)
- [ ] User authentication for admin panel
- [ ] Email notifications for status changes
- [ ] Bulk shipment import (CSV)

### P2 (Nice to Have)
- [ ] Map visualization for tracking
- [ ] Estimated delivery date calculator
- [ ] Customer feedback/rating system
- [ ] Multi-language support

## Next Tasks
1. Add authentication to protect admin panel
2. Email notifications when shipment status changes
3. Export shipments to CSV
4. Dashboard analytics (shipments by status, daily volume)
