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

# Use venv's Python explicitly
PYTHON="./venv/bin/python3"

# Check if matplotlib is installed
if ! $PYTHON -c "import matplotlib" 2>/dev/null; then
    echo -e "${YELLOW}Installing dependencies...${NC}"
    $PYTHON -m pip install -r requirements.txt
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

CSV_FILE="$1"

# Get the directory and filename components
CSV_DIR=$(dirname "$CSV_FILE")
CSV_FILENAME=$(basename "$CSV_FILE")

# Extract base name from CSV file (remove _games.csv suffix)
# Example: "results/imhotep_1fp_test_games.csv" -> "imhotep_1fp_test"
BASENAME=$(basename "$CSV_FILENAME" .csv | sed 's/_games$//' | sed 's/_bracket$//')

# Check if files are already in their own subdirectory
# (new structure: results/imhotep_test/imhotep_test_games.csv)
if [[ "$(basename "$CSV_DIR")" == "$BASENAME" ]]; then
    # Already in correct subdirectory - use it as-is
    ANALYSIS_DIR="${CSV_DIR}"
    echo -e "${GREEN}✓ Using existing directory: ${ANALYSIS_DIR}/${NC}"
else
    # Old structure - create subdirectory and move files
    if [ "$CSV_DIR" = "." ]; then
        ANALYSIS_DIR="${BASENAME}"
    else
        ANALYSIS_DIR="${CSV_DIR}/${BASENAME}"
    fi

    echo -e "${YELLOW}Creating analysis directory: ${ANALYSIS_DIR}/${NC}"
    mkdir -p "${ANALYSIS_DIR}"

    # Move the original CSV file into the directory
    if [ -f "$CSV_FILE" ]; then
        mv "$CSV_FILE" "${ANALYSIS_DIR}/"
        echo -e "${GREEN}✓ Moved $(basename "$CSV_FILE") to ${ANALYSIS_DIR}/${NC}"
    fi

    # Move related files (summary and bracket) if they exist
    if [ -f "${CSV_DIR}/${BASENAME}_summary.txt" ]; then
        mv "${CSV_DIR}/${BASENAME}_summary.txt" "${ANALYSIS_DIR}/"
        echo -e "${GREEN}✓ Moved ${BASENAME}_summary.txt to ${ANALYSIS_DIR}/${NC}"
    fi

    if [ -f "${CSV_DIR}/${BASENAME}_bracket.csv" ]; then
        mv "${CSV_DIR}/${BASENAME}_bracket.csv" "${ANALYSIS_DIR}/"
        echo -e "${GREEN}✓ Moved ${BASENAME}_bracket.csv to ${ANALYSIS_DIR}/${NC}"
    fi

    # Update CSV_FILE path to point to new location
    CSV_FILE="${ANALYSIS_DIR}/$(basename "$1")"
fi

# Run visualizations with output to analysis directory
echo -e "${GREEN}Running game visualization...${NC}"
$PYTHON visualize_tournament.py "$CSV_FILE" "${@:2}" --output-dir "${ANALYSIS_DIR}/charts"
echo -e "${GREEN}✓ Game charts saved in ${ANALYSIS_DIR}/charts/${NC}"

echo -e "${GREEN}Running character visualization...${NC}"
$PYTHON visualize_characters.py "$CSV_FILE" --all --output-dir "${ANALYSIS_DIR}/charts_characters"
echo -e "${GREEN}✓ Character charts saved in ${ANALYSIS_DIR}/charts_characters/${NC}"

# Generate HTML gallery (dual view) in the analysis directory
echo -e "${YELLOW}Generating dual-view gallery...${NC}"
$PYTHON generate_gallery_dual.py --analysis-dir "${ANALYSIS_DIR}"
echo -e "${GREEN}✓ Gallery ready at: ${ANALYSIS_DIR}/view_charts.html${NC}"
echo -e "${GREEN}  → Game-by-game analysis + Character aggregate analysis${NC}"

# Open in browser (optional - comment out if you don't want auto-open)
echo -e "${GREEN}Opening gallery in browser...${NC}"
xdg-open "${ANALYSIS_DIR}/view_charts.html" 2>/dev/null || open "${ANALYSIS_DIR}/view_charts.html" 2>/dev/null || echo -e "${YELLOW}  → Manually open: ${ANALYSIS_DIR}/view_charts.html${NC}"
