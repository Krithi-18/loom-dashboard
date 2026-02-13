# Gowtham Looms - Billing & Inventory Management System

A production-ready billing and inventory management system for spare parts trading businesses. Built with React.js, Node.js, Express.js, and MongoDB with full GST compliance for India.

## Features

### 🔐 Authentication
- Single Admin Login (no staff roles)
- Secure JWT-based authentication
- Password encryption with bcryptjs
- Session management

### 📦 Inventory Management
- Spare Part Master with full details:
  - Part Number (unique constraint)
  - Machine Type (Power Loom, Auto Loom, Rapier, Airjet, Other)
  - Category, Brand, HSN Code
  - GST %, Purchase & Selling Price
  - Current Stock tracking with opening stock
  - Minimum stock level with alerts
  - Rack/Bin location tracking
- Auto-stock management:
  - Stock reduction on billing
  - Stock increase on purchases
  - Insufficient stock prevention
  - Low stock highlighting

### 🛒 Purchase & Stock Inward
- Supplier Master management
- Purchase entry with multiple items
- Auto stock increase on purchase save
- Purchase return with stock reversal
- Supplier invoice tracking

### 🧾 Billing / Sales Invoices
- Auto-generated invoice numbers
- Customer selection or quick add
- Multiple items per invoice
- Real-time GST calculations:
  - CGST/SGST for intrastate (same state code)
  - IGST for interstate
- Discount support per item
- Subtotal, tax, and grand total calculations
- **NO payment tracking (billing records only)**
- PDF invoice generation (A4 & printable)
- "Amount for Accounting Purpose Only" note

### 👥 Customer Management
- Customer Master with GSTIN
- View customer-wise invoice history
- No outstanding/credit tracking

### 📊 Reports Module
- **Sales Reports:** Daily, Monthly, Part-wise, Machine type-wise
- **Inventory Reports:** Current stock, Low stock, Stock movement
- **GST Reports:** HSN-wise summary, Tax collected
- Export to PDF and Excel

### 🏢 Business Settings
- Business Name, Address, Mobile, GSTIN
- Invoice prefix configuration
- Financial year setup
- Logo upload support

### 🖥️ Dashboard
- Today's Sales Amount
- Monthly Sales Amount
- Total Spare Parts count
- Low Stock Count
- Quick navigation links
- Sales trend charts (ready for integration)

### 🎨 UI/UX
- **Top Navigation** (no sidebar) with responsive hamburger menu
- Card-based dashboard design
- Table-focused inventory/billing pages
- Industrial professional theme (Steel Blue / Dark Grey / White)
- Fully responsive (Desktop, Tablet, Mobile)
- Fast global search (name, part number, machine type)

## Technology Stack

- **Frontend:** React.js 18
- **Backend:** Node.js + Express.js
- **Database:** MongoDB
- **Authentication:** JWT + bcryptjs
- **PDF Generation:** jsPDF + jsPDF-autotable
- **HTTP Client:** Axios
- **Styling:** CSS3 with responsive grid

## Project Structure

```
project2/
├── server/
│   ├── models/              # Mongoose schemas
│   │   ├── User.js
│   │   ├── BusinessSettings.js
│   │   ├── SparePart.js
│   │   ├── Supplier.js
│   │   ├── Purchase.js
│   │   ├── Customer.js
│   │   └── Invoice.js
│   ├── routes/              # API endpoints
│   │   ├── auth.js
│   │   ├── settings.js
│   │   ├── parts.js
│   │   ├── suppliers.js
│   │   ├── purchases.js
│   │   ├── customers.js
│   │   ├── invoices.js
│   │   └── reports.js
│   ├── .env.example         # Environment template
│   ├── package.json
│   └── server.js            # Express app entry
└── client/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── auth/
    │   │   │   ├── Login.js
    │   │   │   └── Auth.css
    │   │   ├── pages/       # Main application pages
    │   │   │   ├── Dashboard.js
    │   │   │   ├── Inventory.js
    │   │   │   ├── Billing.js
    │   │   │   ├── Purchases.js
    │   │   │   ├── Customers.js
    │   │   │   ├── Reports.js
    │   │   │   └── Settings.js
    │   │   ├── routing/
    │   │   │   └── PrivateRoute.js
    │   │   ├── Layout.js    # Top nav & common layouts
    │   │   └── Dashboard.js # Old dashboard (can be removed)
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── hooks/
    │   │   └── useSearchParts.js
    │   ├── styles/
    │   │   ├── index.css
    │   │   ├── Layout.css
    │   │   ├── Dashboard.css
    │   │   ├── Inventory.css
    │   │   ├── Billing.css
    │   │   ├── Purchases.css
    │   │   ├── Customers.css
    │   │   ├── Settings.css
    │   │   └── Reports.css
    │   ├── utils/
    │   │   └── export.js    # PDF & Excel export
    │   ├── api.js           # API client
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── .gitignore
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Copy environment template:
   ```powershell
   cd server
   cp .env.example .env
   ```

2. Update `.env` with your MongoDB URI and JWT secret:
   ```
   MONGO_URI=mongodb://localhost:27017/gowtham_looms
   JWT_SECRET=your_jwt_secret_here
   ADMIN_EMAIL=admin@example.com
   ADMIN_PASSWORD=change_this
   ```

3. Install dependencies:
   ```powershell
   npm install
   ```

4. Start the server:
   ```powershell
   npm run dev    # Development with nodemon
   npm start      # Production
   ```

   Server runs on `http://localhost:5000`

