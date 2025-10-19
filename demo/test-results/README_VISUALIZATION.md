# Tournament Data Visualization

## Quick Start (Recommended)

Use the setup script that handles everything automatically:

```bash
# Make executable (first time only)
chmod +x setup_and_run.sh

# Generate charts for first 5 games (default)
./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv

# Generate charts for specific games
./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv --games 2,5,12

# Generate charts for ALL games in tournament
./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv --all
```

The script automatically:
- Creates Python virtual environment (venv)
- Installs matplotlib
- Runs visualization
- Cleans up when done

## Manual Installation (Alternative)

If you prefer to set up manually:

```bash
# Create virtual environment
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run visualization
python visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv

# When done, deactivate
deactivate
```

## Output

Charts are saved to `charts/` directory as PNG files:
- `game_1_analysis.png`
- `game_2_analysis.png`
- etc.

## What's Visualized

Each game chart shows 6 graphs + summary:

1. **Credit Accumulation** - Time credits over turns
2. **Wormhole Resources** - Wormholes available over time
3. **Fixed Points** - Inventory vs Placed (win progress)
4. **Time Fragments** - Fragment collection
5. **Credit Efficiency** - Average credits per turn
6. **Win Progress** - Percentage toward 10 FPs on assigned timeline
7. **Summary Stats** - Final numbers and winner

## Use Cases

- **Balance Analysis**: See if characters accumulate too many resources
- **Pacing Issues**: Identify games that run too long
- **Strategy Patterns**: Compare winners vs losers
- **Resource Starvation**: Find characters struggling with credits/wormholes
- **Bug Detection**: Visual anomalies (sudden drops, plateaus, etc.)
