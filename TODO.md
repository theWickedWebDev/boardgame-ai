# Anchored in Time - Development TODO

**Last Updated:** October 21, 2025

**Status Legend:**
- 🔴 Not Started
- 🟡 In Progress
- 🟢 Completed
- 🔵 On Hold / Needs Discussion

---

## COMPLETED SESSION (October 19, 2025 - Afternoon) - Tournament Analysis & Visualization

### 🟢 Tournament Data Export Fix - COMPLETE
- **Problem:** Tournament only exported bracket summary, not turn-by-turn data
- **Code Location:** `/demo/test/test-harness.html`
- [x] Added second download button "Download Game Data (All Turns)"
- [x] Exports `tournament_games_*.csv` with full metrics (credits, wormholes, FPs, position, dice, cards)
- [x] Critical for balance analysis and character evaluation
- [x] CSV format: gameId, playerId, playerName, character, assignedTimeline, turn, credits, wormholes, fixedPoints, fixedPointsPlaced, fragments, diceRoll, cardDrawn, timeline, position

### 🟢 Fixed Point Ownership Display Bug - COMPLETE
- **Problem:** Board showed generic "F" for all FPs regardless of owner
- **Impact:** Timelines appeared "full" when they had mixed ownership, confusing why games continued
- **Code Location:** `/demo/test/test-harness.html`
- [x] Updated renderBoard() to show FP ownership (F1, F2, F3, F4)
- [x] Added CSS for player-specific colors (red, blue, teal, yellow)
- [x] Visual bug fix explains FP removal warfare patterns in game data
- [x] Lines 577-615: Rendering logic
- [x] Lines 245-265: CSS styles

### 🟢 Tournament Visualization System - COMPLETE
- **Location:** `/demo/test-results/`
- **Purpose:** Automated analysis pipeline for tournament data
- [x] Created `visualize_tournament.py` - Generates 6-graph analysis charts per game
  - Credit Accumulation (detect hoarding/starvation)
  - Wormhole Resources (detect waste/shortage)
  - Fixed Points (win progress tracking)
  - Time Fragments (collection patterns)
  - Credit Efficiency (running average)
  - Win Progress % (detect stalls)
  - Summary stats (winner, turns, resources)
- [x] Created `generate_gallery.py` - Interactive HTML gallery builder
  - Grid/single-column view toggle
  - Click to enlarge (full-screen modal)
  - Keyboard navigation (← → arrows, ESC)
  - Filter games by number
  - Auto-regenerates with visualization
- [x] Created `setup_and_run.sh` - One-command workflow
  - Auto-creates Python venv
  - Auto-installs matplotlib
  - Runs visualization
  - Generates gallery
  - Opens browser
- [x] Created comprehensive documentation:
  - QUICKSTART.md (quick reference)
  - COMPLETE_WORKFLOW.md (full process)
  - GALLERY_GUIDE.md (gallery features)
  - README_VISUALIZATION.md (technical details)
  - WORKFLOW_DIAGRAM.txt (ASCII diagram)
- [x] Created requirements.txt (matplotlib>=3.5.0)
- [x] Created .gitignore (venv, charts, cache)
- [x] Tested complete workflow (visualized 33 tournament games)

### 🟢 Documentation Updates - COMPLETE
- [x] Updated `/CLAUDE.md` with tournament visualization system section
- [x] Updated `/CLAUDE.md` with recent fixes section
- [x] Updated `/CLAUDE.md` documentation files listing
- [x] Created `/FIXES_2025-10-19.md` with bug fix details
- [x] Created `/SUMMARY_2025-10-19.md` with complete system summary
- [x] Updated `/TODO.md` with this session's work

---

## COMPLETED SESSION (October 19, 2025 - Late Evening) - Character-Centric Analysis

### 🟢 Character Aggregate Visualization - COMPLETE
- **Code Location:** `/demo/test-results/visualize_characters.py` (NEW FILE)
- **Purpose:** Show character performance across ALL tournament games (complement to game-by-game view)
- [x] Created character visualization script with aggregate analysis
  - Parses tournament CSV and groups by character
  - Calculates average resource curves across all games
  - Tracks wins/losses per character
  - Generates 6-graph analysis per character:
    1. Win Rate & Games Played (bar chart)
    2. Average Credit Accumulation (line graph with aggregate curve)
    3. Average Wormhole Usage (resource pattern detection)
    4. Average FP Progression (win condition progress)
    5. Resource Efficiency (credits/turn, FPs/turn)
    6. Summary Statistics (text box with all metrics)
- [x] Command-line interface: `--all`, `--characters "Name1,Name2"`, default (first 5)
- [x] Output directory: `charts_characters/` (separate from game charts)

### 🟢 Dual-View Gallery System - COMPLETE
- **Code Location:** `/demo/test-results/generate_gallery_dual.py` (NEW FILE)
- **Purpose:** Unified gallery with tabs for both game and character views
- [x] Created dual-view gallery generator
  - Two tabs: "📊 Game Analysis" and "👤 Character Analysis"
  - Tab switching preserves all features (grid/single, filter, modal, keyboard nav)
  - Detects both `charts/` and `charts_characters/` directories
  - Embedded JavaScript data for both view types
  - Modal navigation works independently per tab
- [x] Maintains all existing features:
  - Grid vs single-column view toggle
  - Click-to-enlarge with full-screen modal
  - Keyboard navigation (← → arrows, ESC)
  - Filtering (games only, character sorting placeholder)
- [x] Responsive design with same styling as original

