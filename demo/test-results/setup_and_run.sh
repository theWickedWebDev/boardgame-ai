#!/bin/bash
# Setup and run tournament visualization
# Usage: ./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv [--games 1,2,3] [--all]

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Tournament Visualization Setup ===${NC}"

# Check if venv exists
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}Creating virtual environment...${NC}"
    python3 -m venv venv
    echo -e "${GREEN}✓ Virtual environment created${NC}"
fi

# Activate venv
echo -e "${YELLOW}Activating virtual environment...${NC}"
source venv/bin/activate

# Check if matplotlib is installed
if ! python -c "import matplotlib" 2>/dev/null; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    pip install -r requirements.txt
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Dependencies already installed${NC}"
fi

# Run visualization with all arguments passed through
if [ $# -eq 0 ]; then
    echo -e "${YELLOW}Usage: ./setup_and_run.sh <csv_file> [--games 1,2,3] [--all]${NC}"
    echo -e "${YELLOW}Example: ./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv${NC}"
    deactivate
    exit 1
fi

echo -e "${GREEN}Running game visualization...${NC}"
python visualize_tournament.py "$@"
echo -e "${GREEN}✓ Game charts saved in charts/ directory${NC}"

echo -e "${GREEN}Running character visualization...${NC}"
python visualize_characters.py "$1" --all
echo -e "${GREEN}✓ Character charts saved in charts_characters/ directory${NC}"

# Generate HTML gallery (dual view)
echo -e "${YELLOW}Generating dual-view gallery...${NC}"
python generate_gallery_dual.py
echo -e "${GREEN}✓ Gallery ready at: view_charts.html${NC}"
echo -e "${GREEN}  → Game-by-game analysis + Character aggregate analysis${NC}"

deactivate

# Open in browser (optional - comment out if you don't want auto-open)
echo -e "${GREEN}Opening gallery in browser...${NC}"
xdg-open view_charts.html 2>/dev/null || open view_charts.html 2>/dev/null || echo -e "${YELLOW}  → Manually open: view_charts.html${NC}"
