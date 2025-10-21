#!/usr/bin/env node
/**
 * Headless Tournament Runner for Anchored in Time
 * Runs automated tournaments without browser/UI for fast batch testing
 *
 * Usage:
 *   node headless-tournament.js --characters 29 --games 10 --output results
 *   node headless-tournament.js --characters 12 --games 3
 *   node headless-tournament.js --help
 */

const fs = require('fs');
const path = require('path');

// Import game classes (these should work without DOM)
const { CHARACTERS } = require('../classes/character.js');
const Player = require('../classes/player.js');
const Board = require('../classes/board.js');
const Game = require('../classes/game.js');
const Deck = require('../classes/deck.js');

// Seeded random number generator (for reproducible tournaments)
class SeededRandom {
  constructor(seed) {
    this.seed = seed;
  }

  next() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}

// Fisher-Yates shuffle with optional seed
function shuffleArray(array, seed = null) {
  const arr = [...array];
  const rng = seed !== null ? new SeededRandom(seed) : null;

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor((rng ? rng.next() : Math.random()) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr;
}

// Command-line argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    characters: 29,  // Number of characters to include (1-29)
    games: 3,        // Games per matchup
    output: `tournament_${new Date().toISOString().replace(/:/g, '-').split('.')[0]}`,
    seed: null,      // Random seed (null = use timestamp)
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--characters':
      case '-c':
        config.characters = parseInt(args[++i]);
        break;
      case '--games':
      case '-g':
        config.games = parseInt(args[++i]);
        break;
      case '--output':
      case '-o':
        config.output = args[++i];
        break;
      case '--seed':
      case '-s':
        config.seed = parseInt(args[++i]);
        break;
      case '--help':
      case '-h':
        config.help = true;
        break;
    }
  }

  return config;
}

function showHelp() {
  console.log(`
Headless Tournament Runner - Anchored in Time

Usage:
  node headless-tournament.js [options]

Options:
  -c, --characters <num>   Number of characters to include (1-29, default: 29)
  -g, --games <num>        Games per matchup (default: 3)
  -o, --output <name>      Output filename prefix (default: tournament_<timestamp>)
  -s, --seed <num>         Random seed for reproducible tournaments (default: random)
  -h, --help               Show this help message

Examples:
  # Full tournament with random matchups
  node headless-tournament.js

  # Quick test with first 12 characters, 5 games each
  node headless-tournament.js --characters 12 --games 5

  # Reproducible tournament (same matchups every time)
  node headless-tournament.js --seed 12345

  # Re-run exact same tournament for comparison
  node headless-tournament.js --seed 12345 --output retest

Output:
  - <name>_bracket.csv     Tournament bracket results
  - <name>_games.csv       Turn-by-turn game data
  - <name>_summary.txt     Tournament summary statistics

Seed:
  Use --seed for reproducible tournaments (same matchups every run).
  Without --seed, characters are shuffled randomly each time.
  Save the seed from output to reproduce exact tournament later.
`);
}

// Progress reporting
class ProgressReporter {
  constructor(totalGames) {
    this.totalGames = totalGames;
    this.completedGames = 0;
    this.startTime = Date.now();
  }

  gameComplete() {
    this.completedGames++;
    const percent = ((this.completedGames / this.totalGames) * 100).toFixed(1);
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(0);
    const rate = (this.completedGames / (elapsed / 60)).toFixed(1);

    process.stdout.write(`\r  Progress: ${this.completedGames}/${this.totalGames} games (${percent}%) | ${elapsed}s elapsed | ${rate} games/min`);
  }

  complete() {
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
    console.log(`\n  ✓ Tournament complete in ${elapsed}s`);
  }
}

// Simplified game initialization (no DOM dependencies)
function initializeHeadlessGame(playerNames, startingPlayerIndex, characters) {
  const board = new Board();
  const deck = new Deck();
  const game = new Game();

  // Set board and deck
  game.setBoard(board);
  game.setDeck(deck);

  // Create and add players
  playerNames.forEach((name, index) => {
    const character = characters[index];
    const startingTimeline = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'][index % 10];
    const player = new Player(index + 1, name, startingTimeline, character);

    // Apply character starting resources
    player.applyCharacterStartingResources();

    // Assign timeline for win condition
    player.assignedTimeline = startingTimeline;

    // Add to game
    game.addPlayer(player);
  });

  // Set starting player
  game.currentPlayerIndex = startingPlayerIndex;

  return game;
}

