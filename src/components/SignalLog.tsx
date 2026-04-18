'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { useGameSync } from '@/hooks/useGameSync';
import { DECRYPT_COST } from '@/lib/constants';

export default function SignalLog() {
  const { state, dispatch, currentRole } = useGame();
  const { triggerEvent } = useGameSync();

  if (currentRole !== 'leader') return null;

  const canAfford = state.actionPoints >= DECRYPT_COST;

  const handleDecrypt = (signalId: string) => {
    if (!canAfford) return;

    // Locally decrypt and spend AP
    dispatch({ type: 'DECRYPT_SIGNAL', payload: signalId });
    dispatch({ type: 'SPEND_AP', payload: DECRYPT_COST });

    // Tell sync to broadcast that this signal is decrypted (and our new AP)
    triggerEvent('client-decrypt-signal', signalId);
    triggerEvent('client-ap', { ap: state.actionPoints - DECRYPT_COST });
  };

  return (
    <div className="signal-log-container">
      <div className="signal-log-header">
        <h3 className="signal-log-title">Incoming Communications</h3>
        <span className="signal-count">{state.signals.length} Signals</span>
      </div>

      <div className="signal-log-body">
        {state.signals.length === 0 ? (
          <div className="signal-empty">No incoming signals...</div>
        ) : (
          state.signals.map((signal) => (
            <div
              key={signal.id}
              className={`signal-entry ${signal.isDecrypted ? 'signal-decrypted' : 'signal-encrypted'}`}
            >
              <div className="signal-info">
                <span className="signal-sender">{signal.fromRole.toUpperCase()}</span>
                <span className="signal-coords">({signal.x}, {signal.y})</span>
              </div>

              {signal.isDecrypted ? (
                <div className="signal-message">
                  {signal.message}
                </div>
              ) : (
                <div className="signal-action">
                  <span className="signal-hidden">❓ ENCRYPTED DATA</span>
                  <button
                    className="btn-decrypt"
                    onClick={() => handleDecrypt(signal.id)}
                    disabled={!canAfford}
                  >
                    Decrypt ({DECRYPT_COST} AP)
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
