/**
 * Anchored in Time - Game Logic
 * All game state and logic - no DOM manipulation
 */

// Import classes (will need to be loaded via script tags in HTML)
// Assuming Player, Board, Game, Card, Deck are available globally

const TIMELINES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const COLUMNS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

// Global game instance
let game = null;

/**
 * Helper function to get ability parameter values
 * Checks params first, then falls back to value field, then to provided fallback
 *
 * @param {Object} ability - The ability object (strength/weakness/special)
 * @param {String} paramName - The parameter name to retrieve
 * @param {*} fallback - Default value if param doesn't exist
 * @returns {*} The parameter value
 */
function getAbilityParam(ability, paramName, fallback = 0) {
  if (!ability) return fallback;

  // Try params object first (new system)
  if (ability.params && paramName in ability.params) {
    return ability.params[paramName];
  }

  // Fall back to value field (legacy compatibility)
  if ('value' in ability) {
    return ability.value;
  }

  // Fall back to direct field access (for multi-param abilities)
  if (paramName in ability) {
    return ability[paramName];
  }

  return fallback;
}

/**
 * Create the card deck with all game cards
 */
function createCardDeck() {
  const cards = [];

  // TIME BOOST cards - gain extra moves (stored as bonus, applied after dice roll)
  cards.push(new Card('Temporal Acceleration', '+2 moves this turn', function(game, player) {
    if (!player.moveBonus) player.moveBonus = 0;
    player.moveBonus += 2;
    game.addLog(`${player.name} will gain +2 moves after rolling!`, true);
  }, { category: 'positive' }));

  cards.push(new Card('Quantum Leap', '+3 moves this turn', function(game, player) {
    if (!player.moveBonus) player.moveBonus = 0;
    player.moveBonus += 3;
    game.addLog(`${player.name} will gain +3 moves after rolling!`, true);
  }, { category: 'positive' }));

  // TIME DRAG cards - lose moves (stored as penalty, applied after dice roll)
  cards.push(new Card('Temporal Drag', '-1 move this turn', function(game, player) {
    if (!player.moveBonus) player.moveBonus = 0;
    player.moveBonus -= 1;
    game.addLog(`${player.name} will lose 1 move after rolling!`, true);
  }, { category: 'negative' }));

  cards.push(new Card('Paradox Loop', 'Skip your turn!', function(game, player) {
    game.addLog(`${player.name} caught in paradox! Turn skipped!`, true);
    // Mark that turn should be skipped
    player._skipTurn = true;
  }, { category: 'negative' }));

  // WORMHOLE cards - gain wormhole resources
  cards.push(new Card('Wormhole Discovery', 'Gain 2 wormholes', function(game, player) {
    player.modifyWormholes(2);
    game.addLog(`${player.name} discovered 2 wormholes!`, true);
  }, { category: 'positive' }));

  cards.push(new Card('Spatial Rift', 'Gain 3 wormholes', function(game, player) {
    player.modifyWormholes(3);
    game.addLog(`${player.name} found 3 wormholes!`, true);
  }, { category: 'positive' }));

  // TIME CREDIT cards - gain currency
  cards.push(new Card('Chrono Bonus', 'Gain 3 time credits', function(game, player) {
    player.modifyTimeCredits(3);
    game.addLog(`${player.name} gained 3 time credits!`, true);
  }, { category: 'positive' }));

  cards.push(new Card('Time Tax', 'Lose 2 time credits', function(game, player) {
    player.modifyTimeCredits(-2);
    game.addLog(`${player.name} lost 2 time credits!`, true);
  }, { category: 'negative' }));

  // TELEPORT cards - position changes
  cards.push(new Card('Timeline Jump', 'Move to adjacent timeline (random)', function(game, player) {
    const direction = Math.random() < 0.5 ? 'up' : 'down';
    const adjacentTimeline = game.board.getAdjacentTimeline(player.timeline, direction);
    player.setPosition(adjacentTimeline, player.position);
    game.addLog(`${player.name} jumped to ${adjacentTimeline}-${COLUMNS[player.position]}!`, true);
  }, { category: 'choice' }));

  cards.push(new Card('Forward Flash', 'Jump forward 3 spaces', function(game, player) {
    const moveResult = player.moveForward(3);
    game.addLog(`${player.name} flashed forward 3 spaces!`, true);

    // Check for loop completion
    if (moveResult.loopsGained > 0) {
      game.addLog(`${player.name} completed a loop from forward flash!`, true);
      // Place Time Machine ONLY if:
      // 1. It's not currently on the board (!game.board.timeMachine)
      // 2. No one has collected it yet (no player has hasTimeMachine)
      const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine);
      if (!game.board.timeMachine && !anyoneHasTimeMachine) {
        game.board.placeTimeMachine(moveResult.finishLineTimeline, 9);
        game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-9!`, true);
      }

      // Trigger incomeOnAnyLoop ability for all players (Nova Pioneer)
      game.players.forEach(p => {
        if (p.hasIncomeOnAnyLoop()) {
          const income = p.getIncomeOnAnyLoop();
          p.modifyTimeCreditsWithCap(income);
        }
      });
    }

    // Check if landed on Time Machine
    if (game.board.hasTimeMachine(player.timeline, player.position)) {
      player.hasTimeMachine = true;
      game.board.removeTimeMachine();
      game.addLog(`${player.name} collected the Time Machine!`, true);
      console.log('DEBUG: Time Machine collected! board.timeMachine is now:', game.board.timeMachine);
    }
  }, { category: 'positive' }));

  // INTERACTIVE cards - affect all players
  cards.push(new Card('Time Storm', 'All players move forward 1 (avoiding wormholes)', function(game, player) {
    game.players.forEach(p => {
      const oldPosition = p.position;
      const moveResult = p.moveForward(1);

      // Clear any wormhole flags - storm pushes through wormholes without interaction
      p.mustTraverseWormhole = false;

      game.addLog(`Time storm moved ${p.name} forward!`);

      // Check for loop completion
      if (moveResult.loopsGained > 0) {
        game.addLog(`${p.name} completed a loop from the time storm!`, true);
        // Place Time Machine ONLY if:
        // 1. It's not currently on the board (!game.board.timeMachine)
        // 2. No one has collected it yet (no player has hasTimeMachine)
        const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine);
        if (!game.board.timeMachine && !anyoneHasTimeMachine) {
          game.board.placeTimeMachine(moveResult.finishLineTimeline, 9);
          game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-9!`, true);
        }

        // Trigger incomeOnAnyLoop ability for all players (Nova Pioneer)
        game.players.forEach(plr => {
          if (plr.hasIncomeOnAnyLoop()) {
            const income = plr.getIncomeOnAnyLoop();
            plr.modifyTimeCreditsWithCap(income);
          }
        });
      }
    });
  }, { category: 'interactive' }));

  cards.push(new Card('Wormhole Collapse', 'Remove 1 random wormhole', function(game, player) {
    if (game.board.wormholes.length > 0) {
      const randomIdx = Math.floor(Math.random() * game.board.wormholes.length);
      const removed = game.board.wormholes.splice(randomIdx, 1)[0];
      game.addLog(`Wormhole at ${removed.timeline}-${COLUMNS[removed.position]} collapsed!`, true);
    } else {
      game.addLog(`No wormholes to collapse!`);
    }
  }, { category: 'negative' }));

  // FIXED POINT cards
  cards.push(new Card('Temporal Anchor', 'Gain 1 fixed point', function(game, player) {
    player.modifyFixedPoints(1);
    game.addLog(`${player.name} gained 1 fixed point!`, true);
  }, { category: 'positive' }));

  // TIME MACHINE THEFT card
  cards.push(new Card('Grand Theft Temporal', 'Steal the Time Machine from its holder!', function(game, player) {
    // Find who has the Time Machine
    const holder = game.players.find(p => p.hasTimeMachine && p.id !== player.id);

    if (holder) {
      holder.hasTimeMachine = false;
      player.hasTimeMachine = true;
      game.addLog(`${player.name} pulled off a heist and stole the Time Machine from ${holder.name}!`, true);
    } else if (player.hasTimeMachine) {
      game.addLog(`${player.name} already has the Time Machine! Card wasted.`);
    } else {
      game.addLog(`No one has the Time Machine to steal!`);
    }
  }, { category: 'interactive' }));

  // SILLY/FUN cards
  cards.push(new Card('Déjà Vu', 'Nothing happens... or did it?', function(game, player) {
    game.addLog(`${player.name} experienced déjà vu!`, true);
    setTimeout(() => {
      game.addLog(`${player.name} experienced déjà vu!`, true);
    }, 100);
  }, { category: 'silly' }));

  cards.push(new Card('Butterfly Effect', 'Roll the dice again', function(game, player) {
    const newRoll = game.rollDice();
    game.setMovesRemaining(newRoll);
    game.addLog(`${player.name} caused a butterfly effect! Rerolled: ${newRoll}`, true);
  }, { category: 'choice' }));

  return cards;
}

