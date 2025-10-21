#!/usr/bin/env python3
"""
Tournament Data Visualizer for Anchored in Time
Generates visual charts showing resource progression and game metrics

Usage:
    python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv
    python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv --games 1,2,5
    python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv --all
"""

import csv
import sys
import os
from collections import defaultdict
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec

def read_tournament_data(csv_file):
    """Read CSV and organize by game"""
    games = defaultdict(lambda: defaultdict(list))

    with open(csv_file, 'r') as f:
        reader = csv.DictReader(f)
        for row in reader:
            game_id = int(row['gameId'])
            player_id = int(row['playerId'])

            games[game_id][player_id].append({
                'turn': int(row['turn']),
                'credits': int(row['credits']),
                'wormholes': int(row['wormholes']),
                'fixedPoints': int(row['fixedPoints']),
                'fixedPointsPlaced': int(row['fixedPointsPlaced']),
                'fragments': int(row['fragments']),
                'diceRoll': row['diceRoll'],
                'cardDrawn': row['cardDrawn'].strip('"'),
                'timeline': row['timeline'],
                'position': row['position'],
                'playerName': row['playerName'],
                'character': row['character'].strip('"'),
                'assignedTimeline': row['assignedTimeline']
            })

    return games

def visualize_game(game_id, player_data, output_dir='charts'):
    """Generate comprehensive visualization for a single game"""

    # Create output directory if needed
    os.makedirs(output_dir, exist_ok=True)

    # Setup figure with subplots
    fig = plt.figure(figsize=(16, 12))
    fig.suptitle(f'Game {game_id} - Resource & Position Analysis', fontsize=16, fontweight='bold')

    gs = gridspec.GridSpec(4, 2, figure=fig, hspace=0.3, wspace=0.3)

    # Get player data
    players = sorted(player_data.keys())
    colors = ['#e63946', '#457b9d']  # Red for P1, Blue for P2

    # Extract data for each player
    player_info = {}
    for i, pid in enumerate(players):
        data = player_data[pid]
        player_info[pid] = {
            'name': data[0]['playerName'],
            'character': data[0]['character'],
            'assigned': data[0]['assignedTimeline'],
            'turns': [d['turn'] for d in data],
            'credits': [d['credits'] for d in data],
            'wormholes': [d['wormholes'] for d in data],
            'fixedPoints': [d['fixedPoints'] for d in data],
            'fixedPointsPlaced': [d['fixedPointsPlaced'] for d in data],
            'fragments': [d['fragments'] for d in data],
            'color': colors[i]
        }

    # 1. Credits over time
    ax1 = fig.add_subplot(gs[0, 0])
    for pid, info in player_info.items():
        ax1.plot(info['turns'], info['credits'],
                label=f"{info['name']} ({info['character']})",
                color=info['color'], linewidth=2, marker='o', markersize=3)
    ax1.set_xlabel('Turn')
    ax1.set_ylabel('Time Credits')
    ax1.set_title('Credit Accumulation')
    ax1.legend()
    ax1.grid(True, alpha=0.3)

    # 2. Wormholes over time
    ax2 = fig.add_subplot(gs[0, 1])
    for pid, info in player_info.items():
        ax2.plot(info['turns'], info['wormholes'],
                label=f"{info['name']}",
                color=info['color'], linewidth=2, marker='s', markersize=3)
    ax2.set_xlabel('Turn')
    ax2.set_ylabel('Wormholes Available')
    ax2.set_title('Wormhole Resources')
    ax2.legend()
    ax2.grid(True, alpha=0.3)

    # 3. Fixed Points (Inventory vs Placed)
    ax3 = fig.add_subplot(gs[1, 0])
    for pid, info in player_info.items():
        ax3.plot(info['turns'], info['fixedPoints'],
                label=f"{info['name']} (Inventory)",
                color=info['color'], linewidth=2, linestyle='--', marker='o', markersize=3)
        ax3.plot(info['turns'], info['fixedPointsPlaced'],
                label=f"{info['name']} (Placed on {info['assigned']})",
                color=info['color'], linewidth=3, marker='*', markersize=5)
    ax3.axhline(y=10, color='green', linestyle=':', linewidth=2, label='Win Condition (10 FPs)')
    ax3.set_xlabel('Turn')
    ax3.set_ylabel('Fixed Points')
    ax3.set_title('Fixed Points: Inventory vs Placed (Win Progress)')
    ax3.legend(fontsize=8)
    ax3.grid(True, alpha=0.3)

    # 4. Time Fragments
    ax4 = fig.add_subplot(gs[1, 1])
    for pid, info in player_info.items():
        ax4.plot(info['turns'], info['fragments'],
                label=f"{info['name']}",
                color=info['color'], linewidth=2, marker='d', markersize=3)
    ax4.set_xlabel('Turn')
    ax4.set_ylabel('Fragments Carried')
    ax4.set_title('Time Fragment Collection')
    ax4.legend()
    ax4.grid(True, alpha=0.3)

    # 5. Resource Efficiency (Credits per Turn)
    ax5 = fig.add_subplot(gs[2, 0])
    for pid, info in player_info.items():
        # Calculate credits per turn (moving average)
        turns = info['turns']
        credits = info['credits']
        credits_per_turn = [credits[i] / turns[i] if turns[i] > 0 else 0 for i in range(len(turns))]
        ax5.plot(turns, credits_per_turn,
                label=f"{info['name']}",
                color=info['color'], linewidth=2)
    ax5.set_xlabel('Turn')
    ax5.set_ylabel('Average Credits/Turn')
    ax5.set_title('Credit Efficiency (Running Average)')
    ax5.legend()
    ax5.grid(True, alpha=0.3)

    # 6. Win Progress Comparison
    ax6 = fig.add_subplot(gs[2, 1])
    for pid, info in player_info.items():
        progress_pct = [(fp / 10.0) * 100 for fp in info['fixedPointsPlaced']]
        ax6.plot(info['turns'], progress_pct,
                label=f"{info['name']} → {info['assigned']}",
                color=info['color'], linewidth=3, marker='o', markersize=4)
    ax6.axhline(y=100, color='green', linestyle=':', linewidth=2, label='Victory (100%)')
    ax6.set_xlabel('Turn')
    ax6.set_ylabel('Win Progress (%)')
    ax6.set_title('Timeline Claim Progress')
    ax6.set_ylim(0, 105)
    ax6.legend()
    ax6.grid(True, alpha=0.3)

    # 7. Game Summary Stats (Text)
    ax7 = fig.add_subplot(gs[3, :])
    ax7.axis('off')

    # Calculate final stats
    summary_text = f"GAME {game_id} SUMMARY\n\n"
    for pid, info in player_info.items():
        final_turn = info['turns'][-1]
        final_credits = info['credits'][-1]
        final_wormholes = info['wormholes'][-1]
        final_fps_placed = info['fixedPointsPlaced'][-1]
        final_fragments = info['fragments'][-1]

        avg_credits_per_turn = final_credits / final_turn if final_turn > 0 else 0

        winner = "🏆 WINNER" if final_fps_placed == 10 else ""

        summary_text += f"{info['name']} ({info['character']}) - Timeline {info['assigned']} {winner}\n"
        summary_text += f"  • Total Turns: {final_turn}\n"
        summary_text += f"  • Final Credits: {final_credits} (avg: {avg_credits_per_turn:.1f}/turn)\n"
        summary_text += f"  • Wormholes Remaining: {final_wormholes}\n"
        summary_text += f"  • FPs Placed: {final_fps_placed}/10 ({(final_fps_placed/10*100):.0f}%)\n"
        summary_text += f"  • Fragments Held: {final_fragments}\n\n"

    ax7.text(0.1, 0.5, summary_text, fontsize=11, family='monospace',
             verticalalignment='center', bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.3))

    # Save figure
    output_file = os.path.join(output_dir, f'game_{game_id}_analysis.png')
    plt.savefig(output_file, dpi=150, bbox_inches='tight')
    print(f"✓ Saved: {output_file}")
    plt.close()

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 visualize_tournament.py <csv_file> [--games 1,2,3] [--all] [--output-dir <dir>]")
        print("Example: python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv")
        print("Example: python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv --games 1,2,5")
        print("Example: python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv --all")
        print("Example: python3 visualize_tournament.py tournament_games_2025-10-19T13-55-28.csv --all --output-dir my_analysis/charts")
        sys.exit(1)

    csv_file = sys.argv[1]

    if not os.path.exists(csv_file):
        print(f"Error: File '{csv_file}' not found")
        sys.exit(1)

    # Parse options
    specific_games = None
    if '--games' in sys.argv:
        games_idx = sys.argv.index('--games')
        if games_idx + 1 < len(sys.argv):
            specific_games = [int(g) for g in sys.argv[games_idx + 1].split(',')]

    generate_all = '--all' in sys.argv

    # Parse output directory
    output_dir = 'charts'
    if '--output-dir' in sys.argv:
        output_idx = sys.argv.index('--output-dir')
        if output_idx + 1 < len(sys.argv):
            output_dir = sys.argv[output_idx + 1]

    print(f"Reading tournament data from: {csv_file}")
    games = read_tournament_data(csv_file)

    print(f"Found {len(games)} games in dataset")

    # Determine which games to visualize
    if specific_games:
        games_to_process = specific_games
        print(f"Generating charts for games: {games_to_process}")
    elif generate_all:
        games_to_process = sorted(games.keys())
        print(f"Generating charts for ALL {len(games_to_process)} games")
    else:
        # Default: First 5 games
        games_to_process = sorted(games.keys())[:5]
        print(f"Generating charts for first 5 games (use --all for all games)")

    # Generate visualizations
    for game_id in games_to_process:
        if game_id not in games:
            print(f"⚠ Game {game_id} not found in dataset")
            continue

        print(f"Processing Game {game_id}...")
        visualize_game(game_id, games[game_id], output_dir=output_dir)

    print(f"\n✅ Complete! Charts saved in '{output_dir}' directory")
    print(f"   Generated {len(games_to_process)} chart(s)")

if __name__ == '__main__':
    main()
