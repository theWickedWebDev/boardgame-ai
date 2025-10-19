#!/bin/bash
# Wrapper script for headless tournament runner
# Runs tournament and optionally generates visualizations

set -e  # Exit on error

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Default values
CHARACTERS=29
GAMES=3
OUTPUT=""
SEED=""
VISUALIZE=true
HELP=false

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    -c|--characters)
      CHARACTERS="$2"
      shift 2
      ;;
    -g|--games)
      GAMES="$2"
      shift 2
      ;;
    -o|--output)
      OUTPUT="$2"
      shift 2
      ;;
    -s|--seed)
      SEED="$2"
      shift 2
      ;;
    --no-viz)
      VISUALIZE=false
      shift
      ;;
    -h|--help)
      HELP=true
      shift
      ;;
    *)
      echo -e "${RED}Unknown option: $1${NC}"
      echo "Use --help for usage information"
      exit 1
      ;;
  esac
done

if [ "$HELP" = true ]; then
  echo "Headless Tournament Runner with Visualization"
  echo ""
  echo "Usage: ./run-headless.sh [options]"
  echo ""
  echo "Options:"
  echo "  -c, --characters <num>   Number of characters (2-29, default: 29)"
  echo "  -g, --games <num>        Games per matchup (default: 3)"
  echo "  -o, --output <prefix>    Output filename prefix (default: auto-generated)"
  echo "  -s, --seed <num>         Random seed for reproducible matchups"
  echo "  --no-viz                 Skip visualization generation"
  echo "  -h, --help               Show this help"
  echo ""
  echo "Examples:"
  echo "  # Full tournament with random matchups"
  echo "  ./run-headless.sh"
  echo ""
  echo "  # Quick 12-character test, 5 games each"
  echo "  ./run-headless.sh --characters 12 --games 5"
  echo ""
  echo "  # Reproducible tournament for before/after comparison"
  echo "  ./run-headless.sh --seed 42 --games 10"
  echo ""
  echo "  # High-confidence test, skip visualization"
  echo "  ./run-headless.sh --games 10 --no-viz"
  exit 0
fi

echo -e "${GREEN}╔═══════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║     Headless Tournament Runner with Visualization         ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Build output prefix if not specified
if [ -z "$OUTPUT" ]; then
  TIMESTAMP=$(date +"%Y-%m-%dT%H-%M-%S")
  OUTPUT="headless_tournament_${TIMESTAMP}"
fi

echo -e "${YELLOW}Configuration:${NC}"
echo "  Characters: $CHARACTERS"
echo "  Games per matchup: $GAMES"
echo "  Output prefix: $OUTPUT"
echo "  Visualization: $VISUALIZE"
echo ""

# Run tournament
echo -e "${YELLOW}Step 1/2: Running headless tournament...${NC}"
echo ""

cd "$(dirname "$0")"

# Build command with optional seed
CMD="node headless-tournament.js --characters $CHARACTERS --games $GAMES --output $OUTPUT"
if [ -n "$SEED" ]; then
  CMD="$CMD --seed $SEED"
fi

eval $CMD

if [ $? -ne 0 ]; then
  echo -e "${RED}✗ Tournament failed${NC}"
  exit 1
fi

echo ""
echo -e "${GREEN}✓ Tournament complete!${NC}"
echo ""

# Generate visualizations
if [ "$VISUALIZE" = true ]; then
  echo -e "${YELLOW}Step 2/2: Generating visualizations...${NC}"
  echo ""

  # Move CSV to test-results directory
  RESULTS_DIR="../test-results"
  mkdir -p "$RESULTS_DIR"

  if [ -f "${OUTPUT}_games.csv" ]; then
    mv "${OUTPUT}_games.csv" "$RESULTS_DIR/"
    mv "${OUTPUT}_bracket.csv" "$RESULTS_DIR/"
    mv "${OUTPUT}_summary.txt" "$RESULTS_DIR/"

    # Run visualization
    cd "$RESULTS_DIR"
    ./setup_and_run.sh "${OUTPUT}_games.csv" --all

    echo ""
    echo -e "${GREEN}✓ Visualization complete!${NC}"
    echo ""
    echo -e "${GREEN}Results:${NC}"
    echo "  Tournament data: ${RESULTS_DIR}/${OUTPUT}_games.csv"
    echo "  Bracket summary: ${RESULTS_DIR}/${OUTPUT}_bracket.csv"
    echo "  Charts: ${RESULTS_DIR}/charts/"
    echo "  Gallery: ${RESULTS_DIR}/view_charts.html"
  else
    echo -e "${RED}✗ Games CSV not found, skipping visualization${NC}"
  fi
else
  echo -e "${YELLOW}Skipping visualization (--no-viz specified)${NC}"
  echo ""
  echo -e "${GREEN}Results:${NC}"
  echo "  Tournament data: ${OUTPUT}_games.csv"
  echo "  Bracket summary: ${OUTPUT}_bracket.csv"
  echo "  Summary: ${OUTPUT}_summary.txt"
fi

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}                    All done!                              ${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════${NC}"
echo ""
