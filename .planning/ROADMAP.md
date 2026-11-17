# ROADMAP: Karishma Footwear ERP

## Milestone 1: Core ERP Platform (v1.0.0) — [STATUS: 100% COMPLETE & VERIFIED]

### Phase 1: Project Foundation & Backend Setup
**Goal:** Set up the Frappe backend infrastructure, core doctypes, and React frontend scaffold.  
**Covers:** NFR-1.1, NFR-1.2, NFR-1.3  
**Status:** [COMPLETED]
- Frappe `mahi` app with 4 core modules (Inventory, Sales, Finance, CRM)
- React app bootstrapped with Vite, Tailwind v4, Lucide icons, and API client
- Frappe REST API proxy and session authentication active

### Phase 2: Product Master & Variant System
**Goal:** Build the product catalog with variant management (Design → Color → Size → Set Type).  
**Covers:** FR-1.1, FR-1.2, FR-1.3, FR-1.4, FR-1.5, FR-1.6  
**Status:** [COMPLETED]
- Product Design (500+ design capacity), Color Master, Size Master, Set Types (Set of 4, Set of 6, Custom Set)
- Product Variant SKU auto-generation with 12-digit barcode scheme (`890...`)
- Pricing: Purchase Price, Wholesale Selling Price, MRP per variant
- Minimum stock level alerts and Active/Inactive statuses

### Phase 3: Vendor Management
**Goal:** Build vendor profiles with GST info, contact management, and purchase history tracking.  
**Covers:** FR-2.1, FR-2.2, FR-2.3, FR-2.4  
**Status:** [COMPLETED]
- Vendor master with contact, phone, city, GSTIN, PAN, and payment terms
- Purchase history and linked transactions in Procurement Hub
- React interactive Vendor Directory with 1-click modal registration

### Phase 4: Purchase Management & GRN
**Goal:** Implement the full purchasing workflow from PO creation through goods receipt with auto stock update.  
**Covers:** FR-3.1–FR-3.4, FR-4.1–FR-4.5  
**Status:** [COMPLETED]
- Purchase Order creation with vendor selection and delivery tracking
- Goods Receipt Note (GRN) inward workflow with accepted/rejected pair verification
- Auto stock update on GRN confirmation via `Stock Ledger Entry` engine

### Phase 5: Multi-Godown Inventory & Barcode System
**Goal:** Multi-warehouse stock management with barcode/QR operations and inter-godown transfers.  
**Covers:** FR-6.1–FR-6.6, FR-7.1–FR-7.4  
**Status:** [COMPLETED]
- Multi-warehouse tracking across Central, North, and South Godowns
- Inter-godown stock transfers with real-time negative-stock prevention
- High-density Code128 barcode generation and thermal sticker label printing (`BarcodeLabel.tsx`)
- Hardware barcode scanner integration (<50ms USB/Bluetooth keyboard wedge listener)

### Phase 6: Outward Management & Goods Return
**Goal:** Dispatch workflow with barcode scanning and goods return processing.  
**Covers:** FR-5.1–FR-5.4, FR-8.1–FR-8.5  
**Status:** [COMPLETED]
- Outward entry via `Distributor Dispatch` with live godown stock validation
- Transporter, vehicle number, and Lorry Receipt (LR) tracking
- Goods return via `Vendor Return` with defect reason classification and auto stock deduction

### Phase 7: Quotation & Sales Invoice
**Goal:** End-to-end sales flow from quotation creation through GST-compliant invoicing.  
**Covers:** FR-9.1–FR-9.5, FR-10.1–FR-10.5, NFR-4.1, NFR-4.2  
**Status:** [COMPLETED]
- Distributor Quotations with set assortment, pair count, and tax calculation
- 1-Click Quotation-to-Invoice conversion
- GST Invoicing (CGST 9% + SGST 9% / IGST 18% / Non-GST) with 60-day credit term auto due dates
- A4 GST Tax Invoice layout with 1-click print / PDF export and WhatsApp invoice sharing

