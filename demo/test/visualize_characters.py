#!/usr/bin/env python3
"""
Character-Centric Tournament Analysis
Aggregates data for each character across all their games
"""

import csv
import sys
import os
from collections import defaultdict
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import numpy as np

def parse_tournament_data(csv_file):
    """Parse CSV and organize by character"""
    character_data = defaultdict(lambda: {
        'games': [],  # List of game IDs
        'wins': 0,
        'losses': 0,
        'turns_data': [],  # List of (turn_num, credits, wormholes, fps_placed, fps_inventory) per game
        'final_stats': [],  # Final turn stats for each game
        'assigned_timelines': []
    })

    current_game = {}
    game_winners = {}  # Track who won each game

    with open(csv_file, 'r') as f:
        reader = csv.DictReader(f)

        for row in reader:
            game_id = int(row['gameId'])
            character = row['character'].strip('"')
            turn = int(row['turn'])

            # Initialize game tracking
            if game_id not in current_game:
                current_game[game_id] = {}

            if character not in current_game[game_id]:
                current_game[game_id][character] = {
                    'turns': [],
                    'assigned_timeline': row['assignedTimeline']
                }
                character_data[character]['games'].append(game_id)
                character_data[character]['assigned_timelines'].append(row['assignedTimeline'])

            # Record turn data
            turn_data = {
                'turn': turn,
                'credits': int(row['credits']),
                'wormholes': int(row['wormholes']),
                'fps_placed': int(row['fixedPointsPlaced']),
                'fps_inventory': int(row['fixedPoints']),
                'fragments': int(row['fragments'])
            }
            current_game[game_id][character]['turns'].append(turn_data)

            # Check for win condition (10 FPs placed)
            if int(row['fixedPointsPlaced']) >= 10 and game_id not in game_winners:
                game_winners[game_id] = character

    # Process completed games
    for game_id, game_chars in current_game.items():
        winner = game_winners.get(game_id)

        for character, char_data in game_chars.items():
            # Add turn data
            character_data[character]['turns_data'].append(char_data['turns'])

            # Record final stats
            if char_data['turns']:
                final = char_data['turns'][-1]
                character_data[character]['final_stats'].append({
                    'turns': final['turn'],
                    'credits': final['credits'],
                    'wormholes': final['wormholes'],
                    'fps_placed': final['fps_placed']
                })

            # Record win/loss
            if winner == character:
                character_data[character]['wins'] += 1
            elif winner:  # Only count as loss if there was a winner
                character_data[character]['losses'] += 1

    return dict(character_data)

def calculate_averages(turns_data):
    """Calculate average curves across multiple games"""
    # Find max turn length
    max_turns = max(len(game) for game in turns_data) if turns_data else 0

    # Initialize aggregate arrays
    credits_sum = np.zeros(max_turns)
    wormholes_sum = np.zeros(max_turns)
    fps_placed_sum = np.zeros(max_turns)
    fps_inventory_sum = np.zeros(max_turns)
    counts = np.zeros(max_turns)

    # Aggregate data
    for game in turns_data:
        for i, turn in enumerate(game):
            if i < max_turns:
                credits_sum[i] += turn['credits']
                wormholes_sum[i] += turn['wormholes']
                fps_placed_sum[i] += turn['fps_placed']
                fps_inventory_sum[i] += turn['fps_inventory']
                counts[i] += 1

    # Calculate averages (avoid division by zero)
    credits_avg = np.divide(credits_sum, counts, where=counts>0, out=np.zeros_like(credits_sum))
    wormholes_avg = np.divide(wormholes_sum, counts, where=counts>0, out=np.zeros_like(wormholes_sum))
    fps_placed_avg = np.divide(fps_placed_sum, counts, where=counts>0, out=np.zeros_like(fps_placed_sum))
    fps_inventory_avg = np.divide(fps_inventory_sum, counts, where=counts>0, out=np.zeros_like(fps_inventory_sum))

    return {
        'turns': list(range(1, max_turns + 1)),
        'credits': credits_avg,
        'wormholes': wormholes_avg,
        'fps_placed': fps_placed_avg,
        'fps_inventory': fps_inventory_avg
    }

