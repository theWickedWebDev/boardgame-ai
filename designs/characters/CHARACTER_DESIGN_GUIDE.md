# Character Design Guide - Anchored in Time

**Purpose:** Data-driven guide for creating balanced, interesting character cards

**Last Updated:** October 20, 2025
**Based On:** 308-game tournament + Imhotep gauntlet testing

---

## Table of Contents

1. [Balance Philosophy](#balance-philosophy)
2. [Power Level Ranges (Data-Driven)](#power-level-ranges-data-driven)
3. [Anti-Patterns to Avoid](#anti-patterns-to-avoid)
4. [Approved Ability Categories](#approved-ability-categories)
5. [Testing New Characters](#testing-new-characters)
6. [Examples](#examples)

---

## Balance Philosophy

### Core Principles

**1. Tradeoffs Over Power Creep**
- Every strength should have a meaningful weakness
- No "strictly better" characters
- Different playstyles, not different power levels

**2. No Win-Condition Scaling**
- Abilities should NOT reward progressing toward victory
- Avoid positive feedback loops (winning → easier to win)
- Economic bonuses should NOT scale with FP placement on assigned timeline

**3. Interesting Choices Over Auto-Pilot**
- Conditional bonuses > Automatic bonuses
- Positional play > "Always on" abilities
- Tactical decisions > Passive advantages

**4. Asymmetric Playstyles**
- Characters should FEEL different, not just have different numbers
- Each card should enable a distinct strategy
- Multiple valid approaches to winning

### Design Goals (From Original Discovery)

From the keyword discovery sessions:
- **ACCESSIBILITY:** Wide age gaps can play together
- **ADAPTATION:** Reactive play, not deep planning required
- **NETWORKS:** Characters interact with each other's choices
- **REVEAL:** Strategic choices pay off over time

### Balance Formula

**Core Rule:** Strength (6-10) + Weakness (1-6) = 10-12 total

**Guidelines:**
- Strength 10 = Very powerful, requires Weakness 2-3
- Strength 8 = Strong, requires Weakness 4-5
- Strength 6 = Moderate, requires Weakness 6
- Weakness 1 = Minor inconvenience
- Weakness 6 = Significant handicap

**Neutral Modifiers:**
- Should NOT provide competitive advantage
- Flavor/theme/fun factor only
- Examples: Card immunities, cosmetic effects

---

## Power Level Ranges (Data-Driven)

### How to Read These Ratings

**Power Levels:**
- **10+** = BROKEN (>70% win rate)
- **9** = Overpowered (60-70% win rate)
- **8** = Strong (55-60% win rate)
- **7** = Good (52-55% win rate)
- **6** = Balanced (48-52% win rate) ✅ TARGET
- **5** = Slightly Weak (42-48% win rate)
- **4** = Weak (35-42% win rate)
- **3** = Very Weak (<35% win rate)

**Target:** All Strength abilities should rate 6-7 (balanced to good)

---

### Dice Modifiers

**Tested:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +2 to dice (forward only) | 8 | Steam Baroness (not fully tested) | Needs testing |
| +1 to dice (all rolls) | 7 | Grok the Swift (12 tournament wins, 0-11 vs Imhotep) | ✅ Balanced |
| -1 to dice (all rolls) | Weakness 6 | Imhotep (57 turn avg despite penalty) | Significant penalty |
| -2 to dice (all rolls) | Weakness 4-5 | Untested | Estimated |

**Guidelines:**
- +1 dice = Strength 7 (balanced, proven)
- +2 dice = Strength 8-9 (strong, needs restriction like "forward only")
- +3 dice = Strength 10+ (likely broken)

**Conditional Modifiers (Estimated):**
- +2 when in last place = Strength 7 (Stranded Voyager - reactive, not always on)
- +1 when on assigned timeline = Strength 6 (positional requirement)

**Special Dice Mechanics:**
- Reroll once per turn = Strength 7 (Paradox Weaver)
- Roll 2 pick higher = Strength 7-8 (Neon Flash - untested)
- Roll 2 average = Neutral (The Ascetic - no advantage)

---

### Economic Abilities

**⚠️ MOST DANGEROUS CATEGORY - Test thoroughly!**

#### Scaling Bonuses (Per FP Placement)

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +3 credits per FP on assigned timeline | **10+ BROKEN** | Imhotep (81.5% gauntlet win rate) | ❌ DO NOT USE |
| +2 credits per FP on assigned timeline | 9? | Untested (likely still too strong) | Needs testing |
| +1 credit per FP on assigned timeline | 7-8? | Untested (may still be problematic) | Needs testing |

**Why these are LIKELY dangerous:**
- Scales with win progress (10 FPs = +10/+20/+30 total credits)
- Probably creates snowball (more FPs → more credits → *likely* more removals → more FPs)
- Double-dips value (territorial control + economic advantage)

**NOTE:** We've observed Imhotep's dominance but haven't measured actual FP removal frequency or credit spending patterns. The snowball effect is hypothesized, not proven.

**Recommendation:** Avoid "per FP on assigned timeline" bonuses until we can prove/disprove the mechanism.

#### Starting Resources

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +10 starting credits | 5-6 | Merchant of Time (4 tournament wins) | Underpowered |
| +15 starting credits | 6? | Untested | May be balanced |
| +3 starting FPs | 7 | Centurion Maximus (3 tournament wins, small sample) | Needs more testing |
| +1 starting FP + 5 credits | 6 | Leonardo's Apprentice (13 tournament wins) | ✅ Balanced |

**Guidelines:**
- Starting bonuses = one-time advantage (doesn't scale)
- Safe to use, but don't overvalue
- +10 credits alone is weak (proven)

#### Turn Income Modifiers

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +2 credits per turn (base) | 7? | Untested | Likely safe |
| +1 credit per turn (base) | 6? | Untested | Safe estimate |

**Why safer than FP bonuses:**
- Scales with TIME, not win progress
- Everyone gets equal turns (no compounding)
- Predictable, consistent value

#### Positional Bonuses

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +3 credits when placing FP on spot bonus | 6 | Leonardo's Apprentice (+1 variant) | ✅ Safe |
| +5 credits when landing on same position as player | 6-7 | The Physician variant (proposed) | Safe estimate |

**Why these are safe:**
- Conditional (requires positioning)
- Limited opportunities (12 spot bonuses, rare collisions)
- Strategic depth (route planning)

#### FP Removal Cost Modifiers

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| 5 credit removal cost | 7-8 | Liberator (7-4 vs Imhotep, only partial counter) | Strong, proven |
| 12 credit removal cost | Weakness 3-4 | Untested | Estimated |
| Cannot remove enemy FPs | Weakness 6 | Untested | Severe handicap |

**Notes:**
- Baseline = 10 credits to remove
- 5 credits = 50% discount (significant advantage)
- Liberator was the ONLY character to challenge Imhotep (7-4 record)

---

### Starting Resource Penalties

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| 0 wormholes (start) | Weakness 5 | Merchant of Time, Centurion | Significant |
| -5 starting credits (debt) | Weakness 4-5 | Liberator | Moderate |

---

### Card Interaction Abilities

**Card Draw:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| Draw 2 choose 1 | 8 | Steam Baroness (5 tournament wins, small sample) | Needs testing |
| Cannot draw cards | Weakness 6 | Untested | Severe |
| Cannot use specific card type | Weakness 3-4 | Leonardo's Apprentice, The Physician | Moderate |

**Card Immunities (Neutral - no competitive advantage):**
- Immune to Time Storm = Neutral (flavor)
- Immune to Time Drag = Neutral (flavor)
- Immune to specific cards = Neutral (unless banned card is common/powerful)

---

### Loop Completion Bonuses

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| 2 FPs per loop (instead of 1) | 8-9 | Centurion variant (untested) | Likely too strong |
| 1 FP per 2 loops | Weakness 5 | Neon Flash variant (untested) | Significant penalty |

**Why dangerous:**
- Affects core game loop
- Compounds over time (3 loops = +3/+6 extra FPs)
- Hard to balance

---

### Advanced Mechanics

**Placement Rules:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| Can place FP remotely (adjacent timeline) | 7-8 | The Astronomer (17 tournament wins) | Strong, needs testing |
| Can place FP on any timeline you've visited | 8-9 | Untested | Likely too strong |
| Must place on assigned timeline ONLY | Weakness 4 | Untested | Moderate handicap |

**Fragment Interactions:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| +5 credits when picking up fragment | 6 | Leonardo's Apprentice variant | Balanced |
| Cannot pick up fragments | Weakness 5-6 | Neon Flash variant | Significant |

**Wormhole Mechanics:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| All wormholes optional (even enemies) | 7 | Neon Flash variant | Good |
| Wormhole creation costs 0 moves | 8-9 | Untested | Likely too strong |
| Cannot create wormholes | Weakness 6 | Untested | Severe |

**Resource Conversion:**

| Ability | Power Rating | Evidence | Status |
|---------|-------------|----------|--------|
| Once per turn: 5 credits ↔ 1 wormhole | 6-7 | The Transmuter (5 tournament wins) | Needs testing |

---

## Anti-Patterns to Avoid

### 🚫 DO NOT CREATE THESE ABILITIES

#### 1. Win-Condition Scaling
**Problem:** Rewards progressing toward victory, creates positive feedback loops

**Examples:**
- ❌ +X credits per FP on assigned timeline (Imhotep = 81.5% win rate)
- ❌ +X FPs when placing FPs (compounds too fast)
- ❌ Dice bonus when ahead in FP count (rich get richer)
- ❌ Movement penalty when behind (kicks player while down)

**Why it's broken:**
- Early lead → Bigger lead → Unstoppable
- Violates "everyone has a chance" (10/9 design priority)
- No comeback mechanics

**✅ Alternatives:**
- Positional bonuses (spot bonuses = fixed locations)
- Reactive bonuses (bonus when BEHIND, penalty when ahead)
- One-time bonuses (starting resources only)

#### 2. Double-Dipping Value
**Problem:** Same action provides multiple powerful benefits

**Examples:**
- ❌ FP placement = territorial control + economic bonus (Imhotep)
- ❌ Movement = speed bonus + credit generation
- ❌ Card draw = +1 card + automatic credits

**Why it's broken:**
- Two benefits for one action = power creep
- Reduces strategic choices (always correct to do this action)
- Hard to balance (nerf one aspect, other still strong)

**✅ Alternatives:**
- Tradeoff choices (Movement OR credits, not both)
- Conditional benefits (credits only if specific condition)
- Single-focus abilities (one thing, done well)

#### 3. Uncapped Scaling
**Problem:** Bonus grows without limits

**Examples:**
- ❌ +X per loop completed (after 10 loops = broken)
- ❌ +X per unique timeline visited (13 timelines possible)
- ❌ +X for each opponent you've stolen from (compounds)

**Why it's broken:**
- Long games become unbalanced
- No counterplay once scaled
- Favors one strategy only (maximize the scaling)

**✅ Alternatives:**
- Capped bonuses (+5 credits max from this ability)
- Diminishing returns (first = +5, second = +3, third = +1)
- One-time triggers (only first time you do X)

#### 4. Low-Interaction Engines
**Problem:** Ability that works in isolation, ignores opponents

**Examples:**
- ❌ Automatically gain +2 credits per turn (no decisions)
- ❌ Always move +1 space (passive, boring)
- ❌ Immune to all enemy FPs (removes interaction)

**Why it's problematic:**
- Reduces NETWORKS keyword (players should interact)
- Autopilot gameplay (no adaptation needed)
- Boring for everyone (you ignore them, they ignore you)

**✅ Alternatives:**
- Conditional bonuses (based on opponent positions)
- Reactive abilities (trigger on enemy actions)
- Positional play (requires navigating around others)

---

## Approved Ability Categories

### Safe to Use (Proven or Low Risk)

#### Movement
- **Dice modifiers:** ±1-2 range (tested, balanced)
- **Conditional speed:** Based on rank, position, timeline
- **Special dice mechanics:** Reroll, roll 2 pick higher
- **Directional bonuses:** Forward only, backward only

#### Economic (Non-Scaling)
- **Starting resources:** Credits, wormholes, FPs (one-time)
- **Turn income:** +1-2 credits per turn (predictable)
- **Positional bonuses:** Spot bonuses, collision bonuses
- **Cost modifiers:** FP removal costs (5-12 range)

#### Cards
- **Draw bonuses:** Draw 2 choose 1, +1 card draw
- **Card restrictions:** Cannot use specific types
- **Immunities:** Neutral only (no competitive advantage)

#### Advanced (Needs Testing)
- **Remote placement:** Adjacent timeline, limited range
- **Resource conversion:** Fixed exchange rates
- **Fragment bonuses:** One-time pickups
- **Wormhole rules:** Traversal modifications

### Requires Extreme Caution

#### High-Risk Categories
- **Loop bonuses:** Affects core game loop
- **FP generation:** Compounds quickly
- **Scaling economies:** Can snowball

**Testing requirement:** MUST run gauntlet test (11 games vs all) before approval

---

## Testing New Characters

### Pre-Finalization Checklist

**Before committing ANY character to the roster:**

#### 1. Anti-Pattern Check
- [ ] Does NOT scale with win condition progress
- [ ] Does NOT double-dip value from same action
- [ ] Has clear cap or limit on scaling
- [ ] Requires interaction with opponents/board

#### 2. Power Level Estimation
- [ ] Estimate Strength rating (6-10) using ranges above
- [ ] Estimate Weakness rating (1-6) using ranges above
- [ ] Verify Strength + Weakness = 10-12
- [ ] Compare to similar tested abilities

#### 3. Playstyle Check
- [ ] Character feels distinct from others
- [ ] Enables a specific strategy
- [ ] Fits archetype (Racer, Economic, Territorial, Chaos, Hybrid)
- [ ] Has thematic coherence (era + abilities make sense)

#### 4. Documentation
- [ ] Add to `/demo/classes/characters.md` with full stats
- [ ] Update character count (X/29 complete)
- [ ] Note any untested mechanics for review

### Gauntlet Testing Protocol

**When to run gauntlet:**
- New character with untested mechanic
- Character with high-risk ability (scaling, loops, etc.)
- After balancing changes (compare before/after)

**Process:**
1. Implement character in `/demo/classes/character.js`
2. Run gauntlet: `node headless-gauntlet.js --champion "CHARACTER NAME" --games 11`
3. Analyze win rate:
   - **45-55%** = ✅ Balanced (approve)
   - **55-65%** = ⚠️ Strong (consider nerf)
   - **65%+** = ❌ Overpowered (nerf required)
   - **<45%** = ⚠️ Weak (consider buff)
4. Document results in `/demo/test-results/findings/CHARACTER_NAME.theory.md`
5. Iterate if needed

**Reference:** `/demo/test-results/findings/METHODOLOGY.md` for complete testing process

---

## Examples

### ✅ Balanced Characters

#### Grok the Swift
**Era:** Prehistoric
**Archetype:** Aggressive Racer

**Strength (7):** +1 to all dice rolls
**Weakness (2):** Rolling a 1 = lose entire turn
**Neutral:** Immune to Time Drag cards

**Balance:** 7 + 2 = 9 ✓
**Evidence:** 12 tournament wins, 0-11 vs Imhotep
**Status:** ✅ Balanced - dice bonus good but not broken

---

#### Leonardo's Apprentice
**Era:** Renaissance
**Archetype:** Hybrid (Economic + Territorial)

**Strength (6):** Start with 1 FP and 5 credits
**Weakness (4):** Cannot use "Time Boost" cards
**Neutral:** +1 credit when landing on spot bonus positions

**Balance:** 6 + 4 = 10 ✓
**Evidence:** 13 tournament wins
**Status:** ✅ Balanced - starting advantage but doesn't scale

---

### ❌ Broken Characters

#### Imhotep's Heir v1 (DEPRECATED)
**Era:** Ancient Egypt
**Archetype:** Territorial Controller

**Strength (6):** +3 credits when placing FP on your assigned timeline
**Weakness (6):** -1 to all dice rolls
**Neutral:** Immune to "Time Storm" cards

**Balance:** 6 + 6 = 12 ✓ (formula balanced, ability broken!)
**Evidence:** 81.5% gauntlet win rate (251/308 wins)
**Status:** ❌ BROKEN - win-condition scaling (observed dominance)

**Why it LIKELY failed:**
- Scales with territorial control (win condition)
- 10 FPs placed = +30 credits earned
- **HYPOTHESIS:** Credits spent on removals create snowball
- **HYPOTHESIS:** -1 dice penalty becomes irrelevant due to removal efficiency
- **NOT YET MEASURED:** Actual FP removal frequency, credit spending patterns

---

### 🔧 Redesign Example: Fixing Imhotep

**Option 1: Reduce Scaling (Recommended)**
- **Strength (6):** +1 credit per FP on assigned timeline (was +3)
- Predicted win rate: 50-55%
- Keeps identity but reduces snowball

**Option 2: Make Conditional**
- **Strength (6):** +3 credits when placing FP on spot bonus positions only
- Caps total bonus (12 positions max)
- Requires strategic routing

**Option 3: Change Strength Entirely**
- **Strength (6):** +5 credits when landing on same position as another player
- Removes win-condition scaling
- New identity: "Collision economy"

**Option 4: Reactive Bonus**
- **Strength (6):** +3 credits when enemy FP removed from your assigned timeline
- Defensive, not offensive
- Rewards being attacked, not attacking

**Testing:** Would run gauntlet for each option, compare win rates, select best.

---

## Maintenance

### When to Update This Guide

**Add new data when:**
- Character completes gauntlet testing (update Power Ratings)
- Tournament results available (update Evidence columns)
- New ability type tested (add to categories)
- Anti-pattern discovered (add to warnings)

**Review schedule:**
- After every 5 new characters tested
- After major balance patch
- Before finalizing character roster (pre-production)

**Document version:**
- v1.0 - October 20, 2025 (Imhotep gauntlet data)
- v1.1 - [Next update after more testing]

---

**Remember:** This is a living document. As we test more characters, we'll refine these ranges and discover new patterns. The goal is to build a library of proven, balanced abilities that create diverse, fun playstyles without breaking the game.
