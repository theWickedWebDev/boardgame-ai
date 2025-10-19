/**
 * Strategic AI for Anchored in Time
 * Replaces random decision-making with goal-oriented strategy
 */

const TIMELINES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
const COLUMNS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Evaluate how close a player is to winning
 * @param {Player} player - The player to evaluate
 * @param {Game} game - Current game state
 * @returns {Object} - { claimed: [positions], missing: [positions], progress: number }
 */
function evaluateWinProgress(player, game) {
  if (!player.assignedTimeline) {
    return { claimed: [], missing: [0,1,2,3,4,5,6,7,8,9], progress: 0 };
  }

  // Find all FPs player has on their assigned timeline
  const playerFPs = game.board.fixedPoints.filter(fp =>
    fp.playerId === player.id && fp.timeline === player.assignedTimeline
  );

  const claimedPositions = playerFPs.map(fp => fp.position).sort((a, b) => a - b);
  const allPositions = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const missingPositions = allPositions.filter(pos => !claimedPositions.includes(pos));

  return {
    claimed: claimedPositions,
    missing: missingPositions,
    progress: claimedPositions.length
  };
}

/**
 * Get threat level of an enemy (how close to winning)
 * @param {Player} enemy - The enemy player
 * @param {Game} game - Current game state
 * @returns {number} - 0-10 (number of positions claimed)
 */
function getEnemyThreatLevel(enemy, game) {
  const progress = evaluateWinProgress(enemy, game);
  return progress.progress;
}

/**
 * Decide whether to place a Fixed Point at current position
 * @param {Player} player - Current player
 * @param {Game} game - Current game state
 * @returns {boolean} - True if should place FP
 */
function shouldPlaceFixedPoint(player, game) {
  if (!player.canPlaceFixedPoint()) return false;

  const currentTimeline = player.timeline;
  const currentPosition = player.position;

  // Check if I already have FP at this exact position
  const alreadyHaveFP = game.board.fixedPoints.some(fp =>
    fp.playerId === player.id &&
    fp.timeline === currentTimeline &&
    fp.position === currentPosition
  );

  if (alreadyHaveFP) return false; // Don't waste FP on already claimed position

  // HIGH PRIORITY: Am I on MY assigned timeline?
  if (currentTimeline === player.assignedTimeline) {
    return true; // Always place on assigned timeline (helps win condition)
  }

  // LOWER PRIORITY: I'm on enemy timeline - should I grief them?

  // Find who owns this timeline
  const timelineOwner = game.players.find(p => p.assignedTimeline === currentTimeline);

  if (timelineOwner) {
    const threatLevel = getEnemyThreatLevel(timelineOwner, game);

    // DEFENSIVE: They're close to winning (7+ positions)
    if (threatLevel >= 7) {
      return true; // Block them!
    }

    // OPPORTUNISTIC: I have FPs to spare (2+) and good spot bonus
    if (player.fixedPoints >= 2) {
      const bonusSpot = game.board.getBonusSpot(currentTimeline, currentPosition);
      if (bonusSpot && bonusSpot.credits >= 3) {
        return true; // Good value, take the bonus
      }
    }
  }

  // Otherwise save FPs for my assigned timeline
  return false;
}

/**
 * Decide whether to remove an enemy Fixed Point using fragment/credits
 * @param {Player} player - Current player
 * @param {Game} game - Current game state
 * @returns {boolean} - True if should remove enemy FP
 */
function shouldRemoveEnemyFP(player, game) {
  const opp = player.fragmentRemovalOpportunity;
  if (!opp) return false;

  // Only remove if it's on MY assigned timeline (blocking my win)
  if (opp.timeline !== player.assignedTimeline) {
    return false; // Don't care about other timelines
  }

  // Do I have a fragment to spend?
  if (player.hasCarriedFragments()) {
    return true; // Remove it! It's blocking my win
  }

  // Alternative: Do I have 10 credits to spend?
  // For now, AI only uses fragments (credits are more valuable for other things)
  return false;
}

/**
 * Choose direction when forced to traverse wormhole
 * Strategic evaluation of up vs down
 * @param {Player} player - Current player
 * @param {Game} game - Current game state
 * @param {number} currentPosition - Current column position
 * @returns {string} - 'up' or 'down'
 */
