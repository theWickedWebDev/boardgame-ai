# Character Balance Testing Methodology

**Purpose:** Systematic approach to identify overpowered/underpowered characters and quantify balance issues.

**Date Established:** October 20, 2025
**First Application:** Imhotep's Heir analysis

---

## Overview

This methodology uses a multi-stage approach to identify, test, and validate character balance issues:

1. **Discovery Phase** - Find anomalies in tournament data
2. **Hypothesis Phase** - Form testable theory about why character dominates
3. **Testing Phase** - Run controlled gauntlet to isolate variables
4. **Analysis Phase** - Quantify dominance and identify root causes
5. **Recommendation Phase** - Propose specific balance changes

---

## Stage 1: Discovery Phase

### Goal
Identify characters that significantly deviate from expected win rates in full tournaments.

### Process

1. **Run Full Tournament**
   ```bash
   cd /home/stephen/Documents/boardgame/demo/test
   node headless-tournament.js --characters 29 --games 3 --output full_tournament
   ```

2. **Analyze Win Distribution**
   ```bash
   cd ../test-results
   awk -F',' 'NR>1 && $10==10 {wins[$4]++; total_games[$1]=1}
   END {
     total = length(total_games);
     print "Character Wins (out of " total " total games):";
     for (c in wins) printf "%2d wins  %s\n", wins[c], c
   }' full_tournament_games.csv | sort -rn
   ```

3. **Calculate Expected vs Actual**
   - **Expected win rate:** 100% / 29 characters = 3.45% per character
   - **Expected wins (308 games):** 308 × 3.45% = 10.6 wins
   - **Threshold for investigation:** >30 wins (3× expected) OR <3 wins (0.3× expected)

4. **Red Flags to Look For**
   - Win count 3× higher than expected (e.g., 30+ wins out of 308)
   - Significantly faster average win time than other top performers
   - Low final credits but high wins (suggests efficient spending)
   - Character with a weakness that SHOULD slow them down but doesn't

### First Discovery: Imhotep's Heir

**Data from tournament (headless_tournament_2025-10-19T13-42-54):**
```
Character               Wins    Avg Turn Time
Imhotep's Heir          43      57 turns  🚨
The Fire Keeper         29      75 turns
Quantum Chorus          23      68 turns
Expected (balanced)     10.6    N/A
```

**Red flags identified:**
1. 43 wins (4× expected!) - highest by far
2. 57 turn average (fastest winner by 11 turns)
3. Has -1 dice penalty (should be SLOWER, not faster)
4. Lower final credits than others (208 vs 237 avg for top performers)

---

## Stage 2: Hypothesis Phase

### Goal
Form a testable theory explaining WHY the character dominates.

### Process

1. **Review Character Abilities**
   ```bash
   grep -A 10 "Imhotep" demo/classes/character.js
   ```

   **Imhotep's abilities:**
   - Strength: +3 credits when placing FP on assigned timeline
   - Weakness: -1 to all dice rolls
   - Neutral: Immune to "Time Storm" cards

2. **Identify Suspected Mechanic**
   - **+3 credits per FP placement** seems like the issue
   - Credits cost 10 to remove enemy FPs
   - More credits = more removals = faster timeline claim

3. **Form Testable Hypothesis**
   ```
   "Imhotep's +3 credit bonus (when placing FP on assigned timeline)
   creates a snowballing economic advantage that massively outweighs
   the movement penalty."
   ```

4. **Define Success Criteria**
   - If hypothesis TRUE: Win rate >65%, consistent across all matchups
   - If hypothesis FALSE: Win rate ~50%, certain characters counter effectively

5. **Document in Theory File**
   ```bash
   # Create findings directory
   mkdir -p demo/test-results/findings

   # Create hypothesis document
   vim demo/test-results/findings/imhotep.theory.md
   ```

---

## Stage 3: Testing Phase

### Goal
Isolate the character in controlled 1v1 matchups to eliminate tournament bracket bias.

### Why Gauntlet vs Full Tournament?

**Full Tournament Issues:**
- Bracket luck (easy path to finals)
- Only faces 4-5 different opponents max
- Winners get more games (inflates win count)

**Gauntlet Advantages:**
- Faces ALL 28 other characters
- Equal sample size per matchup (11 games each)
- Eliminates bracket bias
- Total control for statistical analysis

### Build the Gauntlet Runner

**Tool:** `headless-gauntlet.js` - runs champion vs all other characters in 1v1

**Key features:**
- 1v1 matchups only (isolates character performance)
- Configurable games per matchup (11 for statistical significance)
- Alternating first player (eliminates turn order advantage)
- Same CSV output format as tournament (reuses analysis tools)

