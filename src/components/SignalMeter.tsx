'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';

export default function SignalMeter() {
  const { state } = useGame();
  const { signalStrength } = state;

  const getColor = () => {
    if (signalStrength > 70) return 'signal-strong';
    if (signalStrength > 40) return 'signal-medium';
    return 'signal-weak';
  };

  const bars = 10;
  const activeBars = Math.ceil((signalStrength / 100) * bars);

  return (
    <div className="signal-meter" id="signal-meter">
      <div className="signal-header">
        <span className="signal-label">🪶 Raven Link</span>
        <span className={`signal-pct ${getColor()}`}>{signalStrength}%</span>
      </div>
      <div className="signal-bars">
        {Array.from({ length: bars }).map((_, i) => (
          <div
            key={i}
            className={`signal-bar ${i < activeBars ? getColor() : 'signal-inactive'}`}
            style={{ height: `${(i + 1) * 10}%` }}
          />
        ))}
      </div>
      {signalStrength < 70 && (
        <div className="signal-warning">
          <span className="warning-static">▓▒░</span>
          <span className="warning-text">Ravens lost in the storm</span>
        </div>
      )}
    </div>
  );
}
