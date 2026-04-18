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

function SyncManager() {
  useGameSync(true); // Mounts the receiver EXACTLY ONCE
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
