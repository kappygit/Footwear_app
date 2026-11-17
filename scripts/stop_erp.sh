#!/bin/bash
# ==============================================================================
# Karishma Footwear ERP - Master Stop Script
# Stops both Frappe Bench and React frontend
# ==============================================================================

echo "Stopping React frontend..."
pkill -f "vite" || true

echo "Stopping Frappe Bench backend..."
pkill -f "bench start" || true
pkill -f "frappe.app" || true

echo "✓ All Karishma Footwear ERP services stopped cleanly."
