# 🎨 Gallery Viewer Guide

## Quick Access

Open `view_charts.html` in any browser to see all your tournament charts!

```bash
# Auto-opens after running visualization
./setup_and_run.sh tournament_games_*.csv

# Or open manually
xdg-open view_charts.html
# or just double-click the file
```

## Features

### 📱 Two View Modes
- **Grid View** (default) - See multiple charts at once
- **Single Column** - Focus on one chart at a time

### 🔍 Click to Enlarge
- Click any chart to view full-screen
- Left/Right arrows (or keyboard ← →) to browse
- ESC to close

### 🔎 Filter Games
Type game numbers in the filter box:
- `2` - Show only Game 2
- `2,5,12` - Show Games 2, 5, and 12
- Click "Show All" to reset

### ⌨️ Keyboard Shortcuts
When viewing full-screen:
- **←** Previous game
- **→** Next game
- **ESC** Close modal

## How It Works

The gallery is automatically generated from all PNG files in `charts/`:
```
charts/
├── game_1_analysis.png
├── game_2_analysis.png
├── game_3_analysis.png
└── ...
```

Every time you run `./setup_and_run.sh`, it:
1. Generates new chart PNGs
2. Regenerates `view_charts.html` with updated gallery
3. Opens the gallery in your browser

## Manual Gallery Generation

If you add/remove charts manually:
```bash
python3 generate_gallery.py
```

## Tips

### Find Specific Patterns
Use the filter to compare similar games:
- Filter to games with same characters
- Compare early tournament (1-5) vs late (28-33)
- Isolate problematic games for deep dive

### Spot Outliers
In grid view, scan for:
- Unusually long games (high turn counts visible)
- Resource patterns that look different
- Games where one player dominated

### Share Results
The `view_charts.html` file is self-contained and can be:
- Shared via email/Slack
- Checked into git (with charts/)
- Opened on any device with a browser

## Troubleshooting

**Gallery shows 0 charts**
- Run visualization first: `./setup_and_run.sh <csv_file>`

**Images don't load**
- Make sure `charts/` directory exists in same folder as HTML
- Check file paths in browser dev tools

**Browser doesn't open automatically**
- Comment out lines 52-54 in `setup_and_run.sh`
- Or manually open `view_charts.html`
