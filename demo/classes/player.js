/**
 * Player class for Anchored in Time game
 * Represents a single player with their position and resources
 */

/**
 * Helper function to get ability parameter values
 * Checks params first, then falls back to value field, then to provided fallback
 */
function getAbilityParam(ability, paramName, fallback = 0) {
  if (!ability) return fallback;

  // Try params object first (new system)
  if (ability.params && paramName in ability.params) {
    return ability.params[paramName];
  }

  // Fall back to value field (legacy compatibility)
  if ('value' in ability) {
    return ability.value;
  }

  // Fall back to direct field access (for multi-param abilities)
  if (paramName in ability) {
    return ability[paramName];
  }

  return fallback;
}

class Player {
  constructor(id, name, startingTimeline = 'E', character = null) {
    // Core identity
    this.id = id;
    this.name = name;
    this.character = character; // Character card with abilities

    // Position on board
    this.timeline = startingTimeline;
    this.position = 0; // 0-20 (0-9, then A=10, B=11, ... K=20)

    // Win condition: each player must claim their assigned timeline
    this.assignedTimeline = null; // Set during game initialization

    // Resources (will be modified by character abilities)
    this.timeCredits = 0;
    this.wormholes = 4;
    this.fixedPoints = 0;

    // Progress
    this.loopsCompleted = 0;

    // Special abilities/states
    this.hasTimeMachine = false;

    // Time Fragments (collectibles - used for removing enemy FPs)
    this.carriedFragments = 0; // Fragments being carried (can be stolen)

    // Wormhole state
    this.mustTraverseWormhole = false; // If true, next move must be through wormhole
  }

  /**
   * Apply character starting resource modifiers
   * Call this after construction to initialize character-specific resources
   */
  applyCharacterStartingResources() {
    if (!this.character) return;

    const { strength, weakness } = this.character;

    // Strength modifiers (skip if disabled/null)
    if (strength && strength.type === 'startingCredits') {
      this.timeCredits = getAbilityParam(strength, 'amount', 0);
    } else if (strength && strength.type === 'startingWormholes') {
      this.wormholes = getAbilityParam(strength, 'count', 4);
    } else if (strength && strength.type === 'startingFPs') {
      this.fixedPoints = getAbilityParam(strength, 'count', 0);
    }

    // Weakness modifiers (skip if disabled/null)
    if (weakness && weakness.type === 'startingWormholes') {
      this.wormholes = getAbilityParam(weakness, 'count', 4);
    } else if (weakness && weakness.type === 'startingDebt') {
      this.timeCredits = -getAbilityParam(weakness, 'amount', 0);
    } else if (weakness && weakness.type === 'startingResources') {
      const credits = getAbilityParam(weakness, 'credits', 0);
      const wormholes = getAbilityParam(weakness, 'wormholes', 4);
      this.timeCredits = credits;
      this.wormholes = wormholes;
    }
  }

  /**
   * Get dice modifier based on character and current game state
   * @param {Game} game - Current game state (for conditional modifiers)
   * @returns {number} - Modifier to add to dice roll
   */
  getDiceModifier(game = null) {
    if (!this.character) return 0;

    let modifier = 0;
    const { strength, weakness } = this.character;

    // Strength modifiers (skip if disabled/null)
    if (strength && strength.type === 'diceModifier') {
      modifier += getAbilityParam(strength, 'bonus', 0);
    } else if (strength && strength.type === 'diceModifierConditional' && game) {
      if (strength.condition === 'assignedTimeline' && this.timeline === this.assignedTimeline) {
        modifier += getAbilityParam(strength, 'bonus', 0);
      } else if (strength.condition === 'lastPlace') {
        if (game.isPlayerInLastPlace(this)) {
          modifier += getAbilityParam(strength, 'bonus', 0);
        }
      } else if (strength.condition === 'firstPlace') {
        if (game.isPlayerInFirstPlace(this)) {
          modifier += getAbilityParam(strength, 'bonus', 0);
        }
      }
    }

    // Weakness modifiers (skip if disabled/null)
    if (weakness && weakness.type === 'diceModifier') {
      modifier += getAbilityParam(weakness, 'bonus', 0);
    } else if (weakness && weakness.type === 'diceModifierConditional' && game) {
      if (weakness.condition === 'otherTimelines' && this.timeline !== this.assignedTimeline) {
        modifier += getAbilityParam(weakness, 'bonus', 0);
      } else if (weakness.condition === 'firstPlace') {
        if (game.isPlayerInFirstPlace(this)) {
          modifier += getAbilityParam(weakness, 'bonus', 0);
        }
      } else if (weakness.condition === 'lastPlace') {
        if (game.isPlayerInLastPlace(this)) {
          modifier += getAbilityParam(weakness, 'bonus', 0);
        }
      }
    }

    return modifier;
  }

