// ─── Core Game Types ─────────────────────────────────────────
export type Role = "leader" | "scout" | "hoarder";

export type TileType = "wall" | "floor" | "exit";

export type EntityType = "hazard" | "supply" | "terminal";

export interface Position {
  x: number;
  y: number;
}

export interface Entity {
  id: string;
  type: EntityType;
  x: number;
  y: number;
}

export interface Signal {
  id: string;
  x: number;
  y: number;
  message: string;
  fromRole: Role;
  timestamp: number;
  isDecrypted?: boolean;
}

export interface Resources {
  oxygen: number;
  supplies: number;
  morale: number;
}

export interface GameState {
  map: TileType[][];
  entities: Entity[];
  playerPos: Position;
  exitTile: Position;
  resources: Resources;
  actionPoints: number;
  maxActionPoints: number;
  signalStrength: number;
  signals: Signal[];
  turn: number;
  gameStatus: "playing" | "won" | "lost";
  isRadarActive: boolean;
}

export interface RolePermissions {
  canMove: boolean;
  seeHazards: boolean;
  seeSupplies: boolean;
}

// ─── Action Types ────────────────────────────────────────────
export type GameAction =
  | {
      type: "INIT_GAME";
      payload: Pick<GameState, "map" | "entities" | "exitTile" | "playerPos">;
    }
  | { type: "MOVE_PLAYER"; payload: Position }
  | { type: "PLACE_SIGNAL"; payload: Signal }
  | { type: "REMOVE_SIGNAL"; payload: string }
  | { type: "DECRYPT_SIGNAL"; payload: string } // Payload is Signal ID
  | { type: "UPDATE_RESOURCES"; payload: Partial<Resources> }
  | { type: "SPEND_AP"; payload: number }
  | { type: "RESET_AP" }
  | { type: "END_TURN" }
  | { type: "SET_SIGNAL_STRENGTH"; payload: number }
  | { type: "SYNC_STATE"; payload: GameState }
  | { type: "SET_GAME_STATUS"; payload: "playing" | "won" | "lost" };
