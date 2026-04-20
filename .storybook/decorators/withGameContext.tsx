import React from "react";
import { GameContext } from "../../src/context/GameContext";
import { INITIAL_MORALE, INITIAL_OXYGEN, INITIAL_SUPPLIES, MAX_AP, ROLE_PERMISSIONS } from "../../src/lib/constants";
import type { GameState, Role } from "../../src/lib/types";

const defaultMockState: GameState = {
  map: [],
  entities: [],
  playerPos: { x: 1, y: 1 },
  exitTile: { x: 10, y: 10 },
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

export const withGameContext = (Story: any, context: any) => {
  // Use args from Storybook UI as source of truth, then parameters, then defaults
  const { args } = context;
  const { gameState: paramState = {}, role: paramRole, roomId = "STORYBOOK" } = context.parameters;

  const activeRole = (args.role || paramRole || "leader") as Role;
  
  const mockState: GameState = {
    ...defaultMockState,
    ...paramState,
    // Layer in dynamic args
    resources: {
      oxygen: args.oxygen !== undefined ? args.oxygen : (paramState.resources?.oxygen ?? defaultMockState.resources.oxygen),
      supplies: args.supplies !== undefined ? args.supplies : (paramState.resources?.supplies ?? defaultMockState.resources.supplies),
      morale: args.morale !== undefined ? args.morale : (paramState.resources?.morale ?? defaultMockState.resources.morale),
    },
    actionPoints: args.actionPoints !== undefined ? args.actionPoints : (paramState.actionPoints ?? defaultMockState.actionPoints),
    signalStrength: args.signalStrength !== undefined ? args.signalStrength : (paramState.signalStrength ?? defaultMockState.signalStrength),
    gameStatus: args.gameStatus !== undefined ? args.gameStatus : (paramState.gameStatus ?? defaultMockState.gameStatus),
    turn: args.turn !== undefined ? args.turn : (paramState.turn ?? defaultMockState.turn),
  };

  const mockDispatch = (action: any) => {
    console.log("[Storybook Mock Dispatch]:", action);
  };

  const mockInitGame = () => ({ map: [], entities: [], exitTile: {x:0, y:0}, playerPos: {x:0, y:0} });

  return (
    <GameContext.Provider
      value={{
        state: mockState,
        dispatch: mockDispatch as any,
        currentRole: activeRole,
        roomId: roomId,
        permissions: ROLE_PERMISSIONS[activeRole],
        initGame: mockInitGame,
      }}
    >
      <Story />
    </GameContext.Provider>
  );
};
