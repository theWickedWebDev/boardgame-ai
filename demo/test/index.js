/**
 * Timeline Racing - Game Logic
 * All game state and logic - no DOM manipulation
 */

// Import classes (will need to be loaded via script tags in HTML)
// Assuming Player, Board, Game, Card, Deck are available globally

const TIMELINES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const COLUMNS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];

// Global game instance
let game = null;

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
        game.board.placeTimeMachine(moveResult.finishLineTimeline, 20);
        game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-K!`, true);
      }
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
          game.board.placeTimeMachine(moveResult.finishLineTimeline, 20);
          game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-K!`, true);
        }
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
    // Normal draw from deck
    card = game.drawCard();
    if (!card) {
      game.addLog(`Deck is empty! No card drawn.`);
      return { success: false, reason: 'Deck empty' };
    }
    game.addLog(`${player.name} drew: ${card.name}`, true);
  }

  game.addLog(`→ ${card.description}`);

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
function initializeGame(playerNames = ['Alice', 'Bob', 'Carol', 'Diana']) {
  game = new Game();

  // Create board
  const board = new Board();
  game.setBoard(board);

  // Create players with specific starting positions
  // Player 1 (Alice) starts at C-G (position 16) - HUMAN - Time Machine will be at C-K (position 20)
  const player1 = new Player(1, playerNames[0], 'C');
  player1.position = 16; // Position 16 = G (a few spots before K)
  player1.isAI = false;
  game.addPlayer(player1);

  // Player 2 (Bob) starts at F-7 - AI
  const player2 = new Player(2, playerNames[1], 'F');
  player2.position = 7;
  player2.isAI = true;
  game.addPlayer(player2);

  // Player 3 (Carol) starts at A-5 - AI
  const player3 = new Player(3, playerNames[2], 'A');
  player3.position = 5;
  player3.isAI = true;
  game.addPlayer(player3);

  // Player 4 (Diana) starts at E-2 - AI
  const player4 = new Player(4, playerNames[3], 'E');
  player4.position = 2;
  player4.isAI = true;
  game.addPlayer(player4);

  // Place some wormholes on the board
  board.placeWormhole('C', 3, 1); // In column 3
  board.placeWormhole('E', 7, 2); // In column 7 (different timeline from Player 2)
  board.placeWormhole('B', 10, 3); // At column 10 (position A in hex)

  // Place Time Machine at C-K (position 20) for easy testing
  board.placeTimeMachine('C', 20); // Position 20 = K
  game.addLog('Time Machine placed at C-K for testing!', true);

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
  const roll = forcedRoll !== null ? forcedRoll : game.rollDice();

  // Apply any move bonus/penalty from cards
  let totalMoves = roll;
  if (player.moveBonus) {
    totalMoves = Math.max(0, roll + player.moveBonus);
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

  // Check if player is starting on a wormhole marker (exact timeline+position) - must traverse it
  if (game.board.hasWormhole(player.timeline, player.position)) {
    player.mustTraverseWormhole = true;
    game.addLog(`${player.name} must traverse wormhole!`, true);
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

    // Move forward
    const moveResult = player.moveForward(1);
    player.directionLock = 'right'; // Lock to forward movement

    if (moveResult.loopsGained > 0) {
      game.addLog(`${player.name} completed a loop! Gained 1 fixed point.`, true);

      // Place Time Machine ONLY if:
      // 1. It's not currently on the board (!game.board.timeMachine)
      // 2. No one has collected it yet (no player has hasTimeMachine)
      const anyoneHasTimeMachine = game.players.some(p => p.hasTimeMachine);
      if (!game.board.timeMachine && !anyoneHasTimeMachine) {
        game.board.placeTimeMachine(moveResult.finishLineTimeline, 20); // Position 20 = K
        game.addLog(`Time Machine placed at ${moveResult.finishLineTimeline}-K!`, true);
      }
    }

    game.addLog(`${player.name} moved to ${player.timeline}-${COLUMNS[player.position]}`);
    result.success = true;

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

    // Check if landed on another player - STEAL TIME MACHINE
    const playersHere = game.getPlayersAt(player.timeline, player.position);
    playersHere.forEach(otherPlayer => {
      if (otherPlayer.id !== player.id && otherPlayer.hasTimeMachine) {
        // Steal the Time Machine!
        otherPlayer.hasTimeMachine = false;
        player.hasTimeMachine = true;
        game.addLog(`${player.name} stole the Time Machine from ${otherPlayer.name}!`, true);
      }
    });

    // Check if landed on wormhole
    if (game.board.hasWormhole(player.timeline, player.position)) {
      if (game.movesRemaining - 1 === 0) {
        // Landed exactly on wormhole with no moves remaining
        player.mustTraverseWormhole = true;
        game.addLog(`${player.name} landed on wormhole! Must traverse on next move.`, true);
      } else {
        // Passing through wormhole with moves remaining - player can choose
        game.addLog(`${player.name} is on a wormhole. Can use it or continue forward.`);
      }
    }

  } else if (direction === 'left') {
    // Check direction lock
    if (player.directionLock === 'right') {
      return { success: false, reason: 'Already moved forward this turn - cannot move backward' };
    }

    // Move backward (requires time machine)
    if (player.moveBackward(1)) {
      player.directionLock = 'left'; // Lock to backward movement
      game.addLog(`${player.name} moved backward to ${player.timeline}-${COLUMNS[player.position]}`);
      result.success = true;

      // Check if landed on another player - STEAL TIME MACHINE
      const playersHere = game.getPlayersAt(player.timeline, player.position);
      playersHere.forEach(otherPlayer => {
        if (otherPlayer.id !== player.id && otherPlayer.hasTimeMachine) {
          // Steal the Time Machine!
          otherPlayer.hasTimeMachine = false;
          player.hasTimeMachine = true;
          game.addLog(`${player.name} stole the Time Machine from ${otherPlayer.name}!`, true);
        }
      });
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
      // No wormhole in this column yet - create one if player has wormholes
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

      if (game.movesRemaining === 0) {
        // Automatically end turn when moves run out
        const endResult = endTurn();
        result.autoEndTurn = true;
        result.endTurnResult = endResult;
      }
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
function placeFixedPoint() {
  const player = game.getCurrentPlayer();

  if (!player.canPlaceFixedPoint()) {
    return { success: false, reason: 'No fixed points available' };
  }

  game.placeFixedPoint(player.timeline, player.position, player.id);
  player.modifyFixedPoints(-1);
  game.addLog(`${player.name} placed a fixed point at ${player.timeline}-${COLUMNS[player.position]}`);

  return {
    success: true,
    player,
    timeline: player.timeline,
    position: player.position
  };
}

/**
 * End current player's turn
 */
function endTurn() {
  const player = game.getCurrentPlayer();
  game.addLog(`${player.name} ended their turn.`);

  // Check win condition
  if (game.checkWinCondition()) {
    game.addLog(`🎉 ${game.winner.name} completed 3 loops! Game Over!`, true);
    return {
      gameOver: true,
      winner: game.winner,
      scores: game.calculateScores()
    };
  }

  // Clear path history and direction lock for previous player
  player.pathThisTurn = [];
  player.directionLock = null;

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

  // Check direction lock
  const canMoveForward = !player.mustTraverseWormhole && player.directionLock !== 'left';
  const canMoveBackward = player.hasTimeMachine && player.directionLock !== 'right';

  return {
    canMoveLeft: canMoveBackward,
    canMoveRight: canMoveForward,
    canMoveUp: player.mustTraverseWormhole || onWormhole || player.canUseWormhole(), // Can create or use
    canMoveDown: player.mustTraverseWormhole || onWormhole || player.canUseWormhole(), // Can create or use
    canCreateWormhole: player.canUseWormhole() && !onWormhole, // Deprecated button - still works
    canPlaceFixedPoint: player.canPlaceFixedPoint(),
    mustTraverseWormhole: player.mustTraverseWormhole,
    onWormhole: onWormhole,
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

  // If on wormhole and can use it, 50% chance to use it
  const onWormhole = game.board.hasWormhole(player.timeline, player.position);
  if (onWormhole && Math.random() < 0.5) {
    return Math.random() < 0.5 ? 'up' : 'down';
  }

  // If can move backward (has time machine) and low on position, 30% chance
  if (moves.canMoveLeft && player.position < 5 && Math.random() < 0.3) {
    return 'left';
  }

  // If can create wormhole and have plenty, 20% chance to create
  if (moves.canMoveUp && player.wormholes > 5 && Math.random() < 0.2) {
    return Math.random() < 0.5 ? 'up' : 'down';
  }

  // Default: move forward (right)
  return 'right';
}

/**
 * Execute AI turn with delays between actions
 */
async function executeAITurn(onUpdate) {
  const player = game.getCurrentPlayer();

  // Draw card
  await new Promise(resolve => setTimeout(resolve, 750));
  const cardResult = drawCard();
  if (cardResult.success) {
    if (typeof onUpdate === 'function') onUpdate(cardResult.card);
  }

  // If turn was skipped by card, we're done
  if (cardResult.turnSkipped) {
    return;
  }

  // Roll dice
  await new Promise(resolve => setTimeout(resolve, 750));
  rollDice();
  if (typeof onUpdate === 'function') onUpdate();

  // Make moves
  while (game.movesRemaining > 0) {
    await new Promise(resolve => setTimeout(resolve, 750));
    const direction = getAIMove();
    movePlayer(direction);
    if (typeof onUpdate === 'function') onUpdate();

    // Safety check - if turn already ended, break
    if (game.turnPhase !== 'moving') {
      break;
    }
  }
}
