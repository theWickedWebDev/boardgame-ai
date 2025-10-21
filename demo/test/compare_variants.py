#!/usr/bin/env python3
"""
Comparative Visualization for Character Variant Analysis

Generates comparison charts across different character variants to identify
how strength/weakness/special modifications affect game balance.

Usage:
    python3 compare_variants.py

Auto-discovers test results in results/runs/imhotep_* directories.
"""

import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from pathlib import Path
import sys
import re
import subprocess
import json

def discover_variants(results_dir='results/runs'):
    """
    Auto-discover variant test results by scanning directory.

    Returns dict with variant metadata:
    {
        'str=-3': {'path': 'imhotep_str_minus3', 'label': 'Strength -3 (0 FPs)', 'color': '#d32f2f', 'order': -3},
        ...
    }
    """
    runs_path = Path(results_dir)
    if not runs_path.exists():
        print(f"\n❌ Error: {results_dir} not found")
        print(f"   Create it by running balance tests:")
        print(f"   ./balance_imhotep.sh")
        return {}

    variants = {}

    # Scan for imhotep_* directories
    for variant_dir in sorted(runs_path.glob('imhotep_*')):
        if not variant_dir.is_dir():
            continue

        # Check if CSV exists
        csv_file = variant_dir / f"{variant_dir.name}_games.csv"
        if not csv_file.exists():
            print(f"   ⚠️  Skipping {variant_dir.name} (no CSV file)")
            continue

        # Parse variant info from directory name
        variant_info = parse_variant_name(variant_dir.name)
        if variant_info:
            variants[variant_info['key']] = variant_info

    if len(variants) == 0:
        print(f"\n⚠️  No test results found in {results_dir}")
        print(f"   Run balance tests first:")
        print(f"   ./balance_imhotep.sh")
        return {}

    print(f"\n🔍 Auto-discovered {len(variants)} test variants:")
    for key, info in sorted(variants.items(), key=lambda x: x[1]['order']):
        print(f"   {key:15s} → {info['label']}")

    return variants

def parse_variant_name(dirname):
    """
    Parse variant directory name to extract metadata.

    Examples:
        imhotep_baseline           → baseline, order=0
        imhotep_str_minus3         → str=-3, order=-3
        imhotep_str_plus2          → str=+2, order=2
        imhotep_weak_minus1        → weak=-1, order=-1
        imhotep_str_disabled       → str=0, order=-100 (disabled sorts first)
        imhotep_str_weak_combo1    → combo, order=1000 (combos sort last)
    """
    # Baseline special case
    if dirname == 'imhotep_baseline':
        return {
            'key': 'baseline',
            'path': dirname,
            'label': 'Baseline (3 FPs, 1FP/2 loops)',
            'color': '#388e3c',  # Green
            'order': 0,
            'type': 'baseline'
        }

    # Combination tests (str + weak adjustments)
    # Examples: imhotep_str_weak_combo1, imhotep_str_weak_combo2
    combo_match = re.match(r'imhotep_str_weak_combo(\d+)', dirname)
    if combo_match:
        combo_num = int(combo_match.group(1))
        return {
            'key': f'combo{combo_num}',
            'path': dirname,
            'label': f'Combo {combo_num} (see test script)',
            'color': '#9c27b0',  # Purple for combos
            'order': 1000 + combo_num,  # Sort combos at end
            'type': 'combo'
        }

    # Match pattern: imhotep_{type}_{modifier}{value}
    # Examples: imhotep_str_minus3, imhotep_weak_plus2, imhotep_str_disabled
    match = re.match(r'imhotep_(\w+)_(minus|plus|disabled)(\d+)?', dirname)
    if not match:
        return None

    ability_type = match.group(1)  # str, weak, spec
    modifier_type = match.group(2)  # minus, plus, disabled
    value = match.group(3)  # 1, 2, 3, etc. (None for disabled)

    # Handle disabled case
    if modifier_type == 'disabled':
        value_int = 0
        label_suffix = 'DISABLED'
        order = -100  # Sort disabled variants first
    else:
        value_int = int(value) if value else 0
        if modifier_type == 'minus':
            value_int = -value_int
            label_suffix = f"{value_int} FPs" if ability_type == 'str' else f"{value_int}"
        else:
            label_suffix = f"+{value_int} FPs" if ability_type == 'str' else f"+{value_int}"
        order = value_int

    # Generate label
    type_labels = {
        'str': 'Strength',
        'weak': 'Weakness',
        'spec': 'Special'
    }
    type_label = type_labels.get(ability_type, ability_type.capitalize())

    if modifier_type == 'disabled':
        label = f"{type_label} {label_suffix}"
    else:
        label = f"{type_label} {value_int:+d}"
        if ability_type == 'str':
            fp_count = 3 + value_int  # Base is 3 FPs
            label += f" ({fp_count} FPs)"

    # Auto-assign color based on value
    color = generate_color(ability_type, value_int)

    # Generate key
    if modifier_type == 'disabled':
        key = f"{ability_type}=0"
    else:
        key = f"{ability_type}={value_int:+d}".replace('+-', '-')

    return {
        'key': key,
        'path': dirname,
        'label': label,
        'color': color,
        'order': order,
        'type': ability_type
    }

