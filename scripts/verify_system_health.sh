#!/bin/bash
# Karishma Footwear ERP - Health Verification Runner
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$SCRIPT_DIR")"

cd "$ROOT_DIR/backend/sites" || exit 1
../env/bin/python "$ROOT_DIR/scripts/verify_system_health.py"
