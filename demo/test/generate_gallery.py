#!/usr/bin/env python3
"""
Generate HTML gallery for tournament chart viewing
"""

import os
import glob
from datetime import datetime

def generate_gallery_html(charts_dir='charts', output_file='view_charts.html'):
    """Generate an HTML gallery page for all charts"""

    # Find all PNG files in charts directory
    chart_pattern = os.path.join(charts_dir, 'game_*_analysis.png')
    chart_files = sorted(glob.glob(chart_pattern), key=lambda x: int(x.split('game_')[1].split('_')[0]))

    if not chart_files:
        print(f"⚠ No charts found in {charts_dir}/ directory")
        print(f"  Run visualization first: ./setup_and_run.sh <csv_file>")
        return False

    # Extract game numbers for better organization
    games = []
    for chart_path in chart_files:
        game_num = int(os.path.basename(chart_path).split('game_')[1].split('_')[0])
        games.append({
            'num': game_num,
            'filename': os.path.basename(chart_path),
            'path': chart_path
        })

    # Generate HTML
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tournament Charts Gallery - Anchored in Time</title>
    <style>
        * {{
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }}

        body {{
            font-family: 'Courier New', monospace;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            padding: 20px;
            min-height: 100vh;
        }}

        .container {{
            max-width: 1600px;
            margin: 0 auto;
        }}

        header {{
            text-align: center;
            margin-bottom: 30px;
            padding: 30px 20px;
            background: rgba(22, 33, 62, 0.8);
            border-radius: 12px;
            border: 2px solid #4ecca3;
        }}

        h1 {{
            color: #4ecca3;
            font-size: 2.5em;
            margin-bottom: 10px;
            text-shadow: 0 0 10px rgba(78, 204, 163, 0.3);
        }}

        .subtitle {{
            color: #aaa;
            font-size: 1.1em;
        }}

        .stats {{
            display: flex;
            justify-content: center;
            gap: 30px;
            margin-top: 20px;
            flex-wrap: wrap;
        }}

        .stat {{
            background: rgba(78, 204, 163, 0.1);
            padding: 10px 20px;
            border-radius: 8px;
            border: 1px solid #4ecca3;
        }}

        .stat-label {{
            color: #888;
            font-size: 0.9em;
        }}

        .stat-value {{
            color: #4ecca3;
            font-size: 1.5em;
            font-weight: bold;
        }}

        .controls {{
            display: flex;
            justify-content: center;
            gap: 15px;
            margin-bottom: 30px;
            flex-wrap: wrap;
        }}

        .btn {{
            background: #4ecca3;
            color: #16213e;
            border: none;
            padding: 12px 24px;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
            font-size: 14px;
            transition: all 0.3s ease;
        }}

        .btn:hover {{
            background: #45b393;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(78, 204, 163, 0.3);
        }}

        .btn.active {{
            background: #e74c3c;
            color: white;
        }}

        .view-mode {{
            display: flex;
            gap: 10px;
            background: rgba(22, 33, 62, 0.6);
            padding: 8px;
            border-radius: 8px;
        }}

        .gallery {{
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 25px;
            margin-bottom: 30px;
        }}

        .gallery.single-column {{
            grid-template-columns: 1fr;
            max-width: 1200px;
            margin: 0 auto 30px auto;
        }}

        .chart-card {{
            background: rgba(22, 33, 62, 0.8);
            border-radius: 12px;
            padding: 20px;
            border: 2px solid #4ecca3;
            transition: all 0.3s ease;
            cursor: pointer;
        }}

        .chart-card:hover {{
            transform: translateY(-5px);
            box-shadow: 0 8px 24px rgba(78, 204, 163, 0.2);
            border-color: #45b393;
        }}

        .chart-header {{
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 1px solid #4ecca3;
        }}

        .game-title {{
            color: #4ecca3;
            font-size: 1.3em;
            font-weight: bold;
        }}

        .game-num {{
            background: #4ecca3;
            color: #16213e;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: bold;
        }}

        .chart-image {{
            width: 100%;
            border-radius: 8px;
            border: 1px solid #0f3460;
        }}

        .modal {{
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.95);
            overflow: auto;
        }}

        .modal.active {{
            display: flex;
            align-items: center;
            justify-content: center;
        }}

        .modal-content {{
            position: relative;
            max-width: 95%;
            max-height: 95vh;
            margin: auto;
            display: block;
            border-radius: 8px;
        }}

        .close {{
            position: fixed;
            top: 20px;
            right: 40px;
            color: #4ecca3;
            font-size: 50px;
            font-weight: bold;
            cursor: pointer;
            z-index: 1001;
            transition: all 0.3s ease;
        }}

        .close:hover {{
            color: #e74c3c;
            transform: scale(1.2);
        }}

        .modal-nav {{
            position: fixed;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(78, 204, 163, 0.2);
            color: #4ecca3;
            font-size: 40px;
            padding: 20px;
            cursor: pointer;
            border-radius: 8px;
            z-index: 1001;
            transition: all 0.3s ease;
        }}

        .modal-nav:hover {{
            background: rgba(78, 204, 163, 0.4);
        }}

        .modal-nav.prev {{
            left: 20px;
        }}

        .modal-nav.next {{
            right: 20px;
        }}

        .filter-input {{
            background: #0f3460;
            color: #eee;
            border: 2px solid #4ecca3;
            padding: 10px 15px;
            border-radius: 6px;
            font-family: 'Courier New', monospace;
            font-size: 14px;
            width: 200px;
        }}

        .filter-input:focus {{
            outline: none;
            border-color: #45b393;
            box-shadow: 0 0 10px rgba(78, 204, 163, 0.3);
        }}

        @media (max-width: 768px) {{
            .gallery {{
                grid-template-columns: 1fr;
            }}

            h1 {{
                font-size: 1.8em;
            }}

            .stats {{
                gap: 15px;
            }}
        }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🎮 Tournament Charts Gallery</h1>
            <div class="subtitle">Anchored in Time - Game Analysis</div>
            <div class="stats">
                <div class="stat">
                    <div class="stat-label">Total Games</div>
                    <div class="stat-value">{len(games)}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Generated</div>
                    <div class="stat-value">{datetime.now().strftime('%b %d, %Y')}</div>
                </div>
            </div>
        </header>

        <div class="controls">
            <div class="view-mode">
                <button class="btn active" onclick="setViewMode('grid')">Grid View</button>
                <button class="btn" onclick="setViewMode('single')">Single Column</button>
            </div>
            <input type="text" class="filter-input" id="gameFilter" placeholder="Filter games (e.g., 2,5,12)" onkeyup="filterGames()">
            <button class="btn" onclick="showAll()">Show All</button>
        </div>

        <div class="gallery" id="gallery">
"""

    # Add chart cards
    for game in games:
        html += f"""
            <div class="chart-card" data-game="{game['num']}" onclick="openModal({game['num']})">
                <div class="chart-header">
                    <div class="game-title">Game {game['num']} Analysis</div>
                    <div class="game-num">#{game['num']}</div>
                </div>
                <img src="{game['path']}" alt="Game {game['num']} Chart" class="chart-image">
            </div>
"""

    html += """
        </div>
    </div>

    <!-- Modal for full-size view -->
    <div id="imageModal" class="modal" onclick="closeModal(event)">
        <span class="close" onclick="closeModal()">&times;</span>
        <span class="modal-nav prev" onclick="navigateModal(-1); event.stopPropagation()">&#8249;</span>
        <span class="modal-nav next" onclick="navigateModal(1); event.stopPropagation()">&#8250;</span>
        <img class="modal-content" id="modalImage">
    </div>

    <script>
        const games = """ + str([g['num'] for g in games]) + """;
        let currentModalIndex = 0;

        function setViewMode(mode) {
            const gallery = document.getElementById('gallery');
            const buttons = document.querySelectorAll('.view-mode .btn');

            buttons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');

            if (mode === 'single') {
                gallery.classList.add('single-column');
            } else {
                gallery.classList.remove('single-column');
            }
        }

        function openModal(gameNum) {
            const modal = document.getElementById('imageModal');
            const modalImg = document.getElementById('modalImage');

            currentModalIndex = games.indexOf(gameNum);
            modalImg.src = `charts/game_${gameNum}_analysis.png`;
            modal.classList.add('active');

            document.body.style.overflow = 'hidden';
        }

        function closeModal(event) {
            if (!event || event.target.id === 'imageModal' || event.target.className === 'close') {
                const modal = document.getElementById('imageModal');
                modal.classList.remove('active');
                document.body.style.overflow = 'auto';
            }
        }

        function navigateModal(direction) {
            currentModalIndex = (currentModalIndex + direction + games.length) % games.length;
            const gameNum = games[currentModalIndex];
            document.getElementById('modalImage').src = `charts/game_${gameNum}_analysis.png`;
        }

        function filterGames() {
            const input = document.getElementById('gameFilter').value;
            const cards = document.querySelectorAll('.chart-card');

            if (!input.trim()) {
                cards.forEach(card => card.style.display = 'block');
                return;
            }

            const filterNums = input.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));

            cards.forEach(card => {
                const gameNum = parseInt(card.dataset.game);
                if (filterNums.includes(gameNum)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        function showAll() {
            document.getElementById('gameFilter').value = '';
            document.querySelectorAll('.chart-card').forEach(card => card.style.display = 'block');
        }

        // Keyboard navigation
        document.addEventListener('keydown', function(event) {
            const modal = document.getElementById('imageModal');
            if (modal.classList.contains('active')) {
                if (event.key === 'Escape') {
                    closeModal();
                } else if (event.key === 'ArrowLeft') {
                    navigateModal(-1);
                } else if (event.key === 'ArrowRight') {
                    navigateModal(1);
                }
            }
        });
    </script>
</body>
</html>
"""

    # Write HTML file
    with open(output_file, 'w') as f:
        f.write(html)

    print(f"✓ Gallery generated: {output_file}")
    print(f"  {len(games)} chart(s) included")
    print(f"\n📂 Open in browser:")
    print(f"   file://{os.path.abspath(output_file)}")

    return True

if __name__ == '__main__':
    import sys

    charts_dir = 'charts'
    output_file = 'view_charts.html'

    if len(sys.argv) > 1:
        charts_dir = sys.argv[1]
    if len(sys.argv) > 2:
        output_file = sys.argv[2]

    generate_gallery_html(charts_dir, output_file)
