# Timeline Racing - Development TODO

**Last Updated:** October 17, 2025

**Status Legend:**
- 🔴 Not Started
- 🟡 In Progress
- 🟢 Completed
- 🔵 On Hold / Needs Discussion

---

## High Priority (Next Session)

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
  - [ ] Visual indication of ownership (color-code or symbol) - TODO: Future enhancement
  - [ ] Update UI to show wormhole owner - TODO: Future enhancement
  - [x] Test interaction with Rewrite History (works - clears all wormholes regardless of owner)

- 🔴 **Player Character Cards** - Asymmetric abilities
  - **Design Spec:** `/CLAUDE.md` lines 196-208 (character card structure + balance)
  - **Code Location:** New file `/demo/classes/character.js` (create)
  - **UI Location:** `/demo/test/index.html` - add character selection panel
  - [ ] Design 10-20 character cards with Strength/Weakness/Neutral
  - [ ] Balance: Strength (6-10) + Weakness (1-4) = 10-12
  - [ ] Create character selection at game start
  - [ ] Implement character modifiers in game logic
  - [ ] Add character display to UI
  - [ ] Test balance through playtesting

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
- 🔴 Timeline convergence (6 timelines collapse to 1 endgame)
- 🔴 Time credit economy (costs for wormhole creation, actions)
- 🔴 Expanded card deck (16 → 30-50 cards)
- 🔴 Era-based abilities (optional mechanic, 50/50 on inclusion)
- 🔴 Advanced Time Machine powers beyond backward movement

### Polish & UX
- 🔴 Animations for movement, wormhole creation, fragment collection
- 🔴 Sound effects for key events
- 🔴 Better visual feedback for player actions
- 🔴 Tutorial/onboarding for first-time players
- 🔴 Keyboard shortcuts for movement controls

### Testing & Balance
- 🔴 Real playtest with family/friends (not just AI)
- 🔴 Balance adjustments from feedback
- 🔴 Starting resource tuning (wormholes, time credits, FP)
- 🔴 Scoring formula validation ((FP × 3) + Credits optimal?)
- 🔴 AI strategy improvements (currently basic)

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
