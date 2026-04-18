import type { RolePermissions, Role } from './types';

// ─── Map ─────────────────────────────────────────────────────
export const MAP_SIZE = 12;

// ─── Action Point Economy ────────────────────────────────────
export const MAX_AP = 10;
export const MOVE_COST = 2;
export const PING_COST = 1;
export const DECRYPT_COST = 1;
export const SCAN_COST = 3;

// ─── Signal ──────────────────────────────────────────────────
export const SIGNAL_DURATION = 5000; // ms - how long a ping stays visible
export const SIGNAL_INTERFERENCE_THRESHOLD = 70; // below this %, show ghost area

// ─── Resources ───────────────────────────────────────────────
export const INITIAL_OXYGEN = 100;
export const INITIAL_SUPPLIES = 50;
export const INITIAL_MORALE = 75;

export const OXYGEN_MOVE_COST = 2;
export const SUPPLY_PICKUP_AMOUNT = 20;
export const MORALE_HAZARD_PENALTY = 10;
export const MORALE_SUPPLY_BOOST = 5;

// ─── Entities ────────────────────────────────────────────────
export const HAZARD_COUNT_MIN = 4;
export const HAZARD_COUNT_MAX = 6;
export const SUPPLY_COUNT_MIN = 3;
export const SUPPLY_COUNT_MAX = 5;

// ─── Role Permissions ────────────────────────────────────────
export const ROLE_PERMISSIONS: Record<Role, RolePermissions> = {
  leader: { canMove: true, seeHazards: false, seeSupplies: false },
  scout: { canMove: false, seeHazards: true, seeSupplies: false },
  hoarder: { canMove: false, seeHazards: false, seeSupplies: true },
};

// ─── Role Styling ────────────────────────────────────────────
export const ROLE_COLORS: Record<Role, { primary: string; glow: string; label: string }> = {
  leader: { primary: '#00e5ff', glow: 'rgba(0,229,255,0.4)', label: 'Commander' },
  scout: { primary: '#ff1744', glow: 'rgba(255,23,68,0.4)', label: 'Scout' },
  hoarder: { primary: '#ffd740', glow: 'rgba(255,215,64,0.4)', label: 'Hoarder' },
};

// ─── Quick Signal Messages ───────────────────────────────────
export const QUICK_SIGNALS = [
  { id: 'danger-left', message: '⚠️ Danger Left!', icon: '←' },
  { id: 'danger-right', message: '⚠️ Danger Right!', icon: '→' },
  { id: 'danger-ahead', message: '⚠️ Danger Ahead!', icon: '↑' },
  { id: 'supplies-found', message: '💰 Supplies Found!', icon: '◆' },
  { id: 'go-north', message: '🧭 Go North!', icon: '↑' },
  { id: 'go-south', message: '🧭 Go South!', icon: '↓' },
  { id: 'stop', message: '🛑 Stop!', icon: '■' },
  { id: 'exit-near', message: '🚪 Exit Nearby!', icon: '★' },
];

// ─── Pusher ──────────────────────────────────────────────────
export const PUSHER_CHANNEL_PREFIX = 'presence-secret-expedition';
export const getRoomChannelName = (roomId: string) => `${PUSHER_CHANNEL_PREFIX}-${roomId}`;

export const SYNC_EVENTS = {
  MOVE_PLAYER: 'client-move',
  PLACE_SIGNAL: 'client-signal',
  DECRYPT_SIGNAL: 'client-decrypt-signal',
  UPDATE_RESOURCES: 'client-resources',
  SYNC_AP: 'client-ap',
  SYNC_STATE: 'client-sync-state',
  END_TURN: 'client-end-turn',
  INIT_GAME: 'client-init-game',
  START_GAME: 'client-start-game',
  REQUEST_SYNC: 'client-request-sync',
} as const;
