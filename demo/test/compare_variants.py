#!/usr/bin/env python3
"""
Comparative Visualization for Character Variant Analysis

Generates comparison charts across different character variants to identify
how strength/weakness/special modifications affect game balance.

Usage:
    python3 compare_variants.py

Assumes test results are in results/runs/imhotep_* directories.
"""

import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from pathlib import Path
import sys

# Define variants to compare
VARIANTS = {
    'str=-3': {'path': 'imhotep_str_minus3', 'label': 'Strength -3 (0 FPs)', 'color': '#d32f2f'},
    'str=-2': {'path': 'imhotep_str_minus2', 'label': 'Strength -2 (1 FP)', 'color': '#f57c00'},
    'str=-1': {'path': 'imhotep_str_minus1', 'label': 'Strength -1 (2 FPs)', 'color': '#fbc02d'},
    'baseline': {'path': 'imhotep_baseline', 'label': 'Baseline (3 FPs)', 'color': '#388e3c'},
    'str=+1': {'path': 'imhotep_str_plus1', 'label': 'Strength +1 (4 FPs)', 'color': '#1976d2'},
}

def load_variant_data(variant_key):
    """Load CSV data for a specific variant."""
    variant = VARIANTS[variant_key]
    csv_path = Path('results/runs') / variant['path'] / f"{variant['path']}_games.csv"

    if not csv_path.exists():
        print(f"⚠️  Warning: {csv_path} not found, skipping {variant_key}")
        return None

    print(f"📊 Loading {variant_key}: {csv_path}")
    df = pd.read_csv(csv_path)
    return df

def calculate_win_rates(variants_data):
    """Calculate win rate for each variant."""
    win_rates = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Count games won by Imhotep (playerId=1, fixedPointsPlaced=10)
        imhotep_data = df[df['playerId'] == 1]
        wins = imhotep_data[imhotep_data['fixedPointsPlaced'] == 10]['gameId'].nunique()
        total_games = df['gameId'].nunique()

        win_rates[variant_key] = (wins / total_games) * 100

    return win_rates

def calculate_avg_game_length(variants_data):
    """Calculate average game length in turns for each variant."""
    game_lengths = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Get max turn per game
        max_turns = df.groupby('gameId')['turn'].max()
        game_lengths[variant_key] = max_turns.mean()

    return game_lengths

def calculate_movement_distribution(variants_data):
    """Calculate movement type distribution for each variant (Imhotep only)."""
    movement_dist = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Filter to Imhotep's turns only (playerId=1)
        imhotep_data = df[df['playerId'] == 1]
        total_turns = len(imhotep_data)

        # Count movement types
        forward = imhotep_data['movementActions'].str.contains('forward', na=False).sum()
        backward = imhotep_data['movementActions'].str.contains('backward', na=False).sum()
        vertical = imhotep_data['movementActions'].str.contains('vertical', na=False).sum()
        placement = imhotep_data['movementActions'].str.contains('placement', na=False).sum()

        movement_dist[variant_key] = {
            'forward': (forward / total_turns) * 100,
            'backward': (backward / total_turns) * 100,
            'vertical': (vertical / total_turns) * 100,
            'placement': (placement / total_turns) * 100,
        }

    return movement_dist

def calculate_avg_credits(variants_data):
    """Calculate average credits per turn for each variant (Imhotep only)."""
    avg_credits = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Filter to Imhotep's turns only
        imhotep_data = df[df['playerId'] == 1]
        avg_credits[variant_key] = imhotep_data['credits'].mean()

    return avg_credits

