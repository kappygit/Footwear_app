# Karishma Footwear ERP — Inventory & Stock Flow Architecture (Hinglish Guide)

Yeh document Karishma Footwear ERP ke pure **Stock & Inventory Engine**, **Database Architecture**, **Purchase (+)**, **Sales (-)**, **Inter-Godown Transfer (⇄)** aur **Transaction History / Stock Ledger Entry (Audit Trail)** ka andar ka poora logic step-by-step explain karta hai taaki aap isko bilkul aasaani se samajh sakein aur manually bhi test ya operate kar sakein.

---

## 1. Core Logic & Fundamental Principle (Buniyaadi Niyam)

Inventory tracking ka sabse safe aur standard tarika **"Double-Entry Stock Ledger"** hota hai (jaise Bank Passbook hoti hai).
Aapke system me do main tables stock manage karti hain:

```
[Koi bhi Stock Voucher Submit hua]
          │
          ├──► 1. tabStock Ledger Entry (Immutable Audit History - Har transaction ka record)
          │
          └──► 2. tabGodown Stock (Warehouse + SKU ka Live Balance Cache)
```

1. **`tabStock Ledger Entry` (Transaction History / Passbook):**
   - Yeh table **kabhi edit ya delete nahi hoti** (Immutable Audit Trail).
   - Har ek movement par ek nayi row banti hai:
     - Kis taareekh aur samay hua (`posting_date`, `posting_time`)
     - Kis SKU / Product Variant ka hua (`product_variant`)
     - Kis Godown me hua (`godown`)
     - Kitna stock change hua (`actual_qty`: agar aaya toh `+`, gaya toh `-`)
     - Is transaction ke baad godown me kitna bacha (`qty_after_transaction`)
     - Kis document ki wajah se hua (`voucher_type`, `voucher_no`)
     - Kya remarks/reason tha (`remarks`)

2. **`tabGodown Stock` (Live Balance Cache):**
   - Yeh fast lookup ke liye hoti hai taaki live dashboard aur billing screen par microsecond me current stock dikh sake.
   - Har SKU aur Godown pair ka ek record: `(godown, product_variant) -> current_qty`.

3. **`stock_engine.py` (The Heart of Inventory):**
   - File path: `backend/apps/mahi/mahi/stock_engine.py`
   - Jab bhi kisi document me `make_stock_entry(...)` call hota hai:
     1. Yeh pehle check karta hai ki kya godown me sufficient stock hai (agar `-` ho raha hai).
     2. Agar stock minus me ja raha ho toh transaction ko **block** kar deta hai (`throw Insufficient Stock`).
     3. Naya running balance calculate karta hai: `qty_after_transaction = current_qty + actual_qty`.
     4. `tabStock Ledger Entry` me entry insert karta hai.
     5. `tabGodown Stock` me naya balance save karta hai.

---

## 2. Charo Stock Scenarios: Andar Se Kaise Kaam Karte Hain

### Scenario 1: Purchase (Goods Receipt Note - GRN) me Stock PLUS (+) Kaise Hota Hai

Jab Factory/Supplier se jooto ka maal godown par deliver hota hai:

1. **Purchase Order (PO):**
   - Pehle PO banate hain (yeh sirf ek order commitment hai, isse stock me koi change nahi hota).
2. **Goods Receipt Note (GRN):**
   - Jab truck godown par aata hai aur physical jodiya check hoti hain (Received, Accepted, Rejected pairs).
   - Controller file: `backend/apps/mahi/mahi/inventory/doctype/goods_receipt_note/goods_receipt_note.py`
3. **Submit hone par kya hota hai (`on_submit`):**
   ```python
   for item in self.items:
       if (item.accepted_pairs or 0) > 0:
           make_stock_entry(
               voucher_type="Goods Receipt Note",
               voucher_no=self.name,
               posting_date=self.posting_date,
               posting_time=self.posting_time,
               product_variant=item.product_variant,
               godown=self.godown,
               actual_qty=item.accepted_pairs,  # <--- POSITIVE (+) QUANTITY
               valuation_rate=item.rate_per_pair,
               remarks=f"Goods Receipt from Vendor {self.vendor}"
           )
   ```
