'use client';

import { use, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { GameProvider } from '@/context/GameContext';
import MapGrid from '@/components/MapGrid';
import Controls from '@/components/Controls';
import ResourceBar from '@/components/ResourceBar';
import SignalMeter from '@/components/SignalMeter';
import RoleIndicator from '@/components/RoleIndicator';
import GameOverModal from '@/components/GameOverModal';
import SignalLog from '@/components/SignalLog';
import type { Role } from '@/lib/types';
import { useGameSync } from '@/hooks/useGameSync';
import { useAudio } from '@/context/AudioContext';
import { useEffect, useRef } from 'react';
import { useGame } from '@/context/GameContext';

function AudioObserver() {
  const { state } = useGame();
  const { playSFX } = useAudio();
  const prevMorale = useRef(state.resources.morale);
  const prevSupplies = useRef(state.resources.supplies);
  const prevSignalsLength = useRef(state.signals.length);
  const prevRadar = useRef(state.isRadarActive);
  const prevPos = useRef(state.playerPos);
  const prevStatus = useRef(state.gameStatus);

  useEffect(() => {
    // Walk
    if (state.playerPos.x !== prevPos.current.x || state.playerPos.y !== prevPos.current.y) {
      playSFX('walk');
    }
    // Supply
    if (state.resources.supplies > prevSupplies.current) {
      playSFX('supply');
    }
    // Hazard
    if (state.resources.morale < prevMorale.current) {
      playSFX('hazard');
    }
    // Signal
    if (state.signals.length > prevSignalsLength.current) {
      playSFX('alert');
    }
    // Terminal
    if (state.isRadarActive && !prevRadar.current) {
      playSFX('terminal');
    }
    // Win
    if (state.gameStatus === 'won' && prevStatus.current !== 'won') {
      playSFX('terminal');
    }
    // Loss
    if (state.gameStatus === 'lost' && prevStatus.current !== 'lost') {
      playSFX('error');
    }

    prevPos.current = state.playerPos;
    prevMorale.current = state.resources.morale;
    prevSupplies.current = state.resources.supplies;
    prevSignalsLength.current = state.signals.length;
    prevRadar.current = state.isRadarActive;
    prevStatus.current = state.gameStatus;
  }, [state, playSFX]);

  return null;
}

function SyncManager() {
  useGameSync(true); // Mounts the receiver EXACTLY ONCE
  const { playBGM, stopBGM } = useAudio();

  useEffect(() => {
    playBGM();
    return () => {
      stopBGM();
    };
  }, [playBGM, stopBGM]);

  return null;
}

function GameContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const router = useRouter();
  const params = use(searchParams);
  
  const roleParam = (params.role as string) || 'leader';
  const role: Role = (['leader', 'scout', 'hoarder'].includes(roleParam)
    ? roleParam
    : 'leader') as Role;

  const roomId = params.room as string;

  // If no room ID, kick back to lobby
  if (!roomId) {
    if (typeof window !== 'undefined') {
      router.push('/');
    }
    return null;
  }

  const isSpecialist = role !== 'leader';

  return (
    <GameProvider role={role} roomId={roomId}>
      <SyncManager />
      <AudioObserver />
      <div className="game-layout">
        {/* Top bar */}
        <RoleIndicator role={role} />
        <ResourceBar />

        {/* Main area */}
        <div className="game-main">
          {/* Sidebar for specialists */}
          {isSpecialist ? (
            <aside className="game-sidebar">
              <SignalMeter />
              <div className="sync-badge">
                <div className="sync-dot" />
                <span>Room: {roomId}</span>
              </div>
            </aside>
          ) : (
            <aside className="game-sidebar">
              <SignalLog />
              <div className="sync-badge mt-auto">
                <div className="sync-dot" />
                <span>Room: {roomId}</span>
              </div>
            </aside>
          )}

          {/* Center: Map */}
          <div className="game-center">
            <MapGrid />
          </div>
        </div>

        {/* Bottom controls */}
        <Controls />

        {/* Modals */}
        <GameOverModal />
      </div>
    </GameProvider>
  );
}

export default function GamePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="map-loading">
          <div className="loading-spinner" />
          <p>Preparing expedition...</p>
        </div>
      }
    >
      <GameContent searchParams={searchParams} />
    </Suspense>
  );
}
