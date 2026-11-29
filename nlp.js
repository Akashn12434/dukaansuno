/**
 * DukaanSuno - Bharat Kirana Natural Language Understanding (NLU) Engine
 * 100% Offline, Zero Secret Key Required
 * Specially tuned for Indian Hinglish, Hindi, accents, and counter shopkeeper slang
 */

class BharatNLUEngine {
  constructor() {
    this.knownCustomers = ['Ramesh', 'Suresh', 'Priya', 'Sunita', 'Vikram', 'Anita', 'Rahul', 'Mukesh', 'Rajesh'];
    this.hindiNumberWords = {
      'das': 10, 'gyarah': 11, 'barah': 12, 'terah': 13, 'chaudah': 14, 'pandrah': 15,
      'solah': 16, 'satrah': 17, 'atharah': 18, 'unnis': 19, 'bees': 20,
      'tees': 30, 'chalis': 40, 'pachas': 50, 'saath': 60, 'sattar': 70,
      'assi': 80, 'nabbe': 90, 'sau': 100, 'hazaar': 1000, 'hazar': 1000,
      'ek': 1, 'do': 2, 'teen': 3, 'tin': 3, 'chaar': 4, 'char': 4,
      'paanch': 5, 'panch': 5, 'chhe': 6, 'saat': 7, 'aath': 8, 'nau': 9
    };
  }

  updateCustomerList(customers) {
    if (Array.isArray(customers)) {
      this.knownCustomers = Array.from(new Set([
        ...this.knownCustomers,
        ...customers.map(c => c.name)
      ]));
    }
  }

  /**
   * Main parsing entrypoint
   */
  parse(rawSpeech, currentLanguage = 'hi-IN') {
    if (!rawSpeech || rawSpeech.trim().length < 3) {
      return {
        intent: 'UNCLEAR',
        confidence: 0,
        rawSpeech: rawSpeech || '',
        message: 'Awaaz saaf nahi aayi / Speech unclear'
      };
    }

    const text = rawSpeech.toLowerCase().trim();

    // 1. Check for Daily Sales Summary
    if (
      text.includes('sales') || 
      text.includes('aaj ki total') || 
      text.includes('aaj ka hisab') || 
      text.includes('today sales') || 
      text.includes('today\'s sales') ||
      text.includes('kitni hui') ||
      text.includes('mottham ammakalu') || // Telugu
      text.includes('indraya virpanai')   // Tamil
    ) {
      return {
        intent: 'DAILY_SUMMARY',
        rawSpeech,
        confidence: 0.95
      };
    }

    // 2. Check for Inventory / Stock Inquiries
    if (
      text.includes('stock') || 
      text.includes('mal kam') || 
      text.includes('samagri') || 
      text.includes('chawal') || 
      text.includes('atta') || 
      text.includes('daal') || 
      text.includes('oil') || 
      text.includes('sugar') ||
      text.includes('sarukku') || // Tamil
      text.includes('saraku')     // Telugu
    ) {
      // Determine if asking for a specific item or low stock general
      let matchedItem = null;
      if (text.includes('chawal') || text.includes('rice')) matchedItem = 'Chawal';
      else if (text.includes('atta') || text.includes('wheat') || text.includes('flour')) matchedItem = 'Atta';
      else if (text.includes('dal') || text.includes('daal')) matchedItem = 'Toor Dal';
      else if (text.includes('oil') || text.includes('tel')) matchedItem = 'Mustard Oil';
      else if (text.includes('sugar') || text.includes('cheeni')) matchedItem = 'Sugar';
      else if (text.includes('maggi') || text.includes('noodles')) matchedItem = 'Maggi';

      return {
        intent: 'CHECK_INVENTORY',
        item: matchedItem,
        isLowStockCheck: text.includes('kam') || text.includes('low') || text.includes('reorder') || text.includes('khatam'),
        rawSpeech,
        confidence: 0.92
      };
    }

    // 3. Extract Customer Name
    const customer = this.extractCustomerName(text);

    // 4. Extract Amount
    const amount = this.extractAmount(text);

    // 5. Check Balance Inquiry
    const isBalanceQuery = 
      text.includes('kitna') || 
      text.includes('baaki') || 
      text.includes('balance') || 
      text.includes('hisab') || 
      text.includes('batao') || 
      text.includes('how much') || 
      text.includes('owe') ||
      text.includes('entha undi') || // Telugu
      text.includes('evvalavu');      // Tamil

    if (customer && (isBalanceQuery || amount === null)) {
      return {
        intent: 'CHECK_BALANCE',
        customerName: customer,
        rawSpeech,
        confidence: 0.90
      };
    }

    // 6. Check Payment Received (Jama / Received / Diye)
    const isPayment = 
      text.includes('diye') || 
      text.includes('jama') || 
      text.includes('mila') || 
      text.includes('payment') || 
      text.includes('paid') || 
      text.includes('received') || 
      text.includes('wapas') ||
      text.includes('ichadu'); // Telugu

    // 7. Check Credit / Udhaar
    const isCredit = 
      text.includes('udhaar') || 
      text.includes('credit') || 
      text.includes('add') || 
      text.includes('likh') || 
      text.includes('khate') || 
      text.includes('account') ||
      text.includes('appu'); // Telugu

    if (amount !== null) {
      if (isPayment) {
        return {
          intent: 'RECORD_PAYMENT',
          customerName: customer || 'Customer',
          amount: amount,
          rawSpeech,
          confidence: 0.94
        };
      }

      if (isCredit || customer) {
        return {
          intent: 'RECORD_CREDIT',
          customerName: customer || 'Customer',
          amount: amount,
          rawSpeech,
          confidence: 0.95
        };
      }
    }

    // Fallback if unclear
    return {
      intent: 'UNCLEAR',
      rawSpeech,
      confidence: 0.3,
      message: 'Kripya spasht bole (e.g. "Ramesh ke account mein 280 udhaar add kar do")'
    };
  }