### Frontend Setup

1. Install dependencies:
   ```powershell
   cd ../client
   npm install
   ```

2. Start the app:
   ```powershell
   npm start
   ```

   App runs on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with email & password
- `GET /api/auth/me` - Get current user (requires token)

### Settings
- `GET /api/settings` - Get business settings
- `PUT /api/settings` - Update business settings

### Spare Parts
- `POST /api/parts` - Create spare part
- `GET /api/parts` - List parts (with optional `?q=search`)
- `GET /api/parts/:id` - Get single part
- `PUT /api/parts/:id` - Update part
- `DELETE /api/parts/:id` - Delete part

### Suppliers
- `POST /api/suppliers` - Create supplier
- `GET /api/suppliers` - List suppliers
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

### Purchases
- `POST /api/purchases` - Record purchase (increases stock)
- `POST /api/purchases/return` - Record purchase return (decreases stock)
- `GET /api/purchases` - List purchases

### Customers
- `POST /api/customers` - Create customer
- `GET /api/customers` - List customers
- `PUT /api/customers/:id` - Update customer
- `GET /api/customers/:id/invoices` - Get customer invoices

### Invoices
- `POST /api/invoices` - Create invoice (decreases stock, calculates GST)
- `GET /api/invoices` - List invoices
- `GET /api/invoices/:id` - Get single invoice

### Reports
- `GET /api/reports/sales/daily` - Daily sales summary
- `GET /api/reports/sales/monthly` - Monthly sales summary
- `GET /api/reports/sales/parts` - Part-wise sales
- `GET /api/reports/inventory/current` - Current stock report
- `GET /api/reports/inventory/low` - Low stock report

## Usage Guide

### First Login
1. Start backend server
2. Start frontend
3. Navigate to `http://localhost:3000/login`
4. Login with credentials from `.env`:
   - Email: `admin@example.com` (or your ADMIN_EMAIL)
   - Password: Set in ADMIN_PASSWORD

### Adding Spare Parts
1. Go to **Inventory** page
2. Click **+ Add Part**
3. Fill in all required fields including:
   - Part Name & Number (unique)
   - Machine Type
   - Selling & Purchase Price
   - Opening Stock
   - HSN Code & GST %
4. Click **Save**

### Creating an Invoice
1. Go to **Billing** page
2. Click **+ Create Invoice**
3. Select or add customer
4. Add invoice items:
   - Select spare part (auto-fills selling price & GST)
   - Adjust quantity & discount
5. System auto-calculates CGST/SGST/IGST based on GSTIN
6. Click **Create Invoice**
7. Click **Download PDF** to get invoice

### Recording Purchases
1. Go to **Purchases** page
2. Click **+ Record Purchase**
3. Select supplier
4. Add items with quantity & purchase price
5. Stock automatically increases on save

### Viewing Reports
1. Go to **Reports** page
2. Select report type:
   - Daily/Monthly Sales
   - Part-wise Sales
   - Current/Low Stock
3. View and export to PDF/Excel

## GST Compliance

The system handles India-specific GST rules:
- **Intrastate:** CGST + SGST (split 50-50 of total GST %)
- **Interstate:** IGST (full GST % as IGST)
- **Determination:** Based on first 2 characters of GSTIN (state codes)

All invoices show "Amount for Accounting Purpose Only" note.

## Security Features

- JWT token-based authentication
- Password hashing with bcryptjs (10 salt rounds)
- Token expiration (7 days)
- Protected API routes (require x-auth-token header)
- Single admin user only (no multi-user complexity)

## Future Enhancements

- Email invoice delivery
- Barcode/QR code generation
- Stock movement audit trail
- Multi-currency support
- Advanced analytics & dashboards
- Mobile app (React Native)
- Payment gateway integration (optional)

## Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running locally or Atlas connection is valid
- Check MONGO_URI in `.env`

**Port Already in Use:**
- Change PORT in `.env` or kill process on port 5000/3000

**API Calls Failing:**
- Ensure backend is running on correct port
- Check browser console for errors
- Verify token is being sent in x-auth-token header

**Invoice PDF Not Downloading:**
- Ensure jsPDF is installed: `npm install jspdf jspdf-autotable`

## License

Proprietary - Gowtham Looms Business System

## Support

For issues and feature requests, contact the development team.
