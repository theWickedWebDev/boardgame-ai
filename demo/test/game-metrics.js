/**
 * Game Metrics Tracker for Anchored in Time
 * Captures all game data for analysis and balance testing
 */

class GameMetrics {
  constructor() {
    this.currentGame = null;
    this.games = []; // All completed games
  }

  /**
   * Start tracking a new game
   * @param {number} gameId - Unique game identifier
   */
  startGame(gameId) {
    this.currentGame = {
      gameId: gameId,
      timestamp: new Date().toISOString(),
      startTime: Date.now(),
      winner: null,
      turnCount: 0,
      players: []
    };
  }

  /**
   * Initialize player tracking for this game
   * @param {Object} playerData - { id, name, character, assignedTimeline }
   */
  addPlayer(playerData) {
    if (!this.currentGame) {
      throw new Error('No game started. Call startGame() first.');
    }

    this.currentGame.players.push({
      id: playerData.id,
      name: playerData.name,
      character: playerData.character || 'None',
      assignedTimeline: playerData.assignedTimeline,
      finalScore: null,
      turnHistory: []
    });
  }

  /**
   * Record turn data for a player
   * @param {number} playerId - Player ID
   * @param {Object} turnData - Turn snapshot
   */
  recordTurn(playerId, turnData) {
    if (!this.currentGame) return;

    const playerRecord = this.currentGame.players.find(p => p.id === playerId);
    if (!playerRecord) {
      console.error(`Player ${playerId} not found in game metrics`);
      return;
    }

    // Store turn snapshot
    playerRecord.turnHistory.push({
      turn: turnData.turn,
      credits: turnData.credits,
      wormholes: turnData.wormholes,
      fixedPoints: turnData.fixedPoints,
      fixedPointsPlaced: turnData.fixedPointsPlaced || 0, // Track FPs placed on assigned timeline
      fragments: turnData.fragments,
      diceRoll: turnData.diceRoll,
      cardDrawn: turnData.cardDrawn,
      position: turnData.position, // e.g., "C-5"
      timeline: turnData.timeline,
      positionNum: turnData.positionNum
    });
  }

  /**
   * End the current game and finalize data
   * @param {Object} gameEndData - { winnerId, winnerName, turnCount }
   */
  endGame(gameEndData) {
    if (!this.currentGame) return;

    this.currentGame.winner = {
      id: gameEndData.winnerId,
      name: gameEndData.winnerName
    };
    this.currentGame.turnCount = gameEndData.turnCount;
    this.currentGame.endTime = Date.now();
    this.currentGame.durationMs = this.currentGame.endTime - this.currentGame.startTime;

    // Store final scores for each player
    this.currentGame.players.forEach(player => {
      const lastTurn = player.turnHistory[player.turnHistory.length - 1];
      if (lastTurn) {
        player.finalScore = {
          fixedPoints: lastTurn.fixedPoints,
          credits: lastTurn.credits,
          // In current win condition, first to claim timeline wins
          // But we can still track potential score if using old system
          total: (lastTurn.fixedPoints * 3) + lastTurn.credits
        };
      }
    });

    // Move to completed games
    this.games.push(this.currentGame);
    this.currentGame = null;
  }

  /**
   * Get summary statistics across all games
   * @returns {Object} Summary stats
   */
  getSummary() {
    if (this.games.length === 0) {
      return { totalGames: 0, message: 'No games completed yet' };
    }

    const winCounts = {};
    let totalTurns = 0;
    let totalDuration = 0;

    this.games.forEach(game => {
      // Count wins
      const winnerId = game.winner.id;
      winCounts[winnerId] = (winCounts[winnerId] || 0) + 1;

      // Aggregate stats
      totalTurns += game.turnCount;
      totalDuration += game.durationMs;
    });

    // Calculate win rates
    const winRates = {};
    for (const playerId in winCounts) {
      winRates[playerId] = {
        wins: winCounts[playerId],
        winRate: (winCounts[playerId] / this.games.length * 100).toFixed(1) + '%'
      };
    }

    return {
      totalGames: this.games.length,
      winRates: winRates,
      avgTurnCount: (totalTurns / this.games.length).toFixed(1),
      avgDurationMs: (totalDuration / this.games.length).toFixed(0),
      avgDurationSec: (totalDuration / this.games.length / 1000).toFixed(1)
    };
  }

  /**
   * Export all data as JSON
   * @returns {string} JSON string
   */
  exportToJSON() {
    const exportData = {
      exported: new Date().toISOString(),
      totalGames: this.games.length,
      summary: this.getSummary(),
      games: this.games
    };

    return JSON.stringify(exportData, null, 2);
  }

  /**
   * Export all data as CSV (flattened format)
   * @returns {string} CSV string
   */
  exportToCSV() {
    const rows = [];

    // Header row
    rows.push('gameId,playerId,playerName,character,assignedTimeline,turn,credits,wormholes,fixedPoints,fixedPointsPlaced,fragments,diceRoll,cardDrawn,timeline,position');

    // Data rows - one row per player per turn
    this.games.forEach(game => {
      game.players.forEach(player => {
        player.turnHistory.forEach(turn => {
          const row = [
            game.gameId,
            player.id,
            player.name,
            `"${player.character}"`, // Quoted in case of commas
            player.assignedTimeline,
            turn.turn,
            turn.credits,
            turn.wormholes,
            turn.fixedPoints,
            turn.fixedPointsPlaced || 0,
            turn.fragments,
            turn.diceRoll,
            `"${turn.cardDrawn}"`, // Quoted in case of commas
            turn.timeline,
            turn.position
          ].join(',');
          rows.push(row);
        });
      });
    });

    return rows.join('\n');
  }

  /**
   * Save JSON to file (browser download)
   * @param {string} filename - Output filename
   */
  downloadJSON(filename) {
    const json = this.exportToJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `test_results_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Save CSV to file (browser download)
   * @param {string} filename - Output filename
   */
  downloadCSV(filename) {
    const csv = this.exportToCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `test_results_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Clear all data
   */
  reset() {
    this.currentGame = null;
    this.games = [];
  }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameMetrics;
}