  /**
   * Check if player is immune to a specific card
   * @param {string} cardName - Name of the card
   * @returns {boolean} - True if immune
   */
  isImmuneToCard(cardName) {
    if (!this.character) return false;

    const { strength, weakness, special } = this.character;

    // Check special immunity (skip if disabled/null)
    if (special && special.type === 'cardImmunity' && special.cards) {
      return special.cards.includes(cardName);
    }

    // Check card bans (cannot use card, effectively immune to using it) (skip if disabled/null)
    if (weakness && weakness.type === 'cardBan' && weakness.cards) {
      return weakness.cards.includes(cardName);
    }

    return false;
  }

  /**
   * Check if card is banned for this character
   * @param {string} cardName - Name of the card
   * @returns {boolean} - True if banned
   */
  isCardBanned(cardName) {
    if (!this.character) return false;

    const { weakness } = this.character;

    if (weakness && weakness.type === 'cardBan') {
      const bannedCards = weakness.cards || [];
      return bannedCards.includes(cardName);
    }

    return false;
  }

  /**
   * Check if player has special dice rolling ability
   * @returns {string|null} - Type of special dice roll, or null
   */
  getSpecialDiceRollType() {
    if (!this.character) return null;

    const { strength } = this.character;

    if (strength && strength.type === 'roll2PickHigher') return 'roll2PickHigher';
    if (strength && strength.type === 'roll2Average') return 'roll2Average';

    return null;
  }

  /**
   * Get turn income bonus from character abilities
   * @returns {number} - Extra credits to add to turn income
   */
  getTurnIncomeBonus() {
    if (!this.character) return 0;

    const { strength } = this.character;

    // Steam Baroness: +2 credits per turn
    if (strength && strength.type === 'turnIncomeBonus') {
      return strength.value;
    }

    return 0;
  }

  /**
   * Get cost to remove enemy FP with credits
   * @returns {number} - Credit cost (default 10)
   */
  getFPRemovalCost() {
    if (!this.character) return 10; // Default cost

    const { strength, weakness } = this.character;

    // Liberator: Only costs 5 credits
    if (strength && strength.type === 'cheapFPRemoval') {
      return strength.value;
    }

    // Steam Baroness: Costs 12 credits
    if (weakness && weakness.type === 'fpRemovalCost') {
      return weakness.value;
    }

    return 10; // Default cost
  }

  /**
   * Calculate FP gain from completing loops
   * @param {number} loopsCompleted - Number of loops just completed
   * @returns {number} - FPs to award
   */
  getLoopFPGain(loopsCompleted) {
    if (!this.character) return loopsCompleted; // Default: 1 FP per loop

    const { strength, weakness } = this.character;

    // Centurion: Earn 2 FPs per loop
    if (strength && strength.type === 'loopFPs') {
      return loopsCompleted * strength.value;
    }

    // Imhotep's Heir: Earn 1 FP every 2 loops
    if (weakness && weakness.type === 'slowFPGain') {
      const totalLoops = this.loopsCompleted + loopsCompleted;
      const fpsEarned = Math.floor(totalLoops / 2);
      const previousFPs = Math.floor(this.loopsCompleted / 2);
      return fpsEarned - previousFPs;
    }

    // The Astronomer: Can only place 1 FP per loop (cap it)
    if (weakness && weakness.type === 'fpPerLoopCap') {
      return Math.min(loopsCompleted, weakness.value);
    }

    return loopsCompleted; // Default: 1 FP per loop
  }

  /**
   * Check if player can move backward (Time Machine required + no restriction)
   * @returns {boolean}
   */
  canMoveBackward() {
    if (!this.hasTimeMachine) return false;
    if (this.character?.weakness?.type === 'cannotMoveBackward') return false;
    return true;
  }

  /**
   * Check if player can create wormholes
   * @returns {boolean}
   */
  canCreateWormhole() {
    if (this.character?.weakness?.type === 'noWormholeGain') return false;
    return this.wormholes > 0;
  }

  /**
   * Check if placement is allowed at this position
   * @param {number} position - Position to check
   * @returns {boolean}
   */
  canPlaceAtPosition(position) {
    if (this.character?.weakness?.type === 'cannotPlaceAtEnds') {
      if (position === 0 || position === 9) return false;
    }
    return true;
  }