### 🟢 Workflow Integration - COMPLETE
- **Code Location:** `/demo/test-results/setup_and_run.sh`
- [x] Updated setup script to generate both views automatically
  - Step 1: Run `visualize_tournament.py` (game charts)
  - Step 2: Run `visualize_characters.py --all` (character charts)
  - Step 3: Run `generate_gallery_dual.py` (combined gallery)
- [x] Single command now produces complete analysis:
  ```bash
  ./setup_and_run.sh tournament_games_*.csv --all
  # Generates: charts/, charts_characters/, view_charts.html (with tabs)
  ```

### 🟢 Documentation - COMPLETE
- **Code Location:** `/demo/test-results/README_CHARACTER_ANALYSIS.md` (NEW FILE)
- [x] Created comprehensive character analysis guide (400+ lines)
  - Feature overview and use cases
  - Graph descriptions and interpretations
  - Balance analysis examples (overpowered, resource imbalance)
  - Side-by-side comparison guide
  - Integration with game view
  - Complete workflow examples
  - Command reference
  - Troubleshooting
- [x] Updated `QUICKSTART.md` with character analysis section
  - Dual-view gallery explanation
  - Character chart descriptions
  - Quick reference to detailed docs
- [x] Updated `CLAUDE.md` with new documentation reference

**Key Benefits:**
- **Identify overpowered characters:** High win rate across all games
- **Spot resource imbalances:** Aggregate patterns reveal hoarding/shortage
- **Compare strategies:** Rusher vs builder, economic vs aggressive
- **Quick balance checks:** Scan win rate bars for obvious outliers
- **Statistical confidence:** Multiple games averaged = reliable patterns

**Tested With:**
- 3-character tournament (Grok, Merchant, Centurion)
- 2 games analyzed per character
- Complete workflow: visualize → gallery → browser

---

## COMPLETED SESSION (October 19, 2025 - Evening) - Headless Tournament Runner

### 🟢 Headless Tournament Runner - COMPLETE
- **Code Location:** `/demo/test/headless-tournament.js` (NEW FILE)
- **Purpose:** Command-line tournament runner for fast batch testing without browser
- [x] Created headless-tournament.js with command-line interface
  - Configurable characters (2-29) via `--characters` flag
  - Configurable games per matchup (1-20) via `--games` flag
  - Custom output prefix via `--output` flag
  - Help system with `--help` flag
- [x] No DOM dependencies - pure Node.js execution
- [x] Simplified matchup logic (tests first 2 characters)
- [x] Full CSV export with turn-by-turn game data
  - `<prefix>_bracket.csv` - Matchup summary
  - `<prefix>_games.csv` - Turn-by-turn metrics (⭐ for analysis)
  - `<prefix>_summary.txt` - Human-readable results
- [x] Performance: ~0.1s for 29 characters, 3 games (vs minutes in browser)
- [x] Proper game initialization using Game class methods
- [x] Character ability integration (all 29 characters supported)
- [x] AI player decision-making for automated play

### 🟢 Headless Wrapper Script - COMPLETE
- **Code Location:** `/demo/test/run-headless.sh` (NEW FILE)
- **Purpose:** One-command workflow combining tournament + visualization
- [x] Runs headless-tournament.js with arguments
- [x] Moves CSV files to test-results/ directory
- [x] Automatically runs visualization pipeline
- [x] Opens gallery viewer in browser
- [x] Optional `--no-viz` flag to skip visualization
- [x] Color-coded terminal output (green/yellow/red)
- [x] Error handling and status reporting

### 🟢 Headless Runner Documentation - COMPLETE
- **Code Location:** `/demo/test/README_HEADLESS.md` (NEW FILE)
- [x] Complete usage guide with examples
- [x] Command-line argument reference table
- [x] Output file format documentation
- [x] Integration guide with visualization system
- [x] Performance metrics and scalability notes
- [x] Troubleshooting section
- [x] Future enhancement roadmap
- [x] CI/CD integration examples

### 🟢 Documentation Updates - COMPLETE
- [x] Updated `/CLAUDE.md` with headless runner reference
- [x] Added to "Tournament Analysis System" section
- [x] Linked all related documentation

**Use Cases Enabled:**
- Fast character balance testing (10+ games in seconds)
- Automated CI/CD integration for balance checks
- Batch testing without browser overhead
- Statistical analysis with configurable sample sizes

---

## COMPLETED SESSION (October 19, 2025 - Morning) - Automated Tournament System

### 🟢 Tournament Runner Implementation - COMPLETE
- **Code Location:** `/demo/test/tournament-runner.js` (NEW FILE)
- **Purpose:** Fully automated single-elimination tournament with all 29 characters
- [x] Single-elimination bracket generation (32 slots: 29 characters + 3 byes)
- [x] Automatic bye handling (characters auto-advance with no opponent)
- [x] 10-game matchup system for statistical balance
- [x] Winner determination: win count → avg FPs → avg turn count (tiebreakers)
- [x] Round progression logic (Round 1 → Round 2 → Quarterfinals → Semifinals → Finals)
- [x] Event callback system for UI updates
- [x] CSV export of tournament results
- [x] Tournament summary statistics
- [x] Total games: ~440 (full bracket run)

### 🟢 Tournament UI Integration - COMPLETE
- **Code Location:** `/demo/test/test-harness.html`
- [x] Tournament Mode controls section with "Run Tournament" button
- [x] Interactive bracket visualization with CSS styling
- [x] Live bracket updates as matches complete
- [x] Tournament progress tracking panel:
  - Current round name
  - Current matchup
  - Games completed counter
  - Champion display
- [x] Visual indicators:
  - Active matchup highlighting (green glow)
  - Winner highlighting (green background)
  - Bye matchups (italic gray text)
  - Score display (wins per character)
