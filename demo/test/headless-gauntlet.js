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
const Card = require('../classes/card.js');

const TIMELINES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

// Command-line argument parsing
function parseArgs() {
  const args = process.argv.slice(2);
  const config = {
    champion: "Imhotep's Heir",  // Champion to test
    games: 11,                    // Games per matchup
    output: `gauntlet_${new Date().toISOString().replace(/:/g, '-').split('.')[0]}`,
    help: false,
    modifiers: {
      strength: null,  // null = no change, 0 = disable, +/-N = relative modifier
      weakness: null,
      special: null
    }
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    switch (arg) {
      case '--champion':
      case '-c':
        config.champion = args[++i];
        break;
      case '--games':
      case '-g':
        config.games = parseInt(args[++i], 10);
        break;
      case '--output':
      case '-o':
        config.output = args[++i];
        break;
      case '--strength':
        config.modifiers.strength = parseInt(args[++i], 10);
        break;
      case '--weakness':
        config.modifiers.weakness = parseInt(args[++i], 10);
        break;
      case '--special':
        config.modifiers.special = parseInt(args[++i], 10);
        break;
      case '--help':
      case '-h':
        config.help = true;
        break;
    }
  }

  return config;
}

/**
 * Apply a relative modifier to an ability
 *
 * @param {Object} ability - The ability object (strength/weakness/special)
 * @param {Number} modifier - The modifier to apply:
 *   - null = no change
 *   - 0 = disable ability entirely
 *   - +N = increase ability strength by N
 *   - -N = decrease ability strength by N
 * @returns {Object} - Modified ability (or null if disabled)
 */
function applyRelativeModifier(ability, modifier) {
  if (!ability) return null;
  if (modifier === null) return ability; // No change requested

  // Deep clone the ability
  const modified = JSON.parse(JSON.stringify(ability));

  // modifier=0 means disable the ability
  if (modifier === 0) {
    return null;
  }

  // For abilities with params, modify the primary numeric param
  if (modified.params) {
    const paramKeys = Object.keys(modified.params);
    if (paramKeys.length > 0) {
      const key = paramKeys[0];
      const baseValue = modified.params[key];
      modified.params[key] = baseValue + modifier;

      // Sync to value field if it exists
      if (modified.value !== undefined) {
        modified.value = modified.params[key];
      }
    }
  } else if (modified.value !== undefined) {
    // For legacy abilities with just a value field
    modified.value += modifier;
  }

  return modified;
}

/**
 * Create a character variant with modifiers applied
 */
function createCharacterVariant(baseCharacter, modifiers) {
  const variant = JSON.parse(JSON.stringify(baseCharacter));

  if (modifiers.strength !== null) {
    variant.strength = applyRelativeModifier(variant.strength, modifiers.strength);
  }
  if (modifiers.weakness !== null) {
    variant.weakness = applyRelativeModifier(variant.weakness, modifiers.weakness);
  }
  if (modifiers.special !== null) {
    variant.special = applyRelativeModifier(variant.special, modifiers.special);
  }

  return variant;
}

