# Imhotep's Heir Dominance - Theory & Testing

## Observation (Tournament Data: Oct 19, 2025)

**Source:** Full tournament with 308 games, 28 matchups (single-elimination bracket)

**Imhotep's Performance:**
- **43 wins** (14% win rate vs 10.6% expected if balanced)
- **Fastest average win: 57 turns** (next fastest winner: 68 turns)
- **Lower final credits than top performers** (212 avg vs 237 for The First Artist)
- **Has a -1 dice penalty** (should be SLOWER, not faster)

**Character Abilities:**
- **Strength (6):** +3 credits when placing FP on your assigned timeline
- **Weakness (6):** -1 to all dice rolls
- **Neutral:** Immune to "Time Storm" cards
- **Balance:** 6 + 6 = 12 ✓

## Hypothesis

**Imhotep's +3 credit bonus (when placing FP on assigned timeline) creates a snowballing economic advantage that massively outweighs the movement penalty.**

### Supporting Logic

1. **Credit economy is king** - FP removal costs 10 credits (or 1 fragment)
2. **Bonus stacks rapidly** - Imhotep earns +3 credits EVERY time they place FP on their assigned timeline
3. **Early game advantage:** 1-2 FPs placed = +3-6 credit head start
4. **Mid game dominance:** 5-7 FPs placed = +15-21 credits earned from bonus alone
5. **Enables aggressive removal** - This allows more frequent enemy FP removal = faster timeline claim
6. **Dice penalty is irrelevant** - The -1 dice penalty slows total movement BUT doesn't matter if you can afford to clear blockers efficiently

### Counter-Evidence to Address

- **Lower final credits** suggests they're SPENDING efficiently, not hoarding
- **Average game length** only 53 turns for Ice Stalker vs 58 for Imhotep (but Ice Stalker only 4 wins vs 43)
- **Does the bonus work equally well against all opponent types?**

## Test Plan: The Gauntlet

**Test Design:** Imhotep vs all 28 other characters, head-to-head (1v1)
- **28 matchups** (one per opponent character)
- **11 games per matchup** (for statistical significance)
- **Total: 308 games** (matching original tournament size)

### Metrics to Confirm/Refute Hypothesis

1. **Credit spending patterns** - Does Imhotep spend more on FP removal than opponents?
2. **Enemy FP removal count** - Does Imhotep remove more enemy FPs than opponents?
3. **Win rate consistency** - Does Imhotep dominate ALL matchups or just certain characters?
4. **Turn-to-win correlation** - Do faster wins correlate with more credit spending?
5. **Credit accumulation over time** - Does the +3 bonus create visible economic divergence?

### Expected Outcomes if Hypothesis is TRUE

- Imhotep should win **60-70% of all matchups** (not just 50%)
- Average turns to win should be **under 60 turns**
- Credit spending on FP removal should be **higher than opponents**
- Win rate should be **consistent across most matchups** (not matchup-dependent)

### Expected Outcomes if Hypothesis is FALSE

- Win rate closer to 50% overall
- Certain characters should counter Imhotep effectively
- Credit bonus should NOT translate to faster wins
- Dice penalty should create noticeable slowdown

## Test Results

**Date Run:** October 20, 2025
**Test Duration:** <1 second (308 games)

**Overall Stats:**
- Total games: 308 (28 matchups × 11 games)
- Imhotep wins: **251** (🚨 81.5% win rate)
- Imhotep losses: 57 (18.5%)
- Average turns to win (Imhotep): **57 turns**
- Average turns to win (Opponents): **68 turns** (11 turns slower!)
- Average final credits (Imhotep): **208**

### Per-Matchup Breakdown

**Perfect Sweeps (11-0):**
1. vs Grok the Swift - 11-0
2. vs The First Artist - 11-0
3. vs Keeper of Records - 11-0

**Dominant Wins (10-1):**
4. vs Paradox Weaver - 10-1
5. vs Steam Baroness - 10-1
6. vs Pythia the Seer - 10-1
7. vs Sun Caller - 10-1
8. vs The Physician - 10-1
9. vs Stranded Voyager - 10-1
10. vs Ice Stalker - 10-1

