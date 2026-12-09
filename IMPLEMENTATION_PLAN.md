# 🏗️ RentFlow — Complete System Architecture & Master Implementation Plan
**Problem Statement 2: Rental Management Application**
**Document Version:** 1.1.0 • **Status:** Implemented (YouPI-PG UPI + Unified Express/Frontend) • **Date:** December 2026

---

## 1. Frontend Audit & Mock Data Inventory

An inspection of the workspace frontend files (`index.html`, `products.html`, `product.html`, `basket-builder.html`, `demand-radar.html`, `pricing.html`, `dashboard.html`, `checkout.html`, and `admin-*.html`) reveals where client-side mock logic, static HTML, or `localStorage` fallbacks currently operate and require production REST APIs:

| Page / Component | Current Mock / Hardcoded Data | Required Real Backend API | Action Needed |
| :--- | :--- | :--- | :--- |
| **`index.html` (Home)** | • Static categories array<br>• Hardcoded Bento pricing calculator formulas in `script.js`<br>• Simulated search redirect | • `GET /api/categories`<br>• `POST /api/pricing/calculate`<br>• `GET /api/products/featured` | Connect categories and dynamic bento pricing calculator to live server rate calculations. |
| **`index.html` & All Pages (Auth Modal)** | • `handleSendOtp()` simulates 6-digit code `123456` in `#otp-code-preview`<br>• Stores raw identifier in `localStorage.setItem('rentflow_user')` | • `POST /api/auth/send-otp`<br>• `POST /api/auth/verify-otp`<br>• `GET /api/auth/me` | Implement real OTP generation with HMAC digest/bcrypt hash, rate-limiting, and JWT issuance with HTTP-only cookies. |
| **`products.html` (Catalog)** | • Falls back to `PRODUCTS` array in `rentflow-catalog.js`<br>• Availability is hardcoded `availableUnits: 4`<br>• Keyword search is basic client-side regex | • `GET /api/products?category=&search=&duration=&sort=`<br>• `GET /api/products/:id/availability?startDate=&endDate=` | Query live MongoDB inventory with dynamic pagination, category filters, and real-time date-range conflict validation. |
| **`product.html` (Detail & Configurator)** | • Hardcoded gallery images and specifications<br>• Static accessories list<br>• Stores active quote in `sessionStorage.setItem('rentflow_active_quotation')` | • `GET /api/products/:id`<br>• `GET /api/products/:id/availability-timeline`<br>• `POST /api/quotations` | Fetch dynamic serialized equipment details, buffer windows, and persist quotations to MongoDB with unique `quotationId`. |
| **`basket-builder.html` (AI Basket Builder)** | • `PRESETS` array hardcoded in `rentflow-basket-builder.js`<br>• Client-side regex requirement parser<br>• Manual bundle heuristic selection | • `POST /api/ai/basket-builder`<br>• `POST /api/quotations/bulk` | Connect to Google Gemini API with Function Calling & structured JSON schema grounded on live available inventory and pricing rules. |
| **`demand-radar.html` (AI Demand Radar)** | • Hardcoded `SAMPLE_DATASETS` in `rentflow-radar.js`<br>• Fixed categories, unmet gap scores (89/100), and top 5 opportunity cards | • `GET /api/analytics/demand-radar` | Calculate real unmet demand scores from search logs, cart drop-offs, and stock utilization rates. |
| **`pricing.html` (Membership Plans)** | • Static HTML cards ("Starter", "Pro Creator ₹2,500/mo", "Enterprise ₹7,900/mo")<br>• Buttons do not initiate subscriptions | • `GET /api/membership/plans`<br>• `POST /api/membership/subscribe` | Support customer segment upgrades (Standard, VIP, Corporate) influencing pricelist discounts. |
| **`dashboard.html` (Customer Dashboard)** | • Hardcoded stats: `₹1,02,400`, `2 Gear Kits`, `3,850 pts`<br>• Hardcoded equipment list (`#FX3-9821`, `#CAMP-4402`)<br>• Dead buttons: "Extend Booking", "Generate Return QR" | • `GET /api/customer/dashboard`<br>• `POST /api/orders/:id/extend`<br>• `GET /api/orders/:id/return-qr` | Fetch logged-in user's active orders, return deadlines, payment ledgers, and return QR codes from MongoDB. |
| **`checkout.html`** | • Fallback quotation generated client-side<br>• E-signature canvas drawn client-side and submitted as dataURL | • `GET /api/quotations/:id`<br>• `POST /api/payments/youpi/create-session`<br>• `GET /api/payments/youpi/session/:sessionId`<br>• `POST /api/payments/youpi/verify` | Server-side YouPI-PG UPI QR/session creation, ₹0 waiver / `"I Have Paid"` confirmation, contract signature persistence, and atomic stock reservation. |
| **`admin-inventory.html`** | • In-memory CRUD array<br>• Simulated Gantt bars with client-side date arithmetic | • `GET /api/admin/inventory`<br>• `GET /api/admin/inventory/calendar`<br>• `POST /api/admin/inventory/products`<br>• `PUT /api/admin/inventory/units/:id/status` | Read serialized equipment units, real reservation blocks, and turnaround maintenance buffer locks. |
| **`admin-pricelists.html`** | • Hardcoded customer segment markdown sheets and discount rules in UI state | • `GET /api/admin/pricelists`<br>• `POST /api/admin/pricelists`<br>• `GET /api/admin/rules`<br>• `POST /api/admin/rules`<br>• `POST /api/admin/pricing/calculate-preview` | Persistent pricelist engine supporting duration tiers, customer segments, discount rules, and validity periods. |
| **`admin-operations.html`** | • In-memory Kanban state (6 columns: Reserved to Overdue)<br>• Simulated photo comparison | • `GET /api/admin/operations`<br>• `POST /api/admin/operations/pickup/:id`<br>• `POST /api/admin/operations/return/:id`<br>• `POST /api/admin/operations/complete-turnaround/:unitId` | Execute 1-click pickup dispatches, generate handover documents, process return inspections, auto-apply late fees, and release turnaround buffers. |
| **`admin-reports.html`** | • Hardcoded summary numbers and mock Chart.js data arrays | • `GET /api/admin/reports?period=&category=&segment=`<br>• `GET /api/admin/reports/export-pdf`<br>• `GET /api/admin/reports/export-xlsx`<br>• `GET /api/admin/reports/export-csv` | Aggregate live MongoDB sales, active rentals, top customers, fleet utilization, and stream exports. |

---

## 2. Architecture Overview & Folder Structure

RentFlow backend is designed as a modular, layered Express.js architecture adhering to the Service-Repository pattern with strict domain isolation:

```
rentflow-backend/
├── config/
│   ├── db.js                 # MongoDB Atlas Mongoose connection & pooling
│   ├── youpi.js              # YouPI-PG Direct UPI URI, QR SVG & HMAC webhook engine
│   ├── appwrite.js           # Optional Appwrite OTP auth helper
│   ├── gemini.js             # Google Generative AI client configuration
│   └── mailer.js             # Nodemailer transporter & template compiler
├── controllers/
│   ├── authController.js     # OTP issuance, verification & JWT management
│   ├── productController.js  # Catalog browse, search, and availability checks
│   ├── quotationController.js# Quotation compilation, discounts & contract signing
│   ├── orderController.js    # Order lifecycle, pickup & return operations
│   ├── paymentController.js  # YouPI-PG UPI sessions, instant paid confirmation & webhooks
│   ├── pricingController.js  # Pricelist CRUD & simulation preview
│   ├── reportController.js   # KPI aggregation & PDF/XLSX/CSV exports
│   └── aiController.js       # Gemini AI Assistant, Basket Builder & RAG FAQ
├── services/
│   ├── availabilityService.js# Concurrency locking, interval overlap & buffers
│   ├── pricingEngine.js      # Multi-tier duration curves, segments & best-price picker
│   ├── contractService.js    # PDFKit rental agreement generator with canvas e-sig
│   ├── notificationService.js# Multi-channel alerts (Email & SMS mock)
│   ├── geminiService.js      # Prompt engineering, tool calling & fallback parsing
│   └── exportService.js      # PDF, ExcelJS, and json2csv stream builders
├── models/
│   ├── User.js               # Customers, Admins & Staff accounts
│   ├── Product.js            # Rentable catalog lines & specifications
│   ├── InventoryUnit.js      # Physical serialized assets (barcodes/tags)
│   ├── Pricelist.js          # Segment & duration rate rules
│   ├── DiscountRule.js       # Promotional & category discount rules
│   ├── Quotation.js          # Pre-booking cost breakdowns & soft-locks
│   ├── Order.js              # Confirmed bookings, pickup/return docs & signatures
│   ├── Payment.js            # YouPI-PG UPI transaction ledger & escrow statuses
│   ├── NotificationLog.js    # Deduplication & reminder audit trails
│   └── SystemSetting.js      # Dynamic operational configs (N-day lead time, buffers)
├── middleware/
│   ├── auth.js               # JWT bearer token verification
│   ├── rbac.js               # Role-based access control (Customer vs Seller/Admin)
│   ├── validate.js           # Zod schema validation middleware
│   ├── rateLimiter.js        # Express-rate-limit presets for auth & AI
│   └── errorHandler.js       # Centralized HTTP error handler & formatting
├── jobs/
│   ├── scheduler.js          # Node-cron initialization & job registry
│   ├── returnReminderJob.js  # Pre-return alert job (N-days configurable)
│   ├── overdueFeeJob.js      # Hourly late-return detection & penalty compounding
│   └── bufferReleaseJob.js   # Automated maintenance turnaround unlocker
├── utils/
│   ├── dateUtils.js          # Timezone-safe date arithmetic & overlap checks
│   └── logger.js             # Structured logging with timestamps
├── seed/
│   └── seedData.js           # Full catalog, pricelists, rules & test orders
├── server.js                 # App entry point, CORS, security headers & listen
├── package.json              # Dependencies and run scripts
└── .env.example              # Template environment variables
```

### System Architecture Diagram

```
+----------------------------------------------------------------------------------------------------+
|                                    CUSTOMER & SELLER CLIENTS                                       |
|  Existing Static Frontend (Deployed on Vercel) - https://rental-management-frontend-nufs.vercel.app |
|  - Storefront (index, products, product)    - AI Studio (basket-builder, demand-radar)             |
|  - Customer Portal (dashboard, checkout)   - Admin Operations (admin-inventory, pricelists, etc.) |
+-------------------------------------------------+--------------------------------------------------+
                                                  | HTTPS / REST / JSON (CORS Whitelisted)
                                                  v
+----------------------------------------------------------------------------------------------------+
|                                    RENTFLOW EXPRESS BACKEND                                        |
|  Runtime: Node.js 20 LTS + Express.js • Hosted on Render.com (24/7 Web Service)                   |
|                                                                                                    |
|  [Security & Routing Layer]                                                                        |
|  - Helmet (HSTS, CSP) • CORS (Vercel Origin) • Zod Input Validation • Express Rate Limiters        |
|  - JWT Bearer Authentication & Role-Based Access Control (Customer / Seller-Admin)                |
|                                                                                                    |
|  [Domain Services & Engines]                                                                       |
|  +-----------------------------+ +-----------------------------+ +-------------------------------+ |
|  | Pricing Engine              | | Availability & Buffer Engine| | Order Lifecycle State Machine | |
|  | - Duration Markdown Curves  | | - Serialized Unit Tracking  | | - Quotation -> Reservation    | |
|  | - Customer Segment Sheets   | | - Anti-Overbooking Lock     | | - Pickup Handover Slip        | |
|  | - Discount Rule Matcher     | | - Mandatory 4h Buffer       | | - Return Check-in & Escrow    | |
|  +-----------------------------+ +-----------------------------+ +-------------------------------+ |
|  +-----------------------------+ +-----------------------------+ +-------------------------------+ |
|  | Google Gemini AI Service    | | YouPI-PG Direct UPI Service | | Background Cron Schedulers    | |
|  | - Rental Assistant & Search | | - UPI URI & SVG QR Engine   | | - N-Day Pre-Return Reminders  | |
|  | - AI Basket Builder Engine  | | - ₹0 Waiver & Instant Confirm| | - Hourly Overdue Penalties    | |
|  | - Grounded Policy RAG Chat  | | - HMAC-SHA256 Webhook       | | - Turnaround Auto-Release     | |
|  +-----------------------------+ +-----------------------------+ +-------------------------------+ |
+-----------------------+------------------------+-----------------------+---------------------------+
                        |                        |                       |
                        v                        v                       v
+-------------------------------+ +------------------------------+ +---------------------------------+
|     MONGODB ATLAS CLUSTER     | |     EXTERNAL INTEGRATIONS    | |       DOCUMENT EXPORTS          |
|  Database: `rentflow_prod`    | |  - YouPI-PG Direct UPI / QR  | |  - PDFKit: Signed Contracts     |
|  - Multi-Document ACID Txns   | |  - Google Gemini 1.5 Flash   | |  - PDFKit: Handover Slips       |
|  - Compound Sparse Indexes    | |  - Nodemailer (SMTP Email)   | |  - ExcelJS: Financial Ledgers   |
|  - Optimistic Concurrency (__v)| |  - Cloudinary (Photo Intake) | |  - json2csv: Streaming CSV      |
+-------------------------------+ +------------------------------+ +---------------------------------+
```

---

## 3. Technology Stack & Tool Justifications

| Tool / Dependency | Purpose in RentFlow | Architectural Justification |
| :--- | :--- | :--- |
| **Node.js (v20 LTS) & Express** | Core REST API Backend | High throughput, asynchronous non-blocking event loop ideal for concurrent reservation requests, payment verification, and scheduler execution. |
| **MongoDB Atlas (Mongoose ODM)** | Primary Data Store | Flexible document model accommodates nested accessories, dynamic pricing rules, inspection checklists, and serialized units. Native multi-document ACID transactions guarantee concurrency control. |
| **YouPI-PG Direct UPI (`qrcode` + `crypto`)** | Payment Gateway (0% Fee UPI) | Generates standard `upi://pay` deep links and SVG QR codes locally (or via external YouPI-PG server) with optional ₹0 checkout waiver, instant `"I Have Paid"` confirmation, and HMAC-SHA256 webhooks. |
| **Google Gemini API (`@google/generative-ai`)** | Generative AI & Function Calling | High-speed, cost-effective reasoning via Gemini 1.5 Flash. Native support for structured JSON schemas and function calling grounded strictly in live catalog inventory. |
| **`jsonwebtoken` (JWT)** | Stateless Authentication | Secure, scalable authorization tokens containing user identity and role (`CUSTOMER`, `ADMIN`), passed via HTTP-only cookies or Authorization headers. |
| **`bcryptjs`** | Secret Hashing | Secure hashing for staff credentials and temporary OTP verification digests to prevent plaintext leakage. |
| **`node-cron`** | Background Task Scheduler | In-process cron runner for periodic tasks: sending return reminders `N` days ahead, calculating hourly late fees, and releasing completed turnaround buffers without external dependencies. |
| **`nodemailer`** | Automated Notifications | Sends rich HTML return reminders, pickup slips, and late notices to customers and depot staff via SMTP. |
| **`pdfkit` & `pdfkit-table`** | Contract & Slip Generation | Generates dynamic, legally compliant rental contracts with embedded HTML5 canvas signatures, pickup slips, and return receipts on-the-fly. |
| **`exceljs`** | Formatted Spreadsheet Export | Produces styled multi-tab `.xlsx` financial and operations reports with headers, number formatting, and formula totals. |
| **`json2csv`** | RFC-4180 CSV Export | Fast streaming generation of tabular CSV inventory and order ledgers compatible with external ERPs and spreadsheet tools. |
| **`cloudinary` & `multer`** | Media Storage | Secure cloud storage for captured digital contract signatures, pre-rental baseline equipment photos, and post-return check-in intake images. |
| **`zod`** | Schema Validation | Type-safe runtime input validation on request bodies, query parameters, and route params to prevent SQL/NoSQL injection and bad payloads. |
| **`helmet`** | HTTP Security Headers | Enforces essential security headers (HSTS, clickjacking prevention, XSS filter, sniffing protection). |
| **`cors`** | Cross-Origin Resource Sharing | Strictly whitelists the deployed Vercel frontend URL to prevent unauthorized browser-based cross-origin calls. |
| **`express-rate-limit`** | Brute-force & Abuse Defense | Prevents OTP SMS flooding and abuse of AI chat endpoints by limiting requests per IP window. |

