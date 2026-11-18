# Karishma Footwear ERP — Har Screen Aur Feature Kis Kaam Aata Hai? (Aasan Hinglish Guide)

Yeh guide aapko simple aur aasan bhasha me samjhati hai ki aapke ERP me jo 5 alag-alag screens aur popups (modals) dikh rahe hain, **woh kis liye hain**, **vyapaar me kab use hote hain**, aur **unka kya fayda hai**.

---

## 📌 Quick Summary Index (Aapki Paanchon Screens)

| Screen / Popup | Asli Vyapaar Me Iska Matlab | Kab Use Karna Hai? |
|---|---|---|
| **1. Create Distributor Quotation** | **Kachha Rate Card / Estimate** | Jab party poochhe: *"Agar main 40 jodi lu toh kya rate doge?"* |
| **2. Outward Dispatch to Distributor** | **Transport Challan / Bilty & Gadi No.** | Jab maal godown se truck ya tempo me load hota hai. |
| **3. CRM & Retailer Pipeline** | **Naye Grahak / Nayi Dukaanein Jodna** | Market me naye dukandaron se baat karna aur follow-up lena. |
| **4. Finance & Distributor Ledgers** | **Jama / Khata / Payment Receipt** | Jab party cheque, UPI ya NEFT se payment bhejti hai. |
| **5. Field Force & Sales Telemetry** | **Salesman aur Agent ka Commission** | Market me ghoomne wale salesman ki daily visits aur commission tracking. |

---

---

## 1. Create Distributor Quotation (Estimate / Kachha Offer)

### 📸 Aapka Screenshot 1:
Yeh popup tab aata hai jab aap **Sales & Invoicing** me **"New Quotation"** par click karte hain.

### ❓ Yeh Kya Hai Aur Kis Liye Hai?
Footwear business me jab koi wholesale distributor ya dukandaar aapko call karta hai ya message karta hai, toh woh turant pakka bill (Invoice) nahi banwata.  
Pehle woh poochhta hai:
> *"Bhaiya, agar main KF-101 design ke 10 set (40 jodi) lu, toh mujhe kya wholesale rate padega? Aur total GST lagakar kitna paisa dena hoga?"*

Iske liye aap **Quotation** banate hain.

### 🔍 Is Form Ke Fields Ka Matlab:
- **Distributor:** Kis party ko aap yeh rate offer de rahe hain (e.g. *Metro Footwear Wholesale*).
- **Tax / GST Preference:** Intra-state (Gujarat ke andar 9% CGST + 9% SGST) ya Inter-state dusre rajya ke liye (18% IGST).
- **Product Variant (SKU):** Kaunsa joota / chappal hai (e.g. *KF-101 Black Size 10*).
- **Set Type & Sets Count:** Footwear me jodiyaan set me aati hain (Set of 4 = 4 jodi). 10 set = 40 jodi total.
- **Rate / Pair (₹):** Ek jodi ka wholesale rate (e.g. ₹650).
- **Discount (%):** Agar party ko 5% ya 2% cash discount dena ho.
- **Quotation Grand Total:** System automatically GST jodkar total bata deta hai (e.g. 40 jodi ka ₹30,680).

### 💡 Iska Fayda:
- Quotation save hone ke baad aap **WhatsApp button** par 1-click karke direct party ko WhatsApp par professional quotation bhej sakte hain.
- Jab party bole: *"Haan bhai, rate theek hai, maal bhej do!"* — toh aapko wapas sab type nahi karna padta. Ek click par **"Convert to Invoice"** dabayein aur turant pakka bill ban jaata hai!

---

---

## 2. Outward Dispatch to Distributor (Transport Delivery Challan)

### 📸 Aapka Screenshot 2:
Yeh popup tab aata hai jab aap **Multi-Godown Inventory** me **"New Outward Dispatch"** click karte hain.

### ❓ Yeh Pakke Bill (Invoice) Se Alag Kyun Hai?
Footwear factory ya godown me aksar aisa hota hai:
1. **Accounting Office** pakka bill banata hai.
2. **Godown ka Incharge / Munshi** maal ko bori ya carton me pack karke transport me chadhata hai.

Yeh screen **Godown Incharge** ke liye hai, taaki transport me maal jaate waqt poori delivery tracking rahe:
> *"Yeh 30 jodi maal kis transport me gaya? Gadi number kya tha? Aur transport ki Bilty (LR) number kya thi?"*

