// Speech Synthesis Service with Hindi and English Accent Support

class SpeechService {
  private synth: SpeechSynthesis | null = null;
  public enabled: boolean = true;
  public volume: number = 1.0;
  public rate: number = 0.95; // Slightly slower for young children
  public pitch: number = 1.1; // Friendly higher pitch for kids
  private voices: SpeechSynthesisVoice[] = [];
  private isLoaded: boolean = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  private loadVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    this.isLoaded = this.voices.length > 0;
  }

  public getHindiVoice(): SpeechSynthesisVoice | null {
    if (!this.isLoaded) this.loadVoices();
    // Look for hi-IN voice, Hindi, or Indian English voice fallback
    const hiVoice = this.voices.find(v => v.lang.includes('hi') || v.lang.includes('HI') || v.name.toLowerCase().includes('hindi'));
    if (hiVoice) return hiVoice;
    
    // Indian English voice fallback
    const inEnVoice = this.voices.find(v => v.lang.includes('en-IN') || v.name.toLowerCase().includes('india'));
    if (inEnVoice) return inEnVoice;

    return null;
  }

  public getEnglishVoice(): SpeechSynthesisVoice | null {
    if (!this.isLoaded) this.loadVoices();
    const enVoice = this.voices.find(v => v.lang.startsWith('en'));
    return enVoice || null;
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  public speak(text: string, lang: 'hi' | 'en' = 'hi', onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      if (!this.enabled || !this.synth) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      this.stop(); // Stop any pending speech

      const cleanText = text.replace(/[*_~`#]/g, '').trim();
      if (!cleanText) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.volume = this.volume;
      utterance.rate = this.rate;
      utterance.pitch = this.pitch;

      if (lang === 'hi') {
        const voice = this.getHindiVoice();
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = 'hi-IN';
        }
      } else {
        const voice = this.getEnglishVoice();
        if (voice) {
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = 'en-US';
        }
      }

      utterance.onend = () => {
        if (onEnd) onEnd();
        resolve();
      };

      utterance.onerror = (e) => {
        console.warn('SpeechSynthesis error:', e);
        if (onEnd) onEnd();
        resolve();
      };

      try {
        this.synth.speak(utterance);
      } catch (err) {
        console.warn('SpeechSynthesis speak failed:', err);
        if (onEnd) onEnd();
        resolve();
      }
    });
  }

  // Pre-configured Friendly Child Instructions
  public speakEncouragement() {
    const praises = [
      'बहुत बढ़िया! शाबाश! ⭐',
      'वाह! बहुत अच्छा प्रयास!',
      'अरे वाह! तुमने कमाल कर दिया! 🌟',
      'शाबाश! एक Star तुम्हारा हुआ!',
      'सुपर! बहुत सुंदर काम!'
    ];
    const phrase = praises[Math.floor(Math.random() * praises.length)];
    return this.speak(phrase, 'hi');
  }

  public speakTryAgain() {
    const gentleNudges = [
      'एक बार फिर कोशिश करो। 😊',
      'अच्छा प्रयास था! फिर से लिखो।',
      'चलो एक बार और मिलकर लिखते हैं!'
    ];
    const phrase = gentleNudges[Math.floor(Math.random() * gentleNudges.length)];
    return this.speak(phrase, 'hi');
  }

  public speakLetterIntro(char: string, category: string, wordExample?: string) {
    if (category.startsWith('english')) {
      const example = wordExample ? ` ${wordExample}` : '';
      return this.speak(`यह अक्षर ${char} है।${example}`, 'hi');
    } else if (category.startsWith('hindi')) {
      const example = wordExample ? ` ${wordExample}` : '';
      return this.speak(`यह अक्षर ${char} है।${example}`, 'hi');
    } else if (category === 'numbers') {
      return this.speak(`यह संख्या ${char} है।`, 'hi');
    }
    return this.speak(`${char}`, 'hi');
  }
}

export const speechService = new SpeechService();
