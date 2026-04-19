'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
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

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [bgmVolume, setBgmVolumeState] = useState<number>(0.3); // Default 30%
  const [sfxVolume, setSfxVolumeState] = useState<number>(0.6); // Default 60%
  
  // Ref to Engine singleton
  const engine = AudioEngine.getInstance();
  const [isBgmActive, setIsBgmActive] = useState(false);

  useEffect(() => {
    // Load saved volume preferences
    const savedBgm = localStorage.getItem('bgmVolume');
    const savedSfx = localStorage.getItem('sfxVolume');
    if (savedBgm !== null) setBgmVolumeState(parseFloat(savedBgm));
    if (savedSfx !== null) setSfxVolumeState(parseFloat(savedSfx));
  }, []);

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
    setIsBgmActive(true);
    engine.playBGM(bgmVolume);
  }, [engine, bgmVolume]);

  const stopBGM = useCallback(() => {
    setIsBgmActive(false);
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
