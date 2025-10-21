#!/bin/bash
# Quick Balance Test - Fast iteration (5 games per matchup)

cd /home/stephen/Documents/boardgame/demo/test

echo "================================================================"
echo "IMHOTEP QUICK BALANCE TEST"
echo "================================================================"
echo ""
echo "Testing 3 key variants (5 games each = ~3 minutes)"
echo ""

# Run 3 key tests
node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-2 --games 5 --output imhotep_quick_1fp
node headless-gauntlet.js --champion "Imhotep's Heir" --games 5 --output imhotep_quick_baseline
node headless-gauntlet.js --champion "Imhotep's Heir" --weakness=0 --games 5 --output imhotep_quick_noweak

echo ""
echo "Creating visualizations..."
echo ""

export DISPLAY=""  # Prevent browser windows
./setup_and_run.sh results/imhotep_quick_1fp_games.csv --all 2>/dev/null
./setup_and_run.sh results/imhotep_quick_baseline_games.csv --all 2>/dev/null
./setup_and_run.sh results/imhotep_quick_noweak_games.csv --all 2>/dev/null

echo ""
echo "================================================================"
echo "Quick Test Results"
echo "================================================================"
echo ""

# Quick analysis
analyze_quick() {
  local csv_file="$1"
  local variant_name="$2"

  if [ ! -f "$csv_file" ]; then
    printf "%-30s | NOT FOUND\n" "$variant_name"
    return
  fi

  local wins=$(awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {count++} END {print count+0}' "$csv_file")
  local total=$(awk -F',' 'NR>1 {games[$1]=1} END {print length(games)}' "$csv_file")
  local rate=$(awk -v wins=$wins -v total=$total 'BEGIN {printf "%.1f", (wins/total)*100}')

  printf "%-30s | %2d/%2d wins | %5.1f%%\n" "$variant_name" "$wins" "$total" "$rate"
}

echo "Variant                        | W/L        | Rate"
echo "-------------------------------|------------|---------"
analyze_quick "results/imhotep_quick_1fp/imhotep_quick_1fp_games.csv" "1 starting FP (--strength=-2)"
analyze_quick "results/imhotep_quick_baseline/imhotep_quick_baseline_games.csv" "3 starting FPs (ORIGINAL)"
analyze_quick "results/imhotep_quick_noweak/imhotep_quick_noweak_games.csv" "No weakness (--weakness=0)"

echo ""
echo "================================================================"
echo "COMPLETE!"
echo "================================================================"
echo ""
echo "NOTE: Quick test uses only 5 games per matchup."
echo "For accurate results, run full test:"
echo "  ./balance_imhotep.sh"
echo ""
echo "Browse visualizations:"
echo "  firefox results/imhotep_quick_baseline/view_charts.html"
echo ""