// Simplified AI turn execution (no DOM, no delays)
function executeHeadlessAITurn(game) {
  const player = game.getCurrentPlayer();

  if (!player) {
    console.error('ERROR: getCurrentPlayer() returned undefined');
    console.error('Game state:', {
      currentPlayerIndex: game.currentPlayerIndex,
      playerCount: game.players ? game.players.length : 0
    });
    return false;
  }

  // Draw card (if character allows)
  if (!player.character || (player.character.weakness && player.character.weakness.type !== 'cannotDrawCards')) {
    const card = game.deck.draw();
    game.lastCardDrawn = card ? card.name : 'No cards left';

    // Handle draw2ChooseOne (Steam Baroness)
    if (player.character?.special?.type === 'draw2ChooseOne' && game.deck.cards.length > 0) {
      game.deck.draw(); // Draw second card but don't use it
    }
  }

  // Award turn income
  const baseIncome = 1;
  const fpBonus = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;
  const totalIncome = baseIncome + fpBonus;
  player.modifyTimeCredits(totalIncome);

  // Roll dice
  const diceRoll = Math.floor(Math.random() * 6) + 1;
  game.currentDiceRoll = diceRoll;
  player.remainingMoves = diceRoll;

  // Execute moves (simplified - just move forward)
  while (player.remainingMoves > 0) {
    // Move forward
    if (player.position < 9) {
      player.position++;
    } else {
      // Wrap around (loop completion)
      player.position = 0;
      player.fixedPoints++;

      // Trigger incomeOnAnyLoop ability for all players (Nova Pioneer)
      game.players.forEach(p => {
        if (p.hasIncomeOnAnyLoop()) {
          const income = p.getIncomeOnAnyLoop();
          p.modifyTimeCreditsWithCap(income);
        }
      });
    }

    player.remainingMoves--;
  }

  // Place FP if on assigned timeline and have FPs available
  if (player.timeline === player.assignedTimeline && player.fixedPoints > 0) {
    const alreadyPlaced = game.board.fixedPoints.some(fp =>
      fp.playerId === player.id &&
      fp.timeline === player.timeline &&
      fp.position === player.position
    );

    if (!alreadyPlaced) {
      game.board.placeFixedPoint(player.timeline, player.position, player.id);
      player.fixedPoints--;

      // Check for bonus spot credit award
      const bonusSpot = game.board.getBonusSpot(player.timeline, player.position);
      if (bonusSpot) {
        const bonusCredits = player.getBonusSpotValue(bonusSpot.credits);
        player.modifyTimeCredits(bonusCredits);
      }

      // Trigger incomeOnAnyFP ability for all players (Stellar Shepherd)
      game.players.forEach(p => {
        if (p.hasIncomeOnAnyFP()) {
          const income = p.getIncomeOnAnyFP();
          p.modifyTimeCreditsWithCap(income);
        }
      });
    }
  }

  // Check win condition BEFORE next player
  const won = game.checkWinCondition();

  if (!won) {
    // Trigger universalIncome ability for all players (First Harvester)
    // This fires at the end of every player's turn
    game.players.forEach(p => {
      if (p.hasUniversalIncome()) {
        const income = p.getUniversalIncome();
        p.modifyTimeCreditsWithCap(income);
      }
    });

    // Next player
    game.nextPlayer();
  }

  return won;
}

