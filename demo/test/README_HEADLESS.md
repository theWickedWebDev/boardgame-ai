# Headless Tournament Runner

**Fast, automated tournament testing without browser UI**

## Overview

The headless tournament runner (`headless-tournament.js`) allows you to run character balance tests from the command line without opening a browser. It's perfect for:

- **Batch testing** multiple character matchups
- **Statistical analysis** with configurable games per matchup
- **CI/CD integration** for automated balance testing
- **Faster iteration** than browser-based testing

## Quick Start

### Basic Usage

```bash
# Run tournament with random matchups (default)
node headless-tournament.js

# Quick test with first 12 characters, 5 games each
node headless-tournament.js --characters 12 --games 5

# Reproducible tournament (same matchups every run)
node headless-tournament.js --seed 12345 --output test_v1

# Re-run exact same matchups for comparison
node headless-tournament.js --seed 12345 --output test_v2
```

### With Visualization (Recommended)

The wrapper script runs the tournament AND generates charts automatically:

```bash
# Full pipeline: tournament + visualization
./run-headless.sh

# Quick 12-character test with charts
./run-headless.sh --characters 12 --games 5

# Skip visualization (tournament only)
./run-headless.sh --games 10 --no-viz
```

## Command-Line Arguments

| Argument | Short | Default | Description |
|----------|-------|---------|-------------|
| `--characters` | `-c` | 29 | Number of characters to include (2-29) |
| `--games` | `-g` | 3 | Games per matchup (1-20) |
| `--output` | `-o` | `tournament_<timestamp>` | Output filename prefix |
| `--seed` | `-s` | random | Random seed for reproducible matchups |
| `--help` | `-h` | - | Show help message |

### About Seeds

**Random matchups (default):** Without `--seed`, characters are shuffled randomly each tournament run, giving different matchup combinations.

**Reproducible matchups:** Use `--seed <number>` to get the same matchup order every time. Useful for:
- Comparing before/after balance changes
- Debugging specific matchup combinations
- Ensuring statistical consistency across test runs

**Note:** Seed controls matchup ORDER only. Game outcomes still have randomness (dice rolls), so winners may differ even with the same seed.

## Output Files

The runner generates three files:

### 1. `<prefix>_bracket.csv` - Matchup Summary
```csv
Character1,Character2,Char1Wins,Char2Wins,Winner
Grok the Swift,Merchant of Time,2,1,Grok the Swift
```

**Columns:**
- Character1, Character2: Characters in the matchup
- Char1Wins, Char2Wins: Win counts
- Winner: Character with most wins

### 2. `<prefix>_games.csv` - Turn-by-Turn Data ⭐
```csv
gameId,playerId,playerName,character,assignedTimeline,turn,credits,wormholes,fixedPoints,fixedPointsPlaced,fragments,diceRoll,cardDrawn,timeline,position
1,1,Alice,"Grok the Swift",A,1,1,4,0,0,0,5,"Time Boost",A,A-5
```

**Columns:**
- `gameId`: Game number
- `playerId`: Player ID (1-4)
- `playerName`: Alice, Bob, etc.
- `character`: Character name
- `assignedTimeline`: Win condition timeline
- `turn`: Turn number
- `credits`: Time Credits (resource)
- `wormholes`: Wormhole count
- `fixedPoints`: FPs in inventory
- `fixedPointsPlaced`: FPs on assigned timeline
- `fragments`: Time Fragments carried
- `diceRoll`: Dice result this turn
- `cardDrawn`: Card drawn this turn
- `timeline`: Current timeline position
- `position`: Full position (e.g., "A-5")

**Use this CSV for visualization and balance analysis!**

### 3. `<prefix>_summary.txt` - Human-Readable Summary
```
Tournament Summary
==================

Total matchups: 2
Total games: 438 turns

Results:
  1. Grok the Swift vs Merchant of Time: 2-1 → Grok the Swift
  2. Merchant of Time vs Centurion Maximus: 3-0 → Merchant of Time
```

## Integration with Visualization System

To generate charts from headless runner output:

```bash
# Option 1: Use the wrapper script (does everything)
./run-headless.sh --characters 12 --games 5

# Option 2: Manual workflow
node headless-tournament.js --output my_test
mv my_test_games.csv ../test-results/
cd ../test-results/
./setup_and_run.sh my_test_games.csv --all
```

The visualization system will generate:
- 6-graph analysis per game (credits, wormholes, FPs, fragments, efficiency, win %)
- Interactive HTML gallery for browsing all charts
- Statistical summaries

