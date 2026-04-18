'use client';

import React from 'react';
import { useGame } from '@/context/GameContext';
import { useGameSync } from '@/hooks/useGameSync';

export default function GameOverModal() {
  const { state, initGame, currentRole } = useGame();
  const { broadcastInitGame } = useGameSync();

  if (state.gameStatus === 'playing') return null;

  const isWin = state.gameStatus === 'won';

  const handleRestart = () => {
    if (currentRole === 'leader') {
      const newMapData = initGame();
      broadcastInitGame(newMapData);
    } else {
      alert('Only the Commander can authorize a new expedition.');
    }
  };

  return (
    <div className="modal-backdrop" id="game-over-modal">
      <div className={`modal-content ${isWin ? 'modal-win' : 'modal-lose'}`}>
        <div className="modal-icon">
          {isWin ? '🏆' : '💀'}
        </div>
        <h2 className="modal-title">
          {isWin ? 'EXPEDITION COMPLETE' : 'EXPEDITION FAILED'}
        </h2>
        <p className="modal-subtitle">
          {isWin
            ? 'Your team reached the exit safely!'
            : 'Your team ran out of oxygen...'}
        </p>

        <div className="modal-stats">
          <div className="stat-row">
            <span className="stat-label">Turns Survived</span>
            <span className="stat-value">{state.turn}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Oxygen Remaining</span>
            <span className="stat-value">{state.resources.oxygen}%</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Supplies Collected</span>
            <span className="stat-value">{state.resources.supplies}</span>
          </div>
          <div className="stat-row">
            <span className="stat-label">Team Morale</span>
            <span className="stat-value">{state.resources.morale}%</span>
          </div>
        </div>

        <button
          className="btn-restart"
          onClick={handleRestart}
          id="btn-restart"
        >
          New Expedition ⟳
        </button>
      </div>
    </div>
  );
}