**Code:** `/demo/test/headless-gauntlet.js`

### Run the Gauntlet

```bash
cd /home/stephen/Documents/boardgame/demo/test
node headless-gauntlet.js --champion "Imhotep's Heir" --games 11 --output imhotep_gauntlet
```

**Test parameters:**
- Champion: Imhotep's Heir
- Opponents: 28 other characters
- Games per matchup: 11 (odd number prevents ties)
- Total games: 28 × 11 = 308
- First player: Alternates each game

**Output files:**
- `imhotep_gauntlet_games.csv` - Turn-by-turn data (all 308 games)
- `imhotep_gauntlet_summary.txt` - Per-matchup win/loss records

---

## Stage 4: Analysis Phase

### Goal
Quantify dominance and identify root causes through data analysis.

### Overall Win Rate Analysis

```bash
cd /home/stephen/Documents/boardgame/demo/test-results

# Calculate overall win rate
awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {champ_wins++}
NR>1 && $10==10 {total_wins++}
END {
  rate = (champ_wins / total_wins) * 100;
  print "Champion: " champ_wins " wins / " total_wins " games = " rate "%"
}' imhotep_gauntlet_games.csv
```

**Result:** 251/308 = 81.5% win rate

### Speed Analysis

```bash
# Imhotep average turns to win
awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {
  win_turns += $6; win_count++;
}
END {print "Imhotep avg: " int(win_turns/win_count) " turns"}' imhotep_gauntlet_games.csv

# Opponent average turns to win
awk -F',' 'NR>1 && $4 != "\"Imhotep'"'"'s Heir\"" && $10==10 {
  win_turns += $6; win_count++;
}
END {print "Opponents avg: " int(win_turns/win_count) " turns"}' imhotep_gauntlet_games.csv
```

**Results:**
- Imhotep: 57 turns average
- Opponents: 68 turns average
- **Difference: 11 turns (19% faster)**

### Economic Analysis

```bash
# Average final credits when winning
awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {
  final_credits += $7; win_count++;
}
END {print "Imhotep final credits: " int(final_credits/win_count)}' imhotep_gauntlet_games.csv
```

**Result:** 208 average final credits (lower than expected = efficient spending)

### Matchup Pattern Analysis

```bash
# View summary file for per-matchup breakdown
cat imhotep_gauntlet_summary.txt
```

**Look for:**
- Perfect sweeps (11-0) - total dominance
- Close matchups (6-5 or worse) - potential counters
- Patterns in losses (do certain ability types counter?)

**Imhotep results:**
- 3 perfect sweeps (11-0): Grok, The First Artist, Keeper of Records
- 0 matchups lost (even "worst" were 7-4 = 64% win rate)
- Weakest vs Liberator/Stellar Shepherd (both have FP removal mechanics)

### Comparative Analysis

**Compare against known strong characters:**

```bash
# Check how opponents who should counter performed
grep "Grok the Swift" imhotep_gauntlet_summary.txt
grep "Merchant of Time" imhotep_gauntlet_summary.txt
grep "The Fire Keeper" imhotep_gauntlet_summary.txt
```

