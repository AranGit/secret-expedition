# Secret Expedition

> Medieval Pixel Art Dungeon Crawler — Asymmetric Co-op Strategy Game

A web-based prototype where a **Blind Knight** navigates a party through a cursed dungeon, guided by **Specialists** (Wizard & Rogue) who see different layers of danger and treasure. The game relies on real-time cross-client synchronization and communication via WebSockets.

## Roles

| Role | Can Move | Sees Traps | Sees Treasure |
|------|----------|-----------|---------------|
| **Knight** (Leader) | ✅ | ❌ | ❌ |
| **Wizard** (Scout) | ❌ | ✅ | ❌ |
| **Rogue** (Hoarder) | ❌ | ❌ | ✅ |

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and select a role.

### Multi-Tab Local Demo
1. Open Tab 1 → Select **Knight**
2. Open Tab 2 → Select **Wizard**
3. The Knight moves the party; the Wizard sees traps and can send ravens.
> Local cross-tab sync works automatically via `BroadcastChannel` API without requiring internet connectivity.

### Multiplayer Internet Sync (Pusher)

For real cross-device, cross-network multiplayer sync, you must provide [Pusher](https://pusher.com) credentials for **Presence Channels**.

Add your Pusher keys to `.env.local`:

```env
NEXT_PUBLIC_PUSHER_APP_KEY="your_key"
NEXT_PUBLIC_PUSHER_CLUSTER="your_cluster"

# Required for server-side Presence Channel authentication
PUSHER_APP_ID="your_app_id"
PUSHER_SECRET="your_secret"
```

The game uses Presence Channels to track members in the tavern and tear down the game automatically if a member disconnects unexpectedly.

## Architecture Stack

- **Framework**: Next.js 16 (App Router)
- **Real-time Sync**: Pusher Presence Channels (primary) + BroadcastChannel API (local fallback)
- **State Management**: React `useReducer` hooked into a custom singleton `SyncManager` listener array.
- **Map Generation**: rot.js (DividedMaze)
- **Styling**: Tailwind CSS + custom medieval pixel art dark theme
- **Audio**: Web Audio API (zero-asset synthesized medieval sounds)

## Project Structure

```
src/
├── app/
│   ├── api/pusher/auth      # Presence channel auth endpoint
│   ├── game/page.tsx        # Main game page with isolated SyncManager
│   ├── tutorial/page.tsx    # Quest Scroll (game tutorial)
│   ├── layout.tsx           # Root layout with medieval fonts
│   ├── page.tsx             # Tavern (role selection lobby)
│   └── globals.css          # Medieval pixel art theme
├── components/
│   ├── MapGrid.tsx          # 12×12 dungeon maze with role filters
│   ├── Controls.tsx         # D-pad (Knight) / Battle Orders (Specialist)
│   ├── ResourceBar.tsx      # Torch Light, Gold, Courage gauges
│   ├── SignalLog.tsx        # Sealed scroll decryption for Knight
│   └── SignalMeter.tsx      # Raven Link strength visualization
├── context/
│   ├── GameContext.tsx       # Global state and single-source of truth logic
│   └── AudioContext.tsx     # Audio state and volume persistence
├── hooks/
│   └── useGameSync.ts       # Network multiplexer (Pusher/BroadcastChannel)
└── lib/
    ├── types.ts             # TypeScript definitions
    ├── constants.ts         # Game parameter balancing logic (SP, Resource Costs)
    ├── mapGenerator.ts      # rot.js maze + entity placement
    ├── AudioEngine.ts       # Web Audio API synthesized medieval sounds
    ├── pusher.ts            # Pusher client singleton & server logic
    └── broadcastSync.ts     # Local fallback API
```

## Game Mechanics

- **Stamina Points (SP)**: 10 per turn. 
  - **March**: 2 SP
  - **Shout (Aye!, Hold!)**: 0 SP (Free communication)
  - **Battle Order (Foes!, Treasure!)**: 1 SP (Role-specific Intel)
  - **Break Seal**: 1 SP (Required if raven link falls below 85%)
  - **Send Ravens**: 3 SP
- **Resources & Survival**:
  - **Torch Light**: Depletes by 2 every time the Knight moves. Game Over if 0. 
    - *Panic*: If Courage hits 0, Torch Light depletion doubles to 4 per step.
  - **Courage**: Drops when encountering traps. Restored by collecting treasure.
    - *Exhaustion*: If Courage ≤ 20, Rest only restores 7 SP instead of 10.
  - **Gold**: Treasure chests found across the map.
- **Map & Environment**:
  - **Spreading Curse**: Existing traps have a 15% chance per turn to spread to adjacent tiles. 
  - **Ancient Shrine (Oracle)**: Reaching the Shrine grants a permanent compass toward the Exit.
- **Raven Network**: Allies send sealed scrolls via ravens. The Knight must break the seal (1 SP) to read them, unless the raven link is strong enough for auto-delivery.

## Advanced Features

### Generative Audio Engine
The game features a fully synthesized, zero-asset audio engine built using the **Web Audio API**. 
- **Real-time Synthesis**: Medieval BGM and SFX are generated on-the-fly with no external downloads.
- **Audio Observer**: A reactive system that triggers sounds based on game state changes across all clients.

### Security & Anti-Cheat (UI Masking)
To preserve the challenge, the game implements **UI Masking**:
- The Exit tile's identity is concealed in the DOM. 
- Unless discovery conditions are met (Oracle + Proximity), the browser renders it as a standard `tile-floor` class.

## Strategic Documentation
- [**Project Summary & Roadmap**](./PROJECT_SUMMARY.md): Strategic alignment with the brief and future production plan.
- [**AI Tools Note**](./AI_TOOLS_NOTE.md): Summary of how AI was used as a strategic co-developer.
- [**Development Standards**](./CLAUDE.md): Tech stack and coding conventions.
