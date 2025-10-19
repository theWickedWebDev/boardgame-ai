# 🎯 Quick Start Guide - Tournament Analysis

## After Running a Tournament

You'll have two CSV files:
1. `tournament_bracket_*.csv` - Bracket results (who won each matchup)
2. `tournament_games_*.csv` - **THE IMPORTANT ONE** - Turn-by-turn data for all games

## Visualize the Data

**One command does everything:**

```bash
cd /home/stephen/Documents/boardgame/demo/test-results
./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv --games 2,5,12
```

This automatically:
- ✅ Creates Python virtual environment (first time only)
- ✅ Installs matplotlib (first time only)
- ✅ Generates beautiful charts
- ✅ Saves to `charts/` directory
- ✅ Creates interactive HTML gallery (`view_charts.html`)
- ✅ Opens gallery in your browser

## Interactive Gallery Viewer (NEW: Dual View!)

After running visualization, open `view_charts.html` in your browser to see:

🎯 **Two Analysis Modes:**
- 📊 **Game Analysis Tab** - Individual game breakdowns (turn-by-turn)
- 👤 **Character Analysis Tab** - Aggregate stats per character (NEW!)

✨ **Features:**
- 🖼️ **Grid or single-column view** - Toggle between layouts
- 🔍 **Click to enlarge** - Full-screen modal view
- ⌨️ **Keyboard navigation** - Arrow keys to browse, ESC to close
- 🔎 **Filter games** - Type "2,5,12" to show only those games
- 📊 **Auto-generated** - Updates every time you run visualization
- 🔄 **Tab switching** - Seamlessly switch between game and character views

## What Each Chart Shows

Each game generates a comprehensive analysis with:

### 📊 Six Graphs:
1. **Credit Accumulation** - See who's hoarding vs spending
2. **Wormhole Resources** - Identify resource waste
3. **Fixed Points** - Inventory vs Placed (win progress tracking)
4. **Time Fragments** - Collection patterns
5. **Credit Efficiency** - Average credits per turn
6. **Win Progress %** - Race to 10 FPs visualized

### 📝 Summary Stats:
- Total turns taken
- Final resource counts
- Winner indicator (🏆)
- Average efficiency metrics

### 👤 Character Analysis (NEW!):

Each character that played in the tournament gets an aggregate analysis showing:

1. **Win Rate & Games Played** - Quick visual of character dominance
2. **Average Credit Curve** - Aggregate across all games (detects hoarding/starvation)
3. **Average Wormhole Usage** - Resource waste/shortage patterns
4. **Average FP Progression** - Win condition progress rate
5. **Resource Efficiency** - Credits/turn and FPs/turn comparisons
6. **Summary Statistics** - Win rate %, avg game length, efficiency metrics

**Perfect for:**
- Identifying overpowered characters (high win rate, short games)
- Spotting resource imbalances (hoarding/shortage patterns)
- Comparing character strategies (rusher vs builder)
- Quick balance checks (scan win rate bars for outliers)

📖 **Full details:** See `README_CHARACTER_ANALYSIS.md`

## Common Usage Patterns

```bash
# Analyze a specific problematic game
./setup_and_run.sh tournament_games_*.csv --games 12

# Compare first 5 games quickly
./setup_and_run.sh tournament_games_*.csv

# Full tournament analysis (generates ~33 charts)
./setup_and_run.sh tournament_games_*.csv --all
```

## What to Look For

### Character Balance Issues:
- ✗ **Credit hoarder**: High credits, low spending (excess resources)
- ✗ **Wormhole waste**: 10+ wormholes never used
- ✗ **Credit starvation**: Flatlined at 0-5 credits
- ✗ **Slow progression**: Win progress stuck at 60% for 30+ turns

### Good Balance Signs:
- ✓ **Resource cycling**: Credits go up and down (being spent)
- ✓ **Efficient wormholes**: Start with 4, use them, end near 0-2
- ✓ **Steady progress**: Win % climbs consistently
- ✓ **Close finishes**: Both players reach 8-9 FPs before winner emerges

## File Structure

```
test-results/
├── tournament_games_*.csv          ← Input: Turn-by-turn data
├── tournament_bracket_*.csv        ← Input: Bracket summary
├── charts/                         ← Output: Game analysis PNGs
│   ├── game_1_analysis.png
│   ├── game_2_analysis.png
│   └── ...
├── charts_characters/              ← Output: Character analysis PNGs (NEW!)
│   ├── Grok_the_Swift_analysis.png
│   ├── Merchant_of_Time_analysis.png
│   └── ...
├── venv/                           ← Python environment (auto-created)
├── visualize_tournament.py         ← Game visualization script
├── visualize_characters.py         ← Character visualization script (NEW!)
├── generate_gallery_dual.py        ← Dual-view gallery generator (NEW!)
├── setup_and_run.sh               ← One-command runner (USE THIS!)
└── requirements.txt                ← Python dependencies
```

## Troubleshooting

**"Permission denied"**
```bash
chmod +x setup_and_run.sh
```

**"No module named matplotlib"**
- The script should auto-install it
- If not: `source venv/bin/activate && pip install -r requirements.txt`

**"File not found"**
- Make sure you're in `/home/stephen/Documents/boardgame/demo/test-results/`
- Check the CSV filename (use tab completion)

## Next Steps

1. Run tournament via test harness HTML interface
2. Download both CSVs (bracket + game data)
3. Run `./setup_and_run.sh tournament_games_*.csv`
4. Open `charts/game_*.png` files
5. Analyze resource patterns
6. Identify overpowered/underpowered characters
7. Iterate on balance!
