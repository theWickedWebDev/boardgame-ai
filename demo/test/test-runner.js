/**
 * Test Runner for Anchored in Time
 * Orchestrates automated game execution and metrics collection
 */

class TestRunner {
  constructor() {
    this.metrics = new GameMetrics();
    this.currentGameId = 1;
    this.isRunning = false;
  }

  /**
   * Run a single 1v1 game
   * @param {Object} options - { visualMode: true/false, onUpdate: callback }
   * @returns {Promise<Object>} - Game results
   */
  async runSingle1v1Game(options = {}) {
    const { visualMode = true, onUpdate = null } = options;

    if (this.isRunning) {
      throw new Error('Test already running');
    }

    this.isRunning = true;

    try {
      // Initialize game with 2 AI players (1v1)
      const playerNames = ['Alice', 'Bob'];
      const game = initializeGame(playerNames);

      // Start metrics tracking
      this.metrics.startGame(this.currentGameId);

      // Add players to metrics
      game.players.forEach(player => {
        this.metrics.addPlayer({
          id: player.id,
          name: player.name,
          assignedTimeline: player.assignedTimeline
        });
      });

      let turnNumber = 0;
      const maxTurns = 200; // Safety limit to prevent infinite games

      // Game loop - run until someone wins or max turns
      while (!game.gameOver && turnNumber < maxTurns) {
        turnNumber++;

        const currentPlayer = game.getCurrentPlayer();

        // Capture state BEFORE turn
        const beforeState = {
          turn: turnNumber,
          credits: currentPlayer.timeCredits,
          wormholes: currentPlayer.wormholes,
          fixedPoints: currentPlayer.fixedPoints,
          fragments: currentPlayer.carriedFragments,
          timeline: currentPlayer.timeline,
          positionNum: currentPlayer.position,
          position: `${currentPlayer.timeline}-${currentPlayer.position}`,
          diceRoll: null,
          cardDrawn: null
        };

        // Execute AI turn
        await executeAITurn(onUpdate);

        // Capture state AFTER turn (including dice/card from turn)
        const afterState = {
          turn: turnNumber,
          credits: currentPlayer.timeCredits,
          wormholes: currentPlayer.wormholes,
          fixedPoints: currentPlayer.fixedPoints,
          fragments: currentPlayer.carriedFragments,
          timeline: currentPlayer.timeline,
          positionNum: currentPlayer.position,
          position: `${currentPlayer.timeline}-${currentPlayer.position}`,
          diceRoll: game.currentDiceRoll,
          cardDrawn: game.lastCardDrawn || 'Unknown' // We'll need to track this
        };

        // Record turn data
        this.metrics.recordTurn(currentPlayer.id, afterState);

        // Check if game ended
        if (game.gameOver) {
          break;
        }

        // Visual mode: Add delay to see what's happening
        if (visualMode) {
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }

      // End game metrics
      if (game.gameOver && game.winner) {
        this.metrics.endGame({
          winnerId: game.winner.id,
          winnerName: game.winner.name,
          turnCount: turnNumber
        });
      } else {
        // Max turns reached - call it a draw
        this.metrics.endGame({
          winnerId: game.players[0].id,
          winnerName: `Draw (max turns: ${maxTurns})`,
          turnCount: turnNumber
        });
      }

      this.currentGameId++;
      this.isRunning = false;

      return {
        success: true,
        gameId: this.currentGameId - 1,
        winner: game.winner ? game.winner.name : 'Draw',
        turnCount: turnNumber,
        summary: this.metrics.getSummary()
      };

    } catch (error) {
      this.isRunning = false;
      console.error('Test run error:', error);
      throw error;
    }
  }

  /**
   * Run multiple 1v1 games
   * @param {number} numGames - Number of games to run
   * @param {Object} options - { visualMode, onGameComplete callback }
   * @returns {Promise<Object>} - Aggregate results
   */
  async runMultiple1v1Games(numGames, options = {}) {
    const { visualMode = false, onGameComplete = null } = options;

    const results = [];

    for (let i = 0; i < numGames; i++) {
      const result = await this.runSingle1v1Game({ visualMode, onUpdate: null });
      results.push(result);

      if (onGameComplete) {
        onGameComplete(result, i + 1, numGames);
      }
    }

    return {
      success: true,
      gamesCompleted: numGames,
      summary: this.metrics.getSummary(),
      results: results
    };
  }

  /**
   * Get current metrics object
   * @returns {GameMetrics}
   */
  getMetrics() {
    return this.metrics;
  }

  /**
   * Download results as JSON
   */
  downloadJSON(filename) {
    this.metrics.downloadJSON(filename);
  }

  /**
   * Download results as CSV
   */
  downloadCSV(filename) {
    this.metrics.downloadCSV(filename);
  }

  /**
   * Reset all data
   */
  reset() {
    this.metrics.reset();
    this.currentGameId = 1;
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TestRunner;
}