  /**
   * Get credit cap (returns Infinity if no cap)
   * @returns {number}
   */
  getCreditCap() {
    if (this.character?.weakness?.type === 'creditCap') {
      return getAbilityParam(this.character.weakness, 'max', 15);
    }
    return Infinity;
  }

  /**
   * Get wormhole cap (returns Infinity if no cap)
   * @returns {number}
   */
  getWormholeCap() {
    if (this.character?.weakness?.type === 'wormholeCap') {
      return getAbilityParam(this.character.weakness, 'max', 3);
    }
    return Infinity;
  }

  /**
   * Apply credit cap when modifying credits
   * @param {number} amount - Amount to add/subtract
   */
  modifyTimeCreditsWithCap(amount) {
    this.timeCredits += amount;
    const cap = this.getCreditCap();
    if (this.timeCredits > cap) {
      this.timeCredits = cap;
    }
    if (this.timeCredits < 0) {
      this.timeCredits = 0;
    }
  }

  /**
   * Apply wormhole cap when modifying wormholes
   * @param {number} amount - Amount to add/subtract
   */
  modifyWormholesWithCap(amount) {
    this.wormholes += amount;
    const cap = this.getWormholeCap();
    if (this.wormholes > cap) {
      this.wormholes = cap;
    }
    if (this.wormholes < 0) {
      this.wormholes = 0;
    }
  }

  /**
   * Get bonus credits from landing on bonus spot
   * @param {number} baseValue - Base bonus value from board
   * @returns {number}
   */
  getBonusSpotValue(baseValue) {
    if (!this.character) return baseValue;

    let bonus = baseValue;

    // Check for bonus spot bonus abilities
    if (this.character.strength?.type === 'bonusSpotBonus') {
      bonus += getAbilityParam(this.character.strength, 'extra', 0);
    }
    if (this.character.special?.type === 'bonusSpotBonus') {
      bonus += getAbilityParam(this.character.special, 'extra', 0);
    }

    return bonus;
  }

  /**
   * Get cost for enemy to remove YOUR FPs
   * @returns {number}
   */
  getFPDefenseCost() {
    if (this.character?.strength?.type === 'fpRemovalCost') {
      return getAbilityParam(this.character.strength, 'cost', 15);
    }
    return 10; // Base cost
  }

  /**
   * Check if FP placement requires wormhole cost
   * @returns {boolean}
   */
  doesFPCostWormhole() {
    return this.character?.weakness?.type === 'fpCostsWormhole';
  }

  /**
   * Check if wormhole creation is free
   * @returns {boolean}
   */
  areWormholesFree() {
    return this.character?.special?.type === 'freeWormholes';
  }

  /**
   * Get proximity bonus for landing on same position as player
   * @returns {number}
   */
  getProximityBonus() {
    if (this.character?.strength?.type === 'proximityBonus') {
      return getAbilityParam(this.character.strength, 'credits', 3);
    }
    if (this.character?.special?.type === 'huntBonus') {
      return getAbilityParam(this.character.special, 'credits', 5);
    }
    return 0;
  }

  /**
   * Get position toll (credits earned when other player lands on you)
   * @returns {number}
   */
  getPositionToll() {
    if (this.character?.special?.type === 'positionToll') {
      return getAbilityParam(this.character.special, 'credits', 2);
    }
    return 0;
  }

  /**
   * Get credits to steal from enemy FP owner when landing on their FP
   * @returns {number}
   */
  getStealOnEnemyFP() {
    if (this.character?.special?.type === 'stealOnEnemyFP') {
      return getAbilityParam(this.character.special, 'credits', 3);
    }
    return 0;
  }

  /**
   * Check if FPs are permanent (cannot be removed)
   * @returns {boolean}
   */
  hasPermanentFPs() {
    return this.character?.strength?.type === 'permanentFPs';
  }

  /**
   * Check if can be attacked/stolen from
   * @returns {boolean}
   */
  isImmuneToAttacks() {
    return this.character?.strength?.type === 'immuneToAttacks';
  }

  /**
   * Check if immune to credit loss effects
   * @returns {boolean}
   */
  isImmuneToCreditLoss() {
    return this.character?.strength?.type === 'immuneToCreditLoss';
  }

  /**
   * Get FP income bonus (credits per FP on timeline)
   * @param {number} fpCount - Number of FPs on timeline
   * @returns {number}
   */
  getFPIncomeBonus(fpCount) {
    if (this.character?.special?.type === 'fpIncomeBonus') {
      const perFP = getAbilityParam(this.character.special, 'credits', 1);
      return fpCount * perFP;
    }
    return 0;
  }