---

## 4. MongoDB Schema Design & Anti-Overbooking Concurrency Model

### 4.1 Schema Definitions (Mongoose)

#### 1. `User` Collection
```javascript
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, index: true },
  phone: { type: String, required: true, index: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['CUSTOMER', 'ADMIN', 'STAFF'], default: 'CUSTOMER', index: true },
  customerSegment: { type: String, enum: ['Standard', 'VIP', 'Corporate'], default: 'Standard' },
  otpHash: { type: String },
  otpExpiresAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});
```

#### 2. `Product` Collection
```javascript
const ProductSchema = new mongoose.Schema({
  sku: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, index: 'text' },
  category: { type: String, required: true, index: true },
  description: { type: String },
  imageUrl: { type: String, required: true },
  gallery: [{ type: String }],
  isRentable: { type: Boolean, default: true, index: true },
  stockCount: { type: Number, required: true, min: 0 },
  // Multi-unit pricing tiers
  hourlyRate: { type: Number, required: true },
  dailyRate: { type: Number, required: true },
  weeklyRate: { type: Number, required: true },
  monthlyRate: { type: Number, required: true },
  securityDeposit: { type: Number, default: 0 },
  maintenanceBufferHours: { type: Number, default: 4 }, // Mandatory turnaround buffer
  lateFeeDailyPercent: { type: Number, default: 15 },    // 15% of daily rate per late day
  specifications: [{ label: String, value: String }],
  accessories: [{
    id: String,
    name: String,
    category: String,
    dailyPrice: Number,
    imageUrl: String
  }],
  tags: [{ type: String, index: true }]
}, { timestamps: true });
```

#### 3. `InventoryUnit` Collection (Serialized Assets)
```javascript
const InventoryUnitSchema = new mongoose.Schema({
  unitId: { type: String, required: true, unique: true, index: true }, // e.g. "CAM-FX3-U1"
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  serialNumber: { type: String, required: true, unique: true },
  status: { 
    type: String, 
    enum: ['AVAILABLE', 'RESERVED', 'WITH_CUSTOMER', 'MAINTENANCE', 'OVERDUE'], 
    default: 'AVAILABLE',
    index: true 
  },
  conditionGrade: { type: String, enum: ['MINT', 'GOOD', 'FAIR', 'DAMAGED'], default: 'MINT' },
  maintenanceStatus: { type: String, default: 'Certified & Clean' },
  location: { type: String, default: 'Depot Central Bay 1' },
  currentOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null }
}, { timestamps: true });
```

#### 4. `Pricelist` Collection
```javascript
const PricelistSchema = new mongoose.Schema({
  name: { type: String, required: true },
  segment: { type: String, enum: ['Standard', 'VIP', 'Corporate', 'ALL'], default: 'ALL', index: true },
  discountPercent: { type: Number, default: 0, min: 0, max: 100 },
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  isActive: { type: Boolean, default: true, index: true },
  durationRules: [{
    minDays: Number,
    maxDays: Number,
    discountPercent: Number, // e.g. 7-13 days -> 18%
    label: String
  }]
}, { timestamps: true });
```

#### 5. `DiscountRule` Collection
```javascript
const DiscountRuleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['PERCENTAGE', 'FIXED'], required: true },
  value: { type: Number, required: true },
  targetSegment: { type: String, default: 'ALL' },
  targetCategory: { type: String, default: 'ALL' },
  minDurationDays: { type: Number, default: 1 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true, index: true }
}, { timestamps: true });
```

#### 6. `Quotation` Collection
```javascript
const QuotationSchema = new mongoose.Schema({
  quotationNumber: { type: String, required: true, unique: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerDetails: {
    name: String,
    email: String,
    phone: String
  },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    quantity: { type: Number, default: 1 },
    durationDays: Number,
    dailyRate: Number,
    baseAmount: Number,
    discountAmount: Number,
    depositAmount: Number,
    lineTotal: Number
  }],
  subtotal: { type: Number, required: true },
  segmentDiscount: { type: Number, default: 0 },
  ruleDiscount: { type: Number, default: 0 },
  securityDeposit: { type: Number, required: true },
  totalPayable: { type: Number, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['DRAFT', 'CONFIRMED', 'EXPIRED'], default: 'DRAFT' },
  expiresAt: { type: Date, index: { expires: '24h' } } // Auto-purge old draft quotations
}, { timestamps: true });
```

#### 7. `Order` Collection (Reservations & Rentals)
```javascript
const OrderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true, index: true }, // "ORD-88201"
  quotationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quotation' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customerDetails: {
    name: String,
    email: String,
    phone: String
  },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    productName: String,
    unitId: String,          // Assigned Serial Unit Tag (e.g. "CAM-FX3-U1")
    serialNumber: String,
    quantity: Number
  }],
  status: { 
    type: String, 
    enum: ['RESERVED', 'PICKUP_SCHEDULED', 'WITH_CUSTOMER', 'RETURN_DUE', 'RETURNED', 'OVERDUE', 'CANCELLED'],
    default: 'RESERVED',
    index: true 
  },
  startDate: { type: Date, required: true, index: true },
  endDate: { type: Date, required: true, index: true },
  bufferEndDate: { type: Date, required: true, index: true }, // End Date + Buffer Hours
  actualPickupDate: { type: Date },
  actualReturnDate: { type: Date },
  pricing: {
    subtotal: Number,
    discounts: Number,
    securityDeposit: Number,
    totalAmount: Number,
    amountPaid: Number,
    balanceDue: Number,
    lateFeeAccrued: { type: Number, default: 0 },
    damageDeduction: { type: Number, default: 0 },
    depositRefunded: { type: Number, default: 0 }
  },
  paymentOption: { type: String, enum: ['FULL_UPFRONT', 'DEPOSIT_ESCROW'], required: true },
  contractSignatureDataUrl: { type: String }, // E-signature from canvas
  contractSignedAt: { type: Date },
  returnInspection: {
    intakeCondition: { type: String, enum: ['Pristine', 'Minor Wear', 'Damage Flagged'] },
    notes: String,
    preRentalPhoto: String,
    postReturnPhoto: String,
    technicianName: String,
    inspectedAt: Date
  }
}, { timestamps: true });
```

#### 8. `Payment` Collection
```javascript
const PaymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  gateway: { type: String, default: 'YOUPI_PG' },
  gatewayOrderId: { type: String, index: true },
  gatewayPaymentId: { type: String, sparse: true, index: true },
  gatewaySignature: { type: String },
  amount: { type: Number, required: true }, // in INR (supports ₹0 checkout)
  amountInPaise: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentType: { type: String, enum: ['FULL_UPFRONT', 'DEPOSIT', 'BALANCE_AT_PICKUP', 'LATE_FEE_SETTLEMENT'], required: true },
  status: { type: String, enum: ['CREATED', 'CAPTURED', 'FAILED', 'REFUNDED'], default: 'CREATED', index: true },
  idempotencyKey: { type: String, sparse: true, index: true }
}, { timestamps: true });
```

