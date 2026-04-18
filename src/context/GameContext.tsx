import React, { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import type { GameState, GameAction, Role, RolePermissions } from '@/lib/types';
import { generateMap } from '@/lib/mapGenerator';
import {
  MAX_AP,
  INITIAL_OXYGEN,
  INITIAL_SUPPLIES,
  INITIAL_MORALE,
  ROLE_PERMISSIONS,
  OXYGEN_MOVE_COST,
  SUPPLY_PICKUP_AMOUNT,
  MORALE_HAZARD_PENALTY,
  MORALE_SUPPLY_BOOST,
} from '@/lib/constants';

// ─── Initial State ───────────────────────────────────────────

const initialState: GameState = {
  map: [],
  entities: [],
  playerPos: { x: 1, y: 1 },
  exitTile: { x: 10, y: 10 }, // Updated for 12x12
  resources: {
    oxygen: INITIAL_OXYGEN,
    supplies: INITIAL_SUPPLIES,
    morale: INITIAL_MORALE,
  },
  actionPoints: MAX_AP,
  maxActionPoints: MAX_AP,
  signalStrength: 85,
  signals: [],
  turn: 1,
  gameStatus: 'playing',
};

// ─── Reducer ─────────────────────────────────────────────────

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'INIT_GAME': {
      return {
        ...initialState,
        map: action.payload.map,
        entities: action.payload.entities,
        exitTile: action.payload.exitTile,
        playerPos: action.payload.playerPos,
        actionPoints: MAX_AP,
        gameStatus: 'playing',
      };
    }

    case 'MOVE_PLAYER': {
      const newPos = action.payload;

      // Check if player reached exit
      const reachedExit =
        newPos.x === state.exitTile.x && newPos.y === state.exitTile.y;

      // Check for entity interactions
      const hitHazard = state.entities.find(
        (e) => e.type === 'hazard' && e.x === newPos.x && e.y === newPos.y
      );
      const hitSupply = state.entities.find(
        (e) => e.type === 'supply' && e.x === newPos.x && e.y === newPos.y
      );

      // Update resources
      const newResources = { ...state.resources };
      newResources.oxygen = Math.max(0, newResources.oxygen - OXYGEN_MOVE_COST);

      if (hitHazard) {
        newResources.morale = Math.max(0, newResources.morale - MORALE_HAZARD_PENALTY);
      }
      if (hitSupply) {
        newResources.supplies = Math.min(100, newResources.supplies + SUPPLY_PICKUP_AMOUNT);
        newResources.morale = Math.min(100, newResources.morale + MORALE_SUPPLY_BOOST);
      }

      // Remove collected supplies
      const newEntities = hitSupply
        ? state.entities.filter((e) => e.id !== hitSupply.id)
        : state.entities;

      // Check loss condition
      const isLost = newResources.oxygen <= 0;

      return {
        ...state,
        playerPos: newPos,
        resources: newResources,
        entities: newEntities,
        gameStatus: reachedExit ? 'won' : isLost ? 'lost' : state.gameStatus,
      };
    }

    case 'PLACE_SIGNAL': {
      // Prevent duplicates by checking ID
      if (state.signals.some((s) => s.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        signals: [...state.signals, action.payload],
      };
    }

    case 'REMOVE_SIGNAL': {
      return {
        ...state,
        signals: state.signals.filter((s) => s.id !== action.payload),
      };
    }

    case 'DECRYPT_SIGNAL': {
      return {
        ...state,
        signals: state.signals.map((s) =>
          s.id === action.payload ? { ...s, isDecrypted: true } : s
        ),
      };
    }

    case 'UPDATE_RESOURCES': {
      return {
        ...state,
        resources: { ...state.resources, ...action.payload },
      };
    }

    case 'SPEND_AP': {
      return {
        ...state,
        actionPoints: Math.max(0, state.actionPoints - action.payload),
      };
    }

    case 'RESET_AP': {
      return {
        ...state,
        actionPoints: MAX_AP,
      };
    }

    case 'END_TURN': {
      // Slight signal decay each turn
      const newSignalStrength = Math.max(20, state.signalStrength - Math.floor(Math.random() * 10));
      return {
        ...state,
        turn: state.turn + 1,
        actionPoints: MAX_AP,
        signalStrength: newSignalStrength,
        signals: [], // Signals fade away after turn ends
      };
    }

    case 'SET_SIGNAL_STRENGTH': {
      return {
        ...state,
        signalStrength: Math.max(0, Math.min(100, action.payload)),
      };
    }

    case 'SET_GAME_STATUS': {
      return {
        ...state,
        gameStatus: action.payload,
      };
    }

    case 'SYNC_STATE': {
      return { ...action.payload };
    }

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  currentRole: Role;
  roomId: string;
  permissions: RolePermissions;
  initGame: (predefinedMap?: any) => any;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({
  children,
  role,
  roomId,
}: {
  children: React.ReactNode;
  role: Role;
  roomId: string;
}) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const initialized = useRef(false);

  const permissions = ROLE_PERMISSIONS[role];

  const initGame = useCallback((predefinedMap?: any) => {
    const mapData = predefinedMap || generateMap();
    dispatch({ type: 'INIT_GAME', payload: mapData });
    return mapData;
  }, []);

  // Auto-initialize on first mount
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      initGame();
    }
  }, [initGame]);

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        currentRole: role,
        roomId,
        permissions,
        initGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return ctx;
}
