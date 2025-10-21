# Character Balance Testing Findings

**Purpose:** Document character balance issues discovered through systematic testing.

**Created:** October 20, 2025

---

## What's Here

### Process Documentation

**METHODOLOGY.md** - Complete testing framework
- 5-stage process: Discovery → Hypothesis → Testing → Analysis → Recommendation
- Repeatable approach for testing any character
- AWK command cheatsheet for data analysis
- Success metrics (balanced = 45-55% win rate)

### Character-Specific Findings

**imhotep.theory.md** - Imhotep's Heir dominance analysis
- **Hypothesis:** +3 credit bonus per FP creates unstoppable economic snowball
- **Test:** 308-game gauntlet (28 matchups × 11 games each)
- **Results:** 81.5% win rate (251/308 wins), 3 perfect sweeps (11-0)
- **Conclusion:** ✅ CONFIRMED - Catastrophically overpowered
- **Recommendations:** 4 balance options (reduce to +1 recommended)

---

## How to Use This Directory

### When Testing a New Character

1. **Run gauntlet test:**
   ```bash
   cd /home/stephen/Documents/boardgame/demo/test
   node headless-gauntlet.js --champion "CHARACTER NAME" --games 11 --output charname_gauntlet
   ```

2. **Analyze results:**
   - Check win rate (target: 45-55%)
   - Compare average turns to win
   - Review matchup patterns
   - Identify counters/weaknesses

3. **Document findings:**
   - Create `charname.theory.md` in this directory
   - Include hypothesis, test results, analysis
   - Propose balance changes if needed

4. **Reference:** Follow METHODOLOGY.md process

### Win Rate Interpretation

- **45-55%:** ✅ Balanced (approve character)
- **55-65%:** ⚠️ Strong (consider small nerf)
- **65-75%:** ❌ Overpowered (nerf required)
- **75%+:** 🚨 Catastrophically broken (major redesign)
- **35-45%:** ⚠️ Weak (consider small buff)
- **<35%:** ❌ Underpowered (buff required)

---

## Current Findings

| Character | Status | Win Rate | Notes |
|-----------|--------|----------|-------|
| Imhotep's Heir v1 | 🚨 BROKEN | 81.5% | +3 credits/FP scales with win condition |
| Grok the Swift | ✅ Balanced | ~38% (est) | +1 dice good but not dominant |
| [TBD] | Pending | - | Awaiting testing |

---

## Related Documentation

**Character Design:**
- `/designs/characters/CHARACTER_DESIGN_GUIDE.md` - Uses findings to create power level ranges
- `/designs/characters/CLAUDE.md` - Quick reference and file organization
- `/demo/classes/characters.md` - Implementation details

**Testing Tools:**
- `/demo/test/headless-gauntlet.js` - Gauntlet runner
- `/demo/test/headless-tournament.js` - Full tournament runner
- `/demo/test-results/` - Raw CSV data files

---

**Maintenance:** Add new `.theory.md` files as characters are tested. Update this README with summary table.
