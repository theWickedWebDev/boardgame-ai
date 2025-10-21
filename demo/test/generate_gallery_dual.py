#!/usr/bin/env python3
"""
Generate HTML gallery for tournament chart viewing (Dual View: Games + Characters)
"""

import os
import glob
import sys
from datetime import datetime

def find_charts(analysis_dir='.'):
    """Find both game and character charts within analysis directory"""
    game_pattern = os.path.join(analysis_dir, 'charts', 'game_*_analysis.png')
    char_pattern = os.path.join(analysis_dir, 'charts_characters', '*_analysis.png')

    game_files = sorted(glob.glob(game_pattern), key=lambda x: int(x.split('game_')[1].split('_')[0]))
    char_files = sorted(glob.glob(char_pattern), key=lambda x: os.path.basename(x))

    games = []
    for chart_path in game_files:
        game_num = int(os.path.basename(chart_path).split('game_')[1].split('_')[0])
        # Use relative path from the HTML file location
        rel_path = os.path.relpath(chart_path, analysis_dir)
        games.append({
            'num': game_num,
            'filename': os.path.basename(chart_path),
            'path': rel_path
        })

    characters = []
    for chart_path in char_files:
        char_name = os.path.basename(chart_path).replace('_analysis.png', '').replace('_', ' ')
        # Use relative path from the HTML file location
        rel_path = os.path.relpath(chart_path, analysis_dir)
        characters.append({
            'name': char_name,
            'filename': os.path.basename(chart_path),
            'path': rel_path
        })

    return games, characters

