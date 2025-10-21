/**
 * Player Extensions - ALL Missing Ability Support
 * This file contains methods to add to Player class for full ability parity
 */

/**
 * Helper function to get ability parameter values
 */
function getAbilityParam(ability, paramName, fallback = 0) {
  if (!ability) return fallback;
  if (ability.params && paramName in ability.params) {
    return ability.params[paramName];
  }
  if ('value' in ability) {
    return ability.value;
  }
  if (paramName in ability) {
    return ability[paramName];
  }
  return fallback;
}

/**
 * Extensions to add to Player class
 */
const PlayerExtensions = {

  /**
   * Check if player can move backward (Time Machine required + no restriction)
   */
  canMoveBackward() {
    if (!this.hasTimeMachine) return false;
    if (this.character?.weakness?.type === 'cannotMoveBackward') return false;
    return true;
  },

  /**
   * Check if player can create wormholes
   */
  canCreateWormhole() {
    if (this.character?.weakness?.type === 'noWormholeGain') return false;
    return this.wormholes > 0;
  },

  /**
   * Check if placement is allowed at this position
   */
  canPlaceAtPosition(position) {
    if (this.character?.weakness?.type === 'cannotPlaceAtEnds') {
      if (position === 0 || position === 9) return false;
    }
    return true;
  },

  /**
   * Get credit cap (returns Infinity if no cap)
   */
  getCreditCap() {
    if (this.character?.weakness?.type === 'creditCap') {
      return getAbilityParam(this.character.weakness, 'max', 15);
    }
    return Infinity;
  },

  /**
   * Get wormhole cap (returns Infinity if no cap)
   */
  getWormholeCap() {
    if (this.character?.weakness?.type === 'wormholeCap') {
      return getAbilityParam(this.character.weakness, 'max', 3);
    }
    return Infinity;
  },

  /**
   * Apply credit cap when modifying credits
   */
  modifyTimeCreditsWithCap(amount) {
    this.timeCredits += amount;
    const cap = this.getCreditCap();
    if (this.timeCredits > cap) {
      this.timeCredits = cap;
    }
  },

  /**
   * Apply wormhole cap when modifying wormholes
   */
  modifyWormholesWithCap(amount) {
    this.wormholes += amount;
    const cap = this.getWormholeCap();
    if (this.wormholes > cap) {
      this.wormholes = cap;
    }
  },

  /**
   * Get bonus credits from landing on bonus spot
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
  },

  /**
   * Get FP removal cost for removing enemy FP
   */
  getFPRemovalCost() {
    const baseCost = 10;

    if (this.character?.strength?.type === 'cheapFPRemoval') {
      return getAbilityParam(this.character.strength, 'cost', 5);
    }
    if (this.character?.weakness?.type === 'fpRemovalCost') {
      return getAbilityParam(this.character.weakness, 'cost', 12);
    }

    return baseCost;
  },

  /**
   * Get cost for enemy to remove YOUR FPs
   */
  getFPDefenseCost() {
    if (this.character?.strength?.type === 'fpRemovalCost') {
      return getAbilityParam(this.character.strength, 'cost', 15);
    }
    return 10; // Base cost
  },

  /**
   * Check if FP placement requires wormhole cost
   */
  doesFPCostWormhole() {
    return this.character?.weakness?.type === 'fpCostsWormhole';
  },

  /**
   * Check if wormhole creation is free
   */
  areWormholesFree() {
    return this.character?.special?.type === 'freeWormholes';
  },

  /**
   * Get proximity bonus for landing on same position as player
   */
  getProximityBonus() {
    if (this.character?.strength?.type === 'proximityBonus') {
      return getAbilityParam(this.character.strength, 'credits', 3);
    }
    if (this.character?.special?.type === 'huntBonus') {
      return getAbilityParam(this.character.special, 'credits', 5);
    }
    return 0;
  },

  /**
   * Get position toll (credits earned when other player lands on you)
   */
  getPositionToll() {
    if (this.character?.special?.type === 'positionToll') {
      return getAbilityParam(this.character.special, 'credits', 2);
    }
    return 0;
  },

  /**
   * Get credits to steal from enemy FP owner when landing on their FP
   */
  getStealOnEnemyFP() {
    if (this.character?.special?.type === 'stealOnEnemyFP') {
      return getAbilityParam(this.character.special, 'credits', 3);
    }
    return 0;
  },

  /**
   * Check if FPs are permanent (cannot be removed)
   */
  hasPermanentFPs() {
    return this.character?.strength?.type === 'permanentFPs';
  },

  /**
   * Check if can be attacked/stolen from
   */
  isImmuneToAttacks() {
    return this.character?.strength?.type === 'immuneToAttacks';
  },

  /**
   * Check if immune to credit loss effects
   */
  isImmuneToCreditLoss() {
    return this.character?.strength?.type === 'immuneToCreditLoss';
  },

  /**
   * Get FP income bonus (credits per FP on timeline)
   */
  getFPIncomeBonus(fpCount) {
    if (this.character?.special?.type === 'fpIncomeBonus') {
      const perFP = getAbilityParam(this.character.special, 'credits', 1);
      return fpCount * perFP;
    }
    return 0;
  },

  /**
   * Get passive income (credits for not spending resources)
   */
  getPassiveIncome(didSpend) {
    if (!didSpend && this.character?.special?.type === 'passiveIncome') {
      return getAbilityParam(this.character.special, 'credits', 5);
    }
    return 0;
  },

  /**
   * Check if card is banned for this character
   */
  isCardBanned(cardName) {
    if (this.character?.weakness?.type === 'cardBan') {
      const bannedCards = this.character.weakness.cards || [];
      return bannedCards.includes(cardName);
    }
    return false;
  },

  /**
   * Check if immune to specific card
   */
  isImmuneToCard(cardName) {
    if (this.character?.special?.type === 'cardImmunity' || this.character?.strength?.type === 'cardImmunity') {
      const ability = this.character.special?.type === 'cardImmunity' ? this.character.special : this.character.strength;
      const immuneCards = ability.cards || [];
      return immuneCards.includes(cardName);
    }
    return false;
  }
};

// Export for integration
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PlayerExtensions, getAbilityParam };
}
