'use client';

import React, { useState } from 'react';
import { useAudio } from '@/context/AudioContext';

export function AudioSettings() {
  const { bgmVolume, sfxVolume, setBgmVolume, setSfxVolume, playSFX } = useAudio();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 bg-[#0A1120] border border-cyan-500/30 rounded-full flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 shadow-[0_0_10px_rgba(0,229,255,0.1)] transition-colors focus:outline-none"
        title="Audio Settings"
      >
        <span className="text-lg">🔊</span>
      </button>

      {/* Pop-up Panel */}
      {isOpen && (
        <div className="absolute bottom-14 right-0 w-48 bg-[#050B14] border border-cyan-500/50 rounded-lg p-4 shadow-xl z-50">
          <h3 className="text-xs text-cyan-500 font-bold tracking-widest uppercase mb-4 border-b border-cyan-500/30 pb-2">
            Audio Settings
          </h3>
          
          <div className="space-y-4">
            {/* BGM Volume */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Music</span>
                <span>{Math.round(bgmVolume * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={bgmVolume}
                onChange={(e) => setBgmVolume(parseFloat(e.target.value))}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            {/* SFX Volume */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>SFX</span>
                <span>{Math.round(sfxVolume * 100)}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05"
                value={sfxVolume}
                onChange={(e) => {
                  setSfxVolume(parseFloat(e.target.value));
                }}
                onMouseUp={() => playSFX('ping')} // Test sound
                onTouchEnd={() => playSFX('ping')} // Test sound mobile
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
