# Tournament Testing & Analysis

## ⭐ ONE-COMMAND CHARACTER BALANCE TESTING

**Run this to test and balance Imhotep (or any character):**

```bash
cd /home/stephen/Documents/boardgame/demo/test

# Full test (30-40 min, most accurate)
./balance_imhotep.sh

# OR quick test (3 min, rough estimates)
./balance_imhotep_quick.sh
```

**What it does automatically:**
1. ✅ Runs gauntlet tests (multiple ability variants)
2. ✅ Creates visualizations (charts + HTML galleries)
3. ✅ Shows win rate analysis
4. ✅ Organizes everything into self-contained directories

**You get:** Complete analysis showing which ability values give ~50% win rate (balanced character).

---

## Directory Structure

```
test/
├── results/              ← All tournament results and analysis
│   ├── <analysis_name>/  ← Self-contained analysis directories
│   └── findings/         ← Research notes and theories
├── classes/              ← Game logic (shared with demo)
├── docs/                 ← Documentation
├── venv/                 ← Python virtual environment
├── *.py                  ← Visualization scripts
├── *.js                  ← Tournament runners (headless-tournament.js, headless-gauntlet.js)
├── test-harness.html     ← Interactive tournament runner (browser-based)
└── setup_and_run.sh      ← One-command visualization workflow

```

## Quick Start

### Run a Tournament

**Browser-based (with visualization):**
```bash
# Open test-harness.html in browser
# Use the Tournament tab to run automated tournaments
# Download CSVs when complete → saves to results/
```

**Headless (faster for batch testing):**
```bash
# Full tournament (all 29 characters)
node headless-tournament.js --characters 29 --games 3 --output my_test

# Character gauntlet (test one character vs all others)
node headless-gauntlet.js --champion "Grok the Swift" --games 11 --output grok_test

# With character variants (modify abilities)
node headless-gauntlet.js --champion "Imhotep's Heir" --strength-param count=1 --output imhotep_1fp
```

All CSV outputs go to `results/` directory.

### Visualize Results

```bash
# One command creates self-contained analysis
./setup_and_run.sh results/my_test_games.csv --all

# Opens interactive HTML gallery with:
# - Game-by-game analysis charts
# - Character aggregate statistics
# - Portable directory (browse anytime!)
```

## Documentation

- **`docs/QUICKSTART.md`** - ⭐ Start here!
- **`docs/COMPLETE_WORKFLOW.md`** - Full tournament → analysis → iteration cycle
- **`docs/README_CHARACTER_ANALYSIS.md`** - Character-centric analysis guide
- **`docs/GALLERY_GUIDE.md`** - Interactive HTML gallery features
- **`docs/README_VISUALIZATION.md`** - Technical visualization details

## Key Features

✅ **Self-contained analysis** - Each tournament creates its own directory
✅ **Portable HTML galleries** - Relative paths, browse any analysis anytime
✅ **Dual analysis modes** - Game-by-game + Character aggregate
✅ **Character variants** - Test ability modifications with `--strength-param`
✅ **Automated visualization** - One command handles everything

## Workflow Summary

1. **Run tournament** → `node headless-tournament.js` or use test-harness.html
2. **Visualize** → `./setup_and_run.sh results/<csv_file>`
3. **Analyze** → Browse HTML gallery, identify balance issues
4. **Iterate** → Modify characters, test variants, repeat!

---

**Full details:** See `docs/` directory for comprehensive guides.
