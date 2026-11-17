# Karishma Footwear ERP — User & Operations Manual

Welcome to **Karishma Footwear ERP**, a centralized enterprise platform designed for multi-warehouse inventory management, barcode operations, wholesale GST sales invoicing, 60-day credit tracking, and lead CRM.

---

## 1. System Access & Architecture

| Component | Network URL | Purpose |
|---|---|---|
| **React.js Web App** | **`http://192.168.29.171:5173`** | Primary daily interface for sales reps, warehouse staff, and managers. |
| **Frappe Desk Backend** | **`http://192.168.29.171:8000/app`** | Administrative backend, standard query reports, and DocType settings. |

### Logging In
1. Open `http://192.168.29.171:5173` in any web browser on your office Wi-Fi or LAN.
2. Enter your Frappe credentials (e.g. `Administrator`), or click **"Explore ERP in Preview Mode"** to test immediately.
3. The top bar displays your active user name and server connectivity status.

---

## 2. Daily Operations by Module

### A. Catalog & Barcode Sticker Printing (`/catalog`)
1. **Viewing SKUs**: The catalog lists all 500+ design models with color variants, size breakdowns, and unique 12-digit numeric barcodes (`890...`).
2. **Adding a New Model**:
   - Click **"New Design"**.
   - Enter model name (e.g., `KF-102 Sandal`), pick a Category (Casual, Sports, Formal, EVA).
   - Select available Colors (e.g., Black, Tan, Brown) and Sizes (e.g., 7, 8, 9, 10).
   - Enter Purchase Price, Wholesale Selling Price, and MRP.
   - Click **"Create & Generate Variants"**. The system auto-generates all SKU combinations and assigns standard Code128 barcodes.
3. **Printing Box Stickers**:
   - In the table, click any barcode number (or the printer icon).
   - A standard 50mm x 35mm label appears displaying the brand, model, size badge, MRP, and scannable barcode.
   - Click **"Print Label"** to send directly to your sticker printer.

---

### B. Multi-Godown Live Stock & Scanner (`/inventory`)
1. **Checking Balances**:
   - View real-time pair counts for **Main Godown (Central)**, **Godown 2 (North)**, and **Godown 3 (South)**.
   - Status badges highlight **Healthy**, **Low Stock Alert**, or **Out of Stock**.
2. **Instant Barcode Lookup**:
   - Plug any USB or Bluetooth handheld scanner into your computer or tablet.
   - Scan any physical shoe box barcode (`890...`). The system looks up the model, selling rate, and available stock across all warehouses in under 10ms.
3. **Transferring Stock Between Godowns**:
   - Click **"Inter-Godown Transfer"**.
   - Select Source Godown (From) and Target Godown (To).
   - Pick the SKU and quantity. The system validates available stock in real time and blocks any negative stock transfer.
   - Click **"Execute Transfer"** to post the double-entry movement to the stock ledger.

---

### C. Purchasing & Inward Goods Receipt (`/procurement`)
1. **Goods Receipt Note (GRN)**:
   - When shipments arrive from vendors, inspect the inward GRN entries.
   - The table reflects received pairs, accepted pairs, and the target warehouse.
   - Upon submission, stock is immediately added to the selected godown and logged in the immutable stock ledger.

---

### D. Sales & GST Tax Invoicing (`/sales`)
1. **Generating a Wholesale Bill**:
   - Click **"New Sales Invoice"**.
   - Select the Distributor from the dropdown list.
   - Choose Tax Type:
     - **Intra-State**: 9% CGST + 9% SGST (within Gujarat).
     - **Inter-State**: 18% IGST (outside Gujarat).
     - **Non-GST / Exempt**: For exempt footwear.
   - Select the SKU and enter billed pairs.
   - The system automatically calculates Gross Total, Discount %, Taxable Net, GST Breakdown, and Grand Total.
   - Click **"Generate & Submit Invoice"**.
2. **Credit Terms & Smart Reminders**:
   - All invoices default to a **60-day credit period**.
   - The system calculates the exact Due Date and automatically updates the reminder status:
     - `Normal`: Within credit period.
     - `Upcoming Due (55 Days)`: **5-day advance warning** before the invoice is due.
     - `Due Today`: Due on the current date.
     - `Overdue`: Past 60 days with outstanding unpaid balance.
3. **Sharing via WhatsApp**:
   - Click the green **"WhatsApp"** button next to any invoice to open a pre-formatted invoice summary ready to send to the buyer.

