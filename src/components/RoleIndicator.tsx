'use client';

import React from 'react';
import { ROLE_COLORS } from '@/lib/constants';
import type { Role } from '@/lib/types';

const ROLE_ICONS: Record<Role, string> = {
  leader: '🛡️',
  scout: '🧙',
  hoarder: '🗡️',
};

const ROLE_DESCRIPTIONS: Record<Role, string> = {
  leader: 'Navigate the team to the exit',
  scout: 'Detect and report hazards',
  hoarder: 'Locate supply caches',
};

export default function RoleIndicator({ role }: { role: Role }) {
  const colors = ROLE_COLORS[role];

  return (
    <div
      className="role-indicator"
      style={{
        '--role-color': colors.primary,
        '--role-glow': colors.glow,
      } as React.CSSProperties}
      id="role-indicator"
    >
      <span className="role-icon">{ROLE_ICONS[role]}</span>
      <div className="role-info">
        <span className="role-name">{colors.label}</span>
        <span className="role-desc">{ROLE_DESCRIPTIONS[role]}</span>
      </div>
      <div className="role-badge-glow" />
    </div>
  );
}