/**
 * Draw and execute a card for the current player
 * @param {number} forcedCardIndex - Optional: force a specific card by index from the original deck
 */
function drawCard(forcedCardIndex = null) {
  const player = game.getCurrentPlayer();

  // Turn-based credit income: 1 base + 1 per owned FP on assigned timeline + character bonus
  const ownedFPs = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;
  const characterBonus = player.getTurnIncomeBonus();
  const creditIncome = 1 + ownedFPs + characterBonus;
  player.modifyTimeCredits(creditIncome);

  if (characterBonus > 0) {
    game.addLog(`💰 ${player.name} earned ${creditIncome} credits (1 base + ${ownedFPs} FP + ${characterBonus} ${player.character.name})`, true);
  } else if (ownedFPs > 0) {
    game.addLog(`💰 ${player.name} earned ${creditIncome} credits (1 base + ${ownedFPs} FP bonus)`, true);
  } else {
    game.addLog(`💰 ${player.name} earned ${creditIncome} credit (turn income)`, true);
  }

  if (typeof logDebug !== 'undefined') {
    logDebug(`[INCOME] ${player.name} +${creditIncome} credits | Total: ${player.timeCredits}`);
  }

  // Check if character cannot draw cards (Inspector Paradox)
  if (player.character && player.character.weakness.type === 'cannotDrawCards') {
    game.addLog(`${player.name} cannot draw cards (${player.character.name})`, true);

    // Inspector Paradox: See all opponents' cards instead
    if (player.character.strength.type === 'seeAllCards') {
      // In automated testing, this is passive (AI would know this info)
      // Just log it for transparency
      game.addLog(`${player.name} sees all opponent cards (passive)`, true);
    }

    // Skip card draw, advance to roll dice phase
    game.lastCardDrawn = 'No card drawn';
    game.setTurnPhase('rollDice');
    return {
      success: true,
      card: null,
      player: player,
      noCardDrawn: true
    };
  }

  let card;
  if (forcedCardIndex !== null) {
    // For debugging - get the card directly from the master list
    const allCards = createCardDeck();
    card = allCards[forcedCardIndex];
    if (!card) {
      game.addLog(`Invalid card index: ${forcedCardIndex}`);
      return { success: false, reason: 'Invalid card index' };
    }
    game.addLog(`${player.name} forced draw: ${card.name}`, true);
  } else {
    // Check for draw2ChooseOne ability (Steam Baroness)
    if (player.character && player.character.special.type === 'draw2ChooseOne') {
      const card1 = game.drawCard();
      const card2 = game.drawCard();

      if (!card1 || !card2) {
        game.addLog(`Deck low! Drew ${card1 ? 1 : 0} card(s).`);
        card = card1 || card2;
      } else {
        game.addLog(`${player.name} drew 2 cards (${player.character.name})`, true);

        // AI Decision: Choose card that helps win condition
        // Prioritize: Movement cards > Resource cards > Other
        const scoreCard = (c) => {
          // Prioritize movement cards
          if (c.name.includes('Boost') || c.name.includes('Flash') || c.name.includes('Acceleration')) return 3;
          // Then resource gain
          if (c.name.includes('Credit') && c.description.includes('Gain')) return 2;
          if (c.name.includes('Wormhole') && c.description.includes('Gain')) return 2;
          if (c.name.includes('Anchor')) return 2; // Gain FP
          // Everything else
          return 1;
        };

        const score1 = scoreCard(card1);
        const score2 = scoreCard(card2);

        // Pick the better card
        card = score1 >= score2 ? card1 : card2;
        const discarded = score1 >= score2 ? card2 : card1;

        game.addLog(`→ Chose: ${card.name}, discarded: ${discarded.name}`, true);

        // Discard the unchosen card immediately
        game.deck.addToDiscard(discarded);
      }
    } else {
      // Normal draw from deck
      card = game.drawCard();
      if (!card) {
        game.addLog(`Deck is empty! No card drawn.`);
        return { success: false, reason: 'Deck empty' };
      }
      game.addLog(`${player.name} drew: ${card.name}`, true);
    }
  }

  game.addLog(`→ ${card.description}`);

  // Track the card for metrics
  game.lastCardDrawn = card.name;

  // Execute the card effect
  card.execute(game, player);

  // Add to discard pile (only if not forced - we don't want to modify deck state for debug draws)
  if (forcedCardIndex === null) {
    game.deck.addToDiscard(card);
  }

  // Check if turn should be skipped
  if (player._skipTurn) {
    player._skipTurn = false; // Clear the flag
    const endResult = endTurn();
    return {
      success: true,
      card: card,
      player: player,
      turnSkipped: true,
      endTurnResult: endResult
    };
  }

  // After drawing card, advance to roll dice phase
  game.setTurnPhase('rollDice');

  return {
    success: true,
    card: card,
    player: player
  };
}

/**
 * Initialize a new game
 */
function initializeGame(playerNames = ['Alice', 'Bob', 'Carol', 'Diana'], startingPlayerIndex = 0, characters = []) {
  game = new Game();

  // Set starting player (for alternating in tests)
  game.currentPlayerIndex = startingPlayerIndex;

  // Create board
  const board = new Board();
  game.setBoard(board);

  // Randomly assign timelines to players (each gets unique timeline)
  const availableTimelines = [...TIMELINES]; // Copy all timelines
  const shuffledTimelines = availableTimelines.sort(() => Math.random() - 0.5);
  const assignedTimelines = shuffledTimelines.slice(0, playerNames.length); // Take first N timelines

  // Create players dynamically based on playerNames array
  playerNames.forEach((name, index) => {
    const character = characters[index] || null; // Assign character if provided
    const player = new Player(index + 1, name, assignedTimelines[index], character);
    player.position = 0; // Start at beginning
    player.assignedTimeline = assignedTimelines[index]; // Must claim this timeline to win
    player.timeCredits = 0; // Will be overridden by character starting resources
    player.wormholes = 4; // Will be overridden by character starting resources
    player.fixedPoints = 0; // Will be overridden by character starting resources
    player.isAI = (index > 0); // First player is manual, rest are AI

    // Apply character starting resources
    player.applyCharacterStartingResources();

    game.addPlayer(player);
  });

  // Log the assigned timelines
  game.addLog(`Timeline assignments: ${playerNames.map((name, i) => `${name}=${assignedTimelines[i]}`).join(', ')}`, true);
  game.addLog('All players start at position 0 with no resources. Earn credits each turn!', true);

  // Place Time Fragments on board (1 per assigned timeline at column 7)
  // Creates vertical line of fragments that players must collect
  assignedTimelines.forEach((timeline, index) => {
    board.placeTimeFragment(timeline, 7, index + 1);
  });
  if (typeof logDebug !== 'undefined') {
    logDebug(`[INIT] Placed ${assignedTimelines.length} time fragments at column 7 on assigned timelines`);
  }

  // Create deck with cards
  const cards = createCardDeck();
  const deck = new Deck(cards);
  deck.shuffle();
  game.setDeck(deck);

  game.addLog('Game initialized with preset scenario!');
  game.setTurnPhase('drawCard');

  // Initialize path tracking for first player
  game.getCurrentPlayer().pathThisTurn = [{ timeline: game.getCurrentPlayer().timeline, position: game.getCurrentPlayer().position }];

  return game;
}

