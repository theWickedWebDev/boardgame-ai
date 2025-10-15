/**
 * Card class for Timeline Racing game
 * Represents individual cards with their effects
 */

class Card {
  constructor(name, description, effect, options = {}) {
    this.name = name;
    this.description = description;
    this.effect = effect; // Function that executes the card effect

    // Card type/category
    this.category = options.category || 'neutral'; // 'negative', 'positive', 'choice', 'silly', 'interactive'

    // Can this card be kept in hand?
    this.canKeep = options.canKeep || false;

    // Is this card instant (playable on other turns)?
    this.isInstant = options.isInstant || false;

    // Timing: when does this card execute?
    this.timing = options.timing || 'immediate'; // 'immediate', 'beforeRoll', 'afterRoll', 'afterMove'
  }

  execute(game, player) {
    if (typeof this.effect === 'function') {
      return this.effect(game, player);
    }
    return null;
  }

  toJSON() {
    return {
      name: this.name,
      description: this.description,
      category: this.category,
      canKeep: this.canKeep,
      isInstant: this.isInstant,
      timing: this.timing
    };
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Card;
}