def generate_gallery_html(analysis_dir='.', output_file='view_charts.html'):
    """Generate HTML gallery with game and character tabs"""

    games, characters = find_charts(analysis_dir)

    if not games and not characters:
        print("⚠ No charts found")
        print("  Run visualization first: ./setup_and_run.sh <csv_file>")
        return False

    # Generate HTML
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tournament Analysis - Anchored in Time</title>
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

        /* Tab Navigation */
        .tabs {{
            display: flex;
            justify-content: center;
            gap: 10px;
            margin-bottom: 30px;
        }}

        .tab-button {{
            background: rgba(22, 33, 62, 0.8);
            color: #aaa;
            border: 2px solid #4ecca3;
            padding: 15px 40px;
            font-size: 1.2em;
            font-family: 'Courier New', monospace;
            cursor: pointer;
            border-radius: 8px;
            transition: all 0.3s;
        }}

        .tab-button:hover {{
            background: rgba(78, 204, 163, 0.2);
            color: #4ecca3;
        }}

        .tab-button.active {{
            background: #4ecca3;
            color: #16213e;
            font-weight: bold;
            box-shadow: 0 0 20px rgba(78, 204, 163, 0.5);
        }}

        .tab-content {{
            display: none;
        }}

        .tab-content.active {{
            display: block;
        }}

        /* Controls */
        .controls {{
            background: rgba(22, 33, 62, 0.8);
            padding: 20px;
            border-radius: 12px;
            border: 2px solid #4ecca3;
            margin-bottom: 30px;
        }}

        .control-group {{
            display: flex;
            justify-content: center;
            gap: 20px;
            flex-wrap: wrap;
            align-items: center;
        }}

        label {{
            color: #4ecca3;
            font-weight: bold;
        }}

        input, select {{
            background: rgba(26, 26, 46, 0.8);
            color: #eee;
            border: 1px solid #4ecca3;
            padding: 8px 15px;
            font-family: 'Courier New', monospace;
            border-radius: 4px;
        }}

        button {{
            background: #4ecca3;
            color: #16213e;
            border: none;
            padding: 10px 20px;
            font-family: 'Courier New', monospace;
            font-weight: bold;
            cursor: pointer;
            border-radius: 4px;
            transition: all 0.3s;
        }}

        button:hover {{
            background: #3dbc92;
            box-shadow: 0 0 10px rgba(78, 204, 163, 0.5);
        }}

        /* Gallery Grid */
        .gallery {{
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
            gap: 30px;
            padding: 20px 0;
        }}

        .gallery.single-column {{
            grid-template-columns: 1fr;
            max-width: 1200px;
            margin: 0 auto;
        }}

        .chart-card {{
            background: rgba(22, 33, 62, 0.8);
            border-radius: 12px;
            overflow: hidden;
            border: 2px solid #4ecca3;
            cursor: pointer;
            transition: all 0.3s;
        }}

        .chart-card:hover {{
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(78, 204, 163, 0.3);
            border-color: #3dbc92;
        }}

        .chart-header {{
            background: #4ecca3;
            color: #16213e;
            padding: 15px;
            font-weight: bold;
            font-size: 1.2em;
            text-align: center;
        }}

        .chart-image {{
            width: 100%;
            display: block;
        }}

        /* Modal */
        .modal {{
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.95);
            z-index: 1000;
            justify-content: center;
            align-items: center;
        }}

        .modal.active {{
            display: flex;
        }}

        .modal-content {{
            max-width: 95%;
            max-height: 95%;
            position: relative;
        }}

        .modal-image {{
            max-width: 100%;
            max-height: 95vh;
            border: 3px solid #4ecca3;
            border-radius: 8px;
        }}

        .modal-close {{
            position: absolute;
            top: -40px;
            right: 0;
            background: #e74c3c;
            color: white;
            border: none;
            padding: 10px 20px;
            font-size: 1.2em;
            cursor: pointer;
            border-radius: 4px;
        }}

        .modal-nav {{
            position: absolute;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(78, 204, 163, 0.8);
            color: #16213e;
            border: none;
            padding: 20px;
            font-size: 2em;
            cursor: pointer;
            border-radius: 4px;
            font-weight: bold;
        }}

        .modal-prev {{
            left: -60px;
        }}

        .modal-next {{
            right: -60px;
        }}

        footer {{
            text-align: center;
            margin-top: 50px;
            padding: 20px;
            color: #888;
            font-size: 0.9em;
        }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>⚔️ Tournament Analysis ⚔️</h1>
            <p class="subtitle">Anchored in Time - Character Balance Testing</p>
            <div class="stats">
                <div class="stat">
                    <div class="stat-label">Games Analyzed</div>
                    <div class="stat-value">{len(games)}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Characters Analyzed</div>
                    <div class="stat-value">{len(characters)}</div>
                </div>
                <div class="stat">
                    <div class="stat-label">Generated</div>
                    <div class="stat-value">{datetime.now().strftime('%H:%M')}</div>
                </div>
            </div>
        </header>

        <!-- Tab Navigation -->
        <div class="tabs">
            <button class="tab-button active" onclick="switchTab('games')">
                📊 Game Analysis
            </button>
            <button class="tab-button" onclick="switchTab('characters')">
                👤 Character Analysis
            </button>
        </div>

        <!-- Games Tab -->
        <div id="games-tab" class="tab-content active">
            <div class="controls">
                <div class="control-group">
                    <label>View:</label>
                    <select id="view-mode-games" onchange="toggleViewMode('games')">
                        <option value="grid">Grid View</option>
                        <option value="single">Single Column</option>
                    </select>

                    <label>Filter Games:</label>
                    <input type="text" id="game-filter" placeholder="e.g., 1,2,5,10" />
                    <button onclick="filterGames()">Apply Filter</button>
                    <button onclick="clearFilter('games')">Show All</button>
                </div>
            </div>

            <div id="games-gallery" class="gallery">
"""

    # Add game charts
    for game in games:
        html += f"""
                <div class="chart-card" data-game="{game['num']}" onclick="openModal('games', {game['num']})">
                    <div class="chart-header">Game {game['num']}</div>
                    <img class="chart-image" src="{game['path']}" alt="Game {game['num']} Analysis" />
                </div>
"""

    html += """
            </div>
        </div>

        <!-- Characters Tab -->
        <div id="characters-tab" class="tab-content">
            <div class="controls">
                <div class="control-group">
                    <label>View:</label>
                    <select id="view-mode-characters" onchange="toggleViewMode('characters')">
                        <option value="grid">Grid View</option>
                        <option value="single">Single Column</option>
                    </select>

                    <label>Sort By:</label>
                    <select id="char-sort" onchange="sortCharacters()">
                        <option value="name">Name</option>
                        <option value="wins">Win Rate (coming soon)</option>
                    </select>

                    <button onclick="clearFilter('characters')">Show All</button>
                </div>
            </div>

            <div id="characters-gallery" class="gallery">
"""

    # Add character charts
    for char in characters:
        html += f"""
                <div class="chart-card" data-character="{char['name']}" onclick="openModal('characters', '{char['name']}')">
                    <div class="chart-header">{char['name']}</div>
                    <img class="chart-image" src="{char['path']}" alt="{char['name']} Analysis" />
                </div>
"""

    html += f"""
            </div>
        </div>

        <footer>
            <p>Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
            <p>Use arrow keys (← →) to navigate in full-screen view | Press ESC to close</p>
        </footer>
    </div>

    <!-- Modal for full-screen view -->
    <div id="modal" class="modal" onclick="closeModal(event)">
        <div class="modal-content">
            <button class="modal-close" onclick="closeModal(event)">✕ Close</button>
            <button class="modal-nav modal-prev" onclick="navigateModal(-1); event.stopPropagation();">‹</button>
            <img id="modal-image" class="modal-image" src="" alt="Full-size chart" />
            <button class="modal-nav modal-next" onclick="navigateModal(1); event.stopPropagation();">›</button>
        </div>
    </div>

    <script>
        let currentTab = 'games';
        let currentIndex = 0;
        let visibleItems = [];

        const gameData = {json.dumps([{'num': g['num'], 'path': g['path']} for g in games])};
        const charData = {json.dumps([{'name': c['name'], 'path': c['path']} for c in characters])};

        function switchTab(tab) {{
            currentTab = tab;

            // Update tab buttons
            document.querySelectorAll('.tab-button').forEach(btn => {{
                btn.classList.remove('active');
            }});
            event.target.classList.add('active');

            // Update tab content
            document.querySelectorAll('.tab-content').forEach(content => {{
                content.classList.remove('active');
            }});
            document.getElementById(tab + '-tab').classList.add('active');

            // Update visible items
            updateVisibleItems();
        }}

        function updateVisibleItems() {{
            if (currentTab === 'games') {{
                visibleItems = Array.from(document.querySelectorAll('#games-gallery .chart-card:not([style*="display: none"])'));
            }} else {{
                visibleItems = Array.from(document.querySelectorAll('#characters-gallery .chart-card:not([style*="display: none"])'));
            }}
        }}

        function toggleViewMode(tab) {{
            const select = document.getElementById('view-mode-' + tab);
            const gallery = document.getElementById(tab + '-gallery');

            if (select.value === 'single') {{
                gallery.classList.add('single-column');
            }} else {{
                gallery.classList.remove('single-column');
            }}
        }}

        function filterGames() {{
            const filterInput = document.getElementById('game-filter').value;
            const gameNumbers = filterInput.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));

            const cards = document.querySelectorAll('#games-gallery .chart-card');
            cards.forEach(card => {{
                const gameNum = parseInt(card.dataset.game);
                if (gameNumbers.length === 0 || gameNumbers.includes(gameNum)) {{
                    card.style.display = 'block';
                }} else {{
                    card.style.display = 'none';
                }}
            }});

            updateVisibleItems();
        }}

        function clearFilter(tab) {{
            if (tab === 'games') {{
                document.getElementById('game-filter').value = '';
                const cards = document.querySelectorAll('#games-gallery .chart-card');
                cards.forEach(card => card.style.display = 'block');
            }} else {{
                const cards = document.querySelectorAll('#characters-gallery .chart-card');
                cards.forEach(card => card.style.display = 'block');
            }}
            updateVisibleItems();
        }}

        function sortCharacters() {{
            // Placeholder for future sorting functionality
            const sortBy = document.getElementById('char-sort').value;
            console.log('Sorting by:', sortBy);
        }}

        function openModal(tab, identifier) {{
            const modal = document.getElementById('modal');
            const modalImage = document.getElementById('modal-image');

            updateVisibleItems();

            if (tab === 'games') {{
                const game = gameData.find(g => g.num === identifier);
                if (game) {{
                    modalImage.src = game.path;
                    currentIndex = visibleItems.findIndex(item => parseInt(item.dataset.game) === identifier);
                }}
            }} else {{
                const char = charData.find(c => c.name === identifier);
                if (char) {{
                    modalImage.src = char.path;
                    currentIndex = visibleItems.findIndex(item => item.dataset.character === identifier);
                }}
            }}

            modal.classList.add('active');
        }}

        function closeModal(event) {{
            if (event.target.id === 'modal' || event.target.classList.contains('modal-close')) {{
                document.getElementById('modal').classList.remove('active');
            }}
        }}

        function navigateModal(direction) {{
            if (visibleItems.length === 0) return;

            currentIndex = (currentIndex + direction + visibleItems.length) % visibleItems.length;
            const item = visibleItems[currentIndex];

            const modalImage = document.getElementById('modal-image');

            if (currentTab === 'games') {{
                const gameNum = parseInt(item.dataset.game);
                const game = gameData.find(g => g.num === gameNum);
                if (game) modalImage.src = game.path;
            }} else {{
                const charName = item.dataset.character;
                const char = charData.find(c => c.name === charName);
                if (char) modalImage.src = char.path;
            }}
        }}

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {{
            const modal = document.getElementById('modal');
            if (modal.classList.contains('active')) {{
                if (e.key === 'Escape') {{
                    modal.classList.remove('active');
                }} else if (e.key === 'ArrowLeft') {{
                    navigateModal(-1);
                }} else if (e.key === 'ArrowRight') {{
                    navigateModal(1);
                }}
            }}
        }});

        // Initialize
        updateVisibleItems();
    </script>
</body>
</html>
"""

    # Write HTML file to analysis directory
    output_path = os.path.join(analysis_dir, output_file)
    with open(output_path, 'w') as f:
        f.write(html)

    print(f"\n✓ Gallery generated: {output_path}")
    print(f"  Game charts: {len(games)}")
    print(f"  Character charts: {len(characters)}")
    return True

if __name__ == "__main__":
    import json  # Need for JavaScript data embedding

    # Parse command-line arguments
    analysis_dir = '.'
    if '--analysis-dir' in sys.argv:
        dir_idx = sys.argv.index('--analysis-dir')
        if dir_idx + 1 < len(sys.argv):
            analysis_dir = sys.argv[dir_idx + 1]

    generate_gallery_html(analysis_dir=analysis_dir)