**Results:**
- Grok (+1 dice) lost 11-0 (perfect sweep!)
- Merchant (+10 starting credits) lost 8-3
- The Fire Keeper (#2 in tournament) lost 9-2

**Conclusion:** No character ability counters Imhotep's economic engine.

---

## Stage 5: Recommendation Phase

### Goal
Propose specific, testable balance changes.

### Balance Change Framework

For each proposed change, define:
1. **What changes** (specific numbers/mechanics)
2. **Expected impact** (predicted new win rate)
3. **Character identity preservation** (keep theme intact?)
4. **Testing approach** (how to validate)

### Example: Imhotep Balance Options

**Option 1: Reduce Credit Bonus**
- Change: +3 → +1 credit per FP placement
- Impact: Reduces snowball by 67%, predicted 50-55% win rate
- Identity: Still "economic builder" but not broken
- Test: Run new gauntlet with changed value

**Option 2: Make Bonus Conditional**
- Change: +3 credits ONLY on spot bonus positions (12 max)
- Impact: Caps total bonus, requires strategic positioning
- Identity: Adds skill expression, keeps economic theme
- Test: Gauntlet + check if spot bonus positions create new patterns

**Option 3: Increase Weakness**
- Change: -1 dice → -2 dice
- Impact: Genuine speed penalty, may overcorrect
- Identity: High risk/reward economy vs speed tradeoff
- Test: Gauntlet + compare turn counts

**Option 4: Add Spending Requirement**
- Change: Must spend credits each turn or lose them
- Impact: Changes from engine to pressure mechanic
- Identity: MAJOR shift, becomes tactical spender not hoarder
- Test: Gauntlet + track credit usage patterns

### Recommendation Selection Criteria

1. **Minimal change first** (Option 1 usually best starting point)
2. **Preserve character identity** (don't gut the design)
3. **Testable hypothesis** (can validate with gauntlet)
4. **Reversible** (can iterate if overcorrected)

---

## Replicating This Process

### For Another Suspected Character

1. **Identify from tournament data** (Stage 1)
2. **Create hypothesis document:**
   ```bash
   vim demo/test-results/findings/CHARACTER_NAME.theory.md
   ```

3. **Run their gauntlet:**
   ```bash
   cd demo/test
   node headless-gauntlet.js --champion "CHARACTER NAME" --games 11 --output charname_gauntlet
   ```

4. **Analyze with same AWK commands** (Stage 4)

5. **Document recommendations** (Stage 5)

### For Testing Balance Changes

1. **Edit character file:**
   ```bash
   vim demo/classes/character.js
   # Change the specific ability values
   ```

2. **Run new gauntlet:**
   ```bash
   node headless-gauntlet.js --champion "CHARACTER NAME" --games 11 --output charname_v2_gauntlet
   ```

3. **Compare results:**
   ```bash
   # Old version
   grep "Win Rate" test-results/charname_gauntlet_summary.txt

   # New version
   grep "Win Rate" test-results/charname_v2_gauntlet_summary.txt
   ```

4. **Iterate until balanced** (target: 45-55% win rate)

---

## Tools Reference

### Analysis Commands Cheatsheet

```bash
# Overall win rate for character
awk -F',' 'NR>1 && $4 == "\"CHARACTER\"" && $10==10 {champ++}
NR>1 && $10==10 {total++}
END {print champ "/" total " = " (champ/total)*100 "%"}' FILENAME.csv

# Average turns to win
awk -F',' 'NR>1 && $4 == "\"CHARACTER\"" && $10==10 {
  sum+=$6; count++
} END {print "Avg: " int(sum/count) " turns"}' FILENAME.csv

# Average final credits
awk -F',' 'NR>1 && $4 == "\"CHARACTER\"" && $10==10 {
  sum+=$7; count++
} END {print "Avg: " int(sum/count) " credits"}' FILENAME.csv

# Find characters with zero wins
awk -F',' 'NR>1 {chars[$4]=1}
NR>1 && $10==10 {wins[$4]++}
END {
  for (c in chars) {
    if (!(c in wins)) print c " - ZERO WINS"
  }
}' FILENAME.csv

# Per-matchup breakdown
cat FILENAME_summary.txt
```

### File Locations

- **Gauntlet runner:** `/demo/test/headless-gauntlet.js`
- **Tournament runner:** `/demo/test/headless-tournament.js`
- **Character definitions:** `/demo/classes/character.js`
- **Results output:** `/demo/test-results/`
- **Findings documentation:** `/demo/test-results/findings/`

---

## Success Metrics

### Balanced Character
- Win rate: 45-55% across all matchups
- No single matchup >75% or <25% win rate
- Average turn count within ±10% of median
- Economic patterns reasonable (not hoarding or starving)

### Overpowered Character
- Win rate: >65% overall
- Multiple perfect sweep matchups (11-0)
- Faster wins despite movement penalties
- No natural counters

### Underpowered Character
- Win rate: <35% overall
- Multiple 0-11 losses
- Slower wins even with movement bonuses
- Countered by most other characters

---

## Lessons Learned

### From Imhotep Analysis

1. **Tournament data shows patterns, gauntlet proves causes**
   - Tournament showed Imhotep winning a lot
   - Gauntlet proved it was the character, not bracket luck

2. **Resource generation > movement speed**
   - +3 credits completely negates -1 dice penalty
   - Economic engines can overcome mobility weaknesses

3. **Snowball mechanics are dangerous**
   - Early lead → more credits → more removals → bigger lead
   - Exponential growth breaks game balance

4. **FP removal is the critical economy**
   - Characters with cheap removal (Liberator: 5 credits) perform better vs Imhotep
   - This mechanic determines game outcomes

5. **Statistical significance matters**
   - 11 games per matchup eliminates noise
   - 28 matchups covers all character types
   - 308 total games provides confidence in results

---

**Document Version:** 1.0
**Last Updated:** October 20, 2025
**Next Review:** After first balance patch tested
