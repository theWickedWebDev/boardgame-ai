# 🎯 Complete Tournament Analysis Workflow

## ⭐ NEW: One-Command Character Balance Testing

**Fastest way to test and balance a specific character:**

```bash
cd /home/stephen/Documents/boardgame/demo/test

# Full test (30-40 min, most accurate)
./balance_imhotep.sh

# OR quick test (3 min, rough estimates)
./balance_imhotep_quick.sh
```

**What it does:**
1. Runs gauntlet tests with multiple ability variants (--strength=-2, --weakness=0, etc.)
2. Creates visualizations automatically
3. Shows win rate analysis
4. Tells you which values give ~50% win rate (balanced)

**See:** `NEW_MODIFIER_SYSTEM.md` for details on the new modifier syntax.

---

## Full Tournament Workflow (All 29 Characters)

### The Full Process (Start to Finish)

### 1. Run Tournament
Open test harness in browser:
```
/home/stephen/Documents/boardgame/demo/test/test-harness.html
```

1. Select tournament size (12 or 29 characters)
2. Click "Run Tournament"
3. Wait for completion
4. Download **both** CSV files:
   - `tournament_bracket_*.csv` - Bracket summary
   - `tournament_games_*.csv` - **Full turn-by-turn data**

### 2. Generate Visualizations
```bash
cd /home/stephen/Documents/boardgame/demo/test

# One command does everything
./setup_and_run.sh results/tournament_games_2025-10-19T13-55-28.csv --all
```

**What happens:**
1. ✅ Creates Python venv (first time)
2. ✅ Installs matplotlib (first time)
3. ✅ Generates chart PNGs for each game
4. ✅ Creates HTML gallery viewer
5. ✅ Opens gallery in browser automatically

### 3. View Results

**Option A: Interactive Gallery** (Recommended)
- `view_charts.html` opens automatically in browser
- Grid view shows all charts
- Click any chart to enlarge
- Use arrow keys to browse
- Filter specific games (e.g., "2,5,12")

**Option B: Individual PNG Files**
```bash
ls charts/
# game_1_analysis.png, game_2_analysis.png, ...
```

### 4. Analyze Balance

Look for these patterns in the charts:

#### ⚠️ Problem Indicators

**Credit Issues:**
- 📈 **Hoarding:** Credits climb to 100+ and stay flat
  - → Character earns too much or has nothing to spend on
- 📉 **Starvation:** Credits stuck at 0-5 entire game
  - → Starting credits too low or income too weak

**Wormhole Issues:**
- 🕳️ **Waste:** 10+ wormholes unused at game end
  - → Starting wormholes too high
  - → Movement mechanics don't require them
- 🚫 **Starved:** 0 wormholes, player stuck navigating
  - → Starting too low or no way to earn more

**Fixed Point Issues:**
- 🐌 **Stalled progress:** FP count stuck for 20+ turns
  - → Not earning FPs from loops
  - → Can't place due to position issues
- 📉 **Fluctuating FPs:** Up to 9, down to 7, up to 8...
  - → Enemy FP removal warfare (expected!)

**Game Pacing:**
- ⏱️ **Too long:** 100+ turns to reach 10 FPs
  - → Movement too slow
  - → Win condition too difficult
- ⚡ **Too short:** Winner at turn 20
  - → Starting resources too generous
  - → Movement too fast

#### ✅ Healthy Patterns

**Good Resource Cycling:**
- Credits go up AND down (spending happening)
- Wormholes decrease from 4 → 1-2 (used efficiently)
- FPs climb steadily (1-2-3-4... progress)

**Competitive Games:**
- Both players reach 7-9 FPs before winner emerges
- Turn counts in 40-80 range
- Final 10 turns are close race

**Character Balance:**
- Different strategies visible (rush vs build)
- No character wins 100% of matchups
- Resource curves vary but all viable

### 5. Iterate on Balance

Based on findings:

```javascript
// In /demo/classes/character.js

// BEFORE (Merchant of Time - hoarding credits)
{
  strength: { type: "startingCredits", value: 10 },
  weakness: { type: "startingWormholes", value: 0 }
}

// AFTER (reduce credit advantage)
{
  strength: { type: "startingCredits", value: 7 },
  weakness: { type: "startingWormholes", value: 1 }  // Give 1 wormhole
}
```

### 6. Re-test

Run another tournament with adjusted characters:
```bash
# Back to test harness, run tournament again
# Download new CSVs
# Generate new visualizations
./setup_and_run.sh tournament_games_2025-10-19T14-30-00.csv --all
```

Compare before/after in the gallery!

---

## Quick Reference Commands

```bash
# Full tournament (all games)
./setup_and_run.sh tournament_games_*.csv --all

# Specific games only
./setup_and_run.sh tournament_games_*.csv --games 2,5,12,20

# First 5 games (quick check)
./setup_and_run.sh tournament_games_*.csv

# Re-generate gallery only (if you edited charts)
python3 generate_gallery.py

# View gallery
xdg-open view_charts.html
```

---

## File Reference

```
test/results/
├── tournament_bracket_*.csv          ← Tournament bracket (who won)
├── tournament_games_*.csv            ← Turn data (IMPORTANT)
├── charts/                           ← Generated PNGs
│   ├── game_1_analysis.png
│   ├── game_2_analysis.png
│   └── ...
├── view_charts.html                  ← Interactive gallery
├── venv/                             ← Python environment
├── setup_and_run.sh                  ← Main workflow script
├── visualize_tournament.py           ← Chart generator
├── generate_gallery.py               ← HTML gallery builder
└── QUICKSTART.md                     ← Getting started guide
```

---

## Tips & Tricks

### Compare Specific Matchups
```bash
# Find all games with Steam Baroness
grep "Steam Baroness" tournament_games_*.csv | awk -F',' '{print $1}' | sort -u
# Output: gameId 2,3,5,10
./setup_and_run.sh tournament_games_*.csv --games 2,3,5,10
```

### Spot Outliers Quickly
In gallery grid view, visually scan for:
- Different curve shapes (anomalies)
- Extremely short/long summaries
- Unusual final credit counts

### Share Results
```bash
# Package for sharing
tar -czf tournament_analysis.tar.gz charts/ view_charts.html tournament_games_*.csv
# Send to collaborators
```

### Keep History
```bash
# Archive previous tournaments
mkdir archive/2025-10-19/
mv tournament_* charts/ view_charts.html archive/2025-10-19/
```

---

## Need Help?

- **Setup issues:** See `README_VISUALIZATION.md`
- **Gallery features:** See `GALLERY_GUIDE.md`
- **Quick start:** See `QUICKSTART.md`
- **This guide:** Complete workflow and tips