4. **Database me kya save hua:**
   - Agar Main Godown me 0 stock tha, aur 50 pairs accept hue:
     - `tabStock Ledger Entry`: `actual_qty = +50`, `qty_after_transaction = 50`.
     - `tabGodown Stock`: `current_qty = 50`.
5. **Cancel hone par (`on_cancel`):**
   - Agar galti se submit ho gaya aur cancel kiya, toh automatically `actual_qty = -item.accepted_pairs` ki reverse entry padegi aur balance wapas 0 ho jayega.

---

### Scenario 2: Sales (Sales Invoice & Dispatch) me Stock MINUS (-) Kaise Hota Hai

Jab kisi Distributor (wholesale buyer) ko bill kata jaata hai:

1. **Sales Invoice Creation:**
   - Controller file: `backend/apps/mahi/mahi/sales/doctype/sales_invoice/sales_invoice.py`
   - Form me Distributor, Dispatch Godown aur Items select hote hain.
2. **Validation (`validate` hook):**
   - System pehle hi check kar leta hai:
     ```python
     available = get_available_stock(item.product_variant, self.godown)
     if item.billed_pairs > available:
         frappe.throw(f"Cannot bill {item.billed_pairs} pairs. Only {available} available in {self.godown}!")
     ```
   - Isse kabhi bhi bina stock ke invoice nahi kat sakti aur stock kabhi negative me nahi ja sakta.
3. **Submit hone par kya hota hai (`on_submit`):**
   ```python
   for item in self.items:
       make_stock_entry(
           voucher_type="Sales Invoice",
           voucher_no=self.name,
           posting_date=self.invoice_date,
           posting_time=self.posting_time,
           product_variant=item.product_variant,
           godown=self.godown,
           actual_qty=-item.billed_pairs,  # <--- NEGATIVE (-) QUANTITY
           valuation_rate=item.selling_rate,
           remarks=f"Sales billing to Distributor {self.distributor}"
       )
   ```
4. **Database me kya save hua:**
   - Agar Central Godown me 50 pairs the aur 10 pairs ka bill kata:
     - `tabStock Ledger Entry`: `actual_qty = -10`, `qty_after_transaction = 40`.
     - `tabGodown Stock`: `current_qty = 40`.
     - Sath me `tabDistributor Ledger Entry` me distributor ka ₹ debit balance add ho gaya!

---

### Scenario 3: Inter-Godown Transfer (Ek Godown se Dusre Godown)

Jab Central Godown se North Godown ya South Godown me maal bheja jaata hai:

1. **Godown Transfer Creation:**
   - Controller file: `backend/apps/mahi/mahi/inventory/doctype/godown_transfer/godown_transfer.py`
   - Inputs: `from_godown` (Source), `to_godown` (Destination), SKU aur `transfer_qty`.
2. **Submit hone par do (2) atomic entries banti hain:**
   ```python
   for item in self.items:
       # Step 1: Source Godown se MINUS (-)
       make_stock_entry(
           voucher_type="Godown Transfer",
           voucher_no=self.name,
           posting_date=self.transfer_date,
           posting_time=self.posting_time,
           product_variant=item.product_variant,
           godown=self.from_godown,
           actual_qty=-item.transfer_qty,  # <--- MINUS FROM SOURCE
           remarks=f"Transfer to {self.to_godown}"
       )

       # Step 2: Destination Godown me PLUS (+)
       make_stock_entry(
           voucher_type="Godown Transfer",
           voucher_no=self.name,
           posting_date=self.transfer_date,
           posting_time=self.posting_time,
           product_variant=item.product_variant,
           godown=self.to_godown,
           actual_qty=item.transfer_qty,   # <--- PLUS INTO DESTINATION
           remarks=f"Transfer from {self.from_godown}"
       )
   ```
3. **Database me kya save hua:**
   - Maan lijiye Central Godown me 40 pairs the aur North Godown me 0 pairs the. 5 pairs transfer kiye:
     - Row 1 in `tabStock Ledger Entry`: Godown=`Main Godown (Central)`, `actual_qty = -5`, `Bal = 35`, Remarks=`Transfer to Godown 2 (North)`.
     - Row 2 in `tabStock Ledger Entry`: Godown=`Godown 2 (North)`, `actual_qty = +5`, `Bal = 5`, Remarks=`Transfer from Main Godown (Central)`.
   - Result: Pure system me total pairs 40 hi rahe (35 + 5), par dono godowns ki transaction history 100% transparent track ho gayi!

