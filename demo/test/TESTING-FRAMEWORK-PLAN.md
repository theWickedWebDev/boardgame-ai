# Automated Testing Framework - Implementation Plan

**Created:** October 18, 2025
**Status:** ✅ COMPLETED (October 20, 2025)

---

## ✅ What Was Built

This plan has been fully implemented and surpassed:

✅ **Headless tournament runner** (`headless-tournament.js`)
✅ **Headless gauntlet runner** (`headless-gauntlet.js`)
✅ **Relative modifier system** (test character variants with `--strength=-1`)
✅ **Visualization pipeline** (automatic chart generation)
✅ **One-command balance testing** (`balance_imhotep.sh`)

**See current docs:**
- `README.md` - Main entry point
- `NEW_MODIFIER_SYSTEM.md` - Character testing system
- `docs/COMPLETE_WORKFLOW.md` - Full workflow guide

---

## Original Plan (Archived for Reference)

### Overview

Build a system to run AI vs AI games automatically and collect statistics to test character balance.

**Approach:** Start simple (1v1 visual mode), then scale up (headless, multi-game, tournaments).

---

## Phase 1: 1v1 Visual Testing (CURRENT)

### Goal
Run single 1v1 game with improved strategic AI and full metrics tracking. Visual mode first to validate everything works.

### Components

#### 1. Strategic AI (`ai-strategy.js`) ✅ CREATED
Replaces random decisions with goal-oriented logic.

**Functions:**
- `evaluateWinProgress(player, game)` - Track progress toward win
- `getEnemyThreatLevel(enemy, game)` - How close enemy is to winning (0-10)
- `shouldPlaceFixedPoint(player, game)` - Smart FP placement decisions
- `shouldRemoveEnemyFP(player, game)` - Strategic fragment usage
- `chooseWormholeDirection(player, game, position)` - Evaluate up vs down (no random!)
- `getStrategicMove(player, game, moves)` - Navigate toward assigned timeline

**Key Improvements:**
- Prioritize assigned timeline (win condition awareness)
- Remove enemy blockers strategically
- Navigate purposefully (not random wandering)
- No random decisions (all logic-based)

#### 2. Metrics Tracking (`game-metrics.js`) 🔴 TODO
Captures all game data for analysis.

**Per-turn data:**
- Resources: credits, wormholes, fixedPoints, fragments
- Actions: dice roll, card drawn, position
- Decisions: FPs placed, FPs removed, wormholes created

**Per-game data:**
- Winner, turn count, final scores
- Full turn history for both players

**Export:**
- JSON: Full structured data
- CSV: Flattened for Excel/analysis

#### 3. Test Runner (`test-runner.js`) 🔴 TODO
Orchestrates game execution.

**Features:**
- 1v1 setup (2 AI players)
- Visual mode (25ms delays, UI updates)
- Metrics hooks (capture state during game)
- File export (save results)

**NOT in Phase 1:**
- Headless mode (add after validation)
- Multi-game runs (add later)

#### 4. Testing UI (`test-harness.html`) 🔴 TODO
Simple interface for running tests.

**Controls:**
- "Run 1v1 Game" button
- Real-time board display
- Stats panel (resources, turn count)
- Download buttons (JSON, CSV)

#### 5. Bug Fixes (`index.js`) 🔴 TODO
- Move FP placement to AFTER movement loop (currently wrong order)

---

## File Structure

```
/demo/test/
  ai-strategy.js          ✅ Strategic AI decision-making
  game-metrics.js         🔴 Metrics tracking system
  test-runner.js          🔴 Test orchestrator
  test-harness.html       🔴 Testing UI
  index.js                🔴 Fix FP placement bug
  results/                🔴 Output directory
    test_1v1_TIMESTAMP.json
    test_1v1_TIMESTAMP.csv
```

---

## First Test Workflow

1. Open `test-harness.html`
2. Click "Run 1v1 Game"
3. **Watch visually** (25ms delays, see board updates)
4. Observe AI behavior:
   - Does AI navigate to assigned timeline?
   - Does AI place FPs strategically?
   - Does AI remove enemy blockers?
5. Game ends → Winner declared
6. Download JSON → Inspect structure
7. Download CSV → Open in Excel
8. Validate data correctness
9. **If good → Add headless mode**
10. **If bugs → Fix and re-test**

---

## Phase 2: Headless Mode (FUTURE)

After Phase 1 validation:
- Add headless toggle (0ms delays, no UI)
- Run 10 games, 100 games
- Aggregate statistics (win rates, averages)

---

## Phase 3: Head-to-Head Testing (FUTURE)

Character A vs Character B:
- Run 10+ games per matchup
- Track win/loss ratios
- Identify imbalanced matchups

---

## Phase 4: Tournament System (FUTURE)

All characters vs all:
- Round-robin or bracket
- Aggregate win rates
- Generate balance reports

---

## Phase 5: Advanced Analysis (FUTURE)

- Correlation analysis (which abilities = high win rates)
- Resource curve graphing
- Balance adjustments
- Re-validation

---

## Strategic AI Behavior Summary

### Old AI (Random):
- Wanders randomly
- Places FPs anywhere (50% chance)
- Never uses fragments
- No awareness of win condition

### New AI (Strategic):
- Navigates to assigned timeline
- Places FPs only on assigned timeline (or to block 7+ threat)
- Removes enemy blockers with fragments
- Completes loops efficiently
- Makes decisions based on board state

**Example Turn:**
```
Alice (assigned Timeline C) at E-5
1. "Am I on Timeline C?" → No (on E)
2. "Need to navigate: E→D→C"
3. Move UP (toward C)
4. Land at D-5
5. "On Timeline C yet?" → No
6. "Should place FP?" → No (save for Timeline C)
7. Next turn: Keep navigating toward C
```

---

## Data Export Formats

### JSON Structure
```json
{
  "gameId": 1,
  "timestamp": "2025-10-18T...",
  "winner": { "id": 1, "name": "Alice" },
  "turnCount": 45,
  "players": [
    {
      "id": 1,
      "name": "Alice",
      "assignedTimeline": "C",
      "finalScore": { "fps": 30, "credits": 12, "total": 42 },
      "turnHistory": [...]
    }
  ]
}
```

### CSV Structure
```
gameId,playerId,playerName,turn,credits,wormholes,fps,fragments,diceRoll,cardDrawn,position
1,1,Alice,1,1,4,0,0,5,Temporal Acceleration,C-5
1,1,Alice,2,2,3,0,0,3,Chrono Bonus,C-8
```

---

## Future Card Idea

**"Temporal Anchor"**
- Effect: Choose to place 1 FP at current position BEFORE moving OR discard
- Strategic choice: Lock in now vs move first
- Breaks normal turn order rule

---

## Notes

- Start with visual mode to validate behavior
- No headless until we know it works
- All AI decisions are logic-based (no random)
- Save every test run to files for analysis
- Commit after each component completes
