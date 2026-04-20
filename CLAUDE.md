# Secret Expedition: AI Development Guide

Standard operating procedures and technical constraints for AI agents.

## Build/Run Commands
- `npm run dev`: Start Next.js development server
- `npm run build`: Verification build / Production build
- `npm run lint`: Run ESLint checks
- `npm run start`: Run production build locally

## Tech Stack
- **Framework**: Next.js 16.2.4 (Turbopack enabled)
- **State Management**: React Context + useReducer (Strict Dispatch Patterns)
- **Networking**: Pusher (Real-time WebSockets) + BroadcastChannel (Local Fallback)
- **Visuals**: Tailwind CSS 4 + Custom Medieval Pixel Art CSS Design System
- **Audio**: Web Audio API (Synthetic, zero-asset generation)
- **Algorithm**: ROT.js for procedural maze generation

## Coding Standards
- **Strong Typing**: Absolute NO to `any` types. Use explicit interfaces or generics.
- **Architectural Rules**:
  - `GameContext` is the single source of truth for deterministic synchronization.
  - Components must remain pure; audio/side effects handled by `AudioObserver`.
  - Prefer absolute imports using the `@/` prefix.
- **Security**: 
  - Mask sensitive information (like Exit coordinates) in the DOM using UI Masking logic in `MapGrid.tsx`.
- **Communications**: 
  - Asymmetric design; specialists have more data, commanders have movement permission.

## Evaluation Goals (Round 2 Brief)
1.  **Creativity & Clarity**: Medieval Pixel Art aesthetic.
2.  **Leadership Connection**: Focus on delegation and stress management.
3.  **AI Tool Usage**: Clear documentation of AI collaboration.
4.  **Execution Quality**: High-performance, low-latency sync.
