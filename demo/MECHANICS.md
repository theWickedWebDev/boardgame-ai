# Timeline Racing - Complete Mechanics Documentation

**Last Updated:** October 15, 2025
**Status:** ✅ All core mechanics fully implemented and working
**Known Issues:** None (Time Machine respawn bug fixed)

---

## Table of Contents
1. [Board Structure](#board-structure)
2. [Turn Flow](#turn-flow)
3. [Movement System](#movement-system)
4. [Loop Completion](#loop-completion)
5. [Time Machine](#time-machine)
6. [Resources](#resources)
7. [Card System](#card-system)
8. [Win Condition](#win-condition)
9. [AI Players](#ai-players)
10. [Visual Features](#visual-features)

---

## Board Structure

### Grid Layout
- **9 parallel timelines:** A, B, C, D, E, F, G, H, I
- **21 positions per timeline:** 0-9, A-K (hexadecimal notation for columns 10-20)
- **Coordinate system:** Timeline-Position format (e.g., C-5, F-A, I-K)
- **All timelines equal:** Same length, same difficulty, no branching

### Board Elements
- **Players:** Colored circular tokens with player numbers
- **Wormholes:** Purple circles with 'W' marker (player-created)
- **Fixed Points:** Orange circles with 'F' marker (earned from loops)
- **Time Machine:** Golden pulsing circle with ⏰ icon (spawns at K position)

### Coordinate Examples
```
Position 0  = Column 0 (start)
Position 5  = Column 5
Position 10 = Column A
Position 15 = Column F
Position 20 = Column K (endpoint/loop trigger)
```

---

## Turn Flow

### Phase 1: Card Draw
- Player draws 1 card from deck
- Card effect executes immediately
- Some cards modify dice roll (bonus/penalty stored for next phase)
- Some cards skip entire turn (auto-advances to next player)

### Phase 2: Roll Dice
- Player rolls d6 (1-6)
- Apply any card modifiers (bonus/penalty)
- **Total moves = Roll + Bonus - Penalty**
- Minimum 0 moves (can't go negative)

### Phase 3: Movement
- Player uses arrow controls to move
- Each button press consumes 1 move
- Directions available:
  - **→ (Right):** Forward movement
  - **← (Left):** Backward movement (requires Time Machine)
  - **↑ (Up):** Jump to timeline above
  - **↓ (Down):** Jump to timeline below

### Phase 4: Optional Actions
- **Place Fixed Point:** If player has any available (free action)
- **End Turn Button:** Manual end if moves remaining

### Phase 5: Auto-End
- Turn automatically ends when moves = 0
- Or when player clicks "End Turn"
- Clears temporary states (path history, direction lock)
- Advances to next player

---

## Movement System

### Forward Movement (→)

**Basic Rules:**
- Moves 1 space forward (increasing position: 0→1→2...→K)
- ALWAYS available (default movement direction)
- Represents PAST→FUTURE timeline flow
- Each move consumes 1 from movement pool

**Special Interactions:**
- **Landing on Time Machine:** Automatic collection
- **Landing on player with Time Machine:** Automatic theft
- **Landing on wormhole (exactly, 0 moves left):** Forced traversal next turn
- **Passing through wormhole (moves remaining):** Optional use
- **Crossing position K:** Triggers loop completion (see Loop section)

**Direction Lock:**
- Once you move forward, **cannot move backward** this turn
- Lock clears at end of turn
- Vertical movement (↑↓) doesn't affect direction lock

---

### Backward Movement (←)

**Requirements:**
- **Must have Time Machine** collected
- If Time Machine not collected, button is disabled

**Basic Rules:**
- Moves 1 space backward (decreasing position: K→J→I...→0)
- Each move consumes 1 from movement pool
- Represents FUTURE→PAST timeline flow

**Special Interactions:**
- **Landing on player with Time Machine:** Automatic theft
- **Landing on position 0 and continuing backward:** Wraps to position K (reverse loop - no fixed point gain)

**Direction Lock:**
- Once you move backward, **cannot move forward** this turn
- Lock clears at end of turn
- Vertical movement (↑↓) doesn't affect direction lock

**Strategic Use:**
- Escape dangerous timeline positions
- Return to collect missed items
- Intercept other players from behind

---

### Vertical Movement (↑↓)

**Basic Rules:**
- Jumps between adjacent timelines at **same position**
- Timeline order: A-B-C-D-E-F-G-H-I (circular/wrapping)
- **↑ (Up):** Move to previous timeline (C→B, A→I wrapping)
- **↓ (Down):** Move to next timeline (C→D, I→A wrapping)

**Wormhole Mechanics:**

**Case 1: Wormhole exists in column**
- Traversal is **FREE** (doesn't consume move)
- Player chooses direction (up or down)
- Jumps to adjacent timeline
- Button shows as enabled even with 0 moves

**Case 2: No wormhole in column**
- **Costs 1 wormhole resource** to create
- **Costs 1 move** from movement pool
- Wormhole placed permanently at origin position
- Player jumps to adjacent timeline
- Button disabled if no wormhole resources available

**Case 3: Forced traversal**
- Player landed exactly on wormhole with 0 moves previous turn
- `player.mustTraverseWormhole = true` flag set
- On next turn/move, MUST use up or down
- Traversal is FREE (doesn't consume move)
- Flag clears after traversal

**Strategic Considerations:**
- Early wormholes = shared infrastructure (all players benefit)
- Late wormholes = tactical positioning
- Wormhole-heavy columns = high traffic areas
- Can escape hostile timelines
- Can create shortcuts

---

## Loop Completion

### Triggering a Loop
**Condition:** Player position advances from 20 (K) to 21
**Result:** Position wraps to 0, loop counter increments

### Rewards
- **+1 Fixed Point** added to player's available pool
- Fixed point can be placed later (stockpiling allowed)
- Player loopsCompleted counter increments

### Time Machine Spawning
**First Loop by Any Player:**
- Time Machine spawns at position K (20) on random timeline
- Only spawns if:
  1. Not already on board (`!game.board.timeMachine`)
  2. Not already collected (`!anyoneHasTimeMachine`)
- Appears as golden pulsing circle

**Subsequent Loops:**
- Check same conditions before spawning
- If Time Machine collected, does NOT respawn
- **Bug Fix (Oct 15):** Previously would respawn even when collected - now fixed

### Win Condition Check
- After each loop, check if `player.loopsCompleted >= 3`
- First player to 3 loops triggers game end
- All players finish current turn, then scoring begins

---

## Time Machine

### Spawning
**Trigger:** First player completes first loop
**Location:** Random timeline, position K (20)
**Visual:** Golden pulsing circle with ⏰ icon
**Animation:** Pulsing glow effect

### Collection
**Method:** Land on Time Machine position
**Result:**
- `player.hasTimeMachine = true`
- Time Machine removed from board
- Player token gains small ⏰ marker (top-right corner)
- Backward movement (←) enabled

### Stealing
**Method:** Land on another player who has Time Machine
**Works from:**
- Forward movement
- Backward movement
- Wormhole traversal

**Result:**
- Thief: `hasTimeMachine = true`
- Victim: `hasTimeMachine = false`
- Thief gains backward movement ability
- Victim loses backward movement ability

### Strategic Value
- **Mobility:** Only way to move backward
- **Tactical:** Can intercept other players
- **Vulnerable:** Can be stolen by landing on you
- **Visible:** ⏰ marker makes holder obvious target

### Implementation Details
**Bug Fix (Oct 15):**
- Added check: `const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine)`
- Applied to three spawn locations:
  1. Normal loop completion (index.js:287-291)
  2. Forward Flash card (index.js:87-91)
  3. Time Storm card (index.js:120-124)
- Prevents Time Machine from respawning after collection

---

## Resources

### Wormholes

**Starting Amount:** 10 per player
**Purpose:** Create vertical connections between timelines
**Cost:** 1 wormhole resource per creation
**Movement Cost:** 1 move when creating, 0 moves when using existing

**Creation:**
- During movement phase, press ↑ or ↓
- If no wormhole exists in column: create one, jump to adjacent timeline
- Wormhole placed at ORIGIN position (before jump)
- Permanent once placed

**Usage (by any player):**
- Passing through wormhole with moves remaining: optional use
- Landing exactly on wormhole with 0 moves: forced traversal next turn
- Traversing existing wormhole: FREE (no move cost)

**Strategic Value:**
- Early wormholes: shared infrastructure, benefits all
- Late wormholes: tactical positioning, surgical strikes
- Wormhole chains: create "highways" across timelines
- Defensive: escape routes from dangerous positions
- Offensive: force opponents off optimal timelines

---

### Fixed Points

**Earning:** 1 per loop completion
**Starting Amount:** 0 (must earn by looping)
**Stockpiling:** Unlimited (can save multiple)
**Placement:** Only on current position
**Cost:** FREE (no resource cost)
**Permanence:** Cannot be removed once placed

**Visual:** Orange circles with 'F' marker

**Current Purpose:** Decorative/scoring (3 points each at game end)

**Future Purpose (planned):**
- Timeline convergence mechanic
- Force wormhole traversal when placed on wormhole
- Create stable points in time
- Interaction with Time Machine convergence

**Strategic Considerations:**
- When to place: immediate vs stockpile for better position
- Where to place: high-traffic vs strategic locations
- Scoring: Each worth 3 points at game end

---

### Time Credits

**Starting Amount:** 15 per player
**Purpose:** Currency for future mechanics (currently not consumed)
**Display:** Shown in player stats panel
**Scoring:** +1 point each at game end

**Planned Uses:**
- Wormhole creation cost
- Special ability activation
- Card effects
- Trade with other players

**Current Implementation:**
- Tracked but not consumed
- Can be gained/lost via cards:
  - Chrono Bonus: +3 credits
  - Time Tax: -2 credits

---

## Card System

### Card Categories

**Total Cards:** 16 implemented

**Positive/Helpful (Green):**
1. **Temporal Acceleration** - +2 moves this turn
2. **Quantum Leap** - +3 moves this turn
3. **Wormhole Discovery** - Gain 2 wormholes
4. **Spatial Rift** - Gain 3 wormholes
5. **Chrono Bonus** - Gain 3 time credits
6. **Forward Flash** - Jump forward 3 spaces
7. **Temporal Anchor** - Gain 1 fixed point

**Negative/Chaotic (Red):**
8. **Temporal Drag** - -1 move this turn
9. **Paradox Loop** - Skip your turn!
10. **Time Tax** - Lose 2 time credits
11. **Wormhole Collapse** - Remove 1 random wormhole

**Choice/Tactical (Blue):**
12. **Timeline Jump** - Move to adjacent timeline (random)
13. **Butterfly Effect** - Roll the dice again

**Interactive/Multi-Player (Purple):**
14. **Time Storm** - All players move forward 1 (avoiding wormholes)
15. **Grand Theft Temporal** - Steal Time Machine from holder

**Silly/Humor (Brown):**
16. **Déjà Vu** - Nothing happens... or did it? (message appears twice)

### Card Execution Timing

**Before Dice Roll:**
- Temporal Acceleration (stores +2 bonus)
- Quantum Leap (stores +3 bonus)
- Temporal Drag (stores -1 penalty)
- Paradox Loop (skips entire turn)

**Immediate Execution:**
- Wormhole Discovery (gain 2 wormholes)
- Spatial Rift (gain 3 wormholes)
- Chrono Bonus (gain 3 time credits)
- Time Tax (lose 2 time credits)
- Timeline Jump (move to adjacent timeline)
- Forward Flash (move forward 3 spaces)
- Temporal Anchor (gain 1 fixed point)
- Wormhole Collapse (remove 1 wormhole)
- Grand Theft Temporal (steal Time Machine)
- Déjà Vu (log message)

**After Dice Roll:**
- Butterfly Effect (re-roll the dice)

**Multi-Player Effects:**
- Time Storm (all players move forward 1)

### Card Mechanics Details

**Forward Flash:**
- Calls `player.moveForward(3)`
- Can trigger loop completion
- If loop completes, checks Time Machine spawn conditions
- Lands on Time Machine = automatic collection

**Time Storm:**
- All players move forward 1 space
- Clears `mustTraverseWormhole` flags (storm pushes through)
- Each player's loop checked independently
- Can cause multiple Time Machine spawn checks

**Grand Theft Temporal:**
- Finds player with `hasTimeMachine = true` (not self)
- Transfers Time Machine to card player
- If no one has it: "No one has the Time Machine to steal!"
- If player already has it: "Already has the Time Machine! Card wasted."

**Wormhole Collapse:**
- Selects random wormhole from `game.board.wormholes[]`
- Removes it from board permanently
- If no wormholes exist: "No wormholes to collapse!"

### Deck Management
- **Shuffle:** Deck shuffled at game initialization
- **Draw:** Cards drawn from top of deck
- **Discard:** Used cards go to discard pile
- **Reshuffle:** When deck empty, discard pile shuffles back to deck
- **Deck Size Display:** Shows remaining cards in deck and discard pile

---

## Win Condition

### Game End Trigger
**Condition:** First player to complete 3 loops
**Check Timing:** After each loop completion
**Process:**
1. Check `player.loopsCompleted >= 3`
2. If true, set `game.gameOver = true`
3. Set `game.winner = player`
4. Calculate scores for all players
5. Display final scores and winner announcement

### Scoring Formula
```
Total Score = (Fixed Points Placed × 3) + (Time Credits Remaining × 1)
```

**Example Scoring:**
```
Player 1: 5 fixed points × 3 = 15 points
          8 time credits × 1 = 8 points
          Total = 23 points

Player 2: 4 fixed points × 3 = 12 points
          12 time credits × 1 = 12 points
          Total = 24 points

Winner: Player 2 (24 > 23)
```

### Scoring Breakdown
**Fixed Points (3 pts each):**
- Earned by completing loops
- Must be placed on board to count
- Stockpiled fixed points don't count

**Time Credits (1 pt each):**
- Remaining credits at game end
- Started with 15
- Can be gained/lost via cards

**Future Scoring (planned):**
- Wormhole usage bonuses (+5 pts per use by others)
- Time Machine holder bonus
- Character ability bonuses

---

## AI Players

### AI Configuration
- **Player 2 (Bob):** AI, starts at F-7
- **Player 3 (Carol):** AI, starts at A-5
- **Player 4 (Diana):** AI, starts at E-2
- **Player 1 (Alice):** Human, starts at C-16 (testing position near Time Machine)

### AI Decision Making

**Turn Sequence:**
1. Draw card (750ms delay)
2. Roll dice (750ms delay)
3. Make moves (750ms delay per move)
4. Repeat until moves = 0

**Movement Strategy:**

**Priority 1: Forced Wormhole**
```javascript
if (player.mustTraverseWormhole) {
  return random choice: 'up' or 'down'
}
```

**Priority 2: Optional Wormhole**
```javascript
if (on wormhole position && random < 0.5) {
  return random choice: 'up' or 'down'
}
```

**Priority 3: Backward Movement**
```javascript
if (has Time Machine && position < 5 && random < 0.3) {
  return 'left'
}
```

**Priority 4: Wormhole Creation**
```javascript
if (wormholes > 5 && random < 0.2) {
  return random choice: 'up' or 'down'
}
```

**Priority 5: Default Forward**
```javascript
return 'right'
```

### AI Turn Flow
- `async executeAITurn()` function
- 750ms delays between actions for visibility
- Calls `updateUI()` after each action
- Chains AI turns automatically if multiple AIs in sequence
- Human player interaction pauses AI chain

---

## Visual Features

### Board Display

**Grid Layout:**
- Column headers: 0-9, A-K
- Row labels: A-I (timeline names)
- 9×21 grid of circular nodes
- Node size: 40px diameter

**Node States:**
- Default: Gray circle (#333 background, #444 border)
- Path Highlight: Yellow glow (current player's path this turn)
- Fixed Point: Orange circle (#ffa500 background, 'F' label)
- Wormhole: Purple circle (#9370db background, 'W' label)
- Time Machine: Gold circle (#ffd700 background, ⏰ icon, pulsing animation)

**Player Tokens:**
- Size: 24px diameter
- Colors:
  - Player 1 (Alice): Red (#ff4444)
  - Player 2 (Bob): Blue (#4444ff)
  - Player 3 (Carol): Green (#55dd55)
  - Player 4 (Diana): Orange (#ffaa44)
- White border (2px)
- Positioned absolutely within nodes
- Inactive players: 40% opacity + 30% grayscale

**Multiple Players at Same Position:**
- 1 player: centered (50%, 50%)
- 2 players: horizontal split (25%, 75%)
- 3 players: triangle arrangement (30% top, 70% bottom-left/right)
- 4 players: square corners

**Time Machine Marker on Player:**
- Small ⏰ icon (14px)
- Top-right corner of player token (-2px, -2px)
- Always visible
- Pointer events disabled (no click interference)

### Current Player Panel (Left)

**Avatar:**
- 80px circle
- Player color background
- Player number (large font)
- White border

**Stats Display:**
- Name
- Position (Timeline-Column format)
- Time Credits
- Wormholes remaining
- Fixed Points available
- Loops Completed
- Time Machine status:
  - YES: Gold background (#ffd700), gold border
  - NO: Dark background (#2a2a2a), gray border

### Card Display Panel (Right)

**Current Card:**
- Card name (bold, yellow)
- Card description (gray text)
- Border color by category:
  - Positive: Green (#449944)
  - Negative: Red (#994444)
  - Choice: Blue (#444499)
  - Interactive: Purple (#994499)
  - Silly: Brown (#aa7733)

**Deck Info:**
- Deck size (cards remaining)
- Discard pile size
- Small gray text

### Movement Controls

**Arrow Pad:**
- 3×3 grid layout
- Large arrow buttons (50×50px)
- Button positions:
  - ↑ : Column 2, Row 1
  - ← : Column 1, Row 2
  - ↓ : Column 2, Row 3
  - → : Column 3, Row 2
- Disabled state: Grayed out, no hover effect

**Movement Info:**
- "Moves remaining: X" counter
- Updates after each move
- Large yellow text

**Direction Indicators:**
- Left arrow disabled if moved forward this turn
- Right arrow disabled if moved backward this turn
- Up/down arrows show wormhole availability

### Game Log

**Display:**
- Scrolling message feed
- Max height: 200px
- Auto-scroll to bottom on new messages
- Small monospace font (12px)

**Message Types:**
- Normal: Gray text (#aaa)
- Highlighted: Yellow text (#ffff44, bold)

**Events Logged:**
- Card draws
- Dice rolls
- Movement actions
- Wormhole creation/traversal
- Time Machine collection/theft
- Loop completions
- Turn changes
- Game end

### Debug Controls

**Card Selection:**
- 16 small buttons with abbreviated card names
- Force specific card draw (bypasses random draw)
- Useful for testing specific card effects

**Dice Selection:**
- 6 buttons (1-6)
- Force specific dice roll
- "Roll" button for random roll

**Debug Log:**
- "Download Debug Log" button (top-right, fixed position)
- Downloads timestamped log of renderBoard calls
- Shows Time Machine state changes
- Useful for debugging state issues

---

## Implementation Notes

### Clean Architecture
- **Domain Layer:** `/classes/` - Pure logic, no DOM
- **Application Layer:** `/test/index.js` - Game functions, state management
- **Presentation Layer:** `/test/index.html` - DOM rendering, event handling

### State Flow
```
User Input → Event Handler → Game Logic Function → State Mutation → updateUI() → Re-render
```

### Key Files
- `player.js`: Movement logic, resource management
- `board.js`: Board state, wormholes, fixed points, Time Machine
- `game.js`: Turn management, win condition, scoring
- `card.js`: Card definitions and effects
- `deck.js`: Shuffling, drawing, discarding
- `index.js`: API layer between UI and classes
- `index.html`: All DOM manipulation and rendering

### Testing Approach
- Manual testing via HTML interface
- Debug controls for deterministic scenarios
- AI players for automated playtesting
- Log system for tracking state changes

---

## Future Enhancements

### Planned Features
- **Character Cards:** Asymmetric player abilities
- **Timeline Convergence:** Fixed points create forced routes
- **Time Credit Economy:** Costs for wormhole creation, abilities
- **More Cards:** Expand deck to 30-50 cards
- **Multiplayer Online:** Network play
- **Tournament Mode:** Best of 3/5 games

### Balance Adjustments Needed
- Fixed point scoring value (currently 3 pts)
- Time credit scoring value (currently 1 pt)
- Starting resources (15 credits, 10 wormholes)
- Win condition (3 loops vs 2 or 4)
- Card distribution (frequency of each card type)

### Known Issues
- None currently (Time Machine bug fixed Oct 15)

---

**End of Mechanics Documentation**