### 🔍 Is Form Ke Fields Ka Matlab:
- **Select Distributor:** Kis party ka order hai (e.g. *Metro Footwear Mumbai*).
- **Source Godown:** Kis warehouse se carton uthaye gaye (e.g. *Main Godown Central*).
- **Available Stock:** System turant dikhata hai ki godown me abhi kitni jodi bachi hai (e.g. *59 pairs*).
- **Dispatch Pairs:** Truck me kitni jodi load hui (e.g. *30 pairs*).
- **Transporter Name:** Kaunsi transport agency le ja rahi hai (e.g. *Shree Tirupati Logistics*).
- **Vehicle Number:** Truck / Tempo ka number (e.g. *GJ-03-BW-4455*).
- **Lorry Receipt (LR) No:** Transport ki receipt/bilty number (e.g. *LR-99881*). Agar raste me gadi ruk jaye ya party bole maal nahi mila, toh LR number se tracking hoti hai.
- **Destination City:** Maal kahan utrega (e.g. *Mumbai*).

### 💡 Iska Fayda:
- Jaise hi aap **"Confirm Outward Dispatch"** dabate hain:
  1. Godown ke stock se turant 30 jodi **minus (-)** ho jaati hain.
  2. **Stock Movement Ledger** me entry darz ho jaati hai ki *"Truck GJ-03-BW-4455 se Mumbai ke liye 30 jodi nikli"*.
  3. Kal ko koi bhi vivaad (dispute) nahi hota ki godown se maal nikla tha ya nahi.

---

---

## 3. CRM & Retailer Pipeline (Naye Dukandaar Jodna)

### 📸 Aapka Screenshot 3:
Yeh screen tab aati hai jab aap left menu me **"CRM & Lead Pipeline"** kholte hain.

### ❓ Wholesale Vyapaar Me CRM Ka Kya Kaam?
Agar aapko apna footwear brand bada karna hai, toh aapko naye-naye shehron (Ahmedabad, Surat, Rajkot, Indore) ki jooton ki dukaanon par jakar baat karni padti hai.
Yeh screen aapka **Sales Diary / Grahak Khata** hai:

### 🔍 Yahan Kya Track Hota Hai?
- **Active Pipeline Leads:** Abhi kitne naye dukandaaron se baat chal rahi hai.
- **Estimated Monthly Pairs:** Agar yeh dukaanein jud gayi, toh har mahine kitni jodi biki sakti hain.
- **Follow-up Log:**
  - *Firm / Store Name:* Dukaan ka naam (e.g. *Shree Ram Footwear, Rajkot*).
  - *Contact Person & Mobile:* Dukandaar ka naam aur number.
  - *Stage (Paddhav):*
    1. **Cold Lead:** Pehli baar phone par baat hui.
    2. **Sample Shown:** Sample joota/chappal dikha diya.
    3. **Price Negotiating:** Rate par baat chal rahi hai.
    4. **Won / Converted:** Dukandaar maan gaya aur pehla order de diya!
  - *Next Follow-up:* Agli baar dukandaar se kab baat karni hai (e.g. *Kal dopahar 3 baje call karna hai*).

### 💡 Iska Fayda:
- Koi bhi naya grahak bhoolta nahi hai.
- Jaise hi koi dukandaar pehla order dene ko taiyar ho jaye, aap **"Convert to Distributor"** par 1-click karenge aur woh automatically aapka permanent wholesale buyer ban jayega!

---

---

## 4. Finance & Distributor Ledgers (Paisa Vasooli Aur Udhaar Khata)

### 📸 Aapka Screenshot 4:
Yeh screen tab aati hai jab aap left menu me **"Finance & Ledger"** kholte hain.

### ❓ Yeh Screen Kis Liye Hai?
Footwear wholesale me 90% vyapaar **Udhaar (Credit)** par chalta hai (jaise 30 din ya 60 din ki udhaar).  
Yeh screen aapke pure vyapaar ka **Cash Flow aur Hisaab-Kitaab** sambhalti hai:

### 🔍 Top 3 Cards Ka Matlab:
1. **Total Market Outstanding (₹85,000):**  
   Pure market me aapka total kitna paisa phasa hua hai jo distributors se lena baaki hai.
2. **Payments Collected (₹43,719):**  
   Abhi tak total kitna paisa bank ya cash me jama ho chuka hai.
3. **Credit Policy (60 Days Default):**  
   Aapki company ka niyam ki party ko payment karne ke liye 60 din ka time milta hai.

