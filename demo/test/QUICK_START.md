# Quick Start - Balance Testing Workflow

## TL;DR

```bash
cd /home/stephen/Documents/boardgame/demo/test

# 1. Run balance tests (60-90 min for all 18 variants)
./balance_imhotep.sh

# 2. Generate comparison charts (auto-discovers all results!)
./venv/bin/python3 compare_variants.py    # Strength variants
./venv/bin/python3 compare_weakness.py    # Weakness variants

# 3. View results
firefox results/comparison/view_comparison.html
firefox results/weakness_comparison/view_weakness.html
```

## What Each Script Does

### balance_imhotep.sh
- Runs 18 test variants (5,544 total games)
- Creates `results/runs/imhotep_*/` directories with CSV files
- Each variant = 28 opponents × 11 games = 308 games

**Variants tested:**
- Strength: -3, -2, -1, baseline, +1, +2, +3
- Weakness: -3, -2, -1, baseline, +1, +2, +3
- Disabled: strength=0, weakness=0, special=0
- Combos: 2 combination tests

### compare_variants.py
- **Auto-discovers** all test results in `results/runs/`
- Analyzes ALL variants (strength, weakness, combos, disabled)
- Generates 8 comparison charts
- Creates HTML viewer

**No manual configuration needed!** Just add tests to `balance_imhotep.sh` and run.

### compare_weakness.py
- Same as `compare_variants.py` but filters to weakness variants only
- Shows how weakness modifier affects balance

## Quick Test (30 seconds)

Want to test the workflow without waiting 90 minutes?

```bash
# Run just 3 variants with 1 game each
node headless-gauntlet.js --champion "Imhotep's Heir" --strength -1 --games 1 --output imhotep_str_minus1
node headless-gauntlet.js --champion "Imhotep's Heir" --games 1 --output imhotep_baseline
node headless-gauntlet.js --champion "Imhotep's Heir" --strength 1 --games 1 --output imhotep_str_plus1

# Generate charts (auto-discovers the 3 variants!)
./venv/bin/python3 compare_variants.py

# View
firefox results/comparison/view_comparison.html
```

You'll see a curve with 3 points showing how strength affects win rate!

## Adding New Tests

Want to test a different modifier value?

### Step 1: Add to balance_imhotep.sh

```bash
# Add this line anywhere in the script
node headless-gauntlet.js --champion "Imhotep's Heir" --strength -5 --games 11 --output imhotep_str_minus5
```

### Step 2: Run it

```bash
./balance_imhotep.sh
```

### Step 3: Generate charts

```bash
./venv/bin/python3 compare_variants.py
```

**Done!** Your new -5 variant automatically appears in all charts with:
- Auto-generated label: "Strength -5 (-2 FPs)"
- Auto-assigned color: darker red (between -3 red and orange)
- Auto-sorted position: before -3 in the charts

## Expected Results (After Bug Fix)

With the corrected argument parsing, you should now see:

### Win Rate Curve
- **str=-3 (0 FPs):** ~10-20% win rate (very weak)
- **baseline (3 FPs):** ~45-55% win rate (balanced)
- **str=+3 (6 FPs):** ~80-90% win rate (very strong)

### Movement Distribution
Should vary by strength:
- **Weak (-3):** More defensive, less forward movement
- **Strong (+3):** More aggressive, more forward movement

### Game Length
- **Weak:** Longer games (harder to win)
- **Strong:** Shorter games (dominates quickly)

## Troubleshooting

### Error: "results/runs not found"
```bash
# Make sure you're in the right directory
cd /home/stephen/Documents/boardgame/demo/test

# Create the directory (balance script will populate it)
mkdir -p results/runs
```

### Error: "No test results found"
You need to run balance tests first:
```bash
./balance_imhotep.sh
```

### Charts still look flat?
Check that modifiers are actually being applied:
```bash
# Run one test and check the output
node headless-gauntlet.js --champion "Imhotep's Heir" --strength 3 --games 1 --output test

# Should see:
# 🔧 Applying modifiers to Imhotep's Heir:
#    Strength: +3
```

If you don't see "Applying modifiers", the arguments aren't being parsed correctly.

## Performance Notes

- **0.1s per gauntlet** (28 games × 1 game each)
- **~3s per variant** (28 opponents × 11 games = 308 games)
- **~60s total** for all 18 variants (5,544 games)
- Headless mode is FAST! 🚀

The advertised "60-90 minutes" is very conservative - actual runtime should be under 2 minutes on most systems!
