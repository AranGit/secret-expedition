import {
  AUTO_DECRYPT_THRESHOLD,
  CRITICAL_AP_RESTORE,
  HAZARD_SPREAD_CHANCE,
  INITIAL_MORALE,
  INITIAL_OXYGEN,
  INITIAL_SUPPLIES,
  MAX_AP,
  MORALE_CRITICAL_THRESHOLD,
  MORALE_HAZARD_PENALTY,
  MORALE_PANIC_THRESHOLD,
  MORALE_SUPPLY_BOOST,
  OXYGEN_MOVE_COST,
  PANIC_OXYGEN_MOVE_COST,
  ROLE_PERMISSIONS,
  SUPPLY_PICKUP_AMOUNT,
} from "@/lib/constants";
import { generateMap } from "@/lib/mapGenerator";
import type { GameAction, GameState, Role, RolePermissions } from "@/lib/types";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from "react";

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
  gameStatus: "playing",
  isRadarActive: false,
};

// ─── Reducer ─────────────────────────────────────────────────

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "INIT_GAME": {
      return {
        ...initialState,
        map: action.payload.map,
        entities: action.payload.entities,
        exitTile: action.payload.exitTile,
        playerPos: action.payload.playerPos,
        actionPoints: MAX_AP,
        gameStatus: "playing",
        isRadarActive: false,
      };
    }

    case "MOVE_PLAYER": {
      const newPos = action.payload;

      // Check if player reached exit
      const reachedExit =
        newPos.x === state.exitTile.x && newPos.y === state.exitTile.y;

      // Check for entity interactions
      const hitHazard = state.entities.find(
        (e) => e.type === "hazard" && e.x === newPos.x && e.y === newPos.y,
      );
      const hitSupply = state.entities.find(
        (e) => e.type === "supply" && e.x === newPos.x && e.y === newPos.y,
      );
      const hitTerminal = state.entities.find(
        (e) => e.type === "terminal" && e.x === newPos.x && e.y === newPos.y,
      );

      // Update resources
      const newResources = { ...state.resources };
      const currentOxygenCost =
        state.resources.morale <= MORALE_PANIC_THRESHOLD
          ? PANIC_OXYGEN_MOVE_COST
          : OXYGEN_MOVE_COST;

      newResources.oxygen = Math.max(
        0,
        newResources.oxygen - currentOxygenCost,
      );

      if (hitHazard) {
        newResources.morale = Math.max(
          0,
          newResources.morale - MORALE_HAZARD_PENALTY,
        );
      }
      if (hitSupply) {
        newResources.supplies = Math.min(
          100,
          newResources.supplies + SUPPLY_PICKUP_AMOUNT,
        );
        newResources.morale = Math.min(
          100,
          newResources.morale + MORALE_SUPPLY_BOOST,
        );
      }

      // Remove collected supplies and activated terminal
      const newEntities =
        hitSupply || hitTerminal
          ? state.entities.filter(
              (e) => e.id !== hitSupply?.id && e.id !== hitTerminal?.id,
            )
          : state.entities;

      // Check loss condition
      const isLost = newResources.oxygen <= 0;

      return {
        ...state,
        playerPos: newPos,
        resources: newResources,
        entities: newEntities,
        gameStatus: reachedExit ? "won" : isLost ? "lost" : state.gameStatus,
        isRadarActive: state.isRadarActive || !!hitTerminal,
      };
    }

    case "PLACE_SIGNAL": {
      // Prevent duplicates by checking ID
      if (state.signals.some((s) => s.id === action.payload.id)) {
        return state;
      }

      const isAutoDecrypted = state.signalStrength > AUTO_DECRYPT_THRESHOLD;
      const newSignal = {
        ...action.payload,
        isDecrypted: action.payload.isDecrypted ?? isAutoDecrypted,
      };

      return {
        ...state,
        signals: [...state.signals, newSignal],
      };
    }

    case "REMOVE_SIGNAL": {
      return {
        ...state,
        signals: state.signals.filter((s) => s.id !== action.payload),
      };
    }

    case "DECRYPT_SIGNAL": {
      return {
        ...state,
        signals: state.signals.map((s) =>
          s.id === action.payload ? { ...s, isDecrypted: true } : s,
        ),
      };
    }

    case "UPDATE_RESOURCES": {
      return {
        ...state,
        resources: { ...state.resources, ...action.payload },
      };
    }

    case "SPEND_AP": {
      return {
        ...state,
        actionPoints: Math.max(0, state.actionPoints - action.payload),
      };
    }

    case "RESET_AP": {
      return {
        ...state,
        actionPoints: MAX_AP,
      };
    }

    case "END_TURN": {
      // Slight signal decay each turn
      const newSignalStrength = Math.max(
        20,
        state.signalStrength - Math.floor(Math.random() * 10),
      );

      // Hazard Spreading Logic
      const newEntities = [...state.entities];
      const hazards = state.entities.filter((e) => e.type === "hazard");

      hazards.forEach((hazard) => {
        if (Math.random() < HAZARD_SPREAD_CHANCE) {
          // Attempt to spread
          const directions = [
            { x: 0, y: -1 }, // North
            { x: 0, y: 1 }, // South
            { x: -1, y: 0 }, // West
            { x: 1, y: 0 }, // East
          ];
          const dir = directions[Math.floor(Math.random() * directions.length)];
          const targetX = hazard.x + dir.x;
          const targetY = hazard.y + dir.y;

          // Check bounds
          if (
            targetY >= 0 &&
            targetY < state.map.length &&
            targetX >= 0 &&
            targetX < state.map[0].length
          ) {
            // Check if floor
            if (state.map[targetY][targetX] === "floor") {
              // Ensure no entity already exists there
              const isOccupied = newEntities.some(
                (e) => e.x === targetX && e.y === targetY,
              );
              // Ensure it's not the player
              const isPlayerPos =
                state.playerPos.x === targetX && state.playerPos.y === targetY;
              // Ensure it's not the exit
              const isExitPos =
                state.exitTile.x === targetX && state.exitTile.y === targetY;

              if (!isOccupied && !isPlayerPos && !isExitPos) {
                newEntities.push({
                  id: `hazard-spread-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  type: "hazard",
                  x: targetX,
                  y: targetY,
                });
              }
            }
          }
        }
      });

      const nextAP =
        state.resources.morale < MORALE_CRITICAL_THRESHOLD
          ? CRITICAL_AP_RESTORE
          : MAX_AP;

      return {
        ...state,
        turn: state.turn + 1,
        actionPoints: nextAP,
        signalStrength: newSignalStrength,
        signals: [], // Signals fade away after turn ends
        entities: newEntities,
      };
    }

    case "SET_SIGNAL_STRENGTH": {
      return {
        ...state,
        signalStrength: Math.max(0, Math.min(100, action.payload)),
      };
    }

    case "SET_GAME_STATUS": {
      return {
        ...state,
        gameStatus: action.payload,
      };
    }

    case "SYNC_STATE": {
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
  initGame: (predefinedMap?: Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">) => Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">;
}

export const GameContext = createContext<GameContextValue | null>(null);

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

  const initGame = useCallback((predefinedMap?: Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">) => {
    const mapData = predefinedMap || generateMap();
    dispatch({ type: "INIT_GAME", payload: mapData });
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
    throw new Error("useGame must be used within a GameProvider");
  }
  return ctx;
}
