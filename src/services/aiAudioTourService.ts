/**
 * Client Service for Himalayan AI Audio Storyteller
 * Interacts with /api/ai-audio-tour (Gemini 3.8 Flash TTS & Gemini 4 Hydrogen)
 * Provides seamless fallback to browser Web Speech API & Web Audio Himalayan ambience
 */

export interface AudioTourData {
  ok: boolean;
  title: string;
  destination: string;
  region: string;
  persona: 'tenzing' | 'maya';
  personaTitle: string;
  script: string;
  audioBase64?: string | null;
  audioMimeType?: string;
  durationEstimateSec: number;
  altitudeNote: string;
  culturalEtiquette: string;
  keyHighlights: string[];
  groundDeskContact: {
    phone: string;
    email: string;
    whatsappUrl: string;
  };
  modelUsed: string;
}

export interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progressPercent: number;
  volume: number;
  speed: number;
  ambienceEnabled: boolean;
  engine: 'gemini-3.8-tts' | 'web-speech';
}

class HimalayanAudioTourManager {
  private activeAudio: HTMLAudioElement | null = null;
  private speechUtterance: SpeechSynthesisUtterance | null = null;
  private audioCtx: AudioContext | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceOscillator: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private stateChangeListeners: Array<(state: AudioPlayerState) => void> = [];

  private currentState: AudioPlayerState = {
    isPlaying: false,
    currentTime: 0,
    duration: 30,
    progressPercent: 0,
    volume: 1,
    speed: 1,
    ambienceEnabled: true,
    engine: 'gemini-3.8-tts'
  };

  private progressInterval: any = null;

  public subscribe(listener: (state: AudioPlayerState) => void): () => void {
    this.stateChangeListeners.push(listener);
    listener(this.currentState);
    return () => {
      this.stateChangeListeners = this.stateChangeListeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.stateChangeListeners.forEach((l) => l({ ...this.currentState }));
  }

  /**
   * Request Audio Tour from Gemini API
   */
  public async fetchAudioTour(params: {
    destination: string;
    customTitle?: string;
    persona?: 'tenzing' | 'maya';
    theme?: string;
  }): Promise<AudioTourData> {
    const res = await fetch('/api/ai-audio-tour', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params)
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `Server responded with ${res.status}`);
    }

