# Character-Centric Tournament Analysis

**Aggregate statistics and performance patterns for individual characters**

## Overview

The character analysis view complements the game-by-game view by showing how each character performs across ALL their tournament games. Instead of looking at individual matchups, you can see aggregate patterns that reveal balance issues.

## What You Get

For each character that played in the tournament, you get:

### 6 Analysis Graphs:

1. **Win Rate & Games Played** - Bar chart showing wins/losses/total games
   - Quick visual of character dominance
   - Identifies overpowered/underpowered characters

2. **Average Credit Curve** - Line graph of average credits over turns
   - Aggregate of all games the character played
   - Reveals hoarding vs starvation patterns
   - Shows economic efficiency

3. **Average Wormhole Usage** - Line graph of wormhole resources
   - Starting amount = 4 (baseline reference line)
   - Detects waste (ending with 10+) or shortage (ending at 0)

4. **Average FP Progression** - Dual line graph
   - FPs Placed (red) - progress toward win condition
   - FPs Inventory (blue) - earned but not yet placed
   - Win condition line at 10 FPs
   - Identifies slow progressors

5. **Resource Efficiency** - Bar chart comparing rates
   - Credits/Turn - Income efficiency
   - FPs/Turn - Win progress rate
   - Higher = more efficient character

6. **Summary Statistics** - Text box with aggregate metrics
   - Total games played
   - Win rate %
   - Average game length (turns)
   - Average final resources
   - Resource efficiency rates
   - Most common assigned timeline

## Usage

### Automatic (Recommended)

The setup script generates both views automatically:

```bash
cd /home/stephen/Documents/boardgame/demo/test
./setup_and_run.sh results/tournament_games_*.csv --all
```

**Output:** (in self-contained directory under `results/`)
- `charts/` - Game-by-game analysis
- `charts_characters/` - Character aggregate analysis
- `view_charts.html` - Dual-view gallery with tabs

### Manual (Character Analysis Only)

```bash
# Generate character charts only
python3 visualize_characters.py tournament_games_*.csv --all

# Specific characters
python3 visualize_characters.py tournament_games_*.csv --characters "Grok the Swift,Merchant of Time"

# Default: First 5 characters
python3 visualize_characters.py tournament_games_*.csv
```

## Viewing Results

### In Gallery Viewer

1. Open `view_charts.html` in browser
2. Click the **"👤 Character Analysis"** tab
3. Browse character charts in grid or single-column view
4. Click any chart to view full-screen
5. Use arrow keys (← →) to navigate between characters

### Standalone PNGs

Character charts are saved as:
```
charts_characters/
├── Grok_the_Swift_analysis.png
├── Merchant_of_Time_analysis.png
├── Centurion_Maximus_analysis.png
└── ...
```

## Balance Analysis Use Cases

### Identifying Overpowered Characters

**Red Flags:**
- Win rate > 70%
- Consistently short game lengths (dominates quickly)
- High credit accumulation with high efficiency
- FP progression much faster than other characters

**Example:**
```
Grok the Swift:
  Win Rate: 100% (6/6 wins)
  Avg Game Length: 50 turns
  Credits/Turn: 5.2
  → CONCLUSION: Likely overpowered, test with more matchups
```

### Identifying Resource Imbalances

**Credit Hoarding (Too Much Income):**
- Average final credits > 100
- Credit curve climbs steeply and stays flat
- Suggests: Reduce starting credits or income bonuses

**Credit Starvation (Too Little Income):**
- Average credits stay under 10 entire game
- Flat credit curve at low values
- Suggests: Increase starting credits or add income bonus

**Wormhole Waste (Too Many):**
- Average final wormholes > 8
- Wormhole curve stays flat near starting value
- Suggests: Reduce starting wormholes or make movement require them more

**Wormhole Shortage (Too Few):**
- Average wormholes drop to 0 early
- Character struggles to navigate board
- Suggests: Increase starting wormholes or add earning mechanic

### Comparing Character Strategies

Use side-by-side comparison to see different playstyles:

**Rusher vs Builder:**
- Rusher: Short game length, high FPs/turn, moderate credits
- Builder: Long game length, low FPs/turn, high final credits

**Economic vs Aggressive:**
- Economic: High credits/turn, slow FP progression, wins late
- Aggressive: Low credits/turn, fast FP progression, wins early

**Efficiency Check:**
- All characters should have similar credits/turn (within 30%)
- FPs/turn should vary based on intended playstyle

## Example Analysis Session

### 1. Run Tournament
```bash
# From /demo/test/
./run-headless.sh --characters 29 --games 5 --output balance_test_v1
```

### 2. Generate Analysis
```bash
# Moves CSV to test/ and generates both views automatically
# Opens view_charts.html in browser
```

### 3. Review Character Tab

