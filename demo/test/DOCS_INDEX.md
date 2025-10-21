# Documentation Index

## 🎯 Start Here

1. **`README.md`** - Main entry point, quick start guide
2. **`NEW_MODIFIER_SYSTEM.md`** - How to test character variants (--strength=-1, etc.)

## 📚 Detailed Guides

### Character Balance Testing
- **`NEW_MODIFIER_SYSTEM.md`** - Relative modifier system (current)
- **`PARAMS_SYSTEM_DESIGN.md`** - ⚠️ DEPRECATED - Old param system (kept for reference)

### Workflows
- **`docs/COMPLETE_WORKFLOW.md`** - Full tournament analysis workflow
- **`docs/QUICKSTART.md`** - Quick start guide for visualization
- **`TESTING-FRAMEWORK-PLAN.md`** - ✅ COMPLETED - Original implementation plan (archived)

### Tournament Systems
- **`README_HEADLESS.md`** - Headless tournament runner (full tournaments with all characters)

### Visualization
- **`docs/GALLERY_GUIDE.md`** - Interactive HTML gallery features
- **`docs/README_VISUALIZATION.md`** - Technical visualization details
- **`docs/README_CHARACTER_ANALYSIS.md`** - Character-centric analysis guide

### Research Notes
- **`results/findings/README.md`** - Research methodology
- **`results/findings/METHODOLOGY.md`** - Balance testing approach
- **`results/findings/imhotep.theory.md`** - Imhotep character analysis notes

## 🚀 Most Common Tasks

### Balance a Character
```bash
./balance_imhotep.sh  # One command does everything
```
**See:** `NEW_MODIFIER_SYSTEM.md`

### Run Full Tournament
```bash
node headless-tournament.js --characters 29 --games 3
./setup_and_run.sh results/tournament_games_*.csv --all
```
**See:** `README_HEADLESS.md`

### Visualize Existing Results
```bash
./setup_and_run.sh results/my_test_games.csv --all
```
**See:** `docs/QUICKSTART.md`

## 📁 File Organization

```
test/
├── README.md                    ⭐ Start here
├── NEW_MODIFIER_SYSTEM.md       ⭐ Character testing guide
├── DOCS_INDEX.md                (this file)
├── docs/                        Detailed guides
│   ├── COMPLETE_WORKFLOW.md
│   ├── QUICKSTART.md
│   └── ...
├── results/                     All test results
│   ├── <analysis_name>/         Self-contained directories
│   └── findings/                Research notes
└── *.sh                         Executable scripts
```

## ⚠️ Deprecated/Archived

- `PARAMS_SYSTEM_DESIGN.md` - Old param system (replaced by relative modifiers)
- `TESTING-FRAMEWORK-PLAN.md` - Implementation plan (completed, kept for reference)
