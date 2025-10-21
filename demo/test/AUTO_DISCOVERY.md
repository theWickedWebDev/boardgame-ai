# Auto-Discovery System for Balance Testing

## Overview

The balance testing system now uses **auto-discovery** - you only need to update `balance_imhotep.sh` and the comparison scripts automatically pick up all test results!

## How It Works

### 1. Run Balance Tests

```bash
./balance_imhotep.sh
```

This creates directories in `results/runs/`:
- `imhotep_baseline/`
- `imhotep_str_minus3/`
- `imhotep_str_plus2/`
- `imhotep_weak_minus1/`
- etc.

### 2. Generate Comparison Charts

```bash
./venv/bin/python3 compare_variants.py    # All strength variants
./venv/bin/python3 compare_weakness.py    # All weakness variants
```

These scripts **automatically discover** what test results exist - no manual configuration needed!

## Auto-Discovery Features

### Automatic Scanning
- Scans `results/runs/` for `imhotep_*` directories
- Validates each has a `_games.csv` file
- Parses directory names to extract variant info

### Automatic Labeling
```
imhotep_str_minus3    → "Strength -3 (0 FPs)"
imhotep_weak_plus2    → "Weakness +2"
imhotep_str_disabled  → "Strength DISABLED"
imhotep_baseline      → "Baseline (3 FPs, 1FP/2 loops)"
imhotep_str_weak_combo1 → "Combo 1 (see test script)"
```

### Automatic Colors
- Red → Orange → Yellow → **Green (baseline)** → Blue → Indigo → Purple
- Disabled variants: Gray
- Combo tests: Purple

### Automatic Sorting
- Disabled variants first (order=-100)
- Then -3, -2, -1, baseline, +1, +2, +3
- Combo tests last (order=1000+)

## Adding New Test Variants

### Step 1: Add to balance_imhotep.sh

```bash
# Add your new test
node headless-gauntlet.js --champion "Imhotep's Heir" --strength -5 --games 11 --output imhotep_str_minus5
```

### Step 2: That's it!

Run the comparison scripts and your new variant is automatically included in all charts!

## Supported Naming Patterns

The parser recognizes these patterns:

```
imhotep_baseline                  → Baseline
imhotep_str_minus3                → Strength -3
imhotep_str_plus2                 → Strength +2
imhotep_weak_minus1               → Weakness -1
imhotep_spec_disabled             → Special DISABLED
imhotep_str_weak_combo1           → Combo 1
```

**Pattern:** `imhotep_{type}_{modifier}{value}`
- **type:** `str`, `weak`, `spec`
- **modifier:** `minus`, `plus`, `disabled`
- **value:** `1`, `2`, `3`, etc.

## Variant Filtering

### compare_variants.py
Shows ALL discovered variants (strength, weakness, special, combos, baseline)

### compare_weakness.py
Filters to only weakness variants + baseline:

```python
VARIANTS = {k: v for k, v in ALL_VARIANTS.items()
            if v.get('type') in ['weak', 'baseline']}
```

## Benefits

✅ **No duplicate configuration** - define tests once in balance script
✅ **Automatic chart updates** - new tests appear in charts automatically
✅ **No manual coordination** - scripts stay in sync automatically
✅ **Easy experimentation** - add/remove tests without touching Python code

## Example Workflow

```bash
# 1. Add new test to balance_imhotep.sh
echo "node headless-gauntlet.js --champion \"Imhotep's Heir\" --strength -4 --games 11 --output imhotep_str_minus4" >> balance_imhotep.sh

# 2. Run tests
./balance_imhotep.sh

# 3. Generate charts (automatically includes new variant!)
./venv/bin/python3 compare_variants.py

# 4. View results
firefox results/comparison/view_comparison.html
```

No Python code changes needed! 🎉
