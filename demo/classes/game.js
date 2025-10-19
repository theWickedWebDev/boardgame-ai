/**
 * Game class for Anchored in Time
 * Main game state and turn management
 */

class Game {
  constructor() {
    this.board = null; // Board instance
    this.players = []; // Array of Player instances
    this.deck = null; // Deck instance

    // Turn state
    this.currentPlayerIndex = 0;
    this.currentDiceRoll = null;
    this.lastCardDrawn = null;
    this.movesRemaining = 0;
    this.turnPhase = 'start'; // 'start', 'drawCard', 'rollDice', 'moving', 'afterMove', 'end'

    // Game state
    this.gameOver = false;
    this.winner = null;

    // Special states
    this.hasTimeMachine = false; // Has anyone collected time machine?
    this.timeMachineHolder = null; // Player who has it

    // Event log
    this.log = [];
  }

  // Setup
  addPlayer(player) {
    this.players.push(player);
  }

  setBoard(board) {
    this.board = board;
  }

  setDeck(deck) {
    this.deck = deck;
  }

  // Turn management
  getCurrentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  nextPlayer() {
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.turnPhase = 'drawCard'; // Start turn with card draw
    this.currentDiceRoll = null;
    // Don't clear lastCardDrawn here - it needs to persist for metrics capture
    this.movesRemaining = 0;
  }

  setTurnPhase(phase) {
    this.turnPhase = phase;
  }

  // Actions
  drawCard() {
    if (!this.deck) return null;
    return this.deck.draw();
  }

  rollDice() {
    this.currentDiceRoll = Math.floor(Math.random() * 6) + 1;
    return this.currentDiceRoll;
  }

  setMovesRemaining(moves) {
    this.movesRemaining = moves;
  }

  decrementMovesRemaining() {
    this.movesRemaining = Math.max(0, this.movesRemaining - 1);
    return this.movesRemaining;
  }

  // Board interactions
  placeFixedPoint(timeline, position, playerId) {
    if (!this.board) return false;
    this.board.placeFixedPoint(timeline, position, playerId);
    return true;
  }

  // Player queries
  getPlayerById(id) {
    return this.players.find(p => p.id === id);
  }

  getPlayersAt(timeline, position) {
    return this.players.filter(p => p.isAt(timeline, position));
  }

  // Scoring
  calculateScores() {
    return this.players.map(player => {
      const placedFixedPoints = this.board.getFixedPointsForPlayer(player.id).length;
      const fpScore = placedFixedPoints * 3;
      const creditScore = player.timeCredits;
      return {
        playerId: player.id,
        playerName: player.name,
        fixedPointScore: fpScore,
        creditScore: creditScore,
        total: fpScore + creditScore
      };
    });
  }

  checkWinCondition() {
    // Check if any player has claimed all 10 positions on their assigned timeline
    for (const player of this.players) {
      if (!player.assignedTimeline) continue; // Skip if no assigned timeline

      // Check if player has their FP on all 10 positions (0-9) of their assigned timeline
      const playerFPs = this.board.fixedPoints.filter(fp =>
        fp.playerId === player.id && fp.timeline === player.assignedTimeline
      );

      // Check if all positions 0-9 are covered
      const positions = playerFPs.map(fp => fp.position);
      const hasAllPositions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].every(pos => positions.includes(pos));

      if (hasAllPositions) {
        this.gameOver = true;
        this.winner = player;
        return true;
      }
    }
    return false;
  }

  /**
   * Get player ranking based on FP placement progress
   * Returns array of players sorted by progress (most FPs placed = rank 1)
   * @returns {Array} - Players sorted by FP count on assigned timeline (descending)
   */
  getPlayerRankings() {
    return this.players.map(player => {
      const fpCount = this.board.fixedPoints.filter(fp =>
        fp.playerId === player.id && fp.timeline === player.assignedTimeline
      ).length;

      return {
        player: player,
        fpCount: fpCount,
        progress: (fpCount / 10) * 100 // Percentage toward win
      };
    }).sort((a, b) => b.fpCount - a.fpCount); // Descending order
  }

  /**
   * Check if player is in first place (most FPs placed on assigned timeline)
   * Ties count as both being in first place
   * @param {Player} player - Player to check
   * @returns {boolean}
   */
  isPlayerInFirstPlace(player) {
    const rankings = this.getPlayerRankings();
    if (rankings.length === 0) return false;

    const topCount = rankings[0].fpCount;
    const playerRanking = rankings.find(r => r.player.id === player.id);

    return playerRanking && playerRanking.fpCount === topCount;
  }

  /**
   * Check if player is in last place (fewest FPs placed on assigned timeline)
   * Ties count as both being in last place
   * @param {Player} player - Player to check
   * @returns {boolean}
   */
  isPlayerInLastPlace(player) {
    const rankings = this.getPlayerRankings();
    if (rankings.length === 0) return false;

    const bottomCount = rankings[rankings.length - 1].fpCount;
    const playerRanking = rankings.find(r => r.player.id === player.id);

    return playerRanking && playerRanking.fpCount === bottomCount;
  }

  // Logging
  addLog(message, highlight = false) {
    this.log.push({ message, highlight, timestamp: Date.now() });
  }

  getLog() {
    return this.log;
  }

  // Serialization
  toJSON() {
    return {
      board: this.board ? this.board.toJSON() : null,
      players: this.players.map(p => p.toJSON()),
      deck: this.deck ? this.deck.toJSON() : null,
      currentPlayerIndex: this.currentPlayerIndex,
      currentDiceRoll: this.currentDiceRoll,
      movesRemaining: this.movesRemaining,
      turnPhase: this.turnPhase,
      gameOver: this.gameOver,
      winner: this.winner ? this.winner.toJSON() : null,
      hasTimeMachine: this.hasTimeMachine,
      timeMachineHolder: this.timeMachineHolder,
      log: this.log
    };
  }

  static fromJSON(data) {
    const game = new Game();
    // This would require importing all classes to reconstruct
    // Implementation depends on your needs
    return game;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Game;
}
