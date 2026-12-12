# DraftSight AI ⚡

**Pro-Tier League of Legends Fearless Draft Tactical Simulator & Macro Scouting Workbench**  
Built for **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026**

- **Primary Track — Category 2 (League of Legends):** Macro Scouting & Fearless Draft Management System
- **Bonus Track:** Best AI-Powered Workflow Story (JetBrains IDE + AI Agent Development)

---

## Why DraftSight AI?

With **Global Fearless Draft** now defining Best-of-5 series across tier-1 League of Legends (LTA, LCK, LEC, LPL, MSI), coaches face an exponentially harder live drafting problem: by **Game 4**, **30 priority champions are permanently locked out** for both teams. Traditional draft tools only evaluate isolated single-game matchups—they fail to model **multi-game pool exhaustion**, **flex-pick role displacement**, and **opponent comfort drop-off** under Fearless pressure.

**DraftSight AI** gives Cloud9 coaches an esports-broadcast-grade tactical workbench that:
1. **Enforces Global Fearless Draft across Bo5 Games 1–5** with official 20-step tournament pick/ban turn order (Phase 1 Bans → Phase 1 Picks → Phase 2 Bans → Phase 2 Picks), automatically locking all 10 picked champions per completed game while unlocking prior bans.
2. **Computes Live Win Probability & 6-Axis Composition Telemetry** (Engage, Poke, Split-Push, Teamfight, Scaling, Early Power), AD/AP/Tank damage-balance alerts, flex-aware role assignment, and archetype classification.
3. **Delivers Context-Aware AI Pick & Ban Recommendations** (Top 3 per turn) scored on role fit, ally synergy, enemy counter-picks, damage balance, player comfort mastery, and Fearless scarcity—each with concise tactical rationale.
4. **Tracks Live Opponent Macro Scouting Under Fearless Pressure**, including jungle pathing bias (Bot vs. Top hover, early invade %, first gank timing), objective control rates (First Dragon, Grubs/Herald, Baron, GD@15), and real-time per-player pool exhaustion alerts (`HEALTHY` / `PRESSURED` / `CRITICAL`).
5. **Integrates with GRID Esports GraphQL API** (`src/data/gridAdapter.js`) when `GRID_API_KEY` is provided, and falls back seamlessly to a built-in 50-champion pro-meta dataset and realistic Bo5 presets for instant zero-config evaluation.

---

## Quickstart

Requires **Node.js 20+** (verified on **Node v26.11.0**). Zero external npm dependencies—runs immediately out of the box.

```bash
# 1. Start the application
npm start

# 2. Open the broadcast workbench in your browser
#    http://localhost:3000

# 3. Run the automated test suite (node:test)
npm test
```

### Connecting Live GRID Esports Data (Optional)

Copy `.env.example` to `.env` and add your GRID Central Data API key:

```bash
cp .env.example .env
```

```env
PORT=3000
GRID_API_KEY=your_grid_api_key_here
GRID_GRAPHQL_URL=https://api-op.grid.gg/central-data/graphql
```

When `GRID_API_KEY` is configured, DraftSight AI switches its status pill to **`GRID API LIVE`** and executes live GraphQL queries (`allSeries`, `teams`) against GRID Central Data (`titleId: 3` for League of Legends), with automatic graceful fallback to the offline pro-meta engine if the endpoint is unreachable.

---

## Architecture

```text
03-cloud9-jetbrains/
├── server.js                      # Zero-dependency Node HTTP server + REST API + static UI host
├── src/
│   ├── data/
│   │   ├── proMetaData.js         # 50 pro-meta champions, synergy/counter matrices, 4 pro teams, Bo5 presets
│   │   └── gridAdapter.js         # GRID Esports GraphQL client + offline pro-meta fallback
│   └── engine/
│       └── fearlessEngine.js      # Bo5 Fearless state machine, flex role solver, win-prob & AI recs
├── public/
│   ├── index.html                 # Esports-broadcast dark UI layout
│   ├── styles.css                 # Cloud9 cyan / obsidian broadcast design system
│   └── app.js                     # Live draft controller, SVG 6-axis radar chart, scouting & matrix views
├── test/
│   ├── fearlessEngine.test.js     # Unit tests: 20-step order, Fearless lockouts, archetypes, recs
│   ├── gridAdapter.test.js        # Unit tests: dataset integrity, mocked live GRID GraphQL, fallback
│   └── server.test.js             # Integration tests: full Bo5 HTTP API lifecycle
├── .env.example
├── package.json
└── LICENSE
```

---

## 3-Minute Judge Demo Script

