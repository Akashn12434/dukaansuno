/**
 * DukaanSuno - Bharat Kirana Natural Language Understanding (NLU) Engine
 * 100% Offline, Zero Secret Key Required
 * Specially tuned for Indian Hinglish, Hindi (Latin & Devanagari), accents, and counter shopkeeper slang
 */

class BharatNLUEngine {
  constructor() {
    this.knownCustomers = ['Ramesh', 'Suresh', 'Priya', 'Sunita', 'Vikram', 'Anita', 'Rahul', 'Mukesh', 'Rajesh'];

    // Multi-script customer aliases (Latin + Devanagari)
    this.customerAliases = {
      'ramesh': 'Ramesh', 'रमेश': 'Ramesh',
      'suresh': 'Suresh', 'सुरेश': 'Suresh',
      'priya': 'Priya', 'प्रिया': 'Priya',
      'sunita': 'Sunita', 'सुनीता': 'Sunita',
      'vikram': 'Vikram', 'विक्रम': 'Vikram',
      'anita': 'Anita', 'अनीता': 'Anita',
      'rahul': 'Rahul', 'राहुल': 'Rahul',
      'mukesh': 'Mukesh', 'मुकेश': 'Mukesh',
      'rajesh': 'Rajesh', 'राजेश': 'Rajesh'
    };

    // Hindi & Devanagari spoken number words
    this.hindiNumberWords = {
      'ek': 1, 'एक': 1,
      'do': 2, 'दो': 2,
      'teen': 3, 'tin': 3, 'तीन': 3,
      'chaar': 4, 'char': 4, 'चार': 4,
      'paanch': 5, 'panch': 5, 'पांच': 5, 'पाँच': 5,
      'chhe': 6, 'छह': 6, 'छः': 6,
      'saat': 7, 'सात': 7,
      'aath': 8, 'आठ': 8,
      'nau': 9, 'नौ': 9,
      'das': 10, 'दस': 10,
      'gyarah': 11, 'ग्यारह': 11,
      'barah': 12, 'बारह': 12,
      'terah': 13, 'तेरह': 13,
      'chaudah': 14, 'चौदह': 14,
      'pandrah': 15, 'पंद्रह': 15,
      'solah': 16, 'सोलह': 16,
      'satrah': 17, 'सत्रह': 17,
      'atharah': 18, 'अठारह': 18,
      'unnis': 19, 'उन्नीस': 19,
      'bees': 20, 'बीस': 20,
      'tees': 30, 'तीस': 30,
      'chalis': 40, 'चालीस': 40,
      'pachas': 50, 'पचास': 50,
      'saath': 60, 'साठ': 60,
      'sattar': 70, 'सत्तर': 70,
      'assi': 80, 'अस्सी': 80,
      'nabbe': 90, 'नब्बे': 90,
      'sau': 100, 'सौ': 100,
      'hazaar': 1000, 'hazar': 1000, 'हज़ार': 1000, 'हजार': 1000
    };

    // English spoken number words (Top Priority)
    this.englishNumberWords = {
      'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
      'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
      'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
      'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
      'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
      'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
      'hundred': 100, 'thousand': 1000, 'lakh': 100000
    };
  }

  updateCustomerList(customers) {
    if (Array.isArray(customers)) {
      customers.forEach(c => {
        if (c && c.name) {
          const name = c.name.trim();
          this.customerAliases[name.toLowerCase()] = name;
          if (!this.knownCustomers.includes(name)) {
            this.knownCustomers.push(name);
          }
        }
      });
    }
  }

