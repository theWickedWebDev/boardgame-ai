/**
 * Player class for Anchored in Time game
 * Represents a single player with their position and resources
 */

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

    // Strength modifiers
    if (strength.type === 'startingCredits') {
      this.timeCredits = strength.value;
    } else if (strength.type === 'startingWormholes') {
      this.wormholes = strength.value;
    } else if (strength.type === 'startingFPs') {
      this.fixedPoints = strength.value;
    }

    // Weakness modifiers
    if (weakness.type === 'startingWormholes') {
      this.wormholes = weakness.value;
    } else if (weakness.type === 'startingDebt') {
      this.timeCredits = -weakness.value;
    } else if (weakness.type === 'startingResources') {
      if (weakness.credits !== undefined) this.timeCredits = weakness.credits;
      if (weakness.wormholes !== undefined) this.wormholes = weakness.wormholes;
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

    // Strength modifiers
    if (strength.type === 'diceModifier') {
      modifier += strength.value;
    } else if (strength.type === 'diceModifierConditional' && game) {
      if (strength.condition === 'assignedTimeline' && this.timeline === this.assignedTimeline) {
        modifier += strength.value;
      } else if (strength.condition === 'lastPlace') {
        if (game.isPlayerInLastPlace(this)) {
          modifier += strength.value;
        }
      } else if (strength.condition === 'firstPlace') {
        if (game.isPlayerInFirstPlace(this)) {
          modifier += strength.value;
        }
      }
    }

    // Weakness modifiers
    if (weakness.type === 'diceModifier') {
      modifier += weakness.value;
    } else if (weakness.type === 'diceModifierConditional' && game) {
      if (weakness.condition === 'otherTimelines' && this.timeline !== this.assignedTimeline) {
        modifier += weakness.value;
      } else if (weakness.condition === 'firstPlace') {
        if (game.isPlayerInFirstPlace(this)) {
          modifier += weakness.value;
        }
      } else if (weakness.condition === 'lastPlace') {
        if (game.isPlayerInLastPlace(this)) {
          modifier += weakness.value;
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

    // Check special immunity
    if (special.type === 'cardImmunity' && special.cards) {
      return special.cards.includes(cardName);
    }

    // Check card bans (cannot use card, effectively immune to using it)
    if (weakness.type === 'cardBan' && weakness.cards) {
      return weakness.cards.includes(cardName);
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

    if (strength.type === 'roll2PickHigher') return 'roll2PickHigher';
    if (strength.type === 'roll2Average') return 'roll2Average';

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
    if (strength.type === 'turnIncomeBonus') {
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
    if (strength.type === 'cheapFPRemoval') {
      return strength.value;
    }

    // Steam Baroness: Costs 12 credits
    if (weakness.type === 'fpRemovalCost') {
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
    if (strength.type === 'loopFPs') {
      return loopsCompleted * strength.value;
    }

    // Imhotep's Heir: Earn 1 FP every 2 loops
    if (weakness.type === 'slowFPGain') {
      const totalLoops = this.loopsCompleted + loopsCompleted;
      const fpsEarned = Math.floor(totalLoops / 2);
      const previousFPs = Math.floor(this.loopsCompleted / 2);
      return fpsEarned - previousFPs;
    }

    // The Astronomer: Can only place 1 FP per loop (cap it)
    if (weakness.type === 'fpPerLoopCap') {
      return Math.min(loopsCompleted, weakness.value);
    }

    return loopsCompleted; // Default: 1 FP per loop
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