function chooseWormholeDirection(player, game, currentPosition) {
  const currentTimeline = player.timeline;
  const currentIndex = TIMELINES.indexOf(currentTimeline);

  // Get adjacent timelines
  const timelineAbove = currentIndex > 0 ? TIMELINES[currentIndex - 1] : null;
  const timelineBelow = currentIndex < TIMELINES.length - 1 ? TIMELINES[currentIndex + 1] : null;

  // PRIORITY 1: Time fragment exists?
  if (timelineAbove && game.board.hasTimeFragment(timelineAbove, currentPosition)) {
    return 'up'; // Go get it!
  }
  if (timelineBelow && game.board.hasTimeFragment(timelineBelow, currentPosition)) {
    return 'down'; // Go get it!
  }

  // PRIORITY 2: Enemy FP I can remove on MY assigned timeline?
  if (player.hasCarriedFragments() && player.assignedTimeline) {
    if (timelineAbove === player.assignedTimeline) {
      const hasEnemyFP = game.board.fixedPoints.some(fp =>
        fp.playerId !== player.id &&
        fp.timeline === timelineAbove &&
        fp.position === currentPosition
      );
      if (hasEnemyFP) return 'up'; // Go remove it!
    }

    if (timelineBelow === player.assignedTimeline) {
      const hasEnemyFP = game.board.fixedPoints.some(fp =>
        fp.playerId !== player.id &&
        fp.timeline === timelineBelow &&
        fp.position === currentPosition
      );
      if (hasEnemyFP) return 'down'; // Go remove it!
    }
  }

  // PRIORITY 3: Which enemy is closer to winning?
  let aboveThreat = 0;
  let belowThreat = 0;

  if (timelineAbove) {
    const ownerAbove = game.players.find(p => p.assignedTimeline === timelineAbove);
    if (ownerAbove) aboveThreat = getEnemyThreatLevel(ownerAbove, game);
  }

  if (timelineBelow) {
    const ownerBelow = game.players.find(p => p.assignedTimeline === timelineBelow);
    if (ownerBelow) belowThreat = getEnemyThreatLevel(ownerBelow, game);
  }

  // If either has 7+ positions, go block them
  if (aboveThreat >= 7 && aboveThreat > belowThreat) return 'up';
  if (belowThreat >= 7 && belowThreat > aboveThreat) return 'down';

  // PRIORITY 4: Which direction gets me closer to MY assigned timeline?
  if (player.assignedTimeline) {
    const myTimelineIndex = TIMELINES.indexOf(player.assignedTimeline);

    if (currentIndex > myTimelineIndex && timelineAbove) {
      return 'up'; // My timeline is above me
    }
    if (currentIndex < myTimelineIndex && timelineBelow) {
      return 'down'; // My timeline is below me
    }
  }

  // PRIORITY 5: Default tiebreaker
  if (timelineAbove) return 'up';
  if (timelineBelow) return 'down';

  // Should never reach here, but safety fallback
  return 'up';
}

/**
 * Get strategic movement decision
 * Replaces random getAIMove() with goal-oriented logic
 * @param {Player} player - Current player
 * @param {Game} game - Current game state
 * @param {Object} availableMoves - Available move directions
 * @returns {string} - 'left', 'right', 'up', 'down'
 */
function getStrategicMove(player, game, availableMoves) {
  const currentTimeline = player.timeline;
  const currentPosition = player.position;

  // RULE 1: Forced to traverse wormhole?
  if (player.mustTraverseWormhole) {
    return chooseWormholeDirection(player, game, currentPosition);
  }

  // RULE 2: At position 9 (finish line)?
  if (currentPosition === 9) {
    return 'right'; // Always complete loop
  }

  // RULE 3: Am I on MY assigned timeline?
  if (currentTimeline === player.assignedTimeline) {
    return 'right'; // Stay on it, keep moving forward
  }

  // RULE 4: NOT on my assigned timeline - navigate toward it
  if (player.assignedTimeline) {
    const myTimelineIndex = TIMELINES.indexOf(player.assignedTimeline);
    const currentIndex = TIMELINES.indexOf(currentTimeline);

    if (currentIndex < myTimelineIndex) {
      // Need to go down (A→B→C→...)
      if (availableMoves.canMoveDown) return 'down';
    } else if (currentIndex > myTimelineIndex) {
      // Need to go up (J→I→H→...)
      if (availableMoves.canMoveUp) return 'up';
    }
  }

  // RULE 5: Default - move forward
  return 'right';
}

// Export functions for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    evaluateWinProgress,
    getEnemyThreatLevel,
    shouldPlaceFixedPoint,
    shouldRemoveEnemyFP,
    chooseWormholeDirection,
    getStrategicMove
  };
}