---

### E. Finance & Collections (`/finance`)
1. **Recording Collections**:
   - Click **"Record Payment"**.
   - Select the Distributor and enter the received amount.
   - Choose Payment Mode: **Bank Transfer / NEFT / RTGS**, **UPI**, **Cheque**, or **Cash**.
   - Enter the transaction UTR or Cheque number.
   - Click **"Record Payment"**. The payment is recorded, allocated, and reduces the distributor's outstanding balance.
2. **Auditing the Financial Ledger**:
   - The **Distributor Financial Ledger** table displays every debit (+ invoice) and credit (- payment) with a running balance.

---

### F. CRM & Lead Management (`/crm`)
1. **Adding New Wholesale Leads**:
   - Click **"New Lead"**.
   - Enter shop name, contact person, mobile number, city, acquisition source, and estimated monthly pairs.
2. **Managing the Pipeline Funnel**:
   - Track leads through the 9 stages: *New Lead → Contacted → Interested → Sample Sent → Meeting Done → Quotation Sent → Negotiation → Won → Lost*.
3. **Scheduling Follow-ups**:
   - Click the phone icon on any lead to open the **"Log Follow-up"** dialog.
   - Record call/meeting notes, advance the stage, and schedule the next follow-up date.
4. **1-Click Conversion to Distributor**:
   - When a lead agrees to buy, click **"Convert"**. The system automatically registers a new **Distributor** master record with matching contact details, sets credit terms to 60 days, and marks the lead as `Won`.

---

### G. Executive Dashboard (`/`)
- View company-wide executive KPIs: live stock pairs, total stock valuation, monthly sales, billed pair volume, distributor receivables, and overdue amounts.
- Analyze monthly revenue vs procurement spend vs collections using the interactive bar chart.
- Review top wholesale buyers ranked by purchase volume and order frequency.

---

### H. Field Force & Sales Representatives (`/fieldforce`)
1. **Sales Executive Leaderboard**:
   - Real-time ranking of sales representatives based on actual wholesale footwear pairs sold.
   - Monthly target progress bars with visual indicators:
     - `Target Exceeded` (Green): 100%+ target met.
     - `High Performer` (Blue): 75% to 99% achieved.
     - `On Track` (Amber): 40% to 74% achieved.
     - `Needs Momentum` (Red): Under 40%.
2. **Wholesale Pair Commission Accrual**:
   - Commission is automatically calculated dynamically at ₹5.00 – ₹6.50 per billed pair on submitted sales invoices.
   - Accrued incentive totals update in real-time as sales transactions are booked.
3. **Daily Field Visit Logging**:
   - Sales reps and managers can log on-ground distributor or retailer shop visits.
   - Record visit purpose (`New Order Booking`, `Payment Collection`, `Catalog Demo & Price Discussion`).
   - Track meeting outcome, pairs booked on-site, and on-spot payments collected.
4. **Territory & Route Breakdown**:
   - Visual market contribution by territory across Saurashtra & Kutch, South Gujarat, Central Gujarat, and Maharashtra.

---

## 3. Server Management & Automated Backups

### Starting & Stopping Services
Scripts are located in `/home/subhash/mahi/scripts/`:

```bash
# Start both backend and frontend servers
bash /home/subhash/mahi/scripts/start_erp.sh

# Stop all ERP processes
bash /home/subhash/mahi/scripts/stop_erp.sh
```

### Automated Database & File Backups
Run manual or scheduled backups:

```bash
bash /home/subhash/mahi/scripts/backup_erp.sh
```

- Backups are stored in `/home/subhash/mahi/backups/`.
- Contains compressed SQL database dumps, site configuration, and uploaded files.
- Automatically keeps the last 7 daily backups and cleans up older ones.

To automate daily backups at 2:00 AM, add this line to crontab (`crontab -e`):
```cron
0 2 * * * /bin/bash /home/subhash/mahi/scripts/backup_erp.sh > /dev/null 2>&1
```

---

## 4. Hardware Barcode Scanner Setup
- Compatible with all standard **USB or Bluetooth handheld barcode scanners** (e.g. Honeywell, Zebra, TVS, Pegasus).
- Ensure your scanner is set to **"HID Keyboard Wedge"** mode (default for 99% of scanners).
- When you scan a physical shoe box sticker, the scanner transmits the 12-digit number followed by `Enter`, triggering instant lookup across all godowns.
