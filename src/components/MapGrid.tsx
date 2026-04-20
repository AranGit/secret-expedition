'use client';

import React, { useMemo } from 'react';
import { useGame } from '@/context/GameContext';
import { SIGNAL_INTERFERENCE_THRESHOLD, MAP_SIZE } from '@/lib/constants';
import type { Entity, Signal } from '@/lib/types';

export default function MapGrid() {
  const { state, permissions, currentRole } = useGame();
  const { map, entities, playerPos, exitTile, signals, signalStrength } = state;

  // Filter entities based on role permissions
  const visibleEntities = useMemo(() => {
    return entities.filter((e) => {
      if (e.type === 'terminal' && currentRole !== 'leader') return true;
      if (e.type === 'hazard' && permissions.seeHazards) return true;
      if (e.type === 'supply' && permissions.seeSupplies) return true;
      return false;
    });
  }, [entities, permissions, currentRole]);

  const isInterferenceActive = signalStrength < SIGNAL_INTERFERENCE_THRESHOLD;

  if (map.length === 0) {
    return (
      <div className="map-loading">
        <div className="loading-spinner" />
        <p>Generating expedition map...</p>
      </div>
    );
  }

  return (
    <div className="map-container" id="map-grid">
      <div
        className="map-grid"
        style={{
          gridTemplateColumns: `repeat(${MAP_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${MAP_SIZE}, 1fr)`,
        }}
      >
        {map.map((row, y) =>
          row.map((tile, x) => {
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const isExit = exitTile.x === x && exitTile.y === y;
            const entity = visibleEntities.find((e) => e.x === x && e.y === y);
            const signal = signals.find((s) => s.x === x && s.y === y);
            
            const distToPlayer = Math.abs(playerPos.x - x) + Math.abs(playerPos.y - y);
            const isExitVisible = isExit && currentRole !== 'leader' && state.isRadarActive && distToPlayer <= 3;
            
            const ghostEntities = isInterferenceActive
              ? getGhostEntities(visibleEntities, x, y)
              : [];
            
            const perceivedTile = (tile === 'exit' && !isExitVisible) ? 'floor' : tile;

            return (
              <div
                key={`${x}-${y}`}
                className={`tile tile-${perceivedTile} ${isPlayer ? 'tile-player' : ''} ${
                  isExitVisible ? 'tile-exit-visible' : ''
                }`}
                data-x={x}
                data-y={y}
              >
                {/* Player token */}
                {isPlayer && (
                  <div className="player-token" title="Your team">
                    <div className="player-pulse" />
                    <span className="player-icon">◆</span>
                  </div>
                )}

                {/* Exit marker */}
                {isExitVisible && (
                  <div className="exit-marker" title="Exit">
                    <span className="exit-icon">★</span>
                  </div>
                )}

                {/* Entity overlay (role-filtered) */}
                {entity && !isInterferenceActive && (
                  <EntityOverlay entity={entity} />
                )}

                {/* Ghost area when signal is weak. Hidden on walls to not spoil map. */}
                {ghostEntities.length > 0 && isInterferenceActive && tile !== 'wall' && (
                  <div className="ghost-overlay" title="Signal interference — approximate position">
                    <span className="ghost-icon">?</span>
                  </div>
                )}

                {/* Signal pings from specialists */}
                {signal && (
                  <SignalPing signal={signal} currentRole={currentRole as string} />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ─── Sub-Components ──────────────────────────────────────────

function EntityOverlay({ entity }: { entity: Entity }) {
  const isHazard = entity.type === 'hazard';
  const isTerminal = entity.type === 'terminal';
  
  return (
    <div
      className={`entity-overlay ${isHazard ? 'entity-hazard' : isTerminal ? 'entity-terminal' : 'entity-supply'}`}
      title={isHazard ? 'Hazard detected' : isTerminal ? 'Data Terminal' : 'Supply cache'}
    >
      <span className="entity-icon">{isHazard ? '☠' : isTerminal ? '📡' : '◈'}</span>
    </div>
  );
}

function SignalPing({ signal, currentRole }: { signal: Signal; currentRole: string }) {
  const isEncrypted = currentRole === 'leader' && !signal.isDecrypted;

  return (
    <div className={`signal-ping ${isEncrypted ? 'signal-encrypted' : ''}`} title={isEncrypted ? 'Encrypted Signal' : signal.message}>
      <div className="ping-wave" />
      <div className="ping-wave ping-wave-delay" />
      <span className="ping-message">{isEncrypted ? '❓' : signal.message.charAt(0)}</span>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────

/**
 * When signal is weak, entities show as a 3x3 ghost area.
 * This checks if (x, y) falls within any entity's ghost radius.
 */
function getGhostEntities(entities: Entity[], x: number, y: number): Entity[] {
  return entities.filter(
    (e) => Math.abs(e.x - x) <= 1 && Math.abs(e.y - y) <= 1
  );
}
