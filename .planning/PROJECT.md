# PROJECT: Karishma Footwear ERP

## Vision
Build a centralized ERP platform for **Karishma Footwear** — an Inventory Management, CRM & Distributor App that replaces manual stock tracking with a cloud-based system spanning multiple warehouses (godowns), distributors, vendors, and the full purchase-to-sale lifecycle.

## Problem Statement
Karishma Footwear deals in a large variety of footwear products with multiple warehouses (Godowns), distributors, vendors, and inventory movements. Managing stock manually becomes difficult as product quantity increases and multiple warehouses are involved. The business needs a centralized platform to manage inventory, distributors, sales, CRM, invoicing, payments, and reporting from one platform.

## Tech Stack
| Layer | Technology |
|-------|-----------|
| **Backend** | Frappe Framework v15 (Python) — existing bench at `backend/` with custom app `mahi` |
| **Frontend** | React.js (standalone SPA consuming Frappe REST/RPC API) |
| **Database** | MariaDB (managed by Frappe) |
| **Auth** | Frappe session auth / token-based API auth |
| **Deployment** | Cloud or On-Premise (as required) |

## Existing Assets
- Frappe bench initialized at `backend/` with Frappe v15.126.0
- Custom Frappe app `mahi` (skeleton — no doctypes yet) on `develop` branch
- Site `mahi.local` configured with MariaDB

## Modules (from Proposal)

### Module 1: Inventory Management & Distribution Management
1. **Product Master** — Product Category, Name, Color, Size, Images, Barcode; Product Set Type (Set of 4, Set of 6, Custom Set); Purchase Price, Selling Price, MRP; Product Status; Minimum Stock Level
2. **Vendor Management** — Vendor Details, GST Information, Contact Details, Purchase History, Outstanding Amount, Vendor-wise Purchase Reports
3. **Purchase Management** — Purchase Order, Vendor Selection, Purchase Entry & Approval, Pending Purchase, Purchase Reports
4. **Goods Receipt (GRN)** — Goods Receipt Note, Quantity Verification, Warehouse Selection & Batch Entry, Barcode Generation, Auto Stock Update
5. **Goods Return** — Return Entry, Return Reason, Vendor Selection, Barcode Scan, Stock Adjustment, Return Reports
6. **Multi Godown Inventory** — Multiple Warehouse Management, Warehouse-wise Stock, Live Stock Availability, Warehouse Reports, Warehouse Movement History
7. **Barcode Management** — Automatic Barcode Generation, Barcode Printing, Barcode Label, Barcode Scanner Support, Fast Stock Movement
8. **Outward Management** — Barcode Scan, Godown Selection, Distributor Selection, Stock Deduction, Dispatch Reports

### Module 2: Sales & Invoicing
9. **Quotation Management** — Distributor Quotation & Product Selection, Discount & Tax, PDF Export & Email/WhatsApp Sharing, Quotation History
10. **Sales Invoice** — Convert Quotation into Invoice, Barcode Billing for Multiple Products, GST Invoice & Non-GST Invoice, Invoice Printing/PDF/Email

### Module 3: Financial Tracking & Dashboard
11. **Payment & Outstanding Management** — Credit Period Management (Default 60 Days Credit), Due Date Calculation, Outstanding Ledger, Payment Entry & Payment Adjustment, Smart Reminder System (Reminder after 55 Days, Due Today, Overdue Payments), Distributor-wise Outstanding & Payment Follow-up Dashboard
12. **Dashboard & Business Analytics** — Distributor Analytics (Highest Purchasing Distributor, Most Regular Customer), Customer Paying Before Due Date, Customer with Highest Outstanding, Distributor with Maximum Returns, Monthly Purchase Trend & Sales Growth

### Module 4: CRM (Lead Management)
- **Lead Entry** — Manual Lead Entry, Lead Details (Company Name, Contact Person, Mobile, Email, City, Source, Notes)
- **Pipeline** — Stages: New Lead → Contacted → Interested → Discussion → Quotation Sent → Negotiation → Won/Lost
- **Follow-up** — Follow-up Reminder, Meeting Notes, Lead Timeline, Next Follow-up Date
- **Reports** — Lead Reports and Dashboard Highlights including Lead Funnel

### System Flow
```
Vendor A/B/C → [Purchase Entry / GRN] (Set Type & Variant Check)
  ↓
CENTRAL INVENTORY SYSTEM
  - Design Master (500+ Designs)
  - Variants (Color + Auto Pair Calculation)
  - Unique Barcode / QR Generation
  ↓
Godown 1/2/3 (Stock Count) ↔ [Inter-Godown Transfer]
  ↓
[Distributor Dispatch] (Scan & Auto Stock Deduction)
```

### CRM Pipeline Flow
```
Lead Created → Select Lead Source (Website/Reference/Exhibition/Sales Visit/WhatsApp/Facebook/Instagram/Cold Call)
  → NEW LEAD (Assign Sales)
  → CONTACTED (Call/WhatsApp Done)
  → INTERESTED (Customer Showing Interest)
  → SAMPLE SENT (Catalog/Sample Shared)
  → MEETING DONE (Visit/Discussion Completed)
  → QUOTATION SENT
  → NEGOTIATION
  → ORDER CONFIRMED / LOST/CLOSED
```

## Support & Warranty
- 3 Months Complimentary Bug Support
- User Training & Go-Live Assistance
- Cloud or On-Premise Deployment (as required)
- Annual Maintenance Contract (AMC) available after the complimentary support period

## Future Extensibility
- Sales Representative Tracking
- E-commerce/B2B Ordering
- Accounting Integration
- Manufacturing Module
- Warehouse Automation

## Constraints
- Must integrate with existing Frappe bench (`backend/`)
- Indian GST compliance required (GST & Non-GST invoicing)
- Barcode scanner hardware compatibility
- Multi-godown (warehouse) support is a Day 1 requirement
- WhatsApp integration for sharing quotations/invoices

## Team
- **Client**: Karishma Footwear
- **Developer**: InfoDrill AI Solutions (infodrillaisolutions@gmail.com)
