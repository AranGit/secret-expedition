'use client';

import { useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGame } from '@/context/GameContext';
import { getPusherClient } from '@/lib/pusher';
import { getBroadcastSync, type BroadcastSync } from '@/lib/broadcastSync';
import { getRoomChannelName, SYNC_EVENTS, SIGNAL_DURATION } from '@/lib/constants';
import type { Position, Signal, Resources, GameState } from '@/lib/types';

/**
 * Custom hook for real-time game sync.
 * Uses Pusher Presence Channels to track members and handle session teardown.
 */
interface PusherMember {
  id: string;
  info?: { role?: string };
}

interface PusherPresenceChannel {
  members?: { count: number };
  subscribed?: boolean;
}

let globalUnsubscribeTimer: NodeJS.Timeout | null = null;

export function useGameSync(isReceiver = false) {
  const router = useRouter();
  const { state, dispatch, currentRole, roomId } = useGame();
  const syncRef = useRef<BroadcastSync | null>(null);
  const channelName = getRoomChannelName(roomId);

  // Keep a fresh reference to state inside callbacks since they are bound once
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Set up listeners ONLY if this hook instance is the dedicated receiver
  useEffect(() => {
    if (!isReceiver) return;

    const pusher = getPusherClient(currentRole);

    if (pusher) {
      if (globalUnsubscribeTimer) {
        clearTimeout(globalUnsubscribeTimer);
        globalUnsubscribeTimer = null;
      }

      // ─── Pusher Mode (Presence) ───────────────────────
      const channel = pusher.subscribe(channelName);

      const handleMove = (data: Position) => dispatch({ type: 'MOVE_PLAYER', payload: data });
      const handleSignal = (data: Signal) => {
        dispatch({ type: 'PLACE_SIGNAL', payload: data });
        // Auto-remove after duration
        setTimeout(() => {
          dispatch({ type: 'REMOVE_SIGNAL', payload: data.id });
        }, SIGNAL_DURATION);
      };
      const handleResources = (data: Partial<Resources>) => dispatch({ type: 'UPDATE_RESOURCES', payload: data });
      const handleSyncAP = (data: { ap: number }) => dispatch({ type: 'SPEND_AP', payload: stateRef.current.actionPoints - data.ap });
      const handleSyncStateObj = (data: GameState) => dispatch({ type: 'SYNC_STATE', payload: data });
      const handleEndTurnObj = () => dispatch({ type: 'END_TURN' });
      const handleInitGameObj = (data: Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">) => dispatch({ type: 'INIT_GAME', payload: data });
      const handleDecryptSignalObj = (signalId: string) => dispatch({ type: 'DECRYPT_SIGNAL', payload: signalId });

      // ─── Presence Logic: Member Added (Sync Map to joiner) ──
      const handleMemberAdded = (member: PusherMember) => {
        // If someone joins and I am the leader, push my game state to them
        if (currentRole === 'leader' && member?.info?.role !== 'spectator') {
          pusher.channel(channelName)?.trigger(SYNC_EVENTS.SYNC_STATE, stateRef.current);
        }
      };

      // ─── Direct Request Sync ──────────────────────────────
      const handleRequestSyncObj = () => {
        if (currentRole === 'leader') {
          pusher.channel(channelName)?.trigger(SYNC_EVENTS.SYNC_STATE, stateRef.current);
        }
      };
      
      const requestSync = () => {
        if (currentRole !== 'leader') {
          pusher.channel(channelName)?.trigger(SYNC_EVENTS.REQUEST_SYNC, {});
        }
      };

      // ─── Presence Logic: Teardown on Member Removal ───
      const handleMemberRemoved = (member: PusherMember) => {
        // Ignore spectators leaving.
        if (member?.info?.role === 'spectator') {
          return;
        }

        const presenceChannel = channel as unknown as PusherPresenceChannel;
        const memberCount = presenceChannel.members ? presenceChannel.members.count : 0;
        
        if (memberCount >= 1) { // We are still here, but someone left
          alert(`Expedition Aborted: A crew member has lost signal connection.`);
          router.push('/');
        }
      };

      channel.bind(SYNC_EVENTS.MOVE_PLAYER, handleMove);
      channel.bind(SYNC_EVENTS.PLACE_SIGNAL, handleSignal);
      channel.bind(SYNC_EVENTS.UPDATE_RESOURCES, handleResources);
      channel.bind(SYNC_EVENTS.SYNC_AP, handleSyncAP);
      channel.bind(SYNC_EVENTS.SYNC_STATE, handleSyncStateObj);
      channel.bind(SYNC_EVENTS.END_TURN, handleEndTurnObj);
      channel.bind(SYNC_EVENTS.INIT_GAME, handleInitGameObj);
      channel.bind(SYNC_EVENTS.DECRYPT_SIGNAL, handleDecryptSignalObj);
      channel.bind('pusher:member_added', handleMemberAdded);
      channel.bind(SYNC_EVENTS.REQUEST_SYNC, handleRequestSyncObj);
      
      if ((channel as unknown as PusherPresenceChannel).subscribed) {
        requestSync();
      } else {
        channel.bind('pusher:subscription_succeeded', requestSync);
      }
      
      channel.bind('pusher:member_removed', handleMemberRemoved);

      return () => {
        // Prevent duplicate listener leaks
        channel.unbind(SYNC_EVENTS.MOVE_PLAYER, handleMove);
        channel.unbind(SYNC_EVENTS.PLACE_SIGNAL, handleSignal);
        channel.unbind(SYNC_EVENTS.UPDATE_RESOURCES, handleResources);
        channel.unbind(SYNC_EVENTS.SYNC_AP, handleSyncAP);
        channel.unbind(SYNC_EVENTS.SYNC_STATE, handleSyncStateObj);
        channel.unbind(SYNC_EVENTS.END_TURN, handleEndTurnObj);
        channel.unbind(SYNC_EVENTS.INIT_GAME, handleInitGameObj);
        channel.unbind(SYNC_EVENTS.DECRYPT_SIGNAL, handleDecryptSignalObj);
        channel.unbind(SYNC_EVENTS.REQUEST_SYNC, handleRequestSyncObj);
        channel.unbind('pusher:subscription_succeeded', requestSync);
        channel.unbind('pusher:member_added', handleMemberAdded);
        channel.unbind('pusher:member_removed', handleMemberRemoved);
        
        if (globalUnsubscribeTimer) clearTimeout(globalUnsubscribeTimer);
        globalUnsubscribeTimer = setTimeout(() => {
          pusher.unsubscribe(channelName);
        }, 1000);
      };
    } else {
      // ─── BroadcastChannel Fallback ────────────────────
      const sync = getBroadcastSync(channelName);
      syncRef.current = sync;

      const handleMove = (_event: string, data: unknown) => {
        dispatch({ type: 'MOVE_PLAYER', payload: data as Position });
      };

      const handleSignal = (_event: string, data: unknown) => {
        const signal = data as Signal;
        dispatch({ type: 'PLACE_SIGNAL', payload: signal });
        setTimeout(() => {
          dispatch({ type: 'REMOVE_SIGNAL', payload: signal.id });
        }, SIGNAL_DURATION);
      };

      const handleResources = (_event: string, data: unknown) => {
        dispatch({ type: 'UPDATE_RESOURCES', payload: data as Partial<Resources> });
      };

      const handleAP = (_event: string, data: unknown) => {
        const { ap } = data as { ap: number };
        dispatch({ type: 'SPEND_AP', payload: stateRef.current.actionPoints - ap });
      };

      const handleSyncState = (_event: string, data: unknown) => {
        dispatch({ type: 'SYNC_STATE', payload: data as GameState });
      };

      const handleEndTurn = () => {
        dispatch({ type: 'END_TURN' });
      };

      const handleInitGame = (_event: string, data: unknown) => {
        dispatch({ type: 'INIT_GAME', payload: data as Pick<GameState, "map" | "entities" | "exitTile" | "playerPos"> });
      };

      const handleDecryptSignal = (_event: string, data: unknown) => {
        dispatch({ type: 'DECRYPT_SIGNAL', payload: data as string });
      };


      const handleRequestSync = () => {
        if (currentRole === 'leader') {
          sync.trigger(SYNC_EVENTS.SYNC_STATE, stateRef.current);
        }
      };

      sync.on(SYNC_EVENTS.MOVE_PLAYER, handleMove);
      sync.on(SYNC_EVENTS.PLACE_SIGNAL, handleSignal);
      sync.on(SYNC_EVENTS.UPDATE_RESOURCES, handleResources);
      sync.on(SYNC_EVENTS.SYNC_AP, handleAP);
      sync.on(SYNC_EVENTS.SYNC_STATE, handleSyncState);
      sync.on(SYNC_EVENTS.END_TURN, handleEndTurn);
      sync.on(SYNC_EVENTS.INIT_GAME, handleInitGame);
      sync.on(SYNC_EVENTS.DECRYPT_SIGNAL, handleDecryptSignal);
      sync.on(SYNC_EVENTS.REQUEST_SYNC, handleRequestSync);

      // Request sync immediately upon connecting
      if (currentRole !== 'leader') {
        sync.trigger(SYNC_EVENTS.REQUEST_SYNC, {});
      }

      return () => {
        sync.off(SYNC_EVENTS.MOVE_PLAYER, handleMove);
        sync.off(SYNC_EVENTS.PLACE_SIGNAL, handleSignal);
        sync.off(SYNC_EVENTS.UPDATE_RESOURCES, handleResources);
        sync.off(SYNC_EVENTS.SYNC_AP, handleAP);
        sync.off(SYNC_EVENTS.SYNC_STATE, handleSyncState);
        sync.off(SYNC_EVENTS.END_TURN, handleEndTurn);
        sync.off(SYNC_EVENTS.INIT_GAME, handleInitGame);
        sync.off(SYNC_EVENTS.DECRYPT_SIGNAL, handleDecryptSignal);
        sync.off(SYNC_EVENTS.REQUEST_SYNC, handleRequestSync);
      };
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, roomId, channelName, currentRole, isReceiver]);

  // ─── Trigger Functions ──────────────────────────────────────

  const triggerEvent = useCallback(
    (event: string, data: unknown) => {
      const pusher = getPusherClient(currentRole);
      if (pusher) {
        const channel = pusher.channel(channelName);
        channel?.trigger(event, data);
      } else {
        syncRef.current?.trigger(event, data);
      }
    },
    [currentRole, channelName]
  );

  const broadcastMove = useCallback(
    (pos: Position) => {
      triggerEvent(SYNC_EVENTS.MOVE_PLAYER, pos);
    },
    [triggerEvent]
  );

  const broadcastSignal = useCallback(
    (signal: Signal) => {
      triggerEvent(SYNC_EVENTS.PLACE_SIGNAL, signal);
    },
    [triggerEvent]
  );

  const broadcastResources = useCallback(
    (resources: Partial<Resources>) => {
      triggerEvent(SYNC_EVENTS.UPDATE_RESOURCES, resources);
    },
    [triggerEvent]
  );

  const broadcastAP = useCallback(
    (ap: number) => {
      triggerEvent(SYNC_EVENTS.SYNC_AP, { ap });
    },
    [triggerEvent]
  );

  const broadcastEndTurn = useCallback(() => {
    triggerEvent(SYNC_EVENTS.END_TURN, {});
  }, [triggerEvent]);

  const broadcastInitGame = useCallback(
    (mapData: Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">) => {
      triggerEvent(SYNC_EVENTS.INIT_GAME, mapData);
    },
    [triggerEvent]
  );

  return {
    broadcastMove,
    broadcastSignal,
    broadcastResources,
    broadcastAP,
    broadcastEndTurn,
    broadcastInitGame,
    triggerEvent,
    currentRole,
  };
}