def plot_win_rates(win_rates, output_dir):
    """Generate win rate comparison bar chart."""
    fig, ax = plt.subplots(figsize=(12, 6))

    variants = list(win_rates.keys())
    rates = list(win_rates.values())
    colors = [VARIANTS[v]['color'] for v in variants]
    labels = [VARIANTS[v]['label'] for v in variants]

    bars = ax.bar(labels, rates, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add value labels on bars
    for bar, rate in zip(bars, rates):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{rate:.1f}%',
                ha='center', va='bottom', fontsize=11, fontweight='bold')

    # Add target zone
    ax.axhspan(45, 55, alpha=0.2, color='green', label='Target Zone (45-55%)')

    ax.set_ylabel('Win Rate (%)', fontsize=12, fontweight='bold')
    ax.set_title('Imhotep Win Rate by Variant\n(vs 28 opponents, 11 games each)',
                 fontsize=14, fontweight='bold')
    ax.set_ylim(0, max(rates) * 1.2)
    ax.grid(axis='y', alpha=0.3)
    ax.legend()

    plt.xticks(rotation=15, ha='right')
    plt.tight_layout()
    plt.savefig(output_dir / '01_win_rates.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 01_win_rates.png")
    plt.close()

def plot_game_length(game_lengths, output_dir):
    """Generate average game length comparison."""
    fig, ax = plt.subplots(figsize=(12, 6))

    variants = list(game_lengths.keys())
    lengths = list(game_lengths.values())
    colors = [VARIANTS[v]['color'] for v in variants]
    labels = [VARIANTS[v]['label'] for v in variants]

    bars = ax.bar(labels, lengths, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add value labels
    for bar, length in zip(bars, lengths):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{length:.1f}',
                ha='center', va='bottom', fontsize=11, fontweight='bold')

    ax.set_ylabel('Average Game Length (turns)', fontsize=12, fontweight='bold')
    ax.set_title('Average Game Length by Variant\n(Lower = faster games)',
                 fontsize=14, fontweight='bold')
    ax.set_ylim(0, max(lengths) * 1.2)
    ax.grid(axis='y', alpha=0.3)

    plt.xticks(rotation=15, ha='right')
    plt.tight_layout()
    plt.savefig(output_dir / '02_game_length.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 02_game_length.png")
    plt.close()

def plot_movement_distribution(movement_dist, output_dir):
    """Generate stacked bar chart of movement types."""
    fig, ax = plt.subplots(figsize=(12, 7))

    variants = list(movement_dist.keys())
    labels = [VARIANTS[v]['label'] for v in variants]

    # Extract data for each movement type
    forward = [movement_dist[v]['forward'] for v in variants]
    backward = [movement_dist[v]['backward'] for v in variants]
    vertical = [movement_dist[v]['vertical'] for v in variants]
    placement = [movement_dist[v]['placement'] for v in variants]

    x = np.arange(len(variants))
    width = 0.6

    # Create stacked bars
    p1 = ax.bar(x, forward, width, label='Forward', color='#42a5f5', edgecolor='black')
    p2 = ax.bar(x, backward, width, bottom=forward, label='Backward', color='#ef5350', edgecolor='black')
    p3 = ax.bar(x, vertical, width, bottom=np.array(forward)+np.array(backward),
                label='Vertical (Wormholes)', color='#ab47bc', edgecolor='black')
    p4 = ax.bar(x, placement, width,
                bottom=np.array(forward)+np.array(backward)+np.array(vertical),
                label='Placement', color='#66bb6a', edgecolor='black')

    # Add value labels to each segment (only if segment is large enough)
    for i in range(len(variants)):
        # Forward label (at bottom)
        if forward[i] > 5:  # Only show if > 5%
            ax.text(i, forward[i]/2, f'{forward[i]:.1f}%',
                    ha='center', va='center', fontsize=9, fontweight='bold', color='white')

        # Backward label
        if backward[i] > 2:
            ax.text(i, forward[i] + backward[i]/2, f'{backward[i]:.1f}%',
                    ha='center', va='center', fontsize=9, fontweight='bold', color='white')

        # Vertical label
        if vertical[i] > 5:
            ax.text(i, forward[i] + backward[i] + vertical[i]/2, f'{vertical[i]:.1f}%',
                    ha='center', va='center', fontsize=9, fontweight='bold', color='white')

        # Placement label
        if placement[i] > 5:
            ax.text(i, forward[i] + backward[i] + vertical[i] + placement[i]/2, f'{placement[i]:.1f}%',
                    ha='center', va='center', fontsize=9, fontweight='bold', color='white')

    ax.set_ylabel('% of Turns', fontsize=12, fontweight='bold')
    ax.set_title('Movement Type Distribution by Variant\n(Imhotep only - shows strategic differences)',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(labels, rotation=15, ha='right')
    ax.legend(loc='upper right')
    ax.grid(axis='y', alpha=0.3)

    plt.tight_layout()
    plt.savefig(output_dir / '03_movement_distribution.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 03_movement_distribution.png")
    plt.close()

def plot_avg_credits(avg_credits, output_dir):
    """Generate average credits comparison."""
    fig, ax = plt.subplots(figsize=(12, 6))

    variants = list(avg_credits.keys())
    credits = list(avg_credits.values())
    colors = [VARIANTS[v]['color'] for v in variants]
    labels = [VARIANTS[v]['label'] for v in variants]

    bars = ax.bar(labels, credits, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add value labels
    for bar, credit in zip(bars, credits):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{credit:.1f}',
                ha='center', va='bottom', fontsize=11, fontweight='bold')

    ax.set_ylabel('Average Credits per Turn', fontsize=12, fontweight='bold')
    ax.set_title('Resource Economy by Variant\n(Imhotep only)',
                 fontsize=14, fontweight='bold')
    ax.set_ylim(0, max(credits) * 1.2)
    ax.grid(axis='y', alpha=0.3)

    plt.xticks(rotation=15, ha='right')
    plt.tight_layout()
    plt.savefig(output_dir / '04_avg_credits.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 04_avg_credits.png")
    plt.close()

def plot_win_progression(variants_data, output_dir):
    """Generate line chart showing average turns to reach FP milestones."""
    fig, ax = plt.subplots(figsize=(12, 7))

    milestones = [3, 5, 7, 10]

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Filter to Imhotep's data
        imhotep_data = df[df['playerId'] == 1]

        avg_turns = []
        for milestone in milestones:
            # Find first turn each game reaches this milestone
            games_reached = []
            for game_id in imhotep_data['gameId'].unique():
                game_data = imhotep_data[imhotep_data['gameId'] == game_id]
                reached = game_data[game_data['fixedPointsPlaced'] >= milestone]
                if not reached.empty:
                    games_reached.append(reached['turn'].min())

            if games_reached:
                avg_turns.append(np.mean(games_reached))
            else:
                avg_turns.append(None)

        # Plot line
        variant = VARIANTS[variant_key]
        line = ax.plot(milestones, avg_turns, marker='o', linewidth=2.5,
                       color=variant['color'], label=variant['label'], markersize=8)

        # Add value labels at key milestones (5 FPs and 10 FPs)
        for i, (milestone, turn) in enumerate(zip(milestones, avg_turns)):
            if turn is not None and milestone in [5, 10]:
                ax.annotate(f'{turn:.1f}',
                            xy=(milestone, turn),
                            xytext=(5, 5), textcoords='offset points',
                            fontsize=8, color=variant['color'],
                            fontweight='bold')

    ax.set_xlabel('Fixed Points Placed', fontsize=12, fontweight='bold')
    ax.set_ylabel('Average Turn Reached', fontsize=12, fontweight='bold')
    ax.set_title('Win Progression by Variant\n(Speed to reach FP milestones)',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(milestones)
    ax.legend()
    ax.grid(alpha=0.3)

    plt.tight_layout()
    plt.savefig(output_dir / '05_win_progression.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 05_win_progression.png")
    plt.close()

def generate_html_viewer(output_dir):
    """Generate simple HTML viewer for the charts."""
    html = """<!DOCTYPE html>
<html>
<head>
    <title>Imhotep Variant Comparison</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 1400px;
            margin: 40px auto;
            padding: 20px;
            background: #1a1a1a;
            color: #e0e0e0;
        }
        h1 {
            color: #4fc3f7;
            border-bottom: 3px solid #4fc3f7;
            padding-bottom: 10px;
        }
        .chart {
            margin: 30px 0;
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }
        img {
            max-width: 100%;
            border-radius: 4px;
        }
        .summary {
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid #4fc3f7;
        }
    </style>
</head>
<body>
    <h1>🎮 Imhotep Variant Comparison Analysis</h1>

    <div class="summary">
        <h2>📊 Overview</h2>
        <p>Comparative analysis of Imhotep character variants testing different strength levels.</p>
        <p><strong>Variants tested:</strong> str=-3, -2, -1, baseline (3 FPs), +1</p>
        <p><strong>Games per variant:</strong> 308 (28 opponents × 11 games)</p>
    </div>

    <div class="chart">
        <h2>1. Win Rate Comparison</h2>
        <img src="01_win_rates.png" alt="Win Rates">
        <p>Target zone: 45-55% (balanced character)</p>
    </div>

    <div class="chart">
        <h2>2. Average Game Length</h2>
        <img src="02_game_length.png" alt="Game Length">
        <p>Shows if stronger characters end games faster or slower</p>
    </div>

    <div class="chart">
        <h2>3. Movement Type Distribution</h2>
        <img src="03_movement_distribution.png" alt="Movement Distribution">
        <p>Reveals strategic differences in how variants play</p>
    </div>

    <div class="chart">
        <h2>4. Resource Economy</h2>
        <img src="04_avg_credits.png" alt="Average Credits">
        <p>Credit accumulation efficiency by variant</p>
    </div>

    <div class="chart">
        <h2>5. Win Progression</h2>
        <img src="05_win_progression.png" alt="Win Progression">
        <p>Speed to reach fixed point milestones (3, 5, 7, 10 FPs)</p>
    </div>

    <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #444; color: #888;">
        Generated by compare_variants.py
    </footer>
</body>
</html>"""

    with open(output_dir / 'view_comparison.html', 'w') as f:
        f.write(html)

    print(f"  ✓ Saved view_comparison.html")

def main():
    print("🎮 Imhotep Variant Comparison Analysis")
    print("=" * 50)

    # Create output directory
    output_dir = Path('results/comparison')
    output_dir.mkdir(exist_ok=True, parents=True)

    # Load all variant data
    print("\n📁 Loading variant data...")
    variants_data = {}
    for variant_key in VARIANTS.keys():
        variants_data[variant_key] = load_variant_data(variant_key)

    # Calculate metrics
    print("\n📊 Calculating metrics...")
    win_rates = calculate_win_rates(variants_data)
    game_lengths = calculate_avg_game_length(variants_data)
    movement_dist = calculate_movement_distribution(variants_data)
    avg_credits = calculate_avg_credits(variants_data)

    # Generate charts
    print("\n🎨 Generating comparison charts...")
    plot_win_rates(win_rates, output_dir)
    plot_game_length(game_lengths, output_dir)
    plot_movement_distribution(movement_dist, output_dir)
    plot_avg_credits(avg_credits, output_dir)
    plot_win_progression(variants_data, output_dir)

    # Generate HTML viewer
    print("\n🌐 Generating HTML viewer...")
    generate_html_viewer(output_dir)

    print(f"\n✅ Done! Open results/comparison/view_comparison.html to view charts")
    print(f"📁 Charts saved to: {output_dir.absolute()}")

if __name__ == '__main__':
    main()
