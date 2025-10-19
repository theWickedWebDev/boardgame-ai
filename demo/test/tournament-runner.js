/**
 * Tournament Runner for Anchored in Time
 * Runs single-elimination bracket with 10-game matchups
 */

class TournamentRunner {
  constructor(characters, testRunner) {
    this.characters = characters; // All 29 characters
    this.testRunner = testRunner;
    this.bracket = [];
    this.results = [];
    this.currentRound = 0;
    this.currentMatchup = 0;
  }

  /**
   * Generate initial bracket with byes
   * Uses single-elimination format
   */
  generateBracket() {
    // Shuffle characters for random seeding
    const shuffled = [...this.characters].sort(() => Math.random() - 0.5);

    // Calculate bracket size (next power of 2)
    const bracketSize = Math.pow(2, Math.ceil(Math.log2(shuffled.length)));
    const numByes = bracketSize - shuffled.length;

    console.log(`[TOURNAMENT] ${shuffled.length} characters → ${bracketSize} bracket size → ${numByes} byes`);

    const round1 = [];

    // Add actual matchups (pair up non-bye characters)
    const numMatchups = Math.floor((shuffled.length - numByes) / 2);
    for (let i = 0; i < numMatchups * 2; i += 2) {
      round1.push({
        char1: shuffled[i],
        char2: shuffled[i + 1],
        char1Wins: 0,
        char2Wins: 0,
        games: [],
        winner: null
      });
    }

    // Add byes (automatic advancement for remaining characters)
    for (let i = numMatchups * 2; i < shuffled.length; i++) {
      round1.push({
        char1: shuffled[i],
        char2: null, // BYE
        char1Wins: 0,
        char2Wins: 0,
        games: [],
        winner: shuffled[i] // Auto-advance
      });
    }

    console.log(`[TOURNAMENT] Round 1: ${numMatchups} matchups + ${numByes} byes = ${round1.length} total`);

    this.bracket = [round1];
    return round1;
  }

  /**
   * Run a single matchup (10 games)
   * Returns aggregate statistics
   */
  async runMatchup(matchup, onUpdate) {
    const { char1, char2 } = matchup;

    // Handle byes
    if (!char2) {
      matchup.winner = char1;
      return matchup;
    }

    // Run 3 games (odd number ensures clear winner, faster testing)
    const NUM_GAMES = 3;
    const games = [];

    for (let i = 0; i < NUM_GAMES; i++) {
      if (onUpdate) {
        // Get current round size for round name
        const currentRound = this.bracket[this.currentRound];
        const roundName = currentRound ? this.getRoundName(currentRound.length) : 'Round 1';

        onUpdate({
          type: 'game_start',
          round: this.currentRound,
          matchup: this.currentMatchup,
          game: i + 1,
          totalGames: NUM_GAMES,
          char1: char1.name,
          char2: char2.name,
          roundName: roundName
        });
      }

      const result = await this.testRunner.runSingle1v1Game({
        visualMode: true,
        characters: [char1, char2],
        onUpdate: onUpdate ? () => onUpdate({ type: 'board_update' }) : null
      });

      games.push(result);

      // Track wins - Alice is always char1, Bob is always char2
      if (result.winner === 'Alice') {
        matchup.char1Wins++;
      } else if (result.winner === 'Bob') {
        matchup.char2Wins++;
      }
      // else it's a draw, don't count

      if (onUpdate) {
        onUpdate({
          type: 'game_complete',
          game: i + 1,
          winner: result.winner,
          char1Wins: matchup.char1Wins,
          char2Wins: matchup.char2Wins
        });
      }
    }

    matchup.games = games;

    // Determine winner
    if (matchup.char1Wins > matchup.char2Wins) {
      matchup.winner = char1;
    } else if (matchup.char2Wins > matchup.char1Wins) {
      matchup.winner = char2;
    } else {
      // Tie-breaker: Use simple coin flip for now (or first char wins)
      // TODO: Implement proper tie-breaking with FP stats
      matchup.winner = char1;
    }

    return matchup;
  }

  // Note: Tie-breaking simplified for now
  // Winner determined purely by win count in runMatchup()
  // If tied 5-5, char1 wins by default
  // TODO: Implement detailed tie-breaking with FP statistics from metrics