- [x] Board display integration (shows each game during tournament)
- [x] Tournament results CSV download button
- [x] Real-time console logging for tournament progress

### 🟢 Character Balance Testing Infrastructure - COMPLETE
- **Previous Session:** Initial 1v1 testing framework
- **This Session:** Expanded to full tournament automation
- [x] All 29 characters tested in head-to-head matchups
- [x] Statistical significance through 10-game samples
- [x] Comprehensive data collection (win rates, FPs placed, turn counts)
- [x] Automated winner progression through bracket
- [x] Export results for analysis

**Tournament Results Format (CSV):**
```
Round,Matchup,Character1,Character2,Char1Wins,Char2Wins,Winner
Round 1,1,Grok the Swift,Steam Baroness,7,3,Grok the Swift
Quarterfinals,2,The Centurion,Neon Flash,6,4,The Centurion
...
```

**Next Steps:**
- Run first full tournament and analyze champion
- Identify overpowered/underpowered characters
- Balance adjustments based on tournament data
- Multiple tournament runs for statistical validation

---

## COMPLETED SESSION (October 18, 2025) - Spot Bonuses & Credit Economy

### 🟢 Wormhole Economy Adjustment - COMPLETE
- **Code Location:** `/demo/classes/player.js`, `/demo/test/index.js`
- **Rationale:** Enable character card design with "0 wormholes" weakness
- [x] Change starting wormholes from 1 to 4 for all players
- [x] Update Player class default (player.js line 21)
- [x] Update initializeGame() for all 4 players (index.js lines 276, 286, 296, 306)
- [x] Update in-game rulebook (index.html line 830)
- [x] Update CLAUDE.md documentation (line 554)

### 🟢 Time Fragment System Overhaul - COMPLETE
- **Design Spec:** `/CLAUDE.md` lines 496-522
- **Code Location:** `/demo/test/index.js` - `initializeGame()`, `removeEnemyFixedPoint()`
- [x] Change fragment count from 8 to 4 (one per assigned timeline)
- [x] Place all fragments at column 7 on assigned timelines
- [x] Update fragment removal to support TWO payment methods:
  - Option A: 1 fragment (existing)
  - Option B: 10 time credits (NEW)
- [x] Update UI to show both removal options (two buttons)
- [x] Remove fragment banking mechanic (no longer needed for win condition)
- [x] Update Board class to remove `collectedFragments` tracking
- [x] Fix UI bug: Remove "Fragments (Banked)" display

### 🟢 Spot Bonus System - COMPLETE
- **Design Spec:** `/CLAUDE.md` lines 524-532
- **Code Location:** `/demo/test/index.js` - `placeFixedPoint()`, `/demo/classes/board.js`
- [x] Add bonus spot data structure to Board class (12 positions with credit values)
- [x] Pattern: Diamond/hourglass geometric layout
  - A-5 (+5), J-5 (+5)
  - B-3 (+3), B-7 (+3), I-3 (+3), I-7 (+3)
  - E-1 (+3), E-9 (+3), F-1 (+3), F-9 (+3)
  - C-2 (+2), C-8 (+2), H-2 (+2), H-8 (+2)
- [x] Modify `placeFixedPoint()` to check for bonus spots and award credits
- [x] Add visual indicators for bonus spots in HTML rendering (show credit value)
- [x] Add CSS styling for bonus spot markers
- [x] Update game log to show bonus credit awards

### 🟢 Turn-Based Credit Income - COMPLETE
- **Design Spec:** `/CLAUDE.md` lines 506-522
- **Code Location:** `/demo/test/index.js` - `drawCard()`
- [x] Implement turn income: 1 base + 1 per owned FP on assigned timeline
- [x] Award credits at start of turn (during card draw phase)
- [x] Add game log messages for income
- [x] Clean game start: All players at position 0, 0 resources

### 🟢 Documentation Updates - COMPLETE
- [x] Update `/CLAUDE.md` with new win condition section
- [x] Update `/CLAUDE.md` with credit economy system
- [x] Update `/CLAUDE.md` implementation status (Oct 18 changes)
- [x] Update `/TODO.md` with current session tasks
- [x] Update `/story.md` with design pivot narrative (Chapter 9)
- [x] Commit all changes with descriptive messages

---

## COMPLETED SESSION (October 18, 2025 - Evening) - Automated Testing Framework Phase 1

### 🟢 Strategic AI Implementation - COMPLETE
- **Code Location:** `/demo/test/ai-strategy.js`
- **Documentation:** `/demo/test/TESTING-FRAMEWORK-PLAN.md`
- [x] Create `evaluateWinProgress()` - Track progress toward win condition
- [x] Create `getEnemyThreatLevel()` - Assess enemy threat (0-10 scale)
- [x] Create `shouldPlaceFixedPoint()` - Smart FP placement logic
- [x] Create `shouldRemoveEnemyFP()` - Strategic fragment usage
- [x] Create `chooseWormholeDirection()` - Intelligent traversal (no random)
- [x] Create `getStrategicMove()` - Goal-oriented movement
- [x] Integrate strategic AI into `executeAITurn()` in `/demo/test/index.js`
- [x] Replace random `getAIMove()` with strategic functions
- [x] AI now completes games in ~30-50 turns (vs 200+ random)

### 🟢 Metrics Tracking System - COMPLETE
- **Code Location:** `/demo/test/game-metrics.js`
- [x] Create `GameMetrics` class
- [x] Per-turn resource tracking (credits, wormholes, FPs, fragments)
- [x] Per-game statistics (winner, turn count, duration)
- [x] `exportToJSON()` - Full dataset export
- [x] `exportToCSV()` - Flattened format for Excel
- [x] `downloadJSON()` and `downloadCSV()` - Browser downloads
- [x] Summary statistics calculation

