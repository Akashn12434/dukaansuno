/**
 * DukaanSuno - Main Application Logic & UI Controller
 * Build for Bharat Round 2 Prototype
 */

document.addEventListener('DOMContentLoaded', () => {
  const AppState = {
    shopName: 'Sharma Kirana Store',
    language: 'en-IN',
    customers: [],
    inventory: [],
    recentTransactions: [],
    metrics: {
      totalSales: 4850,
      creditGiven: 1200,
      cashCollected: 3650,
      totalOutstanding: 2720
    },
    activeTab: 'khata', // 'khata' | 'inventory' | 'sales'
    lastTransaction: null,
    undoTimer: null
  };

  // DOM Elements
  const micButton = document.getElementById('micButton');
  const languageSelect = document.getElementById('languageSelect');
  const customersListEl = document.getElementById('customersList');
  const inventoryListEl = document.getElementById('inventoryList');
  const lowStockBadgeEl = document.getElementById('lowStockBadge');
  const soundboxToggleBtn = document.getElementById('soundboxToggleBtn');
  const undoBanner = document.getElementById('undoBanner');
  const undoTextEl = document.getElementById('undoText');
  const undoBtn = document.getElementById('undoBtn');
  const shopNameHeaderEl = document.getElementById('shopNameHeader');

  // KPI elements
  const kpiSalesEl = document.getElementById('kpiSales');
  const kpiCreditEl = document.getElementById('kpiCredit');
  const kpiOutstandingEl = document.getElementById('kpiOutstanding');

  // Initialize
  async function init() {
    loadPreferences();
    setupEventListeners();
    await fetchAppData();
    setupSpeechCallbacks();
    renderAll();
  }

  function loadPreferences() {
    const savedLang = localStorage.getItem('dukaansuno_lang') || 'en-IN';
    AppState.language = savedLang;
    if (languageSelect) languageSelect.value = savedLang;
    if (window.speechController) window.speechController.setLanguage(savedLang);
    if (window.soundbox) window.soundbox.selectedLanguage = savedLang;

    const savedShop = localStorage.getItem('dukaansuno_shop');
    if (savedShop) {
      AppState.shopName = savedShop;
      if (shopNameHeaderEl) shopNameHeaderEl.textContent = savedShop;
    }
  }

  async function fetchAppData() {
    try {
      const [custRes, invRes, sumRes] = await Promise.all([
        fetch('/api/customers').catch(() => null),
        fetch('/api/inventory').catch(() => null),
        fetch('/api/summary').catch(() => null)
      ]);

      if (custRes && custRes.ok) {
        AppState.customers = await custRes.json();
      } else {
        // Fallback default customers if running offline
        AppState.customers = getDefaultCustomers();
      }

      if (invRes && invRes.ok) {
        const invData = await invRes.json();
        AppState.inventory = invData.items || [];
      } else {
        AppState.inventory = getDefaultInventory();
      }

      if (sumRes && sumRes.ok) {
        const sumData = await sumRes.json();
        AppState.metrics.totalSales = sumData.metrics.totalSales;
        AppState.metrics.creditGiven = sumData.metrics.creditGiven;
        AppState.metrics.cashCollected = sumData.metrics.cashCollected;
        AppState.metrics.totalOutstanding = sumData.totalOutstandingCredit;
      } else {
        calculateMetrics();
      }

      // Update NLU engine with customers
      if (window.bharatNLU) {
        window.bharatNLU.updateCustomerList(AppState.customers);
      }
    } catch (e) {
      console.warn('Backend API offline, using fallback state:', e);
      AppState.customers = getDefaultCustomers();
      AppState.inventory = getDefaultInventory();
      calculateMetrics();
    }
  }

  function calculateMetrics() {
    const totalOut = AppState.customers.reduce((acc, c) => acc + (c.balance || 0), 0);
    AppState.metrics.totalOutstanding = totalOut;
  }

  function setupEventListeners() {
    // Microphone button
    if (micButton) {
      micButton.addEventListener('click', () => {
        window.soundbox.initAudioContext();
        window.speechController.toggleListening();
      });
    }

    // Language selector
    if (languageSelect) {
      languageSelect.addEventListener('change', (e) => {
        AppState.language = e.target.value;
        localStorage.setItem('dukaansuno_lang', e.target.value);
        window.speechController.setLanguage(e.target.value);
        showToast(`Language set to ${e.target.options[e.target.selectedIndex].text}`);
      });
    }

    // Quick Voice Sample Chips (Evaluator testing)
    const voiceChips = document.querySelectorAll('.voice-chip');
    voiceChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const phrase = chip.getAttribute('data-phrase');
        if (phrase) {
          window.soundbox.initAudioContext();
          window.speechController.simulateSpeech(phrase);
        }
      });
    });

    // Soundbox toggle button
    if (soundboxToggleBtn) {
      soundboxToggleBtn.addEventListener('click', () => {
        window.soundbox.initAudioContext();
        window.soundbox.soundboxEnabled = !window.soundbox.soundboxEnabled;
        soundboxToggleBtn.classList.toggle('active', window.soundbox.soundboxEnabled);
        soundboxToggleBtn.innerHTML = window.soundbox.soundboxEnabled 
          ? '<span class="status-indicator online"></span> Soundbox: ON' 
          : '<span class="status-indicator offline"></span> Soundbox: Muted';
        
        if (window.soundbox.soundboxEnabled) {
          window.soundbox.playChime('success');
          window.soundbox.speak('DukaanSuno Soundbox connected and active', AppState.language);
        }
      });
    }

    // Soundbox test audio button
    const testSoundboxBtn = document.getElementById('testSoundboxBtn');
    if (testSoundboxBtn) {
      testSoundboxBtn.addEventListener('click', () => {
        window.soundbox.initAudioContext();
        window.soundbox.announceTransaction('Ramesh', 280, 700, 'credit', AppState.language);
      });
    }

    // Tab navigation
    const tabBtns = document.querySelectorAll('.nav-tab');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        AppState.activeTab = btn.getAttribute('data-tab');
        switchTab(AppState.activeTab);
      });
    });

    // Undo button
    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        handleUndo();
      });
    }

    // Manual add customer / quick action
    const quickAddBtn = document.getElementById('quickAddBtn');
    if (quickAddBtn) {
      quickAddBtn.addEventListener('click', () => {
        const name = prompt('Naye customer ka naam likhein (Enter customer name):');
        if (name && name.trim()) {
          const amtStr = prompt(`Kitna udhaar balance hai ${name} par? (Enter existing udhaar, or 0):`, '0');
          const amt = parseFloat(amtStr) || 0;
          addNewCustomer(name.trim(), amt);
        }
      });
    }

    // Edit Shop Name
    const editShopBtn = document.getElementById('editShopBtn');
    if (editShopBtn) {
      editShopBtn.addEventListener('click', () => {
        const newName = prompt('Enter your shop name / Dukaan ka naam:', AppState.shopName);
        if (newName && newName.trim()) {
          AppState.shopName = newName.trim();
          localStorage.setItem('dukaansuno_shop', newName.trim());
          if (shopNameHeaderEl) shopNameHeaderEl.textContent = newName.trim();
        }
      });
    }
  }

  function setupSpeechCallbacks() {
    window.speechController.onResultCallback = (transcript) => {
      handleSpeechInput(transcript);
    };

    window.speechController.onErrorCallback = (error) => {
      console.warn('Speech controller error:', error);
      if (error === 'not-allowed') {
        showToast('Microphone permission blocked. Please use the Quick Voice Chips below!', 'warning');
      }
    };
  }

  /**
   * Process incoming speech text using Bharat NLU
   */
  async function handleSpeechInput(rawText) {
    console.log('🎙️ Received speech:', rawText);
    const parsed = window.bharatNLU.parse(rawText, AppState.language);
    console.log('🧠 Parsed intent:', parsed);

    showActionCard(rawText, parsed);

    switch (parsed.intent) {
      case 'RECORD_CREDIT':
        await handleRecordTransaction(parsed.customerName, parsed.amount, 'credit', rawText);
        break;

      case 'RECORD_PAYMENT':
        await handleRecordTransaction(parsed.customerName, parsed.amount, 'payment', rawText);
        break;

      case 'CHECK_BALANCE':
        handleCheckBalance(parsed.customerName);
        break;

      case 'CHECK_INVENTORY':
        handleCheckInventory(parsed.item, parsed.isLowStockCheck);
        break;

      case 'DAILY_SUMMARY':
        handleDailySummary();
        break;

      case 'GREETING':
        handleGreeting();
        break;

      case 'IDENTITY':
        handleIdentity();
        break;

      case 'HELP':
        handleHelp();
        break;

      case 'OUT_OF_SCOPE':
        handleOutOfScope(rawText);
        break;

      case 'UNCLEAR':
      default:
        handleUnclearSpeech(rawText);
        break;
    }
  }

  /**
   * Record credit or payment
   */
  async function handleRecordTransaction(customerName, amount, type, rawSpeech) {
    if (!amount || amount <= 0) {
      showToast('Transaction amount not detected clearly', 'warning');
      return;
    }

    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          amount,
          type,
          note: `Voice recorded: "${rawSpeech}"`
        })
      });

      let data;
      if (response.ok) {
        data = await response.json();
      } else {
        // Fallback local operation
        data = localRecordTransaction(customerName, amount, type, rawSpeech);
      }

      // Update state
      AppState.lastTransaction = data.transaction;
      updateCustomerInState(data.customer);

      if (type === 'credit') {
        AppState.metrics.totalSales += amount;
        AppState.metrics.creditGiven += amount;
      } else {
        AppState.metrics.cashCollected += amount;
      }
      calculateMetrics();
      renderAll();

      // Soundbox announcement (Paytm / PhonePe style chime + Voice readback)
      const spokenMsg = window.soundbox.announceTransaction(
        data.customer.name,
        amount,
        data.customer.balance,
        type,
        AppState.language
      );

      // Trigger Undo banner with 12s countdown
      triggerUndoBanner(data.transaction, data.customer.name, amount, type);

      showToast(`✅ ${type === 'credit' ? 'Udhaar' : 'Payment'} recorded: ₹${amount} for ${data.customer.name}`);
    } catch (e) {
      console.error('Transaction error:', e);
      const data = localRecordTransaction(customerName, amount, type, rawSpeech);
      renderAll();
      window.soundbox.announceTransaction(data.customer.name, amount, data.customer.balance, type, AppState.language);
      triggerUndoBanner(data.transaction, data.customer.name, amount, type);
    }
  }

  /**
   * Check customer balance inquiry
   */
  function handleCheckBalance(customerName) {
    if (!customerName) {
      const promptMsg = AppState.language.startsWith('hi') 
        ? 'Kripya customer ka naam bataiye.' 
        : 'Please tell me the customer name.';
      window.soundbox.speak(promptMsg, AppState.language);
      return;
    }

    const query = customerName.toLowerCase();
    const customer = AppState.customers.find(c => 
      c.name.toLowerCase() === query || 
      c.fullName.toLowerCase().includes(query)
    );

    if (customer) {
      let voiceMsg = '';
      if (AppState.language.startsWith('en')) {
        voiceMsg = `${customer.name}'s current balance is ₹${customer.balance}.`;
      } else if (AppState.language.startsWith('hi')) {
        voiceMsg = `${customer.name} par kul ₹${customer.balance} udhaar baaki hai.`;
      } else if (AppState.language.startsWith('te')) {
        voiceMsg = `${customer.name} ku ₹${customer.balance} appu baaki undi.`;
      } else if (AppState.language.startsWith('ta')) {
        voiceMsg = `${customer.name} kanakkil ₹${customer.balance} baaki irukkiradhu.`;
      } else if (AppState.language.startsWith('kn')) {
        voiceMsg = `${customer.name} avara baaki ₹${customer.balance} ide.`;
      } else {
        voiceMsg = `${customer.name}'s current balance is ₹${customer.balance}.`;
      }

      window.soundbox.playChime('success');
      window.soundbox.speak(voiceMsg, AppState.language);
      showToast(`👤 ${customer.name}: ₹${customer.balance} Balance`);
      
      // Switch to khata tab and highlight customer card
      switchTab('khata');
      highlightCustomerCard(customer.id);
    } else {
      const msg = AppState.language.startsWith('hi')
        ? `Customer "${customerName}" khate mein nahi mila.`
        : `Customer "${customerName}" was not found in the customer ledger.`;
      window.soundbox.playChime('alert');
      window.soundbox.speak(msg, AppState.language);
      showToast(msg, 'warning');
    }
  }

  /**
   * Check inventory or low stock items
   */
  function handleCheckInventory(itemName, isLowStockCheck) {
    switchTab('inventory');
    const lowStock = AppState.inventory.filter(i => i.stock <= i.threshold);

    if (itemName) {
      const item = AppState.inventory.find(i => 
        i.name.toLowerCase().includes(itemName.toLowerCase()) ||
        i.keywords.some(k => k.toLowerCase() === itemName.toLowerCase())
      );

      if (item) {
        const spokenName = item.keywords[0].charAt(0).toUpperCase() + item.keywords[0].slice(1);
        let msg = '';
        if (AppState.language.startsWith('en')) {
          msg = `${spokenName} has ${item.stock} ${item.unit} in stock. ${item.stock <= item.threshold ? 'Low stock alert, please restock.' : 'Stock is sufficient.'}`;
        } else if (AppState.language.startsWith('hi')) {
          msg = `${spokenName} ka stock ${item.stock} ${item.unit} bacha hai. ${item.stock <= item.threshold ? 'Stock kam hai, jaldi order karein.' : 'Stock theek hai.'}`;
        } else if (AppState.language.startsWith('te')) {
          msg = `${spokenName} stock ${item.stock} ${item.unit} undi. ${item.stock <= item.threshold ? 'Stock thakkuva, order cheyandi.' : 'Stock saripo undi.'}`;
        } else if (AppState.language.startsWith('ta')) {
          msg = `${spokenName} stock ${item.stock} ${item.unit} irukku. ${item.stock <= item.threshold ? 'Stock kuraivaga irukku, order pannungal.' : 'Stock pothum.'}`;
        } else if (AppState.language.startsWith('kn')) {
          msg = `${spokenName} stock ${item.stock} ${item.unit} ide. ${item.stock <= item.threshold ? 'Stock kammi ide, order maadi.' : 'Stock sariyagi ide.'}`;
        } else {
          msg = `${spokenName} has ${item.stock} ${item.unit} in stock. ${item.stock <= item.threshold ? 'Low stock alert, please restock.' : 'Stock is sufficient.'}`;
        }
        window.soundbox.playChime(item.stock <= item.threshold ? 'alert' : 'success');
        window.soundbox.speak(msg, AppState.language);
        showToast(msg);
        return;
      }
    }

    // General low stock check
    const itemDetails = lowStock.map(i => {
      const spokenName = i.keywords[0].charAt(0).toUpperCase() + i.keywords[0].slice(1);
      return `${spokenName}: ${i.stock} ${i.unit}`;
    });

    let speechMsg = '';
    if (AppState.language.startsWith('en')) {
      speechMsg = `There are ${lowStock.length} items low on stock: ${itemDetails.join(', ')}.`;
    } else if (AppState.language.startsWith('hi')) {
      speechMsg = `Dukaan mein ${lowStock.length} cheezon ka stock kam hai: ${itemDetails.join(', ')}.`;
    } else if (AppState.language.startsWith('te')) {
      speechMsg = `Dukaanam lo ${lowStock.length} vastuvula stock thakkuva: ${itemDetails.join(', ')}.`;
    } else if (AppState.language.startsWith('ta')) {
      speechMsg = `Kadaiyil ${lowStock.length} porutkal stock kuraivaga irukku: ${itemDetails.join(', ')}.`;
    } else if (AppState.language.startsWith('kn')) {
      speechMsg = `Angadiyalli ${lowStock.length} vasthugala stock kammi ide: ${itemDetails.join(', ')}.`;
    } else {
      speechMsg = `There are ${lowStock.length} low stock items: ${itemDetails.join(', ')}.`;
    }

    window.soundbox.playChime('alert');
    window.soundbox.speak(speechMsg, AppState.language);
    showToast(`⚠️ ${lowStock.length} items low on stock`);
  }

  /**
   * Daily sales and metrics summary
   */
  function handleDailySummary() {
    switchTab('sales');
    let summaryMsg = '';

    if (AppState.language.startsWith('en')) {
      summaryMsg = `Today's total sales is ₹${AppState.metrics.totalSales}. Cash collected is ₹${AppState.metrics.cashCollected}, and credit given is ₹${AppState.metrics.creditGiven}.`;
    } else if (AppState.language.startsWith('hi')) {
      summaryMsg = `Aaj ki total sales ₹${AppState.metrics.totalSales} hui hai. Cash mila ₹${AppState.metrics.cashCollected}, aur ₹${AppState.metrics.creditGiven} ka udhaar diya gaya.`;
    } else if (AppState.language.startsWith('te')) {
      summaryMsg = `Ee roju mottham ammakalu ₹${AppState.metrics.totalSales}. Cash ₹${AppState.metrics.cashCollected}, Credit ₹${AppState.metrics.creditGiven}.`;
    } else {
      summaryMsg = `Today's total sales is ₹${AppState.metrics.totalSales}. Cash collected is ₹${AppState.metrics.cashCollected}, and credit given is ₹${AppState.metrics.creditGiven}.`;
    }

    window.soundbox.playChime('success');
    window.soundbox.speak(summaryMsg, AppState.language);
    showToast(`📊 Today Sales: ₹${AppState.metrics.totalSales} | Credit: ₹${AppState.metrics.creditGiven}`);
  }

  /**
   * Greeting handler - friendly welcome
   */
  function handleGreeting() {
    let msg = '';
    if (AppState.language.startsWith('en')) {
      msg = 'Hello! I am DukaanSuno, your voice-first shop assistant. You can speak to record credit, check customer balances, or track inventory.';
    } else if (AppState.language.startsWith('hi')) {
      msg = 'Namaste! Main DukaanSuno hoon, aapki dukaan ka voice assistant. Boliye, kya karna hai? Udhaar likhna hai, balance check karna hai, ya stock dekhna hai?';
    } else if (AppState.language.startsWith('te')) {
      msg = 'Namaskaram! Nenu DukaanSuno, mee dukaanam yokka voice assistant. Cheppandi, emi cheyali?';
    } else if (AppState.language.startsWith('ta')) {
      msg = 'Vanakkam! Naan DukaanSuno, ungal kadai-yin voice assistant. Sollungal, enna seiya vendumm?';
    } else if (AppState.language.startsWith('kn')) {
      msg = 'Namaskara! Naanu DukaanSuno, nimma angadi-ya voice assistant. Heli, enu maadabeku?';
    } else {
      msg = 'Hello! I am DukaanSuno, your voice assistant. You can record credit, check balance, or check stock.';
    }

    window.soundbox.playChime('success');
    window.soundbox.speak(msg, AppState.language);
    showToast(`👋 ${msg}`);
  }

  /**
   * Identity handler - "what is your name", "who are you"
   */
  function handleIdentity() {
    let msg = '';
    if (AppState.language.startsWith('en')) {
      msg = 'My name is DukaanSuno. I am your shop\'s smart voice assistant. You can speak to record credit, check balances, track inventory, and get daily sales summaries. All by voice!';
    } else if (AppState.language.startsWith('hi')) {
      msg = 'Mera naam DukaanSuno hai. Main aapki dukaan ka smart voice assistant hoon. Aap bol kar udhaar likh sakte hain, balance check kar sakte hain, aur stock dekh sakte hain. Sab kuch awaaz se!';
    } else if (AppState.language.startsWith('te')) {
      msg = 'Naa peru DukaanSuno. Nenu mee dukaanam yokka smart voice assistant ni. Meeru maatladite, appu, balance, stock anni check cheyachu.';
    } else if (AppState.language.startsWith('ta')) {
      msg = 'En peyar DukaanSuno. Naan ungal kadai-yin smart voice assistant. Pesungal, udhaar, balance, stock ellam paarkalam.';
    } else if (AppState.language.startsWith('kn')) {
      msg = 'Nanna hesaru DukaanSuno. Naanu nimma angadi-ya smart voice assistant. Maatnadiri, udhaar, balance, stock ella nodabahududu.';
    } else {
      msg = 'My name is DukaanSuno. I am your shop\'s smart voice assistant. You can speak to record credit, check balances, track inventory, and get daily sales summaries. All by voice!';
    }

    window.soundbox.playChime('success');
    window.soundbox.speak(msg, AppState.language);
    showToast(`🤖 DukaanSuno - Voice Assistant`);
  }

  /**
   * Help handler - lists what DukaanSuno can do
   */
  function handleHelp() {
    let msg = '';
    if (AppState.language.startsWith('en')) {
      msg = 'Here is what I can do: One: Record credit, say "Add 280 credit to Ramesh". Two: Check balance, say "How much balance does Ramesh owe?". Three: Record payment, say "Priya paid 200". Four: Check stock, say "Rice stock". Five: Daily sales summary, say "What are today\'s sales?".';
    } else if (AppState.language.startsWith('hi')) {
      msg = 'Main yeh sab kar sakta hoon. Ek: Udhaar likhna, boliye Ramesh ko 280 rupaye udhaar. Do: Balance check, boliye Ramesh par kitna baaki hai. Teen: Payment record, boliye Priya ne 200 rupaye diye. Chaar: Stock check, boliye chawal ka stock batao. Paanch: Daily sales, boliye aaj ki sales kitni hui.';
    } else if (AppState.language.startsWith('te')) {
      msg = 'Nenu ivi cheyagalanu. Okati: Appu raayandi. Rendu: Balance choodandi. Moodu: Payment record cheyandi. Naalugu: Stock choodandi. Aidu: Daily sales choodandi.';
    } else if (AppState.language.startsWith('ta')) {
      msg = 'Naan ithai ellam seiya mudiyum. Ondru: Udhaar ezhuthungal. Irandu: Balance paarkka sollungal. Moondru: Payment pathivum. Naangu: Stock paarkka. Ainthu: Daily sales paarkka.';
    } else if (AppState.language.startsWith('kn')) {
      msg = 'Naanu ivella maadabahudu. Ondu: Udhaar bareyiri. Eradu: Balance nodiri. Mooru: Payment record. Naalku: Stock nodiri. Aidu: Daily sales nodiri.';
    } else {
      msg = 'Here is what I can do: One: Record credit. Two: Check balance. Three: Record payment. Four: Check stock. Five: Daily sales summary.';
    }

    window.soundbox.playChime('success');
    window.soundbox.speak(msg, AppState.language);
    showToast(`💡 DukaanSuno voice guide active`);
  }

  /**
   * Out-of-scope handler - recognized speech but not a shop command
   */
  function handleOutOfScope(rawText) {
    let msg = '';
    if (AppState.language.startsWith('en')) {
      msg = `I heard you say "${rawText}". I can't help with that, but I can manage your shop! Try saying "Add 280 credit to Ramesh" or "What are today's sales?".`;
    } else if (AppState.language.startsWith('hi')) {
      msg = `Aapne kaha "${rawText}". Yeh kaam main abhi nahi kar sakta. Main dukaan ka assistant hoon. Boliye: udhaar likho, balance batao, stock dekho, ya aaj ki sales batao.`;
    } else if (AppState.language.startsWith('te')) {
      msg = `Meeru cheppindi naaku artham ayyindi, kaani idi naa panilo ledu. Nenu dukaanam assistant ni. Appu, balance, stock leda sales gurinchi adagandi.`;
    } else if (AppState.language.startsWith('ta')) {
      msg = `Neenga sonna puriyidhu, aanaa idhu en velaikku appaarapadam. Naan kadai assistant. Udhaar, balance, stock illana sales pathi keelungal.`;
    } else if (AppState.language.startsWith('kn')) {
      msg = `Neevu heldiddu nanage arthaayithu, aadare idu nanna kelasa alla. Naanu angadi assistant. Udhaar, balance, stock athava sales bagge keliri.`;
    } else {
      msg = `I heard you say "${rawText}". I can't help with that, but I can manage your shop! Try saying "Add 280 credit to Ramesh" or "What are today's sales?".`;
    }

    window.soundbox.playChime('alert');
    window.soundbox.speak(msg, AppState.language);
    showToast(`💬 Out of scope — try a shop command`, 'warning');
  }

  /**
   * Unclear speech handler - truly noisy / too short / garbled audio
   */
  function handleUnclearSpeech(rawText) {
    let msg = '';
    if (AppState.language.startsWith('en')) {
      msg = 'Could not catch that clearly. Please speak closer to the microphone and try again.';
    } else if (AppState.language.startsWith('hi')) {
      msg = 'Awaaz saaf nahi aayi. Kripya mic ke paas aa kar dobara boliye.';
    } else if (AppState.language.startsWith('te')) {
      msg = 'Spashtamga vinapadaledu. Mic daggaraki vachi marosari cheppandi.';
    } else if (AppState.language.startsWith('ta')) {
      msg = 'Thelivaga ketkavillai. Mic pakathil vandhu meendum sollungal.';
    } else if (AppState.language.startsWith('kn')) {
      msg = 'Spashtavagi kelisilla. Mic hathira bandu innomme heli.';
    } else {
      msg = 'Could not catch that clearly. Please come closer to the mic and try again.';
    }

    window.soundbox.playChime('alert');
    window.soundbox.speak(msg, AppState.language);
    showToast(`⚠️ ${msg}`, 'warning');
  }

  /**
   * Undo transaction implementation
   */
  async function handleUndo() {
    if (!AppState.lastTransaction) return;

    const tx = AppState.lastTransaction;
    if (AppState.undoTimer) clearTimeout(AppState.undoTimer);
    if (undoBanner) undoBanner.classList.remove('active');

    try {
      await fetch('/api/transactions/undo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: tx.id })
      });
    } catch (e) {
      console.warn('API undo failed, executing local fallback:', e);
    }

    // Rollback local state
    const customer = AppState.customers.find(c => c.id === tx.customerId || c.name === tx.customerName);
    if (customer) {
      if (tx.type === 'credit') {
        customer.balance = Math.max(0, customer.balance - tx.amount);
        AppState.metrics.creditGiven = Math.max(0, AppState.metrics.creditGiven - tx.amount);
        AppState.metrics.totalSales = Math.max(0, AppState.metrics.totalSales - tx.amount);
      } else {
        customer.balance += tx.amount;
        AppState.metrics.cashCollected = Math.max(0, AppState.metrics.cashCollected - tx.amount);
      }
      customer.history = customer.history.filter(h => h.id !== tx.id);
    }

    calculateMetrics();
    renderAll();

    const undoMsg = AppState.language.startsWith('hi') 
      ? 'Entry cancel kar di gayi hai.' 
      : 'Transaction cancelled successfully.';

    window.soundbox.playChime('alert');
    window.soundbox.speak(undoMsg, AppState.language);
    showToast(`↩️ ${undoMsg}`);
    AppState.lastTransaction = null;
  }

  function triggerUndoBanner(transaction, name, amount, type) {
    if (!undoBanner || !undoTextEl) return;

    if (AppState.undoTimer) clearTimeout(AppState.undoTimer);

    undoTextEl.innerHTML = `<strong>${name}</strong>: ₹${amount} ${type === 'credit' ? 'Udhaar' : 'Jama'} add hua`;
    undoBanner.classList.add('active');

    let secondsLeft = 12;
    const updateCountdown = () => {
      const countdownEl = document.getElementById('undoCountdown');
      if (countdownEl) countdownEl.textContent = `(${secondsLeft}s)`;
    };
    updateCountdown();

    const countdownInterval = setInterval(() => {
      secondsLeft -= 1;
      updateCountdown();
      if (secondsLeft <= 0) {
        clearInterval(countdownInterval);
      }
    }, 1000);

    AppState.undoTimer = setTimeout(() => {
      clearInterval(countdownInterval);
      undoBanner.classList.remove('active');
    }, 12000);
  }

  function showActionCard(rawSpeech, parsed) {
    const card = document.getElementById('lastActionCard');
    if (!card) return;

    const speechTextEl = document.getElementById('actionSpeechText');
    const intentBadgeEl = document.getElementById('actionIntentBadge');
    const detailEl = document.getElementById('actionDetailText');

    if (speechTextEl) speechTextEl.textContent = `"${rawSpeech}"`;
    if (intentBadgeEl) {
      intentBadgeEl.textContent = parsed.intent.replace('_', ' ');
      intentBadgeEl.className = `intent-badge ${parsed.intent.toLowerCase()}`;
    }
    if (detailEl) {
      if (parsed.intent === 'RECORD_CREDIT' || parsed.intent === 'RECORD_PAYMENT') {
        detailEl.textContent = `${parsed.customerName || 'Customer'} • ₹${parsed.amount || 0}`;
      } else if (parsed.intent === 'CHECK_BALANCE') {
        detailEl.textContent = `Looking up ${parsed.customerName || 'balance'}`;
      } else if (parsed.intent === 'CHECK_INVENTORY') {
        detailEl.textContent = parsed.item ? `Item: ${parsed.item}` : 'Low Stock Scan';
      } else if (parsed.intent === 'DAILY_SUMMARY') {
        detailEl.textContent = 'Calculating day totals';
      } else {
        detailEl.textContent = 'Voice unclear, tap sample or speak clearly';
      }
    }

    card.classList.add('visible');
  }

  function switchTab(tabId) {
    AppState.activeTab = tabId;
    const tabPanels = document.querySelectorAll('.tab-panel');
    tabPanels.forEach(panel => {
      panel.classList.remove('active');
      if (panel.id === `${tabId}Panel`) {
        panel.classList.add('active');
      }
    });

    const navTabs = document.querySelectorAll('.nav-tab');
    navTabs.forEach(t => {
      t.classList.toggle('active', t.getAttribute('data-tab') === tabId);
    });
  }

  function highlightCustomerCard(customerId) {
    setTimeout(() => {
      const card = document.getElementById(`customer-${customerId}`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('highlight-card');
        setTimeout(() => card.classList.remove('highlight-card'), 2500);
      }
    }, 150);
  }

  function updateCustomerInState(customerData) {
    const idx = AppState.customers.findIndex(c => c.id === customerData.id);
    if (idx >= 0) {
      AppState.customers[idx].balance = customerData.balance;
    } else {
      AppState.customers.unshift(customerData);
    }
    if (window.bharatNLU) {
      window.bharatNLU.updateCustomerList(AppState.customers);
    }
  }

  function addNewCustomer(name, initialUdhaar = 0) {
    const newCust = {
      id: 'c_' + Date.now(),
      name: name,
      fullName: name,
      phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
      balance: initialUdhaar,
      lastUpdated: new Date().toISOString(),
      history: initialUdhaar > 0 ? [{
        id: 'tx_' + Date.now(),
        type: 'credit',
        amount: initialUdhaar,
        note: 'Opening Udhaar Balance',
        timestamp: new Date().toISOString()
      }] : []
    };

    AppState.customers.unshift(newCust);
    if (initialUdhaar > 0) {
      AppState.metrics.creditGiven += initialUdhaar;
    }
    calculateMetrics();
    renderAll();
    if (window.bharatNLU) window.bharatNLU.updateCustomerList(AppState.customers);

    window.soundbox.playChime('success');
    window.soundbox.speak(`${name} ka account khata khol diya gaya hai.`, AppState.language);
    showToast(`Added customer: ${name}`);
  }

  function localRecordTransaction(customerName, amount, type, rawSpeech) {
    let customer = AppState.customers.find(c => 
      c.name.toLowerCase() === customerName.toLowerCase()
    );

    const now = new Date().toISOString();
    const txId = 'tx_' + Date.now();

    if (!customer) {
      customer = {
        id: 'c_' + Date.now(),
        name: customerName,
        fullName: customerName,
        phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
        balance: 0,
        lastUpdated: now,
        history: []
      };
      AppState.customers.unshift(customer);
    }

    if (type === 'credit') {
      customer.balance += amount;
    } else {
      customer.balance = Math.max(0, customer.balance - amount);
    }

    const tx = {
      id: txId,
      customerId: customer.id,
      customerName: customer.name,
      type: type,
      amount: amount,
      note: rawSpeech,
      timestamp: now
    };

    customer.history.unshift(tx);
    return { transaction: tx, customer };
  }

  // Toast notifications
  function showToast(text, type = 'normal') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = text;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
      toast.className = 'toast';
    }, 3500);
  }

  // Render methods
  function renderAll() {
    renderKPIs();
    renderCustomers();
    renderInventory();
    renderSalesBreakdown();
  }

  function renderKPIs() {
    if (kpiSalesEl) kpiSalesEl.textContent = `₹${AppState.metrics.totalSales.toLocaleString('en-IN')}`;
    if (kpiCreditEl) kpiCreditEl.textContent = `₹${AppState.metrics.creditGiven.toLocaleString('en-IN')}`;
    if (kpiOutstandingEl) kpiOutstandingEl.textContent = `₹${AppState.metrics.totalOutstanding.toLocaleString('en-IN')}`;

    const lowStockCount = AppState.inventory.filter(i => i.stock <= i.threshold).length;
    if (lowStockBadgeEl) {
      lowStockBadgeEl.textContent = lowStockCount;
      lowStockBadgeEl.style.display = lowStockCount > 0 ? 'inline-block' : 'none';
    }
  }

  function renderCustomers() {
    if (!customersListEl) return;

    if (AppState.customers.length === 0) {
      customersListEl.innerHTML = '<div class="empty-state">No customers registered yet. Speak "Add 280 credit to Ramesh" to start!</div>';
      return;
    }

    customersListEl.innerHTML = AppState.customers.map(c => {
      const hasDebt = c.balance > 0;
      const lastTx = c.history && c.history.length > 0 ? c.history[0] : null;

      return `
        <div class="customer-card ${hasDebt ? 'has-debt' : 'cleared'}" id="customer-${c.id}">
          <div class="customer-header">
            <div class="customer-info">
              <div class="customer-avatar">${c.name.charAt(0).toUpperCase()}</div>
              <div>
                <h3 class="customer-name">${c.name}</h3>
                <span class="customer-phone">${c.phone}</span>
              </div>
            </div>
            <div class="customer-balance-box">
              <span class="balance-label">${hasDebt ? 'Balance Due' : 'Cleared'}</span>
              <span class="balance-amount ${hasDebt ? 'text-red' : 'text-green'}">₹${c.balance.toLocaleString('en-IN')}</span>
            </div>
          </div>

          ${lastTx ? `
            <div class="customer-last-tx">
              <span class="tx-badge ${lastTx.type}">${lastTx.type === 'credit' ? '+ Credit' : '- Payment'} ₹${lastTx.amount}</span>
              <span class="tx-time">${formatTime(lastTx.timestamp)}</span>
            </div>
          ` : ''}

          <div class="customer-actions">
            <button class="action-pill-btn voice-prompt-btn" onclick="window.speechController.simulateSpeech('How much balance does ${c.name} owe?')">
              🎙️ Check Balance
            </button>
            <button class="action-pill-btn voice-prompt-btn" onclick="window.speechController.simulateSpeech('Add 100 rupees credit to ${c.name}')">
              🎙️ +₹100 Credit
            </button>
            <button class="action-pill-btn whatsapp-reminder-btn" onclick="window.sendReminder('${c.name}', '${c.phone}', ${c.balance})">
              💬 Remind
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderInventory() {
    if (!inventoryListEl) return;

    inventoryListEl.innerHTML = AppState.inventory.map(item => {
      const isLow = item.stock <= item.threshold;
      return `
        <div class="inventory-card ${isLow ? 'low-stock-alert' : ''}">
          <div class="inv-top">
            <div>
              <h4 class="inv-name">${item.name}</h4>
              <span class="inv-category">${item.category} • ₹${item.pricePerUnit}/${item.unit}</span>
            </div>
            <span class="inv-badge ${isLow ? 'badge-danger' : 'badge-ok'}">
              ${isLow ? '⚠️ LOW STOCK' : 'IN STOCK'}
            </span>
          </div>

          <div class="inv-stock-meter">
            <div class="stock-bar-container">
              <div class="stock-bar-fill ${isLow ? 'fill-low' : 'fill-ok'}" style="width: ${Math.min(100, (item.stock / (item.threshold * 2)) * 100)}%"></div>
            </div>
            <div class="stock-values">
              <span>Current: <strong>${item.stock} ${item.unit}</strong></span>
              <span>Reorder limit: ${item.threshold} ${item.unit}</span>
            </div>
          </div>

          <div class="inv-actions">
            <button class="action-pill-btn voice-prompt-btn" onclick="window.speechController.simulateSpeech('How much ${item.keywords[0]} is in stock?')">
              🎙️ Ask Stock
            </button>
            <button class="action-pill-btn restock-btn" onclick="window.quickRestock('${item.id}', 10)">
              + Restock (+10)
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderSalesBreakdown() {
    const salesBreakdownEl = document.getElementById('salesBreakdownContainer');
    if (!salesBreakdownEl) return;

    salesBreakdownEl.innerHTML = `
      <div class="sales-summary-grid">
        <div class="summary-box">
          <span class="sum-title">Total Sales (Today)</span>
          <span class="sum-val highlight">₹${AppState.metrics.totalSales.toLocaleString('en-IN')}</span>
          <span class="sum-desc">All cash & credit orders today</span>
        </div>
        <div class="summary-box">
          <span class="sum-title">Cash Collected</span>
          <span class="sum-val text-green">₹${AppState.metrics.cashCollected.toLocaleString('en-IN')}</span>
          <span class="sum-desc">Immediate counter cash & UPI</span>
        </div>
        <div class="summary-box">
          <span class="sum-title">Credit Given (Udhaar)</span>
          <span class="sum-val text-orange">₹${AppState.metrics.creditGiven.toLocaleString('en-IN')}</span>
          <span class="sum-desc">Total new voice credit logged today</span>
        </div>
        <div class="summary-box">
          <span class="sum-title">Total Outstanding Balance</span>
          <span class="sum-val text-red">₹${AppState.metrics.totalOutstanding.toLocaleString('en-IN')}</span>
          <span class="sum-desc">Across ${AppState.customers.filter(c => c.balance > 0).length} regular customers</span>
        </div>
      </div>
    `;
  }

  function formatTime(isoString) {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  }

  // Global window functions for inline onclicks
  window.sendReminder = (name, phone, balance) => {
    if (balance <= 0) {
      alert(`${name} has zero outstanding balance!`);
      return;
    }
    const message = `Hello ${name}, this is a gentle reminder from ${AppState.shopName} regarding your outstanding balance of ₹${balance}. Please pay via UPI or at the shop. Thank you!`;
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    
    if (confirm(`Send WhatsApp Payment Reminder to ${name}?\n\nMessage:\n"${message}"`)) {
      window.open(whatsappUrl, '_blank');
      showToast(`Reminder sent to ${name}`);
    }
  };

  window.quickRestock = (itemId, amountToAdd) => {
    const item = AppState.inventory.find(i => i.id === itemId);
    if (item) {
      item.stock += amountToAdd;
      renderInventory();
      renderKPIs();
      window.soundbox.playChime('success');
      const restockMsg = AppState.language.startsWith('hi') 
        ? `${item.name} mein ${amountToAdd} ${item.unit} stock add ho gaya.` 
        : `Added ${amountToAdd} ${item.unit} to ${item.name} stock.`;
      window.soundbox.speak(restockMsg, AppState.language);
      showToast(`Restocked ${item.name} (+${amountToAdd} ${item.unit})`);
    }
  };

  function getDefaultCustomers() {
    return [
      { id: 'c1', name: 'Ramesh', fullName: 'Ramesh Kumar', phone: '+91 98765 43210', balance: 420, history: [{ type: 'credit', amount: 250, timestamp: new Date().toISOString() }] },
      { id: 'c2', name: 'Suresh', fullName: 'Suresh Sharma', phone: '+91 98111 22334', balance: 180, history: [{ type: 'credit', amount: 180, timestamp: new Date().toISOString() }] },
      { id: 'c3', name: 'Priya', fullName: 'Priya Patel', phone: '+91 98450 99887', balance: 650, history: [{ type: 'credit', amount: 650, timestamp: new Date().toISOString() }] },
      { id: 'c4', name: 'Sunita', fullName: 'Sunita Verma', phone: '+91 99220 11445', balance: 0, history: [{ type: 'payment', amount: 350, timestamp: new Date().toISOString() }] }
    ];
  }

  function getDefaultInventory() {
    return [
      { id: 'inv1', name: 'Chawal (Rice - Basmati)', keywords: ['chawal', 'rice'], stock: 4, unit: 'kg', threshold: 10, pricePerUnit: 85, category: 'Grains' },
      { id: 'inv2', name: 'Atta (Aashirvaad)', keywords: ['atta', 'wheat'], stock: 25, unit: 'kg', threshold: 15, pricePerUnit: 45, category: 'Flour' },
      { id: 'inv3', name: 'Toor Dal (Arhar)', keywords: ['dal', 'daal'], stock: 3, unit: 'kg', threshold: 8, pricePerUnit: 160, category: 'Pulses' },
      { id: 'inv4', name: 'Fortune Mustard Oil 1L', keywords: ['oil', 'tel'], stock: 2, unit: 'bottles', threshold: 6, pricePerUnit: 140, category: 'Edible Oils' }
    ];
  }

  // Start app
  init();
});