// Run a single game headlessly
function runHeadlessGame(char1, char2, gameId, progress) {
  const playerNames = ['Alice', 'Bob'];
  const startingPlayerIndex = (gameId - 1) % 2; // Alternate starts

  const game = initializeHeadlessGame(playerNames, startingPlayerIndex, [char1, char2]);

  let turnCount = 0;
  const maxTurns = 200;
  const metrics = [];

  while (!game.gameOver && turnCount < maxTurns) {
    turnCount++;

    const currentPlayer = game.getCurrentPlayer();

    // Execute turn
    executeHeadlessAITurn(game);

    // Record metrics (simplified)
    const placedFPs = game.board.fixedPoints.filter(fp =>
      fp.playerId === currentPlayer.id && fp.timeline === currentPlayer.assignedTimeline
    ).length;

    metrics.push({
      gameId,
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      character: currentPlayer.character ? currentPlayer.character.name : 'None',
      assignedTimeline: currentPlayer.assignedTimeline,
      turn: turnCount,
      credits: currentPlayer.timeCredits,
      wormholes: currentPlayer.wormholes,
      fixedPoints: currentPlayer.fixedPoints,
      fixedPointsPlaced: placedFPs,
      fragments: currentPlayer.carriedFragments,
      diceRoll: game.currentDiceRoll,
      cardDrawn: game.lastCardDrawn || '',
      timeline: currentPlayer.timeline,
      position: `${currentPlayer.timeline}-${currentPlayer.position}`
    });
  }

  if (progress) progress.gameComplete();

  return {
    winner: game.winner ? game.winner.name : 'Draw',
    turnCount,
    metrics
  };
}

// Run tournament
function runTournament(config) {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║          Headless Tournament Runner v1.0                  ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  // Generate seed if not provided
  const seed = config.seed !== null ? config.seed : Date.now();

  // Shuffle characters for random matchups
  const selectedCharacters = shuffleArray(CHARACTERS.slice(0, config.characters), seed);

  console.log(`  Characters: ${config.characters}`);
  console.log(`  Games per matchup: ${config.games}`);
  console.log(`  Output prefix: ${config.output}`);
  console.log(`  Random seed: ${seed} ${config.seed === null ? '(random)' : '(fixed)'}\n`);

  // Generate bracket
  const bracketSize = Math.pow(2, Math.ceil(Math.log2(config.characters)));
  const byeCount = bracketSize - config.characters;

  console.log(`  Bracket: ${config.characters} characters + ${byeCount} byes = ${bracketSize} slots`);

  // Estimate total games
  const totalMatchups = bracketSize - 1; // Single elimination
  const totalGames = totalMatchups * config.games;
  console.log(`  Estimated games: ~${totalGames}\n`);

  console.log('  Starting tournament...\n');

  // Single-elimination bracket
  let bracket = [];
  let currentRound = [];

  // Generate initial bracket with byes
  const numMatchups = Math.floor((selectedCharacters.length - byeCount) / 2);
  for (let i = 0; i < numMatchups * 2; i += 2) {
    currentRound.push({
      char1: selectedCharacters[i],
      char2: selectedCharacters[i + 1],
      winner: null
    });
  }

  // Add byes (auto-advance remaining characters)
  for (let i = numMatchups * 2; i < selectedCharacters.length; i++) {
    currentRound.push({
      char1: selectedCharacters[i],
      char2: null, // BYE
      winner: selectedCharacters[i] // Auto-advance
    });
  }

  bracket.push(currentRound);

  // Calculate total games for progress bar
  const actualGames = (selectedCharacters.length - byeCount) * config.games / 2; // Round 1 games
  let totalRoundGames = actualGames;
  let tempRound = currentRound.filter(m => m.char2 !== null).length; // Actual matchups
  while (tempRound > 1) {
    tempRound = Math.floor(tempRound / 2);
    totalRoundGames += tempRound * config.games;
  }

  const progress = new ProgressReporter(Math.ceil(totalRoundGames));
  const allMetrics = [];
  const bracketResults = [];
  let gameId = 1;

  // Run tournament rounds
  let roundNumber = 1;
  while (currentRound.length > 0) {
    console.log(`\n  Round ${roundNumber} (${currentRound.filter(m => m.char2).length} matchups + ${currentRound.filter(m => !m.char2).length} byes):`);

    const winners = [];

    // Run all matchups in this round
    for (const matchup of currentRound) {
      // Handle byes
      if (!matchup.char2) {
        winners.push(matchup.winner);
        continue;
      }

      let char1Wins = 0;
      let char2Wins = 0;

      // Run N games for this matchup
      for (let g = 0; g < config.games; g++) {
        const result = runHeadlessGame(matchup.char1, matchup.char2, gameId++, progress);
        allMetrics.push(...result.metrics);

        if (result.winner === 'Alice') char1Wins++;
        else if (result.winner === 'Bob') char2Wins++;
      }

      // Determine winner
      const winner = char1Wins > char2Wins ? matchup.char1 : matchup.char2;
      matchup.winner = winner;
      winners.push(winner);

      // Record bracket result
      bracketResults.push({
        round: roundNumber,
        char1: matchup.char1.name,
        char2: matchup.char2.name,
        char1Wins,
        char2Wins,
        winner: winner.name
      });

      console.log(`    ${matchup.char1.name} vs ${matchup.char2.name}: ${char1Wins}-${char2Wins} → ${winner.name}`);
    }

    // Check if tournament is complete
    if (winners.length === 1) {
      console.log(`\n  🏆 Champion: ${winners[0].name}`);
      break;
    }

    // Generate next round
    const nextRound = [];
    for (let i = 0; i < winners.length; i += 2) {
      if (i + 1 >= winners.length) {
        // Odd number of winners - give bye
        nextRound.push({
          char1: winners[i],
          char2: null,
          winner: winners[i]
        });
      } else {
        nextRound.push({
          char1: winners[i],
          char2: winners[i + 1],
          winner: null
        });
      }
    }

    bracket.push(nextRound);
    currentRound = nextRound;
    roundNumber++;
  }

  progress.complete();

  // Export results
  exportResults(config.output, bracketResults, allMetrics);

  console.log(`\n  Tournament complete!`);
  console.log(`  Results saved to:`);
  console.log(`    - ${config.output}_bracket.csv`);
  console.log(`    - ${config.output}_games.csv`);
  console.log(`    - ${config.output}_summary.txt\n`);
}