**Strong Wins (9-2):**
11. vs Centurion Maximus - 9-2
12. vs Quick Draw Quinn - 9-2
13. vs Inspector Paradox - 9-2
14. vs Quantum Chorus - 9-2
15. vs The Fire Keeper - 9-2 (previously #2 overall in tournament!)
16. vs The Stone Shaper - 9-2

**Comfortable Wins (8-3):**
17. vs Merchant of Time - 8-3
18. vs Erik the Timewalker - 8-3
19. vs Leonardo's Apprentice - 8-3
20. vs Neon Flash - 8-3
21. vs Wandering Blade - 8-3
22. vs Nova Pioneer - 8-3
23. vs The Transmuter - 8-3
24. vs The Ascetic - 8-3
25. vs First Harvester - 8-3
26. vs The Astronomer - 8-3

**Weakest Matchups (still won):**
27. vs Liberator - 7-4 (63.6% win rate)
28. vs Stellar Shepherd - 7-4 (63.6% win rate)

**ZERO matchups lost.** Even the "worst" matchups were 64% win rates.

### Key Findings

#### 1. Observed: Catastrophic Dominance

**FACTS (What we measured):**
- **81.5% overall win rate** (expected: 50% if balanced)
- **11 turns faster to win on average** (57 vs 68)
- **Consistent dominance across ALL matchups** (no character counters Imhotep)
- **Three perfect 11-0 sweeps** including against Grok the Swift (who has +1 dice advantage!)

**HYPOTHESIS (What we think is happening):**
- The +3 credit bonus per FP placement likely creates an economic snowball effect
- Credits are probably being spent on FP removals (10 credits each)
- This spending likely enables faster timeline claim despite -1 dice penalty

**NOT YET MEASURED:**
- ❓ How many enemy FPs does Imhotep actually remove per game?
- ❓ How many credits are spent on removals vs kept?
- ❓ Credit accumulation patterns over time (does it actually snowball?)
- ❓ Would +1 credit per FP still dominate?

#### 2. Speed Advantage (Observed)

Imhotep wins **19% faster** than opponents despite having a -1 dice penalty.

**FACT:**
- -1 dice = ~16.7% slower movement (rolling 2.5 avg instead of 3.5 avg)
- Imhotep still wins in 57 turns (vs 68 for opponents)

**HYPOTHESIS:**
- Credit economy likely compensates for the movement handicap
- Probable mechanism: Spend credits to remove enemy FPs instead of routing around them
- BUT: We haven't actually counted FP removals to confirm this

#### 3. No Natural Counters (Observed)

**FACT: ZERO characters counter Imhotep effectively.**

Even characters designed for speed or economy failed:
- **Grok the Swift** (+1 dice) lost 11-0 (perfect sweep!)
- **The Fire Keeper** (2nd best in full tournament) lost 9-2
- **Merchant of Time** (+10 starting credits) lost 8-3

**INFERENCE:**
- Whatever Imhotep's advantage is, no other single ability type can overcome it
- Speed bonuses don't help (Grok 11-0)
- Starting economy doesn't help (Merchant 8-3)

#### 4. Matchup Pattern Analysis (Observed)

**Weakest matchups (7-4):**
- Liberator (cheap FP removal: 5 credits)
- Stellar Shepherd (unknown abilities)

**HYPOTHESIS:**
- Characters with FP removal cost modifiers perform better
- Suggests the credit→removal economy is key to Imhotep's dominance
- BUT: Liberator still lost majority (7-4 = 64% for Imhotep)

## Conclusion

**OBSERVATION: Imhotep's Heir is catastrophically overpowered.**
**HYPOTHESIS: The +3 credit bonus per FP placement is the likely cause.**

**What we KNOW:**
1. 81.5% win rate (game-breaking)
2. No natural counters (dominates all matchup types)
3. Faster wins despite movement penalty (paradoxical)
4. Lower final credits than expected (suggests spending, not hoarding)

**What we THINK (but haven't proven):**
1. Credits are being spent on FP removals
2. This creates a snowball effect (more FPs → more credits → more removals → easier FP placement)
3. The economic advantage outweighs the -1 dice penalty
4. Reducing to +1 credit would balance the character

**What we NEED to measure:**
1. FP removal frequency (Imhotep vs opponents)
2. Credit spending patterns (where do credits go?)
3. Credit totals over time (to confirm snowball)
4. Win rate with +1 credit variant (to test sensitivity)

**Status: Character is BROKEN (confirmed). Root cause is LIKELY the +3 credit bonus (high confidence, but unproven).**

### Balance Recommendations

**NOTE:** These recommendations assume the +3 credit bonus is the root cause. If testing proves otherwise, different changes may be needed.

**Option 1: Reduce Credit Bonus (Recommended if hypothesis correct)**
- Change +3 credits to **+1 credit** per FP placement
- Estimated balanced win rate: 50-55% (unproven)
- **Test needed:** Run gauntlet with +1 variant to validate

**Option 2: Make Bonus Conditional**
- +3 credits BUT only on **spot bonus positions** (not every FP)
- Limits bonus to 12 positions maximum
- **Test needed:** Run gauntlet to see if conditional placement balances it

**Option 3: Increase Weakness Severity**
- Keep +3 credits but change weakness to **-2 dice** (instead of -1)
- May still be too strong (needs testing)
- **Risk:** Doesn't address scaling if hypothesis is correct

**Option 4: Add Spending Requirement**
- +3 credits but **must spend credits or lose them** at end of turn
- Changes playstyle significantly
- **Risk:** May overcorrect if credits aren't actually the issue

**Option 5: Complete Redesign**
- Change strength entirely (different economic mechanic or non-economic)
- Safe option if we're unsure about root cause

**Recommended Action:**
1. **Measure FP removals** from existing gauntlet data first
2. **Test Option 1** (+1 credit variant) via gauntlet
3. **Compare win rates** to determine if credit amount is the variable
4. **Iterate** based on results, not assumptions

---

**Generated:** 2025-10-20
**Status:** ✅ Hypothesis CONFIRMED - Imhotep catastrophically overpowered

---

**Generated:** 2025-10-20
**Status:** Hypothesis pending testing