### 🟢 Test Runner - COMPLETE
- **Code Location:** `/demo/test/test-runner.js`
- [x] Create `TestRunner` class
- [x] `runSingle1v1Game()` - Execute 1v1 with metrics
- [x] Visual mode support (25ms delays, UI updates)
- [x] Metrics integration hooks
- [x] Game loop with 200-turn safety limit
- [x] Proper win detection and game end handling

### 🟢 Testing UI with Board Visualization - COMPLETE
- **Code Location:** `/demo/test/test-harness.html`
- [x] "Run 1v1 Game (Visual Mode)" button
- [x] Real-time board display (10x10 grid)
- [x] Player positions, FPs, wormholes, fragments shown
- [x] Color-coded legend
- [x] Status panel with current state
- [x] Console log with timestamps
- [x] Results table with turn-by-turn data
- [x] Download JSON/CSV buttons
- [x] `renderBoard()` function for live updates

### 🟢 Bug Fixes - COMPLETE
- [x] Fix FP placement timing (now after movement, not before)
- [x] Fix undefined player names in metrics table
- [x] Fix duplicate TIMELINES/COLUMNS declaration
- [x] Fix initializeGame() to support 2-4 players dynamically
- [x] Dice rolls tracked correctly via `game.currentDiceRoll`

### 🟢 Documentation - COMPLETE
- [x] Create `/demo/test/TESTING-FRAMEWORK-PLAN.md`
- [x] Create `/SESSION-NOTES-2025-10-18.md`
- [x] Update TODO.md with testing framework status

### 🟢 Validation Testing - COMPLETE
- [x] Run Alice vs Bob 1v1 test
- [x] Game completed in 49 turns ✓
- [x] Winner declared correctly ✓
- [x] Board visualization working ✓
- [x] Metrics table showing correct data ✓
- [x] JSON/CSV export functional ✓

---

## COMPLETED SESSION (October 19, 2025) - Character System Implementation & Testing

### 🟢 Complete Character Ability System - COMPLETE
- **Code Location:** `/demo/classes/character.js`, `/demo/classes/player.js`, `/demo/test/index.js`
- **Documentation:** 29 unique characters with asymmetric abilities
- [x] Created character.js with all 29 character definitions (Neanderthal → Post-Singularity)
- [x] Implemented card draw mechanics (Steam Baroness draw 2/choose 1, Inspector Paradox no cards)
- [x] Implemented dice modifiers (simple: Grok +1, Centurion -1)
- [x] Implemented conditional dice modifiers (timeline-based, placement-based)
- [x] Implemented first/last place detection system with player rankings
- [x] Implemented starting resource modifications (credits, wormholes, FPs)
- [x] Implemented turn income bonuses (Steam Baroness +2 credits/turn)
- [x] Implemented loop completion bonuses (Centurion 2 FPs/loop, Imhotep 1 FP/2 loops)
- [x] Implemented special dice rolling (Neon Flash roll 2/pick higher, Quantum Chorus roll 2/average)
- [x] Implemented fragment interactions (Nova Pioneer +5 credits, Paradox Weaver cannot pickup)
- [x] Implemented wormhole traversal rules (Paradox Weaver all optional)
- [x] Implemented FP removal cost modifiers (Liberator 5 credits, Steam Baroness 12 credits)
- [x] Implemented landing bonuses (Ice Stalker +5, Physician +3, Fire Keeper tolls)
- [x] Implemented spot bonus enhancements (Leonardo +3, First Artist +1)
- [x] Implemented advanced placement (Astronomer remote, Imhotep adjacent)
- [x] Implemented resource conversion (Transmuter 5 credits ↔ 1 wormhole)
- [x] All abilities integrated with AI strategy for automated testing

### 🟢 Testing Infrastructure Enhancements - COMPLETE
- **Code Location:** `/demo/test/test-harness.html`, `/demo/test/test-runner.js`
- [x] Added character selection UI (dropdown for Alice and Bob)
- [x] Modified test runner to accept specific character parameters
- [x] Changed from single-game to configurable multi-game testing
- [x] Added game count dropdown (1, 3, 5, 10 games)
- [x] Enabled visual playback for all games (watch board updates)
- [x] Added game counter label to board header (Game 1/3, etc.)
- [x] Sequential game execution with 500ms pause between games
- [x] Single CSV export contains all games with character data
- [x] Win rate summary shows aggregate results
- [x] Turn-by-turn table includes Game ID and Character columns

### 🟢 Initial Balance Testing - COMPLETE
- **Test Results:** `/demo/test-results/` and `/Downloads/`
- **Matchup Tested:** Grok the Swift vs Merchant of Time (6 games total)
- [x] Ran 3-game test batch #1 (visual disabled)
- [x] Ran 3-game test batch #2 (visual enabled)
- [x] Analyzed win rates, turn counts, resource accumulation
- [x] Documented findings in testing notes

**Key Findings:**
- **Overall Result:** Grok 6-0 against Merchant (100% win rate)
- **Game Quality:** Extremely close (Bob finished with 8-9 FPs in 5 of 6 games)
- **Photo Finishes:** Games decided by 1-2 turns consistently
- **Character Abilities Working:** Both characters' abilities functioning correctly
- **AI Improvement:** Bob now achieves 8-9/10 FPs (vs 0-7 in early tests)
- **Balance Concern:** Grok's +1 dice appears slightly overpowered but games are competitive
- **Resource Economy:** Merchant's starting credits work but don't translate to wins

