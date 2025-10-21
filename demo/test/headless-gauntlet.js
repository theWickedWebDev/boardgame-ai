#!/usr/bin/env node
/**
 * Headless Gauntlet Runner for Anchored in Time
 * Runs one champion character vs all others in 1v1 matchups
 *
 * Usage:
 *   node headless-gauntlet.js --champion "Imhotep's Heir" --games 11 --output imhotep_gauntlet
 *   node headless-gauntlet.js --help
 */

const fs = require('fs');
const path = require('path');

// Import game classes
const { CHARACTERS } = require('../classes/character.js');
const Player = require('../classes/player.js');
const Board = require('../classes/board.js');
const Game = require('../classes/game.js');
const Deck = require('../classes/deck.js');

// Command-line argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    champion: "Imhotep's Heir",  // Champion to test
    games: 11,                    // Games per matchup
    output: `gauntlet_${new Date().toISOString().replace(/:/g, '-').split('.')[0]}`,
    help: false,
    paramOverrides: {
      strength: {},
      weakness: {},
      special: {}
    }
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--champion':
      case '-c':
        config.champion = args[++i];
        break;
      case '--games':
      case '-g':
        config.games = parseInt(args[++i]);
        break;
      case '--output':
      case '-o':
        config.output = args[++i];
        break;
      case '--strength-param':
        parseParamOverride(args[++i], config.paramOverrides.strength);
        break;
      case '--weakness-param':
        parseParamOverride(args[++i], config.paramOverrides.weakness);
        break;
      case '--special-param':
        parseParamOverride(args[++i], config.paramOverrides.special);
        break;
      case '--help':
      case '-h':
        config.help = true;
        break;
    }
  }

  return config;
}

// Parse parameter override like "count=1" into { count: 1 }
function parseParamOverride(paramString, targetObj) {
  const [key, value] = paramString.split('=');
  if (!key || value === undefined) {
    console.error(`Invalid param format: ${paramString}. Expected: key=value`);
    process.exit(1);
  }

  // Try to parse as number, otherwise keep as string
  const numValue = parseFloat(value);
  targetObj[key] = isNaN(numValue) ? value : numValue;
}

/**
 * Create a character variant with parameter overrides
 * Deep clones the base character and applies param changes
 */
function createCharacterVariant(baseCharacter, paramOverrides) {
  // Deep clone the character
  const variant = JSON.parse(JSON.stringify(baseCharacter));

  // Apply strength param overrides
  if (paramOverrides.strength && Object.keys(paramOverrides.strength).length > 0) {
    if (!variant.strength.params) variant.strength.params = {};
    Object.assign(variant.strength.params, paramOverrides.strength);
  }

  // Apply weakness param overrides
  if (paramOverrides.weakness && Object.keys(paramOverrides.weakness).length > 0) {
    if (!variant.weakness.params) variant.weakness.params = {};
    Object.assign(variant.weakness.params, paramOverrides.weakness);
  }

  // Apply special param overrides
  if (paramOverrides.special && Object.keys(paramOverrides.special).length > 0) {
    if (!variant.special.params) variant.special.params = {};
    Object.assign(variant.special.params, paramOverrides.special);
  }

  return variant;
}

