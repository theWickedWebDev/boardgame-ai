# New Relative Modifier System

## What Changed

**OLD SYSTEM** (bad - needed to know param names):
```bash
node headless-gauntlet.js --strength-param count=1
```

**NEW SYSTEM** (good - generic relative modifiers):
```bash
node headless-gauntlet.js --strength=-2
```

## How It Works

### Simple Syntax
```bash
--strength=<number>   # Modify strength ability
--weakness=<number>   # Modify weakness ability
--special=<number>    # Modify special ability
```

### What Numbers Mean
- `0` = **DISABLE** the ability entirely
- `+1` = Make ability **STRONGER** by 1 unit
- `-1` = Make ability **WEAKER** by 1 unit
- `+2`, `-2`, etc. = Larger adjustments

### The Game Figures It Out

You don't need to know internal param names anymore! The system automatically applies the modifier based on the ability type:

| Character Ability | Modifier | Result |
|-------------------|----------|---------|
| `startingFPs (count=3)` | `--strength=-2` | count becomes 1 |
| `startingFPs (count=3)` | `--strength=0` | Ability disabled (0 FPs) |
| `startingFPs (count=3)` | `--strength=+1` | count becomes 4 |
| `diceModifier (bonus=1)` | `--strength=-1` | bonus becomes 0 |
| `slowFPGain` (binary) | `--weakness=0` | Weakness disabled |
| `adjacentPlacement` (binary) | `--special=0` | Special disabled |

## Examples

### Test Imhotep With Different Starting FPs

```bash
# Weaker (0 FPs)
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-3 --output imhotep_0fp

# Weaker (1 FP)
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-2 --output imhotep_1fp

# Baseline (3 FPs - original)
node headless-gauntlet.js --champion "Imhotep's Heir" --output imhotep_baseline

# Stronger (4 FPs)
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=+1 --output imhotep_4fp
```

### Disable Abilities

```bash
# Remove weakness (normal FP gain instead of slow)
node headless-gauntlet.js --champion "Imhotep's Heir" --weakness=0 --output imhotep_no_weakness

# Remove special (no adjacent placement)
node headless-gauntlet.js --champion "Imhotep's Heir" --special=0 --output imhotep_no_special

# Remove strength entirely (0 starting FPs)
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=0 --output imhotep_no_strength
```

### Combinations

```bash
# Weak strength + no weakness
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-2 --weakness=0 --output imhotep_combo
```

## Pre-Built Test Scripts

### Quick Strength Test (5 variants)
```bash
./run_imhotep_strength_tests.sh
```

Tests: 0, 1, 2, 3 (baseline), 4 starting FPs

### Complete A/B/C Test (10 variants)
```bash
./run_imhotep_all_tests.sh
```

Tests:
- 5 strength variants (-3, -2, -1, 0, +1)
- 1 weakness disabled
- 1 special disabled
- 3 combinations

### Analyze Results
```bash
./analyze_imhotep_all_tests.sh
```

Shows win rates for all variants in a nice table.

## Workflow

1. **Run tests:**
   ```bash
   ./run_imhotep_all_tests.sh
   ```

2. **Analyze results:**
   ```bash
   ./analyze_imhotep_all_tests.sh
   ```

3. **Look for ~50% win rate** (balanced)

4. **Update character.js** with the winning values

5. **Verify with full tournament**

## Benefits

✅ **Generic** - Works for ALL character abilities
✅ **Simple** - No need to know internal param names
✅ **Powerful** - Can disable abilities or adjust numeric values
✅ **Flexible** - Test any combination of modifiers

## Technical Details

- Modified `headless-gauntlet.js` with new argument parsing
- Added `applyRelativeModifier()` function that intelligently modifies abilities
- Updated `player.js` with null checks for disabled abilities (null = disabled)
- System handles both numeric params and binary abilities
