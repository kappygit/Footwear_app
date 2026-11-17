#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Karishma Footwear ERP - Master System Health & E2E Verification
Verifies database integrity, double-entry ledger reconciliation, RBAC roles, and API latency benchmarks.
"""

import sys
import time

# Set up paths for Frappe
sys.path.insert(0, '/home/subhash/mahi/backend/apps/frappe')
sys.path.insert(0, '/home/subhash/mahi/backend/apps/mahi')

import frappe
from frappe.utils import flt

def run_health_check():
    print("==================================================================")
    print("       KARISHMA FOOTWEAR ERP - SYSTEM HEALTH & VERIFICATION       ")
    print("==================================================================")

    # 1. Initialize Frappe Connection
    frappe.init(site='mahi.local', sites_path='.')
    frappe.connect()

    results = []

    # -----------------------------------------------------------------
    # CHECK 1: DocType & Table Existence
    # -----------------------------------------------------------------
    expected_doctypes = [
        # Foundation Masters
        "Color Master", "Size Master", "Set Type", "Product Category",
        "Godown", "Vendor", "Distributor", "Product Design", "Product Variant",
        # Inventory & Warehouse
        "Purchase Order", "Goods Receipt Note", "Stock Ledger Entry", "Godown Stock",
        "Godown Transfer", "Vendor Return", "Distributor Dispatch",
        # Sales & Billing
        "Distributor Quotation", "Sales Invoice", "Payment Entry", "Distributor Ledger Entry",
        # CRM & Pipeline
        "Lead Stage", "Lead Source", "Lead Follow Up", "Footwear Lead",
        # Milestone 2: Sales Force & Representatives
        "Sales Representative", "Sales Visit Log"
    ]

    missing_dt = []
    for dt in expected_doctypes:
        if not frappe.db.exists("DocType", dt):
            missing_dt.append(dt)

    if not missing_dt:
        results.append(("DocType Schema Integrity", "PASS", f"All {len(expected_doctypes)} DocTypes exist and active"))
    else:
        results.append(("DocType Schema Integrity", "FAIL", f"Missing: {', '.join(missing_dt)}"))

    # -----------------------------------------------------------------
    # CHECK 2: Double-Entry Stock Ledger Reconciliation
    # -----------------------------------------------------------------
    stock_balances = frappe.db.sql("""
        SELECT godown, product_variant, current_qty
        FROM `tabGodown Stock`
    """, as_dict=True)

    stock_errors = 0
    checked_stock = 0
    for sb in stock_balances:
        checked_stock += 1
        ledger_sum = frappe.db.sql("""
            SELECT COALESCE(SUM(actual_qty), 0)
            FROM `tabStock Ledger Entry`
            WHERE godown = %s AND product_variant = %s
        """, (sb.godown, sb.product_variant))[0][0]

        if int(sb.current_qty) != int(ledger_sum):
            stock_errors += 1
            print(f"[DISCREPANCY] Godown {sb.godown} SKU {sb.product_variant}: Stock={sb.current_qty}, Ledger={ledger_sum}")

    if stock_errors == 0:
        results.append(("Stock Ledger Reconciliation", "PASS", f"100% reconciled across {checked_stock} inventory balances"))
    else:
        results.append(("Stock Ledger Reconciliation", "FAIL", f"{stock_errors} discrepancies found"))

    # -----------------------------------------------------------------
    # CHECK 3: Distributor Financial Ledger Reconciliation
    # -----------------------------------------------------------------
    distributors = frappe.db.sql("""
        SELECT name, distributor_name, outstanding_amount
        FROM `tabDistributor`
    """, as_dict=True)

    fin_errors = 0
    for d in distributors:
        calc_out = frappe.db.sql("""
            SELECT COALESCE(SUM(debit_amount - credit_amount), 0)
            FROM `tabDistributor Ledger Entry`
            WHERE distributor = %s
        """, (d.name,))[0][0]

        if round(flt(d.outstanding_amount), 2) != round(flt(calc_out), 2):
            fin_errors += 1
            print(f"[DISCREPANCY] Distributor {d.distributor_name}: Master={d.outstanding_amount}, Ledger={calc_out}")

    if fin_errors == 0:
        results.append(("Financial Ledger Reconciliation", "PASS", f"100% reconciled across {len(distributors)} distributors"))
    else:
        results.append(("Financial Ledger Reconciliation", "FAIL", f"{fin_errors} financial ledger discrepancies"))

    # -----------------------------------------------------------------
    # CHECK 4: Performance Latency Benchmarks
    # -----------------------------------------------------------------
    # Barcode lookup (<500ms target)
    t0 = time.time()
    from mahi.stock_engine import resolve_barcode
    res_bc = resolve_barcode("890123450001")
    t_bc = (time.time() - t0) * 1000.0

    if t_bc < 500:
        results.append(("Barcode Lookup Latency", "PASS", f"{t_bc:.2f} ms (Target: <500 ms)"))
    else:
        results.append(("Barcode Lookup Latency", "WARN", f"{t_bc:.2f} ms exceeds 500 ms"))

    # Executive Analytics Latency (<3000ms target)
    t0 = time.time()
    from mahi.analytics_engine import get_executive_kpis
    res_kpi = get_executive_kpis()
    t_kpi = (time.time() - t0) * 1000.0

    if t_kpi < 3000:
        results.append(("Executive KPI Latency", "PASS", f"{t_kpi:.2f} ms (Target: <3000 ms)"))
    else:
        results.append(("Executive KPI Latency", "WARN", f"{t_kpi:.2f} ms exceeds 3000 ms"))

    # -----------------------------------------------------------------
    # CHECK 5: Role-Based Access Control (RBAC)
    # -----------------------------------------------------------------
    roles = ["System Manager", "Inventory Manager", "Warehouse User", "Sales User", "Finance User", "CRM User"]
    missing_roles = [r for r in roles if not frappe.db.exists("Role", r)]

    if not missing_roles:
        results.append(("Role-Based Access Control", "PASS", f"All roles configured: {', '.join(roles[:4])}..."))
    else:
        results.append(("Role-Based Access Control", "WARN", f"Missing roles: {missing_roles}"))

    # -----------------------------------------------------------------
    # CHECK 6: Milestone 2 Field Force & Commission Engine
    # -----------------------------------------------------------------
    try:
        from mahi.sales_rep_engine import get_sales_rep_performance
        t0 = time.time()
        rep_perf = get_sales_rep_performance()
        t_rep = (time.time() - t0) * 1000.0
        reps_count = len(rep_perf.get("representatives", []))
        results.append(("Field Force Analytics Engine", "PASS", f"{reps_count} reps evaluated in {t_rep:.2f} ms"))
    except Exception as e:
        results.append(("Field Force Analytics Engine", "FAIL", str(e)))

    # Print summary table
    print("\n{:<32} {:<10} {:<45}".format("TEST CATEGORY", "STATUS", "DETAILS"))
    print("-" * 87)
    for cat, status, detail in results:
        status_str = f"\033[92m{status}\033[0m" if status == "PASS" else f"\033[91m{status}\033[0m"
        print("{:<32} {:<10} {:<45}".format(cat, status, detail))
    print("-" * 87)

    all_passed = all(r[1] == "PASS" for r in results)
    if all_passed:
        print("\n\033[92m✓ ALL SYSTEM HEALTH CHECKS PASSED PERFECTLY!\033[0m")
    else:
        print("\n\033[93m! Some checks reported warnings or discrepancies.\033[0m")

    frappe.destroy()
    return 0 if all_passed else 1

if __name__ == "__main__":
    sys.exit(run_health_check())