#### 9. `SystemSetting` Collection
```javascript
const SystemSettingSchema = new mongoose.Schema({
  notificationLeadTimeDays: { type: Number, default: 2 }, // Configurable N
  maintenanceBufferHours: { type: Number, default: 4 },
  defaultLateFeePercentDaily: { type: Number, default: 15 },
  activeCurrency: { type: String, default: 'INR (₹)' }
});
```

---

### 4.2 Concurrency & Anti-Overbooking Mechanism

Preventing overbooking under high concurrent checkout volume is a foundational requirement. RentFlow enforces a **Two-Tier Reservation Strategy** combining atomic unit allocation with MongoDB multi-document ACID transactions:

```
  [Checkout Request] (Quantity = Q, StartDate = S, EndDate = E)
          │
          ▼
  1. Calculate Buffer Window: BufferEndDate = E + Product.maintenanceBufferHours
          │
          ▼
  2. START MongoDB ACID Transaction Session
          │
          ▼
  3. Find Active Conflicts:
     Query Orders matching:
       - items.productId == TargetProduct
       - status IN ['RESERVED', 'PICKUP_SCHEDULED', 'WITH_CUSTOMER', 'OVERDUE']
       - Date overlap condition: (Order.startDate < BufferEndDate) AND (Order.bufferEndDate > S)
     Extract: ConflictingUnitIds[]
          │
          ▼
  4. Atomic Unit Selection Query:
     Find `Q` units in `InventoryUnit` where:
       - productId == TargetProduct
       - _id NOT IN (ConflictingUnitIds)
       - status NOT IN ('MAINTENANCE')
          │
          ├─────────────────────────────────────────┐
     [Available Units < Q]                 [Available Units >= Q]
          │                                         │
          ▼                                         ▼
     ABORT TRANSACTION                     5. ATOMIC UPDATE:
     Throw HTTP 409 Conflict:                 Update allocated units to `RESERVED`
     "Item exhausted for selected dates"       Set `currentOrderId`
                                                    │
                                                    ▼
                                           6. CREATE Order Record
                                           7. COMMIT TRANSACTION Session
```

#### Production Query Implementation:
```javascript
async function reserveUnitsWithConcurrency(session, productId, qty, startDate, endDate, bufferHours, orderId) {
  const bufferEndDate = new Date(endDate.getTime() + bufferHours * 60 * 60 * 1000);

  // 1. Fetch currently occupied units in overlapping window
  const conflictingOrders = await Order.find({
    'items.productId': productId,
    status: { $in: ['RESERVED', 'PICKUP_SCHEDULED', 'WITH_CUSTOMER', 'OVERDUE'] },
    startDate: { $lt: bufferEndDate },
    bufferEndDate: { $gt: startDate }
  }).session(session).select('items.unitId');

  const occupiedUnitIds = conflictingOrders.flatMap(o => o.items.map(i => i.unitId)).filter(Boolean);

  // 2. Fetch required available physical units
  const availableUnits = await InventoryUnit.find({
    productId: productId,
    unitId: { $nin: occupiedUnitIds },
    status: { $nin: ['MAINTENANCE'] }
  }).limit(qty).session(session);

  if (availableUnits.length < qty) {
    throw new Error(`OVERBOOKING_PREVENTED: Only ${availableUnits.length} of ${qty} units available for this date window.`);
  }

  // 3. Mark units as reserved for this order
  const unitIds = availableUnits.map(u => u._id);
  await InventoryUnit.updateMany(
    { _id: { $in: unitIds } },
    { $set: { status: 'RESERVED', currentOrderId: orderId } }
  ).session(session);

  return availableUnits;
}
```

---

## 5. Pricing Engine Design & Worked Examples

The RentFlow Pricing Engine evaluates multiple pricing dimensions hierarchically:
1. **Time-Dependent Rate Determination**: Selects optimal base interval (Hourly for $<24$h, Daily for $1-6$ days, Weekly rate or Daily $\times$ Days for $7-29$ days, Monthly rate for $30+$ days).
2. **Duration Tier Markdown**: Applies automatic duration discounts ($1-2$ days: $0\%$, $3-6$ days: $10\%$, $7-13$ days: $18\%$, $14+$ days: $25\%$).
3. **Customer Segment Adjustment**: Evaluates active Pricelists for customer tier (Standard: $0\%$, VIP: $10\%$ markdown, Corporate: $15\%$ rate sheet).
4. **Discount Rules & Validity**: Evaluates active promotional rules (category or duration matches).
5. **Non-Stacking Safeguard**: The engine selects the **maximum beneficial discount** between the duration tier and promotional rule, or stacks segment discount first and applies the promotional rule to the residual amount, capped at a maximum of $40\%$ total markdown.

### 5.1 Three Worked Mathematical Examples

#### Example 1: Standard Retail Customer — 3-Day Weekend Camera Rental
* **Product**: Pro Cinema Camera Rig (Sony FX3)
* **Customer Segment**: Standard Retail
* **Duration**: 3 Days ($72$ Hours)
* **Base Daily Rate**: ₹3,500/day
* **Calculation**:
  1. *Gross Rental*: $3 \text{ days} \times ₹3,500 = ₹10,500$
  2. *Duration Tier Markdown*: 3–6 days triggers **10% Multi-Day Tier** $\rightarrow ₹10,500 \times 10\% = -₹1,050$
  3. *Segment Markdown*: Standard ($0\%$) $\rightarrow ₹0$
  4. *Net Rental Fee*: $₹10,500 - ₹1,050 = ₹9,450$
  5. *Refundable Security Deposit*: ₹5,000 (Held in escrow)
  6. **Total Payable at Checkout**: **₹14,450** (or ₹5,000 if choosing Deposit Escrow option).

#### Example 2: VIP Luxe Member — 10-Day Expedition Bundle
* **Product**: Luxury 4-Person Glamping Canvas Yurt + Campfire Cooking Kit
* **Customer Segment**: VIP Luxe Member ($10\%$ member markdown)
* **Duration**: 10 Days
* **Base Rates**: Yurt (₹4,800/day) + Cooking Kit (₹2,200/day) = ₹7,000/day
* **Calculation**:
  1. *Gross Rental*: $10 \text{ days} \times ₹7,000 = ₹70,000$
  2. *Duration Tier Markdown*: 7–13 days triggers **18% Weekly Saver** $\rightarrow ₹70,000 \times 18\% = -₹12,600$
  3. *Balance after Duration Tier*: $₹70,000 - ₹12,600 = ₹57,400$
  4. *VIP Segment Markdown*: $10\%$ on remaining rental $\rightarrow ₹57,400 \times 10\% = -₹5,740$
  5. *Net Rental Fee*: $₹57,400 - ₹5,740 = ₹51,660$
  6. *Refundable Security Deposit*: Yurt (₹3,000) + Kit (₹1,500) = ₹4,500
  7. **Total Payable at Checkout**: **₹56,160** (Full) or **₹4,500** (Escrow Deposit Now, ₹51,660 due at pickup).

#### Example 3: Corporate Client — 35-Day Commercial Film Production (Monthly Lease)
* **Product**: Pro Cinema Camera Rig (Sony FX3) (x2 Units)
* **Customer Segment**: Corporate Client ($15\%$ corporate agreement)
* **Duration**: 35 Days
* **Monthly Lease Base Rate**: ₹65,000/month per unit + pro-rated remaining 5 days
* **Calculation**:
  1. *Per Unit Base*: ₹65,000 (Month 1) + (₹65,000 / 30 $\times$ 5 days) = ₹65,000 + ₹10,833 = ₹75,833
  2. *Two Units Gross*: $2 \times ₹75,833 = ₹151,666$
  3. *Corporate Agreement Markdown*: $15\% \rightarrow ₹151,666 \times 15\% = -₹22,750$
  4. *Active Promotional Rule*: "Holiday Commercial Fleet Rebate" (₹5,000 Fixed Off) $\rightarrow -₹5,000$
  5. *Net Rental Fee*: $₹151,666 - ₹22,750 - ₹5,000 = ₹123,916$
  6. *Security Deposit*: Waived under Corporate Master Services Agreement (MSA) = ₹0
  7. **Total Payable at Checkout**: **₹123,916**.