// Help text
function showHelp() {
  console.log(`
Headless Gauntlet Runner - Test one champion vs all other characters

USAGE:
  node headless-gauntlet.js [OPTIONS]

OPTIONS:
  --champion, -c <name>     Champion character to test (default: "Imhotep's Heir")
  --games, -g <number>      Games per matchup (default: 11)
  --output, -o <prefix>     Output filename prefix (default: gauntlet_<timestamp>)
  --strength <modifier>     Modify champion's strength ability
  --weakness <modifier>     Modify champion's weakness ability
  --special <modifier>      Modify champion's special ability
  --help, -h                Show this help

MODIFIERS:
  Modifiers adjust character abilities relative to their base values:

  • null    = No change (omit flag)
  • 0       = Disable ability entirely
  • +1      = Make ability stronger by 1 unit
  • -1      = Make ability weaker by 1 unit

  The game figures out what this means based on the ability type:
  - Starting resources: +1 = one more credit/wormhole/FP
  - Dice modifier: +1 = roll one higher
  - Turn income: +1 = earn one more credit per turn
  - Loop bonus: +1 = earn one more FP per loop

EXAMPLES:
  # Baseline test (no modifiers)
  node headless-gauntlet.js --champion "Imhotep's Heir" --games 11

  # Test weaker strength variant
  node headless-gauntlet.js --champion "Imhotep's Heir" --strength=-1 --games 11

  # Test with strength disabled entirely
  node headless-gauntlet.js --champion "Imhotep's Heir" --strength=0 --games 11

  # Test with weakness removed
  node headless-gauntlet.js --champion "Imhotep's Heir" --weakness=0 --games 11

OUTPUT FILES:
  <prefix>_games.csv       - Turn-by-turn data for all games
  <prefix>_summary.txt     - Human-readable summary with win rates

TOURNAMENT FORMAT:
  Gauntlet = Champion vs every other character (28 matchups)
  Each matchup plays <games> number of games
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

/**
 * Helper function to get ability parameter values
 */
function getAbilityParam(ability, paramName, fallback = 0) {
  if (!ability) return fallback;
  if (ability.params && paramName in ability.params) {
    return ability.params[paramName];
  }
  if ('value' in ability) {
    return ability.value;
  }
  if (paramName in ability) {
    return ability[paramName];
  }
  return fallback;
}

/**
 * Create the card deck
 */
function createCardDeck() {
  const cards = [];

  // TIME BOOST cards
  cards.push(new Card('Temporal Acceleration', '+2 moves', (game, player) => {
    player.moveBonus = (player.moveBonus || 0) + 2;
  }));
  cards.push(new Card('Quantum Leap', '+3 moves', (game, player) => {
    player.moveBonus = (player.moveBonus || 0) + 3;
  }));

  // TIME DRAG cards
  cards.push(new Card('Temporal Drag', '-1 move', (game, player) => {
    player.moveBonus = (player.moveBonus || 0) - 1;
  }));
  cards.push(new Card('Paradox Loop', 'Skip turn', (game, player) => {
    player._skipTurn = true;
  }));

  // WORMHOLE cards
  cards.push(new Card('Wormhole Discovery', '+2 wormholes', (game, player) => {
    player.modifyWormholesWithCap(2);
  }));
  cards.push(new Card('Spatial Rift', '+3 wormholes', (game, player) => {
    player.modifyWormholesWithCap(3);
  }));

  // CREDIT cards
  cards.push(new Card('Chrono Bonus', '+3 credits', (game, player) => {
    player.modifyTimeCreditsWithCap(3);
  }));
  cards.push(new Card('Time Tax', '-2 credits', (game, player) => {
    // Check if immune to credit loss
    if (!player.isImmuneToCreditLoss()) {
      player.modifyTimeCreditsWithCap(-2);
    }
  }));

  // FIXED POINT cards
  cards.push(new Card('Temporal Anchor', '+1 fixed point', (game, player) => {
    player.fixedPoints++;
  }));

  return cards;
}

/**
 * Initialize a game with full mechanics
 */
function initializeHeadlessGame(playerNames, startingPlayerIndex, characters) {
  const board = new Board();
  const game = new Game();

  game.setBoard(board);

  // Create players with characters
  const assignedTimelines = [];
  playerNames.forEach((name, index) => {
    const character = characters[index];
    const startingTimeline = TIMELINES[index % TIMELINES.length];
    assignedTimelines.push(startingTimeline);

    const player = new Player(index + 1, name, startingTimeline, character);
    player.assignedTimeline = startingTimeline;
    player.applyCharacterStartingResources();

    game.addPlayer(player);
  });

  // Place Time Fragments (one per player at column 7 on their assigned timeline)
  assignedTimelines.forEach((timeline, index) => {
    board.placeTimeFragment(timeline, 7, index + 1);
  });

  // Create and shuffle deck
  const cards = createCardDeck();
  const deck = new Deck(cards);
  deck.shuffle();
  game.setDeck(deck);

  game.currentPlayerIndex = startingPlayerIndex;

  return game;
}

/**
 * Execute one AI turn with full game mechanics
 */
function executeHeadlessAITurn(game) {
  const player = game.getCurrentPlayer();

  if (!player) {
    console.error('ERROR: getCurrentPlayer() returned undefined');
    return { won: false, diceRoll: 0, cardDrawn: 'Error: no player', movementActions: [], abilitiesActivated: [] };
  }

  // Track movement actions and abilities activated this turn
  const movementActions = [];
  const abilitiesActivated = [];

  // Check if player can draw cards (character ability)
  const cannotDraw = player.character?.weakness?.type === 'cannotDrawCards';
  let drawnCardName = 'No card drawn';

  // Check if cards are available (deck OR discard pile for reshuffling)
  const canDraw = !cannotDraw && (game.deck.cards.length > 0 || game.deck.discard.length > 0);

  if (canDraw) {
    const card = game.deck.draw();
    drawnCardName = card ? card.name : 'No cards left';

    if (card) {
      // Check if card is banned for this character
      const isBanned = player.isCardBanned(card.name);

      // Apply card effect (only if not banned)
      if (card.effect && !isBanned) {
        card.effect(game, player);
      }

      // Add to discard pile for reshuffling
      game.deck.addToDiscard(card);
    }

    // Handle draw2ChooseOne ability
    const canDrawSecond = game.deck.cards.length > 0 || game.deck.discard.length > 0;
    if (player.character?.special?.type === 'draw2ChooseOne' && canDrawSecond) {
      const secondCard = game.deck.draw();

      if (secondCard) {
        const secondBanned = player.isCardBanned(secondCard.name);

        // Apply second card effect (only if not banned)
        if (secondCard.effect && !secondBanned) {
          secondCard.effect(game, player);
        }

        // Add to discard pile
        game.deck.addToDiscard(secondCard);
      }
    }
  }

  game.lastCardDrawn = drawnCardName;

  // Check if turn should be skipped
  if (player._skipTurn) {
    player._skipTurn = false;
    game.nextPlayer();
    movementActions.push('skip');
    return { won: false, diceRoll: 0, cardDrawn: drawnCardName, movementActions, abilitiesActivated };
  }

  // Award turn income
  const baseIncome = 1;
  const fpBonus = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;

  // Apply turn income ability
  let turnIncomeBonus = 0;
  if (player.character) {
    const { strength, weakness, special } = player.character;
    if (strength?.type === 'turnIncome') {
      turnIncomeBonus += getAbilityParam(strength, 'bonus', 0);
      abilitiesActivated.push('turnIncome');
    }
    if (weakness?.type === 'turnIncome') {
      turnIncomeBonus += getAbilityParam(weakness, 'bonus', 0);
    }
  }

  // Add FP income bonus (credits per FP on assigned timeline)
  const fpsOnTimeline = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;
  const fpIncomeBonus = player.getFPIncomeBonus(fpsOnTimeline);
  if (fpIncomeBonus > 0) abilitiesActivated.push('fpIncome');

  const totalIncome = baseIncome + fpBonus + turnIncomeBonus + fpIncomeBonus;
  player.modifyTimeCreditsWithCap(totalIncome);

  // Roll dice with character modifiers
  let diceRoll = 0;
  const special = player.character?.special;
  const weakness = player.character?.weakness;

  // Handle special dice rolling abilities
  if (special?.type === 'roll2PickHigher') {
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;
    diceRoll = Math.max(roll1, roll2);
    abilitiesActivated.push('roll2PickHigher');
  } else if (special?.type === 'roll2Average') {
    const roll1 = Math.floor(Math.random() * 6) + 1;
    const roll2 = Math.floor(Math.random() * 6) + 1;

    // Quantum Chorus: Extreme roll lock
    if (weakness?.type === 'extremeRollLock' && (roll1 === 1 || roll1 === 6 || roll2 === 1 || roll2 === 6)) {
      // Must use the extreme roll
      diceRoll = (roll1 === 1 || roll1 === 6) ? roll1 : roll2;
      abilitiesActivated.push('extremeRollLock');
    } else {
      // Can choose best option
      const avg = Math.floor((roll1 + roll2) / 2);
      diceRoll = Math.max(roll1, roll2, avg);
    }
    abilitiesActivated.push('roll2Average');
  } else {
    diceRoll = Math.floor(Math.random() * 6) + 1;
  }

  // Check roll6Penalty (Ice Stalker)
  if (weakness?.type === 'roll6Penalty' && diceRoll === 6) {
    const maxMoves = getAbilityParam(weakness, 'maxMoves', 4);
    diceRoll = maxMoves;
    abilitiesActivated.push('roll6Penalty');
  }

  // Check loseOnOne (The Stone Shaper)
  if (weakness?.type === 'loseOnOne' && diceRoll === 1) {
    player._skipTurn = true;
    abilitiesActivated.push('loseOnOne');
    movementActions.push('skip');
    return { won: false, diceRoll: 1, cardDrawn: drawnCardName, movementActions, abilitiesActivated };
  }

  // Apply dice modifier from character
  const diceModifier = player.getDiceModifier(game);
  if (diceModifier !== 0) abilitiesActivated.push('diceModifier');
  diceRoll += diceModifier;

  // CRITICAL: Clamp dice roll to 1-6 range
  diceRoll = Math.max(1, Math.min(6, diceRoll));

  game.currentDiceRoll = diceRoll;

  // Apply move bonus from cards
  const moveBonus = player.moveBonus || 0;
  player.moveBonus = 0; // Reset for next turn
  player.directionLock = null; // Reset direction lock at start of turn
  player.remainingMoves = Math.max(0, diceRoll + moveBonus);

  // Execute AI moves
  while (player.remainingMoves > 0) {
    const moveResult = executeAIMove(game, player);
    if (!moveResult.moved) break;
    if (moveResult.action) movementActions.push(moveResult.action);
  }

  // Check win condition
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

    game.nextPlayer();
  }

  // Return turn data
  return {
    won,
    diceRoll,
    cardDrawn: drawnCardName,
    movementActions,
    abilitiesActivated
  };
}

/**
 * Execute one AI move decision (IMPROVED with strategic awareness)
 */
function executeAIMove(game, player) {
  const board = game.board;
  const onAssignedTimeline = player.timeline === player.assignedTimeline;

  // Calculate win condition progress
  const myProgress = board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;

  // Check if enemy FP is blocking us at current position
  const enemyFPHere = board.fixedPoints.find(fp =>
    fp.playerId !== player.id &&
    fp.timeline === player.timeline &&
    fp.position === player.position
  );

  // PRIORITY 1: Remove enemy FPs blocking our assigned timeline positions
  if (onAssignedTimeline && enemyFPHere) {
    const enemyOwner = game.players.find(p => p.id === enemyFPHere.playerId);
    const isPermanent = enemyOwner && enemyOwner.hasPermanentFPs();

    if (!isPermanent) {
      // Try fragment first (more efficient)
      if (player.carriedFragments > 0) {
        player.carriedFragments--;
        board.removeFixedPoint(player.timeline, player.position);
        player.remainingMoves--; // Consume move for removal
        return { moved: true, action: 'removal-fragment' };
      }
      // Fall back to credits if close to winning
      else if (myProgress >= 7 && player.timeCredits >= player.getFPRemovalCost()) {
        const cost = player.getFPRemovalCost();
        player.modifyTimeCreditsWithCap(-cost);
        board.removeFixedPoint(player.timeline, player.position);
        player.remainingMoves--;
        return { moved: true, action: 'removal-credits' };
      }
    }
  }

  // PRIORITY 2: Use Time Machine to fill gaps (HIGH VALUE - check before acquiring TM)
  if (onAssignedTimeline && player.hasTimeMachine && player.fixedPoints > 0 && player.directionLock !== 'right') {
    // Check if there are positions behind current position that WE haven't claimed
    for (let pos = player.position - 1; pos >= 0; pos--) {
      const myFPHere = board.fixedPoints.some(fp =>
        fp.timeline === player.timeline && fp.position === pos && fp.playerId === player.id
      );
      if (!myFPHere) {
        // Found a position we haven't claimed - move backward toward it
        const moved = movePlayerBackward(game, player);
        return { moved, action: 'backward' };
      }
    }
  }

  // PRIORITY 3: Navigate to Time Machine if we don't have it
  if (!player.hasTimeMachine && game.board.timeMachine !== null) {
    const tmTimeline = game.board.timeMachine.timeline;
    const tmPosition = game.board.timeMachine.position;

    // If we're on the TM's timeline, navigate to its position
    if (player.timeline === tmTimeline) {
      if (player.position < tmPosition && player.directionLock !== 'left') {
        const moved = movePlayerForward(game, player);
        return { moved, action: 'forward' };
      } else if (player.position > tmPosition && player.directionLock !== 'right') {
        const moved = movePlayerBackward(game, player);
        return { moved, action: 'backward' };
      }
    }
    // Navigate to time machine's timeline first (cross timelines)
    else if (player.wormholes > 0) {
      const currentIdx = TIMELINES.indexOf(player.timeline);
      const targetIdx = TIMELINES.indexOf(tmTimeline);
      if (currentIdx !== -1 && targetIdx !== -1) {
        const distance = Math.abs(targetIdx - currentIdx);
        const wrapDistance = TIMELINES.length - distance;
        // Choose shortest path (direct or wrap around)
        if (distance <= wrapDistance) {
          if (targetIdx > currentIdx) {
            const moved = movePlayerVertical(game, player, 'down');
            return { moved, action: 'vertical' };
          } else {
            const moved = movePlayerVertical(game, player, 'up');
            return { moved, action: 'vertical' };
          }
        } else {
          // Wrap around is shorter
          if (targetIdx > currentIdx) {
            const moved = movePlayerVertical(game, player, 'up');
            return { moved, action: 'vertical' };
          } else {
            const moved = movePlayerVertical(game, player, 'down');
            return { moved, action: 'vertical' };
          }
        }
      }
    }
  }

  // PRIORITY 4: Navigate to fragments if we need them for enemy FP removal
  const needsFragments = myProgress >= 5 && player.carriedFragments === 0;
  const fragmentPosition = 7; // Fragments at column 7

  if (needsFragments && onAssignedTimeline) {
    // Navigate to column 7 to collect fragment
    if (player.position < fragmentPosition && player.directionLock !== 'left') {
      const moved = movePlayerForward(game, player);
      return { moved, action: 'forward' };
    } else if (player.position > fragmentPosition && player.hasTimeMachine && player.directionLock !== 'right') {
      const moved = movePlayerBackward(game, player);
      return { moved, action: 'backward' };
    }
  }

  // PRIORITY 5: Place FP at current position if available
  const canPlaceFP = player.timeline === player.assignedTimeline &&
                     player.fixedPoints > 0 &&
                     !board.hasFixedPoint(player.timeline, player.position, player.id) &&
                     player.canPlaceAtPosition(player.position);

  if (canPlaceFP) {
    // Check if FP placement costs wormhole
    if (player.doesFPCostWormhole() && player.wormholes > 0) {
      player.modifyWormholesWithCap(-1);
      board.placeFixedPoint(player.timeline, player.position, player.id);
      player.fixedPoints--;
      player.remainingMoves--;

      // Check for bonus spot credit award
      const bonusSpot = board.getBonusSpot(player.timeline, player.position);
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

      return { moved: true, action: 'placement' };
    } else if (player.doesFPCostWormhole() && player.wormholes <= 0) {
      // Can't place FP - not enough wormholes, skip placement
    } else {
      // Place FP and consume move
      board.placeFixedPoint(player.timeline, player.position, player.id);
      player.fixedPoints--;
      player.remainingMoves--;

      // Check for bonus spot credit award
      const bonusSpot = board.getBonusSpot(player.timeline, player.position);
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

      return { moved: true, action: 'placement' };
    }
  }

  // PRIORITY 6: Navigate back to assigned timeline if off it
  if (!onAssignedTimeline) {
    const currentIdx = TIMELINES.indexOf(player.timeline);
    const targetIdx = TIMELINES.indexOf(player.assignedTimeline);

    if (currentIdx !== -1 && targetIdx !== -1) {
      const distance = Math.abs(targetIdx - currentIdx);
      const wrapDistance = TIMELINES.length - distance;

      // Choose shortest path
      if (distance <= wrapDistance) {
        if (targetIdx > currentIdx && player.wormholes > 0) {
          const moved = movePlayerVertical(game, player, 'down');
          return { moved, action: 'vertical' };
        } else if (player.wormholes > 0) {
          const moved = movePlayerVertical(game, player, 'up');
          return { moved, action: 'vertical' };
        }
      } else {
        if (targetIdx > currentIdx && player.wormholes > 0) {
          const moved = movePlayerVertical(game, player, 'up');
          return { moved, action: 'vertical' };
        } else if (player.wormholes > 0) {
          const moved = movePlayerVertical(game, player, 'down');
          return { moved, action: 'vertical' };
        }
      }
    }
  }

  // Default: Move forward
  const moved = movePlayerForward(game, player);
  return { moved, action: 'forward' };
}

/**
 * Move player forward
 */
function movePlayerForward(game, player) {
  const board = game.board;

  if (player.remainingMoves <= 0) return false;
  if (player.directionLock === 'left') return false;

  // Use Player's moveForward method
  const moveResult = player.moveForward(1);
  player.directionLock = 'right';
  player.remainingMoves--;

  // Spawn Time Machine on first loop completion
  if (moveResult.loopsGained > 0) {
    const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine);
    if (!board.timeMachine && !anyoneHasTimeMachine) {
      board.placeTimeMachine(player.timeline, 9);
    }

    // Trigger incomeOnAnyLoop ability for all players (Nova Pioneer)
    game.players.forEach(p => {
      if (p.hasIncomeOnAnyLoop()) {
        const income = p.getIncomeOnAnyLoop();
        p.modifyTimeCreditsWithCap(income);
      }
    });
  }

  // Check for Time Machine collection
  if (board.hasTimeMachine(player.timeline, player.position)) {
    player.hasTimeMachine = true;
    board.removeTimeMachine();
  }

  // Check for Time Fragment collection
  if (board.hasTimeFragment(player.timeline, player.position)) {
    // Check if character can pick up fragments (Paradox Weaver cannot)
    const canPickup = !player.character || player.character.weakness?.type !== 'cannotPickupFragments';

    if (canPickup) {
      player.carriedFragments++;
      board.removeTimeFragment(player.timeline, player.position);

      // Apply fragment pickup bonus if character has it (Nova Pioneer)
      if (player.character?.special?.type === 'fragmentBonus' || player.character?.special?.type === 'fragmentPickupBonus') {
        const bonus = getAbilityParam(player.character.special, 'credits', 5);
        player.modifyTimeCreditsWithCap(bonus);
      }
    }
  }

  // Check for landing on other players
  game.players.forEach(otherPlayer => {
    if (otherPlayer.id !== player.id &&
        otherPlayer.timeline === player.timeline &&
        otherPlayer.position === player.position) {

      // Check if other player is immune to attacks
      const immuneToAttacks = otherPlayer.isImmuneToAttacks();

      // STEAL FRAGMENTS (if not immune)
      if (!immuneToAttacks && otherPlayer.carriedFragments > 0) {
        const stolen = otherPlayer.carriedFragments;
        otherPlayer.carriedFragments = 0;
        player.carriedFragments += stolen;
      }

      // PROXIMITY BONUS (landing on same position as player)
      const proximityBonus = player.getProximityBonus();
      if (proximityBonus > 0) {
        player.modifyTimeCreditsWithCap(proximityBonus);
      }

      // POSITION TOLL (other player earns credits when you land on them)
      const toll = otherPlayer.getPositionToll();
      if (toll > 0 && !otherPlayer.isImmuneToAttacks()) {
        otherPlayer.modifyTimeCreditsWithCap(toll);
      }
    }
  });

  // Check for landing on enemy FP
  const enemyFP = board.fixedPoints.find(fp =>
    fp.playerId !== player.id &&
    fp.timeline === player.timeline &&
    fp.position === player.position
  );

  if (enemyFP) {
    // Steal credits from enemy FP owner (if ability exists)
    const stealAmount = player.getStealOnEnemyFP();
    if (stealAmount > 0) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      if (enemyPlayer && !enemyPlayer.isImmuneToCreditLoss()) {
        enemyPlayer.modifyTimeCreditsWithCap(-stealAmount);
        player.modifyTimeCreditsWithCap(stealAmount);
      }
    }

    // Enemy FP removal opportunity (only on assigned timeline)
    if (player.timeline === player.assignedTimeline) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      const isPermanent = enemyPlayer && enemyPlayer.hasPermanentFPs();

      if (!isPermanent) {
        // Decide whether to remove (prefer fragments over credits)
        if (player.carriedFragments > 0) {
          // Spend 1 fragment to remove
          player.carriedFragments--;
          board.removeFixedPoint(player.timeline, player.position);
        } else if (player.timeCredits >= player.getFPRemovalCost()) {
          // Spend credits to remove
          const cost = player.getFPRemovalCost();
          player.modifyTimeCreditsWithCap(-cost);
          board.removeFixedPoint(player.timeline, player.position);
        }
      }
    }
  }

  // Check for wormhole traversal
  if (board.hasWormhole(player.timeline, player.position)) {
    const wormhole = board.getWormhole(player.timeline, player.position);
    const isOwn = wormhole && wormhole.creatorId === player.id;
    const mustTraverse = !isOwn || player.character?.special?.type !== 'allWormholesOptional';

    if (mustTraverse) {
      const adjacent = board.getAdjacentTimeline(player.timeline, wormhole.direction || 'down');
      if (adjacent) {
        player.timeline = adjacent;
      }
    }
  }

  return true;
}

/**
 * Move player backward (requires Time Machine)
 */
function movePlayerBackward(game, player) {
  const board = game.board;

  if (player.remainingMoves <= 0) return false;
  if (!player.hasTimeMachine) return false;
  if (player.directionLock === 'right') return false;

  // Use Player's moveBackward method
  const success = player.moveBackward(1);
  if (!success) return false;

  player.directionLock = 'left';
  player.remainingMoves--;

  // Check for Time Fragment collection
  if (board.hasTimeFragment(player.timeline, player.position)) {
    const canPickup = !player.character || player.character.weakness?.type !== 'cannotPickupFragments';

    if (canPickup) {
      player.carriedFragments++;
      board.removeTimeFragment(player.timeline, player.position);

      if (player.character?.special?.type === 'fragmentBonus' || player.character?.special?.type === 'fragmentPickupBonus') {
        const bonus = getAbilityParam(player.character.special, 'credits', 5);
        player.modifyTimeCreditsWithCap(bonus);
      }
    }
  }

  // Check for landing on other players
  game.players.forEach(otherPlayer => {
    if (otherPlayer.id !== player.id &&
        otherPlayer.timeline === player.timeline &&
        otherPlayer.position === player.position) {

      // Check if other player is immune to attacks
      const immuneToAttacks = otherPlayer.isImmuneToAttacks();

      // STEAL FRAGMENTS (if not immune)
      if (!immuneToAttacks && otherPlayer.carriedFragments > 0) {
        const stolen = otherPlayer.carriedFragments;
        otherPlayer.carriedFragments = 0;
        player.carriedFragments += stolen;
      }

      // PROXIMITY BONUS (landing on same position as player)
      const proximityBonus = player.getProximityBonus();
      if (proximityBonus > 0) {
        player.modifyTimeCreditsWithCap(proximityBonus);
      }

      // POSITION TOLL (other player earns credits when you land on them)
      const toll = otherPlayer.getPositionToll();
      if (toll > 0 && !otherPlayer.isImmuneToAttacks()) {
        otherPlayer.modifyTimeCreditsWithCap(toll);
      }
    }
  });

  // Check for landing on enemy FP
  const enemyFP = board.fixedPoints.find(fp =>
    fp.playerId !== player.id &&
    fp.timeline === player.timeline &&
    fp.position === player.position
  );

  if (enemyFP) {
    // Steal credits from enemy FP owner (if ability exists)
    const stealAmount = player.getStealOnEnemyFP();
    if (stealAmount > 0) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      if (enemyPlayer && !enemyPlayer.isImmuneToCreditLoss()) {
        enemyPlayer.modifyTimeCreditsWithCap(-stealAmount);
        player.modifyTimeCreditsWithCap(stealAmount);
      }
    }

    // Enemy FP removal opportunity (only on assigned timeline)
    if (player.timeline === player.assignedTimeline) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      const isPermanent = enemyPlayer && enemyPlayer.hasPermanentFPs();

      if (!isPermanent) {
        // Decide whether to remove (prefer fragments over credits)
        if (player.carriedFragments > 0) {
          // Spend 1 fragment to remove
          player.carriedFragments--;
          board.removeFixedPoint(player.timeline, player.position);
        } else if (player.timeCredits >= player.getFPRemovalCost()) {
          // Spend credits to remove
          const cost = player.getFPRemovalCost();
          player.modifyTimeCreditsWithCap(-cost);
          board.removeFixedPoint(player.timeline, player.position);
        }
      }
    }
  }

  // Check for wormhole traversal
  if (board.hasWormhole(player.timeline, player.position)) {
    const wormhole = board.getWormhole(player.timeline, player.position);
    const isOwn = wormhole && wormhole.creatorId === player.id;
    const mustTraverse = !isOwn || player.character?.special?.type !== 'allWormholesOptional';

    if (mustTraverse) {
      const adjacent = board.getAdjacentTimeline(player.timeline, wormhole.direction || 'down');
      if (adjacent) {
        player.timeline = adjacent;
      }
    }
  }

  return true;
}

/**
 * Move player vertically (create/use wormhole)
 */
function movePlayerVertical(game, player, direction) {
  const board = game.board;

  if (player.remainingMoves <= 0) return false;
  if (player.wormholes <= 0) return false;

  // Check direction lock
  if (direction === 'up' && player.directionLock === 'down') return false;
  if (direction === 'down' && player.directionLock === 'up') return false;

  const targetTimeline = board.getAdjacentTimeline(player.timeline, direction);
  if (!targetTimeline) return false;

  // Create wormhole and traverse
  if (!board.hasWormhole(player.timeline, player.position)) {
    board.placeWormhole(player.timeline, player.position, direction, player.id);
  }

  player.timeline = targetTimeline;

  // Consume wormhole (unless free wormholes ability)
  if (!player.areWormholesFree()) {
    player.modifyWormholesWithCap(-1);
  }

  player.remainingMoves--;
  player.directionLock = direction;

  // Check for Time Fragment collection
  if (board.hasTimeFragment(player.timeline, player.position)) {
    const canPickup = !player.character || player.character.weakness?.type !== 'cannotPickupFragments';

    if (canPickup) {
      player.carriedFragments++;
      board.removeTimeFragment(player.timeline, player.position);

      if (player.character?.special?.type === 'fragmentBonus' || player.character?.special?.type === 'fragmentPickupBonus') {
        const bonus = getAbilityParam(player.character.special, 'credits', 5);
        player.modifyTimeCreditsWithCap(bonus);
      }
    }
  }

  // Check for landing on other players
  game.players.forEach(otherPlayer => {
    if (otherPlayer.id !== player.id &&
        otherPlayer.timeline === player.timeline &&
        otherPlayer.position === player.position) {

      // Check if other player is immune to attacks
      const immuneToAttacks = otherPlayer.isImmuneToAttacks();

      // STEAL FRAGMENTS (if not immune)
      if (!immuneToAttacks && otherPlayer.carriedFragments > 0) {
        const stolen = otherPlayer.carriedFragments;
        otherPlayer.carriedFragments = 0;
        player.carriedFragments += stolen;
      }

      // PROXIMITY BONUS (landing on same position as player)
      const proximityBonus = player.getProximityBonus();
      if (proximityBonus > 0) {
        player.modifyTimeCreditsWithCap(proximityBonus);
      }

      // POSITION TOLL (other player earns credits when you land on them)
      const toll = otherPlayer.getPositionToll();
      if (toll > 0 && !otherPlayer.isImmuneToAttacks()) {
        otherPlayer.modifyTimeCreditsWithCap(toll);
      }
    }
  });

  // Check for landing on enemy FP
  const enemyFP = board.fixedPoints.find(fp =>
    fp.playerId !== player.id &&
    fp.timeline === player.timeline &&
    fp.position === player.position
  );

  if (enemyFP) {
    // Steal credits from enemy FP owner (if ability exists)
    const stealAmount = player.getStealOnEnemyFP();
    if (stealAmount > 0) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      if (enemyPlayer && !enemyPlayer.isImmuneToCreditLoss()) {
        enemyPlayer.modifyTimeCreditsWithCap(-stealAmount);
        player.modifyTimeCreditsWithCap(stealAmount);
      }
    }

    // Enemy FP removal opportunity (only on assigned timeline)
    if (player.timeline === player.assignedTimeline) {
      const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
      const isPermanent = enemyPlayer && enemyPlayer.hasPermanentFPs();

      if (!isPermanent) {
        // Decide whether to remove (prefer fragments over credits)
        if (player.carriedFragments > 0) {
          // Spend 1 fragment to remove
          player.carriedFragments--;
          board.removeFixedPoint(player.timeline, player.position);
        } else if (player.timeCredits >= player.getFPRemovalCost()) {
          // Spend credits to remove
          const cost = player.getFPRemovalCost();
          player.modifyTimeCreditsWithCap(-cost);
          board.removeFixedPoint(player.timeline, player.position);
        }
      }
    }
  }

  // Check for wormhole traversal
  if (board.hasWormhole(player.timeline, player.position)) {
    const wormhole = board.getWormhole(player.timeline, player.position);
    const isOwn = wormhole && wormhole.creatorId === player.id;
    const mustTraverse = !isOwn || player.character?.special?.type !== 'allWormholesOptional';

    if (mustTraverse) {
      const adjacent = board.getAdjacentTimeline(player.timeline, wormhole.direction || 'down');
      if (adjacent) {
        player.timeline = adjacent;
      }
    }
  }

  return true;
}

/**
 * Run a single game headlessly
 */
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
    const currentPlayerId = currentPlayer.id;
    const currentPlayerName = currentPlayer.name;
    const currentCharacter = currentPlayer.character ? currentPlayer.character.name : 'None';
    const assignedTimeline = currentPlayer.assignedTimeline;

    // Capture state BEFORE turn for delta calculation
    const beforeCredits = currentPlayer.timeCredits;
    const beforeWormholes = currentPlayer.wormholes;
    const beforeFixedPoints = currentPlayer.fixedPoints;
    const beforeFragments = currentPlayer.carriedFragments;
    const beforePlacedFPs = game.board.fixedPoints.filter(fp =>
      fp.playerId === currentPlayerId && fp.timeline === assignedTimeline
    ).length;

    // Execute turn and capture return values
    const turnResult = executeHeadlessAITurn(game);
    const diceRollThisTurn = turnResult.diceRoll;
    const cardDrawnThisTurn = turnResult.cardDrawn;
    const movementActions = turnResult.movementActions || [];
    const abilitiesActivated = turnResult.abilitiesActivated || [];

    // Record metrics AFTER turn execution (so resources are updated)
    const placedFPs = game.board.fixedPoints.filter(fp =>
      fp.playerId === currentPlayerId && fp.timeline === assignedTimeline
    ).length;

    // Find player again in case game state changed
    const playerAfterTurn = game.players.find(p => p.id === currentPlayerId);

    // Calculate deltas
    const creditDelta = playerAfterTurn.timeCredits - beforeCredits;
    const wormholeDelta = playerAfterTurn.wormholes - beforeWormholes;
    const fpDelta = playerAfterTurn.fixedPoints - beforeFixedPoints;
    const fragmentDelta = playerAfterTurn.carriedFragments - beforeFragments;
    const fpPlacedDelta = placedFPs - beforePlacedFPs;

    // Serialize complete board state for perfect replay
    const boardWormholes = game.board.wormholes
      .map(w => `${w.timeline}-${w.position}-${w.creatorId}`)
      .join('|');

    const boardFixedPoints = game.board.fixedPoints
      .map(fp => `${fp.timeline}-${fp.position}-${fp.playerId}`)
      .join('|');

    const timeMachineLocation = game.board.timeMachine
      ? `${game.board.timeMachine.timeline}-${game.board.timeMachine.position}`
      : '';

    metrics.push({
      gameId,
      playerId: currentPlayerId,
      playerName: currentPlayerName,
      character: currentCharacter,
      assignedTimeline: assignedTimeline,
      turn: turnCount,
      credits: playerAfterTurn.timeCredits,
      wormholes: playerAfterTurn.wormholes,
      fixedPoints: playerAfterTurn.fixedPoints,
      fixedPointsPlaced: placedFPs,
      fragments: playerAfterTurn.carriedFragments,
      diceRoll: diceRollThisTurn,
      cardDrawn: cardDrawnThisTurn,
      timeline: playerAfterTurn.timeline,
      position: `${playerAfterTurn.timeline}-${playerAfterTurn.position}`,
      hasTimeMachine: playerAfterTurn.hasTimeMachine,
      loopsCompleted: playerAfterTurn.loopsCompleted,
      movementActions: movementActions.join('|'),
      creditDelta,
      wormholeDelta,
      fpDelta,
      fragmentDelta,
      fpPlacedDelta,
      abilitiesActivated: abilitiesActivated.join('|'),
      boardWormholes,
      boardFixedPoints,
      timeMachineLocation
    });

    if (game.gameOver) break;
  }

  if (progress) progress.gameComplete();

  return {
    gameId,
    turnCount,
    winner: game.winner ? game.winner.name : 'None',
    winnerCharacter: game.winner && game.winner.character ? game.winner.character.name : 'None',
    metrics
  };
}

/**
 * Run complete gauntlet
 */
function runGauntlet(champion, opponents, gamesPerMatchup, outputPrefix) {
  const totalGames = opponents.length * gamesPerMatchup;
  const progress = new ProgressReporter(totalGames);

  const allMetrics = [];
  const matchupResults = [];

  console.log(`\n🏆 Running gauntlet: ${champion.name} vs ${opponents.length} opponents`);
  console.log(`   ${gamesPerMatchup} games per matchup (${totalGames} total games)\n`);

  opponents.forEach((opponent, idx) => {
    const matchupWins = { champion: 0, opponent: 0 };

    for (let g = 1; g <= gamesPerMatchup; g++) {
      const gameId = (idx * gamesPerMatchup) + g;
      const result = runHeadlessGame(champion, opponent, gameId, progress);

      allMetrics.push(...result.metrics);

      if (result.winner === 'Alice') {
        matchupWins.champion++;
      } else if (result.winner === 'Bob') {
        matchupWins.opponent++;
      }
    }

    matchupResults.push({
      opponent: opponent.name,
      championWins: matchupWins.champion,
      opponentWins: matchupWins.opponent,
      winner: matchupWins.champion > matchupWins.opponent ? champion.name : opponent.name
    });
  });

  progress.complete();

  return { allMetrics, matchupResults };
}

/**
 * Generate CSV output
 */
function generateCSV(metrics, outputPath) {
  const header = 'gameId,playerId,playerName,character,assignedTimeline,turn,credits,wormholes,fixedPoints,fixedPointsPlaced,fragments,diceRoll,cardDrawn,timeline,position,hasTimeMachine,loopsCompleted,movementActions,creditDelta,wormholeDelta,fpDelta,fragmentDelta,fpPlacedDelta,abilitiesActivated,boardWormholes,boardFixedPoints,timeMachineLocation\n';
  const rows = metrics.map(m =>
    `${m.gameId},${m.playerId},${m.playerName},"${m.character}",${m.assignedTimeline},${m.turn},${m.credits},${m.wormholes},${m.fixedPoints},${m.fixedPointsPlaced},${m.fragments},${m.diceRoll},"${m.cardDrawn}",${m.timeline},${m.position},${m.hasTimeMachine},${m.loopsCompleted},"${m.movementActions}",${m.creditDelta},${m.wormholeDelta},${m.fpDelta},${m.fragmentDelta},${m.fpPlacedDelta},"${m.abilitiesActivated}","${m.boardWormholes}","${m.boardFixedPoints}","${m.timeMachineLocation}"`
  ).join('\n');

  fs.writeFileSync(outputPath, header + rows);
  console.log(`\n📊 CSV data saved: ${outputPath}`);
}

/**
 * Generate summary text
 */
function generateSummary(champion, matchupResults, outputPath) {
  let summary = 'Gauntlet Results\n';
  summary += '================\n\n';
  summary += `Champion: ${champion.name}\n`;
  summary += `Total Matchups: ${matchupResults.length}\n\n`;

  let totalWins = 0;
  let totalGames = 0;

  matchupResults.forEach(result => {
    totalWins += result.championWins;
    totalGames += result.championWins + result.opponentWins;

    summary += `${champion.name} vs ${result.opponent}: ${result.championWins}-${result.opponentWins}`;
    summary += result.championWins > result.opponentWins ? ' ✓\n' : '\n';
  });

  const winRate = ((totalWins / totalGames) * 100).toFixed(1);
  summary += `\nOverall: ${totalWins}/${totalGames} games won (${winRate}%)\n`;

  fs.writeFileSync(outputPath, summary);
  console.log(`📋 Summary saved: ${outputPath}`);
}

/**
 * Main execution
 */
function main() {
  const config = parseArgs();

  if (config.help) {
    showHelp();
    process.exit(0);
  }

  // Find champion character
  let championChar = CHARACTERS.find(c => c.name === config.champion);
  if (!championChar) {
    console.error(`ERROR: Champion "${config.champion}" not found`);
    process.exit(1);
  }

  // Apply modifiers if specified
  if (config.modifiers.strength !== null || config.modifiers.weakness !== null || config.modifiers.special !== null) {
    console.log(`\n🔧 Applying modifiers to ${championChar.name}:`);
    if (config.modifiers.strength !== null) console.log(`   Strength: ${config.modifiers.strength > 0 ? '+' : ''}${config.modifiers.strength}`);
    if (config.modifiers.weakness !== null) console.log(`   Weakness: ${config.modifiers.weakness > 0 ? '+' : ''}${config.modifiers.weakness}`);
    if (config.modifiers.special !== null) console.log(`   Special: ${config.modifiers.special > 0 ? '+' : ''}${config.modifiers.special}`);

    championChar = createCharacterVariant(championChar, config.modifiers);
  }

  // Get all opponents
  const opponents = CHARACTERS.filter(c => c.name !== config.champion);

  // Run gauntlet
  const { allMetrics, matchupResults } = runGauntlet(championChar, opponents, config.games, config.output);

  // Save results in subdirectory
  const outputDir = path.join(__dirname, 'results', 'runs', config.output);
  const csvPath = path.join(outputDir, `${config.output}_games.csv`);
  const summaryPath = path.join(outputDir, `${config.output}_summary.txt`);

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  generateCSV(allMetrics, csvPath);
  generateSummary(championChar, matchupResults, summaryPath);

  console.log('\n✅ Gauntlet complete!\n');
}

main();
