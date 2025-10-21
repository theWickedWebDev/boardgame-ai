#!/bin/bash
# Master Script - Complete Imhotep Balance Testing
# Runs tests, visualizations, and analysis in one command

cd /home/stephen/Documents/boardgame/demo/test

echo "================================================================"
echo "IMHOTEP BALANCE TESTING - Complete Workflow"
echo "================================================================"
echo ""
echo "This will:"
echo "  1. Run 18 test variants (28 opponents × 11 games × 18 variants = 5,544 total games)"
echo "     - 7 strength tests (-3 to +3)"
echo "     - 6 weakness tests (-3 to +3, excluding baseline)"
echo "     - 3 ability disable tests"
echo "     - 2 combination tests"
echo "  2. Create visualizations for each variant"
echo "  3. Show win rate analysis"
echo ""
echo "Estimated time: 60-90 minutes"
echo ""
echo ""
echo "================================================================"
echo "STEP 1/3: Running Tests"
echo "================================================================"
echo ""

# ============================================================
# STRENGTH TESTS: -3 to +3 (baseline = 0)
# ============================================================
echo "--- Strength Variations (7 tests) ---"
# node headless-gauntlet.js --champion "Imhotep's Heir" --strength -3 --games 11 --output imhotep_str_minus3
# node headless-gauntlet.js --champion "Imhotep's Heir" --strength -2 --games 11 --output imhotep_str_minus2
# node headless-gauntlet.js --champion "Imhotep's Heir" --strength -1 --games 11 --output imhotep_str_minus1
# node headless-gauntlet.js --champion "Imhotep's Heir" --games 11 --output imhotep_baseline
# node headless-gauntlet.js --champion "Imhotep's Heir" --strength 1 --games 11 --output imhotep_str_plus1
# node headless-gauntlet.js --champion "Imhotep's Heir" --strength 2 --games 11 --output imhotep_str_plus2
node headless-gauntlet.js --champion "Imhotep's Heir" --strength 3 --games 11 --output imhotep_str_plus3

# ============================================================
# WEAKNESS TESTS: -3 to +3 (baseline included above)
# ============================================================
echo ""
echo "--- Weakness Variations (6 tests) ---"
# node headless-gauntlet.js --champion "Imhotep's Heir" --weakness -3 --games 11 --output imhotep_weak_minus3
# node headless-gauntlet.js --champion "Imhotep's Heir" --weakness -2 --games 11 --output imhotep_weak_minus2
# node headless-gauntlet.js --champion "Imhotep's Heir" --weakness -1 --games 11 --output imhotep_weak_minus1
# node headless-gauntlet.js --champion "Imhotep's Heir" --weakness 1 --games 11 --output imhotep_weak_plus1
# node headless-gauntlet.js --champion "Imhotep's Heir" --weakness 2 --games 11 --output imhotep_weak_plus2
node headless-gauntlet.js --champion "Imhotep's Heir" --weakness 3 --games 11 --output imhotep_weak_plus3


node headless-gauntlet.js --champion "Imhotep's Heir" --strength 3 --weakness 3 --games 11 --output imhotep_working_test

# ============================================================
# ABILITY DISABLE TESTS
# ============================================================
echo ""
echo "--- Ability Disable Tests (3 tests) ---"
node headless-gauntlet.js --champion "Imhotep's Heir" --strength 0 --games 11 --output imhotep_str_disabled
node headless-gauntlet.js --champion "Imhotep's Heir" --weakness 0 --games 11 --output imhotep_weak_disabled
node headless-gauntlet.js --champion "Imhotep's Heir" --special 0 --games 11 --output imhotep_spec_disabled

# ============================================================
# COMBINATION TESTS (strength + weakness adjustments)
# ============================================================
echo ""
echo "--- Combination Tests (2 tests) ---"
node headless-gauntlet.js --champion "Imhotep's Heir" --strength -2 --weakness 0 --games 11 --output imhotep_str_weak_combo1
node headless-gauntlet.js --champion "Imhotep's Heir" --strength -1 --weakness 0 --games 11 --output imhotep_str_weak_combo2

echo ""
echo "Total: 18 test variants × 308 games each = 5,544 total games"
echo ""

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