  /**
   * Get passive income (credits for not spending resources)
   * @param {boolean} didSpend - Whether player spent resources this turn
   * @returns {number}
   */
  getPassiveIncome(didSpend) {
    if (!didSpend && this.character?.special?.type === 'passiveIncome') {
      return getAbilityParam(this.character.special, 'credits', 5);
    }
    return 0;
  }

  /**
   * Check if this player earns income when ANY player completes a loop
   * @returns {boolean}
   */
  hasIncomeOnAnyLoop() {
    return this.character?.strength?.type === 'incomeOnAnyLoop';
  }

  /**
   * Get income earned when any player completes a loop
   * @returns {number}
   */
  getIncomeOnAnyLoop() {
    if (this.hasIncomeOnAnyLoop()) {
      return getAbilityParam(this.character.strength, 'credits', 1);
    }
    return 0;
  }

  /**
   * Check if this player earns income at end of every player's turn
   * @returns {boolean}
   */
  hasUniversalIncome() {
    return this.character?.strength?.type === 'universalIncome';
  }

  /**
   * Get income earned at end of every player's turn
   * @returns {number}
   */
  getUniversalIncome() {
    if (this.hasUniversalIncome()) {
      return getAbilityParam(this.character.strength, 'credits', 1);
    }
    return 0;
  }

  /**
   * Check if this player earns income when ANY player places a FP
   * @returns {boolean}
   */
  hasIncomeOnAnyFP() {
    return this.character?.special?.type === 'incomeOnAnyFP';
  }

  /**
   * Get income earned when any player places a FP
   * @returns {number}
   */
  getIncomeOnAnyFP() {
    if (this.hasIncomeOnAnyFP()) {
      return getAbilityParam(this.character.special, 'credits', 1);
    }
    return 0;
  }

  // Movement
  moveForward(spaces = 1) {
    this.position += spaces;

    // Handle looping (10x10 grid: positions 0-9)
    if (this.position > 9) {
      const loopsGained = Math.floor(this.position / 10);
      this.position = this.position % 10;

      // Calculate FP gain based on character abilities
      const fpGain = this.getLoopFPGain(loopsGained);
      this.fixedPoints += fpGain;
      this.loopsCompleted += loopsGained;

      return {
        loopsGained,
        fpGained: fpGain,
        crossedFinishLine: true,
        finishLineTimeline: this.timeline
      };
    }

    return { loopsGained: 0, fpGained: 0, crossedFinishLine: false };
  }

  moveBackward(spaces = 1) {
    if (!this.hasTimeMachine) return false;

    this.position -= spaces;
    if (this.position < 0) {
      this.position = (this.position % 10) + 10;
    }

    return true;
  }

  setPosition(timeline, position) {
    this.timeline = timeline;
    this.position = position;
  }

  // Resources
  modifyTimeCredits(amount) {
    this.timeCredits = Math.max(0, this.timeCredits + amount);
  }

  modifyWormholes(amount) {
    this.wormholes = Math.max(0, this.wormholes + amount);
  }

  modifyFixedPoints(amount) {
    this.fixedPoints = Math.max(0, this.fixedPoints + amount);
  }

  canUseWormhole() {
    return this.wormholes > 0;
  }

  canPlaceFixedPoint() {
    return this.fixedPoints > 0;
  }

  canAfford(amount) {
    return this.timeCredits >= amount;
  }

  // Position queries
  isAt(timeline, position) {
    return this.timeline === timeline && this.position === position;
  }

  // Time Fragments
  addCarriedFragment(amount = 1) {
    this.carriedFragments += amount;
  }

  removeCarriedFragments(amount = 1) {
    const removed = Math.min(amount, this.carriedFragments);
    this.carriedFragments -= removed;
    return removed;
  }

  removeAllCarriedFragments() {
    const removed = this.carriedFragments;
    this.carriedFragments = 0;
    return removed;
  }

  hasCarriedFragments() {
    return this.carriedFragments > 0;
  }

  // Serialization
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      timeline: this.timeline,
      position: this.position,
      assignedTimeline: this.assignedTimeline,
      timeCredits: this.timeCredits,
      wormholes: this.wormholes,
      fixedPoints: this.fixedPoints,
      loopsCompleted: this.loopsCompleted,
      hasTimeMachine: this.hasTimeMachine,
      mustTraverseWormhole: this.mustTraverseWormhole,
      carriedFragments: this.carriedFragments
    };
  }

  static fromJSON(data) {
    const player = new Player(data.id, data.name, data.timeline);
    Object.assign(player, data);
    return player;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Player;
}