/**
 * Roll the dice for current player
 * @param {number} forcedRoll - Optional: force a specific roll (1-6)
 */
function rollDice(forcedRoll = null) {
  const player = game.getCurrentPlayer();

  // Check for special dice rolling abilities
  const specialRollType = player.getSpecialDiceRollType();
  let roll = forcedRoll !== null ? forcedRoll : game.rollDice();

  if (specialRollType && forcedRoll === null) {
    // Roll 2 dice for special abilities
    const roll1 = game.rollDice();
    const roll2 = game.rollDice();

    if (specialRollType === 'roll2PickHigher') {
      // Neon Flash: Pick higher
      roll = Math.max(roll1, roll2);
      game.addLog(`${player.name} rolled ${roll1} and ${roll2}, chose ${roll} (${player.character.name})`, true);
    } else if (specialRollType === 'roll2Average') {
      // Quantum Chorus: Can use either or average
      const avg = Math.floor((roll1 + roll2) / 2);

      // Check for extreme roll lock
      if (player.character.weakness.type === 'extremeRollLock' && (roll1 === 1 || roll1 === 6 || roll2 === 1 || roll2 === 6)) {
        // Must use the extreme roll
        roll = (roll1 === 1 || roll1 === 6) ? roll1 : roll2;
        game.addLog(`${player.name} rolled ${roll1} and ${roll2}, LOCKED to ${roll} (extreme roll)`, true);
      } else {
        // AI chooses best option
        roll = Math.max(roll1, roll2, avg);
        game.addLog(`${player.name} rolled ${roll1} and ${roll2}, chose ${roll} (avg: ${avg})`, true);
      }
    }
  }

  // Apply character dice modifiers
  const charModifier = player.getDiceModifier(game);
  const modifiedRoll = Math.max(1, Math.min(6, roll + charModifier));

  if (charModifier !== 0 && !specialRollType) {
    game.addLog(`${player.name} rolled ${roll} ${charModifier > 0 ? '+' : ''}${charModifier} = ${modifiedRoll} (${player.character ? player.character.name : 'No character'})`, true);
  }

  // Apply any move bonus/penalty from cards
  let totalMoves = modifiedRoll;
  if (player.moveBonus) {
    totalMoves = Math.max(0, modifiedRoll + player.moveBonus);
    if (player.moveBonus > 0) {
      game.addLog(`${player.name} gained ${player.moveBonus} bonus moves!`, true);
    } else {
      game.addLog(`${player.name} lost ${Math.abs(player.moveBonus)} moves!`, true);
    }
    player.moveBonus = 0; // Clear the bonus
  }

  game.setMovesRemaining(totalMoves);
  game.setTurnPhase('moving');

  if (forcedRoll !== null) {
    game.addLog(`${player.name} forced roll: ${roll}!`, true);
  } else {
    game.addLog(`${player.name} rolled a ${roll}!`, true);
  }

  // Check if player is starting on a wormhole marker (exact timeline+position)
  if (game.board.hasWormhole(player.timeline, player.position)) {
    const wormhole = game.board.getWormhole(player.timeline, player.position);
    const hasFixedPointHere = game.board.hasFixedPoint(player.timeline, player.position);

    // Check ownership: your wormholes are optional, enemy wormholes are mandatory
    // UNLESS character has allWormholesOptional ability (Paradox Weaver)
    const allWormholesOptional = player.character && player.character.special.type === 'allWormholesOptional';

    if (wormhole.creatorId !== player.id && !allWormholesOptional) {
      // ENEMY wormhole - must traverse (unless Paradox Weaver)
      player.mustTraverseWormhole = true;
      if (hasFixedPointHere) {
        game.addLog(`${player.name} must traverse enemy wormhole (fixed point blocks forward movement)!`, true);
      } else {
        game.addLog(`${player.name} must traverse enemy wormhole!`, true);
      }
    } else {
      // YOUR wormhole OR Paradox Weaver - optional
      if (allWormholesOptional && wormhole.creatorId !== player.id) {
        game.addLog(`${player.name} can use enemy wormhole (${player.character.name}).`);
      } else if (hasFixedPointHere) {
        game.addLog(`${player.name} is on their wormhole with fixed point (can traverse or move forward).`);
      } else {
        game.addLog(`${player.name} is on their wormhole (can traverse or move forward).`);
      }
    }
  }

  return {
    roll,
    player,
    movesRemaining: game.movesRemaining
  };
}

/**
 * Move player in a direction
 * @param {string} direction - 'left', 'right', 'up', 'down', 'wormhole' (to create wormhole)
 *
 * FIXED POINT + WORMHOLE RULES:
 * 1. Cannot create wormhole on a position with a fixed point
 * 2. If a fixed point exists on a wormhole, players MUST traverse (cannot move forward through it)
 */
