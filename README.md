# Secret Expedition

> Asymmetric Co-op Strategy Game Prototype

A web-based prototype where a **Blind Leader** navigates a team through a maze, guided by **Specialists** who see different layers of danger and treasure. The game relies heavily on real-time cross-client synchronization and communication via WebSockets.

## Roles

| Role | Can Move | Sees Hazards | Sees Supplies |
|------|----------|-------------|---------------|
| **Commander** (Leader) | ✅ | ❌ | ❌ |
| **Scout** | ❌ | ✅ | ❌ |
| **Hoarder** | ❌ | ❌ | ✅ |

## Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and select a role.

### Multi-Tab Local Demo
1. Open Tab 1 → Select **Commander**
2. Open Tab 2 → Select **Scout**
3. The Commander moves the team; the Scout sees hazards and can send signals.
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

The game uses Presence Channels to track members in the lobby and tear down the game automatically if a member disconnects unexpectedly.

## Architecture Stack

- **Framework**: Next.js 16 (App Router)
- **Real-time Sync**: Pusher Presence Channels (primary) + BroadcastChannel API (local fallback)
- **State Management**: React `useReducer` hooked into a custom singleton `SyncManager` listener array.
- **Map Generation**: rot.js (DividedMaze)
- **Styling**: Tailwind CSS + custom tactical dark theme

## Project Structure

```
src/
├── app/
│   ├── api/pusher/auth      # Presence channel auth endpoint
│   ├── game/page.tsx        # Main game page with isolated SyncManager
│   ├── layout.tsx           # Root layout with fonts
│   ├── page.tsx             # Role selection lobby
│   └── globals.css          # Dark tactical theme
├── components/
│   ├── MapGrid.tsx          # 12×12 maze with role filters
│   ├── Controls.tsx         # D-pad (Leader) / Signals (Specialist)
│   ├── ResourceBar.tsx      # Oxygen, Supplies, Morale gauges
│   ├── SignalLog.tsx        # Encrypted message decryption for Commander
│   └── SignalMeter.tsx      # Signal strength visualization
├── context/
│   └── GameContext.tsx      # Global state and single-source of truth logic
├── hooks/
│   └── useGameSync.ts       # Network multiplexer (Pusher/BroadcastChannel)
└── lib/
    ├── types.ts             # TypeScript definitions
    ├── constants.ts         # Game parameter balancing logic (AP, Resource Costs)
    ├── mapGenerator.ts      # rot.js maze + entity placement
    ├── pusher.ts            # Pusher client singleton & server logic
    └── broadcastSync.ts     # Local fallback API
```

## Game Mechanics

- **Action Points (AP)**: 10 per turn. 
  - **Move**: 2 AP
  - **Social Signal (Ping)**: 0 AP (Free communication: "Roger!", "Wait..")
  - **Tactical Signal (Ping)**: 1 AP (Role-specific Intel: "Danger", "Loot")
  - **Decrypt Signal**: 1 AP (Required if global signal strength falls below 85%)
  - **Deep Scan**: 3 AP
- **Resources & Psychological Stress**:
  - **Oxygen**: Depletes by 2 every time the Commander moves. Game Over if 0. 
    - *Panic Breathing*: If Morale hits 0, Oxygen depletion permanently doubles to 4 per step until Morale is restored.
  - **Morale**: Drops when encountering active hazards. Restored by picking up supplies.
    - *AP Penalty*: If Morale is critically low (≤ 20), End Turn max recovery is penalized to 7 AP instead of 10 AP.
  - **Supplies**: Stashes found randomly across the map.
- **Map & Environment**:
  - **Hazard Spreading**: Turn-by-turn, existing traps have a 15% chance to organically spread to an adjacent floor tile. 
  - **Data Terminal (Radar)**: A hidden entity on the map. Reaching the Terminal overrides grid interferences and provides a permanent compass direction toward the Exit.
- **Signal Mechanics**: Specialists drop Encrypted QUICK SIGNALS on the map. The Commander must decrypt them via the Signal Log UI for 1 AP each before they become legible, unless auto-decrypted.
- **Interference**: Below 70% signal strength, map visibility drops dramatically. Specialists must spend 3 AP to trigger a 'Deep Scan' to temporarily override the interference and pinpoint items.

## Advanced Features

### Generative Audio Engine
The game features a fully synthesized, zero-asset audio engine built using the **Web Audio API**. 
- **Real-time Synthesis**: BGM drones and SFX (pings, footsteps, alerts) are generated on-the-fly, requiring no external file downloads.
- **Audio Observer**: A reactive audio system that triggers soundscapes based on global game state changes across all network clients.

### Security & Anti-Cheat (UI Masking)
To preserve the challenge, the game implements **UI Masking**:
- The Exit tile's identity is concealed in the DOM. 
- Unless the discovery conditions are met (Radar + Proximity), the browser renders it as a standard `tile-floor` class, preventing players from locating the exit via Browser Developer Tools (Inspect Element).

## Strategic Documentation
For a deep dive into the leadership training theory and technical implementation, refer to:
- [**Project Summary & Roadmap**](./PROJECT_SUMMARY.md): Strategic alignment with the brief and future production plan.
- [**AI Tools Note**](./AI_TOOLS_NOTE.md): Summary of how AI was used as a strategic co-developer.
- [**Development Standards**](./CLAUDE.md): Tech stack and coding conventions.