**Sort by visual patterns:**
- Scan win rate bars (who dominates?)
- Look at credit curves (who hoards/starves?)
- Check wormhole patterns (who wastes/runs out?)
- Compare efficiency bars (who's most efficient?)

### 4. Identify Issues

**Found: Grok the Swift overpowered**
- 100% win rate (12/12 games)
- Average 45 turns (others avg 60-80)
- Credits/turn: 5.5 (others avg 3.2)

**Found: Merchant of Time resource imbalance**
- 0% win rate (0/12 games)
- Average final wormholes: 0 (stuck navigating)
- Weakness "0 starting wormholes" too harsh

### 5. Balance Adjustments

**In `/demo/classes/character.js`:**

```javascript
// BEFORE: Grok the Swift
{
  strength: { type: "diceModifier", value: 1 },  // Every turn
  weakness: { type: "startingCredits", value: -2 }
}

// AFTER: Reduce power
{
  strength: { type: "diceModifier", value: 1, condition: "onAssignedTimeline" },  // Conditional
  weakness: { type: "startingCredits", value: -3 }  // Harsher penalty
}

// BEFORE: Merchant of Time
{
  strength: { type: "startingCredits", value: 10 },
  weakness: { type: "startingWormholes", value: 0 }  // Too harsh
}

// AFTER: Less punishing
{
  strength: { type: "startingCredits", value: 10 },
  weakness: { type: "startingWormholes", value: 2 }  // Still weak but playable
}
```

### 6. Re-test
```bash
./run-headless.sh --characters 29 --games 5 --output balance_test_v2
```

Compare v1 vs v2 character charts to see if balance improved!

## Tips & Tricks

### Quick Character Comparison

1. Switch to Character Analysis tab
2. Use Grid View
3. Visually scan win rate bars (all similar height = balanced)
4. Look for outlier credit/wormhole curves
5. Compare efficiency bars

### Finding Problem Characters Fast

**High Win Rate:**
- Scroll through, look for dominant green bars
- Click to see full analysis

**Resource Issues:**
- Look for flat credit curves (hoarding)
- Look for wormholes at 0 (shortage) or 10+ (waste)

**Efficiency Outliers:**
- Scan efficiency bars - all should be similar height
- Outliers (much taller/shorter) need investigation

### Statistical Confidence

- **3-5 games per character:** Basic pattern detection
- **5-10 games:** Moderate confidence in balance
- **10+ games:** High confidence, suitable for final tuning

Win rates become meaningful with more games:
- 3 games: 2-1 split could be luck
- 10 games: 8-2 split likely indicates imbalance
- 20 games: 16-4 split confirms imbalance

## Integration with Game View

**Character View:** Shows aggregate patterns (is character balanced overall?)

**Game View:** Shows specific matchups (how does character perform vs specific opponent?)

**Use both:**
1. Character tab → Identify problem characters
2. Game tab → Filter games with that character
3. Analyze specific matchups → Understand why they're winning/losing
4. Compare resource curves in individual games vs aggregate

## File Outputs

```
test/
├── charts_characters/           # Character aggregate analysis
│   ├── Grok_the_Swift_analysis.png
│   ├── Merchant_of_Time_analysis.png
│   └── ...
├── charts/                      # Game-by-game analysis
│   ├── game_1_analysis.png
│   └── ...
├── view_charts.html             # Dual-view gallery (both tabs)
└── visualize_characters.py      # Character visualization script
```

## Command Reference

```bash
# Full workflow (both views)
./setup_and_run.sh tournament_games_*.csv --all

# Character analysis only (manual)
python3 visualize_characters.py tournament_games_*.csv --all
python3 visualize_characters.py tournament_games_*.csv --characters "Char1,Char2"
python3 visualize_characters.py tournament_games_*.csv  # First 5 characters

# Regenerate gallery after manual generation
python3 generate_gallery_dual.py
```

## Troubleshooting

### "No charts found"
- Make sure you ran the visualization first
- Check that `charts_characters/` directory exists
- Verify CSV file has character data

### "ModuleNotFoundError: matplotlib"
- Activate venv: `source venv/bin/activate`
- Install dependencies: `pip install -r requirements.txt`

### Character tab shows no charts
- Run character visualization: `python3 visualize_characters.py <csv> --all`
- Regenerate gallery: `python3 generate_gallery_dual.py`

### Charts look weird/incomplete
- Check CSV has complete game data (winner, final turns, etc.)
- Verify games completed (not interrupted mid-game)
- Try with different tournament data

## Related Documentation

- **Game-by-game analysis:** `/demo/test/QUICKSTART.md`
- **Complete workflow:** `/demo/test/COMPLETE_WORKFLOW.md`
- **Gallery viewer guide:** `/demo/test/GALLERY_GUIDE.md`
- **Headless runner:** `/demo/test/README_HEADLESS.md`

---

**Last Updated:** October 19, 2025
**Feature:** Character-centric aggregate analysis added to visualization system