function movePlayer(direction) {
  const player = game.getCurrentPlayer();

  if (game.movesRemaining <= 0) {
    return { success: false, reason: 'No moves remaining' };
  }

  let result = { success: false };

  // Check if player MUST traverse wormhole
  if (player.mustTraverseWormhole && (direction === 'up' || direction === 'down')) {
    // Forced traversal through wormhole (FREE - no move cost)
    const originTimeline = player.timeline;
    const originPosition = player.position;

    const newTimeline = game.board.getAdjacentTimeline(player.timeline, direction);
    if (!newTimeline) {
      return { success: false, reason: 'Invalid direction' };
    }

    player.setPosition(newTimeline, player.position);
    player.mustTraverseWormhole = false; // Clear the flag
    game.addLog(`${player.name} traversed wormhole to ${newTimeline}-${COLUMNS[player.position]} (forced)`, true);
    result.success = true;
    result.forcedTraversal = true;
    result.wormholeTraversal = true;
    result.noMovementConsumed = true; // FREE traversal - don't consume a move
    result.originPosition = { timeline: originTimeline, position: originPosition };
    result.destinationPosition = { timeline: newTimeline, position: player.position };
  }
  else if (direction === 'right') {
    // Check direction lock
    if (player.directionLock === 'left') {
      return { success: false, reason: 'Already moved backward this turn - cannot move forward' };
    }

    // Capture old position for checking pass-through
    const oldPosition = player.position;
    const oldTimeline = player.timeline;

    // Move forward
    const moveResult = player.moveForward(1);
    player.directionLock = 'right'; // Lock to forward movement

    if (moveResult.loopsGained > 0) {
      game.addLog(`${player.name} completed a loop! Gained 1 fixed point.`, true);
      if (typeof logDebug !== 'undefined') {
        logDebug(`[LOOP] ${player.name} completed loop | FP: ${player.fixedPoints}`);
      }

      // Place Time Machine ONLY if:
      // 1. It's not currently on the board (!game.board.timeMachine)
      // 2. No one has collected it yet (no player has hasTimeMachine)
      const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine);
      if (!game.board.timeMachine && !anyoneHasTimeMachine) {
        game.board.placeTimeMachine(moveResult.finishLineTimeline, 9); // Position 9 (10x10 grid)
        game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-9!`, true);
      }

      // Trigger incomeOnAnyLoop ability for all players (Nova Pioneer)
      game.players.forEach(p => {
        if (p.hasIncomeOnAnyLoop()) {
          const income = p.getIncomeOnAnyLoop();
          p.modifyTimeCreditsWithCap(income);
        }
      });
    }

    game.addLog(`${player.name} moved to ${player.timeline}-${COLUMNS[player.position]}`);
    result.success = true;

    // Check if passed through any players on the same timeline (for Time Machine stealing)
    // Only check if timeline didn't change (forward movement stays on same timeline)
    if (oldTimeline === player.timeline && !moveResult.crossedFinishLine) {
      // Check all positions between old and new (inclusive of new position)
      game.players.forEach(otherPlayer => {
        if (otherPlayer.id !== player.id &&
            otherPlayer.timeline === player.timeline &&
            otherPlayer.position >= oldPosition &&
            otherPlayer.position <= player.position &&
            otherPlayer.hasTimeMachine) {
          // Steal Time Machine even if just passing through!
          otherPlayer.hasTimeMachine = false;
          player.hasTimeMachine = true;
          game.addLog(`${player.name} passed by ${otherPlayer.name} and stole the Time Machine!`, true);
        }
      });
    }

    // Check if landed on Time Fragment
    if (game.board.hasTimeFragment(player.timeline, player.position)) {
      // Check if character can pick up fragments (Paradox Weaver cannot)
      const canPickup = !player.character || player.character.weakness.type !== 'cannotPickupFragments';

      if (canPickup) {
        const fragment = game.board.getTimeFragment(player.timeline, player.position);
        game.board.removeTimeFragment(player.timeline, player.position);
        player.addCarriedFragment(1);
        game.addLog(`${player.name} picked up time fragment #${fragment.id}!`, true);

        // Nova Pioneer: Gain 5 credits when collecting fragment
        if (player.character && player.character.special.type === 'fragmentBonus') {
          const bonus = getAbilityParam(player.character.special, 'credits', 5);
          player.modifyTimeCredits(bonus);
          game.addLog(`💰 ${player.name} gained +${bonus} credits from fragment (${player.character.name})!`, true);
        }

        if (typeof logDebug !== 'undefined') {
          logDebug(`[FRAGMENT] ${player.name} picked up #${fragment.id} | Carrying: ${player.carriedFragments}`);
        }
      } else {
        game.addLog(`${player.name} cannot pick up fragments (${player.character.name})`, true);
      }
    }

    // Check if landed on Time Machine
    if (game.board.hasTimeMachine(player.timeline, player.position)) {
      player.hasTimeMachine = true;
      console.log('=== TIME MACHINE COLLECTION ===');
      console.log('BEFORE: game.board.timeMachine =', JSON.stringify(game.board.timeMachine));
      game.board.removeTimeMachine();
      console.log('AFTER: game.board.timeMachine =', JSON.stringify(game.board.timeMachine));
      console.log('===============================');
      game.addLog(`${player.name} collected the Time Machine!`, true);
    }

    // Check if landed on another player - STEAL FRAGMENTS ONLY (Time Machine is now stolen by pass-through above)
    const playersHere = game.getPlayersAt(player.timeline, player.position);
    playersHere.forEach(otherPlayer => {
      if (otherPlayer.id !== player.id) {
        // Steal carried fragments (not banked ones!)
        if (otherPlayer.hasCarriedFragments()) {
          const stolenFragments = otherPlayer.removeAllCarriedFragments();
          player.addCarriedFragment(stolenFragments);
          game.addLog(`${player.name} stole ${stolenFragments} time fragment(s) from ${otherPlayer.name}!`, true);
          if (typeof logDebug !== 'undefined') {
            logDebug(`[FRAGMENT STEAL] ${player.name} stole ${stolenFragments} from ${otherPlayer.name} | Carrying: ${player.carriedFragments}`);
          }
        }

        // Ice Stalker: Earn 5 credits when landing on same position as another player
        if (player.character && player.character.strength.type === 'huntBonus') {
          const bonus = getAbilityParam(player.character.strength, 'credits', 5);
          player.modifyTimeCredits(bonus);
          game.addLog(`💰 ${player.name} hunted ${otherPlayer.name} and earned ${bonus} credits (${player.character.name})!`, true);
        }

        // The Physician: Earn 3 credits when landing on same position
        if (player.character && player.character.special.type === 'proximityBonus') {
          const bonus = getAbilityParam(player.character.special, 'credits', 3);
          player.modifyTimeCredits(bonus);
          game.addLog(`💰 ${player.name} earned ${bonus} credits from proximity to ${otherPlayer.name} (${player.character.name})!`, true);
        }

        // Fire Keeper: OTHER player gains 2 credits when you land on their position (position toll)
        if (otherPlayer.character && otherPlayer.character.special.type === 'positionToll') {
          const toll = getAbilityParam(otherPlayer.character.special, 'credits', 2);
          otherPlayer.modifyTimeCredits(toll);
          game.addLog(`💰 ${otherPlayer.name} collected ${toll} credit toll from ${player.name} (${otherPlayer.character.name})!`, true);
        }
      }
    });

    // Check if landed on wormhole - OWNERSHIP-BASED TRAVERSAL
    if (game.board.hasWormhole(player.timeline, player.position)) {
      const wormhole = game.board.getWormhole(player.timeline, player.position);
      const hasFixedPointHere = game.board.hasFixedPoint(player.timeline, player.position);

      // Check ownership: your wormholes are optional, enemy wormholes are mandatory
      if (wormhole.creatorId === player.id) {
        // YOUR wormhole - optional traversal
        if (hasFixedPointHere) {
          game.addLog(`${player.name} landed on their wormhole with fixed point (optional).`);
        } else {
          game.addLog(`${player.name} landed on their wormhole (optional).`);
        }
        if (typeof logDebug !== 'undefined') {
          logDebug(`[WH OWN] ${player.name} @ ${player.timeline}-${COLUMNS[player.position]} | Optional`);
        }
      } else {
        // ENEMY wormhole - mandatory traversal
        player.mustTraverseWormhole = true;
        if (hasFixedPointHere) {
          game.addLog(`${player.name} landed on enemy wormhole with fixed point! Must traverse immediately.`, true);
          if (typeof logDebug !== 'undefined') {
            logDebug(`[WH+FP ENEMY] ${player.name} must traverse @ ${player.timeline}-${COLUMNS[player.position]}`);
          }
        } else {
          game.addLog(`${player.name} landed on enemy wormhole! Must traverse immediately.`, true);
          if (typeof logDebug !== 'undefined') {
            logDebug(`[WH ENEMY] ${player.name} must traverse @ ${player.timeline}-${COLUMNS[player.position]}`);
          }
        }
      }
    }

    // Check if landed on enemy fixed point on YOUR assigned timeline
    if (game.board.hasFixedPoint(player.timeline, player.position)) {
      const fixedPointsHere = game.board.fixedPoints.filter(fp =>
        fp.timeline === player.timeline && fp.position === player.position
      );
      const enemyFP = fixedPointsHere.find(fp => fp.playerId !== player.id);

      if (enemyFP && player.timeline === player.assignedTimeline && player.hasCarriedFragments()) {
        // Found enemy FP on YOUR assigned timeline and you have fragments - offer removal
        const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
        const enemyName = enemyPlayer ? enemyPlayer.name : `Player ${enemyFP.playerId}`;
        game.addLog(`${player.name} can spend 1 fragment to remove ${enemyName}'s FP at ${player.timeline}-${COLUMNS[player.position]}!`, true);

        // Store opportunity for UI to handle (or AI to decide)
        player.fragmentRemovalOpportunity = {
          timeline: player.timeline,
          position: player.position,
          enemyPlayerId: enemyFP.playerId,
          enemyName: enemyName
        };
      }
    }

  } else if (direction === 'left') {
    // Check direction lock
    if (player.directionLock === 'right') {
      return { success: false, reason: 'Already moved forward this turn - cannot move backward' };
    }

    // Capture old position for checking pass-through
    const oldPosition = player.position;
    const oldTimeline = player.timeline;

    // Move backward (requires time machine)
    if (player.moveBackward(1)) {
      player.directionLock = 'left'; // Lock to backward movement
      game.addLog(`${player.name} moved backward to ${player.timeline}-${COLUMNS[player.position]}`);
      result.success = true;

      // Check if passed through any players on the same timeline (for Time Machine stealing)
      // Only check if timeline didn't change (backward movement stays on same timeline)
      if (oldTimeline === player.timeline) {
        // Check all positions between old and new (inclusive of new position)
        // For backward movement, player.position < oldPosition
        game.players.forEach(otherPlayer => {
          if (otherPlayer.id !== player.id &&
              otherPlayer.timeline === player.timeline &&
              otherPlayer.position <= oldPosition &&
              otherPlayer.position >= player.position &&
              otherPlayer.hasTimeMachine) {
            // Steal Time Machine even if just passing through!
            otherPlayer.hasTimeMachine = false;
            player.hasTimeMachine = true;
            game.addLog(`${player.name} passed by ${otherPlayer.name} and stole the Time Machine!`, true);
          }
        });
      }

      // Check if landed on Time Fragment
      if (game.board.hasTimeFragment(player.timeline, player.position)) {
        // Check if character can pick up fragments (Paradox Weaver cannot)
        const canPickup = !player.character || player.character.weakness.type !== 'cannotPickupFragments';

        if (canPickup) {
          const fragment = game.board.getTimeFragment(player.timeline, player.position);
          game.board.removeTimeFragment(player.timeline, player.position);
          player.addCarriedFragment(1);
          game.addLog(`${player.name} picked up time fragment #${fragment.id}!`, true);

          // Nova Pioneer: Gain 5 credits when collecting fragment
          if (player.character && player.character.special.type === 'fragmentBonus') {
            const bonus = getAbilityParam(player.character.special, 'credits', 5);
            player.modifyTimeCredits(bonus);
            game.addLog(`💰 ${player.name} gained +${bonus} credits from fragment (${player.character.name})!`, true);
          }

          if (typeof logDebug !== 'undefined') {
            logDebug(`[FRAGMENT] ${player.name} picked up #${fragment.id} (backward) | Carrying: ${player.carriedFragments}`);
          }
        } else {
          game.addLog(`${player.name} cannot pick up fragments (${player.character.name})`, true);
        }
      }

      // Check if landed on another player - STEAL FRAGMENTS ONLY (Time Machine is now stolen by pass-through above)
      const playersHere = game.getPlayersAt(player.timeline, player.position);
      playersHere.forEach(otherPlayer => {
        if (otherPlayer.id !== player.id) {
          // Steal carried fragments (not banked ones!)
          if (otherPlayer.hasCarriedFragments()) {
            const stolenFragments = otherPlayer.removeAllCarriedFragments();
            player.addCarriedFragment(stolenFragments);
            game.addLog(`${player.name} stole ${stolenFragments} time fragment(s) from ${otherPlayer.name}!`, true);
            if (typeof logDebug !== 'undefined') {
              logDebug(`[FRAGMENT STEAL] ${player.name} stole ${stolenFragments} from ${otherPlayer.name} | Carrying: ${player.carriedFragments}`);
            }
          }
        }
      });

      // Check if landed on wormhole - OWNERSHIP-BASED TRAVERSAL (same as forward movement)
      if (game.board.hasWormhole(player.timeline, player.position)) {
        const wormhole = game.board.getWormhole(player.timeline, player.position);
        const hasFixedPointHere = game.board.hasFixedPoint(player.timeline, player.position);

        // Check ownership: your wormholes are optional, enemy wormholes are mandatory
        const allWormholesOptional = player.character && player.character.special.type === 'allWormholesOptional';

        if (wormhole.creatorId === player.id || allWormholesOptional) {
          // YOUR wormhole OR Paradox Weaver - optional traversal
          if (allWormholesOptional && wormhole.creatorId !== player.id) {
            game.addLog(`${player.name} landed on enemy wormhole (optional - ${player.character.name}).`);
          } else if (hasFixedPointHere) {
            game.addLog(`${player.name} landed on their wormhole with fixed point (optional).`);
          } else {
            game.addLog(`${player.name} landed on their wormhole (optional).`);
          }
          if (typeof logDebug !== 'undefined') {
            logDebug(`[WH OWN BACK] ${player.name} @ ${player.timeline}-${COLUMNS[player.position]} | Optional`);
          }
        } else {
          // ENEMY wormhole - mandatory traversal
          player.mustTraverseWormhole = true;
          if (hasFixedPointHere) {
            game.addLog(`${player.name} landed on enemy wormhole with fixed point! Must traverse immediately.`, true);
            if (typeof logDebug !== 'undefined') {
              logDebug(`[WH+FP ENEMY BACK] ${player.name} must traverse @ ${player.timeline}-${COLUMNS[player.position]}`);
            }
          } else {
            game.addLog(`${player.name} landed on enemy wormhole! Must traverse immediately.`, true);
            if (typeof logDebug !== 'undefined') {
              logDebug(`[WH ENEMY BACK] ${player.name} must traverse @ ${player.timeline}-${COLUMNS[player.position]}`);
            }
          }
        }
      }

      // Check if landed on enemy fixed point on YOUR assigned timeline
      if (game.board.hasFixedPoint(player.timeline, player.position)) {
        const fixedPointsHere = game.board.fixedPoints.filter(fp =>
          fp.timeline === player.timeline && fp.position === player.position
        );
        const enemyFP = fixedPointsHere.find(fp => fp.playerId !== player.id);

        if (enemyFP && player.timeline === player.assignedTimeline && player.hasCarriedFragments()) {
          // Found enemy FP on YOUR assigned timeline and you have fragments - offer removal
          const enemyPlayer = game.players.find(p => p.id === enemyFP.playerId);
          const enemyName = enemyPlayer ? enemyPlayer.name : `Player ${enemyFP.playerId}`;
          game.addLog(`${player.name} can spend 1 fragment to remove ${enemyName}'s FP at ${player.timeline}-${COLUMNS[player.position]}!`, true);

          // Store opportunity for UI to handle (or AI to decide)
          player.fragmentRemovalOpportunity = {
            timeline: player.timeline,
            position: player.position,
            enemyPlayerId: enemyFP.playerId,
            enemyName: enemyName
          };
        }
      }
    } else {
      return { success: false, reason: 'Time machine required for backward movement' };
    }

  } else if (direction === 'up' || direction === 'down') {
    // Traverse wormhole (or create one automatically)
    // Capture current position BEFORE any changes
    const originTimeline = player.timeline;
    const originPosition = player.position;

    // Check if there's ANY wormhole in this column (across all timelines)
    const wormholeInColumn = game.board.wormholes.some(w => w.position === originPosition);

    if (wormholeInColumn) {
      // There's already a wormhole in this column - use it for free traversal (no move cost)
      const newTimeline = game.board.getAdjacentTimeline(originTimeline, direction);
      if (!newTimeline) {
        return { success: false, reason: 'Invalid direction' };
      }

      player.setPosition(newTimeline, originPosition);
      game.addLog(`${player.name} used wormhole to jump to ${newTimeline}-${COLUMNS[originPosition]}`);
      result.success = true;
      result.freeTraversal = true;
      result.noMovementConsumed = true; // Don't consume a move for wormhole traversal
      result.wormholeTraversal = true;
      result.originPosition = { timeline: originTimeline, position: originPosition };
      result.destinationPosition = { timeline: newTimeline, position: originPosition };
    } else {
      // No wormhole in this column yet - try to create one if player has wormholes

      // FIXED POINT RULE: Cannot create wormhole on a fixed point
      if (game.board.hasFixedPoint(originTimeline, originPosition)) {
        if (typeof logDebug !== 'undefined') {
          logDebug(`[WH BLOCKED] ${player.name} | Fixed point @ ${originTimeline}-${COLUMNS[originPosition]}`);
        }
        return { success: false, reason: 'Cannot create wormhole on a fixed point' };
      }

      if (!player.canUseWormhole()) {
        return { success: false, reason: 'No wormholes remaining to create opening' };
      }

      const newTimeline = game.board.getAdjacentTimeline(originTimeline, direction);
      if (!newTimeline) {
        return { success: false, reason: 'Invalid direction' };
      }

      // Create wormhole at ORIGIN position only
      game.board.placeWormhole(originTimeline, originPosition, player.id);
      player.modifyWormholes(-1);
      game.addLog(`${player.name} created wormhole at ${originTimeline}-${COLUMNS[originPosition]}`, true);

      // Now jump directly to new timeline (this costs 1 move - the creation move)
      player.setPosition(newTimeline, originPosition);
      game.addLog(`${player.name} jumped to ${newTimeline}-${COLUMNS[originPosition]}`);

      result.success = true;
      result.wormholeCreated = true;
      result.wormholeTraversal = true;
      result.originPosition = { timeline: originTimeline, position: originPosition };
      result.destinationPosition = { timeline: newTimeline, position: originPosition };
      // This DOES consume a move (creating the wormhole costs the move)
    }

  } else if (direction === 'wormhole') {
    // Deprecated - kept for backward compatibility
    if (!player.canUseWormhole()) {
      return { success: false, reason: 'No wormholes remaining' };
    }

    game.board.placeWormhole(player.timeline, player.position, player.id);
    player.modifyWormholes(-1);
    game.addLog(`${player.name} created wormhole opening at ${player.timeline}-${COLUMNS[player.position]}`);

    result.success = true;
    result.wormholeCreated = true;
    result.noMovementConsumed = true;
  }

  if (result.success) {
    // Track path taken this turn
    if (!player.pathThisTurn) {
      player.pathThisTurn = [];
    }

    // For wormhole traversal, add both origin and destination
    if (result.wormholeTraversal) {
      // Add origin if not already in path
      const originInPath = player.pathThisTurn.some(p =>
        p.timeline === result.originPosition.timeline && p.position === result.originPosition.position
      );
      if (!originInPath) {
        player.pathThisTurn.push(result.originPosition);
      }
      // Add destination
      player.pathThisTurn.push(result.destinationPosition);
    } else {
      // Regular move - just add current position
      player.pathThisTurn.push({ timeline: player.timeline, position: player.position });
    }

    if (!result.noMovementConsumed) {
      game.decrementMovesRemaining();

      // Don't auto-end turn when moves run out - player must manually end turn
      // This allows placing FP/WH after exhausting moves
      // if (game.movesRemaining === 0) {
      //   const endResult = endTurn();
      //   result.autoEndTurn = true;
      //   result.endTurnResult = endResult;
      // }
    }

    result.player = player;
    result.movesRemaining = game.movesRemaining;
  }

  return result;
}

