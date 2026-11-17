# REQUIREMENTS: Karishma Footwear ERP

> Source: Karishma Footwear ERP Proposal by InfoDrill AI Solutions

## Functional Requirements

### FR-1: Product Master
- **FR-1.1**: CRUD operations for footwear products with fields: Category, Name, Color, Size, Images, Barcode
- **FR-1.2**: Product Set Types — Set of 4, Set of 6, Custom Set with auto pair calculation
- **FR-1.3**: Pricing — Purchase Price, Selling Price, MRP per product/variant
- **FR-1.4**: Product Status tracking (Active/Inactive/Discontinued)
- **FR-1.5**: Minimum Stock Level alerts per product per godown
- **FR-1.6**: Design Master supporting 500+ designs with color variants

### FR-2: Vendor Management
- **FR-2.1**: Vendor profile with contact details, GST information
- **FR-2.2**: Vendor purchase history with date ranges
- **FR-2.3**: Vendor outstanding amount tracking
- **FR-2.4**: Vendor-wise purchase reports

### FR-3: Purchase Management
- **FR-3.1**: Purchase Order creation with vendor selection
- **FR-3.2**: Purchase Entry & Approval workflow
- **FR-3.3**: Pending Purchase tracking
- **FR-3.4**: Purchase reports (by vendor, by date, by product)

### FR-4: Goods Receipt (GRN)
- **FR-4.1**: Goods Receipt Note against Purchase Order
- **FR-4.2**: Quantity verification at receipt
- **FR-4.3**: Warehouse (Godown) selection & batch entry
- **FR-4.4**: Automatic barcode generation on goods receipt
- **FR-4.5**: Auto stock update on GRN confirmation

### FR-5: Goods Return
- **FR-5.1**: Return Entry with reason classification
- **FR-5.2**: Vendor selection & barcode scan for return items
- **FR-5.3**: Auto stock adjustment on return
- **FR-5.4**: Return reports (by vendor, by reason, by period)

### FR-6: Multi-Godown Inventory
- **FR-6.1**: Multiple warehouse (godown) management
- **FR-6.2**: Warehouse-wise stock view
- **FR-6.3**: Live stock availability across all godowns
- **FR-6.4**: Inter-godown stock transfer
- **FR-6.5**: Warehouse movement history
- **FR-6.6**: Warehouse reports

### FR-7: Barcode Management
- **FR-7.1**: Automatic barcode/QR code generation per product set
- **FR-7.2**: Barcode label printing (configurable label format)
- **FR-7.3**: Barcode scanner hardware support (USB/Bluetooth)
- **FR-7.4**: Scan-based fast stock movement operations

### FR-8: Outward Management (Dispatch)
- **FR-8.1**: Outward entry via barcode scan
- **FR-8.2**: Godown selection for dispatch source
- **FR-8.3**: Distributor selection for dispatch destination
- **FR-8.4**: Auto stock deduction on dispatch
- **FR-8.5**: Dispatch reports

### FR-9: Quotation Management
- **FR-9.1**: Create distributor quotation with product selection
- **FR-9.2**: Discount & tax configuration per quotation
- **FR-9.3**: PDF export of quotation
- **FR-9.4**: Email & WhatsApp sharing of quotation
- **FR-9.5**: Quotation history per distributor

### FR-10: Sales Invoice
- **FR-10.1**: Convert quotation into sales invoice
- **FR-10.2**: Barcode-based billing for multiple products
- **FR-10.3**: GST Invoice generation (with CGST/SGST/IGST)
- **FR-10.4**: Non-GST Invoice generation
- **FR-10.5**: Invoice printing, PDF export, email delivery

### FR-11: Payment & Outstanding Management
- **FR-11.1**: Credit period management (default 60 days)
- **FR-11.2**: Auto due date calculation per invoice
- **FR-11.3**: Outstanding ledger per distributor
- **FR-11.4**: Payment entry & adjustment (partial/full payments)
- **FR-11.5**: Smart Reminder System — auto-remind at 55 days, on due date, and on overdue
- **FR-11.6**: Distributor-wise outstanding & payment follow-up dashboard

### FR-12: Dashboard & Business Analytics
- **FR-12.1**: Distributor analytics — highest purchasing, most regular
- **FR-12.2**: Payment analytics — early payers, highest outstanding, max returns
- **FR-12.3**: Monthly purchase trend charts
- **FR-12.4**: Sales growth analytics

### FR-13: CRM — Lead Management
- **FR-13.1**: Manual lead entry with fields: Company Name, Contact Person, Mobile, Email, City, Source, Notes
- **FR-13.2**: Lead sources: Website, Reference, Exhibition, Sales Visit, WhatsApp, Facebook, Instagram, Cold Call
- **FR-13.3**: Lead pipeline stages: New → Contacted → Interested → Sample Sent → Meeting Done → Quotation Sent → Negotiation → Won/Lost
- **FR-13.4**: Follow-up system — reminder, meeting notes, lead timeline, next follow-up date
- **FR-13.5**: Lead reports — funnel, conversion rates, source-wise performance

## Non-Functional Requirements

### NFR-1: Architecture
- **NFR-1.1**: Backend on Frappe Framework v15 with custom `mahi` app
- **NFR-1.2**: Frontend as React.js SPA consuming Frappe REST API
- **NFR-1.3**: API-first design — all business logic accessible via REST/RPC endpoints
- **NFR-1.4**: Centralized cloud platform architecture

### NFR-2: Performance
- **NFR-2.1**: Product search and barcode lookup < 500ms
- **NFR-2.2**: Dashboard load time < 3 seconds
- **NFR-2.3**: Support 500+ product designs with variants without degradation

### NFR-3: Security
- **NFR-3.1**: Role-based access control (Admin, Sales, Warehouse, CRM roles)
- **NFR-3.2**: Session-based authentication for web, token-based for API
- **NFR-3.3**: GST data integrity and audit trail

### NFR-4: Compliance
- **NFR-4.1**: Indian GST compliance — CGST, SGST, IGST calculations
- **NFR-4.2**: GST-compliant invoice format

### NFR-5: Deployment
- **NFR-5.1**: Cloud or on-premise deployment support
- **NFR-5.2**: Data backup and recovery procedures

### NFR-6: Usability
- **NFR-6.1**: Mobile-responsive React frontend
- **NFR-6.2**: Barcode scanner integration (USB/Bluetooth scanners)
- **NFR-6.3**: WhatsApp sharing capability for quotations and invoices
