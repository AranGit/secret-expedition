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

    // Medieval Dark Dungeon BGM: Low wind/string drone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sine";
    osc1.frequency.value = 65.41; // C2
    osc2.frequency.value = 65.41; // C2

    // Apply a lowpass filter to muffle the drone
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 150;

    const lfo = this.ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.05; // Very slow wind modulation
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 2; 

    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(filter.frequency);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.bgmGain);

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
        // Stone footstep: short low-freq noise burst
        const bufferSize = this.ctx.sampleRate * 0.15; // 150ms
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(200, t);
        filter.frequency.exponentialRampToValueAtTime(30, t + 0.15);

        gainNode.gain.setValueAtTime(volume * 0.4, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

        noise.connect(filter);
        filter.connect(gainNode);
        noise.start(t);
        noise.stop(t + 0.15);
        break;
      }
      case "ping": {
        // Wooden click / UI interaction
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 600;

        gainNode.gain.setValueAtTime(volume * 0.5, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.05);

        noise.connect(filter);
        filter.connect(gainNode);
        noise.start(t);
        break;
      }
      case "alert": {
        // War Horn blast
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        osc1.type = "sawtooth";
        osc2.type = "square";
        
        osc1.frequency.setValueAtTime(220, t); // A3
        osc2.frequency.setValueAtTime(223, t); // Detuned for brassiness
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1000, t);
        filter.frequency.exponentialRampToValueAtTime(300, t + 0.4);

        gainNode.gain.setValueAtTime(0, t);
        gainNode.gain.linearRampToValueAtTime(volume * 0.4, t + 0.05);
        gainNode.gain.linearRampToValueAtTime(volume * 0.2, t + 0.2);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.4);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gainNode);
        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.5);
        osc2.stop(t + 0.5);
        break;
      }
      case "supply": {
        // Gold coins jingle / Treasure
        for (let i = 0; i < 3; i++) {
          const osc = this.ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(2000 + (Math.random() * 500), t + i * 0.08);
          
          const oscGain = this.ctx.createGain();
          oscGain.gain.setValueAtTime(0, t + i * 0.08);
          oscGain.gain.linearRampToValueAtTime(volume * 0.2, t + i * 0.08 + 0.02);
          oscGain.gain.exponentialRampToValueAtTime(0.01, t + i * 0.08 + 0.3);
          
          osc.connect(oscGain);
          oscGain.connect(gainNode);
          osc.start(t + i * 0.08);
          osc.stop(t + i * 0.08 + 0.4);
        }
        break;
      }
      case "hazard": {
        // Spike trap snap (harsh metal/wood clash)
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.value = 1000;

        // Also add a thud
        const osc = this.ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(100, t);
        osc.frequency.exponentialRampToValueAtTime(20, t + 0.1);

        gainNode.gain.setValueAtTime(volume, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

        noise.connect(filter);
        filter.connect(gainNode);
        osc.connect(gainNode);

        noise.start(t);
        osc.start(t);
        noise.stop(t + 0.3);
        osc.stop(t + 0.3);
        break;
      }
      case "terminal": {
        // Ancient Shrine Chant (Angelic chord)
        [440, 554.37, 659.25].forEach((freq) => { // A Major chord
          const osc = this.ctx!.createOscillator();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          
          const oscGain = this.ctx!.createGain();
          oscGain.gain.setValueAtTime(0, t);
          oscGain.gain.linearRampToValueAtTime(volume * 0.2, t + 0.5);
          oscGain.gain.exponentialRampToValueAtTime(0.01, t + 2.0);
          
          osc.connect(oscGain);
          oscGain.connect(gainNode);
          osc.start(t);
          osc.stop(t + 2.5);
        });
        break;
      }
      case "error": {
        // Dull wooden thud
        const osc = this.ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(60, t);
        osc.frequency.exponentialRampToValueAtTime(20, t + 0.1);
        
        gainNode.gain.setValueAtTime(volume * 0.8, t);
        gainNode.gain.exponentialRampToValueAtTime(0.01, t + 0.15);

        osc.connect(gainNode);
        osc.start(t);
        osc.stop(t + 0.2);
        break;
      }
    }
  }
}