def visualize_character(character, data, output_dir='charts_characters'):
    """Generate analysis chart for a single character"""

    if not data['games']:
        return

    games_played = len(set(data['games']))
    wins = data['wins']
    losses = data['losses']
    win_rate = (wins / games_played * 100) if games_played > 0 else 0

    # Calculate averages
    avg_data = calculate_averages(data['turns_data'])

    # Final stats
    avg_final_turns = np.mean([s['turns'] for s in data['final_stats']]) if data['final_stats'] else 0
    avg_final_credits = np.mean([s['credits'] for s in data['final_stats']]) if data['final_stats'] else 0
    avg_final_wormholes = np.mean([s['wormholes'] for s in data['final_stats']]) if data['final_stats'] else 0
    avg_final_fps = np.mean([s['fps_placed'] for s in data['final_stats']]) if data['final_stats'] else 0

    # Create figure
    fig = plt.figure(figsize=(18, 12))
    fig.suptitle(f'Character Analysis: {character}', fontsize=16, fontweight='bold')

    # 1. Win Rate & Games Played
    ax1 = plt.subplot(2, 3, 1)
    categories = ['Wins', 'Losses', 'Total\nGames']
    values = [wins, losses, games_played]
    colors = ['#2ecc71', '#e74c3c', '#3498db']
    bars = ax1.bar(categories, values, color=colors, alpha=0.7, edgecolor='black')
    ax1.set_ylabel('Count')
    ax1.set_title(f'Win Rate: {win_rate:.1f}%', fontweight='bold')
    ax1.grid(axis='y', alpha=0.3)

    # Add value labels
    for bar in bars:
        height = bar.get_height()
        ax1.text(bar.get_x() + bar.get_width()/2., height,
                f'{int(height)}',
                ha='center', va='bottom', fontweight='bold')

    # 2. Average Credit Curve
    ax2 = plt.subplot(2, 3, 2)
    if len(avg_data['turns']) > 0:
        ax2.plot(avg_data['turns'], avg_data['credits'],
                linewidth=2, color='#f39c12', marker='o', markersize=3)
        ax2.fill_between(avg_data['turns'], avg_data['credits'], alpha=0.3, color='#f39c12')
    ax2.set_xlabel('Turn')
    ax2.set_ylabel('Time Credits')
    ax2.set_title('Average Credit Accumulation', fontweight='bold')
    ax2.grid(True, alpha=0.3)

    # 3. Average Wormhole Usage
    ax3 = plt.subplot(2, 3, 3)
    if len(avg_data['turns']) > 0:
        ax3.plot(avg_data['turns'], avg_data['wormholes'],
                linewidth=2, color='#9b59b6', marker='s', markersize=3)
        ax3.fill_between(avg_data['turns'], avg_data['wormholes'], alpha=0.3, color='#9b59b6')
    ax3.set_xlabel('Turn')
    ax3.set_ylabel('Wormholes')
    ax3.set_title('Average Wormhole Resources', fontweight='bold')
    ax3.grid(True, alpha=0.3)
    ax3.axhline(y=4, color='gray', linestyle='--', alpha=0.5, label='Starting Amount')
    ax3.legend()

    # 4. Average FP Progression
    ax4 = plt.subplot(2, 3, 4)
    if len(avg_data['turns']) > 0:
        ax4.plot(avg_data['turns'], avg_data['fps_placed'],
                linewidth=2, color='#e74c3c', marker='^', markersize=3, label='Placed')
        ax4.plot(avg_data['turns'], avg_data['fps_inventory'],
                linewidth=2, color='#3498db', marker='v', markersize=3, label='Inventory')
        ax4.fill_between(avg_data['turns'], avg_data['fps_placed'], alpha=0.2, color='#e74c3c')
    ax4.set_xlabel('Turn')
    ax4.set_ylabel('Fixed Points')
    ax4.set_title('Average FP Progression', fontweight='bold')
    ax4.axhline(y=10, color='green', linestyle='--', alpha=0.5, label='Win Condition')
    ax4.grid(True, alpha=0.3)
    ax4.legend()

    # 5. Resource Efficiency
    ax5 = plt.subplot(2, 3, 5)
    if avg_final_turns > 0:
        efficiency_metrics = {
            'Credits/Turn': avg_final_credits / avg_final_turns,
            'FPs/Turn': avg_final_fps / avg_final_turns * 10,  # Scale for visibility
        }
        bars = ax5.bar(efficiency_metrics.keys(), efficiency_metrics.values(),
                      color=['#f39c12', '#e74c3c'], alpha=0.7, edgecolor='black')
        ax5.set_ylabel('Rate (FPs scaled ×10)')
        ax5.set_title('Resource Efficiency', fontweight='bold')
        ax5.grid(axis='y', alpha=0.3)

        # Add value labels
        for bar, (label, value) in zip(bars, efficiency_metrics.items()):
            height = bar.get_height()
            if 'FPs' in label:
                display_val = value / 10  # Show unscaled value
                ax5.text(bar.get_x() + bar.get_width()/2., height,
                        f'{display_val:.2f}',
                        ha='center', va='bottom', fontweight='bold')
            else:
                ax5.text(bar.get_x() + bar.get_width()/2., height,
                        f'{value:.1f}',
                        ha='center', va='bottom', fontweight='bold')

    # 6. Summary Statistics (text box)
    ax6 = plt.subplot(2, 3, 6)
    ax6.axis('off')

    summary_text = f"""
CHARACTER SUMMARY

Games Played: {games_played}
Wins: {wins}
Losses: {losses}
Win Rate: {win_rate:.1f}%

AVERAGES:
Game Length: {avg_final_turns:.1f} turns
Final Credits: {avg_final_credits:.1f}
Final Wormholes: {avg_final_wormholes:.1f}
Final FPs Placed: {avg_final_fps:.1f}

Credits/Turn: {avg_final_credits/avg_final_turns if avg_final_turns > 0 else 0:.2f}
FPs/Turn: {avg_final_fps/avg_final_turns if avg_final_turns > 0 else 0:.3f}

Most Common Timeline: {max(set(data['assigned_timelines']), key=data['assigned_timelines'].count) if data['assigned_timelines'] else 'N/A'}
"""

    ax6.text(0.1, 0.5, summary_text, fontsize=11, verticalalignment='center',
            family='monospace', bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.5))

    plt.tight_layout()

    # Save
    os.makedirs(output_dir, exist_ok=True)
    safe_name = character.replace(' ', '_').replace('"', '').replace("'", '')
    output_path = os.path.join(output_dir, f'{safe_name}_analysis.png')
    plt.savefig(output_path, dpi=100, bbox_inches='tight')
    plt.close()

    print(f"  ✓ Generated: {safe_name}_analysis.png")

