# DukaanSuno – Pitch Deck (Scaler x WhisperFlow: Build for Bharat Round 2)

---

## Slide 1: Title & Overview
- **Product Name:** DukaanSuno (दुकान सुनो)
- **Tagline:** A Voice-First Business Assistant for India's Small Shops
- **Theme:** Livelihoods & Small Business (Everyday Access for Bharat)
- **Founder:** Akash Nagaraj
- **One-Line Mission:** Replacing the paper udhaar register and manual accounting with natural voice commands in regional Indian languages.

---

## Slide 2: Problem & Solution
### Who has the problem?
India has over 12 to 15 million Kirana stores, neighbourhood grocery shops, and small pharmacies. 
- Over 90% are run by solo or two-person teams.
- During peak morning and evening rush hours, shopkeepers are simultaneously weighing pulses, packing groceries, answering customer questions, and collecting cash.
- Writing credit (udhaar) transactions in paper diaries leads to delayed queues, forgotten entries, calculation mistakes, and misplaced records.
- Existing accounting apps require extensive typing in English keyboards, multiple screen taps, and navigational friction that shopkeepers cannot afford while hands are occupied with goods.

### The DukaanSuno Solution
DukaanSuno is an ambient, voice-first Kirana assistant:
1. **Hands-free Udhaar Logging:** Shopkeepers simply say *"Ramesh ke account mein ₹280 udhaar add kar do"*. The app identifies customer, amount, logs transaction, and updates ledger.
2. **Instant Soundbox Voice Feedback:** Dual confirmation with a melodic chime and voice readback (*"Ramesh ke account mein ₹280 add kar diya gaya hai"*), giving confidence without looking at the screen.
3. **Instant Balances & Inventory by Voice:** Shopkeepers ask *"Ramesh par kitna udhaar baaki hai?"* or *"Chawal ka stock kitna hai?"* to get immediate voice answers.
4. **Safety Against Errors:** 12-second 1-tap Undo button and noise rejection logic ensure no accidental entries are ever recorded.

---

## Slide 3: Who It Is For & Market Size
### Target Users
- **Primary Users:** Solo & duo Kirana store owners, neighbourhood grocers, pan shops, local grain stores, and corner medical stores.
- **Language Profile:** Comfortable speaking Hindi, Hinglish, Telugu, Tamil, Kannada, or regional dialects, but hesitant with English keyboard typing.
- **Geography:** Tier 2, Tier 3, rural, and semi-urban India, as well as dense urban chawls and mohallas.

### Market Opportunity
- **Total Addressable Market (TAM):** 15+ Million traditional unorganized retail shops in India driving $600B+ annual retail commerce.
- **Serviceable Addressable Market (SAM):** ~7.5 Million smartphone-owning retailers with daily credit customers.
- **Serviceable Obtainable Market (SOM - First 24 Months):** 100,000 shops across targeted FMCG distributor clusters in Uttar Pradesh, Bihar, Maharashtra, and Karnataka.
- **Customer Benefit:** Regular customers also benefit from transparent credit balances and zero disputes at month-end.

---

## Slide 4: Dependencies, Cost & Fallback Resilience
### What it depends on:
1. **Speech Recognition (STT):** **WhisperFlow Cloud Engine** for high-precision background noise rejection in busy Indian bazaar environments, coupled with native browser **Web Speech API** for zero-cost, zero-latency edge fallback.
2. **NLU Intent Engine:** Handcrafted, offline Bharat rule-based NLP parser designed specifically for Indian counter slang, number words (*"do sau assi"*, *"panch sau"*), and code-mixed speech.
3. **Audio Synthesis (TTS):** Browser SpeechSynthesis API + Web Audio API synthesizer for the Soundbox chime. 100% free and zero cloud dependencies.

### What happens if services get costly or stop working?
- **Zero API Dependency Barrier & Instant Fallback:** If WhisperFlow or cloud connectivity faces downtime, latency, or becomes costly, DukaanSuno seamlessly falls back to on-device Web Speech STT and client-side NLU. Counter sales are NEVER interrupted.
- **Zero Secret Key Guarantee:** The entire application runs 100% out-of-the-box (`docker-compose up`) without demanding API keys from evaluators.
- **Unit Economics:** Because edge processing runs locally, the inference cost per transaction for small shops is **₹0.00**.
- **Network Resilience:** The local SQLite / IndexedDB architecture caches transactions locally and syncs when connectivity returns. Small shops often face spotty 4G; DukaanSuno never blocks counter sales.

---

## Slide 5: Launch Plan & Go-To-Market (GTM)
### Phase 1: Local Distributor Trojan Horse (Months 1–3)
- Partner with local wholesale FMCG distributors (Atta, edible oil, spices distributors) who already visit 50–100 Kirana counters every week.
- Distributor incentive: Shopkeepers with better udhaar recovery place faster wholesale restocking orders.
- Pilot with 50 shops in 1 cluster; measure voice command frequency and daily time saved.

### Phase 2: Soundbox Virality (Months 4–6)
- The loud, recognizable DukaanSuno Soundbox chime acts as free viral advertising inside every shop. Customers hearing the voice confirmation ask the shopkeeper about the app.
- 1-click WhatsApp payment links with UPI QR links encourage customers to clear dues, driving viral awareness to adjacent store owners.

### Phase 3: Scale & Monetization (Months 7–10)
- Expand across Telugu, Tamil, and Kannada states.
- Monetize via distributor restock credit facilitation & supplier analytics.

---

## Slide 6: Hackathon Summary
- **Hackathon:** Scaler x WhisperFlow Build for Bharat
- **Criteria Met:**
  - Public GitHub repository with zero secret keys needed
  - 1-Command Docker setup (`docker-compose up`)
  - 500+ lines of custom handcrafted code
  - 3-Minute YouTube Demo video recorded
  - PDF Pitch Deck complete