  /**
   * Extract customer name based on patterns and known customer dictionaries
   */
  extractCustomerName(text) {
    // Check direct known names first
    for (const name of this.knownCustomers) {
      const regex = new RegExp(`\\b${name.toLowerCase()}\\b`, 'i');
      if (regex.test(text)) {
        return name;
      }
    }

    // Pattern matches: "X ke account", "X ko", "X ne", "to X", "from X", "X par"
    const patterns = [
      /([a-zA-Z\u0900-\u097F]+)\s+(?:ke\s+account|ke\s+khate|par|ko|ne)\b/i,
      /(?:credit\s+to|add\s+to|from)\s+([a-zA-Z\u0900-\u097F]+)\b/i,
      /(?:account\s+mein)\s+([a-zA-Z\u0900-\u097F]+)/i
    ];

    for (const pat of patterns) {
      const match = text.match(pat);
      if (match && match[1]) {
        const word = match[1].trim();
        // Ignore noise words
        const ignoreWords = ['aaj', 'kal', 'total', 'mera', 'apna', 'store', 'dukaan', 'kitna', 'kuch'];
        if (!ignoreWords.includes(word.toLowerCase()) && word.length >= 3) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        }
      }
    }

    return null;
  }

  /**
   * Extract numerical transaction amounts from digits or Indian spoken numbers
   */
  extractAmount(text) {
    // 1. Direct digits (e.g. 280, 280.00, ₹280, rs 280)
    const digitMatch = text.match(/(?:rs\.?|₹|inr|rupaye|rupees)?\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
    if (digitMatch && digitMatch[1]) {
      const num = parseFloat(digitMatch[1]);
      if (!isNaN(num) && num > 0) return num;
    }

    // 2. Hindi phrase numbers: "do sau assi" -> 280
    // "ek sau" -> 100, "paanch sau" -> 500, "hazaar" -> 1000
    let total = 0;
    const words = text.split(/\s+/);

    for (let i = 0; i < words.length; i++) {
      const w = words[i].toLowerCase();
      if (w === 'sau') {
        const prev = i > 0 ? this.hindiNumberWords[words[i - 1]] : 1;
        total = (prev || 1) * 100;
      } else if (w === 'hazaar' || w === 'hazar') {
        const prev = i > 0 ? this.hindiNumberWords[words[i - 1]] : 1;
        total = (prev || 1) * 1000;
      }
    }

    // Check remainder
    for (const w of words) {
      if (['sau', 'hazaar', 'hazar'].includes(w)) continue;
      if (this.hindiNumberWords[w] && this.hindiNumberWords[w] < 100) {
        total += this.hindiNumberWords[w];
      }
    }

    return total > 0 ? total : null;
  }
}

// Global instance
window.bharatNLU = new BharatNLUEngine();
