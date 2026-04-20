'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { AudioEngine, type SFXType } from '@/lib/AudioEngine';

interface AudioContextValue {
  bgmVolume: number;
  sfxVolume: number;
  setBgmVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  playSFX: (type: SFXType) => void;
  playBGM: () => void;
  stopBGM: () => void;
}

export const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [bgmVolume, setBgmVolumeState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bgmVolume');
      return saved !== null ? parseFloat(saved) : 0.3;
    }
    return 0.3;
  });
  const [sfxVolume, setSfxVolumeState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sfxVolume');
      return saved !== null ? parseFloat(saved) : 0.6;
    }
    return 0.6;
  });
  
  // Ref to Engine singleton
  const engine = AudioEngine.getInstance();

  const setBgmVolume = useCallback((vol: number) => {
    setBgmVolumeState(vol);
    localStorage.setItem('bgmVolume', vol.toString());
    engine.updateBGMVolume(vol);
  }, [engine]);

  const setSfxVolume = useCallback((vol: number) => {
    setSfxVolumeState(vol);
    localStorage.setItem('sfxVolume', vol.toString());
  }, []);

  const playSFX = useCallback((type: SFXType) => {
    engine.playSFX(type, sfxVolume);
  }, [engine, sfxVolume]);

  const playBGM = useCallback(() => {
    engine.playBGM(bgmVolume);
  }, [engine, bgmVolume]);

  const stopBGM = useCallback(() => {
    engine.stopBGM();
  }, [engine]);

  return (
    <AudioContext.Provider
      value={{
        bgmVolume,
        sfxVolume,
        setBgmVolume,
        setSfxVolume,
        playSFX,
        playBGM,
        stopBGM,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return ctx;
}
