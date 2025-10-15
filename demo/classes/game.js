/**
 * Game class for Timeline Racing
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
    // First player to complete 3 loops triggers end game
    const winner = this.players.find(p => p.loopsCompleted >= 3);
    if (winner) {
      this.gameOver = true;
      this.winner = winner;
      return true;
    }
    return false;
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
