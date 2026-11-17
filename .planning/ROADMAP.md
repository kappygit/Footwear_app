# ROADMAP: Karishma Footwear ERP

## Milestone 1: Core ERP Platform (v0.1.0)

### Phase 1: Project Foundation & Backend Setup
**Goal:** Set up the Frappe backend infrastructure, core doctypes, and React frontend scaffold.
**Covers:** NFR-1.1, NFR-1.2, NFR-1.3
**Success Criteria:**
- Frappe `mahi` app has proper module structure for all 4 modules
- React app bootstrapped with routing, auth integration, and API client
- Frappe API endpoints accessible from React frontend (CORS configured)
- Development environment documented

### Phase 2: Product Master & Variant System
**Goal:** Build the product catalog with variant management (Design → Color → Size → Set Type).
**Covers:** FR-1.1, FR-1.2, FR-1.3, FR-1.4, FR-1.5, FR-1.6
**Success Criteria:**
- Product doctype with all fields (category, name, color, size, images, barcode)
- Product Set Type support (Set of 4, Set of 6, Custom Set)
- Design Master supporting 500+ designs with color variants
- Pricing (Purchase Price, Selling Price, MRP)
- Product status and minimum stock level
- React CRUD UI for products

### Phase 3: Vendor Management
**Goal:** Build vendor profiles with GST info, contact management, and purchase history tracking.
**Covers:** FR-2.1, FR-2.2, FR-2.3, FR-2.4
**Success Criteria:**
- Vendor doctype with GST information fields
- Purchase history linked to vendor
- Outstanding amount calculation
- Vendor-wise purchase reports
- React UI for vendor CRUD and reports

### Phase 4: Purchase Management & GRN
**Goal:** Implement the full purchasing workflow from PO creation through goods receipt with auto stock update.
**Covers:** FR-3.1–FR-3.4, FR-4.1–FR-4.5
**Success Criteria:**
- Purchase Order creation with vendor selection
- Purchase Entry & Approval workflow
- Goods Receipt Note (GRN) against PO
- Quantity verification and warehouse selection
- Barcode generation on receipt
- Auto stock update on GRN confirmation
- React UI for PO and GRN workflows

### Phase 5: Multi-Godown Inventory & Barcode System
**Goal:** Multi-warehouse stock management with barcode/QR operations and inter-godown transfers.
**Covers:** FR-6.1–FR-6.6, FR-7.1–FR-7.4
**Success Criteria:**
- Multiple warehouse (godown) management
- Warehouse-wise stock view and live availability
- Inter-godown stock transfer
- Barcode generation, printing, and label configuration
- Barcode scanner support (USB/Bluetooth)
- Warehouse movement history and reports

### Phase 6: Outward Management & Goods Return
**Goal:** Dispatch workflow with barcode scanning and goods return processing.
**Covers:** FR-5.1–FR-5.4, FR-8.1–FR-8.5
**Success Criteria:**
- Outward entry via barcode scan
- Godown and distributor selection
- Auto stock deduction on dispatch
- Goods return with reason classification
- Stock adjustment on return
- Dispatch and return reports

### Phase 7: Quotation & Sales Invoice
**Goal:** End-to-end sales flow from quotation creation through GST-compliant invoicing.
**Covers:** FR-9.1–FR-9.5, FR-10.1–FR-10.5, NFR-4.1, NFR-4.2
**Success Criteria:**
- Quotation creation with product selection, discount, tax
- PDF export and Email/WhatsApp sharing
- Quotation-to-Invoice conversion
- Barcode-based billing
- GST Invoice (CGST/SGST/IGST) and Non-GST Invoice
- Invoice printing, PDF, email delivery

### Phase 8: Payment & Outstanding Management
**Goal:** Credit period tracking, payment collection, and smart payment reminders.
**Covers:** FR-11.1–FR-11.6
**Success Criteria:**
- 60-day default credit period management
- Auto due date calculation
- Outstanding ledger per distributor
- Payment entry with partial/full payment support
- Smart Reminder System (55-day, due-day, overdue alerts)
- Payment follow-up dashboard

### Phase 9: CRM — Lead Management
**Goal:** Complete lead pipeline from entry through conversion with follow-up system.
**Covers:** FR-13.1–FR-13.5
**Success Criteria:**
- Lead entry with all fields (company, contact, source, etc.)
- 8-stage pipeline (New → Contacted → Interested → Sample Sent → Meeting → Quotation → Negotiation → Won/Lost)
- Follow-up reminders and meeting notes
- Lead funnel and source-wise performance reports

### Phase 10: Dashboard & Business Analytics
**Goal:** Executive dashboards with distributor, payment, and sales analytics.
**Covers:** FR-12.1–FR-12.4
**Success Criteria:**
- Distributor analytics (highest purchasing, most regular)
- Payment analytics (early payers, highest outstanding, max returns)
- Monthly purchase trend and sales growth charts
- Responsive dashboard in React with charts

### Phase 11: Polish, Testing & Deployment
**Goal:** End-to-end testing, security hardening, deployment setup, and user training materials.
**Covers:** NFR-2.1–NFR-2.3, NFR-3.1–NFR-3.3, NFR-5.1–NFR-5.2, NFR-6.1–NFR-6.3
**Success Criteria:**
- Role-based access control configured (Admin, Sales, Warehouse, CRM)
- Performance targets met (search < 500ms, dashboard < 3s)
- Mobile-responsive UI verified
- Cloud/on-premise deployment documentation
- Backup procedures in place
- User training guide delivered
