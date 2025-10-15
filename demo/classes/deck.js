/**
 * Deck class for Timeline Racing game
 * Manages the card deck: drawing, shuffling, discard pile
 */

class Deck {
  constructor(cards = []) {
    this.cards = [...cards]; // Draw pile
    this.discard = []; // Discard pile
  }

  shuffle() {
    // Fisher-Yates shuffle
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  draw() {
    if (this.cards.length === 0) {
      this.reshuffleDiscard();
    }

    if (this.cards.length === 0) {
      return null; // Deck exhausted
    }

    return this.cards.pop();
  }

  addToDiscard(card) {
    this.discard.push(card);
  }

  reshuffleDiscard() {
    if (this.discard.length === 0) return;

    this.cards = [...this.discard];
    this.discard = [];
    this.shuffle();
  }

  peek(count = 1) {
    const peekCount = Math.min(count, this.cards.length);
    return this.cards.slice(-peekCount).reverse();
  }

  reorderTop(cards) {
    // Remove the cards from deck
    const cardNames = cards.map(c => c.name);
    this.cards = this.cards.filter(c => !cardNames.includes(c.name));

    // Add them back in specified order (last card will be drawn first)
    this.cards.push(...cards.reverse());
  }

  size() {
    return this.cards.length;
  }

  discardSize() {
    return this.discard.length;
  }

  toJSON() {
    return {
      cards: this.cards.map(c => c.toJSON()),
      discard: this.discard.map(c => c.toJSON())
    };
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Deck;
}
