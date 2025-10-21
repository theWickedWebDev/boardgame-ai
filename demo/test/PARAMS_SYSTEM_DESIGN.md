# ⚠️ DEPRECATED - Character Ability Parameterization System

**This document describes the OLD param system that has been replaced.**

**Use the NEW system instead:** See `NEW_MODIFIER_SYSTEM.md`

**Old syntax (deprecated):**
```bash
node headless-gauntlet.js --strength-param count=1  # DON'T USE
```

**New syntax (current):**
```bash
node headless-gauntlet.js --strength=-2  # USE THIS
```

---

## OLD SYSTEM (Kept for reference only)

### Goal
Enable systematic A/B/C testing of character balance by making ability values adjustable via command-line flags.

## Architecture

### 1. Character Definition Structure

**Current:**
```javascript
{
  name: "Imhotep's Heir",
  strength: {
    type: "startingFPs",
    value: 3,
    description: "Start with 3 Fixed Points"
  }
}
```

**New (with params):**
```javascript
{
  name: "Imhotep's Heir",
  strength: {
    type: "startingFPs",
    value: 3,  // ← Keep for backward compatibility
    params: { count: 3 },  // ← NEW: Named parameters
    description: "Start with {count} Fixed Points"
  }
}
```

### 2. Game Logic Usage

**Current:**
```javascript
if (player.character.strength.type === 'startingFPs') {
  player.fixedPoints = player.character.strength.value;
}
```

**New:**
```javascript
if (player.character.strength.type === 'startingFPs') {
  const params = player.character.strength.params || {};
  const count = params.count ?? player.character.strength.value;
  player.fixedPoints = count;
}
```

**Helper function to simplify:**
```javascript
function getAbilityParam(ability, paramName, fallback) {
  if (!ability) return fallback;
  return ability.params?.[paramName] ?? ability.value ?? fallback;
}

// Usage:
const count = getAbilityParam(player.character.strength, 'count', 0);
```

### 3. Command-Line Interface

**Basic usage:**
```bash
node headless-gauntlet.js \
  --champion "Imhotep's Heir" \
  --strength-param count=1 \
  --games 11 \
  --output imhotep_variant_1fp
```

**Multiple params:**
```bash
node headless-gauntlet.js \
  --champion "The Transmuter" \
  --strength-param exchangeRate=3 \
  --weakness-param fpCost=2 \
  --games 11
```

**Parsing logic:**
```javascript
const paramOverrides = {
  strength: {},
  weakness: {},
  special: {}
};

// Parse --strength-param count=1
if (args.strengthParam) {
  const [key, value] = args.strengthParam.split('=');
  paramOverrides.strength[key] = parseFloat(value) || value;
}
```

### 4. Character Cloning with Overrides

```javascript
function createCharacterVariant(baseCharacter, paramOverrides) {
  const variant = JSON.parse(JSON.stringify(baseCharacter)); // Deep clone

  // Apply strength param overrides
  if (paramOverrides.strength) {
    variant.strength.params = {
      ...variant.strength.params,
      ...paramOverrides.strength
    };
  }

  // Same for weakness and special
  // ...

  return variant;
}
```

## Parameter Naming Convention

For each ability type, define clear param names:

| Ability Type | Param Name(s) | Example Values |
|--------------|---------------|----------------|
| `diceModifier` | `bonus` | -2, -1, 0, +1, +2 |
| `startingFPs` | `count` | 0, 1, 2, 3, 4 |
| `startingCredits` | `amount` | 0, 5, 10, 15 |
| `startingWormholes` | `count` | 0, 2, 4, 7 |
| `turnIncomeBonus` | `bonus` | +1, +2, +3 |
| `bonusSpotBonus` | `extra` | +1, +2, +3 |
| `loopFPs` | `count` | 1, 2, 3 |
| `fpRemovalCost` | `cost` | 5, 10, 12, 15 |
| `huntBonus` | `credits` | 3, 5, 7 |
| `fragmentBonus` | `credits` | 3, 5, 10 |
| `proximityBonus` | `credits` | 2, 3, 5 |
| `resourceConversion` | `ratio` | 3, 5, 7 (credits per wormhole) |

## Implementation Checklist

### Phase 1: Add params to character.js
- [ ] Add `params` object to all numeric abilities
- [ ] Use descriptive param names (not just "value")
- [ ] Keep original `value` for backward compatibility

### Phase 2: Create helper function
- [ ] Add `getAbilityParam(ability, paramName, fallback)` to index.js
- [ ] Test with existing characters (should work unchanged)

### Phase 3: Update all ability usages
- [ ] Find all `character.strength.value` references
- [ ] Replace with `getAbilityParam()` calls
- [ ] Verify no regressions in test harness

### Phase 4: Add command-line parsing
- [ ] Parse `--strength-param key=value`
- [ ] Parse `--weakness-param key=value`
- [ ] Parse `--special-param key=value`
- [ ] Create param override object

### Phase 5: Character variant creation
- [ ] Implement `createCharacterVariant()` function
- [ ] Apply overrides when initializing game
- [ ] Add variant info to CSV output (e.g., "Imhotep's Heir (count=1)")

### Phase 6: Testing
- [ ] Test Imhotep with +1 FP (strength-param count=1)
- [ ] Test Imhotep with +2 FP (strength-param count=2)
- [ ] Compare win rates across variants
- [ ] Validate hypothesis about FP scaling

## Example Test Workflow

```bash
# Baseline (control)
node headless-gauntlet.js --champion "Imhotep's Heir" --games 11 --output imhotep_baseline
# Expected: ~50% win rate (or current balance)

# Variant A: Reduce starting FPs
node headless-gauntlet.js --champion "Imhotep's Heir" --strength-param count=1 --games 11 --output imhotep_1fp
# Hypothesis: Win rate drops to ~40-45%

# Variant B: Increase starting FPs
node headless-gauntlet.js --champion "Imhotep's Heir" --strength-param count=5 --games 11 --output imhotep_5fp
# Hypothesis: Win rate increases to ~60-70%

# Analysis
awk -F',' 'NR>1 && $4 == "\"Imhotep'"'"'s Heir\"" && $10==10 {wins++} END {print wins}' imhotep_*_games.csv
```

## Notes
- Params are optional - characters without params work unchanged
- Command-line overrides are also optional - defaults to character definition
- This system enables rapid iteration without editing source code
- CSV output should include variant info for data analysis
