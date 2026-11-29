# 🎙️ DukaanSuno (दुकान सुनो)
### A Voice-First AI Business Assistant for India's Small Shops
**Built for Scaler x WhisperFlow: Build for Bharat (Round 2 Prototype)**

[![Zero Secret Keys](https://img.shields.io/badge/Secret_Keys-Zero_Required-brightgreen.svg)](#zero-secret-key-guarantee)
[![Docker Ready](https://img.shields.io/badge/Docker-docker--compose_up-blue.svg)](#1-command-docker-startup)
[![Language](https://img.shields.io/badge/Languages-Hindi_%7C_Hinglish_%7C_Telugu_%7C_Tamil_%7C_Kannada_%7C_English-orange.svg)](#voice-commands)

---

## 📌 Problem & Inspiration
India has over **15 Million Kirana stores and local retailers**. During morning and evening rush hours, shopkeepers are constantly weighing pulses, packing groceries, and collecting money with both hands occupied. 

Stopping to type in complicated accounting apps causes queue delays, so shopkeepers jot credit (*udhaar*) into paper registers or memory. This leads to forgotten entries, calculation disputes, and cash leaks.

**DukaanSuno** transforms the shop counter into a hands-free voice experience. The shopkeeper simply speaks naturally in their regional language, and the assistant updates balances, tracks inventory, and announces transactions via an iconic Indian Soundbox audio chime.

---

## ⚡ 1-Command Docker Startup
Start the entire application with one command:

```bash
docker-compose up
```

Open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🔑 Zero Secret Key Guarantee
> [!IMPORTANT]
> **No API keys (OpenAI, Google Cloud, or third-party paid services) are required!**
> 
> DukaanSuno uses native browser **Web Speech Recognition**, our handcrafted offline **Bharat NLU Engine**, and **Web Audio API Soundbox Synthesizers**. The app runs 100% out-of-the-box with **zero configuration and zero cloud billing**.

---

## 🚀 Local Run (Without Docker)

If you prefer running with Node.js directly:

```bash
cd dukaansuno
npm install
npm start
```
App will be live at `http://localhost:3000`.

---

## 🗣️ Voice Commands Supported

| Action | What to Speak (Hindi / Hinglish / English) | What DukaanSuno Does |
| :--- | :--- | :--- |
| **Record Credit (Udhaar)** | *"Ramesh ke account mein 280 rupaye udhaar add kar do"* | Identifies customer & amount, updates ledger, plays Soundbox chime, speaks voice confirmation, and triggers 1-tap Undo. |
| **Check Balance** | *"Ramesh par kitna udhaar baaki hai?"* | Retrieves balance, answers through voice (*"Ramesh par kul ₹700 udhaar baaki hai"*), and highlights customer card. |
| **Record Payment (Jama)** | *"Priya ne 200 rupaye jama kiye"* | Deducts payment, updates balance, and logs transaction. |
| **Check Low Stock** | *"Chawal ka stock kam ho raha hai"* | Scans inventory, answers current stock level, and displays low-stock reorder warnings. |
| **Daily Sales Summary** | *"Aaj ki total sales kitni hui?"* | Calculates today's cash collections, voice credit, and total daily turnover. |
| **Ambiguity / Noise Safety** | *(Muffled or noisy speech)* | Detects unclear intent and prompts: *"Maaf kijiye, awaaz saaf nahi aayi. Kripya dobara boliye."* |

---

## 💡 Quick Evaluator Mode (One-Click Testing)
If evaluating in a noisy room or on a browser without microphone permissions, click any of the **Quick Voice Sample Chips** directly under the microphone on the screen:
- 📝 *"Ramesh ke account mein 280 rupaye udhaar add kar do"*
- 🔍 *"Ramesh par kitna udhaar baaki hai?"*
- 📊 *"Aaj ki total sales kitni hui?"*
- 🌾 *"Chawal ka stock kam ho raha hai"*
- 💵 *"Priya ne 200 rupaye jama kiye"*

---

## 🏗️ Architecture & Technology Stack

```
dukaansuno/
├── index.html              # Modern, responsive Indian Kirana dashboard
├── style.css               # Rich aesthetic styling (saffron, royal indigo, soundbox cyan)
├── speech.js               # Web Speech API controller (hi-IN, en-IN, te-IN, ta-IN, kn-IN)
├── nlp.js                  # 100% offline Bharat NLU parser with Hindi number word translation
├── soundbox.js             # Web Audio API chime generator + SpeechSynthesis readback
├── app.js                  # Application state, 1-tap Undo logic, WhatsApp reminder integration
├── server.js               # Lightweight Node.js Express API & static server
├── data/
│   ├── customers.json      # Seed Kirana customer ledger (Ramesh, Suresh, Priya, Sunita, etc.)
│   └── inventory.json      # Kirana inventory items with threshold stock tracking
├── Dockerfile              # Production Node Alpine container
├── docker-compose.yml      # Single command deployment
├── pitch-deck/
│   ├── pitch-deck.html     # Beautiful printable presentation deck (Ctrl+P -> Save as PDF)
│   └── pitch-deck.md       # Complete pitch deck text matching hackathon criteria
└── demo/
    └── DEMO_SCRIPT.md      # Minute-by-minute 3-minute video recording script
```

---

## 📑 Hackathon Deliverables Included
1. **GitHub Repository Code:** 500+ lines of custom handcrafted code with zero starter templates.
2. **Docker Setup:** `docker-compose.yml` and `Dockerfile` ready for instant evaluation.
3. **Printable Pitch Deck (PDF):** Open `pitch-deck/pitch-deck.html` and click **"Print / Save as PDF"**. Covers Problem/Solution, Users & Market Size, Dependencies & Cost Fallback, and Launch Plan.
4. **Demo Video Script:** `demo/DEMO_SCRIPT.md` tailored for a concise 2:45 walkthrough on YouTube.

---

## 🇮🇳 Built with Pride for Bharat
Designed and built for small retail businesses across India.