def generate_color(ability_type, value):
    """
    Generate color based on ability type and modifier value.

    Color schemes:
    - Strength: Red (weak) → Green (baseline) → Blue → Purple (strong)
    - Weakness: Same scheme
    - Disabled: Gray
    """
    if value == 0:
        return '#757575'  # Gray for disabled

    # Color progression: -3 to +3
    # Red → Orange → Yellow → Green → Blue → Indigo → Purple
    colors = {
        -3: '#d32f2f',  # Red
        -2: '#f57c00',  # Orange
        -1: '#fbc02d',  # Yellow
         0: '#388e3c',  # Green (baseline)
        +1: '#1976d2',  # Blue
        +2: '#303f9f',  # Indigo
        +3: '#7b1fa2',  # Purple
    }

    return colors.get(value, '#757575')

# Auto-discover variants (global variable for module)
VARIANTS = discover_variants()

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
    """Calculate average credits per turn for each variant (Imhotep vs Opponents)."""
    avg_credits = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Calculate for both Imhotep and opponents
        imhotep_data = df[df['playerId'] == 1]
        opponent_data = df[df['playerId'] != 1]

        avg_credits[variant_key] = {
            'imhotep': imhotep_data['credits'].mean(),
            'opponents': opponent_data['credits'].mean()
        }

    return avg_credits

def calculate_avg_wormholes(variants_data):
    """Calculate average wormholes per turn for each variant (Imhotep vs Opponents)."""
    avg_wormholes = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Calculate for both Imhotep and opponents
        imhotep_data = df[df['playerId'] == 1]
        opponent_data = df[df['playerId'] != 1]

        avg_wormholes[variant_key] = {
            'imhotep': imhotep_data['wormholes'].mean(),
            'opponents': opponent_data['wormholes'].mean()
        }

    return avg_wormholes

def calculate_final_fp_progress(variants_data):
    """Calculate average final FP progress for each variant (Imhotep vs Opponents)."""
    final_progress = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Get final turn for each game/player
        final_turns = df.groupby(['gameId', 'playerId']).last()

        imhotep_finals = final_turns[final_turns.index.get_level_values('playerId') == 1]
        opponent_finals = final_turns[final_turns.index.get_level_values('playerId') != 1]

        final_progress[variant_key] = {
            'imhotep': imhotep_finals['fixedPointsPlaced'].mean(),
            'opponents': opponent_finals['fixedPointsPlaced'].mean()
        }

    return final_progress

