/**
 * Player class for Timeline Racing game
 * Represents a single player with their position and resources
 */

class Player {
  constructor(id, name, startingTimeline = 'E') {
    // Core identity
    this.id = id;
    this.name = name;

    // Position on board
    this.timeline = startingTimeline;
    this.position = 0; // 0-20 (0-9, then A=10, B=11, ... K=20)

    // Resources
    this.timeCredits = 15;
    this.wormholes = 10;
    this.fixedPoints = 0;

    // Progress
    this.loopsCompleted = 0;

    // Special abilities/states
    this.hasTimeMachine = false;

    // Wormhole state
    this.mustTraverseWormhole = false; // If true, next move must be through wormhole
  }

  // Movement
  moveForward(spaces = 1) {
    this.position += spaces;

    // Handle looping
    if (this.position > 20) {
      const loopsGained = Math.floor(this.position / 21);
      this.position = this.position % 21;
      this.loopsCompleted += loopsGained;
      this.fixedPoints += loopsGained;
      return {
        loopsGained,
        crossedFinishLine: true,
        finishLineTimeline: this.timeline
      };
    }

    return { loopsGained: 0, crossedFinishLine: false };
  }

  moveBackward(spaces = 1) {
    if (!this.hasTimeMachine) return false;

    this.position -= spaces;
    if (this.position < 0) {
      this.position = (this.position % 21) + 21;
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

  // Serialization
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      timeline: this.timeline,
      position: this.position,
      timeCredits: this.timeCredits,
      wormholes: this.wormholes,
      fixedPoints: this.fixedPoints,
      loopsCompleted: this.loopsCompleted,
      hasTimeMachine: this.hasTimeMachine,
      mustTraverseWormhole: this.mustTraverseWormhole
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
