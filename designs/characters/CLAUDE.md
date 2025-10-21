# Character Design - Anchored in Time

## =Ö **START HERE: Character Design Guide**

**Location:** `/designs/characters/CHARACTER_DESIGN_GUIDE.md`

Comprehensive guide for creating balanced character cards, including:
- **Data-driven power level ranges** (based on 308-game gauntlet testing)
- **Anti-patterns to avoid** (lessons from Imhotep's 81.5% win rate)
- **Approved ability categories** with proven examples
- **Testing methodology** for new characters

**Required reading before designing new characters!**

---

## Quick Reference

**Balance Formula:** Strength (6-10) + Weakness (1-6) = 10-12

**Power Level Targets:**
- Strength abilities: Power 6-7 (balanced to good)
- Weakness penalties: Power 3-6 (moderate to significant)

**Anti-Patterns (DO NOT USE):**
- L Credits per FP on assigned timeline (win-condition scaling)
- L Double-dipping value (same action, multiple benefits)
- L Uncapped scaling bonuses

**Testing Requirement:**
- New characters with untested mechanics MUST run gauntlet test
- Target win rate: 45-55%
- Document results in `/demo/test-results/findings/`

---

## File Organization

**Design Documentation:**
- `/CHARACTER_DESIGN_GUIDE.md` - Comprehensive design guide P **Start here**
- `/CLAUDE.md` - This file (quick reference)
- `/alpha/temp-chars.txt` - ChatGPT art prompts (25 characters)
- `/alpha/timeline.md` - Chronological timeline of all eras

**Implementation:**
- `/demo/classes/character.js` - Character definitions (code)
- `/demo/classes/characters.md` - Implementation notes (8/29 complete)

**Testing:**
- `/demo/test/headless-gauntlet.js` - Gauntlet runner
- `/demo/test-results/findings/` - Test results and theory documents
- `/demo/test-results/findings/METHODOLOGY.md` - Testing process

---

## Current Status

**Characters Implemented:** 8/29 (27% complete)
**Characters Tested:** 8 (via tournament), 1 (via dedicated gauntlet)
**Balance Issues:** 1 major (Imhotep v1 = 81.5% win rate)

**Next Steps:**
1. Review CHARACTER_DESIGN_GUIDE.md
2. Redesign Imhotep using approved alternatives
3. Test redesigned character via gauntlet
4. Continue implementing remaining 21 characters using guide

---

**Last Updated:** October 20, 2025