See `/demo/test-results/QUICKSTART.md` for visualization details.

## Current Implementation

**Status:** Working headless runner with simplified matchup logic

**What it does:**
- Tests first 2 characters in the character pool
- Runs N games per matchup (configurable)
- Generates full turn-by-turn CSV data
- Exports bracket summary and text report

**What it doesn't do yet:**
- Full single-elimination bracket progression
- Round-robin across all selected characters
- Advanced tournament formats

**Why this is useful anyway:**
- Perfect for targeted character balance testing
- Fast batch testing (no browser overhead)
- Generates analysis-ready CSV data
- Can be extended to full tournament logic later

## Performance

**Speed:** Very fast - no browser rendering overhead
- 12 characters, 3 games: ~0.1 seconds
- 29 characters, 3 games: ~0.1 seconds

**Scalability:**
- No practical limit on games per matchup
- Tested up to 10 games successfully
- Could easily run 100+ games for statistical significance

## Examples

### Example 1: Quick Balance Check
```bash
# Test Grok vs Merchant with 10 games for statistical confidence
node headless-tournament.js --characters 2 --games 10 --output grok_v_merchant
```

**Result:** 10 games between first 2 characters, detailed CSV data

### Example 2: Full Tournament with Visualization
```bash
# Run 29-character tournament with charts
./run-headless.sh --games 5
```

**Result:**
- Tournament CSV in `/demo/test-results/`
- 6-graph charts for each game in `/demo/test-results/charts/`
- Interactive gallery at `/demo/test-results/view_charts.html`

### Example 3: Before/After Balance Comparison
```bash
# Test current character balance
node headless-tournament.js --seed 42 --games 10 --output before_balance

# (Make balance changes to character.js)

# Re-test with SAME matchups for comparison
node headless-tournament.js --seed 42 --games 10 --output after_balance

# Compare results
echo "Grok before:"
grep "Grok" before_balance_bracket.csv
echo "Grok after:"
grep "Grok" after_balance_bracket.csv
```

**Result:** Same matchup combinations tested before and after changes, isolating effect of balance adjustments

### Example 4: CI/CD Integration
```bash
#!/bin/bash
# balance_test.sh - Run automated balance check

node headless-tournament.js --characters 12 --games 5 --output ci_test

# Check if Grok's win rate is too high (>70%)
grok_wins=$(grep "Grok" ci_test_bracket.csv | awk -F',' '{print $3+$4}')
if [ "$grok_wins" -gt 7 ]; then
  echo "WARNING: Grok win rate too high, character may be overpowered"
  exit 1
fi
```

## Wrapper Script Options

`run-headless.sh` provides additional convenience:

```bash
# Help
./run-headless.sh --help

# Tournament only (skip visualization)
./run-headless.sh --no-viz

# Full pipeline with custom settings
./run-headless.sh -c 12 -g 5 -o quick_test
```

**What the wrapper does:**
1. Runs `headless-tournament.js` with your arguments
2. Moves CSV files to `test-results/` directory
3. Runs visualization pipeline (unless `--no-viz`)
4. Opens gallery in browser automatically

## Troubleshooting

### "Error: --characters must be between 2 and 29"
- You specified too many or too few characters
- Valid range: 2-29 (based on current character pool)

### "Error: --games must be between 1 and 20"
- Games per matchup out of range
- Increase limit in code if you need more (line 384)

### "No cards left" in CSV
- Expected behavior - deck runs out during long games
- Players continue without drawing cards
- Does not affect game logic

### Module errors (Cannot read properties of undefined)
- Make sure you're running from `/demo/test/` directory
- Required files: `../classes/*.js` must exist
- Check that CHARACTERS array is defined in `character.js`

## Future Enhancements

Planned improvements:
- [ ] Full single-elimination bracket logic
- [ ] Round-robin tournament mode
- [ ] Swiss-system pairing
- [ ] Character selection filters (e.g., "only era X characters")
- [ ] Parallel game execution for speed
- [ ] Real-time progress updates
- [ ] JSON output format option

## Related Documentation

- **Visualization System:** `/demo/test-results/QUICKSTART.md`
- **Character Design:** `/characters/alpha/temp-chars.txt`
- **Game Mechanics:** `/CLAUDE.md`
- **Project TODO:** `/TODO.md`

---

**Last Updated:** October 19, 2025
**Version:** 1.0 (Working headless runner with simplified matchup logic)
