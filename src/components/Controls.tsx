'use client';

import React, { useCallback } from 'react';
import { useGame } from '@/context/GameContext';
import { useGameSync } from '@/hooks/useGameSync';
import { useAudio } from '@/context/AudioContext';
import {
  MOVE_COST,
  SCAN_COST,
  QUICK_SIGNALS,
  SIGNAL_DURATION,
  MAP_SIZE,
} from '@/lib/constants';
import type { Position, Signal, Role } from '@/lib/types';

export default function Controls() {
  const { state, dispatch, currentRole, permissions } = useGame();
  const { broadcastMove, broadcastSignal, broadcastAP, broadcastEndTurn } = useGameSync();
  const { playSFX } = useAudio();

  const canAfford = (cost: number) => state.actionPoints >= cost;

  // ─── Leader Controls ────────────────────────────────────────

  const movePlayer = useCallback(
    (dx: number, dy: number) => {
      if (!permissions.canMove) return;
      if (!canAfford(MOVE_COST)) {
        playSFX('error');
        return;
      }
      if (state.gameStatus !== 'playing') return;

      const newPos: Position = {
        x: Math.max(0, Math.min(MAP_SIZE - 1, state.playerPos.x + dx)),
        y: Math.max(0, Math.min(MAP_SIZE - 1, state.playerPos.y + dy)),
      };

      // Check wall collision
      if (state.map[newPos.y]?.[newPos.x] === 'wall') {
        playSFX('error');
        return;
      }

      // Apply locally
      dispatch({ type: 'MOVE_PLAYER', payload: newPos });
      dispatch({ type: 'SPEND_AP', payload: MOVE_COST });

      // Broadcast to other tabs
      broadcastMove(newPos);
      broadcastAP(state.actionPoints - MOVE_COST);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.playerPos, state.actionPoints, state.map, state.gameStatus, permissions.canMove]
  );

  const endTurn = useCallback(() => {
    dispatch({ type: 'END_TURN' });
    broadcastEndTurn();
  }, [dispatch, broadcastEndTurn]);

  // ─── Specialist Controls ────────────────────────────────────

  const sendQuickSignal = useCallback(
    (sig: { message: string; cost: number }) => {
      if (!canAfford(sig.cost)) {
        playSFX('error');
        return;
      }
      if (state.gameStatus !== 'playing') return;

      const signal: Signal = {
        id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        x: state.playerPos.x,
        y: state.playerPos.y,
        message: sig.message,
        fromRole: currentRole,
        timestamp: Date.now(),
        isDecrypted: sig.cost === 0 ? true : undefined,
      };

      dispatch({ type: 'PLACE_SIGNAL', payload: signal });
      dispatch({ type: 'SPEND_AP', payload: sig.cost });

      broadcastSignal(signal);
      broadcastAP(state.actionPoints - sig.cost);

      // Auto-remove after duration
      setTimeout(() => {
        dispatch({ type: 'REMOVE_SIGNAL', payload: signal.id });
      }, SIGNAL_DURATION);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.playerPos, state.actionPoints, state.gameStatus, currentRole]
  );

  const deepScan = useCallback(() => {
    if (!canAfford(SCAN_COST)) {
      playSFX('error');
      return;
    }
    if (state.gameStatus !== 'playing') return;

    dispatch({ type: 'SPEND_AP', payload: SCAN_COST });
    // Temporarily boost signal strength
    dispatch({ type: 'SET_SIGNAL_STRENGTH', payload: 100 });
    broadcastAP(state.actionPoints - SCAN_COST);

    // Decay back after 3 seconds
    setTimeout(() => {
      dispatch({
        type: 'SET_SIGNAL_STRENGTH',
        payload: Math.max(30, state.signalStrength),
      });
    }, 3000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.actionPoints, state.signalStrength, state.gameStatus]);

  // ─── Keyboard Controls (Leader) ─────────────────────────────

  React.useEffect(() => {
    if (!permissions.canMove) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          e.preventDefault();
          movePlayer(0, -1);
          break;
        case 'ArrowDown':
        case 's':
          e.preventDefault();
          movePlayer(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
          e.preventDefault();
          movePlayer(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
          e.preventDefault();
          movePlayer(1, 0);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [permissions.canMove, movePlayer]);

  // ─── Render ─────────────────────────────────────────────────

  if (state.gameStatus !== 'playing') return null;

  return (
    <div className="controls-container" id="controls">
      {/* AP Display */}
      <div className="ap-display">
        <span className="ap-label">AP</span>
        <div className="ap-pips">
          {Array.from({ length: state.maxActionPoints }).map((_, i) => (
            <div
              key={i}
              className={`ap-pip ${i < state.actionPoints ? 'ap-pip-active' : 'ap-pip-spent'}`}
            />
          ))}
        </div>
        <span className="ap-count">{state.actionPoints}/{state.maxActionPoints}</span>
      </div>

      {permissions.canMove ? (
        <LeaderControls
          movePlayer={movePlayer}
          endTurn={endTurn}
          canAfford={canAfford}
        />
      ) : (
        <SpecialistControls
          sendQuickSignal={sendQuickSignal}
          deepScan={deepScan}
          canAfford={canAfford}
          currentRole={currentRole}
        />
      )}
    </div>
  );
}

// ─── Sub-Components ──────────────────────────────────────────

function LeaderControls({
  movePlayer,
  endTurn,
  canAfford,
}: {
  movePlayer: (dx: number, dy: number) => void;
  endTurn: () => void;
  canAfford: (cost: number) => boolean;
}) {
  const disabled = !canAfford(MOVE_COST);

  return (
    <div className="leader-controls">
      <div className="dpad">
        <button
          className="dpad-btn dpad-up"
          onClick={() => movePlayer(0, -1)}
          disabled={disabled}
          aria-label="Move up"
          id="btn-move-up"
        >
          ↑
        </button>
        <div className="dpad-mid-row">
          <button
            className="dpad-btn dpad-left"
            onClick={() => movePlayer(-1, 0)}
            disabled={disabled}
            aria-label="Move left"
            id="btn-move-left"
          >
            ←
          </button>
          <div className="dpad-center">
            <span className="dpad-cost">{MOVE_COST}AP</span>
          </div>
          <button
            className="dpad-btn dpad-right"
            onClick={() => movePlayer(1, 0)}
            disabled={disabled}
            aria-label="Move right"
            id="btn-move-right"
          >
            →
          </button>
        </div>
        <button
          className="dpad-btn dpad-down"
          onClick={() => movePlayer(0, 1)}
          disabled={disabled}
          aria-label="Move down"
          id="btn-move-down"
        >
          ↓
        </button>
      </div>

      <button
        className="btn-end-turn"
        onClick={endTurn}
        id="btn-end-turn"
      >
        End Turn ⟳
      </button>
    </div>
  );
}

function SpecialistControls({
  sendQuickSignal,
  deepScan,
  canAfford,
  currentRole,
}: {
  sendQuickSignal: (sig: { message: string; cost: number }) => void;
  deepScan: () => void;
  canAfford: (cost: number) => boolean;
  currentRole: Role;
}) {
  const { state } = useGame();

  const socialSignals = QUICK_SIGNALS.common.filter(s => s.cost === 0);
  const tacticalCommon = QUICK_SIGNALS.common.filter(s => s.cost > 0);
  const roleSignals = currentRole === 'scout' ? QUICK_SIGNALS.scout
    : currentRole === 'hoarder' ? QUICK_SIGNALS.hoarder
    : [];
  const tacticalSignals = [...roleSignals, ...tacticalCommon];

  // Calculate radar direction
  const getRadarDirection = () => {
    const dx = state.exitTile.x - state.playerPos.x;
    const dy = state.exitTile.y - state.playerPos.y;
    let dir = '';
    if (dy < 0) dir += 'North';
    if (dy > 0) dir += 'South';
    if (dx > 0) dir += (dir ? '-' : '') + 'East';
    if (dx < 0) dir += (dir ? '-' : '') + 'West';
    return dir || 'Arrived';
  };

  const renderSignalButton = (sig: { id: string; message: string; icon: string; cost: number }) => (
    <button
      key={sig.id}
      className={`signal-btn signal-btn-${currentRole}`}
      onClick={() => sendQuickSignal(sig)}
      disabled={!canAfford(sig.cost)}
      title={`${sig.message} (${sig.cost} AP)`}
      id={`btn-signal-${sig.id}`}
    >
      <span className="signal-btn-icon">{sig.icon}</span>
      <span className="signal-btn-label">
        {sig.message.replace(sig.icon + ' ', '')} 
        <span className="signal-cost"> {sig.cost > 0 ? `[${sig.cost} AP]` : '[Free]'}</span>
      </span>
    </button>
  );

  return (
    <div className="specialist-controls">
      {/* Radar Module */}
      <div className={`radar-module ${state.isRadarActive ? 'radar-active' : 'radar-inactive'}`}>
        <h3 className="signals-title">Nav-Radar Status</h3>
        {state.isRadarActive ? (
          <div className="radar-display">
            <span className="radar-icon pulse">📡</span>
            <span className="radar-text">Target Direction: <strong className="radar-dir">{getRadarDirection()}</strong></span>
          </div>
        ) : (
          <div className="radar-display offline">
            <span className="radar-icon">🔌</span>
            <span className="radar-text">Offline. Locate Data Terminal.</span>
          </div>
        )}
      </div>

      {/* Social Comms — Free */}
      <div className="quick-signals">
        <h3 className="signals-title">Social Comms <span className="signals-badge signals-badge-free">FREE</span></h3>
        <div className="signals-grid">
          {socialSignals.map(renderSignalButton)}
        </div>
      </div>

      {/* Tactical Intel — Costs AP */}
      <div className="quick-signals">
        <h3 className="signals-title">Tactical Intel <span className="signals-badge signals-badge-cost">AP</span></h3>
        <div className="signals-grid">
          {tacticalSignals.map(renderSignalButton)}
        </div>
      </div>

      <button
        className="btn-deep-scan"
        onClick={deepScan}
        disabled={!canAfford(SCAN_COST)}
        title={`Deep Scan — Boost signal clarity (${SCAN_COST} AP)`}
        id="btn-deep-scan"
      >
        <span className="scan-icon">📡</span>
        Deep Scan ({SCAN_COST} AP)
      </button>
    </div>
  );
}
