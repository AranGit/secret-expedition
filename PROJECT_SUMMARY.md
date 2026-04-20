# Project Summary & Production Roadmap
**Project: Secret Expedition - Medieval Leadership Simulator**

### **1. Core Concept: Why this game trains Leaders?**
"Secret Expedition" is a **Situational Leadership Simulator** dressed as a medieval dungeon crawler:
- **Information Asymmetry:** Leaders (Knights) often have the vision but lack on-the-ground data. The game forces Knights to delegate and trust their Wizard and Rogue allies.
- **Resource Management (SP/Torch Light):** Simulates finite time and energy in business, forcing prioritization between aggressive progress (Exit) and team sustainability (Treasure).
- **Crisis Management:** "Panic" and "Spreading Curse" mechanics simulate burnout and escalating risks, requiring calm leadership under pressure.

### **2. Evaluation Criteria Checklist**
- **Creativity & Clarity:** Original asymmetric co-op mechanics paired with a medieval pixel art aesthetic.
- **Mechanic-Learning Connection:** Learning happens through high-stakes experience (e.g., losing a turn due to Courage collapse) rather than passive reading.
- **AI Tool Usage:** Leveraged AI for complex systems (Multiplayer Sync, Zero-asset Audio Synthesis, Theme Reskin) to achieve high execution quality in record time.
- **Execution Quality:** A robust codebase featuring real-time networking, strict Type Safety, and an immersive quest scroll tutorial.

### **3. Production Roadmap (Next Phase)**
To transition this from a prototype to a full training platform:

#### **Phase 1: Facilitator Dashboard**
- **Session Configuration UI:** Allow the host (training facilitator) to customize game parameters before starting:
  - Map Size (8×8 / 10×10 / 12×12 / 16×16)
  - Difficulty Presets (Rookie / Standard / Veteran)
  - Trap Density & Spread Rate
  - Starting Resources (Torch Light / Courage)
  - Session Time Limit
- **Post-game Analytics Toggle:** Enable/disable detailed performance tracking per session.

#### **Phase 2: Training Analytics & Debriefing**
- **Session Replay:** Record entire games for post-session analysis (Debriefing), allowing teams to review communication breakdowns.
- **Leadership Scorecard:** Use AI to analyze the Knight's decision logic (e.g., risk-averse vs. goal-oriented) and provide personalized feedback.

#### **Phase 3: Scale & Reliability**
- **Database Integration:** Persistent user profiles and session history using PostgreSQL/Redis.
- **Global Lobby:** Scalable matchmaking using managed services like Pusher Channels or AWS AppSync.
- **Infrastructure:** Dockerization and Kubernetes orchestration for zero-downtime scalability during high-volume training sessions.

#### **Phase 4: Optimization & Polish**
- **Performance Monitoring:** Integration with Sentry/LogRocket for real-time error tracking and session diagnostics.
- **A/B Testing:** Iterative balance tuning for different difficulty tiers based on actual player performance data.

> **Security Note:** The current prototype uses client-side UI Masking to prevent casual cheating, which is sufficient for internal training sessions. Should the platform be deployed publicly or in a competitive context, a Server-Side Authoritative architecture (move validation, role-based data filtering) would be added as a prerequisite.
