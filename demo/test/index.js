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

  // Turn-based credit income: 1 base + 1 per owned FP on assigned timeline
  const ownedFPs = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  ).length;
  const creditIncome = 1 + ownedFPs;
  player.modifyTimeCredits(creditIncome);

  if (ownedFPs > 0) {
    game.addLog(`💰 ${player.name} earned ${creditIncome} credits (1 base + ${ownedFPs} FP bonus)`, true);
  } else {
    game.addLog(`💰 ${player.name} earned ${creditIncome} credit (turn income)`, true);
  }

  if (typeof logDebug !== 'undefined') {
    logDebug(`[INCOME] ${player.name} +${creditIncome} credits | Total: ${player.timeCredits}`);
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

  // Randomly assign timelines to players (each gets unique timeline)
  const availableTimelines = [...TIMELINES]; // Copy all timelines
  const shuffledTimelines = availableTimelines.sort(() => Math.random() - 0.5);
  const assignedTimelines = shuffledTimelines.slice(0, playerNames.length); // Take first N timelines

  // Create players - all start at position 0 of their assigned timeline
  // Player 1 (Alice) - MANUAL CONTROL
  const player1 = new Player(1, playerNames[0], assignedTimelines[0]);
  player1.position = 0; // Start at beginning
  player1.assignedTimeline = assignedTimelines[0]; // Must claim this timeline to win
  player1.timeCredits = 0; // Start with no credits (earn through play)
  player1.wormholes = 4; // Start with 4 wormholes
  player1.fixedPoints = 0; // Start with no fixed points (earn through loops)
  player1.isAI = false; // Manual control - you play as Alice
  game.addPlayer(player1);

  // Player 2 (Bob) - AI
  const player2 = new Player(2, playerNames[1], assignedTimelines[1]);
  player2.position = 0;
  player2.assignedTimeline = assignedTimelines[1];
  player2.timeCredits = 0;
  player2.wormholes = 4;
  player2.fixedPoints = 0;
  player2.isAI = true;
  game.addPlayer(player2);

  // Player 3 (Carol) - AI
  const player3 = new Player(3, playerNames[2], assignedTimelines[2]);
  player3.position = 0;
  player3.assignedTimeline = assignedTimelines[2];
  player3.timeCredits = 0;
  player3.wormholes = 4;
  player3.fixedPoints = 0;
  player3.isAI = true;
  game.addPlayer(player3);

  // Player 4 (Diana) - AI
  const player4 = new Player(4, playerNames[3], assignedTimelines[3]);
  player4.position = 0;
  player4.assignedTimeline = assignedTimelines[3];
  player4.timeCredits = 0;
  player4.wormholes = 4;
  player4.fixedPoints = 0;
  player4.isAI = true;
  game.addPlayer(player4);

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

  // Check if player is starting on a wormhole marker (exact timeline+position)
  if (game.board.hasWormhole(player.timeline, player.position)) {
    const wormhole = game.board.getWormhole(player.timeline, player.position);
    const hasFixedPointHere = game.board.hasFixedPoint(player.timeline, player.position);

    // Check ownership: your wormholes are optional, enemy wormholes are mandatory
    if (wormhole.creatorId !== player.id) {
      // ENEMY wormhole - must traverse
      player.mustTraverseWormhole = true;
      if (hasFixedPointHere) {
        game.addLog(`${player.name} must traverse enemy wormhole (fixed point blocks forward movement)!`, true);
      } else {
        game.addLog(`${player.name} must traverse enemy wormhole!`, true);
      }
    } else {
      // YOUR wormhole - optional
      if (hasFixedPointHere) {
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
      const fragment = game.board.getTimeFragment(player.timeline, player.position);
      game.board.removeTimeFragment(player.timeline, player.position);
      player.addCarriedFragment(1);
      game.addLog(`${player.name} picked up time fragment #${fragment.id}!`, true);
      if (typeof logDebug !== 'undefined') {
        logDebug(`[FRAGMENT] ${player.name} picked up #${fragment.id} | Carrying: ${player.carriedFragments}`);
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
        const fragment = game.board.getTimeFragment(player.timeline, player.position);
        game.board.removeTimeFragment(player.timeline, player.position);
        player.addCarriedFragment(1);
        game.addLog(`${player.name} picked up time fragment #${fragment.id}!`, true);
        if (typeof logDebug !== 'undefined') {
          logDebug(`[FRAGMENT] ${player.name} picked up #${fragment.id} (backward) | Carrying: ${player.carriedFragments}`);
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
function placeFixedPoint() {
  const player = game.getCurrentPlayer();

  if (!player.canPlaceFixedPoint()) {
    return { success: false, reason: 'No fixed points available' };
  }

  game.placeFixedPoint(player.timeline, player.position, player.id);
  player.modifyFixedPoints(-1);

  if (typeof logDebug !== 'undefined') {
    logDebug(`[FP PLACED] ${player.name} @ ${player.timeline}-${COLUMNS[player.position]} | Inventory: ${player.fixedPoints}`);
  }

  game.addLog(`${player.name} placed a fixed point at ${player.timeline}-${COLUMNS[player.position]}`);

  // Check for spot bonus
  const bonusSpot = game.board.getBonusSpot(player.timeline, player.position);
  if (bonusSpot) {
    player.modifyTimeCredits(bonusSpot.credits);
    game.addLog(`💰 ${player.name} earned +${bonusSpot.credits} time credits from bonus spot!`, true);
    if (typeof logDebug !== 'undefined') {
      logDebug(`[BONUS] ${player.name} +${bonusSpot.credits} credits | Total: ${player.timeCredits}`);
    }
  }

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
  const CREDIT_COST = 10;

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
    // Spend 10 credits
    player.modifyTimeCredits(-CREDIT_COST);
    game.addLog(`${player.name} spent ${CREDIT_COST} credits to remove ${opp.enemyName}'s FP at ${opp.timeline}-${COLUMNS[opp.position]}!`, true);
    if (typeof logDebug !== 'undefined') {
      logDebug(`[FP REMOVED] ${player.name} removed ${opp.enemyName}'s FP (credits) | Credits left: ${player.timeCredits}`);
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
    const direction = getAIMove();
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

  // PLACE FIXED POINT after movement complete (if AI decides to)
  // NOTE: This will be replaced with strategic AI decision function
  if (!turnEndedInLoop && player.canPlaceFixedPoint() && Math.random() < 0.5) {
    await new Promise(resolve => setTimeout(resolve, 25));
    const fpResult = placeFixedPoint();
    if (typeof onUpdate === 'function') onUpdate();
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