    const data: AudioTourData = await res.json();
    return data;
  }

  /**
   * Start playback of Audio Tour
   */
  public async playTour(tourData: AudioTourData) {
    this.stop();

    if (this.currentState.ambienceEnabled) {
      this.startAmbience();
    }

    if (tourData.audioBase64) {
      // Use Gemini 3.8 Flash TTS Audio Stream
      this.currentState.engine = 'gemini-3.8-tts';
      const mime = tourData.audioMimeType || 'audio/mp3';
      const audioUrl = `data:${mime};base64,${tourData.audioBase64}`;
      const audio = new Audio(audioUrl);
      this.activeAudio = audio;

      audio.playbackRate = this.currentState.speed;
      audio.volume = this.currentState.volume;

      audio.onloadedmetadata = () => {
        this.currentState.duration = audio.duration || tourData.durationEstimateSec;
        this.notify();
      };

      audio.onplay = () => {
        this.currentState.isPlaying = true;
        this.startProgressTracking();
        this.notify();
      };

      audio.onpause = () => {
        this.currentState.isPlaying = false;
        this.stopProgressTracking();
        this.notify();
      };

      audio.onended = () => {
        this.currentState.isPlaying = false;
        this.currentState.currentTime = this.currentState.duration;
        this.currentState.progressPercent = 100;
        this.stopAmbience();
        this.stopProgressTracking();
        this.notify();
      };

      try {
        await audio.play();
      } catch (err) {
        console.warn('Audio playback prevented, falling back to Web Speech:', err);
        this.playWebSpeechFallback(tourData);
      }
    } else {
      // Graceful Web Speech Fallback
      this.playWebSpeechFallback(tourData);
    }
  }

  private playWebSpeechFallback(tourData: AudioTourData) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    this.currentState.engine = 'web-speech';
    this.currentState.duration = tourData.durationEstimateSec;
    this.currentState.currentTime = 0;
    this.currentState.progressPercent = 0;
    this.currentState.isPlaying = true;

    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(tourData.script);
    this.speechUtterance = utt;

    utt.rate = this.currentState.speed * 0.95;
    utt.pitch = tourData.persona === 'tenzing' ? 0.9 : 1.05;
    utt.volume = this.currentState.volume;

    // Try to pick an appropriate English voice
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      if (tourData.persona === 'tenzing') {
        const maleVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Male') || v.name.includes('David') || v.name.includes('George')));
        if (maleVoice) utt.voice = maleVoice;
      } else {
        const femaleVoice = voices.find((v) => v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Samantha') || v.name.includes('Victoria')));
        if (femaleVoice) utt.voice = femaleVoice;
      }
    }

    utt.onstart = () => {
      this.currentState.isPlaying = true;
      this.startProgressTracking();
      this.notify();
    };

    utt.onend = () => {
      this.currentState.isPlaying = false;
      this.currentState.progressPercent = 100;
      this.stopAmbience();
      this.stopProgressTracking();
      this.notify();
    };

    utt.onerror = () => {
      this.currentState.isPlaying = false;
      this.stopAmbience();
      this.stopProgressTracking();
      this.notify();
    };

    window.speechSynthesis.speak(utt);
    this.notify();
  }

  private startProgressTracking() {
    this.stopProgressTracking();
    const startTs = Date.now() - (this.currentState.currentTime * 1000) / this.currentState.speed;

    this.progressInterval = setInterval(() => {
      if (this.activeAudio) {
        this.currentState.currentTime = this.activeAudio.currentTime;
        this.currentState.duration = this.activeAudio.duration || this.currentState.duration;
        this.currentState.progressPercent = Math.min(100, (this.currentState.currentTime / this.currentState.duration) * 100);
      } else if (this.speechUtterance) {
        const elapsed = ((Date.now() - startTs) / 1000) * this.currentState.speed;
        this.currentState.currentTime = Math.min(this.currentState.duration, elapsed);
        this.currentState.progressPercent = Math.min(100, (this.currentState.currentTime / this.currentState.duration) * 100);
      }
      this.notify();
    }, 250);
  }

  private stopProgressTracking() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  public pause() {
    if (this.activeAudio && !this.activeAudio.paused) {
      this.activeAudio.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
    this.currentState.isPlaying = false;
    this.stopProgressTracking();
    this.stopAmbience();
    this.notify();
  }

  public resume() {
    if (this.activeAudio && this.activeAudio.paused) {
      this.activeAudio.play();
      if (this.currentState.ambienceEnabled) this.startAmbience();
    } else if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      if (this.currentState.ambienceEnabled) this.startAmbience();
    }
    this.currentState.isPlaying = true;
    this.startProgressTracking();
    this.notify();
  }

  public stop() {
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.currentTime = 0;
      this.activeAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.speechUtterance = null;
    this.currentState.isPlaying = false;
    this.currentState.currentTime = 0;
    this.currentState.progressPercent = 0;
    this.stopAmbience();
    this.stopProgressTracking();
    this.notify();
  }

  public setSpeed(speed: number) {
    this.currentState.speed = speed;
    if (this.activeAudio) {
      this.activeAudio.playbackRate = speed;
    }
    this.notify();
  }

  public setVolume(vol: number) {
    this.currentState.volume = Math.max(0, Math.min(1, vol));
    if (this.activeAudio) {
      this.activeAudio.volume = this.currentState.volume;
    }
    this.notify();
  }

  public toggleAmbience() {
    this.currentState.ambienceEnabled = !this.currentState.ambienceEnabled;
    if (this.currentState.isPlaying) {
      if (this.currentState.ambienceEnabled) {
        this.startAmbience();
      } else {
        this.stopAmbience();
      }
    }
    this.notify();
  }

  /**
   * Synthesize atmospheric Himalayan breeze & Tibetan singing bell using Web Audio API
   */
  private startAmbience() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.audioCtx) {
        const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioCtxClass) return;
        this.audioCtx = new AudioCtxClass();
      }

      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      // 1. Wind noise generator
      const bufferSize = this.audioCtx.sampleRate * 2;
      const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        output[i] = (b0 + b1 + b2) * 0.04;
      }

      const noiseSource = this.audioCtx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      // Lowpass filter for mountain wind
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, this.audioCtx.currentTime);

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.025, this.audioCtx.currentTime);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);
      noiseSource.start();

      this.noiseSource = noiseSource;
      this.ambienceGain = gain;

      // 2. Subtle monastery bell harmonic
      const osc = this.audioCtx.createOscillator();
      const oscGain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, this.audioCtx.currentTime); // 432 Hz healing tone
      oscGain.gain.setValueAtTime(0.008, this.audioCtx.currentTime);
      osc.connect(oscGain);
      oscGain.connect(this.audioCtx.destination);
      osc.start();

      this.ambienceOscillator = osc;
    } catch (e) {
      // Ignore audio context autoplay restrictions
    }
  }

  private stopAmbience() {
    try {
      if (this.noiseSource) {
        this.noiseSource.stop();
        this.noiseSource.disconnect();
        this.noiseSource = null;
      }
      if (this.ambienceOscillator) {
        this.ambienceOscillator.stop();
        this.ambienceOscillator.disconnect();
        this.ambienceOscillator = null;
      }
    } catch {}
  }
}

export const audioTourManager = new HimalayanAudioTourManager();