  /**
   * Main parsing entrypoint
   */
  parse(rawSpeech, currentLanguage = 'hi-IN') {
    if (!rawSpeech || rawSpeech.trim().length < 2) {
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
      text.includes('सेल') || 
      text.includes('सेल्स') || 
      text.includes('बिक्री') || 
      text.includes('aaj ki total') || 
      text.includes('aaj ka hisab') || 
      text.includes('आज की') || 
      text.includes('आज का') || 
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
      text.includes('स्टॉक') || 
      text.includes('mal kam') || 
      text.includes('माल') || 
      text.includes('samagri') || 
      text.includes('सामग्री') || 
      text.includes('chawal') || text.includes('चावल') || text.includes('rice') ||
      text.includes('atta') || text.includes('आटा') || text.includes('flour') ||
      text.includes('daal') || text.includes('dal') || text.includes('दाल') ||
      text.includes('oil') || text.includes('tel') || text.includes('तेल') ||
      text.includes('sugar') || text.includes('cheeni') || text.includes('चीनी') || text.includes('शक्कर') ||
      text.includes('maggi') || text.includes('मैगी') ||
      text.includes('sarukku') || // Tamil
      text.includes('saraku')     // Telugu
    ) {
      let matchedItem = null;
      if (text.includes('chawal') || text.includes('चावल') || text.includes('rice')) matchedItem = 'Chawal';
      else if (text.includes('atta') || text.includes('आटा') || text.includes('wheat') || text.includes('flour')) matchedItem = 'Atta';
      else if (text.includes('dal') || text.includes('daal') || text.includes('दाल')) matchedItem = 'Toor Dal';
      else if (text.includes('oil') || text.includes('tel') || text.includes('तेल')) matchedItem = 'Mustard Oil';
      else if (text.includes('sugar') || text.includes('cheeni') || text.includes('चीनी') || text.includes('शक्कर')) matchedItem = 'Sugar';
      else if (text.includes('maggi') || text.includes('मैगी') || text.includes('noodles')) matchedItem = 'Maggi';

      return {
        intent: 'CHECK_INVENTORY',
        item: matchedItem,
        isLowStockCheck: text.includes('kam') || text.includes('कम') || text.includes('low') || text.includes('reorder') || text.includes('khatam') || text.includes('खत्म'),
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
      text.includes('bataiye') || 
      text.includes('how much') || 
      text.includes('owe') ||
      text.includes('बैलेंस') ||
      text.includes('बाकी') ||
      text.includes('कितना') ||
      text.includes('हिसाब') ||
      text.includes('बताओ') ||
      text.includes('बताइए') ||
      text.includes('entha undi') || // Telugu
      text.includes('evvalavu');      // Tamil

    if (customer && (isBalanceQuery || amount === null)) {
      return {
        intent: 'CHECK_BALANCE',
        customerName: customer,
        rawSpeech,
        confidence: 0.92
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
      text.includes('दिए') ||
      text.includes('दिये') ||
      text.includes('जमा') ||
      text.includes('पेमेंट') ||
      text.includes('कैश') ||
      text.includes('मिला') ||
      text.includes('वापस') ||
      text.includes('ichadu'); // Telugu

    // 7. Check Credit / Udhaar
    const isCredit = 
      text.includes('udhaar') || 
      text.includes('credit') || 
      text.includes('add') || 
      text.includes('likh') || 
      text.includes('khate') || 
      text.includes('account') ||
      text.includes('उधार') ||
      text.includes('उधारी') ||
      text.includes('ऐड') ||
      text.includes('लिख') ||
      text.includes('खाते') ||
      text.includes('अकाउंट') ||
      text.includes('खाता') ||
      text.includes('जोड़') ||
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

    // 8. Check for Greetings
    if (
      /\b(hello|hi|hey|namaste|namaskar|नमस्ते|नमस्कार|vanakkam|namaskara)\b/i.test(text) &&
      text.split(/\s+/).length <= 5
    ) {
      return {
        intent: 'GREETING',
        rawSpeech,
        confidence: 0.9
      };
    }

    // 9. Check for Identity Questions ("what is your name", "who are you", "kaun ho")
    if (
      text.includes('your name') || text.includes('who are you') ||
      text.includes('naam kya') || text.includes('kaun ho') || text.includes('kaun hai') ||
      text.includes('नाम क्या') || text.includes('कौन हो') || text.includes('कौन है') ||
      text.includes('tum kaun') || text.includes('aap kaun') || text.includes('tu kaun') ||
      text.includes('tumhara naam') || text.includes('apka naam') || text.includes('aapka naam') ||
      text.includes('आपका नाम') || text.includes('तुम्हारा नाम') ||
      text.includes('what are you') || text.includes('introduce yourself')
    ) {
      return {
        intent: 'IDENTITY',
        rawSpeech,
        confidence: 0.92
      };
    }

    // 10. Check for Help / Capability Questions
    if (
      text.includes('help') || text.includes('madad') || text.includes('मदद') ||
      text.includes('kya kar sakte') || text.includes('क्या कर सकते') ||
      text.includes('what can you do') || text.includes('how to use') ||
      text.includes('kaise use') || text.includes('कैसे यूज़') ||
      text.includes('features') || text.includes('commands') ||
      text.includes('kya kya') || text.includes('क्या क्या') ||
      text.includes('batao kya') || text.includes('sikhao') || text.includes('सिखाओ')
    ) {
      return {
        intent: 'HELP',
        rawSpeech,
        confidence: 0.9
      };
    }

    // 11. General chitchat / out-of-scope (detected speech but not a shop command)
    const hasRealWords = text.split(/\s+/).filter(w => w.length > 2).length >= 2;
    if (hasRealWords) {
      return {
        intent: 'OUT_OF_SCOPE',
        rawSpeech,
        confidence: 0.6,
        message: 'Understood speech but not a shop command'
      };
    }

    // Fallback: truly unclear / noise / too short
    return {
      intent: 'UNCLEAR',
      rawSpeech,
      confidence: 0.3,
      message: 'Awaaz bahut chhoti ya unclear thi'
    };
  }

  /**
   * Extract customer name based on aliases, patterns and dictionaries
   */
  extractCustomerName(text) {
    // 1. Direct match with aliases (Latin + Devanagari)
    for (const [alias, realName] of Object.entries(this.customerAliases)) {
      // Check word boundary or substring for non-latin scripts
      const pattern = alias.match(/^[a-z0-9]+$/i)
        ? new RegExp(`\\b${alias}\\b`, 'i')
        : new RegExp(`${alias}`, 'i');
      if (pattern.test(text)) {
        return realName;
      }
    }

    // 2. Pattern matches: English top priority + Indian patterns
    const patterns = [
      /(?:balance\s+of|account\s+of|hisab\s+of|about)\s+([a-zA-Z\u0900-\u097F]+)/i,
      /([a-zA-Z\u0900-\u097F]+)(?:'s|\s+s)?\s+(?:account|khata|balance|dues|credit)/i,
      /(?:how\s+much\s+(?:does|is)\s+)?([a-zA-Z\u0900-\u097F]+)\s+(?:owe|owes)/i,
      /([a-zA-Z\u0900-\u097F]+)\s+(?:paid|gives|gave|deposited|jama|cleared)/i,
      /(?:credit\s+to|add\s+to|to|for|from)\s+([a-zA-Z\u0900-\u097F]+)\b/i,
      /([a-zA-Z\u0900-\u097F]+)\s+(?:ke\s+account|ke\s+khate|के\s+अकाउंट|के\s+खाते|par|पर|ko|को|ne|ने|ka|का|ki|की)\b/i,
      /(?:account\s+mein)\s+([a-zA-Z\u0900-\u097F]+)/i
    ];

    const ignoreWords = [
      'aaj', 'kal', 'total', 'mera', 'apna', 'store', 'dukaan', 'kitna', 'kuch', 
      'the', 'is', 'what', 'balance', 'account', 'credit', 'payment', 'paid', 
      'stock', 'today', 'sales', 'rupees', 'rs', 'much', 'does', 'how', 'check',
      'rice', 'atta', 'flour', 'dal', 'oil', 'sugar', 'items'
    ];

    for (const pat of patterns) {
      const match = text.match(pat);
      if (match && match[1]) {
        const word = match[1].trim();
        if (!ignoreWords.includes(word.toLowerCase()) && word.length >= 3) {
          return word.charAt(0).toUpperCase() + word.slice(1);
        }
      }
    }

    return null;
  }

  /**
   * Extract numerical transaction amounts from digits or spoken numbers (English & Hindi)
   */
  extractAmount(text) {
    // Convert Devanagari numerals to standard digits (०-९ -> 0-9)
    const devanagariDigits = {'०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'};
    let normalized = text.replace(/[०-९]/g, d => devanagariDigits[d] || d);

    // 1. Direct digits (e.g. 280, ₹280, rs 280, 280 rupaye, 280 rupees)
    const digitMatch = normalized.match(/(?:rs\.?|₹|inr|rupaye|rupees|रुपये|रुपया)?\s*([0-9]+(?:\.[0-9]{1,2})?)/i);
    if (digitMatch && digitMatch[1]) {
      const num = parseFloat(digitMatch[1]);
      if (!isNaN(num) && num > 0) return num;
    }

    // 2. English phrase numbers: "two hundred eighty" -> 280, "five hundred" -> 500, "fifty" -> 50
    const words = normalized.replace(/[^a-zA-Z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
    let englishTotal = 0;
    let currentChunk = 0;
    let hasEnglishNumber = false;

    for (let i = 0; i < words.length; i++) {
      const w = words[i].toLowerCase();
      if (this.englishNumberWords[w] !== undefined) {
        hasEnglishNumber = true;
        const val = this.englishNumberWords[w];
        if (val === 1000 || val === 100000) {
          currentChunk = (currentChunk === 0 ? 1 : currentChunk) * val;
          englishTotal += currentChunk;
          currentChunk = 0;
        } else if (val === 100) {
          currentChunk = (currentChunk === 0 ? 1 : currentChunk) * 100;
        } else {
          currentChunk += val;
        }
      }
    }
    englishTotal += currentChunk;
    if (hasEnglishNumber && englishTotal > 0) {
      return englishTotal;
    }

    // 3. Hindi phrase numbers: "do sau assi" -> 280, "दो सौ अस्सी" -> 280
    let hindiTotal = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i].toLowerCase();
      if (w === 'sau' || w === 'सौ') {
        const prev = i > 0 ? this.hindiNumberWords[words[i - 1].toLowerCase()] : 1;
        hindiTotal = (prev || 1) * 100;
      } else if (w === 'hazaar' || w === 'hazar' || w === 'हज़ार' || w === 'हजार') {
        const prev = i > 0 ? this.hindiNumberWords[words[i - 1].toLowerCase()] : 1;
        hindiTotal = (prev || 1) * 1000;
      }
    }

    // Check remainder for Hindi
    for (const w of words) {
      const lower = w.toLowerCase();
      if (['sau', 'सौ', 'hazaar', 'hazar', 'हज़ार', 'हजार'].includes(lower)) continue;
      if (this.hindiNumberWords[lower] && this.hindiNumberWords[lower] < 100) {
        hindiTotal += this.hindiNumberWords[lower];
      }
    }

    return hindiTotal > 0 ? hindiTotal : null;
  }
}

// Global instance
if (typeof window !== 'undefined') {
  window.bharatNLU = new BharatNLUEngine();
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = BharatNLUEngine;
}
