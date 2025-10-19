# Restart Prompt for Automated Testing Framework

**Use this prompt when continuing work on the testing framework after clearing context.**

---

## Context Prompt

I'm working on "Anchored in Time," a board game about time travelers racing through timelines to claim territory. We just completed **Phase 1 of the Automated Testing Framework** to test character balance.

### What's Working

**Strategic AI is fully implemented and functional:**
- `/demo/test/ai-strategy.js` contains all strategic decision functions
- AI navigates to assigned timeline and plays to win
- Games complete in ~30-50 turns (validated with Alice vs Bob test: 49 turns)

**Testing infrastructure is complete:**
- `/demo/test/test-harness.html` - UI with board visualization
- `/demo/test/test-runner.js` - Orchestrates 1v1 games
- `/demo/test/game-metrics.js` - Tracks all data, exports JSON/CSV
- `/demo/test/index.js` - Integrated strategic AI into game loop

**Validation complete:**
- Ran 1v1 test successfully
- Board displays in real-time
- Metrics export to JSON/CSV
- All bugs fixed (undefined names, null dice, timing issues)

### Key Files to Review

1. `/SESSION-NOTES-2025-10-18.md` - Complete session summary
2. `/demo/test/TESTING-FRAMEWORK-PLAN.md` - Full framework documentation
3. `/TODO.md` - Updated with Phase 1 completion
4. `/demo/test/test-harness.html` - Open this to run tests

### What We Need Next

**Phase 2: Headless Mode & Multi-Game Testing**

We need to add:
1. **Headless mode toggle** (0ms delays, no UI updates, fast execution)
2. **"Run 10 Games" button** (with progress bar)
3. **"Run 100 Games" button**
4. **Aggregate statistics** across multiple games (win rates, averages)

The infrastructure is all there. We just need to:
- Add a checkbox: "Headless mode (faster)"
- Modify `test-runner.js` to skip delays when headless=true
- Add buttons for 10 and 100 game runs
- Display aggregate results after multi-game runs

### Current Test Results

Alice vs Bob (1v1):
- 49 turns to completion
- Winner declared correctly
- All metrics captured
- JSON/CSV exports working

### Questions Before Starting

1. Should we add headless mode first, or go straight to multi-game testing?
2. How should we display progress during 100-game runs? (Progress bar? Console only?)
3. Should we add character selection now, or keep testing with baseline players?

---

## Ready to Continue

When you're ready, I can:
- Add headless mode toggle to test-harness.html
- Implement multi-game runner with progress tracking
- Create aggregate statistics display
- Start testing character balance (once we have characters to test)

What would you like to work on first?
