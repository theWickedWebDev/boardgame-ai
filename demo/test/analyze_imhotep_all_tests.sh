#!/bin/bash
# Analyze all Imhotep variant test results

cd /home/stephen/Documents/boardgame/demo/test

echo "================================================================"
echo "Imhotep Variant Analysis - Win Rates"
echo "================================================================"
echo ""

# Function to calculate win rate
analyze_variant() {
  local csv_file="$1"
  local variant_name="$2"
  local description="$3"

  if [ ! -f "$csv_file" ]; then
    printf "%-35s | %-50s | NOT FOUND\n" "$variant_name" "$description"
    return
  fi

  # Count wins and total games
  local wins=$(awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {count++} END {print count+0}' "$csv_file")
  local total_games=$(awk -F',' 'NR>1 {games[$1]=1} END {print length(games)}' "$csv_file")
  local win_rate=$(awk -v wins=$wins -v total=$total_games 'BEGIN {printf "%.1f", (wins/total)*100}')

  # Average game length
  local avg_turns=$(awk -F',' 'NR>1 {max_turn[$1] = ($6 > max_turn[$1] ? $6 : max_turn[$1])} END {sum=0; count=0; for (g in max_turn) {sum+=max_turn[g]; count++} print int(sum/count)}' "$csv_file")

  printf "%-35s | %-50s | %2d/%2d | %5.1f%% | %3d turns\n" "$variant_name" "$description" "$wins" "$total_games" "$win_rate" "$avg_turns"
}

echo "Variant Name                        | Abilities                                          | W/L   | Rate   | Avg Length"
echo "------------------------------------|----------------------------------------------------|---------|---------|-----------"

# STRENGTH TESTS
echo "=== STRENGTH TESTS (Starting FPs) ==="
analyze_variant "results/runs/imhotep_str_minus3/imhotep_str_minus3_games.csv" "strength=-3" "0 starting FPs"
analyze_variant "results/runs/imhotep_str_minus2/imhotep_str_minus2_games.csv" "strength=-2" "1 starting FP"
analyze_variant "results/runs/imhotep_str_minus1/imhotep_str_minus1_games.csv" "strength=-1" "2 starting FPs"
analyze_variant "results/runs/imhotep_baseline/imhotep_baseline_games.csv" "BASELINE" "3 starting FPs (ORIGINAL)"
analyze_variant "results/runs/imhotep_str_plus1/imhotep_str_plus1_games.csv" "strength=+1" "4 starting FPs"
echo ""

# WEAKNESS TESTS
echo "=== WEAKNESS TESTS (FP Gain Rate) ==="
analyze_variant "results/runs/imhotep_baseline/imhotep_baseline_games.csv" "BASELINE" "1 FP per 2 loops (ORIGINAL)"
analyze_variant "results/runs/imhotep_weak_disabled/imhotep_weak_disabled_games.csv" "weakness=0" "1 FP per loop (weakness DISABLED)"
echo ""

# SPECIAL TESTS
echo "=== SPECIAL TESTS (Adjacent Placement) ==="
analyze_variant "results/runs/imhotep_baseline/imhotep_baseline_games.csv" "BASELINE" "Adjacent placement enabled (ORIGINAL)"
analyze_variant "results/runs/imhotep_spec_disabled/imhotep_spec_disabled_games.csv" "special=0" "Adjacent placement DISABLED"
echo ""

# COMBINATION TESTS
echo "=== COMBINATION TESTS ==="
analyze_variant "results/runs/imhotep_str_weak_combo1/imhotep_str_weak_combo1_games.csv" "str=-2, weak=0" "1 FP start + normal FP gain"
analyze_variant "results/runs/imhotep_str_weak_combo2/imhotep_str_weak_combo2_games.csv" "str=-1, weak=0" "2 FP start + normal FP gain"
analyze_variant "results/runs/imhotep_str_disabled/imhotep_str_disabled_games.csv" "str=0" "NO starting FPs (strength DISABLED)"
echo ""

echo "================================================================"
echo "Recommendation Engine"
echo "================================================================"
echo ""
echo "TARGET: 45-55% win rate (balanced character)"
echo ""
echo "Based on results above:"
echo "  1. Find which strength modifier gives ~50% win rate"
echo "  2. Check if disabling weakness helps balance"
echo "  3. Check if special matters (compare baseline vs spec=0)"
echo "  4. Choose best combination that hits 45-55% target"
echo ""
echo "Next steps:"
echo "  1. Identify the variant closest to 50%"
echo "  2. Update character.js with new values"
echo "  3. Re-run full tournament to verify overall balance"
echo ""
