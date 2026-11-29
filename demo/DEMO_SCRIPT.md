# DukaanSuno – 3-Minute YouTube Demo Video Script
**Scaler x WhisperFlow: Build for Bharat (Round 2 Submission)**
**Target Video Duration:** 2 minutes 45 seconds (Under the 3:00 limit)

---

### [0:00 – 0:30] Hook & Problem Statement
- **Camera / Screen:** Screen shows the DukaanSuno interface open on a laptop or mobile phone.
- **Voiceover (You):**
  > *"Namaste! In India, over 12 million small Kirana store owners manage their shops while their hands are constantly occupied—weighing atta, packing pulses, handing out change, and managing crowded queues.*
  > 
  > *During rush hours, typing on a phone keyboard is impossible, so they jot credit (udhaar) in paper diaries. Entries get forgotten, numbers are miscalculated, and shops lose money.*
  > 
  > *This is **DukaanSuno**—a 100% voice-first business assistant built for Bharat that lets shopkeepers run their entire store simply by speaking in their regional language."*

---

### [0:30 – 1:15] Core Flow 1: Recording Credit (Udhaar) by Voice & Soundbox Chime
- **Action on Screen:** Click the glowing orange Microphone button (or click the first quick-voice chip).
- **Spoken Voice Command:**
  > *"Ramesh ke account mein 280 rupaye udhaar add kar do."*
- **What Happens on Screen & Audio:**
  1. Live speech appears in the transcript bubble.
  2. The parser extracts: **Customer: Ramesh**, **Amount: ₹280**, **Intent: CREDIT**.
  3. The **Soundbox chime** plays (*melodic PhonePe/Paytm style chime*).
  4. The Soundbox speaks back in clear Hindi:
     > *"Ramesh ke account mein ₹280 udhaar add kar diya gaya hai. Ab kul udhaar ₹700 hai."*
  5. Ramesh's ledger balance updates from ₹420 to ₹700 in real time!
  6. The **Floating 1-Tap Undo Banner** slides in at the bottom with a 12-second countdown.
- **Voiceover (You):**
  > *"Notice that: Hands-free! The shopkeeper doesn't touch anything. The smart soundbox confirms the amount out loud so both shopkeeper and customer hear it. And if there was any mistake, this 1-tap Undo button is right here."*

---

### [1:15 – 1:45] Core Flow 2: Checking Customer Balance & WhatsApp Reminder
- **Action on Screen:** Tap mic again (or click second quick-voice chip).
- **Spoken Voice Command:**
  > *"Ramesh par kitna udhaar baaki hai?"*
- **What Happens on Screen & Audio:**
  1. DukaanSuno instantly responds through voice:
     > *"Ramesh par kul ₹700 udhaar baaki hai."*
  2. The screen automatically highlights Ramesh's card with glowing borders.
- **Action on Screen:** Tap the **"💬 Remind"** button on Ramesh's card.
- **Voiceover (You):**
  > *"With one tap, the shopkeeper can send an instant WhatsApp payment reminder in Hindi with pre-composed balance details and UPI payment instructions, speeding up cash recovery."*

---

### [1:45 – 2:15] Core Flow 3: Voice Inventory & Daily Sales Summary
- **Action on Screen:** Tap mic (or click third quick-voice chip).
- **Spoken Voice Command:**
  > *"Chawal ka stock kam ho raha hai."*
- **What Happens on Screen & Audio:**
  1. DukaanSuno responds:
     > *"Chawal ka stock 4 kg bacha hai, jo reorder limit se kam hai."*
  2. The dashboard switches to the Inventory tab, highlighting the red low-stock alert meter.
- **Action on Screen:** Tap mic (or click daily sales chip).
- **Spoken Voice Command:**
  > *"Aaj ki total sales kitni hui?"*
- **What Happens on Screen & Audio:**
  1. Soundbox responds:
     > *"Aaj ki total sales ₹5,130 hui hai. Cash mila ₹3,650, aur ₹1,480 ka udhaar diya gaya."*
  2. Daily Sales KPI updates smoothly.

---

### [2:15 – 2:45] Hackathon Compliance & Zero-Key Architecture
- **Camera / Screen:** Switch briefly to terminal or browser inspect showing Docker & Local NLP.
- **Voiceover (You):**
  > *"Three critical architectural points for the Build for Bharat challenge:*
  > 
  > *1. **Zero Secret Keys:** DukaanSuno uses native browser Web Speech API and our custom offline Bharat NLU parser. It requires zero API keys and zero paid cloud services.*
  > 
  > *2. **1-Command Docker Setup:** Anyone can run `docker-compose up` and start the complete application in under 5 seconds.*
  > 
  > *3. **Regional Inclusivity:** It supports Hindi, Hinglish, English, Telugu, Tamil, and Kannada without forcing shopkeepers to speak formal English.*"

---

### [2:45 – 3:00] Conclusion & Impact
- **Camera / Screen:** Full view of the responsive dashboard.
- **Voiceover (You):**
  > *"DukaanSuno saves small shopkeepers 30 to 60 minutes every day, prevents forgotten debts, and brings the power of voice AI to India's retail backbone. Thank you!"*