### 🔍 "+ Record Payment" Button Ka Kaam:
Jab koi distributor aapko payment bhejta hai (Cheque, Google Pay/UPI, ya Bank Transfer):
1. Aap **"+ Record Payment"** click karte hain.
2. Distributor select karte hain (e.g. *Metro Footwear*).
3. Payment mode select karte hain (UPI / Bank / Cheque / Cash).
4. Amount daalte hain (e.g. ₹20,000) aur UTR / Cheque Ref number daalte hain.
5. Submit karne par party ke khate se utna udhaar **minus (-)** ho jaata hai aur unka balance update ho jaata hai!

---

---

## 5. Field Force & Sales Telemetry (Salesmen Aur Agents Ka Hisaab)

### 📸 Aapka Screenshot 5:
Yeh screen tab aati hai jab aap left menu me **"Field Force & Reps"** kholte hain.

### ❓ Yeh Screen Kis Liye Hai?
Har footwear manufacturer ya bade wholesaler ke paas market me ghoomne wale **Salesmen ya Agents** hote hain jo alag-alag ilaaqe me dukaan-dukaan jakar order late hain.  
Yeh screen un salesmen ki **performance aur commission** ka hisaab rakhti hai:

### 🔍 Top Cards Aur Table Ka Matlab:
- **Team Pairs Sold (60 prs):** Sabhi salesmen ne milkar is mahine total kitni jodi bechi.
- **Accrued Commission (₹300):** Salesmen ka kitna commission bana.
- **Field Visits Logged (4):** Salesmen ne market me kitni dukaano par visit kiya.
- **Top Performer (Ramesh Patel):** Kaunsa salesman sabse achha kaam kar raha hai (No. 1 par kaun hai).

### 🔍 Table Ke Columns Ka Matlab:
- **Sales Executive:** Salesman ka naam aur mobile number (e.g. *Ramesh Patel*).
- **Territory:** Kaunse ilaaqe me ghoomta hai (e.g. *Saurashtra & Kutch*, *Mumbai*, *Ahmedabad Metro*).
- **Target vs Achieved:** Company ne kitna target diya tha (e.g. 6,000 jodi) aur usne kitna becha (e.g. 60 jodi).
- **Commission Rate:** Har ek jodi bechne par kitna commission milta hai (e.g. **₹5.00 / pair**).  
  Agar 60 jodi bechi, toh `60 * ₹5 = ₹300` commission auto-calculate ho gaya!
- **Log Field Visit Button:** Salesman ne aaj kis dukaan par visit kiya, dukandaar ne kya bola, sample pasand aaya ya nahi — iska daily report daalne ke liye.

---

---

## 🎯 Poore System Ka Step-by-Step Flowchart (Ek Saath Kaise Judta Hai?)

Agar aap ek naya order aane se lekar delivery aur payment tak ka poora chakkr (lifecycle) dekhein:

```mermaid
flowchart TD
    A["1. CRM (Dukaan se sampark kiya)"] --> B["2. Quotation (Rate aur estimate diya)"]
    B --> C["3. Sales Invoice (Pakka bill banaya)"]
    C --> D["4. Outward Dispatch (Truck me maal load karke bheja)"]
    D --> E["5. Stock Minus (- Pairs Godown se ghata)"]
    C --> F["6. Finance Ledger (Party ke naam udhaar chadha)"]
    G["7. Party ne Cheque / UPI bheja"] --> H["8. Record Payment (Udhaar chukta hua)"]
    C --> I["9. Field Force (Salesman ka ₹5/pair commission jud gaya)"]
```

1. **CRM:** Pehle dukandaar se sampark hua.
2. **Quotation:** Dukandaar ne rate maanga, humne quotation bheja.
3. **Sales Invoice:** Dukandaar ne haan bola, humne bill banaya.
4. **Dispatch:** Godown se truck me maal chadhaya aur gadi no/bilty daali.
5. **Stock:** Godown se jodiyaan **minus (-)** ho gayi aur Stock Ledger me record ho gaya.
6. **Finance:** Party ke ledger me udhaar balance dikhne laga.
7. **Payment:** Party ne paisa bheja, humne **Record Payment** kiya aur khata barabar ho gaya.
8. **Field Force:** Jis salesman ne order dilwaya tha, usko uska commission mil gaya.

Is tarah aapki Karishma Footwear company ka har ek hissa — **Stock, Gadi, Salesman, Khata, aur Order** — aapas me 100% juda hua hai!