function showHelp() {
  console.log(`
Headless Gauntlet Runner - Anchored in Time

Usage:
  node headless-gauntlet.js [options]

Options:
  -c, --champion <name>       Champion character name (default: "Imhotep's Heir")
  -g, --games <num>           Games per matchup (default: 11)
  -o, --output <name>         Output filename prefix (default: gauntlet_<timestamp>)
  --strength-param <key=val>  Override champion's strength param (e.g., count=1)
  --weakness-param <key=val>  Override champion's weakness param
  --special-param <key=val>   Override champion's special param
  -h, --help                  Show this help message

Examples:
  # Imhotep gauntlet (default)
  node headless-gauntlet.js

  # Test The Fire Keeper vs all
  node headless-gauntlet.js --champion "The Fire Keeper" --games 11

  # Quick test (5 games each)
  node headless-gauntlet.js --games 5 --output quick_test

  # Test Imhotep with 1 starting FP instead of 3
  node headless-gauntlet.js --champion "Imhotep's Heir" --strength-param count=1 --output imhotep_1fp

  # Test Grok with +2 dice bonus instead of +1
  node headless-gauntlet.js --champion "Grok the Swift" --strength-param bonus=2 --output grok_plus2

Parameter Overrides:
  Use --strength-param, --weakness-param, or --special-param to test character variants.
  Each param uses the format: key=value (e.g., count=1, bonus=2, credits=5)
  Refer to /demo/test/PARAMS_SYSTEM_DESIGN.md for param names per ability type.

Output:
  - <name>_games.csv       Turn-by-turn game data (all matchups)
  - <name>_summary.txt     Per-matchup win/loss records

Gauntlet Format:
  Champion plays 1v1 against each of the other 28 characters.
  Total games = 28 matchups × <games> per matchup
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
    console.log(`\n  ✓ Gauntlet complete in ${elapsed}s`);
  }
}

// Simplified game initialization
function initializeHeadlessGame(playerNames, startingPlayerIndex, characters) {
  const board = new Board();
  const deck = new Deck();
  const game = new Game();

  game.setBoard(board);
  game.setDeck(deck);

  playerNames.forEach((name, index) => {
    const character = characters[index];
    const startingTimeline = ['A', 'B', 'C', 'D'][index % 4];
    const player = new Player(index + 1, name, startingTimeline, character);

    player.applyCharacterStartingResources();
    player.assignedTimeline = startingTimeline;

    game.addPlayer(player);
  });

  game.currentPlayerIndex = startingPlayerIndex;

  return game;
}

// Simplified AI turn execution
function executeHeadlessAITurn(game) {
  const player = game.getCurrentPlayer();

  if (!player) {
    console.error('ERROR: getCurrentPlayer() returned undefined');
    return false;
  }

  // Draw card (if character allows)
  if (!player.character || (player.character.weakness && player.character.weakness.type !== 'cannotDrawCards')) {
    const card = game.deck.draw();
    game.lastCardDrawn = card ? card.name : 'No cards left';

    // Handle draw2ChooseOne (Steam Baroness)
    if (player.character?.special?.type === 'draw2ChooseOne' && game.deck.cards.length > 0) {
      game.deck.draw();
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
    if (player.position < 9) {
      player.position++;
    } else {
      player.position = 0;
      player.fixedPoints++;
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
    }
  }

  // Check win condition
  const won = game.checkWinCondition();

  if (!won) {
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
    executeHeadlessAITurn(game);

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
    winnerCharacter: game.winner && game.winner.character ? game.winner.character.name : 'None',
    turnCount,
    metrics
  };
}

// Run gauntlet
function runGauntlet(config) {
  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║          Headless Gauntlet Runner v1.0                    ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  // Find champion character
  const baseChampionChar = CHARACTERS.find(c => c.name === config.champion);
  if (!baseChampionChar) {
    console.error(`  ERROR: Champion "${config.champion}" not found!`);
    console.error(`  Available characters: ${CHARACTERS.map(c => c.name).join(', ')}`);
    process.exit(1);
  }

  // Apply parameter overrides if provided
  const championChar = createCharacterVariant(baseChampionChar, config.paramOverrides);

  // Get all opponent characters (everyone except champion)
  const opponents = CHARACTERS.filter(c => c.name !== config.champion);

  console.log(`  Champion: ${config.champion}`);

  // Display param overrides if any
  const hasOverrides = Object.values(config.paramOverrides).some(obj => Object.keys(obj).length > 0);
  if (hasOverrides) {
    console.log(`  Param Overrides:`);
    if (Object.keys(config.paramOverrides.strength).length > 0) {
      console.log(`    Strength: ${JSON.stringify(config.paramOverrides.strength)}`);
    }
    if (Object.keys(config.paramOverrides.weakness).length > 0) {
      console.log(`    Weakness: ${JSON.stringify(config.paramOverrides.weakness)}`);
    }
    if (Object.keys(config.paramOverrides.special).length > 0) {
      console.log(`    Special: ${JSON.stringify(config.paramOverrides.special)}`);
    }
  }

  console.log(`  Opponents: ${opponents.length} characters`);
  console.log(`  Games per matchup: ${config.games}`);
  console.log(`  Total games: ${opponents.length * config.games}`);
  console.log(`  Output prefix: ${config.output}\n`);

  console.log('  Starting gauntlet...\n');

  const totalGames = opponents.length * config.games;
  const progress = new ProgressReporter(totalGames);
  const allMetrics = [];
  const matchupResults = [];

  let gameId = 1;

  // Run each matchup
  opponents.forEach((opponent, matchupIndex) => {
    let championWins = 0;
    let opponentWins = 0;

    // Run games for this matchup
    for (let gameNum = 1; gameNum <= config.games; gameNum++) {
      const result = runHeadlessGame(championChar, opponent, gameId, progress);

      // Track winner
      if (result.winnerCharacter === config.champion) {
        championWins++;
      } else {
        opponentWins++;
      }

      // Collect metrics
      allMetrics.push(...result.metrics);

      gameId++;
    }

    // Record matchup result
    matchupResults.push({
      matchupId: matchupIndex + 1,
      champion: config.champion,
      opponent: opponent.name,
      championWins,
      opponentWins,
      winner: championWins > opponentWins ? config.champion : opponent.name
    });
  });

  progress.complete();

  // Save results
  saveResults(config, matchupResults, allMetrics);

  // Print summary
  printSummary(config, matchupResults);
}

// Save results to files
function saveResults(config, matchupResults, allMetrics) {
  const outputDir = path.join(__dirname, 'results');

  // Ensure directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save game data CSV
  const gamesFile = path.join(outputDir, `${config.output}_games.csv`);
  const gamesHeader = 'gameId,playerId,playerName,character,assignedTimeline,turn,credits,wormholes,fixedPoints,fixedPointsPlaced,fragments,diceRoll,cardDrawn,timeline,position\n';
  const gamesData = allMetrics.map(m =>
    `${m.gameId},${m.playerId},${m.playerName},"${m.character}",${m.assignedTimeline},${m.turn},${m.credits},${m.wormholes},${m.fixedPoints},${m.fixedPointsPlaced},${m.fragments},${m.diceRoll},"${m.cardDrawn}",${m.timeline},${m.position}`
  ).join('\n');

  fs.writeFileSync(gamesFile, gamesHeader + gamesData);
  console.log(`\n  ✓ Saved game data: ${gamesFile}`);

  // Save summary text
  const summaryFile = path.join(outputDir, `${config.output}_summary.txt`);
  const totalChampionWins = matchupResults.reduce((sum, m) => sum + m.championWins, 0);
  const totalOpponentWins = matchupResults.reduce((sum, m) => sum + m.opponentWins, 0);
  const totalGames = totalChampionWins + totalOpponentWins;
  const winRate = ((totalChampionWins / totalGames) * 100).toFixed(1);

  let summary = 'Gauntlet Results\n';
  summary += '================\n\n';
  summary += `Champion: ${config.champion}\n`;
  summary += `Total matchups: ${matchupResults.length}\n`;
  summary += `Total games: ${totalGames}\n`;
  summary += `Champion wins: ${totalChampionWins} (${winRate}%)\n`;
  summary += `Opponent wins: ${totalOpponentWins}\n\n`;

  summary += 'Per-Matchup Results:\n';
  summary += '--------------------\n';

  matchupResults.forEach(m => {
    const margin = `${m.championWins}-${m.opponentWins}`;
    const winner = m.championWins > m.opponentWins ? config.champion : m.opponent;
    summary += `  ${config.champion} vs ${m.opponent}: ${margin} → ${winner}\n`;
  });

  fs.writeFileSync(summaryFile, summary);
  console.log(`  ✓ Saved summary: ${summaryFile}`);
}

// Print summary to console
function printSummary(config, matchupResults) {
  const totalChampionWins = matchupResults.reduce((sum, m) => sum + m.championWins, 0);
  const totalOpponentWins = matchupResults.reduce((sum, m) => sum + m.opponentWins, 0);
  const totalGames = totalChampionWins + totalOpponentWins;
  const winRate = ((totalChampionWins / totalGames) * 100).toFixed(1);

  console.log('\n╔═══════════════════════════════════════════════════════════╗');
  console.log('║                  Gauntlet Summary                         ║');
  console.log('╚═══════════════════════════════════════════════════════════╝\n');

  console.log(`  Champion: ${config.champion}`);
  console.log(`  Win Rate: ${totalChampionWins}/${totalGames} (${winRate}%)\n`);

  // Find best and worst matchups
  matchupResults.sort((a, b) => b.championWins - a.championWins);

  console.log(`  Best Matchups (Champion dominated):`);
  matchupResults.slice(0, 5).forEach(m => {
    console.log(`    ${config.champion} ${m.championWins}-${m.opponentWins} ${m.opponent}`);
  });

  console.log(`\n  Worst Matchups (Champion struggled):`);
  matchupResults.slice(-5).reverse().forEach(m => {
    console.log(`    ${config.champion} ${m.championWins}-${m.opponentWins} ${m.opponent}`);
  });

  console.log('');
}

// Main
const config = parseArgs();

if (config.help) {
  showHelp();
  process.exit(0);
}

runGauntlet(config);
