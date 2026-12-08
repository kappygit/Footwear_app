#!/bin/bash
# ==============================================================================
# Karishma Footwear ERP - Master Start Script
# Starts both Frappe Bench backend and React.js frontend
# ==============================================================================

set -e
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

echo "=== STARTING KARISHMA FOOTWEAR ERP PLATFORM ==="

# 0. Ensure MariaDB is running
sudo service mariadb start

# 1. Start Frappe Bench if not running
if pgrep -f "frappe.app" > /dev/null; then
    echo "✓ Frappe Bench backend is already running on http://192.168.29.171:8000"
else
    echo "Starting Frappe Bench backend..."
    cd /home/subhash/mahi/backend
    nohup /home/subhash/.local/bin/bench start > /home/subhash/mahi/backend/logs/bench_start.log 2>&1 &
    sleep 3
    echo "✓ Frappe Bench started on http://192.168.29.171:8000"
fi

# 2. Start React.js Frontend if not running
if pgrep -f "vite" > /dev/null; then
    echo "✓ React frontend is already running on http://192.168.29.171:5173"
else
    echo "Starting React.js frontend..."
    cd /home/subhash/mahi/frontend
    nohup npm run dev -- --host 0.0.0.0 --port 5173 > /home/subhash/mahi/frontend/vite.log 2>&1 &
    sleep 2
    echo "✓ React frontend started on http://192.168.29.171:5173"
fi

echo ""
echo "=============================================================================="
echo "  KARISHMA FOOTWEAR ERP IS ONLINE & ACCESSIBLE ACROSS YOUR LOCAL NETWORK"
echo "  Frontend URL: http://192.168.29.171:5173"
echo "  Backend Desk: http://192.168.29.171:8000/app"
echo "=============================================================================="
