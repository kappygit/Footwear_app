# STATE: Karishma Footwear ERP

## Current Phase
Phase 1: Foundation (COMPLETED) → Next: Phase 2: Inventory Transactions

## Phase Status
| Phase | Status | Started | Completed |
|-------|--------|---------|-----------|
| 1. Project Foundation & Master DocTypes | COMPLETED | 2026-11-17 | 2026-11-17 |
| 2. Inventory & Stock Workflows (PO, GRN, Stock Ledger, Transfers, Returns, Barcodes, Dispatch) | PENDING | — | — |
| 3. Sales & Invoicing (Quotations, Sales Invoices, Payments, Due Dates, Reminders) | PENDING | — | — |
| 4. CRM & Business Analytics (Leads, Pipelines, Follow-ups, Dashboards, Reports) | PENDING | — | — |

## Confirmed Architecture & Design Decisions
- **Custom Frappe App**: `mahi` at `/home/subhash/mahi/backend/apps/mahi`
- **Frappe Modules**:
  - `Inventory`: Product Designs, Variants, Colors, Sizes, Set Types, Categories, Godowns, Vendors, Distributors
  - `Sales`: Quotations, Invoices (Phase 3)
  - `Finance`: Payments, Outstanding Ledgers (Phase 3)
  - `CRM`: Leads, Follow-ups, Pipelines (Phase 4)
- **Stock Unit Identity (Q1 Decision)**: Design + Color + Size = unique SKU (`Product Variant`, e.g. `KF-101-Black-8`).
- **Set Conversion (Q2 Decision)**: Stock is tracked as individual pairs. Sets represent grouped packing and purchasing/billing rules.
- **Product Categories (Q3 Decision)**: Dedicated `Product Category` DocType with default HSN codes.
- **Prototype Clean-up (Q4 Decision)**: Old prototypes (`Product`, `product size`, `meet`) cleanly deleted.
- **Barcode Generation**: Auto-generated 12-digit numeric Code128/EAN-ready barcodes starting with `890`.
- **Automatic Variant Generator**: One-click generation on `Product Design` creates all Color x Size variant combinations automatically.
- **Indian GST Intelligence**: Auto-PAN extraction from GSTIN and format validations built into `Vendor` and `Distributor`.
- **Default Credit Period**: 60 days default credit period enforced for distributors.
- **Roles Created**: `Inventory Manager`, `Warehouse User`, `Sales User`, `CRM User`.
- **Desk Workspace**: `Footwear Inventory` workspace added with shortcuts and master links.