---

## 6. Complete REST API Specifications

| Method | Endpoint Route | Role Access | Request Payload / Params | Response Summary | Mapped Frontend Page |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Public | `{ identifier: string }` | `{ success: true, message: string }` | Global Auth Modal |
| `POST` | `/api/auth/verify-otp` | Public | `{ identifier: string, otp: string }` | `{ token: string, user: Object }` | Global Auth Modal |
| `GET` | `/api/auth/me` | Customer/Admin | Headers: `Authorization: Bearer <jwt>` | `{ user: Object }` | Navbar Profile State |
| `GET` | `/api/categories` | Public | None | `[{ id, name, icon, description }]` | `index.html`, `products.html` |
| `GET` | `/api/products` | Public | `?category=&search=&minPrice=&maxPrice=` | `[{ id, sku, name, rates, stock }]` | `products.html` |
| `GET` | `/api/products/:id` | Public | Route: `id` | `{ product: Object, units: Array }` | `product.html` |
| `GET` | `/api/products/:id/availability` | Public | `?startDate=&endDate=` | `{ available: boolean, bufferHours: 4 }` | `product.html`, `products.html` |
| `POST` | `/api/pricing/calculate` | Public | `{ productId, durationDays, segment }` | `{ breakdown: Object, bestPrice: number }` | Bento Calculator, `product.html` |
| `POST` | `/api/quotations` | Public | `{ productId, startDate, endDate, qty }` | `{ quotationId, items, totalPayable }` | `product.html` |
| `GET` | `/api/quotations/:id` | Public | Route: `id` | `{ quotation: Object }` | `checkout.html` |
| `GET` | `/api/payments/config` | Public | None | `{ gateway: 'YOUPI_PG', youpi }` | `checkout.html` |
| `POST` | `/api/payments/youpi/create-session` | Public | `{ amount, demoMode, quotationId, paymentOption }` | `{ success: true, session }` | `checkout.html` |
| `GET` | `/api/payments/youpi/session/:sessionId` | Public | Route: `sessionId` | `{ success: true, session }` | `checkout.html` |
| `POST` | `/api/payments/youpi/verify` | Public | `{ sessionId, utr, confirmPaid, quotation }` | `{ success: true, order, session }` | `checkout.html` |
| `POST` | `/api/payments/youpi/webhook` | Webhook | YouPI-PG Payload & `x-youpi-signature` | `{ received: true, status }` | Background Webhook |
| `GET` | `/api/customer/dashboard` | Customer | Headers: `Authorization` | `{ activeRentals, pastOrders, stats }` | `dashboard.html` |
| `POST` | `/api/orders/:id/extend` | Customer | Route: `id`, `{ additionalDays: number }` | `{ updatedOrder, additionalFee }` | `dashboard.html` |
| `GET` | `/api/admin/stats` | Admin/Staff | None | `{ totalRevenue, activeRentals, products }` | `admin.html` |
| `GET` | `/api/admin/inventory` | Admin/Staff | None | `{ products, summary, categories }` | `admin-inventory.html` |
| `GET` | `/api/admin/inventory/calendar` | Admin/Staff | `?startDate=&endDate=` | `{ units: [{ unitId, blocks: [] }] }` | `admin-inventory.html` |
| `POST` | `/api/admin/inventory/products` | Admin/Staff | `{ name, sku, rates, stock, buffer }` | `{ success: true, product: Object }` | `admin-inventory.html` |
| `PUT` | `/api/admin/inventory/units/:id/status`| Admin/Staff | Route: `id`, `{ status: string }` | `{ updatedUnit: Object }` | `admin-inventory.html` |
| `GET` | `/api/admin/pricelists/overview` | Admin/Staff | None | `{ pricelists, rules, products }` | `admin-pricelists.html` |
| `POST` | `/api/admin/pricelists` | Admin/Staff | `{ name, segment, discountPercent }` | `{ pricelist: Object }` | `admin-pricelists.html` |
| `POST` | `/api/admin/rules` | Admin/Staff | `{ name, type, value, category, days }` | `{ rule: Object }` | `admin-pricelists.html` |
| `GET` | `/api/admin/operations` | Admin/Staff | None | `{ orders, overdueList, remindersList }` | `admin-operations.html` |
| `POST` | `/api/admin/operations/pickup/:id` | Admin/Staff | Route: `id` | `{ success: true, handoverDocUrl }` | `admin-operations.html` |
| `POST` | `/api/admin/operations/return/:id` | Admin/Staff | Route: `id`, `{ condition, damageFee }` | `{ success: true, refundAmount }` | `admin-operations.html` |
| `POST` | `/api/admin/operations/complete-turnaround/:unitId` | Admin/Staff | Route: `unitId` | `{ unit: Object, status: 'AVAILABLE' }` | `admin-operations.html` |
| `GET` | `/api/admin/reports` | Admin/Staff | `?period=30days&category=&segment=` | `{ kpis, charts, mostRented, clients }` | `admin-reports.html` |
| `GET` | `/api/admin/reports/export-pdf` | Admin/Staff | Query filters | Binary PDF stream download | `admin-reports.html` |
| `GET` | `/api/admin/reports/export-xlsx` | Admin/Staff | Query filters | Binary Excel (.xlsx) stream download | `admin-reports.html` |
| `GET` | `/api/admin/reports/export-csv` | Admin/Staff | Query filters | Text CSV stream download | `admin-reports.html` |
| `POST` | `/api/ai/assistant` | Public | `{ query: string, context: Object }` | `{ reply: string, recommendations: [] }` | Floating AI Copilot |
| `POST` | `/api/ai/basket-builder` | Public | `{ prompt: string, budget, days }` | `{ items: [], rationale, variance }` | `basket-builder.html` |
| `GET` | `/api/analytics/demand-radar` | Admin/Staff | None | `{ telemetry: Object, opportunities: [] }` | `demand-radar.html` |

---

## 7. Order Lifecycle State Machine & Stock Transitions

```
 [DRAFT_QUOTATION]
        │
        │ Customer accepts terms & completes YouPI-PG UPI Checkout
        ▼
 [CONFIRMED / RESERVED] ─────────────► Stock Update: Allocated physical units marked `RESERVED`.
        │                             Turnaround buffer pre-blocked in Gantt calendar.
        │ Customer arrives at depot, signs Handover Slip
        ▼
 [PICKED_UP / WITH_CUSTOMER] ────────► Stock Update: Unit status set to `WITH_CUSTOMER`.
        │                             Asset is physically off depot grounds.
        │
        ├───────────────────────────────────────────────────────┐
        │ Scheduled return date arrives & unit returned          │ Return deadline expires without check-in
        ▼                                                       ▼
 [RETURNED / PENDING_INSPECTION]                         [OVERDUE]
        │ Technician performs physical check                     │ Daily late penalty (15%) compounds hourly
        ▼                                                       │ Automated SMS/Email urgent alert sent
 [TURNAROUND_MAINTENANCE_BUFFER] ◄──────────────────────────────┘ Physical return completed with penalty deduction
        │ Mandatory buffer lock (e.g., 4 Hours)
        ▼
 [AVAILABLE / CLOSED] ────────────────► Stock Update: Unit status set to `AVAILABLE`.
                                       Released for next customer reservation.
```

### Transition Matrix & Stock Integrity Table:

| Current Status | Event / Trigger | Next Status | Physical Stock Action | Financial / Escrow Action |
| :--- | :--- | :--- | :--- | :--- |
| `DRAFT` | Customer completes YouPI-PG UPI Checkout | `RESERVED` | Physical units atomically locked (`status: RESERVED`). Inventory count decremented. | Upfront fee, deposit, or ₹0 waiver captured via YouPI-PG; balance tracked on order. |
| `RESERVED` | Depot Staff confirms ID & verifies handover | `WITH_CUSTOMER` | Unit status transitions to `WITH_CUSTOMER`. Handover slip PDF generated. | Balance due (if Option B) collected via depot POS/cash/card. Deposit remains in escrow. |
| `WITH_CUSTOMER` | Return deadline exceeded by $>1$ hour | `OVERDUE` | Unit status set to `OVERDUE`. Staff flagged for follow-up. | Automatic late fee calculation begins ($15\%$ daily rate / day). |
| `WITH_CUSTOMER` or `OVERDUE` | Equipment returned at depot intake bay | `RETURNED` | Unit transitions to `MAINTENANCE` (Turnaround Buffer). Non-bookable for $N$ hours. | Inspection logged. Deductions applied for damages or late fees. Net deposit refunded. |
| `MAINTENANCE` | Buffer duration expires (Cron release) | `AVAILABLE` | Unit status set to `AVAILABLE`. Ready for immediate re-booking. | Order marked `CLOSED`. Final invoice ledger saved. |

---

## 8. YouPI-PG Direct UPI Flow & Confirmation Architecture

```
[Customer Browser (checkout.html)]              [RentFlow Express Backend]             [YouPI-PG Engine / UPI App]
                │                                           │                                       │
  1. Selects "Option A: 100% Upfront"                       │                                       │
     OR "Option B: Deposit" (+ optional ₹0 Waiver)          │                                       │
                │                                           │                                       │
  2. POST /api/payments/youpi/create-session ──────────────►│                                       │
                                                3. Generates sessionId, transactionRef,             │
                                                   upi://pay URI & SVG QR (or calls external YouPI) │
                                                            │                                       │
  4. Renders YouPI-PG QR Modal + UPI App Link ◄─────────────┘                                       │
  5. Scans QR / clicks "I Have Paid" / enters UTR ─────────────────────────────────────────────────►│
                │                                           │                                       │
  6. POST /api/payments/youpi/verify ──────────────────────►│                                       │
                                                7. Marks session CAPTURED                           │
                                                8. Reserves Units, Creates Order & Payment (if DB)  │
                                                9. Dispatches Confirmation Email                    │
                │◄──────────────────────────────────────────┘                                       │
 10. Displays Order Confirmation Screen                                                             │
```

### Webhook & Partial Deposit Handling:
* **Signed Webhook Support**: `POST /api/payments/youpi/webhook` verifies `x-youpi-signature` (`HMAC-SHA256` with `YOUPI_WEBHOOK_SECRET`) and transitions sessions to `OBSERVED_SUCCESS`, picked up automatically by the frontend polling loop (`GET /api/payments/youpi/session/:sessionId`).
* **Partial Deposit / Balance Handling**: When Option B is chosen without the ₹0 waiver, only the Security Deposit is charged initially (`order.pricing.balanceDue` tracks the remaining rental fee). With the ₹0 checkout waiver or `"I Have Paid"` confirmation, orders confirm immediately without external bank verification.

---

## 9. Notification and Late-Fee Scheduler Design

RentFlow utilizes `node-cron` jobs running in the backend container with persistent deduplication via the `NotificationLog` collection:

### 1. Pre-Return Reminder Scheduler (`jobs/returnReminderJob.js`)
* **Schedule**: Every 30 minutes (`*/30 * * * *`).
* **Lead Time**: Dynamically read from `systemSettings.notificationLeadTimeDays` (default $N = 2$ days / 48 hours).
* **Target Criteria**:
  ```javascript
  const targetWindowStart = new Date(Date.now() + (leadDays * 24 * 60 * 60 * 1000));
  const targetWindowEnd = new Date(targetWindowStart.getTime() + (30 * 60 * 1000)); // 30-min window
  ```
* **Deduplication Safeguard**: Checks `NotificationLog` for `{ orderId, type: 'RETURN_REMINDER' }`. If exists, the order is skipped.
* **Dispatch Actions**:
  * **Customer Notification**: Sends email with scheduled return time, depot address, checklist for accessories, and damage penalty terms.
  * **Staff Operations Notification**: Sends bay preparation alert to depot staff to expect incoming unit check-in.

### 2. Overdue Detection & Late Fee Accrual Scheduler (`jobs/overdueFeeJob.js`)
* **Schedule**: Hourly on the hour (`0 * * * *`).
* **Target Criteria**: Orders where `status === 'WITH_CUSTOMER'` and `endDate < new Date()`.
* **Execution**:
  1. Transitions order status to `OVERDUE`.
  2. Calculates elapsed overdue days: $\text{OverdueDays} = \lceil \frac{\text{Now} - \text{EndDate}}{24 \text{ Hours}} \rceil$.
  3. Applies formula: $\text{LateFee} = \text{OverdueDays} \times (15\% \times \text{DailyRate})$.
  4. Updates `order.pricing.lateFeeAccrued`.
  5. Dispatches high-priority reminder email/SMS alert to customer informing them of active escrow deposit deductions.

### 3. Maintenance Turnaround Buffer Release Scheduler (`jobs/bufferReleaseJob.js`)
* **Schedule**: Every 15 minutes (`*/15 * * * *`).
* **Target Criteria**: Units in `InventoryUnit` with `status === 'MAINTENANCE'` whose associated order's `bufferEndDate <= new Date()`.
* **Execution**: Automatically updates unit status to `AVAILABLE` and emits an internal audit log.

---

## 10. Google Gemini Design for AI Features

### Feature A: AI Rental Assistant (`POST /api/ai/assistant`)
* **Goal**: Converts conversational user requirements into tailored equipment recommendations.
* **Prompt Strategy**: System prompt receives catalog context, category taxonomy, and pricing rules.
* **Structured Output Schema**:
```json
{
  "matchedProducts": [
    {
      "productId": "1",
      "name": "Pro Cinema Camera Rig (Sony FX3)",
      "recommendedQuantity": 1,
      "estimatedDays": 3,
      "estimatedCost": 9450,
      "fitReason": "Full-frame 4K camera fits user requirement for professional weekend indie shoot."
    }
  ],
  "conciergeAdvice": "Bundling the 70-200mm telephoto lens will save 18% over renting separately."
}
```

### Feature B: AI Basket Builder (`POST /api/ai/basket-builder`)
* **Goal**: Bundles complete multi-item packages from natural language (e.g. "Birthday party for 50 people under ₹15,000").
* **Algorithm**:
  1. Parses headcount, event type, duration, and hard budget cap.
  2. Injects live available inventory into Gemini Function Calling.
  3. Calculates itemized subtotal vs security deposit.
  4. **Budget Overrun Guard**: If total rental exceeds budget, Gemini returns lower-cost substitutions with explicit variance analysis.

### Feature C: Grounded Conversational Policy Assistant (RAG / Function Calling)
* **Goal**: Answers customer questions regarding security deposit refunds, turnaround buffers, late penalties, and booking extensions without hallucination.
* **Grounding Context**: Injects strict operational constraints into the system prompt:
  * Security deposits are 100% refundable upon pristine physical check-in.
  * Mandatory 4-hour maintenance turnaround buffer is enforced for sanitization and diagnostics.
  * Late returns incur a strict 15% daily rate penalty per overdue day deducted from deposit escrow.
  * Cancellation $>48$ hours prior to scheduled pickup receives full refund; $<48$ hours incurs 1-day rental hold.
* **Tool Calling Definitions**:
  * `check_inventory_availability(productName, startDate, endDate)`
  * `calculate_quotation(productId, durationDays, customerSegment)`
* **Fallback Strategy**: If Gemini API is rate-limited or offline, the server falls back to deterministic keyword matching and the local catalog heuristic engine without crashing or interrupting user experience.

---

## 11. Reports & Export Engine Design

### 11.1 Metrics & Aggregation Pipelines (MongoDB Aggregation Framework)

```javascript
// Example: Most Rented Equipment Pipeline
const mostRentedPipeline = [
  { $match: { status: { $in: ['RETURNED', 'WITH_CUSTOMER', 'RESERVED'] } } },
  { $unwind: '$items' },
  { $group: {
      _id: '$items.productId',
      totalBookings: { $sum: 1 },
      totalDays: { $sum: '$items.durationDays' },
      grossRevenue: { $sum: '$pricing.subtotal' }
  }},
  { $sort: { totalBookings: -1 } },
  { $limit: 10 },
  { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } }
];
```