/**
 * Create a wormhole at current position
 */
function createWormhole() {
  return movePlayer('wormhole');
}

/**
 * Place a fixed point at player's current position
 */
/**
 * Get valid placement positions for current player based on character abilities
 * @returns {Array} - Array of {timeline, position} objects
 */
function getValidPlacementPositions() {
  const player = game.getCurrentPlayer();

  // Default: Can only place at current position
  let positions = [{ timeline: player.timeline, position: player.position }];

  if (!player.character) return positions;

  // The Astronomer: Can place on any position on assigned timeline
  if (player.character.strength.type === 'remotePlacement') {
    positions = [];
    for (let pos = 0; pos <= 9; pos++) {
      positions.push({ timeline: player.assignedTimeline, position: pos });
    }
  }
  // Imhotep's Heir: Can place on adjacent positions (±1)
  else if (player.character.special.type === 'adjacentPlacement') {
    const currentPos = player.position;
    const timeline = player.timeline;

    positions = [
      { timeline, position: currentPos }, // Current position
      { timeline, position: Math.max(0, currentPos - 1) }, // One behind
      { timeline, position: Math.min(9, currentPos + 1) }  // One ahead
    ];

    // Remove duplicates (edge cases where currentPos is 0 or 9)
    positions = positions.filter((pos, index, self) =>
      index === self.findIndex(p => p.timeline === pos.timeline && p.position === pos.position)
    );
  }

  return positions;
}

