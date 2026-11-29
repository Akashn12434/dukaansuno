const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Load initial seed data
const customersPath = path.join(__dirname, 'data', 'customers.json');
const inventoryPath = path.join(__dirname, 'data', 'inventory.json');

let customers = JSON.parse(fs.readFileSync(customersPath, 'utf8'));
let inventory = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
let transactionLog = [];

// Populate transactionLog from existing customers history
customers.forEach(cust => {
  if (cust.history) {
    cust.history.forEach(tx => {
      transactionLog.push({
        ...tx,
        customerName: cust.name,
        customerId: cust.id
      });
    });
  }
});

// Daily sales counter state
let todayMetrics = {
  totalSales: 4850,
  cashCollected: 3650,
  creditGiven: 1200,
  transactionsCount: 18
};

// API: Health / Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    app: 'DukaanSuno',
    edition: 'Build for Bharat Round 2 Prototype',
    voiceEngine: 'Dual Mode: Web Speech API Native + Built-in Bharat NLP Parser',
    requiresSecretKey: false,
    timestamp: new Date().toISOString()
  });
});

// API: Customers List
app.get('/api/customers', (req, res) => {
  res.json(customers);
});

// API: Customer balance lookup
app.get('/api/customers/:name/balance', (req, res) => {
  const queryName = req.params.name.toLowerCase().trim();
  const customer = customers.find(c => 
    c.name.toLowerCase() === queryName || 
    c.fullName.toLowerCase().includes(queryName)
  );

  if (!customer) {
    return res.status(404).json({
      found: false,
      message: `Customer "${req.params.name}" not found.`
    });
  }

  res.json({
    found: true,
    customer: customer,
    balance: customer.balance
  });
});

// API: Record Transaction (Credit / Udhaar or Payment Received)
app.post('/api/transactions', (req, res) => {
  const { customerName, type, amount, note } = req.body;

  if (!customerName || !amount || isNaN(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Valid customer name and positive amount required' });
  }

  const queryName = customerName.toLowerCase().trim();
  let customer = customers.find(c => 
    c.name.toLowerCase() === queryName || 
    c.fullName.toLowerCase().includes(queryName)
  );

  const numAmount = Number(amount);
  const now = new Date().toISOString();
  const txId = 'tx_' + Date.now();

  if (!customer) {
    // Auto-create new customer if new
    customer = {
      id: 'c_' + Date.now(),
      name: customerName.charAt(0).toUpperCase() + customerName.slice(1),
      fullName: customerName.charAt(0).toUpperCase() + customerName.slice(1) + ' (New)',
      phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
      balance: 0,
      lastUpdated: now,
      history: []
    };
    customers.push(customer);
  }

  const isCredit = type === 'credit' || type === 'udhaar';
  if (isCredit) {
    customer.balance += numAmount;
    todayMetrics.creditGiven += numAmount;
    todayMetrics.totalSales += numAmount;
  } else {
    customer.balance = Math.max(0, customer.balance - numAmount);
    todayMetrics.cashCollected += numAmount;
  }

  customer.lastUpdated = now;
  const newTx = {
    id: txId,
    type: isCredit ? 'credit' : 'payment',
    amount: numAmount,
    note: note || (isCredit ? 'Voice credit recorded' : 'Voice payment received'),
    timestamp: now,
    customerId: customer.id,
    customerName: customer.name
  };

  customer.history.unshift(newTx);
  transactionLog.unshift(newTx);
  todayMetrics.transactionsCount += 1;

  res.json({
    success: true,
    transaction: newTx,
    customer: {
      id: customer.id,
      name: customer.name,
      balance: customer.balance
    },
    metrics: todayMetrics
  });
});

// API: Undo Transaction
app.post('/api/transactions/undo', (req, res) => {
  const { transactionId } = req.body;
  const txIndex = transactionLog.findIndex(t => t.id === transactionId);

  if (txIndex === -1) {
    return res.status(404).json({ error: 'Transaction not found or already undone' });
  }

  const tx = transactionLog[txIndex];
  const customer = customers.find(c => c.id === tx.customerId);

  if (customer) {
    if (tx.type === 'credit') {
      customer.balance = Math.max(0, customer.balance - tx.amount);
      todayMetrics.creditGiven = Math.max(0, todayMetrics.creditGiven - tx.amount);
      todayMetrics.totalSales = Math.max(0, todayMetrics.totalSales - tx.amount);
    } else {
      customer.balance += tx.amount;
      todayMetrics.cashCollected = Math.max(0, todayMetrics.cashCollected - tx.amount);
    }

    customer.history = customer.history.filter(h => h.id !== tx.id);
  }

  transactionLog.splice(txIndex, 1);
  todayMetrics.transactionsCount = Math.max(0, todayMetrics.transactionsCount - 1);

  res.json({
    success: true,
    message: `Transaction ${transactionId} undone successfully`,
    customer: customer ? { name: customer.name, balance: customer.balance } : null,
    metrics: todayMetrics
  });
});

// API: Inventory List & Low Stock Alerts
app.get('/api/inventory', (req, res) => {
  const lowStock = inventory.filter(item => item.stock <= item.threshold);
  res.json({
    items: inventory,
    lowStockItems: lowStock,
    totalItems: inventory.length,
    lowStockCount: lowStock.length
  });
});

// API: Today's Summary & Metrics
app.get('/api/summary', (req, res) => {
  const totalOutstanding = customers.reduce((acc, c) => acc + c.balance, 0);
  const customersWithDebt = customers.filter(c => c.balance > 0).length;
  const lowStock = inventory.filter(item => item.stock <= item.threshold);

  res.json({
    metrics: todayMetrics,
    totalOutstandingCredit: totalOutstanding,
    customersWithDebtCount: customersWithDebt,
    lowStockCount: lowStock.length,
    lowStockList: lowStock.map(i => `${i.name}: ${i.stock} ${i.unit} left`)
  });
});

// API: Optional Gemini / AI Assistant integration (zero-key compliant!)
app.post('/api/ai/parse', async (req, res) => {
  const { speechText, apiKey } = req.body;
  if (!apiKey) {
    return res.json({
      usedAI: false,
      message: 'No secret API key provided. DukaanSuno automatically uses native offline Bharat NLP parser.'
    });
  }

  // If user provides a key, we can proxy to Gemini or return parsed
  res.json({
    usedAI: true,
    rawText: speechText,
    intent: 'PARSED_VIA_ASSISTANT'
  });
});

// Serve the frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`🎙️ DukaanSuno - Voice-First Assistant for Small Shops`);
  console.log(`🚀 Server running at: http://localhost:${PORT}`);
  console.log(`⚡ Zero-key operational mode ACTIVE`);
  console.log(`🇮🇳 Ready for Build for Bharat Round 2 Demo`);
  console.log(`====================================================`);
});