### 11.2 Multi-Format Export Design

1. **PDF Executive Summary (`/api/admin/reports/export-pdf`)**:
   * Uses `PDFKit` and `pdfkit-table`.
   * Standard header with gold RentFlow branding, generated timestamp, active period.
   * Executive Summary KPI grid: Total Revenue, Bookings Count, Fleet Utilization %, Overdue Penalties.
   * Formatted tables: Top 10 Most Rented Assets, Client Segment Distribution.
2. **Excel Multi-Tab Ledger (`/api/admin/reports/export-xlsx`)**:
   * Uses `ExcelJS`.
   * Sheet 1: `Executive Dashboard` (Summary KPIs and date parameters).
   * Sheet 2: `Rental Orders Ledger` (Order ID, Customer, Equipment, Start, End, Status, Total Paid, Escrow).
   * Sheet 3: `Asset Performance` (SKU, Asset Name, Total Days Rented, Utilization Rate, Maintenance Count).
   * Number formatting (`₹#,##0.00`) and styled header rows.
3. **Tabular CSV Export (`/api/admin/reports/export-csv`)**:
   * Uses `json2csv` transform pipeline for fast streaming of tabular operations data.

---

## 12. Security, Authentication & Rate Limiting

1. **OTP Authentication**:
   * Generates a 6-digit cryptographically secure numeric OTP using `crypto.randomInt(100000, 999999)`.
   * Stored in MongoDB as a `bcrypt` hash with 10-minute expiry (`otpExpiresAt`). Max 5 verification attempts before invalidation.
2. **JWT Authorization**:
   * Signed with `HMAC-SHA256` using `JWT_SECRET`.
   * Payload: `{ userId, role: 'CUSTOMER' | 'ADMIN' | 'STAFF', customerSegment, email }`.
   * Validated via `middleware/auth.js` and role-checked via `middleware/rbac.js`.
3. **CORS Whitelist**:
   * Configured explicitly for `https://rental-management-frontend-nufs.vercel.app` and `http://localhost:3000` (development). Disallows wildcard origins with credentials.
4. **Rate Limiting**:
   * OTP Request Limiter: 5 requests per 15-minute window per IP.
   * AI Assistant Limiter: 20 requests per minute per user/IP.
   * Payment Checkout Limiter: 10 orders per 10-minute window per IP.
5. **Request Sanitization**:
   * `zod` schemas validate all incoming parameters to eliminate malformed payloads and prototype pollution.

---

## 13. Environment Variables Specification

```bash
# Server Environment
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://rental-management-frontend-nufs.vercel.app

# Database
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.rentflow.mongodb.net/rentflow_prod?retryWrites=true&w=majority

# Authentication & Security
JWT_SECRET=super_secret_jwt_key_64_character_hex_string_rentflow_2026
JWT_EXPIRES_IN=7d

# YouPI-PG Sovereign UPI Gateway (Optional — 0% fee UPI QR & webhook)
YOUPI_UPI_ID=your_merchant_upi@bank
YOUPI_MERCHANT_NAME="Rentique Luxe"
YOUPI_API_URL=
YOUPI_MERCHANT_ID=
YOUPI_MERCHANT_API_KEY=
YOUPI_WEBHOOK_SECRET=

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash

# Email Notification Service (SMTP / SendGrid / Gmail App Pass)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
SMTP_FROM_EMAIL=notifications@rentflow.io
SMTP_FROM_NAME="RentFlow Luxe Operations"

# Cloudinary Storage (Signatures & Inspection Photos)
CLOUDINARY_CLOUD_NAME=rentflow-cloud
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## 14. Phase-by-Phase Build Order & Hackathon Demo Triage

| Phase | Tasks & Deliverables | Demo Status | Est. Time | Acceptance Test Checklist |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** | **Backend Scaffold, DB & Auth Engine**<br>• Express server setup, Mongoose connection, CORS, Helmet<br>• User model, OTP generation/verification & JWT issuing<br>• Seed script loading initial 15-category fleet & test accounts | **MUST-HAVE** | 3.0h | [ ] Server starts with MongoDB Atlas connected<br>[ ] Seed script populates 15 products with serialized units<br>[ ] OTP verification returns valid JWT |
| **Phase 2** | **Product Fleet, Units & Availability Engine**<br>• `GET /api/products`, `GET /api/products/:id`<br>• Real-time date interval availability calculation with buffer window<br>• Concurrency anti-overbooking transaction lock | **MUST-HAVE** | 3.0h | [ ] Fetching products returns live stock counts<br>[ ] Overlapping reservation blocks item<br>[ ] 4-hour turnaround buffer correctly excludes conflicting dates |
| **Phase 3** | **Pricing Engine & Quotation Flow**<br>• Multi-unit time rate evaluation (Hr/Day/Wk/Mo)<br>• Segment rate sheets & duration discount curves<br>• Quotation compilation (`POST /api/quotations`) | **MUST-HAVE** | 2.5h | [ ] 3-day rental applies 10% duration discount<br>[ ] VIP segment triggers 10% markdown<br>[ ] Quotation returns itemized subtotal, discount, deposit & total |
| **Phase 4** | **YouPI-PG Direct UPI & Atomic Order Reservation**<br>• `POST /api/payments/youpi/create-session` (UPI URI + QR SVG)<br>• Instant `"I Have Paid"` / optional UTR confirmation & webhook HMAC check<br>• Transactional stock reservation & contract signature save | **MUST-HAVE** | 3.0h | [x] YouPI-PG UPI modal renders QR & deep link for ₹0 or quotation amount<br>[x] Confirmation reserves order without blocking on external bank verification<br>[x] Webhook validates HMAC-SHA256 signature |
| **Phase 5** | **Operations Hub (Pickup, Return & Maintenance)**<br>• 1-Click Pickup Handover with digital pass<br>• Return check-in with condition grading & damage deduction<br>• Turnaround buffer maintenance transition | **MUST-HAVE** | 3.0h | [ ] Pickup sets unit to `WITH_CUSTOMER`<br>[ ] Return check-in calculates deposit refund<br>[ ] Unit locks into `MAINTENANCE` buffer |
| **Phase 6** | **Automated Cron Schedulers & Notifications**<br>• Pre-return reminder cron ($N$ days before return)<br>• Hourly overdue detection with 15% late fee accrual<br>• Maintenance turnaround buffer auto-release | **MUST-HAVE** | 2.0h | [ ] Cron identifies orders due in $N$ days and logs notification<br>[ ] Overdue orders accrue daily late penalty automatically<br>[ ] Expired buffer transitions unit to `AVAILABLE` |
| **Phase 7** | **Google Gemini AI Suite**<br>• Conversational AI Assistant grounded on catalog<br>• AI Basket Builder with structured JSON response<br>• Duration tier upgrade recommendations | **MUST-HAVE** | 3.5h | [ ] Chat returns actual catalog equipment<br>[ ] Basket Builder bundles multi-item package within budget<br>[ ] Rate-limit fallback triggers without server crash |
| **Phase 8** | **Reports, Dashboards & Multi-Format Exports**<br>• KPI aggregation endpoints for selected period<br>• PDF Executive Summary download (`PDFKit`)<br>• Excel (.xlsx) & CSV download streams | **MUST-HAVE** | 2.5h | [ ] Dashboard displays live computed revenue and utilization<br>[ ] PDF report downloads with formatted tables<br>[ ] Excel file opens cleanly with multiple tabs |
| **Phase 9** | **AI Demand Radar Analytics**<br>• Unmet search demand vs availability telemetry aggregation<br>• High-yield asset opportunity recommendations | **NICE-TO-HAVE** *(High Demo Impact)* | 2.0h | [ ] Demand Radar loads live computed category gap scores<br>[ ] Top asset opportunity reflects active inventory shortage |
| **Phase 10** | **Cloud Deployment & Frontend Integration**<br>• Deploy Node.js backend to Render.com<br>• Update Vercel frontend base API URL to Render backend<br>• Final end-to-end verification across both domains | **MUST-HAVE** | 2.5h | [ ] Vercel frontend interacts with live Render API over HTTPS<br>[ ] Complete rental flow succeeds end-to-end in cloud |

---

## 15. Deployment & Seed Data Strategy

### 15.1 Deployment Strategy
1. **Backend**: Deployed on **Render.com** as a Web Service.
   * Node.js runtime environment.
   * Connected to GitHub repository with automatic deploy on push to `main`.
   * Environment variables injected via Render dashboard.
2. **Database**: Hosted on **MongoDB Atlas** (Free Tier M0).
   * Network Access: Whitelist `0.0.0.0/0` (Render dynamic egress IPs).
   * Replica Set enabled by default (required for ACID transactions).
3. **Frontend**: Hosted on **Vercel** (`https://rental-management-frontend-nufs.vercel.app/`).
   * Add a single configuration file `js/config.js` or update API calls to point to `https://rentflow-backend.onrender.com` when running on Vercel, or `http://localhost:5000` locally.