def calculate_opponent_win_stats(variants_data):
    """Analyze how opponents win when they do."""
    opponent_wins = {}

    for variant_key, df in variants_data.items():
        if df is None:
            continue

        # Find games where opponents won (reached 10 FPs)
        opponent_data = df[df['playerId'] != 1]
        wins = opponent_data[opponent_data['fixedPointsPlaced'] == 10]

        if len(wins) > 0:
            opponent_wins[variant_key] = {
                'count': wins['gameId'].nunique(),
                'avg_turn': wins['turn'].mean(),
                'avg_credits': wins['credits'].mean(),
                'avg_wormholes': wins['wormholes'].mean()
            }
        else:
            opponent_wins[variant_key] = {
                'count': 0,
                'avg_turn': 0,
                'avg_credits': 0,
                'avg_wormholes': 0
            }

    return opponent_wins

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
    """Generate average credits comparison (Imhotep vs Opponents)."""
    fig, ax = plt.subplots(figsize=(14, 7))

    variants = list(avg_credits.keys())
    labels = [VARIANTS[v]['label'] for v in variants]
    imhotep_credits = [avg_credits[v]['imhotep'] for v in variants]
    opponent_credits = [avg_credits[v]['opponents'] for v in variants]

    x = np.arange(len(variants))
    width = 0.35

    # Create grouped bars
    bars1 = ax.bar(x - width/2, imhotep_credits, width, label='Imhotep',
                   color='#1976d2', alpha=0.8, edgecolor='black', linewidth=1.5)
    bars2 = ax.bar(x + width/2, opponent_credits, width, label='Opponents (avg)',
                   color='#f57c00', alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add value labels
    for bar, credit in zip(bars1, imhotep_credits):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{credit:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    for bar, credit in zip(bars2, opponent_credits):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{credit:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    ax.set_ylabel('Average Credits per Turn', fontsize=12, fontweight='bold')
    ax.set_title('Resource Economy: Credits per Turn\n(Imhotep vs Opponents)',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(labels, rotation=15, ha='right')
    ax.set_ylim(0, max(max(imhotep_credits), max(opponent_credits)) * 1.2)
    ax.grid(axis='y', alpha=0.3)
    ax.legend()

    plt.tight_layout()
    plt.savefig(output_dir / '04_avg_credits.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 04_avg_credits.png")
    plt.close()

def plot_avg_wormholes(avg_wormholes, output_dir):
    """Generate average wormholes comparison (Imhotep vs Opponents)."""
    fig, ax = plt.subplots(figsize=(14, 7))

    variants = list(avg_wormholes.keys())
    labels = [VARIANTS[v]['label'] for v in variants]
    imhotep_wh = [avg_wormholes[v]['imhotep'] for v in variants]
    opponent_wh = [avg_wormholes[v]['opponents'] for v in variants]

    x = np.arange(len(variants))
    width = 0.35

    # Create grouped bars
    bars1 = ax.bar(x - width/2, imhotep_wh, width, label='Imhotep',
                   color='#ab47bc', alpha=0.8, edgecolor='black', linewidth=1.5)
    bars2 = ax.bar(x + width/2, opponent_wh, width, label='Opponents (avg)',
                   color='#26a69a', alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add value labels
    for bar, wh in zip(bars1, imhotep_wh):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{wh:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    for bar, wh in zip(bars2, opponent_wh):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{wh:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    ax.set_ylabel('Average Wormholes per Turn', fontsize=12, fontweight='bold')
    ax.set_title('Wormhole Resources by Variant\n(Higher = more mobility options)',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(labels, rotation=15, ha='right')
    ax.set_ylim(0, max(max(imhotep_wh), max(opponent_wh)) * 1.2)
    ax.grid(axis='y', alpha=0.3)
    ax.legend()

    plt.tight_layout()
    plt.savefig(output_dir / '06_avg_wormholes.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 06_avg_wormholes.png")
    plt.close()

def plot_final_fp_progress(final_progress, output_dir):
    """Generate final FP progress comparison (Imhotep vs Opponents)."""
    fig, ax = plt.subplots(figsize=(14, 7))

    variants = list(final_progress.keys())
    labels = [VARIANTS[v]['label'] for v in variants]
    imhotep_fps = [final_progress[v]['imhotep'] for v in variants]
    opponent_fps = [final_progress[v]['opponents'] for v in variants]

    x = np.arange(len(variants))
    width = 0.35

    # Create grouped bars
    bars1 = ax.bar(x - width/2, imhotep_fps, width, label='Imhotep',
                   color='#66bb6a', alpha=0.8, edgecolor='black', linewidth=1.5)
    bars2 = ax.bar(x + width/2, opponent_fps, width, label='Opponents (avg)',
                   color='#ef5350', alpha=0.8, edgecolor='black', linewidth=1.5)

    # Add goal line at 10 FPs
    ax.axhline(y=10, color='gold', linestyle='--', linewidth=2, label='Win Condition (10 FPs)', alpha=0.7)

    # Add value labels
    for bar, fps in zip(bars1, imhotep_fps):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{fps:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    for bar, fps in zip(bars2, opponent_fps):
        height = bar.get_height()
        ax.text(bar.get_x() + bar.get_width()/2., height,
                f'{fps:.1f}',
                ha='center', va='bottom', fontsize=9, fontweight='bold')

    ax.set_ylabel('Average Final FPs Placed', fontsize=12, fontweight='bold')
    ax.set_title('Final FP Progress by Variant\n(How close did non-winners get to winning?)',
                 fontsize=14, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(labels, rotation=15, ha='right')
    ax.set_ylim(0, 11)
    ax.grid(axis='y', alpha=0.3)
    ax.legend()

    plt.tight_layout()
    plt.savefig(output_dir / '07_final_fp_progress.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 07_final_fp_progress.png")
    plt.close()

def plot_opponent_wins(opponent_wins, output_dir):
    """Generate opponent win statistics."""
    fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2, figsize=(16, 12))

    variants = list(opponent_wins.keys())
    labels = [VARIANTS[v]['label'] for v in variants]
    colors = [VARIANTS[v]['color'] for v in variants]

    # Chart 1: Opponent Win Count
    win_counts = [opponent_wins[v]['count'] for v in variants]
    bars = ax1.bar(labels, win_counts, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
    for bar, count in zip(bars, win_counts):
        height = bar.get_height()
        ax1.text(bar.get_x() + bar.get_width()/2., height,
                f'{int(count)}',
                ha='center', va='bottom', fontsize=10, fontweight='bold')
    ax1.set_ylabel('Opponent Wins', fontsize=12, fontweight='bold')
    ax1.set_title('How Many Games Did Opponents Win?', fontsize=13, fontweight='bold')
    ax1.grid(axis='y', alpha=0.3)
    plt.setp(ax1.xaxis.get_majorticklabels(), rotation=15, ha='right')

    # Chart 2: Average Turn When Opponents Win
    avg_turns = [opponent_wins[v]['avg_turn'] if opponent_wins[v]['count'] > 0 else 0 for v in variants]
    bars = ax2.bar(labels, avg_turns, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
    for bar, turn in zip(bars, avg_turns):
        height = bar.get_height()
        if height > 0:
            ax2.text(bar.get_x() + bar.get_width()/2., height,
                    f'{turn:.1f}',
                    ha='center', va='bottom', fontsize=10, fontweight='bold')
    ax2.set_ylabel('Average Turn', fontsize=12, fontweight='bold')
    ax2.set_title('When Do Opponents Win? (Average Turn)', fontsize=13, fontweight='bold')
    ax2.grid(axis='y', alpha=0.3)
    plt.setp(ax2.xaxis.get_majorticklabels(), rotation=15, ha='right')

    # Chart 3: Opponent Credits When Winning
    avg_credits = [opponent_wins[v]['avg_credits'] if opponent_wins[v]['count'] > 0 else 0 for v in variants]
    bars = ax3.bar(labels, avg_credits, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
    for bar, cred in zip(bars, avg_credits):
        height = bar.get_height()
        if height > 0:
            ax3.text(bar.get_x() + bar.get_width()/2., height,
                    f'{cred:.1f}',
                    ha='center', va='bottom', fontsize=10, fontweight='bold')
    ax3.set_ylabel('Average Credits', fontsize=12, fontweight='bold')
    ax3.set_title('Opponent Final Credits When Winning', fontsize=13, fontweight='bold')
    ax3.grid(axis='y', alpha=0.3)
    plt.setp(ax3.xaxis.get_majorticklabels(), rotation=15, ha='right')

    # Chart 4: Opponent Wormholes When Winning
    avg_wormholes = [opponent_wins[v]['avg_wormholes'] if opponent_wins[v]['count'] > 0 else 0 for v in variants]
    bars = ax4.bar(labels, avg_wormholes, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
    for bar, wh in zip(bars, avg_wormholes):
        height = bar.get_height()
        if height > 0:
            ax4.text(bar.get_x() + bar.get_width()/2., height,
                    f'{wh:.1f}',
                    ha='center', va='bottom', fontsize=10, fontweight='bold')
    ax4.set_ylabel('Average Wormholes', fontsize=12, fontweight='bold')
    ax4.set_title('Opponent Final Wormholes When Winning', fontsize=13, fontweight='bold')
    ax4.grid(axis='y', alpha=0.3)
    plt.setp(ax4.xaxis.get_majorticklabels(), rotation=15, ha='right')

    plt.tight_layout()
    plt.savefig(output_dir / '08_opponent_wins.png', dpi=150, bbox_inches='tight')
    print(f"  ✓ Saved 08_opponent_wins.png")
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

def get_character_info(character_name="Imhotep's Heir"):
    """Fetch character data from character.js file."""
    try:
        # Call Node.js to get character data
        # Use single quotes in JS and escape any single quotes in the name
        safe_name = character_name.replace("'", "\\'")
        cmd = f"""node -e "const {{ CHARACTERS }} = require('../classes/character.js'); const char = CHARACTERS.find(c => c.name === '{safe_name}'); console.log(JSON.stringify(char, null, 2));" """
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True, cwd=Path(__file__).parent)

        if result.returncode == 0 and result.stdout.strip():
            char_data = json.loads(result.stdout)
            return char_data
        else:
            return None
    except Exception as e:
        print(f"⚠️  Could not load character info: {e}")
        return None

def format_ability_html(ability, ability_type):
    """Format an ability as HTML."""
    if not ability:
        return f"<strong>{ability_type}:</strong> None"

    desc = ability.get('description', 'No description')
    return f"<strong>{ability_type}:</strong> {desc}"

def generate_html_viewer(output_dir):
    """Generate simple HTML viewer for the charts."""
    # Get character info
    char_info = get_character_info("Imhotep's Heir")

    # Build character info HTML
    if char_info:
        char_html = f"""
    <div class="character-info">
        <h2>👤 Character: {char_info['name']}</h2>
        <p><strong>Era:</strong> {char_info['era']}</p>
        <div class="abilities">
            <div class="ability strength">
                {format_ability_html(char_info.get('strength'), '💪 Strength')}
            </div>
            <div class="ability weakness">
                {format_ability_html(char_info.get('weakness'), '⚠️ Weakness')}
            </div>
            <div class="ability special">
                {format_ability_html(char_info.get('special'), '✨ Special')}
            </div>
        </div>
    </div>
"""
    else:
        char_html = ""

    html = f"""<!DOCTYPE html>
<html>
<head>
    <title>Imhotep Variant Comparison</title>
    <style>
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 1400px;
            margin: 40px auto;
            padding: 20px;
            background: #1a1a1a;
            color: #e0e0e0;
        }}
        h1 {{
            color: #4fc3f7;
            border-bottom: 3px solid #4fc3f7;
            padding-bottom: 10px;
        }}
        .chart {{
            margin: 30px 0;
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }}
        img {{
            max-width: 100%;
            border-radius: 4px;
        }}
        .summary {{
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid #4fc3f7;
        }}
        .character-info {{
            background: #2a2a2a;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
            border-left: 4px solid #ffa726;
        }}
        .character-info h2 {{
            color: #ffa726;
            margin-top: 0;
        }}
        .abilities {{
            margin-top: 15px;
        }}
        .ability {{
            margin: 10px 0;
            padding: 10px;
            background: #1a1a1a;
            border-radius: 4px;
        }}
        .ability.strength {{
            border-left: 3px solid #4caf50;
        }}
        .ability.weakness {{
            border-left: 3px solid #f44336;
        }}
        .ability.special {{
            border-left: 3px solid #9c27b0;
        }}
    </style>
</head>
<body>
    <h1>🎮 Imhotep Variant Comparison Analysis</h1>

    {char_html}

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
        <h2>4. Resource Economy: Credits</h2>
        <img src="04_avg_credits.png" alt="Average Credits">
        <p><strong>Imhotep vs Opponents:</strong> Credit accumulation comparison shows if variant is winning through economy</p>
    </div>

    <div class="chart">
        <h2>5. Win Progression</h2>
        <img src="05_win_progression.png" alt="Win Progression">
        <p>Speed to reach fixed point milestones (3, 5, 7, 10 FPs)</p>
    </div>

    <div class="chart">
        <h2>6. Resource Economy: Wormholes</h2>
        <img src="06_avg_wormholes.png" alt="Average Wormholes">
        <p><strong>Imhotep vs Opponents:</strong> Wormhole management comparison shows mobility differences</p>
    </div>

    <div class="chart">
        <h2>7. Final FP Progress</h2>
        <img src="07_final_fp_progress.png" alt="Final FP Progress">
        <p><strong>Imhotep vs Opponents:</strong> How close did non-winners get? Closer scores = more competitive games</p>
    </div>

    <div class="chart">
        <h2>8. Opponent Win Analysis (4 charts)</h2>
        <img src="08_opponent_wins.png" alt="Opponent Wins">
        <p><strong>When opponents DO win:</strong> How many wins? What turn? What resources?</p>
        <p>Reveals if Imhotep is too strong (few opponent wins) or balanced (opponents win ~50%)</p>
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
    print("\n🎮 Imhotep Variant Comparison Analysis")
    print("=" * 50)

    # Check if any variants were discovered
    if len(VARIANTS) == 0:
        print("\n❌ Cannot generate charts - no test results found!")
        print("\n📋 To run balance tests:")
        print("   cd /home/stephen/Documents/boardgame/demo/test")
        print("   ./balance_imhotep.sh")
        print("\n⏱️  This will take ~60-90 minutes (5,544 games)")
        return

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
    avg_wormholes = calculate_avg_wormholes(variants_data)
    final_progress = calculate_final_fp_progress(variants_data)
    opponent_wins = calculate_opponent_win_stats(variants_data)

    # Generate charts
    print("\n🎨 Generating comparison charts...")
    plot_win_rates(win_rates, output_dir)
    plot_game_length(game_lengths, output_dir)
    plot_movement_distribution(movement_dist, output_dir)
    plot_avg_credits(avg_credits, output_dir)
    plot_win_progression(variants_data, output_dir)
    plot_avg_wormholes(avg_wormholes, output_dir)
    plot_final_fp_progress(final_progress, output_dir)
    plot_opponent_wins(opponent_wins, output_dir)

    # Generate HTML viewer
    print("\n🌐 Generating HTML viewer...")
    generate_html_viewer(output_dir)

    print(f"\n✅ Done! Open results/comparison/view_comparison.html to view charts")
    print(f"📁 Charts saved to: {output_dir.absolute()}")

if __name__ == '__main__':
    main()
