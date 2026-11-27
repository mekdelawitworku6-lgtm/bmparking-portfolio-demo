# Dashboard Routes & Pages

## Overview

- **Framework:** Next.js App Router
- **Auth:** ProtectedRoute component (wraps `/dashboard/*`)
- **Roles:** SYSTEM_SUPER_ADMIN, SYSTEM_ADMIN, OWNER, ATTENDANT, CUSTOMER

---

## Public Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Login | Login page for all users (includes a one-click demo entry in demo mode) |
| `/demo-guide` | Demo screen index | Clickable list of every screen; only rendered in demo mode |
| `/forgot-password` | Forgot Password | Password recovery form |
| `/portal` | **Citizen Portal** | Self-service walk-in booking via QR code (`?parkingId=<uuid>`) |
| `/prefund` | Wallet Prefund | Top up parking wallet via Telebirr (`?parkingCode=...&token=...`) |
| `/parking-payment-complete` | Payment Complete | Success screen after Telebirr payment, auto-redirects to `/dashboard` |

---

## `/portal` - Citizen/Kiosk Flow

The portal is the citizen-facing self-service page. Customers scan a QR code (generated in parking detail page) which opens `/portal?parkingId=<uuid>`.

**Steps:**
1. **Lookup** - Enter license plate + phone number
2. **Register** - Complete details (name, vehicle brand/model, billing type, payment method)
3. **Verify** - Review booking details and confirm to start session
4. **Active Session** - Live timer, extend session option
5. **Checkout** - Choose payment (Cash or Telebirr), process payment
6. **Complete** - Success screen with rating prompt

**No authentication required** - bypasses ProtectedRoute.

---

## Dashboard Routes (Protected)

### Main

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard` | Overview | Revenue metrics, charts (area/pie), operational snapshot, filters |

### Bookings

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/bookings` | Bookings List | Paginated table, search, filters (status/parking/manager/date), CSV export |
| `/dashboard/bookings/create` | Create Booking | Booking creation form |
| `/dashboard/bookings/[id]` | Booking Detail | Full detail, status management (start/checkout/cancel), extend dialog |

### Customers

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/customers` | Customers List | Paginated table with search, sort, pagination |
| `/dashboard/customers/[id]` | Customer Detail | Profile view with recent booking history |

### Vehicles

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/vehicles` | Vehicles List | Paginated table with search, sort, pagination |
| `/dashboard/vehicles/[id]` | Vehicle Detail | Plate info, owner info, recent bookings |

### System Users (Admin only)

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/users` | Users List | Paginated table, search, role/status filters, date range |
| `/dashboard/users/create` | Create User | System user creation form (SUPER_ADMIN only) |
| `/dashboard/users/[id]` | User Detail | Profile: name, email, phone, role, org, status |
| `/dashboard/users/[id]/edit` | Edit User | Edit form (SUPER_ADMIN only) |

### Parking Users (Managers/Attendants)

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/parking-users` | Parking Users List | Paginated table, search, role/status filters |
| `/dashboard/parking-users/create` | Create Parking User | Registration form (SUPER_ADMIN, OWNER) |
| `/dashboard/parking-users/[id]` | Parking User Detail | Profile with assigned parking space |
| `/dashboard/parking-users/[id]/edit` | Edit Parking User | Edit form (SUPER_ADMIN, OWNER) |

### Parkings

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/parkings` | Parkings List | Paginated table, search, status/type/model filters |
| `/dashboard/parkings/create` | Create Parking | Full form (name, city, coords, capacity, commission, QR, license, TIN, images) |
| `/dashboard/parkings/[id]` | Parking Detail | Info, ratings, QR code, pricing, wallet, bookings, map, images |
| `/dashboard/parkings/[id]/edit` | Edit Parking | Edit form (SUPER_ADMIN, ADMIN, OWNER) |

### Wallets

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/wallets` | Wallets Management | Paginated table, view history, top-up dialog |

### Commissions (SUPER_ADMIN only)

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/commissions` | Commissions Report | Paginated table with summary stats (earned, count, VAT) |

### Configurations (Admin only)

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/configurations` | Commission Config List | Paginated table with type filter |
| `/dashboard/configurations/new` | Create Commission Config | Creation form (SUPER_ADMIN only) |
| `/dashboard/configurations/[id]` | Commission Config Detail | View type, rate, flat amount, validity |
| `/dashboard/configurations/[id]/edit` | Edit Commission Config | Edit form (SUPER_ADMIN only) |

### Telebirr Config

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/telebirr-config` | Telebirr Configuration | Manage Telebirr credentials (merchant code, RSA keys) |

### Invoice Credentials

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/invoice-credentials` | Invoice Config | Ethiopian MoR CORE API credentials + register invoices |

### Invoices

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/invoices` | Invoice Report | Tabbed view (Invoice/Receipt History), search, date range |
| `/dashboard/invoices/[id]` | Invoice Detail | Collapsible detail, print/PDF generation |
| `/dashboard/invoices/upload` | Bulk Upload | Drag-and-drop Excel/CSV upload |
| `/dashboard/invoices/receipt` | Receipts | View/print receipts (RRN, type, seller TIN filters) |
| `/dashboard/invoices/withholding` | Withholding | Withholding tax receipts |

### Settings

| Route | Page | Description |
|-------|------|-------------|
| `/dashboard/settings` | Profile & Password | Edit name/phone/email, upload photo, change password |

---

## API Routes

| Route | Description |
|-------|-------------|
| `/api/parking-proxy/[...path]` | Backend proxy (bypasses CORS) |

---

## Role Visibility

| Section | SUPER_ADMIN | ADMIN | OWNER | ATTENDANT |
|---------|:-----------:|:-----:|:-----:|:---------:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Bookings | ✅ | ✅ | ✅ | ✅ |
| Customers | ✅ | ✅ | ❌ | ❌ |
| Vehicles | ✅ | ✅ | ❌ | ❌ |
| Users | ✅ | ✅ | ❌ | ❌ |
| Parking Users | ✅ | ✅ | ✅ | ❌ |
| Parkings | ✅ | ✅ | ✅ | ❌ |
| Wallets | ✅ | ✅ | ✅ | ❌ |
| Commissions | ✅ | ❌ | ❌ | ❌ |
| Configurations | ✅ | ✅ | ❌ | ❌ |
| Invoices | ✅ | ✅ | ✅* | ❌ |
| Settings | ✅ | ✅ | ✅ | ✅ |
| Portal | ✅ | ✅ | ✅ | ✅ |

*Invoices visible to OWNER when `needInvoice` flag is set.
