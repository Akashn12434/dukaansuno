/**
 * DukaanSuno - Smart Soundbox & Audio Feedback Engine
 * Emulates the iconic Indian Kirana Soundbox (Paytm / PhonePe style)
 * Generates clear audio chimes via Web Audio API + SpeechSynthesis
 */

class SoundboxEngine {
  constructor() {
    this.audioCtx = null;
    this.speechSynth = window.speechSynthesis;
    this.soundboxEnabled = true;
    this.selectedLanguage = 'en-IN';
    this.indianVoices = [];
    this.initVoices();
  }

  initAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  initVoices() {
    if (!this.speechSynth) return;
    const loadVoices = () => {
      const voices = this.speechSynth.getVoices();
      this.indianVoices = voices.filter(v => 
        v.lang.includes('IN') || 
        v.lang.includes('hi') || 
        v.name.toLowerCase().includes('india') ||
        v.name.toLowerCase().includes('hindi')
      );
    };
    loadVoices();
    if (this.speechSynth.onvoiceschanged !== undefined) {
      this.speechSynth.onvoiceschanged = loadVoices;
    }
  }

  /**
   * Generates iconic melodic Soundbox chime (Paytm/PhonePe style)
   * High frequency pleasant alert chime
   */
  playChime(type = 'success') {
    try {
      this.initAudioContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      gainNode.connect(this.audioCtx.destination);
      osc1.connect(gainNode);
      osc2.connect(gainNode);

      if (type === 'success') {
        // Melodic triple chime (E6 -> G#6 -> B6)
        osc1.type = 'sine';
        osc2.type = 'triangle';
        
        osc1.frequency.setValueAtTime(659.25, now); // E5
        osc1.frequency.exponentialRampToValueAtTime(880.00, now + 0.12); // A5
        osc1.frequency.exponentialRampToValueAtTime(1318.51, now + 0.25); // E6

        osc2.frequency.setValueAtTime(329.63, now);
        osc2.frequency.exponentialRampToValueAtTime(440.00, now + 0.12);
        osc2.frequency.exponentialRampToValueAtTime(659.25, now + 0.25);

        gainNode.gain.setValueAtTime(0.01, now);
        gainNode.gain.linearRampToValueAtTime(0.35, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.6);
        osc2.stop(now + 0.6);
      } else if (type === 'alert') {
        // Warning chime
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(440, now);
        osc1.frequency.exponentialRampToValueAtTime(330, now + 0.2);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc1.start(now);
        osc1.stop(now + 0.35);
      } else if (type === 'mic') {
        // Mic listening blip
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, now); // D5
        osc1.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gainNode.gain.setValueAtTime(0.25, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc1.start(now);
        osc1.stop(now + 0.18);
      }
    } catch (e) {
      console.warn('Audio chime fallback:', e);
    }
  }

  /**
   * Speak back to the shopkeeper in their chosen language
   */
  speak(text, lang = this.selectedLanguage, onEndCallback = null) {
    if (!this.soundboxEnabled) return;

    if (!('speechSynthesis' in window)) {
      console.warn('SpeechSynthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    this.speechSynth.cancel();

    // Trigger soundbox visual flash on screen
    const soundboxEl = document.getElementById('soundboxWidget');
    if (soundboxEl) {
      soundboxEl.classList.add('soundbox-speaking');
      const soundboxTextEl = document.getElementById('soundboxSpeechText');
      if (soundboxTextEl) soundboxTextEl.textContent = `"${text}"`;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly measured for Indian shop noise clarity
    utterance.pitch = 1.05;

    // Select suitable voice
    const voices = this.speechSynth.getVoices();
    let matchedVoice = null;

    if (lang.startsWith('hi')) {
      matchedVoice = voices.find(v => v.lang.includes('hi') || v.name.includes('Hindi'));
    } else if (lang.startsWith('te')) {
      matchedVoice = voices.find(v => v.lang.includes('te') || v.name.includes('Telugu'));
    } else if (lang.startsWith('ta')) {
      matchedVoice = voices.find(v => v.lang.includes('ta') || v.name.includes('Tamil'));
    } else if (lang.startsWith('kn')) {
      matchedVoice = voices.find(v => v.lang.includes('kn') || v.name.includes('Kannada'));
    }

    if (!matchedVoice) {
      matchedVoice = voices.find(v => v.lang === 'en-IN' || v.name.includes('India') || v.lang.startsWith('en'));
    }

    if (matchedVoice) {
      utterance.voice = matchedVoice;
      utterance.lang = matchedVoice.lang;
    } else {
      utterance.lang = lang;
    }

    utterance.onend = () => {
      if (soundboxEl) {
        soundboxEl.classList.remove('soundbox-speaking');
      }
      if (typeof onEndCallback === 'function') onEndCallback();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      if (soundboxEl) soundboxEl.classList.remove('soundbox-speaking');
    };

    // Small pre-delay for chime
    setTimeout(() => {
      this.speechSynth.speak(utterance);
    }, 150);
  }

  /**
   * Soundbox complete transaction announcement (Soundbox chime + Voice confirmation)
   */
  announceTransaction(customerName, amount, newBalance, type = 'credit', lang = 'en-IN') {
    this.playChime('success');
    let message = '';

    if (lang.startsWith('en')) {
      // English top priority
      if (type === 'credit') {
        message = `Added ₹${amount} credit to ${customerName}. Total balance is ₹${newBalance}.`;
      } else {
        message = `Received ₹${amount} payment from ${customerName}. Balance is ₹${newBalance}.`;
      }
    } else if (lang.startsWith('hi')) {
      if (type === 'credit') {
        message = `${customerName} ke account mein ₹${amount} udhaar add kar diya gaya hai. Ab kul udhaar ₹${newBalance} hai.`;
      } else {
        message = `${customerName} se ₹${amount} jama kiye gaye. Ab baaki balance ₹${newBalance} hai.`;
      }
    } else if (lang.startsWith('te')) {
      message = `${customerName} account lo ₹${amount} credit cheyabadindi. Balance ₹${newBalance}.`;
    } else if (lang.startsWith('ta')) {
      message = `${customerName} kanakkil ₹${amount} serkkappattathu. Meethi ₹${newBalance}.`;
    } else if (lang.startsWith('kn')) {
      message = `${customerName} khaatege ₹${amount} serisalagide. Baaki ₹${newBalance}.`;
    } else {
      // Default fallback
      if (type === 'credit') {
        message = `Added ₹${amount} credit to ${customerName}. Total balance is ₹${newBalance}.`;
      } else {
        message = `Received ₹${amount} payment from ${customerName}. Balance is ₹${newBalance}.`;
      }
    }

    this.speak(message, lang);
    return message;
  }
}

// Global instance
window.soundbox = new SoundboxEngine();
