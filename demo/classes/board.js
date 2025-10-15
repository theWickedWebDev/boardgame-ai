/**
 * Board class for Timeline Racing game
 * Manages the game board state: fixed points, player positions
 */

class Board {
  constructor() {
    this.timelines = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
    this.columns = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
    this.maxPosition = 20; // K = position 20

    // Fixed points placed on board
    this.fixedPoints = []; // [{ timeline, position, playerId }, ...]

    // Wormhole openings on board (permanent)
    this.wormholes = []; // [{ timeline, position, creatorId }, ...]

    // Time Machine location (null if not placed yet)
    this.timeMachine = null; // { timeline, position } or null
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

  // Serialization
  toJSON() {
    return {
      fixedPoints: [...this.fixedPoints],
      wormholes: [...this.wormholes],
      timeMachine: this.timeMachine
    };
  }

  static fromJSON(data) {
    const board = new Board();
    board.fixedPoints = data.fixedPoints || [];
    board.wormholes = data.wormholes || [];
    board.timeMachine = data.timeMachine || null;
    return board;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Board;
}