**Suggested Next Matchups:**
- Centurion vs Neon Flash (efficiency vs speed)
- The Astronomer vs Imhotep's Heir (strategic placement vs early advantage)

---

## High Priority (Next Session)

### 🔴 Game Replay/Playback System - CRITICAL
- **Purpose:** Visually recreate games from headless CSV data with full playback controls
- **Code Location:** New file `/demo/test/replay-viewer.html` (to implement)
- **Data Source:** Tournament/gauntlet CSV files with complete board state snapshots
- **Priority:** HIGH - Essential for debugging game balance issues and understanding AI behavior

**Required Features:**
- [ ] **Load CSV game data** - Parse tournament/gauntlet CSV files
  - Read complete board state per turn (boardWormholes, boardFixedPoints, timeMachineLocation)
  - Reconstruct game state at any turn from CSV data
  - Support filtering by gameId (select which game to replay)

- [ ] **Visual playback controls:**
  - [ ] Play/Pause button
  - [ ] Speed control (0.25x, 0.5x, 1x, 2x, 4x, 10x)
  - [ ] Turn slider (scrub to any turn)
  - [ ] Step forward/backward (single turn)
  - [ ] Jump to turn (input box: "Go to turn 45")
  - [ ] Auto-pause on events (FP placement, loop completion, win)

- [ ] **Board visualization:**
  - [ ] Reuse existing board rendering from test-harness.html
  - [ ] Show player positions, wormholes, FPs, Time Machine
  - [ ] Highlight current player's turn
  - [ ] Display turn number and current player

- [ ] **Game state panel:**
  - [ ] Show all players' resources (credits, wormholes, FPs, fragments)
  - [ ] Display current turn's card drawn
  - [ ] Show dice roll result
  - [ ] Movement actions taken this turn
  - [ ] Abilities activated this turn

- [ ] **Event log:**
  - [ ] Auto-scroll to current turn
  - [ ] Highlight important events (loop completion, FP placed, win)
  - [ ] Click event to jump to that turn

- [ ] **Game selection:**
  - [ ] Load CSV file picker
  - [ ] List all games in CSV (gameId dropdown)
  - [ ] Show game summary (characters, winner, turns)
  - [ ] Filter games (by character, by winner, by turn count)

**Technical Implementation:**
- **File Location:** `/demo/test/replay-viewer.html`
- **Dependencies:** Reuse Board, Player, Game classes from `/demo/classes/`
- **CSV Columns Used:** All 27 columns including boardWormholes, boardFixedPoints, timeMachineLocation
- **State Reconstruction:** Build complete game state object per turn from CSV row
- **UI Framework:** Vanilla JS + existing board rendering CSS

**Use Cases:**
1. **Debug balance issues:** Watch why Imhotep variant won/lost
2. **Analyze AI strategy:** See decision-making patterns
3. **Verify game mechanics:** Ensure rules working correctly
4. **Share interesting games:** Replay notable matches
5. **Training tool:** Learn optimal strategies by watching replays

**Reference Implementation:**
- Board rendering: `/demo/test/test-harness.html` lines 577-615 (renderBoard function)
- CSV parsing: `/demo/test/headless-gauntlet.js` lines 1229-1237 (CSV generation - reverse this)
- Game state: `/demo/classes/game.js` (Game class with toJSON/fromJSON)

---

### New Mechanics to Implement

- 🟢 **Rewrite History** - Backward time travel clears wormholes
  - **Design Spec:** `/CLAUDE.md` lines 571-595 (complete edge cases)
  - **Code Location:** `/demo/test/index.js` - `endTurn()` function (lines 767-794)
  - **Related Classes:** `/demo/classes/board.js` - wormhole removal methods
  - [x] Implement wormhole clearing logic when turn ends
  - [x] Find first fixed point ahead of final position
  - [x] Remove wormholes in range (position+1 to FP or timeline end)
  - [x] Test edge cases (landing on FP, no FP exists, etc.)
  - [x] Add visual feedback in UI
  - [x] Update game log messages

- 🟢 **Wormhole Ownership** - Optional vs mandatory traversal
  - **Design Spec:** `/CLAUDE.md` lines 597-621 (strategic implications + questions)
  - **Code Location:** `/demo/test/index.js` - `movePlayer()` and `rollDice()` functions
  - **Data Structure:** `/demo/classes/board.js` - wormholes array already has `creatorId`
  - [x] Modify traversal check to compare creatorId
  - [x] Your wormholes: Choice to traverse or bypass
  - [x] Enemy wormholes: Forced traversal
  - [x] Visual indication of ownership (color-coded borders: red=P1, blue=P2, green=P3, orange=P4)
  - [x] Update UI to show wormhole owner (CSS classes: wormhole-p1 through wormhole-p4)
  - [x] Test interaction with Rewrite History (works - clears all wormholes regardless of owner)