---

### Scenario 4: Vendor Return (Defective/Rejected Maal Wapas Bhejna)

Agar koi lot defective nikla aur vendor ko return bheja:
- Controller file: `backend/apps/mahi/mahi/inventory/doctype/vendor_return/vendor_return.py`
- Submit par:
  ```python
  make_stock_entry(
      voucher_type="Vendor Return",
      voucher_no=self.name,
      godown=self.godown,
      actual_qty=-item.return_qty,  # <--- Stock deducts
      remarks=f"Vendor Return to {self.vendor} ({self.return_reason})"
  )
  ```

---

## 3. Database Schema Reference (MariaDB Tables)

Aapke Frappe backend me yeh tables create hui hain:

| Table Name | Description | Key Columns |
|---|---|---|
| `tabStock Ledger Entry` | Complete Audit Trail / History | `name`, `posting_date`, `posting_time`, `product_variant`, `godown`, `actual_qty`, `qty_after_transaction`, `voucher_type`, `voucher_no`, `remarks` |
| `tabGodown Stock` | Live Godown Balance Cache | `godown`, `product_variant`, `current_qty`, `last_updated` |
| `tabGoods Receipt Note` | Purchase Inward Master | `name`, `vendor`, `godown`, `posting_date`, `total_accepted_pairs`, `total_amount`, `docstatus` |
| `tabGoods Receipt Item` | Purchase Inward Rows | `parent`, `product_variant`, `received_pairs`, `accepted_pairs`, `rejected_pairs`, `rate_per_pair` |
| `tabSales Invoice` | Wholesale Billing Master | `name`, `distributor`, `godown`, `invoice_date`, `total_pairs`, `grand_total`, `docstatus` |
| `tabSales Invoice Item` | Invoice Line Items | `parent`, `product_variant`, `billed_pairs`, `selling_rate`, `amount` |
| `tabGodown Transfer` | Transfer Header | `name`, `from_godown`, `to_godown`, `transfer_date`, `total_pairs`, `docstatus` |
| `tabGodown Transfer Item` | Transfer Rows | `parent`, `product_variant`, `transfer_qty` |

---

## 4. Manually Kaise Karein (Step-by-Step Testing Guide)

Aap chahe toh UI se karein, chahe Python Console se, ya direct MariaDB se:

### Method 1: React Dashboard UI Se Kaise Karein

1. **Purchase (+ Stock):**
   - Browser me kholein: `http://localhost:5173/procurement`
   - "Inward Goods Receipt Note (GRN)" par click karein.
   - Vendor select karein (e.g. Apex Soles), Destination Godown select karein (e.g. Main Godown Central).
   - Variant select karein (e.g. `KF-101-Black-10`).
   - Pairs daalein (e.g. Received: 50, Accepted: 50) aur "Inward to Godown Stock" submit karein.
   - Stock automatically Godown me `+50` ho jayega.

2. **Sales (- Stock):**
   - Browser me kholein: `http://localhost:5173/sales`
   - "New Wholesale Invoice" par click karein.
   - Distributor select karein, Dispatch Godown select karein, wahi variant select karein aur Billed Pairs daalein (e.g. 10 pairs).
   - "Generate Invoice" karein.
   - Central Godown se automatically `10` pairs minus ho jayenge (Balance = 40).

3. **Inter-Godown Transfer (⇄ Stock):**
   - Browser me kholein: `http://localhost:5173/inventory`
   - "Inter-Godown Transfer" button click karein.
   - From: `Main Godown (Central)` -> To: `Godown 2 (North)`.
   - Variant select karein, Qty daalein: `5`.
   - Submit karein. Central me 35 bachega, North me 5 aa jayega.