1. **Launch & Immediate Value (`0:00 – 0:45`)**: Run `npm start` and open `http://localhost:3000`. DraftSight AI opens directly into **LTA Finals Game 4: Cloud9 vs FlyQuest (2–1, 30 Champions Locked)**—immediately showing 30 gold-badged Fearless lockouts from Games 1–3.
2. **Live AI Coaching & Draft Simulation (`0:45 – 1:45`)**:
   - Inspect the **Top-3 AI Coaching Recommendations** for the active turn; click a recommendation card to execute a Ban or Pick and watch the **Blue vs Red Win Probability Bar** and factor pills (`Counters`, `Synergy`, `Comp`, `Mastery`, `Fearless Pool`) recalculate live.
   - Click **`▶ Sim Draft`** to watch the AI play out all 20 tournament draft steps, then inspect the **Composition Radar & Synergy** tab (dual-polygon SVG radar + AD/AP/Tank balance).
3. **Opponent Macro Scouting & Bo5 Carryover (`1:45 – 2:45`)**:
   - Switch to **Opponent Macro Scouting & Pool Depth** to see FlyQuest's jungle pathing bias (64% Bot-Side hover), objective control KPIs, and per-player comfort champions crossed out with `(G1)/(G2)/(G3)` lockout badges and `PRESSURED`/`CRITICAL` alerts.
   - Click **`Award Blue Win → Next Game`** (or test a fresh Bo5 via **New Bo5**) and open **Bo5 Fearless Lockout Matrix** to see role scarcity bars and Game 1 → Game 5 carryover lockouts.
4. **Verification (`2:45 – 3:00`)**: Run `npm test` to confirm all 10 unit & integration tests pass in ~200ms.

---

## JetBrains IDE + AI-Powered Workflow Story (Bonus Category)

> *Outline for the $1,000 "Best AI-Powered Workflow Story" submission write-up / video.*

### The Workflow Challenge
Building a mathematically sound esports analytics engine, a GRID GraphQL integration, and a broadcast-grade UI within hackathon constraints normally requires stitching together heavy frameworks and risking brittle mock data. We paired **JetBrains WebStorm** with **AI Agent-assisted Test-Driven Development** to ship a zero-dependency, 100%-tested coaching platform in record time:

1. **Architecture & Domain Modeling in WebStorm**:
   - Used JetBrains AI Assistant to formalize the official 20-step Riot Tournament Draft turn sequence (`DRAFT_SEQUENCE`) and Global Fearless Draft carryover invariants before writing a single UI line.
   - Validated GRID Central Data GraphQL queries (`allSeries`, `teams`) using WebStorm's built-in GraphQL & HTTP Client tooling, then wrapped them in `GridAdapter` with an automatic offline fallback contract.
2. **AI-Assisted Algorithm Refinement (`fearlessEngine.js`)**:
   - Iterated on the backtracking flex-role assignment solver (`assignRoles`) so multi-role champions (Rumble, Aurora, Poppy, Corki, Yone, Maokai) dynamically flex into open roles without false role-collision penalties.
   - Tuned the multi-factor Win Probability model (meta strength, direct counters, ally synergies, AD/AP damage balance, archetype rock-paper-scissors, player mastery, and Game 3–5 Fearless pool fatigue) while inspecting live diffs in WebStorm's VCS tool window.
3. **Closed-Loop Verification with `node:test`**:
   - Generated and executed unit + HTTP integration tests directly via WebStorm's integrated Node.js test runner (`npm test`), catching edge cases like Game 1 *bans* remaining unlocked in Game 2 while Game 1 *picks* stay permanently locked across Games 2–5.
4. **Result**: Clean, readable ES modules, zero external runtime bloat, 10/10 passing automated tests, and an immediately demoable esports broadcast UI.

---

## REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status, Node version, and active data source mode (`live-grid` or `pro-meta-offline`) |
| `GET` | `/api/meta` | 50-champion pool, pro teams, roles, presets, and default demo series ID |
| `GET` | `/api/grid/series` | Live GRID GraphQL series feed (or normalized offline fallback) |
| `POST` | `/api/series` | Create a new Bo5 series (`{ blueTeamId, redTeamId }` or `{ presetId }`) |
| `GET` | `/api/series/:id` | Full Bo5 state, Fearless lockouts, matchup analysis, top-3 AI recs, and scouting |
| `POST` | `/api/series/:id/action` | Apply a pick/ban for the current turn (`{ champId }`) |
| `POST` | `/api/series/:id/undo` | Undo the most recent pick/ban in the current game |
| `POST` | `/api/series/:id/auto-step` | Execute the #1 AI recommendation for the current turn |
| `POST` | `/api/series/:id/complete-game` | Record game winner (`{ winner: "blue"\|"red", swapSides?: boolean }`), lock 10 champions, advance Bo5 |
| `GET` | `/api/scouting/:teamId` | Macro scouting & Fearless pool-depth report (optional `?seriesId=...`) |

---

## License

MIT — see [LICENSE](./LICENSE).
