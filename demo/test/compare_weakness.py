#!/usr/bin/env python3
"""
Comparative Visualization for Weakness Variant Analysis

Generates comparison charts across different weakness variants to identify
how weakness modifications affect game balance.

Usage:
    python3 compare_weakness.py

Auto-discovers weakness test results in results/runs/imhotep_weak_* directories.
"""

import pandas as pd
import matplotlib.pyplot as plt
import numpy as np
from pathlib import Path
import sys

# Import all the analysis functions from compare_variants.py
import sys
sys.path.insert(0, str(Path(__file__).parent))

# Import functions and auto-discovery
from compare_variants import (
    discover_variants,
    load_variant_data,
    calculate_win_rates,
    calculate_avg_game_length,
    calculate_movement_distribution,
    calculate_avg_credits,
    calculate_avg_wormholes,
    calculate_final_fp_progress,
    calculate_opponent_win_stats,
    plot_win_rates,
    plot_game_length,
    plot_movement_distribution,
    plot_avg_credits,
    plot_win_progression,
    plot_avg_wormholes,
    plot_final_fp_progress,
    plot_opponent_wins,
    get_character_info,
    format_ability_html,
)

# Auto-discover ALL variants, then filter to weakness + baseline only
print("\n" + "="*60)
print("WEAKNESS VARIANT ANALYSIS")
print("="*60)
ALL_VARIANTS = discover_variants()
VARIANTS = {k: v for k, v in ALL_VARIANTS.items()
            if v.get('type') in ['weak', 'baseline']}

print(f"\n✅ Filtered to {len(VARIANTS)} weakness variants (+ baseline)")
for key in sorted(VARIANTS.keys(), key=lambda k: VARIANTS[k]['order']):
    print(f"   {key}")

def generate_weakness_html_viewer(output_dir):
    """Generate simple HTML viewer for the weakness charts."""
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
    <title>Imhotep Weakness Variant Comparison</title>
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
            color: #f57c00;
            border-bottom: 3px solid #f57c00;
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
            border-left: 4px solid #f57c00;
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
    <h1>🎮 Imhotep Weakness Variant Comparison</h1>

    {char_html}

    <div class="summary">
        <h2>📊 Overview</h2>
        <p>Comparative analysis of Imhotep weakness variants testing different power levels.</p>
        <p><strong>Variants tested:</strong> weak=-3, -2, -1, baseline, +1, +2, +3</p>
        <p><strong>Weakness mechanic:</strong> Earn 1 FP every N loops (baseline = 2 loops)</p>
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
        <p>Shows if weaker weakness = longer games (harder to earn FPs)</p>
    </div>

    <div class="chart">
        <h2>3. Movement Type Distribution</h2>
        <img src="03_movement_distribution.png" alt="Movement Distribution">
        <p>Reveals strategic differences in how variants play</p>
    </div>

    <div class="chart">
        <h2>4. Resource Economy: Credits</h2>
        <img src="04_avg_credits.png" alt="Average Credits">
        <p><strong>Imhotep vs Opponents:</strong> Credit accumulation comparison</p>
    </div>

    <div class="chart">
        <h2>5. Win Progression</h2>
        <img src="05_win_progression.png" alt="Win Progression">
        <p>Speed to reach fixed point milestones (3, 5, 7, 10 FPs)</p>
    </div>

    <div class="chart">
        <h2>6. Resource Economy: Wormholes</h2>
        <img src="06_avg_wormholes.png" alt="Average Wormholes">
        <p><strong>Imhotep vs Opponents:</strong> Wormhole management comparison</p>
    </div>

    <div class="chart">
        <h2>7. Final FP Progress</h2>
        <img src="07_final_fp_progress.png" alt="Final FP Progress">
        <p><strong>Imhotep vs Opponents:</strong> How competitive were the games?</p>
    </div>

    <div class="chart">
        <h2>8. Opponent Win Analysis (4 charts)</h2>
        <img src="08_opponent_wins.png" alt="Opponent Wins">
        <p><strong>When opponents win:</strong> What turn? What resources?</p>
    </div>

    <footer style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #444; color: #888;">
        Generated by compare_weakness.py
    </footer>
</body>
</html>"""

    with open(output_dir / 'view_weakness.html', 'w') as f:
        f.write(html)

    print(f"  ✓ Saved view_weakness.html")

def main():
    print("\n🎮 Imhotep Weakness Variant Comparison Analysis")
    print("=" * 50)

    # Check if any weakness variants were discovered
    if len(VARIANTS) == 0:
        print("\n❌ Cannot generate charts - no weakness test results found!")
        print("\n📋 To run balance tests:")
        print("   cd /home/stephen/Documents/boardgame/demo/test")
        print("   ./balance_imhotep.sh")
        print("\n⏱️  This will take ~60-90 minutes (5,544 games)")
        return

    # Create output directory
    output_dir = Path('results/weakness_comparison')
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

    # Generate charts (update VARIANTS temporarily for chart generation)
    print("\n🎨 Generating comparison charts...")
    import compare_variants
    old_variants = compare_variants.VARIANTS
    compare_variants.VARIANTS = VARIANTS
    
    plot_win_rates(win_rates, output_dir)
    plot_game_length(game_lengths, output_dir)
    plot_movement_distribution(movement_dist, output_dir)
    plot_avg_credits(avg_credits, output_dir)
    plot_win_progression(variants_data, output_dir)
    plot_avg_wormholes(avg_wormholes, output_dir)
    plot_final_fp_progress(final_progress, output_dir)
    plot_opponent_wins(opponent_wins, output_dir)
    
    compare_variants.VARIANTS = old_variants

    # Generate HTML viewer
    print("\n🌐 Generating HTML viewer...")
    generate_weakness_html_viewer(output_dir)

    print(f"\n✅ Done! Open results/weakness_comparison/view_weakness.html to view charts")
    print(f"📁 Charts saved to: {output_dir.absolute()}")

if __name__ == '__main__':
    main()