/**
 * Choose best position from available placement options (for AI)
 * @param {Array} positions - Valid placement positions
 * @returns {Object} - {timeline, position}
 */
function chooseBestPlacementPosition(positions) {
  const player = game.getCurrentPlayer();

  // Filter to only positions on assigned timeline (for win condition)
  const assignedTimelinePositions = positions.filter(p => p.timeline === player.assignedTimeline);

  // Prioritize positions we don't already have FPs on
  const neededPositions = assignedTimelinePositions.filter(p => {
    return !game.board.hasFixedPoint(p.timeline, p.position) ||
           !game.board.fixedPoints.some(fp =>
             fp.playerId === player.id && fp.timeline === p.timeline && fp.position === p.position
           );
  });

  if (neededPositions.length > 0) {
    // Return first needed position (prioritize lower positions)
    return neededPositions[0];
  }

  // Fallback: Return first available position
  return positions[0];
}

function placeFixedPoint(targetTimeline = null, targetPosition = null) {
  const player = game.getCurrentPlayer();

  if (!player.canPlaceFixedPoint()) {
    return { success: false, reason: 'No fixed points available' };
  }

  // Determine placement position
  let timeline, position;

  if (targetTimeline !== null && targetPosition !== null) {
    // Explicit position provided (for advanced placement abilities)
    timeline = targetTimeline;
    position = targetPosition;
  } else {
    // No explicit position - check for advanced placement abilities
    const validPositions = getValidPlacementPositions();

    if (validPositions.length > 1) {
      // Character has advanced placement - choose best position (AI logic)
      const chosenPosition = chooseBestPlacementPosition(validPositions);
      timeline = chosenPosition.timeline;
      position = chosenPosition.position;

      game.addLog(`${player.name} using ${player.character.name} ability to place remotely`, true);
    } else {
      // Default: Place at current position
      timeline = player.timeline;
      position = player.position;
    }
  }

  game.placeFixedPoint(timeline, position, player.id);
  player.modifyFixedPoints(-1);

  if (typeof logDebug !== 'undefined') {
    logDebug(`[FP PLACED] ${player.name} @ ${timeline}-${COLUMNS[position]} | Inventory: ${player.fixedPoints}`);
  }

  game.addLog(`${player.name} placed a fixed point at ${timeline}-${COLUMNS[position]}`);

  // Check for spot bonus (at the actual placement position)
  const bonusSpot = game.board.getBonusSpot(timeline, position);
  if (bonusSpot) {
    let bonusCredits = bonusSpot.credits;

    // Character bonuses for spot bonuses
    if (player.character) {
      if (player.character.strength.type === 'bonusSpotBonus') {
        bonusCredits += getAbilityParam(player.character.strength, 'extra', 0);
      }
    }

    player.modifyTimeCredits(bonusCredits);

    if (bonusCredits > bonusSpot.credits) {
      game.addLog(`💰 ${player.name} earned +${bonusCredits} credits from bonus spot (+${bonusSpot.credits} base, +${bonusCredits - bonusSpot.credits} ${player.character.name})!`, true);
    } else {
      game.addLog(`💰 ${player.name} earned +${bonusCredits} time credits from bonus spot!`, true);
    }

    if (typeof logDebug !== 'undefined') {
      logDebug(`[BONUS] ${player.name} +${bonusCredits} credits | Total: ${player.timeCredits}`);
    }
  }

  // Trigger incomeOnAnyFP ability for all players (Stellar Shepherd)
  game.players.forEach(p => {
    if (p.hasIncomeOnAnyFP()) {
      const income = p.getIncomeOnAnyFP();
      p.modifyTimeCreditsWithCap(income);
    }
  });

  // Check win condition after placing FP
  if (game.checkWinCondition()) {
    game.addLog(`🎉 ${player.name} has claimed all positions on timeline ${player.assignedTimeline}!`, true);
    game.addLog(`🏆 ${player.name} WINS THE GAME!`, true);
    if (typeof logDebug !== 'undefined') {
      logDebug(`[GAME END] ${player.name} won by claiming timeline ${player.assignedTimeline}!`);
    }
  }

  return {
    success: true,
    player,
    timeline: player.timeline,
    position: player.position,
    bonusAwarded: bonusSpot ? bonusSpot.credits : 0
  };
}