// Export results to CSV files
function exportResults(prefix, bracketResults, allMetrics) {
  // Bracket CSV
  let bracketCSV = 'Round,Character1,Character2,Char1Wins,Char2Wins,Winner\n';
  bracketResults.forEach(result => {
    bracketCSV += `${result.round},${result.char1},${result.char2},${result.char1Wins},${result.char2Wins},${result.winner}\n`;
  });

  fs.writeFileSync(`${prefix}_bracket.csv`, bracketCSV);

  // Games CSV
  let gamesCSV = 'gameId,playerId,playerName,character,assignedTimeline,turn,credits,wormholes,fixedPoints,fixedPointsPlaced,fragments,diceRoll,cardDrawn,timeline,position\n';
  allMetrics.forEach(m => {
    gamesCSV += `${m.gameId},${m.playerId},${m.playerName},"${m.character}",${m.assignedTimeline},${m.turn},${m.credits},${m.wormholes},${m.fixedPoints},${m.fixedPointsPlaced},${m.fragments},${m.diceRoll},"${m.cardDrawn}",${m.timeline},${m.position}\n`;
  });

  fs.writeFileSync(`${prefix}_games.csv`, gamesCSV);

  // Summary TXT
  let summary = 'Tournament Summary\n';
  summary += '==================\n\n';
  summary += `Total matchups: ${bracketResults.length}\n`;
  summary += `Total games: ${allMetrics.filter((v, i, a) => a.findIndex(t => t.gameId === v.gameId) === i).length} games\n`;
  summary += `Total turns: ${allMetrics.length}\n\n`;

  // Group by round
  const rounds = {};
  bracketResults.forEach(result => {
    if (!rounds[result.round]) rounds[result.round] = [];
    rounds[result.round].push(result);
  });

  Object.keys(rounds).sort((a, b) => parseInt(a) - parseInt(b)).forEach(roundNum => {
    summary += `Round ${roundNum}:\n`;
    rounds[roundNum].forEach(result => {
      summary += `  ${result.char1} vs ${result.char2}: ${result.char1Wins}-${result.char2Wins} → ${result.winner}\n`;
    });
    summary += '\n';
  });

  fs.writeFileSync(`${prefix}_summary.txt`, summary);
}

// Main
const config = parseArgs();

if (config.help) {
  showHelp();
  process.exit(0);
}

// Validate config
if (config.characters < 2 || config.characters > 29) {
  console.error('Error: --characters must be between 2 and 29');
  process.exit(1);
}

if (config.games < 1 || config.games > 20) {
  console.error('Error: --games must be between 1 and 20');
  process.exit(1);
}

runTournament(config);
