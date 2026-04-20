'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAudio } from '@/context/AudioContext';
import { getPusherClient } from '@/lib/pusher';
import { getBroadcastSync } from '@/lib/broadcastSync';
import { getRoomChannelName, SYNC_EVENTS } from '@/lib/constants';
import type { Role } from '@/lib/types';

export default function Home() {
  const router = useRouter();
  const [roomId, setRoomId] = useState('');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  
  const [occupiedRoles, setOccupiedRoles] = useState<Role[]>([]);
  const [currentRole, setCurrentRole] = useState<Role | 'spectator'>('spectator');
  
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { playSFX } = useAudio();
  
  interface PusherMember {
    info?: { role?: string };
  }
  
  interface PusherPresenceChannel {
    name: string;
    members?: {
      each: (callback: (member: PusherMember) => void) => void;
    };
    trigger: (eventName: string, data: unknown) => void;
  }

  const channelRef = useRef<PusherPresenceChannel | null>(null);
  const isStartingGame = useRef(false);

  const generateRoom = () => {
    playSFX('ping');
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomId(code);
    setIsConnecting(true);
    setActiveRoomId(code);
    setError(null);
  };

  const joinRoom = () => {
    if (roomId.length >= 3) {
      playSFX('ping');
      setIsConnecting(true);
      setActiveRoomId(roomId.toUpperCase());
      setError(null);
    }
  };

  // Main Connection Effect
  useEffect(() => {
    if (!activeRoomId) {
      return;
    }

    // Connect with currently selected role
    const pusher = getPusherClient(currentRole);
    if (!pusher) {
      setTimeout(() => {
        setIsConnecting(false);
        setError("Pusher configuration missing.");
      }, 0);
      return;
    }

    const channelName = getRoomChannelName(activeRoomId);
    
    if (channelRef.current) {
      pusher.unsubscribe(channelRef.current.name);
    }

    const channel = pusher.subscribe(channelName);
    channelRef.current = channel as unknown as PusherPresenceChannel;

    const updateOccupiedRoles = () => {
      const roles: Role[] = [];
      const presenceChannel = channel as unknown as PusherPresenceChannel;
      try {
        if (presenceChannel.members) {
          presenceChannel.members.each((member: PusherMember) => {
            if (member.info?.role && member.info.role !== 'spectator') {
              roles.push(member.info.role as Role);
            }
          });
        }
      } catch {
        // Ignore
      }
      setOccupiedRoles([...new Set(roles)]);
    };

    channel.bind('pusher:subscription_succeeded', () => {
      setIsConnecting(false);
      updateOccupiedRoles();
    });

    channel.bind('pusher:subscription_error', (status: { error?: string }) => {
      setIsConnecting(false);
      setError(`Failed to join: ${status.error || 'Connection refused'}`);
    });

    channel.bind('pusher:member_added', updateOccupiedRoles);
    channel.bind('pusher:member_removed', updateOccupiedRoles);

    // Listen for Start Game broadcast
    channel.bind(SYNC_EVENTS.START_GAME, () => {
      // If we have a real role, launch the game
      if (currentRole !== 'spectator') {
        isStartingGame.current = true;
        router.push(`/game?role=${currentRole}&room=${activeRoomId}`);
      }
    });

    // Broadcast fallback for start game
    const sync = getBroadcastSync(channelName);
    const handleStartGame = () => {
       if (currentRole !== 'spectator') {
         isStartingGame.current = true;
         router.push(`/game?role=${currentRole}&room=${activeRoomId}`);
       }
    };
    sync.on(SYNC_EVENTS.START_GAME, handleStartGame);

    return () => {
      if (pusher && !isStartingGame.current) pusher.unsubscribe(channelName);
      sync.off(SYNC_EVENTS.START_GAME, handleStartGame);
      channelRef.current = null;
    };
  }, [activeRoomId, currentRole, router]);

  const selectRole = (role: Role) => {
    if (activeRoomId && !occupiedRoles.includes(role)) {
      playSFX('ping');
      // Become this role directly (triggers re-connect)
      setCurrentRole(role);
    }
  };

  const cancelRole = () => {
    playSFX('ping');
    setCurrentRole('spectator');
  };

  const cancelRoom = () => {
    playSFX('ping');
    setActiveRoomId(null);
    setOccupiedRoles([]);
    setCurrentRole('spectator');
  };

  const startGame = () => {
    if (currentRole !== 'leader') return;
    
    isStartingGame.current = true;
    
    const pusher = getPusherClient(currentRole);
    if (pusher && channelRef.current) {
      channelRef.current.trigger(SYNC_EVENTS.START_GAME, {});
    } else {
      const sync = getBroadcastSync(getRoomChannelName(activeRoomId!));
      sync.trigger(SYNC_EVENTS.START_GAME, {});
    }
    
    // Start locally too
    router.push(`/game?role=leader&room=${activeRoomId}`);
  };

  const isRoleTaken = (role: Role) => occupiedRoles.includes(role) && currentRole !== role;
  
  // Commander can start ONLY if they are the leader, and at least one other person is ready (i.e. occupiedRoles > 1)
  const canStart = currentRole === 'leader' && occupiedRoles.length > 1;

  return (
    <div className="landing-container">
      <div className="landing-bg-effect" />
      <h1 className="landing-title">Secret Expedition</h1>
      <p className="landing-subtitle">Medieval Dungeon Crawler • Asymmetric Co-op</p>

      <div className="flex justify-center mt-6 mb-2 relative z-10">
        <Link 
          href="/tutorial" 
          onClick={() => playSFX('ping')}
          className="px-6 py-2 border border-amber-700/30 bg-black/40 text-amber-400 text-xs sm:text-sm tracking-widest uppercase hover:bg-amber-500/10 transition-colors shadow-[0_0_10px_rgba(212,164,55,0.05)] rounded flex items-center gap-2"
        >
          <span className="text-lg">📜</span> Quest Scroll
        </Link>
      </div>

      <div className="lobby-container">
        <div className="lobby-section">
          <div className="lobby-header">
            <h2 className="lobby-title">Tavern — Assemble Your Party</h2>
            <p className="lobby-desc">Forge a new quest or join an existing adventure</p>
          </div>

          <div className="room-actions">
            <input
              type="text"
              className="input-room-code"
              placeholder="Enter Quest Code"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              maxLength={8}
              disabled={!!activeRoomId}
            />
            
            {!activeRoomId ? (
              <>
                <button 
                  className="btn-lobby btn-lobby-primary" 
                  onClick={joinRoom} 
                  disabled={roomId.length < 3 || isConnecting}
                >
                  Join Quest
                </button>
                <button className="btn-lobby" onClick={generateRoom} disabled={isConnecting}>
                  Forge Quest
                </button>
              </>
            ) : (
              <button className="btn-lobby" onClick={cancelRoom}>
                Leave Quest
              </button>
            )}
          </div>

          {error && (
            <div className="signal-warning">
              <span className="warning-static">⚠</span>
              <span className="warning-text">{error}</span>
            </div>
          )}

          {activeRoomId && !error && (
            <div className="room-status">
              <span className={`status-dot ${isConnecting ? '' : 'status-dot-active'}`} />
              <span>
                {isConnecting ? 'Summoning party...' : `Tavern: ${activeRoomId} | Heroes: ${occupiedRoles.length}`}
              </span>
            </div>
          )}
        </div>

        <div className={`role-cards transition-opacity duration-500 ${!activeRoomId || isConnecting ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
          {/* Leader Card */}
          <div className={`role-card role-card-leader ${isRoleTaken('leader') ? 'role-card-disabled' : ''} ${currentRole === 'leader' ? 'role-card-selected' : ''}`}>
            {isRoleTaken('leader') && <span className="role-card-taken-badge">Occupied</span>}
            <span className="card-icon">🛡️</span>
            <span className="card-role-name">Knight</span>
            <p className="card-description">
              The brave warrior who leads the party through darkness. You march forward blind, trusting your allies to guide you.
            </p>
            {currentRole === 'leader' ? (
              <button className="btn-role-action btn-cancel" onClick={cancelRole}>Cancel</button>
            ) : (
              <button className="btn-role-action btn-select-leader" onClick={() => selectRole('leader')} disabled={isRoleTaken('leader')}>Claim Role</button>
            )}
          </div>

          {/* Scout Card */}
          <div className={`role-card role-card-scout ${isRoleTaken('scout') ? 'role-card-disabled' : ''} ${currentRole === 'scout' ? 'role-card-selected' : ''}`}>
            {isRoleTaken('scout') && <span className="role-card-taken-badge">Occupied</span>}
            <span className="card-icon">🧙</span>
            <span className="card-role-name">Wizard</span>
            <p className="card-description">
              Your arcane sight reveals deadly traps lurking in the shadows. Warn the Knight before it&apos;s too late.
            </p>
            {currentRole === 'scout' ? (
              <button className="btn-role-action btn-cancel" onClick={cancelRole}>Cancel</button>
            ) : (
              <button className="btn-role-action btn-select-scout" onClick={() => selectRole('scout')} disabled={isRoleTaken('scout')}>Claim Role</button>
            )}
          </div>

          {/* Hoarder Card */}
          <div className={`role-card role-card-hoarder ${isRoleTaken('hoarder') ? 'role-card-disabled' : ''} ${currentRole === 'hoarder' ? 'role-card-selected' : ''}`}>
            {isRoleTaken('hoarder') && <span className="role-card-taken-badge">Occupied</span>}
            <span className="card-icon">🗡️</span>
            <span className="card-role-name">Rogue</span>
            <p className="card-description">
              Your keen eyes spot hidden treasure chests. Guide the Knight to riches before the torchlight fades.
            </p>
            {currentRole === 'hoarder' ? (
              <button className="btn-role-action btn-cancel" onClick={cancelRole}>Cancel</button>
            ) : (
              <button className="btn-role-action btn-select-hoarder" onClick={() => selectRole('hoarder')} disabled={isRoleTaken('hoarder')}>Claim Role</button>
            )}
          </div>
        </div>

        {/* Start Game Controls */}
        {currentRole === 'leader' && (
           <div className="host-controls">
             <button 
               className={`btn-start-game ${canStart ? 'ready' : ''}`}
               onClick={startGame}
               disabled={!canStart}
             >
                {canStart ? 'Begin the Quest! ⚔️' : 'Awaiting party members...'}
             </button>
           </div>
        )}

        {currentRole !== 'leader' && currentRole !== 'spectator' && (
           <div className="host-controls">
             <div className="ready-status">
               <span className="ready-icon">✓</span>
                Ready! Awaiting the Knight...
             </div>
           </div>
        )}
      </div>
    </div>
  );
}
