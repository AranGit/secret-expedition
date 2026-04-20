export type SFXType = "walk" | "ping" | "alert" | "supply" | "hazard" | "terminal" | "error";

export class AudioEngine {
  private static instance: AudioEngine;
  private ctx: AudioContext | null = null;
  private bgmOscillators: OscillatorNode[] = [];
  private bgmGain: GainNode | null = null;
  private isBgmPlaying = false;

  private constructor() {}

  public static getInstance(): AudioEngine {
    if (!AudioEngine.instance) {
      AudioEngine.instance = new AudioEngine();
    }
    return AudioEngine.instance;
  }

  public init() {
    if (!this.ctx) {
      // @ts-expect-error - Fallback for older browsers
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public updateBGMVolume(volume: number) {
    if (this.bgmGain && this.ctx) {
      // Smooth volume transition to avoid clicking
      this.bgmGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
    }
  }

  public playBGM(volume: number) {
    this.init();
    if (!this.ctx) return;
    if (this.isBgmPlaying) {
      this.updateBGMVolume(volume);
      return;
    }

    this.isBgmPlaying = true;
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.value = volume;
    this.bgmGain.connect(this.ctx.destination);

    // Create a dark ambient drone (two detuned low sine waves)
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "sine";
    osc2.type = "sine";
    osc1.frequency.value = 55; // A1
    osc2.frequency.value = 56.5; // Slightly detuned

    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.1; // Very slow modulation
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 5; // Modulate frequency by 5 Hz

    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    osc1.connect(this.bgmGain);
    osc2.connect(this.bgmGain);

    osc1.start();
    osc2.start();
    lfo.start();

    this.bgmOscillators = [osc1, osc2, lfo];
  }

  public stopBGM() {
    this.isBgmPlaying = false;
    this.bgmOscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore
      }
    });
    this.bgmOscillators = [];
    if (this.bgmGain) {
      this.bgmGain.disconnect();
      this.bgmGain = null;
    }
  }

  public playSFX(type: SFXType, volume: number) {
    if (volume <= 0) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const gainNode = this.ctx.createGain();
    gainNode.connect(this.ctx.destination);
    gainNode.gain.value = volume;

    switch (type) {
      case "walk": {
        // Short low-pass noise burst
        const bufferSize = this.ctx.sampleRate * 0.1; // 100ms
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(40, t + 0.1);

        gainNode.gain.setValueAtTime(volume * 0.5, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

        noise.connect(filter);
        filter.connect(gainNode);
        noise.start(t);
        noise.stop(t + 0.1);
        break;
      }
      case "ping": {
        // Sonar ping
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, t);
        
        gainNode.gain.setValueAtTime(0, t);
        gainNode.gain.linearRampToValueAtTime(volume, t + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

        osc.connect(gainNode);
        osc.start(t);
        osc.stop(t + 0.5);
        break;
      }
      case "alert": {
        // High pitched double beep
        const osc = this.ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(1200, t);
        
        gainNode.gain.setValueAtTime(volume * 0.3, t);
        gainNode.gain.setValueAtTime(0, t + 0.1);
        gainNode.gain.setValueAtTime(volume * 0.3, t + 0.15);
        gainNode.gain.setValueAtTime(0, t + 0.25);

        osc.connect(gainNode);
        osc.start(t);
        osc.stop(t + 0.3);
        break;
      }
      case "supply": {
        // Ascending harmonic chime
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        
        osc.frequency.setValueAtTime(440, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.1);
        osc.frequency.exponentialRampToValueAtTime(1760, t + 0.2);

        gainNode.gain.setValueAtTime(0, t);
        gainNode.gain.linearRampToValueAtTime(volume * 0.6, t + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

        osc.connect(gainNode);
        osc.start(t);
        osc.stop(t + 0.6);
        break;
      }
      case "hazard": {
        // Dissonant distorted low-frequency drop
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = "sawtooth";
        osc2.type = "square";

        osc1.frequency.setValueAtTime(150, t);
        osc1.frequency.exponentialRampToValueAtTime(40, t + 0.4);
        
        osc2.frequency.setValueAtTime(165, t); // Dissonant minor 2nd
        osc2.frequency.exponentialRampToValueAtTime(45, t + 0.4);

        gainNode.gain.setValueAtTime(volume, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

        osc1.connect(gainNode);
        osc2.connect(gainNode);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.6);
        osc2.stop(t + 0.6);
        break;
      }
      case "terminal": {
        // Boot success chord
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const osc = this.ctx!.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t + i * 0.05);
          
          const oscGain = this.ctx!.createGain();
          oscGain.gain.setValueAtTime(0, t);
          oscGain.gain.linearRampToValueAtTime(volume * 0.3, t + i * 0.05 + 0.1);
          oscGain.gain.exponentialRampToValueAtTime(0.01, t + i * 0.05 + 0.8);
          
          osc.connect(oscGain);
          oscGain.connect(gainNode);
          osc.start(t + i * 0.05);
          osc.stop(t + i * 0.05 + 1);
        });
        break;
      }
      case "error": {
        // Deep error buzz
        const osc = this.ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(80, t);
        
        gainNode.gain.setValueAtTime(volume * 0.5, t);
        gainNode.gain.setValueAtTime(0, t + 0.15);
        gainNode.gain.setValueAtTime(volume * 0.5, t + 0.2);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

        osc.connect(gainNode);
        osc.start(t);
        osc.stop(t + 0.5);
        break;
      }
    }
  }
}
