/**
 * Character definitions for Anchored in Time
 * 29 unique characters with asymmetric abilities
 */

const CHARACTERS = [
  {
    id: 1,
    name: "Grok the Swift",
    era: "Prehistoric",
    strength: { type: "diceModifier", value: 1, params: { bonus: 1 }, description: "+1 to all dice rolls" },
    weakness: { type: "loseOnOne", description: "Rolling a 1 = lose entire turn" },
    special: { type: "cardImmunity", cards: ["Temporal Drag"], description: "Immune to 'Time Drag' cards" }
  },
  {
    id: 2,
    name: "Merchant of Time",
    era: "Medieval",
    strength: { type: "startingCredits", value: 10, params: { amount: 10 }, description: "Start with 10 time credits" },
    weakness: { type: "startingWormholes", value: 0, params: { count: 0 }, description: "Start with 0 wormholes" },
    special: { type: "cardImmunity", cards: ["Time Tax"], description: "Immune to 'Time Tax' card" }
  },
  {
    id: 3,
    name: "Centurion Maximus",
    era: "Ancient Rome",
    strength: { type: "loopFPs", value: 2, params: { count: 2 }, description: "Earn 2 Fixed Points per loop (instead of 1)" },
    weakness: { type: "diceModifier", value: -1, params: { bonus: -1 }, description: "-1 to all dice rolls" },
    special: { type: "fpRemovalCost", value: 15, params: { cost: 15 }, description: "Your FPs cost enemies 15 credits to remove (instead of 10)" }
  },
  {
    id: 4,
    name: "Paradox Weaver",
    era: "Far Future",
    strength: { type: "startingWormholes", value: 7, params: { count: 7 }, description: "Start with 7 wormholes (instead of 4)" },
    weakness: { type: "cannotPickupFragments", description: "Cannot pick up Time Fragments" },
    special: { type: "allWormholesOptional", description: "Can use own or enemy wormholes at will (both optional)" }
  },
  {
    id: 5,
    name: "Steam Baroness",
    era: "Industrial Revolution",
    strength: { type: "turnIncomeBonus", value: 2, params: { bonus: 2 }, description: "+2 credits per turn income" },
    weakness: { type: "fpRemovalCost", value: 12, params: { cost: 12 }, description: "FP removal costs you 12 credits (instead of 10)" },
    special: { type: "draw2ChooseOne", description: "Draw 2 cards at start of turn, choose 1 to keep" }
  },
  {
    id: 6,
    name: "Erik the Timewalker",
    era: "Viking Age",
    strength: { type: "stealOnEnemyFP", value: 3, params: { credits: 3 }, description: "Landing on enemy FP steals 3 credits from owner" },
    weakness: { type: "startingWormholes", value: 2, params: { count: 2 }, description: "Start with 2 wormholes (instead of 4)" },
    special: { type: "cardImmunity", cards: ["Wormhole Collapse"], description: "Immune to 'Wormhole Collapse' card" }
  },
  {
    id: 7,
    name: "Leonardo's Apprentice",
    era: "Renaissance",
    strength: { type: "bonusSpotBonus", value: 3, params: { extra: 3 }, description: "Bonus spots give +3 extra credits (on top of listed value)" },
    weakness: { type: "proximityRequired", value: 2, params: { range: 2 }, description: "Must place FP within 2 spaces of another player's FP" },
    special: { type: "seeFragments", description: "Can see opponents' carried fragments count" }
  },
  {
    id: 8,
    name: "Imhotep's Heir",
    era: "Ancient Egypt",
    strength: { type: "startingFPs", value: 3, params: { count: 3 }, description: "Start with 3 Fixed Points (instead of 0)" },
    weakness: { type: "slowFPGain", description: "Earn only 1 FP every 2 loops (instead of 1 per loop)" },
    special: { type: "adjacentPlacement", description: "Can place FP on positions adjacent to current (±1)" }
  },
  {
    id: 9,
    name: "Neon Flash",
    era: "Cyberpunk Future",
    strength: { type: "roll2PickHigher", description: "Roll 2 dice, pick the higher result" },
    weakness: { type: "cardBan", cards: ["Time Boost", "Forward Flash", "Temporal Acceleration"], description: "Cannot use Time Boost cards" },
    special: { type: "wormholeMoveBonus", value: 1, params: { bonus: 1 }, description: "When passing through wormhole, may move +1 extra space" }
  },
  {
    id: 10,
    name: "Quick Draw Quinn",
    era: "Wild West",
    strength: { type: "forceReroll", uses: 1, description: "Once per game, force another player to reroll their dice" },
    weakness: { type: "startingDebt", value: 5, params: { amount: 5 }, description: "Start with 5 credits in debt (must pay back first)" },
    special: { type: "immuneToLeader", description: "Immune to card effects from player in 1st place" }
  },
  {
    id: 11,
    name: "Pythia the Seer",
    era: "Ancient Greece",
    strength: { type: "scryDeck", value: 3, params: { cards: 3 }, description: "Look at top 3 cards of deck, put back in any order" },
    weakness: { type: "roll6Penalty", value: 4, params: { maxMoves: 4 }, description: "Rolling a 6 only gives 4 moves (cautious)" },
    special: { type: "copyAbility", uses: 1, description: "Once per game, copy another player's Special ability" }
  },
  {
    id: 12,
    name: "Wandering Blade",
    era: "Feudal Japan",
    strength: { type: "diceModifierConditional", condition: "assignedTimeline", value: 1, params: { bonus: 1 }, description: "+1 to dice when on your assigned timeline" },
    weakness: { type: "diceModifierConditional", condition: "otherTimelines", value: -1, params: { bonus: -1 }, description: "-1 to dice when on other timelines" },
    special: { type: "immuneToAttacks", description: "Cannot be affected by 'steal' or 'attack' card effects" }
  },
  {
    id: 13,
    name: "Nova Pioneer",
    era: "Space Age",
    strength: { type: "incomeOnAnyLoop", value: 1, params: { credits: 1 }, description: "Earn 1 credit every time any player completes a loop" },
    weakness: { type: "startingResources", credits: 0, wormholes: 0, params: { credits: 0, wormholes: 0 }, description: "Start with 0 credits and 0 wormholes" },
    special: { type: "fragmentBonus", value: 5, params: { credits: 5 }, description: "When collecting Time Fragment, gain 5 credits" }
  },
  {
    id: 14,
    name: "Sun Caller",
    era: "Aztec Empire",
    strength: { type: "destroyWormhole", perLoop: true, description: "Once per loop, destroy one enemy wormhole anywhere" },
    weakness: { type: "noWormholeGain", description: "Cannot create wormholes (only starts with 4)" },
    special: { type: "wormholeToll", value: 2, params: { credits: 2 }, description: "Earn +2 credits when any player uses your wormholes" }
  },
  {
    id: 15,
    name: "The Transmuter",
    era: "Dark Ages",
    strength: { type: "resourceConversion", params: { ratio: 5 }, description: "Once per turn: 5 credits ↔ 1 wormhole" },
    weakness: { type: "fpCostsWormhole", description: "All FP placement costs 1 wormhole (cannot place for free)" },
    special: { type: "immuneToCreditLoss", description: "Immune to all 'lose credits' card effects" }
  },
  {
    id: 16,
    name: "The Physician",
    era: "Medieval Plague",
    strength: { type: "defensiveAura", range: 2, params: { range: 2 }, description: "Players within 2 spaces cannot steal/attack you" },
    weakness: { type: "cardBan", cards: ["Grand Theft Temporal"], description: "Cannot use offensive cards" },
    special: { type: "proximityBonus", value: 3, params: { credits: 3 }, description: "Earn 3 credits when landing on same position as another player" }
  },
  {
    id: 17,
    name: "Stranded Voyager",
    era: "Deep Space Future",
    strength: { type: "diceModifierConditional", condition: "lastPlace", value: 2, params: { bonus: 2 }, description: "+2 to dice when in last place" },
    weakness: { type: "diceModifierConditional", condition: "firstPlace", value: -2, params: { bonus: -2 }, description: "-2 to dice when in first place" },
    special: { type: "swapPositions", uses: 1, description: "Once per game, trade positions with any player" }
  },
  {
    id: 18,
    name: "Liberator",
    era: "Age of Revolutions",
    strength: { type: "cheapFPRemoval", value: 5, params: { cost: 5 }, description: "FP removal costs only 5 credits (instead of 10)" },
    weakness: { type: "startingDebt", value: 5, params: { amount: 5 }, description: "Start with -5 credits in debt" },
    special: { type: "removeAndPlace", description: "When removing enemy FP, place your own FP there for free" }
  },
  {
    id: 19,
    name: "The Ascetic",
    era: "Ancient Monastery",
    strength: { type: "passiveIncome", value: 5, params: { credits: 5 }, description: "Earn 5 credits for each turn where you don't spend any resources" },
    weakness: { type: "creditCap", value: 15, params: { max: 15 }, description: "Cannot hold more than 15 credits (excess is lost)" },
    special: { type: "cardImmunity", cards: ["Time Storm", "Paradox Loop"], description: "Immune to Time Storm and Paradox Loop" }
  },
  {
    id: 20,
    name: "Inspector Paradox",
    era: "Victorian Era",
    strength: { type: "seeAllCards", description: "At start of turn, look at all opponents' cards" },
    weakness: { type: "cannotDrawCards", description: "Cannot draw cards (Special ability replaces card draw)" },
    special: { type: "stealCard", uses: 1, description: "Once per game, steal a card from another player" }
  },
  {
    id: 21,
    name: "The First Artist",
    era: "Upper Paleolithic",
    strength: { type: "bonusSpotBonus", value: 1, params: { extra: 1 }, description: "All bonus spots give +1 extra credit" },
    weakness: { type: "cannotPlaceAtEnds", description: "Cannot place FP on positions 0 or 9" },
    special: { type: "createBonusSpot", uses: 1, value: 3, params: { credits: 3 }, description: "Once per game, mark any position as +3 bonus spot" }
  },
  {
    id: 22,
    name: "Ice Stalker",
    era: "Ice Age",
    strength: { type: "huntBonus", value: 5, params: { credits: 5 }, description: "Earn 5 credits when landing on same position as another player" },
    weakness: { type: "mustMove", description: "Must move every turn (cannot choose to stay still)" },
    special: { type: "huntAbility", cost: 3, pushBack: 2, params: { cost: 3, pushBack: 2 }, description: "Pay 3 credits to force target player back 2 spaces" }
  },
  {
    id: 23,
    name: "First Harvester",
    era: "Neolithic Revolution",
    strength: { type: "universalIncome", value: 1, params: { credits: 1 }, description: "Earn 1 credit at end of every player's turn" },
    weakness: { type: "diceModifier", value: -1, params: { bonus: -1 }, description: "-1 to all dice rolls" },
    special: { type: "permanentFPs", description: "Fixed Points you place cannot be removed by any player" }
  },
  {
    id: 24,
    name: "Keeper of Records",
    era: "Ancient Sumer",
    strength: { type: "endgameBonus", value: 1, perFP: true, params: { points: 1 }, description: "At end of game, score 1 bonus point per FP placed" },
    weakness: { type: "startingWormholes", value: 1, params: { count: 1 }, description: "Start with only 1 wormhole" },
    special: { type: "recordCard", description: "Can 'record' any card effect and use it again next turn" }
  },
  {
    id: 25,
    name: "The Astronomer",
    era: "Late Neolithic",
    strength: { type: "remotePlacement", description: "When placing FP, may place on any position on your timeline (not just current)" },
    weakness: { type: "fpPerLoopCap", value: 1, params: { max: 1 }, description: "Can only place 1 FP per loop (even if you earn multiple)" },
    special: { type: "fpIncomeBonus", value: 1, params: { credits: 1 }, description: "All your FPs on same timeline give +1 credit income per turn (stacking)" }
  },
  {
    id: 26,
    name: "Quantum Chorus",
    era: "Post-Singularity",
    strength: { type: "roll2Average", description: "Roll dice twice, may use either result OR average (round down)" },
    weakness: { type: "extremeRollLock", description: "When rolling exact 1 or 6, must use that roll (cannot average)" },
    special: { type: "rewindTurn", uses: 1, description: "Once per game, rewind to start of previous turn and replay it" }
  },
  {
    id: 27,
    name: "Stellar Shepherd",
    era: "Galactic Diaspora",
    strength: { type: "endgameBonus", value: 2, perLoop: true, params: { points: 2 }, description: "At end of game, score 2 bonus points per loop completed" },
    weakness: { type: "startingResources", credits: -3, wormholes: 2, params: { credits: -3, wormholes: 2 }, description: "Start with 2 wormholes and -3 credits in debt" },
    special: { type: "incomeOnAnyFP", value: 1, params: { credits: 1 }, description: "Earn 1 credit every time any player places a FP" }
  },
  {
    id: 28,
    name: "The Fire Keeper",
    era: "Neanderthal",
    strength: { type: "adjacentFPCost", value: 15, params: { cost: 15 }, description: "Enemy FPs adjacent to yours (±1 position) cost 15 credits to place" },
    weakness: { type: "cannotMoveBackward", description: "Cannot move backward (even with Time Machine)" },
    special: { type: "positionToll", value: 2, params: { credits: 2 }, description: "When another player lands on your position, gain 2 credits" }
  },
  {
    id: 29,
    name: "The Stone Shaper",
    era: "Neanderthal",
    strength: { type: "freeWormholes", description: "Creating wormholes costs 0 credits (free)" },
    weakness: { type: "wormholeCap", value: 3, params: { max: 3 }, description: "Maximum of 3 wormholes at once (cannot hold more)" },
    special: { type: "fragmentConversion", value: 2, params: { wormholes: 2 }, description: "Once per loop, convert 1 Time Fragment into 2 wormholes" }
  }
];

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CHARACTERS };
}