### Phase 8: Payment & Outstanding Management
**Goal:** Credit period tracking, payment collection, and smart payment reminders.  
**Covers:** FR-11.1–FR-11.6  
**Status:** [COMPLETED]
- 60-day credit term enforcement and automatic due date calculation
- Immutable `Distributor Ledger Entry` double-entry financial ledger
- Payment entry with partial/full payment support and UTR tracking
- Smart Reminder System (55-day upcoming due, due today, overdue) with 1-click WhatsApp payment reminders

### Phase 9: CRM — Lead Management
**Goal:** Complete lead pipeline from entry through conversion with follow-up system.  
**Covers:** FR-13.1–FR-13.5  
**Status:** [COMPLETED]
- Lead master with company, contact, source, city, and estimated monthly pair demand
- 9-stage pipeline (New → Contacted → Interested → Sample Sent → Meeting → Quotation → Negotiation → Won/Lost)
- Follow-up logging dialog, timeline, reminder alerts, and 1-click conversion to registered Distributor

### Phase 10: Dashboard & Business Analytics
**Goal:** Executive dashboards with distributor, payment, and sales analytics.  
**Covers:** FR-12.1–FR-12.4  
**Status:** [COMPLETED]
- Real-time stock valuation, monthly sales, distributor receivables, active leads
- Cashflow trends, revenue breakdown, and top wholesale buyers via Recharts
- Interactive Reports Hub with live CSV export and Frappe Query Report integration

### Phase 11: Polish, Testing & Deployment
**Goal:** End-to-end testing, security hardening, deployment setup, and user training materials.  
**Covers:** NFR-2.1–NFR-2.3, NFR-3.1–NFR-3.3, NFR-5.1–NFR-5.2, NFR-6.1–NFR-6.3  
**Status:** [COMPLETED & VERIFIED]
- **Role-based access control**: `System Manager`, `Inventory Manager`, `Warehouse User`, `Sales User`, `Finance User`, `CRM User` configured
- **Performance benchmarks passed**:
  - Barcode lookup latency: **2.3 ms** (Target: <500 ms)
  - Executive KPI analytics: **8.6 ms** (Target: <3000 ms)
- **Master health check suite**: `scripts/verify_system_health.sh` passing 100%
- **Double-entry reconciliation**: 100% match between Stock Ledger and Godown balances, 100% match between Financial Ledger and Distributor balances
- **Production deployment suite**: Systemd service units (`scripts/systemd/`), Nginx reverse proxy template (`scripts/nginx/`), and Crontab nightly backup automation (`scripts/setup_cron.sh`)
- **Documentation**: Comprehensive `USER_GUIDE.md` and `DEPLOYMENT.md`

---

## Milestone 2: Sales Representative & Field Force Tracking (v1.1.0) — [STATUS: 100% COMPLETE & VERIFIED]

### Phase 12: Sales Representative & Commission Architecture
**Goal:** Track sales executives, assign territories, calculate wholesale commission per pair sold, and track monthly sales targets.
**Status:** [COMPLETED & VERIFIED]
- `Sales Representative` DocType with territory, target pairs, commission rate, and active telemetry
- `Sales Visit Log` DocType with on-ground touchpoints, client type, booked pairs, and collections
- Real-time performance calculation engine (`sales_rep_engine.py`) with ranking, status tiering, and territory distribution

### Phase 13: Field Force Telemetry & Executive Leaderboard
**Goal:** Deliver modern React web interface for sales team tracking, daily visit logging, and route analytics.
**Status:** [COMPLETED & VERIFIED]
- Interactive Leaderboard tab with rankings (🥇, 🥈, 🥉), target progress bars, and commission earned
- Daily Field Visit Logs tab with filtering by representative, meeting outcome, and date
- Territory & Route Breakdown tab visualizing market contribution across Gujarat & Maharashtra
- Modals for 1-click "Add Sales Executive" and "Log Daily Field Visit" with Toast notifications

