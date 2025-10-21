#!/bin/bash
# Master Script - Complete Imhotep Balance Testing
# Runs tests, visualizations, and analysis in one command

cd /home/stephen/Documents/boardgame/demo/test

echo "================================================================"
echo "IMHOTEP BALANCE TESTING - Complete Workflow"
echo "================================================================"
echo ""
echo "This will:"
echo "  1. Run 10 test variants (28 matchups × 11 games = 3080 total games)"
echo "  2. Create visualizations for each variant"
echo "  3. Show win rate analysis"
echo ""
echo "Estimated time: 30-40 minutes"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Cancelled."
    exit 0
fi

echo ""
echo "================================================================"
echo "STEP 1/3: Running Tests"
echo "================================================================"
echo ""

# Run all 10 variants
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-3 --games 11 --output imhotep_str_minus3
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-2 --games 11 --output imhotep_str_minus2
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-1 --games 11 --output imhotep_str_minus1
node headless-gauntlet.js --champion "Imhotep's Heir" --games 11 --output imhotep_baseline
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=+1 --games 11 --output imhotep_str_plus1
node headless-gauntlet.js --champion "Imhotep's Heir" --weakness=0 --games 11 --output imhotep_weak_disabled
node headless-gauntlet.js --champion "Imhotep's Heir" --special=0 --games 11 --output imhotep_spec_disabled
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-2 --weakness=0 --games 11 --output imhotep_str_weak_combo1
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-1 --weakness=0 --games 11 --output imhotep_str_weak_combo2
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=0 --games 11 --output imhotep_str_disabled

# echo ""
# echo "================================================================"
# echo "STEP 2/3: Creating Visualizations"
# echo "================================================================"
# echo ""

# # Visualize each variant (suppress browser auto-open)
# export DISPLAY=""  # Prevent browser windows from opening
# ./setup_and_run.sh results/runs/imhotep_str_minus3/imhotep_str_minus3_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_minus2/imhotep_str_minus2_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_minus1/imhotep_str_minus1_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_baseline/imhotep_baseline_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_plus1/imhotep_str_plus1_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_weak_disabled/imhotep_weak_disabled_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_spec_disabled/imhotep_spec_disabled_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_weak_combo1/imhotep_str_weak_combo1_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_weak_combo2/imhotep_str_weak_combo2_games.csv --all 2>/dev/null
# ./setup_and_run.sh results/runs/imhotep_str_disabled/imhotep_str_disabled_games.csv --all 2>/dev/null

echo ""
echo "================================================================"
echo "STEP 3/3: Analysis Results"
echo "================================================================"
echo ""

# Run analysis
./analyze_imhotep_all_tests.sh

echo ""
echo "================================================================"
echo "COMPLETE!"
echo "================================================================"
echo ""
echo "Browse visualizations for any variant:"
echo "  firefox results/runs/imhotep_baseline/view_charts.html"
echo ""
echo "All results are in results/runs/ (each variant has its own directory)"
echo ""
