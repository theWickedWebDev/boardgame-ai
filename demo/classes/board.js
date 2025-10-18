/**
 * Board class for Anchored in Time game
 * Manages the game board state: fixed points, player positions
 */

class Board {
  constructor() {
    this.timelines = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    this.columns = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    this.maxPosition = 9; // 9 = position 9

    // Fixed points placed on board
    this.fixedPoints = []; // [{ timeline, position, playerId }, ...]

    // Wormhole openings on board (permanent)
    this.wormholes = []; // [{ timeline, position, creatorId }, ...]

    // Time Machine location (null if not placed yet)
    this.timeMachine = null; // { timeline, position } or null

    // Time Fragments on board (collectibles)
    this.timeFragments = []; // [{ timeline, position, id }, ...]
    this.totalFragments = 0; // Track how many fragments exist

    // Spot Bonuses - positions that award time credits when FP placed
    // Diamond/hourglass geometric pattern: 12 spots total
    this.bonusSpots = [
      { timeline: 'A', position: 5, credits: 5 },  // Center top
      { timeline: 'B', position: 3, credits: 3 },  // Middle ring
      { timeline: 'B', position: 7, credits: 3 },
      { timeline: 'C', position: 2, credits: 2 },  // Outer corners
      { timeline: 'C', position: 8, credits: 2 },
      { timeline: 'E', position: 1, credits: 3 },  // Middle ring
      { timeline: 'E', position: 9, credits: 3 },
      { timeline: 'F', position: 1, credits: 3 },  // Middle ring
      { timeline: 'F', position: 9, credits: 3 },
      { timeline: 'H', position: 2, credits: 2 },  // Outer corners
      { timeline: 'H', position: 8, credits: 2 },
      { timeline: 'I', position: 3, credits: 3 },  // Middle ring
      { timeline: 'I', position: 7, credits: 3 },
      { timeline: 'J', position: 5, credits: 5 }   // Center bottom
    ];
  }

  // Fixed points
  placeFixedPoint(timeline, position, playerId) {
    this.fixedPoints.push({ timeline, position, playerId });
  }

  hasFixedPoint(timeline, position) {
    return this.fixedPoints.some(fp => fp.timeline === timeline && fp.position === position);
  }

  getFixedPointsForPlayer(playerId) {
    return this.fixedPoints.filter(fp => fp.playerId === playerId);
  }

  removeFixedPoint(timeline, position) {
    this.fixedPoints = this.fixedPoints.filter(fp =>
      !(fp.timeline === timeline && fp.position === position)
    );
  }

  // Bonus spots
  getBonusSpot(timeline, position) {
    return this.bonusSpots.find(spot =>
      spot.timeline === timeline && spot.position === position
    );
  }

  hasBonusSpot(timeline, position) {
    return this.bonusSpots.some(spot =>
      spot.timeline === timeline && spot.position === position
    );
  }

  // Position helpers
  positionToColumn(position) {
    return this.columns[position];
  }

  columnToPosition(column) {
    return this.columns.indexOf(column);
  }

  isValidTimeline(timeline) {
    return this.timelines.includes(timeline);
  }

  isValidPosition(position) {
    return position >= 0 && position <= this.maxPosition;
  }

  // Get adjacent timeline (with wrapping)
  getAdjacentTimeline(timeline, direction) {
    const index = this.timelines.indexOf(timeline);
    if (index === -1) return null;

    let newIndex;
    if (direction === 'up') {
      newIndex = (index - 1 + this.timelines.length) % this.timelines.length;
    } else if (direction === 'down') {
      newIndex = (index + 1) % this.timelines.length;
    } else {
      return null;
    }

    return this.timelines[newIndex];
  }

  // Get all timelines at same position
  getTimelinesAtPosition(position, excludeTimeline = null) {
    return this.timelines.filter(t => t !== excludeTimeline);
  }

  // Wormholes
  placeWormhole(timeline, position, creatorId) {
    this.wormholes.push({ timeline, position, creatorId });
  }

  hasWormhole(timeline, position) {
    return this.wormholes.some(w => w.timeline === timeline && w.position === position);
  }

  getWormhole(timeline, position) {
    return this.wormholes.find(w => w.timeline === timeline && w.position === position);
  }

  removeWormhole(timeline, position) {
    this.wormholes = this.wormholes.filter(w =>
      !(w.timeline === timeline && w.position === position)
    );
  }

  // Time Machine
  placeTimeMachine(timeline, position) {
    this.timeMachine = { timeline, position };
  }

  hasTimeMachine(timeline, position) {
    return this.timeMachine &&
           this.timeMachine.timeline === timeline &&
           this.timeMachine.position === position;
  }

  removeTimeMachine() {
    this.timeMachine = null;
  }

  // Time Fragments
  placeTimeFragment(timeline, position, id) {
    this.timeFragments.push({ timeline, position, id });
    this.totalFragments++;
  }

  hasTimeFragment(timeline, position) {
    return this.timeFragments.some(tf => tf.timeline === timeline && tf.position === position);
  }

  getTimeFragment(timeline, position) {
    return this.timeFragments.find(tf => tf.timeline === timeline && tf.position === position);
  }

  removeTimeFragment(timeline, position) {
    this.timeFragments = this.timeFragments.filter(tf =>
      !(tf.timeline === timeline && tf.position === position)
    );
  }

  // Serialization
  toJSON() {
    return {
      fixedPoints: [...this.fixedPoints],
      wormholes: [...this.wormholes],
      timeMachine: this.timeMachine,
      timeFragments: [...this.timeFragments],
      totalFragments: this.totalFragments,
      bonusSpots: [...this.bonusSpots]
    };
  }

  static fromJSON(data) {
    const board = new Board();
    board.fixedPoints = data.fixedPoints || [];
    board.wormholes = data.wormholes || [];
    board.timeMachine = data.timeMachine || null;
    board.timeFragments = data.timeFragments || [];
    board.totalFragments = data.totalFragments || 0;
    board.bonusSpots = data.bonusSpots || board.bonusSpots; // Use default if not in data
    return board;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Board;
}