/**
 * Remove enemy fixed point using time fragment OR time credits
 * @param {string} paymentMethod - 'fragment' or 'credits'
 */
function removeEnemyFixedPoint(paymentMethod = 'fragment') {
  const player = game.getCurrentPlayer();

  if (!player.fragmentRemovalOpportunity) {
    return { success: false, reason: 'No removal opportunity available' };
  }

  const opp = player.fragmentRemovalOpportunity;
  const CREDIT_COST = player.getFPRemovalCost(); // Character-dependent cost

  // Check payment method and resources
  if (paymentMethod === 'fragment') {
    if (!player.hasCarriedFragments()) {
      return { success: false, reason: 'No time fragments available' };
    }
    // Spend 1 fragment
    player.removeCarriedFragments(1);
    game.addLog(`${player.name} spent 1 fragment to remove ${opp.enemyName}'s FP at ${opp.timeline}-${COLUMNS[opp.position]}!`, true);
    if (typeof logDebug !== 'undefined') {
      logDebug(`[FP REMOVED] ${player.name} removed ${opp.enemyName}'s FP (fragment) | Fragments left: ${player.carriedFragments}`);
    }
  } else if (paymentMethod === 'credits') {
    if (player.timeCredits < CREDIT_COST) {
      return { success: false, reason: `Need ${CREDIT_COST} time credits` };
    }
    // Spend credits (character-dependent cost)
    player.modifyTimeCredits(-CREDIT_COST);
    const costNote = CREDIT_COST !== 10 ? ` (${player.character.name})` : '';
    game.addLog(`${player.name} spent ${CREDIT_COST} credits to remove ${opp.enemyName}'s FP at ${opp.timeline}-${COLUMNS[opp.position]}${costNote}!`, true);
    if (typeof logDebug !== 'undefined') {
      logDebug(`[FP REMOVED] ${player.name} removed ${opp.enemyName}'s FP (${CREDIT_COST} credits) | Credits left: ${player.timeCredits}`);
    }
  } else {
    return { success: false, reason: 'Invalid payment method' };
  }

  // Remove the enemy fixed point
  game.board.removeFixedPoint(opp.timeline, opp.position);

  // Clear the opportunity
  player.fragmentRemovalOpportunity = null;

  return {
    success: true,
    player,
    removedFrom: opp,
    paymentMethod
  };
}

/**
 * End current player's turn
 */
function endTurn() {
  const player = game.getCurrentPlayer();
  game.addLog(`${player.name} ended their turn.`);

  // REWRITE HISTORY: Backward time travel clears wormholes
  if (player.directionLock === 'left') {
    // Find first fixed point ahead of player on their timeline
    const fixedPointsAhead = game.board.fixedPoints
      .filter(fp => fp.timeline === player.timeline && fp.position > player.position)
      .sort((a, b) => a.position - b.position);

    const clearToPosition = fixedPointsAhead.length > 0 ? fixedPointsAhead[0].position : 9;

    // Find wormholes in the range to remove
    const wormholesToRemove = game.board.wormholes.filter(w =>
      w.timeline === player.timeline &&
      w.position > player.position &&
      w.position < clearToPosition
    );

    if (wormholesToRemove.length > 0) {
      // Remove wormholes
      game.board.wormholes = game.board.wormholes.filter(w => !wormholesToRemove.includes(w));

      const positions = wormholesToRemove.map(w => COLUMNS[w.position]).join(', ');
      game.addLog(`${player.name} rewrote history! Removed ${wormholesToRemove.length} wormhole(s) at ${positions}.`, true);

      if (typeof logDebug !== 'undefined') {
        logDebug(`[REWRITE HISTORY] ${player.name} cleared ${wormholesToRemove.length} wormholes from ${player.timeline}-${COLUMNS[player.position + 1]} to ${COLUMNS[clearToPosition - 1]}`);
      }
    }
  }

  // Clear path history and direction lock for previous player
  player.pathThisTurn = [];
  player.directionLock = null;

  // Trigger universalIncome ability for all players (First Harvester)
  // This fires at the end of every player's turn
  game.players.forEach(p => {
    if (p.hasUniversalIncome()) {
      const income = p.getUniversalIncome();
      p.modifyTimeCreditsWithCap(income);
    }
  });

  // Next player
  game.nextPlayer(); // This sets turn phase to 'drawCard'
  const nextPlayer = game.getCurrentPlayer();
  game.addLog(`--- ${nextPlayer.name}'s turn ---`);

  // Initialize path and clear direction lock for new player
  nextPlayer.pathThisTurn = [{ timeline: nextPlayer.timeline, position: nextPlayer.position }];
  nextPlayer.directionLock = null;

  return {
    gameOver: false,
    nextPlayer
  };
}

/**
 * Get current game state (for UI updates)
 */
function getGameState() {
  if (!game) return null;

  return {
    currentPlayer: game.getCurrentPlayer(),
    players: game.players,
    board: game.board,
    movesRemaining: game.movesRemaining,
    turnPhase: game.turnPhase,
    diceRoll: game.currentDiceRoll,
    gameOver: game.gameOver,
    winner: game.winner,
    log: game.getLog()
  };
}

/**
 * Get available moves for current player
 */
