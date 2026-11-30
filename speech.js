/**
 * DukaanSuno - Voice Recognition & Speech Controller
 * Works with native Web Speech API (Chrome, Edge, Safari, Mobile)
 * Includes Quick Voice Simulation chips for zero-mic instant testing
 */

class SpeechController {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.currentLanguage = 'en-IN';
    this.onResultCallback = null;
    this.onErrorCallback = null;
    this.onStateChangeCallback = null;
    this.interimTranscript = '';

    this.initRecognition();
  }

  initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Web Speech API not supported in this browser. Quick demo simulation active.');
      return false;
    }

    try {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = this.currentLanguage;
      this.recognition.maxAlternatives = 1;

      this.recognition.onstart = () => {
        this.isListening = true;
        this.notifyStateChange(true);
        if (window.soundbox) window.soundbox.playChime('mic');
      };

      this.recognition.onresult = (event) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        this.interimTranscript = interim;
        this.updateTranscriptUI(interim || final);

        if (final && this.onResultCallback) {
          this.onResultCallback(final.trim());
        }
      };

      this.recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        this.isListening = false;
        this.notifyStateChange(false);
        if (this.onErrorCallback) {
          this.onErrorCallback(event.error);
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.notifyStateChange(false);
      };

      return true;
    } catch (e) {
      console.error('Failed to initialize speech recognition:', e);
      return false;
    }
  }

  setLanguage(langCode) {
    this.currentLanguage = langCode;
    if (this.recognition) {
      this.recognition.lang = langCode;
    }
    if (window.soundbox) {
      window.soundbox.selectedLanguage = langCode;
    }
  }

  toggleListening() {
    if (this.isListening) {
      this.stop();
    } else {
      this.start();
    }
  }

  start() {
    if (!this.recognition) {
      const supported = this.initRecognition();
      if (!supported) {
        alert('Web Speech recognition is not available in this browser. Please use the Quick Voice Sample Chips below for instant testing!');
        return;
      }
    }

    try {
      this.interimTranscript = '';
      this.updateTranscriptUI('Listening... Speak now...');
      this.recognition.lang = this.currentLanguage;
      this.recognition.start();
    } catch (e) {
      console.warn('Speech start error:', e);
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
    this.isListening = false;
    this.notifyStateChange(false);
  }

  updateTranscriptUI(text) {
    const el = document.getElementById('liveVoiceTranscript');
    if (el) {
      el.textContent = text || 'Tap mic and speak naturally...';
    }
  }

  notifyStateChange(isListening) {
    const micBtn = document.getElementById('micButton');
    const micStatus = document.getElementById('micStatusText');
    const waveContainer = document.getElementById('voiceWaveContainer');

    if (micBtn) {
      if (isListening) {
        micBtn.classList.add('mic-active');
      } else {
        micBtn.classList.remove('mic-active');
      }
    }

    if (micStatus) {
      micStatus.textContent = isListening 
        ? 'DukaanSuno is listening... (Speak now)' 
        : 'Tap to speak (English / Hindi supported)';
    }

    if (waveContainer) {
      waveContainer.style.opacity = isListening ? '1' : '0.2';
    }

    if (this.onStateChangeCallback) {
      this.onStateChangeCallback(isListening);
    }
  }

  /**
   * Simulate speaking a phrase (useful for demo, evaluator testing, and noisy rooms)
   */
  simulateSpeech(phrase) {
    this.updateTranscriptUI(`"${phrase}"`);
    if (window.soundbox) window.soundbox.playChime('mic');
    setTimeout(() => {
      if (this.onResultCallback) {
        this.onResultCallback(phrase);
      }
    }, 400);
  }
}

// Global instance
window.speechController = new SpeechController();
