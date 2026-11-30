"""
DukaanSuno (दुकान सुनो) - Python FastAPI Backend
A Voice-First AI Business Assistant for India's Small Shops (Kiranas)
Built for Scaler x WhisperFlow: Build for Bharat (Round 2 Prototype)

Zero secret keys required out of the box. Runs with Docker or `python main.py`.
"""

import os
import json
import time
import random
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from pathlib import Path

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(
    title="DukaanSuno API",
    description="Voice-First Business Assistant for Kirana stores in India",
    version="1.0.0"
)

# Enable CORS for local testing & web views
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------------------------------------
# Data Store Initialization
# -------------------------------------------------------------
CUSTOMERS_FILE = BASE_DIR / "data" / "customers.json"
INVENTORY_FILE = BASE_DIR / "data" / "inventory.json"

def load_json(filepath: Path, default_factory):
    if filepath.exists():
        try:
            with open(filepath, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            print(f"Error loading {filepath}: {e}")
    return default_factory()

customers: List[Dict[str, Any]] = load_json(CUSTOMERS_FILE, list)
inventory: List[Dict[str, Any]] = load_json(INVENTORY_FILE, list)

# In-memory transaction log
transaction_log: List[Dict[str, Any]] = []

for cust in customers:
    for tx in cust.get("history", []):
        tx_copy = dict(tx)
        tx_copy["customerName"] = cust.get("name")
        tx_copy["customerId"] = cust.get("id")
        transaction_log.append(tx_copy)

# Daily sales KPI metrics
today_metrics = {
    "totalSales": 4850,
    "cashCollected": 3650,
    "creditGiven": 1200,
    "transactionsCount": 18
}

# -------------------------------------------------------------
# Request Schemas
# -------------------------------------------------------------
class TransactionCreateRequest(BaseModel):
    customerName: str
    type: str  # 'credit' | 'udhaar' | 'payment' | 'jama'
    amount: float
    note: Optional[str] = None

class UndoRequest(BaseModel):
    transactionId: str

class AIParseRequest(BaseModel):
    speechText: Optional[str] = None
    apiKey: Optional[str] = None

# -------------------------------------------------------------
# API Endpoints
# -------------------------------------------------------------

@app.get("/api/status")
def get_status():
    """Health check endpoint showing zero-key and dual-engine status."""
    return {
        "status": "online",
        "app": "DukaanSuno",
        "backend": "Python FastAPI 🚀",
        "edition": "Build for Bharat Round 2 Prototype",
        "voiceEngine": "Dual Mode: Web Speech API Native + Handcrafted Bharat NLP Parser",
        "requiresSecretKey": False,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

@app.get("/api/customers")
def get_customers():
    """List all customers in the Kirana ledger."""
    return customers

@app.get("/api/customers/{name}/balance")
def get_customer_balance(name: str):
    """Retrieve outstanding credit balance for a customer."""
    query_name = name.lower().strip()
    match = None
    for c in customers:
        if c.get("name", "").lower() == query_name or query_name in c.get("fullName", "").lower():
            match = c
            break

    if not match:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"found": False, "message": f'Customer "{name}" not found.'}
        )

    return {
        "found": True,
        "customer": match,
        "balance": match.get("balance", 0)
    }

@app.post("/api/transactions")
def record_transaction(req: TransactionCreateRequest):
    """Record credit (udhaar) or payment received for a customer."""
    if not req.customerName or req.amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Valid customer name and positive amount required"
        )

    query_name = req.customerName.lower().strip()
    customer = None
    for c in customers:
        if c.get("name", "").lower() == query_name or query_name in c.get("fullName", "").lower():
            customer = c
            break

    now_iso = datetime.now(timezone.utc).isoformat()
    tx_id = f"tx_{int(time.time() * 1000)}"

    # Auto-register new customer if first time
    if not customer:
        customer = {
            "id": f"c_{int(time.time() * 1000)}",
            "name": req.customerName.strip().capitalize(),
            "fullName": f"{req.customerName.strip().capitalize()} (New)",
            "phone": f"+91 98{random.randint(10000000, 99999999)}",
            "balance": 0,
            "lastUpdated": now_iso,
            "history": []
        }
        customers.append(customer)

    is_credit = req.type.lower() in ["credit", "udhaar"]
    num_amount = round(float(req.amount), 2)

    if is_credit:
        customer["balance"] += num_amount
        today_metrics["creditGiven"] += num_amount
        today_metrics["totalSales"] += num_amount
    else:
        customer["balance"] = max(0.0, customer["balance"] - num_amount)
        today_metrics["cashCollected"] += num_amount

    customer["lastUpdated"] = now_iso

    new_tx = {
        "id": tx_id,
        "type": "credit" if is_credit else "payment",
        "amount": num_amount,
        "note": req.note or ("Voice credit recorded" if is_credit else "Voice payment received"),
        "timestamp": now_iso,
        "customerId": customer["id"],
        "customerName": customer["name"]
    }

    if "history" not in customer:
        customer["history"] = []
    customer["history"].insert(0, new_tx)
    transaction_log.insert(0, new_tx)
    today_metrics["transactionsCount"] += 1

    return {
        "success": True,
        "transaction": new_tx,
        "customer": {
            "id": customer["id"],
            "name": customer["name"],
            "balance": customer["balance"]
        },
        "metrics": today_metrics
    }