def main():
    if len(sys.argv) < 2:
        print("Usage: python visualize_characters.py <tournament_games.csv> [--all | --characters char1,char2,...] [--output-dir <dir>]")
        sys.exit(1)

    csv_file = sys.argv[1]

    if not os.path.exists(csv_file):
        print(f"Error: File not found: {csv_file}")
        sys.exit(1)

    # Parse output directory
    output_dir = 'charts_characters'
    if '--output-dir' in sys.argv:
        output_idx = sys.argv.index('--output-dir')
        if output_idx + 1 < len(sys.argv):
            output_dir = sys.argv[output_idx + 1]

    print(f"\n📊 Character Analysis - {csv_file}")
    print("=" * 60)

    # Parse data
    print("\n  Parsing tournament data...")
    character_data = parse_tournament_data(csv_file)

    # Filter characters if specified
    if '--all' in sys.argv:
        selected_characters = sorted(character_data.keys())
    elif '--characters' in sys.argv:
        char_idx = sys.argv.index('--characters')
        if char_idx + 1 < len(sys.argv):
            selected_characters = [c.strip() for c in sys.argv[char_idx + 1].split(',')]
            # Validate
            selected_characters = [c for c in selected_characters if c in character_data]
        else:
            selected_characters = sorted(character_data.keys())[:5]
    else:
        # Default: first 5 characters
        selected_characters = sorted(character_data.keys())[:5]

    print(f"  Found {len(character_data)} unique characters")
    print(f"  Generating charts for {len(selected_characters)} characters...\n")

    # Generate charts
    for character in selected_characters:
        visualize_character(character, character_data[character], output_dir=output_dir)

    print(f"\n✓ Character analysis complete!")
    print(f"  Charts saved to: {output_dir}/")
    print(f"  Total charts: {len(selected_characters)}")

if __name__ == "__main__":
    main()