4. **Transaction History & Ledger Check:**
   - `http://localhost:5173/inventory` par jaayein.
   - Tab 2: **"Stock Movement Ledger"** par click karein.
   - Yahan aapko sabhi transactions ki date-wise list dikhegi:
     - `+50 prs` (Green) — Purchase Inward GRN
     - `-10 prs` (Red) — Sales Invoice
     - `-5 prs` (Amber) — Transfer Out
     - `+5 prs` (Sky) — Transfer In
     - Running balance after each transaction.

---

### Method 2: Python Bench Console Se Manually Kaise Run Karein

Agar aapko terminal se code chala ke entry karni ho:

1. Terminal me jayein:
   ```bash
   cd /home/subhash/mahi/backend
   bench --site mahi.local console
   ```

2. Direct Stock Check karein:
   ```python
   from mahi.stock_engine import get_available_stock
   print("Central Godown Stock:", get_available_stock("KF-101-Black-10", "Main Godown (Central)"))
   ```

3. Manual GRN (+ Stock) submit karein:
   ```python
   import frappe
   grn = frappe.get_doc({
       "doctype": "Goods Receipt Note",
       "vendor": "VND-00001",
       "godown": "Main Godown (Central)",
       "posting_date": frappe.utils.today(),
       "posting_time": frappe.utils.nowtime(),
       "items": [{
           "product_variant": "KF-101-Black-10",
           "received_pairs": 20,
           "accepted_pairs": 20,
           "rate_per_pair": 450
       }]
   })
   grn.insert()
   grn.submit()
   frappe.db.commit()
   print("New Stock:", get_available_stock("KF-101-Black-10", "Main Godown (Central)"))
   ```

4. Manual Sales Invoice (- Stock) submit karein:
   ```python
   inv = frappe.get_doc({
       "doctype": "Sales Invoice",
       "distributor": "DST-00001",
       "godown": "Main Godown (Central)",
       "invoice_date": frappe.utils.today(),
       "tax_type": "Intra-State (CGST + SGST)",
       "is_gst_invoice": 1,
       "items": [{
           "product_variant": "KF-101-Black-10",
           "billed_pairs": 5,
           "selling_rate": 650
       }]
   })
   inv.insert()
   inv.submit()
   frappe.db.commit()
   print("Stock After Sale:", get_available_stock("KF-101-Black-10", "Main Godown (Central)"))
   ```

---

### Method 3: MariaDB SQL Se Seedha Check Kaise Karein

Agar aapko raw database me dekhna ho ki entries kahan gayi:

1. MariaDB terminal kholein:
   ```bash
   cd /home/subhash/mahi/backend
   bench --site mahi.local mariadb
   ```

2. Live Godown Stock dekhne ke liye:
   ```sql
   SELECT godown, product_variant, current_qty, last_updated 
   FROM `tabGodown Stock`;
   ```

3. Poora Transaction History / Ledger dekhne ke liye:
   ```sql
   SELECT 
       posting_date,
       posting_time,
       voucher_type,
       voucher_no,
       godown,
       product_variant,
       actual_qty,
       qty_after_transaction,
       remarks
   FROM `tabStock Ledger Entry`
   ORDER BY creation DESC
   LIMIT 15;
   ```

---

## 5. Summary Table

| Transaction Type | Document | Stock Change in SLE | Godown Stock Table | Remarks Example |
|---|---|---|---|---|
| **Purchase Inward** | `Goods Receipt Note` | `+accepted_pairs` | `current_qty` badhega (+) | Goods Receipt from Vendor Apex Soles |
| **Sales Billing** | `Sales Invoice` | `-billed_pairs` | `current_qty` ghatega (-) | Sales billing to Distributor Metro Footwear |
| **Distributor Dispatch** | `Distributor Dispatch` | `-dispatch_pairs` | `current_qty` ghatega (-) | Dispatch to Distributor (Truck GJ-03...) |
| **Transfer Out** | `Godown Transfer` | `-transfer_qty` | Source Godown ghatega (-) | Transfer to Godown 2 (North) |
| **Transfer In** | `Godown Transfer` | `+transfer_qty` | Target Godown badhega (+) | Transfer from Main Godown (Central) |
| **Vendor Return** | `Vendor Return` | `-return_qty` | `current_qty` ghatega (-) | Vendor Return to Apex Soles (Quality Defect) |
