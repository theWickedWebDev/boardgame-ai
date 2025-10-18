/**
 * Player class for Anchored in Time game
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

    // Win condition: each player must claim their assigned timeline
    this.assignedTimeline = null; // Set during game initialization

    // Resources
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

  // Movement
  moveForward(spaces = 1) {
    this.position += spaces;

    // Handle looping (10x10 grid: positions 0-9)
    if (this.position > 9) {
      const loopsGained = Math.floor(this.position / 10);
      this.position = this.position % 10;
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