@app.post("/api/transactions/undo")
def undo_transaction(req: UndoRequest):
    """Undo the last transaction within the safety window (1-Tap Undo)."""
    tx_index = -1
    for idx, t in enumerate(transaction_log):
        if t.get("id") == req.transactionId:
            tx_index = idx
            break

    if tx_index == -1:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found or already undone"
        )

    tx = transaction_log.pop(tx_index)
    customer = next((c for c in customers if c.get("id") == tx.get("customerId")), None)

    if customer:
        amount = tx.get("amount", 0)
        if tx.get("type") == "credit":
            customer["balance"] = max(0.0, customer["balance"] - amount)
            today_metrics["creditGiven"] = max(0.0, today_metrics["creditGiven"] - amount)
            today_metrics["totalSales"] = max(0.0, today_metrics["totalSales"] - amount)
        else:
            customer["balance"] += amount
            today_metrics["cashCollected"] = max(0.0, today_metrics["cashCollected"] - amount)

        customer["history"] = [h for h in customer.get("history", []) if h.get("id") != tx.get("id")]

    today_metrics["transactionsCount"] = max(0, today_metrics["transactionsCount"] - 1)

    return {
        "success": True,
        "message": f"Transaction {req.transactionId} undone successfully",
        "customer": {"name": customer.get("name"), "balance": customer.get("balance")} if customer else None,
        "metrics": today_metrics
    }

@app.get("/api/inventory")
def get_inventory():
    """Retrieve inventory items and low-stock reorder warnings."""
    low_stock = [item for item in inventory if item.get("stock", 0) <= item.get("threshold", 0)]
    return {
        "items": inventory,
        "lowStockItems": low_stock,
        "totalItems": len(inventory),
        "lowStockCount": len(low_stock)
    }

@app.get("/api/summary")
def get_summary():
    """Daily summary metrics and outstanding credit calculation."""
    total_outstanding = sum(c.get("balance", 0) for c in customers)
    customers_with_debt = len([c for c in customers if c.get("balance", 0) > 0])
    low_stock = [item for item in inventory if item.get("stock", 0) <= item.get("threshold", 0)]

    return {
        "metrics": today_metrics,
        "totalOutstandingCredit": total_outstanding,
        "customersWithDebtCount": customers_with_debt,
        "lowStockCount": len(low_stock),
        "lowStockList": [f"{i.get('name')}: {i.get('stock')} {i.get('unit')} left" for i in low_stock]
    }

@app.post("/api/ai/parse")
def ai_parse(req: AIParseRequest):
    """Optional external AI endpoint (zero-key compliant fallback)."""
    return {
        "usedAI": bool(req.apiKey),
        "message": "DukaanSuno uses native browser Web Speech STT + offline Bharat NLP parser with zero secret keys."
    }

# -------------------------------------------------------------
# Static Files & Frontend Serving
# -------------------------------------------------------------
# Mount root static files (index.html, style.css, app.js, speech.js, soundbox.js, nlp.js, etc.)
app.mount("/", StaticFiles(directory=str(BASE_DIR), html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 3000))
    print("====================================================")
    print("🎙️ DukaanSuno - Voice-First Assistant (Python FastAPI)")
    print(f"🚀 Server running at: http://localhost:{port}")
    print("⚡ Zero-key operational mode ACTIVE")
    print("🇮🇳 Ready for Build for Bharat Round 2 Demo")
    print("====================================================")
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