  /**
   * Generate next round from previous round winners
   */
  generateNextRound() {
    const previousRound = this.bracket[this.bracket.length - 1];
    const winners = previousRound.map(m => m.winner);

    // Validate all winners are set
    if (winners.some(w => !w)) {
      throw new Error('Cannot generate next round: some matchups have no winner');
    }

    if (winners.length === 1) {
      // Tournament complete
      return null;
    }

    const nextRound = [];
    for (let i = 0; i < winners.length; i += 2) {
      // Safety check for odd number of winners
      if (i + 1 >= winners.length) {
        console.warn(`Odd number of winners (${winners.length}), character ${winners[i].name} gets a bye`);
        nextRound.push({
          char1: winners[i],
          char2: null,
          char1Wins: 0,
          char2Wins: 0,
          games: [],
          winner: winners[i] // Auto-advance
        });
      } else {
        nextRound.push({
          char1: winners[i],
          char2: winners[i + 1],
          char1Wins: 0,
          char2Wins: 0,
          games: [],
          winner: null
        });
      }
    }

    this.bracket.push(nextRound);
    return nextRound;
  }

  /**
   * Run entire tournament
   */
  async runTournament(onUpdate) {
    // Generate initial bracket
    this.generateBracket();

    if (onUpdate) {
      onUpdate({
        type: 'tournament_start',
        totalRounds: Math.ceil(Math.log2(this.characters.length)),
        totalCharacters: this.characters.length
      });
    }

    // Run each round
    this.currentRound = 0;
    while (true) {
      const round = this.bracket[this.currentRound];

      if (onUpdate) {
        onUpdate({
          type: 'round_start',
          round: this.currentRound + 1,
          matchups: round.length,
          roundName: this.getRoundName(round.length)
        });
      }

      // Run each matchup in round
      this.currentMatchup = 0;
      for (const matchup of round) {
        await this.runMatchup(matchup, onUpdate);
        this.currentMatchup++;
      }

      if (onUpdate) {
        onUpdate({
          type: 'round_complete',
          round: this.currentRound + 1,
          roundName: this.getRoundName(round.length),
          winners: round.map(m => m.winner.name)
        });
      }

      // Generate next round
      const nextRound = this.generateNextRound();
      if (!nextRound) {
        // Tournament complete!
        const finalRound = this.bracket[this.bracket.length - 1];
        if (!finalRound || finalRound.length === 0) {
          throw new Error('Tournament ended but no final round exists');
        }
        const finalMatchup = finalRound[0];
        if (!finalMatchup || !finalMatchup.winner) {
          throw new Error('Tournament ended but champion has no winner set');
        }
        const champion = finalMatchup.winner;

        if (onUpdate) {
          onUpdate({
            type: 'tournament_complete',
            champion: champion.name,
            totalRounds: this.bracket.length
          });
        }

        break;
      }

      this.currentRound++;
    }

    return {
      bracket: this.bracket,
      champion: this.bracket[this.bracket.length - 1][0].winner
    };
  }

  /**
   * Get human-readable round name
   */
  getRoundName(matchupsRemaining) {
    switch (matchupsRemaining) {
      case 1: return 'Finals';
      case 2: return 'Semifinals';
      case 4: return 'Quarterfinals';
      case 8: return 'Round of 16';
      default: return `Round ${this.currentRound + 1}`;
    }
  }

  /**
   * Export tournament results to CSV
   */
  exportResults() {
    const lines = ['Round,Matchup,Character1,Character2,Char1Wins,Char2Wins,Winner'];

    for (let r = 0; r < this.bracket.length; r++) {
      const round = this.bracket[r];
      for (let m = 0; m < round.length; m++) {
        const matchup = round[m];
        lines.push([
          this.getRoundName(round.length),
          m + 1,
          matchup.char1.name,
          matchup.char2 ? matchup.char2.name : 'BYE',
          matchup.char1Wins,
          matchup.char2Wins,
          matchup.winner.name
        ].join(','));
      }
    }

    return lines.join('\n');
  }

  /**
   * Get tournament summary statistics
   */
  getSummary() {
    // Safely get champion
    let champion = null;
    if (this.bracket.length > 0) {
      const finalRound = this.bracket[this.bracket.length - 1];
      if (finalRound && finalRound.length > 0 && finalRound[0]) {
        champion = finalRound[0].winner;
      }
    }

    const summary = {
      totalRounds: this.bracket.length,
      totalMatchups: this.bracket.reduce((sum, round) => sum + round.length, 0),
      totalGames: this.bracket.reduce((sum, round) =>
        sum + round.reduce((s, m) => s + (m.games ? m.games.length : 0), 0), 0
      ),
      champion: champion,
      rounds: []
    };

    for (let r = 0; r < this.bracket.length; r++) {
      const round = this.bracket[r];
      summary.rounds.push({
        name: this.getRoundName(round.length),
        matchups: round.length,
        winners: round.map(m => m.winner ? m.winner.name : 'TBD')
      });
    }

    return summary;
  }
}

// Export for use in test harness
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TournamentRunner;
}