### 15.2 Comprehensive Seed Data Plan (`seed/seedData.js`)
To guarantee an impressive presentation for hackathon judges immediately upon boot:
* **15 Products** covering all major luxury categories (Sony FX3 Cinema Rig, Glamping Canvas Yurt, Campfire Feast Kit, Twin Cedar Canoes, Alpine Sauna, DMX Party Lighting, RTX Workstation, etc.).
* **3–5 Serialized Units per Product** with realistic asset tags (e.g., `CAM-FX3-U1`, `CAM-FX3-U2`), pre-configured serial numbers, and maintenance histories.
* **3 Customer Segment Pricelists** (Standard Retail, VIP Luxe Member with 10% markdown, Corporate Fleet with 15% markdown).
* **4 Promotional Discount Rules** (Weekly Saver 18%, Extended Lease 25%, Holiday Expedition Rebate ₹5,000, Student Move-in 12%).
* **Pre-Populated Orders in Diverse States**:
  * 3 Upcoming Confirmed Reservations (for pickup handover demo).
  * 2 Active Deployments With Customers (due tomorrow, for reminder demo).
  * 1 Overdue Rental (overdue by 2 days, showing active accrued late penalties).
  * 5 Completed Past Orders (providing instant analytics charts and revenue history).

---

## 16. Risks, Assumptions & Open Questions

### Architectural Assumptions:
1. *Single Depot / Location*: The initial problem statement specifies central scheduling and pickup. A single main depot location is assumed for physical handovers.
2. *YouPI-PG Direct UPI Checkout*: Checkout uses the local YouPI-PG Sovereign UPI engine (`youpi.js`) by default with zero gateway fees, optional ₹0 checkout waiver, and one-click `"I Have Paid"` confirmation (or external YouPI-PG server when configured).
3. *Email Service*: Mailtrap or Gmail App Password will be used for testing email dispatch during the hackathon demo.

### Technical Risks & Mitigations:
* **Risk: Free Render Cold Starts (Spin-down on inactivity)**
  * *Mitigation*: Ping health check endpoint before the judge presentation to ensure the container is warm.
* **Risk: Gemini API Free Tier Rate Limits (15 RPM)**
  * *Mitigation*: Implement intelligent in-memory response caching for frequent queries and fallback heuristic templates.
* **Risk: Concurrency on MongoDB Free Tier**
  * *Mitigation*: Atlas M0 supports replica set transactions; connection pooling is capped at 10 connections to prevent resource exhaustion.

### Open Questions for You:
1. Do you prefer the frontend on Vercel to dynamically detect its API endpoint (e.g. via `window.location.hostname === 'localhost' ? 'http://localhost:5000' : 'https://rentflow-backend.onrender.com'`), or should we configure an environment file?
2. For the SMS notifications, would you like simulated logging to the console/email, or do you have a Twilio account configured?

---

## 17. End-to-End Demo Script for Hackathon Judges

Follow this step-by-step narrative during your 5-minute presentation:

| Step | Action on Screen | What to Tell the Judges | Key Feature Demonstrated |
| :---: | :--- | :--- | :--- |
| **1** | Open `index.html` on Vercel.<br>Click **Log in**.<br>Enter `alex@rentflow.io`. | *"RentFlow features seamless passwordless OTP authentication with automatic role detection between renters and fleet owners."* | OTP Auth & JWT Session |
| **2** | Open **AI Rental Basket Builder** (`basket-builder.html`).<br>Click preset *"Birthday party for 50 people under ₹15,000"*. Click **Build My Basket**. | *"Instead of browsing hundreds of individual items, customers describe their requirements in plain English. Google Gemini evaluates our live inventory, checks budget constraints, and generates an optimized bundle."* | GenAI Basket Builder & Budget Optimization |
| **3** | Navigate to `products.html` and click **Configure** on the Sony FX3 Cinema Rig. Select **3 Days**.<br>Point out the 4-hour maintenance turnaround buffer. | *"RentFlow prevents equipment wear and double-booking by enforcing an automated post-return turnaround buffer for cleaning, charging, and diagnostic inspection."* | Dynamic Availability & Turnaround Buffers |
| **4** | Observe quotation calculation.<br>Show 10% multi-day discount.<br>Click **Proceed to Checkout**. | *"Our pricing engine automatically evaluates duration tiers, segment rate sheets, and promotional rules to ensure transparent, deterministic pricing."* | Pricing Engine & Duration Markdown |
| **5** | On `checkout.html`, sign the contract using the **Canvas E-Signature pad**.<br>Select payment option / ₹0 waiver and click **Pay via YouPI-PG UPI**. Click **I Have Paid**. | *"The customer signs a legally binding digital contract on our touch canvas, chooses flexible invoicing, and completes payment through our 0%-fee YouPI-PG Direct UPI gateway."* | Digital Contract E-Sign & YouPI-PG UPI |
| **6** | Switch to **Staff Operations Hub** (`admin-operations.html`).<br>Locate the newly confirmed order in the **Reserved** column.<br>Click **Confirm Handover**. | *"Depot staff manage operations in a live 6-stage Kanban board. One click confirms customer ID, issues the digital handover slip, and transitions inventory to 'With Customer'."* | Logistics State Machine & Stock Tracking |
| **7** | Scroll down to the **Overdue Rentals Alert Banner**.<br>Point out an order overdue by 2 days with accrued late fees. | *"When a return is delayed, our background cron scheduler detects the lapse, compounds a configurable 15% daily penalty, and alerts both customer and depot staff."* | Node-Cron Schedulers & Configurable Late Fees |
| **8** | Click **Process Return** on a returned gear kit.<br>Select condition *"Pristine"*.<br>Click **Confirm Return**. | *"Upon return, staff grade the equipment. The unit enters a mandatory turnaround buffer in the fleet calendar, and escrow deposits are automatically balanced."* | Return Inspection & Deposit Settlement |
| **9** | Open **Reports & Dashboards** (`admin-reports.html`).<br>Review live KPI cards & Chart.js revenue trends.<br>Click **Export Report** $\rightarrow$ **Download CSV / PDF**. | *"RentFlow provides depot managers with live executive business intelligence—most rented assets, utilization rates, and customer loyalty—with instant PDF and CSV exports."* | Executive Reporting & PDF/CSV Generation |
| **10** | Open **AI Demand Radar** (`demand-radar.html`).<br>Show category scarcity index & high-yield opportunity cards. | *"Finally, our AI Demand Radar bridges the market gap by analyzing unmet customer search queries against depot stock, guiding fleet expansion for maximum ROI."* | AI Market Intelligence |

---
*End of Master Implementation Plan. Awaiting your approval before proceeding to Phase 1 implementation.*
