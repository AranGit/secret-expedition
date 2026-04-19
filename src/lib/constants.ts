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
export const AUTO_DECRYPT_THRESHOLD = 85;

// ─── Resources ───────────────────────────────────────────────
export const INITIAL_OXYGEN = 100;
export const INITIAL_SUPPLIES = 50;
export const INITIAL_MORALE = 75;

export const OXYGEN_MOVE_COST = 2;
export const PANIC_OXYGEN_MOVE_COST = 4; // Double oxygen drain during panic
export const MORALE_PANIC_THRESHOLD = 0; // Trigger panic breathing

export const MORALE_CRITICAL_THRESHOLD = 20; // Trigger AP penalty
export const CRITICAL_AP_RESTORE = 7; // AP restored if morale < 20

export const SUPPLY_PICKUP_AMOUNT = 20;
export const MORALE_HAZARD_PENALTY = 10;
export const MORALE_SUPPLY_BOOST = 5;

// ─── Entities ────────────────────────────────────────────────
export const HAZARD_COUNT_MIN = 4;
export const HAZARD_COUNT_MAX = 6;
export const HAZARD_SPREAD_CHANCE = 0.15; // 15% chance per turn per hazard to spread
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
export interface QuickSignalDef {
  id: string;
  message: string;
  icon: string;
  cost: number;
}

export const QUICK_SIGNALS: Record<'common' | 'scout' | 'hoarder', QuickSignalDef[]> = {
  common: [
    { id: 'wait', message: '✋ Wait...', icon: '✋', cost: 0 },
    { id: 'roger', message: '✅ Roger!', icon: '✅', cost: 0 },
    { id: 'negative', message: '❌ Negative!', icon: '❌', cost: 0 },
    { id: 'nice', message: '👍 Nice!', icon: '👍', cost: 0 },
    { id: 'go-north', message: '🧭 Go North!', icon: '↑', cost: 1 },
    { id: 'go-south', message: '🧭 Go South!', icon: '↓', cost: 1 },
    { id: 'go-east', message: '🧭 Go East!', icon: '→', cost: 1 },
    { id: 'go-west', message: '🧭 Go West!', icon: '←', cost: 1 },
    { id: 'exit-near', message: '🚪 Exit Nearby!', icon: '★', cost: 1 },
  ],
  scout: [
    { id: 'danger-ahead', message: '⚠️ Danger Ahead!', icon: '↑', cost: 1 },
    { id: 'danger-behind', message: '⚠️ Danger Behind!', icon: '↓', cost: 1 },
    { id: 'danger-left', message: '⚠️ Danger Left!', icon: '←', cost: 1 },
    { id: 'danger-right', message: '⚠️ Danger Right!', icon: '→', cost: 1 },
  ],
  hoarder: [
    { id: 'supplies-near', message: '💰 Supplies Nearby!', icon: '◆', cost: 1 },
    { id: 'supplies-ahead', message: '💰 Supplies Ahead!', icon: '↑', cost: 1 },
    { id: 'supplies-left', message: '💰 Supplies Left!', icon: '←', cost: 1 },
    { id: 'supplies-right', message: '💰 Supplies Right!', icon: '→', cost: 1 },
  ],
};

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
