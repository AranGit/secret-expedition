'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';

export default function ResourceBar() {
  const { state } = useGame();
  const { oxygen, supplies, morale } = state.resources;

  return (
    <div className="resource-bar" id="resource-bar">
      <ResourceGauge
        label="Torch Light"
        value={oxygen}
        max={100}
        colorClass="resource-oxygen"
        icon="🔥"
      />
      <ResourceGauge
        label="Gold"
        value={supplies}
        max={100}
        colorClass="resource-supplies"
        icon="💰"
      />
      <ResourceGauge
        label="Courage"
        value={morale}
        max={100}
        colorClass="resource-morale"
        icon="🛡️"
      />
      <div className="turn-counter">
        <span className="turn-label">Turn</span>
        <span className="turn-value">{state.turn}</span>
      </div>
    </div>
  );
}

function ResourceGauge({
  label,
  value,
  max,
  colorClass,
  icon,
}: {
  label: string;
  value: number;
  max: number;
  colorClass: string;
  icon: string;
}) {
  const pct = Math.round((value / max) * 100);
  const isLow = pct < 30;

  return (
    <div className={`resource-gauge ${colorClass} ${isLow ? 'resource-low' : ''}`}>
      <div className="resource-header">
        <span className="resource-icon">{icon}</span>
        <span className="resource-label">{label}</span>
        <span className="resource-value">{value}</span>
      </div>
      <div className="resource-track">
        <div
          className="resource-fill"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