function getAvailableMoves() {
  const player = game.getCurrentPlayer();
  const onWormhole = game.board.hasWormhole(player.timeline, player.position);
  const onFixedPoint = game.board.hasFixedPoint(player.timeline, player.position);

  // Check direction lock
  const canMoveForward = !player.mustTraverseWormhole && player.directionLock !== 'left';
  const canMoveBackward = player.hasTimeMachine && player.directionLock !== 'right';

  // FIXED POINT RULE: Cannot create wormhole if standing on fixed point
  const canCreateWormholeHere = player.canUseWormhole() && !onWormhole && !onFixedPoint;

  return {
    canMoveLeft: canMoveBackward,
    canMoveRight: canMoveForward,
    canMoveUp: player.mustTraverseWormhole || onWormhole || canCreateWormholeHere, // Can traverse, use, or create (unless on fixed point)
    canMoveDown: player.mustTraverseWormhole || onWormhole || canCreateWormholeHere, // Can traverse, use, or create (unless on fixed point)
    canCreateWormhole: canCreateWormholeHere, // Deprecated button - still works
    canPlaceFixedPoint: player.canPlaceFixedPoint(),
    mustTraverseWormhole: player.mustTraverseWormhole,
    onWormhole: onWormhole,
    onFixedPoint: onFixedPoint,
    directionLock: player.directionLock
  };
}

/**
 * Calculate final scores
 */
function getFinalScores() {
  return game.calculateScores();
}

/**
 * AI Decision Making - Simple strategy
 */
function getAIMove() {
  const player = game.getCurrentPlayer();
  const moves = getAvailableMoves();

  // If must traverse wormhole, pick random direction (up or down)
  if (player.mustTraverseWormhole) {
    return Math.random() < 0.5 ? 'up' : 'down';
  }

  // CRITICAL FIX: If at position 9 (finish line), ALWAYS move forward to complete loop
  // Never use wormholes or move backward at the finish line
  if (player.position === 9) {
    return 'right';
  }

  // If can move backward (has time machine) and low on position, 30% chance
  if (moves.canMoveLeft && player.position < 5 && Math.random() < 0.3) {
    return 'left';
  }

  // CHANGED: Only use wormhole 20% of the time (not 50%) to avoid getting stuck
  // Prioritize forward movement to make progress
  const onWormhole = game.board.hasWormhole(player.timeline, player.position);
  if (onWormhole && Math.random() < 0.2) {
    return Math.random() < 0.5 ? 'up' : 'down';
  }

  // If can create wormhole and have any, 10% chance to create (wormholes are scarce now!)
  if (moves.canMoveUp && player.wormholes > 0 && Math.random() < 0.10) {
    return Math.random() < 0.5 ? 'up' : 'down';
  }

  // Default: move forward (right) - this should be the most common choice
  return 'right';
}

/**
 * Execute AI turn with delays between actions
 */
async function executeAITurn(onUpdate) {
  const player = game.getCurrentPlayer();

  // Draw card
  await new Promise(resolve => setTimeout(resolve, 25)); // FASTER MODE: 25ms (was 50ms)
  const cardResult = drawCard();
  if (cardResult.success) {
    if (typeof onUpdate === 'function') onUpdate(cardResult.card);
  }

  // If turn was skipped by card, we're done
  if (cardResult.turnSkipped) {
    if (typeof logDebug !== 'undefined') {
      logDebug(`  SKIP: ${player.name} skipped by card`);
    }
    return;
  }

  // TRANSMUTER: Resource conversion (AI decides if beneficial)
  if (player.character && player.character.strength.type === 'resourceConversion') {
    await new Promise(resolve => setTimeout(resolve, 25));

    // AI Logic: Convert if beneficial
    const needsWormholes = player.wormholes < 2 && player.timeCredits >= 5;
    const needsCredits = player.timeCredits < 5 && player.wormholes > 2;

    if (needsWormholes) {
      // Convert 5 credits → 1 wormhole
      player.modifyTimeCredits(-5);
      player.modifyWormholes(1);
      game.addLog(`${player.name} converted 5 credits into 1 wormhole (${player.character.name})`, true);
    } else if (needsCredits) {
      // Convert 1 wormhole → 5 credits
      player.modifyWormholes(-1);
      player.modifyTimeCredits(5);
      game.addLog(`${player.name} converted 1 wormhole into 5 credits (${player.character.name})`, true);
    }

    if (typeof onUpdate === 'function') onUpdate();
  }

  // Roll dice
  await new Promise(resolve => setTimeout(resolve, 25)); // FASTER MODE: 25ms (was 50ms)
  const rollResult = rollDice();
  if (typeof onUpdate === 'function') onUpdate();

  // Make moves
  let moveCount = 0;
  let turnEndedInLoop = false;
  const moveLog = [];

  while (game.movesRemaining > 0) {
    await new Promise(resolve => setTimeout(resolve, 25)); // FASTER MODE: 25ms (was 50ms)

    // STRATEGIC AI: Use goal-oriented movement decisions
    const availableMoves = getAvailableMoves();
    const direction = getStrategicMove(player, game, availableMoves);
    const result = movePlayer(direction);
    moveCount++;

    // Track move for condensed logging
    const moveSymbol = direction === 'right' ? '→' : direction === 'left' ? '←' : direction === 'up' ? '↑' : '↓';
    if (result.success) {
      moveLog.push(moveSymbol);
    } else {
      moveLog.push(`✗${moveSymbol}`);
    }

    if (!result.success) {
      if (typeof logDebug !== 'undefined') {
        logDebug(`  STUCK: ${player.name} | ${result.reason}`);
      }
      // Explicitly end the turn to change phase from 'moving' to 'drawCard'
      const endResult = endTurn();
      if (typeof onUpdate === 'function') onUpdate();
      turnEndedInLoop = true;
      return; // Exit the entire AI turn function
    }

    // STRATEGIC AI: Check if should remove enemy FP after landing
    if (player.fragmentRemovalOpportunity && shouldRemoveEnemyFP(player, game)) {
      await new Promise(resolve => setTimeout(resolve, 25));
      const removeResult = removeEnemyFixedPoint('fragment'); // Use fragment (strategic AI doesn't spend credits)
      if (typeof onUpdate === 'function') onUpdate();
    }

    if (typeof onUpdate === 'function') onUpdate();

    // Safety check - if turn already ended, break
    if (game.turnPhase !== 'moving') {
      turnEndedInLoop = true;
      break;
    }

    // Safety check - prevent infinite loops
    if (moveCount > 50) {
      if (typeof logDebug !== 'undefined') {
        logDebug(`  INFINITE LOOP: ${player.name} made ${moveCount} moves`);
      }
      game.setMovesRemaining(0); // Force end turn
      break;
    }
  }

  if (typeof logDebug !== 'undefined') {
    logDebug(`  ${player.name} → ${player.timeline}-${COLUMNS[player.position]} | Moves: ${moveLog.join('')} | FP: ${player.fixedPoints}`);
  }

  // STRATEGIC AI: Decide whether to place Fixed Point after movement
  if (!turnEndedInLoop && shouldPlaceFixedPoint(player, game)) {
    await new Promise(resolve => setTimeout(resolve, 25));
    const fpResult = placeFixedPoint();
    if (typeof onUpdate === 'function') onUpdate();

    // Check if placing FP won the game
    if (game.gameOver) {
      if (typeof logDebug !== 'undefined') {
        logDebug(`[GAME END] ${player.name} won! Stopping turn execution.`);
      }
      return; // Stop executing this turn, game is over
    }
  }

  // If turn didn't end inside the loop (e.g., 0 moves remaining from start), end it now
  if (!turnEndedInLoop && game.turnPhase === 'moving') {
    if (typeof logDebug !== 'undefined') {
      logDebug(`  ZERO MOVES: ${player.name} ending turn manually`);
    }
    const endResult = endTurn();
    if (typeof onUpdate === 'function') onUpdate();
  }
}