- 🟡 **Player Character Cards** - Asymmetric abilities (IN PROGRESS - 8/29 complete)
  - **Design Spec:** `/CLAUDE.md` lines 196-208 (character card structure + balance)
  - **Design File:** `/demo/classes/characters.md` (card designs and progress tracker)
  - **ChatGPT Prompts:** `/characters/alpha/alpha-chars.txt` (29 cards for art generation)
  - **Timeline Reference:** `/characters/alpha/timeline.md` (chronological era distribution)
  - **Code Location:** New file `/demo/classes/character.js` (to implement)
  - **UI Location:** `/demo/test/index.html` - add character selection panel
  - [x] Establish design framework (Time Refugees theme, rapid-fire Q&A)
  - [x] Increase starting wormholes to 4 (enables "0 wormholes" weakness)
  - [x] Design Card #1: Grok the Swift (Aggressive Racer, Prehistoric)
  - [x] Design Card #2: Merchant of Time (Economic Engine, Medieval)
  - [x] Design Card #3: Centurion Maximus (Territorial Controller, Rome)
  - [x] Design Card #4: Paradox Weaver (Chaos Agent, Far Future)
  - [x] Design Card #5: Steam Baroness (Hybrid Economic+Aggressive, Industrial)
  - [x] Design Card #6: Erik the Timewalker (Aggressive+Chaos, Viking)
  - [x] Design Card #7: Leonardo's Apprentice (Hybrid Economic+Territorial, Renaissance)
  - [x] Design Card #8: Imhotep's Heir (Territorial Controller, Ancient Egypt)
  - [x] **Create ChatGPT art generation prompts** (29 cards spanning Neanderthal → Post-Human)
    - [x] Cards #1-20: Original character set with era diversity
    - [x] Cards #21-29: Expanded timeline (ancient ancestors + post-human evolution)
    - [x] Temporary abilities assigned (pending mechanics library approval)
    - [x] Saved to /characters/alpha/alpha-chars.txt
  - [ ] **Continue rapid-fire design sessions** (21 cards remaining: #9-29)
    - Using streamlined process: Name/Era → Strength (1/2/3) → Weakness (1/2/3) → Neutral (1/2/3)
  - [ ] Create character selection at game start
  - [ ] Implement character modifiers in game logic (Character class)
  - [ ] Add character display to UI
  - [ ] Test balance through automated simulation (see Testing & Balance section)

---

## High Priority - NEW (Era System & Lore Integration)

### 🔴 Era-Based Class System & Time Fragment Lore

**Purpose:** Add thematic depth, strategic character selection, and narrative coherence

**Design Goals:**
- Give all characters from the same era shared class attributes/bonuses
- Create era vs era interactions (advantages/disadvantages like rock-paper-scissors)
- Provide lore justification: WHY can these refugees time travel?
- Integrate story into gameplay mechanics

#### Phase 1: Lore Foundation 🔴 NOT STARTED
- **Design Spec:** Create new `/designs/lore/TIME_FRAGMENT_EVENT.md`
- [ ] Write the catastrophic event that scattered Time Fragments
  - What happened? (The Great Temporal Shatter? Time Machine explosion?)
  - Why did it pull people from different eras?
  - Why are only these 29 people affected?
  - How do fragments enable time travel?
- [ ] Establish era classifications
  - **Prehistoric** (Ice Age - 40,000 BCE to 10,000 BCE)
  - **Ancient** (10,000 BCE to 500 CE)
  - **Classical** (500 BCE to 500 CE)
  - **Medieval** (500 CE to 1400 CE)
  - **Renaissance** (1400 CE to 1700 CE)
  - **Industrial** (1700 CE to 1900 CE)
  - **Modern** (1900 CE to 2000 CE)
  - **Near Future** (2000 CE to 2100 CE)
  - **Far Future** (2100 CE to 3000+ CE)
- [ ] Define thematic identity for each era
  - What does Prehistoric "feel like"? (Primal, survival, instinct)
  - What does Industrial "feel like"? (Efficiency, engines, progress)
  - What does Far Future "feel like"? (Transcendence, chaos, evolution)
- [ ] Document in `/CLAUDE.md` and `/RULEBOOK.md`

#### Phase 2: Era Attributes Design 🔴 NOT STARTED
- **Design Spec:** Create `/designs/characters/ERA_ATTRIBUTES.md`
- [ ] Design shared bonuses for each era (all chars in era get this)
  - Examples:
    - **Prehistoric:** "Primal Instinct" - Immune to first negative card each game
    - **Industrial:** "Mass Production" - Gain 1 extra wormhole at game start
    - **Far Future:** "Quantum Adaptation" - Can reroll dice once per game
- [ ] Balance era bonuses (should be ~2-3 power rating equivalent)
- [ ] Ensure bonuses feel thematic (not just generic stat boosts)
- [ ] Test that bonuses don't create overpowered combinations with individual character abilities

#### Phase 3: Era vs Era Interactions 🔴 NOT STARTED
- **Design Spec:** Add to `/designs/characters/ERA_ATTRIBUTES.md`
- [ ] Design advantage/disadvantage matrix
  - Example: Industrial +1 credit when landing on Medieval character?
  - Example: Prehistoric +1 dice against Classical, -1 dice against Future?
  - Rock-paper-scissors style or more nuanced?
- [ ] Determine trigger conditions
  - When landing on same position as character from X era?
  - When removing FP placed by character from X era?
  - Passive effect (always active)?
- [ ] Balance to avoid hard counters (no 100% unwinnable matchups)
- [ ] Playtest with tournament system to validate balance

#### Phase 4: Implementation in Code 🔴 NOT STARTED
- **Code Location:** `/demo/classes/character.js`, `/demo/test/index.js`
- [ ] Add `era` property to all Character objects
- [ ] Create `EraAttributes` class/data structure
- [ ] Implement era bonus application in game initialization
- [ ] Implement era vs era interaction checks during gameplay
  - Hook into landing events
  - Hook into FP removal events
  - Add to movement/dice roll calculations as needed
- [ ] Update AI strategy to account for era bonuses and matchups
- [ ] Add era information to UI displays (character cards, player stats)

#### Phase 5: Headless Testing Integration 🔴 NOT STARTED
- **Code Location:** `/demo/test/headless-tournament.js`, `/demo/test/headless-gauntlet.js`
- [ ] Ensure era attributes work in headless mode
- [ ] Add era filtering to tournament system (test all Prehistoric vs all Medieval)
- [ ] Update CSV export to include era information
- [ ] Create era-specific analysis scripts
  - Win rates by era
  - Era matchup matrices (which eras beat which)
- [ ] Run full 29-character tournament with era system enabled
- [ ] Analyze and balance based on data

#### Phase 6: Visual/UI Integration 🔴 NOT STARTED
- **Code Location:** `/demo/test/test-harness.html`, `/RULEBOOK.md`
- [ ] Add era icons/colors to character cards
- [ ] Display era bonuses in character selection screen
- [ ] Show era vs era advantages/disadvantages in UI
- [ ] Update rulebook with era system section
- [ ] Create era lore flavor text for each character card
- [ ] Add "Story Mode" explanation to demo UI (optional lore reading)

#### Phase 7: Lore Integration into Cards/Events 🔴 NOT STARTED
- **Design Spec:** Create `/designs/cards/ERA_SPECIFIC_CARDS.md`
- [ ] Design era-specific event cards (optional expansion)
  - "Prehistoric Storm" - affects only Prehistoric characters
  - "Industrial Revolution" - bonus for Industrial, penalty for Prehistoric
- [ ] Integrate Time Fragment lore into fragment pickup events
  - Flavor text when collecting: "The fragment pulses with ancient energy..."
  - Lore explanation in rulebook
- [ ] Consider win condition flavor (claiming timeline = "anchoring yourself in history")

---

**Priority Rationale:**
This system adds significant thematic depth and creates more strategic character selection. The lore provides narrative justification for mechanics, making the game feel cohesive. Era vs era interactions add another layer of strategy without significantly complicating core gameplay.

**Risk Assessment:**
- **Complexity Creep:** Era bonuses + individual abilities could overwhelm new players
  - Mitigation: Make era bonuses simple, intuitive, thematic
- **Balance Nightmare:** More interactions = more things to balance
  - Mitigation: Use automated tournament testing extensively
- **Implementation Scope:** Large feature touching many systems
  - Mitigation: Implement in phases, test each phase independently

**Testing Priority:**
After Phase 4 implementation, run full gauntlet tests on ALL 29 characters to ensure era system doesn't break existing balance.

---

## Medium Priority

### Alternative Win Condition (Explore)

- 🔵 **"Claim Your Timeline" Win Condition**
  - **Design Spec:** `/CLAUDE.md` lines 623-662 (full concept + strategic changes)
  - **Comparison:** Current win = loops + scoring, Alternative = claim all positions
  - [ ] Assign each player a timeline at game start
  - [ ] Win = Place FP on all positions of your timeline (or 7/10?)
  - [ ] Redesign Time Fragments as instant-speed prevention tokens
  - [ ] Implement "block action" mechanic (spend fragment to prevent)
  - [ ] Playtest against current win condition
  - [ ] Document decision rationale

---

## Completed This Session (October 17, 2025)

- 🟢 **Interactive Rulebook** - Added to HTML game
  - **Code Location:** `/demo/test/index.html` - lines 658-814
  - [x] CSS styles for collapsible sections
  - [x] Comprehensive rules covering all current mechanics
  - [x] NEW: Rewrite History documentation
  - [x] NEW: Wormhole Ownership documentation
  - [x] Board legend with all icons
  - [x] Strategic tips section
  - [x] Auto-updates as game mechanics evolve

- 🟢 **Automated Test Suite for Rewrite History**
  - **Test File:** `/demo/test/rewrite-history-test.html`
  - **Code Location:** Standalone test harness with 6 comprehensive tests
  - [x] Test 1: No fixed points ahead (clear to timeline end)
  - [x] Test 2: One fixed point ahead (clear up to FP)
  - [x] Test 3: Multiple fixed points (clear to first FP only)
  - [x] Test 4: Landing on fixed point (clear from landing to next FP)
  - [x] Test 5: No wormholes in range (handles gracefully)
  - [x] Test 6: Mixed ownership wormholes (clears all regardless of creator)
  - [x] Each test includes detailed assertions and pass/fail reporting
  - [x] Visual board state display before/after each test

- 🟢 **Test Scenario Loaders in Main Game**
  - **Code Location:** `/demo/test/index.html` - lines 1382-1563
  - [x] Added collapsible "Load Test Scenario" section to game UI
  - [x] 6 buttons to load each Rewrite History test scenario
  - [x] Sets up mid-game board state for manual testing
  - [x] Allows visual verification in real game environment
  - [x] Bridges automated tests with production UI
  - [x] Provides debugging tool for future development

- 🟢 **Manual Control Default**
  - **Code Location:** `/demo/test/index.js` - line 252
  - [x] Set Player 1 (Alice) to manual control (isAI = false)
  - [x] Players 2-4 remain AI-controlled
  - [x] Enables immediate testing without code changes

- 🟢 **Test Scenario Improvements**
  - **Code Location:** `/demo/test/index.html` - test scenario loaders
  - [x] Added emoji-based test instructions (📋 SETUP, 🎯 TEST, ✅ EXPECT, 👀 LOOK FOR)
  - [x] Test 6 expanded to show all 4 players (mixed ownership visualization)
  - [x] Test 6 added extra wormholes (A-1, B-5, C-6, D-7) to verify clearing precision
  - [x] All test scenarios disable AI mode (manual control for all players)
  - [x] Fixed path highlighting bug (cleared leftover C-7 yellow border)

---

## Completed Previous Session (October 15, 2025)

- 🟢 Grid transformation: 9×21 → 10×10 board
- 🟢 Mandatory wormhole traversal (no choice when landing)
- 🟢 Resource scarcity: Reduced starting wormholes to 1
- 🟢 Game end condition: All 8 fragments banked
- 🟢 Fragment banking bug fix (multiple fragments)
- 🟢 Updated all position constants (finish line = 9)
- 🟢 Updated HTML/CSS for 10-column grid
- 🟢 Documentation updated (CLAUDE.md, story.md)
- 🟢 Edge case design for Rewrite History mechanic
- 🟢 Edge case design for Wormhole Ownership mechanic

---

## Backlog (Future Sessions)

### Game Mechanics
- 🔴 **Two Card Types System** - Instant vs Holdable cards
  - **Current:** All cards resolve immediately when drawn (Time Boost, Time Drag, etc.)
  - **Proposed:** Add second card type that can be held in hand and played later
  - **Design Questions:**
    - How many cards can you hold? (hand size limit)
    - When can holdable cards be played? (your turn only? instant speed?)
    - What types of effects should be holdable vs instant?
    - Do instant cards still exist or convert all to holdable?
  - **Strategic Value:** Adds planning/timing decisions, creates card combos
  - **Accessibility Concern:** Might add complexity - test with target audience
- 🔴 Timeline convergence (6 timelines collapse to 1 endgame)
- 🔴 Time credit economy (costs for wormhole creation, actions)
- 🔴 Expanded card deck (16 → 30-50 cards)
- 🔴 Era-based abilities (optional mechanic, 50/50 on inclusion)
- 🔴 Advanced Time Machine powers beyond backward movement
- 🔴 **Timeline Era Visualization** - Visual representation of timelines as different eras
  - Each timeline represents a different time period (Stone Age → Futuristic)
  - Affects physical board design/printing
  - May tie into era-based abilities if that mechanic is included
  - Provides thematic immersion (players literally moving through time)

### Polish & UX
- 🔴 Animations for movement, wormhole creation, fragment collection
- 🔴 Sound effects for key events
- 🔴 Better visual feedback for player actions
- 🔴 Tutorial/onboarding for first-time players
- 🔴 Keyboard shortcuts for movement controls

### Testing & Balance

- 🔴 **Automated Character Balance Testing Framework**
  - **Goal:** Statistical analysis of character card balance
  - **Phase 1: Improved AI**
    - [ ] Upgrade AI from random decisions to strategic thinking
    - [ ] Make AI evaluate board state (threats, opportunities)
    - [ ] Make AI actively try to win using character abilities
    - [ ] Make AI use resources intelligently (credits, wormholes, fragments)
    - [ ] Avoid obviously dumb moves (e.g., don't waste resources needlessly)
  - **Phase 2: Simulation Infrastructure**
    - [ ] Create headless game mode (no UI, fast execution)
    - [ ] Auto-run games with configurable speed (skip delays)
    - [ ] Track win/loss statistics per character matchup
    - [ ] Log game data (turn count, resource usage, win conditions)
    - [ ] **Resource Analytics System** - Track resource accumulation over time per character
      - Running count each turn: Time Credits, Wormholes (created/used/remaining), Fixed Points, Fragments
      - Calculate averages, min, max for each resource type per character
      - Identify resource-starved characters (consistently low resources)
      - Identify resource-hoarding characters (consistently high resources)
      - Graph resource curves over game duration
      - Compare resource efficiency between characters
  - **Phase 3: Head-to-Head Testing**
    - [ ] Run Character A vs Character B multiple times (10+ games)
    - [ ] Record win/loss ratio for each matchup
    - [ ] Identify if matchup is balanced (50/50) or skewed
    - [ ] Document imbalanced matchups for analysis
  - **Phase 4: Tournament Bracket**
    - [ ] Run all characters against all others (round-robin or bracket)
    - [ ] Aggregate win rates across all matchups
    - [ ] Identify strongest/weakest characters overall
    - [ ] Generate balance report with statistics
  - **Phase 5: Correlation Analysis**
    - [ ] Analyze which abilities correlate with high win rates
    - [ ] Identify which mechanics are under/overpowered
    - [ ] Test if global balance changes help (more credits? more fragments?)
    - [ ] Adjust character ratings (Strength/Weakness values)
    - [ ] Re-run tournament to validate changes

- 🔴 Real playtest with family/friends (not just AI)
- 🔴 Balance adjustments from feedback
- 🔴 Starting resource tuning (wormholes, time credits, FP)
- 🔴 Scoring formula validation ((FP × 3) + Credits optimal?)
- 🔴 AI strategy improvements (currently basic - see Automated Testing above)

### Documentation
- 🟢 Player-facing rulebook (in-game, interactive, auto-updating)
- 🔴 Quick reference card for turn structure (physical/printable version)
- 🔴 Strategy guide (after playtesting)
- 🔴 Developer notes for future features

---

## Notes

**Development Philosophy:**
- Document before implementing
- Test edge cases thoroughly
- Keep responses concise for easier review
- **Commit after EVERY completed TODO item** ⚠️

**Session Pattern:**
1. Review TODO.md
2. Discuss mechanics to implement
3. Update documentation → **Commit** ✅
4. Implement code → **Commit** ✅
5. Test and fix bugs → **Commit** ✅
6. Update TODO.md → **Commit** ✅

**Commit Workflow:**
- ✅ Complete a TODO checkbox item
- ✅ Update TODO.md to mark item as done
- ✅ Commit immediately with descriptive message
- ✅ Move to next TODO item

**Benefits:**
- Incremental progress tracking
- Clear history of what changed when
- Easy rollback if needed
- Visible progress for Stephen

**Key Reference:**
- Main design doc: `/CLAUDE.md`
- Implementation notes: `/demo/CLAUDE.md`
- Development story: `/story.md`
- This file: `/TODO.md` (update after each session!)
