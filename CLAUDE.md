# Board Game Design - Working Notes

## Game Name

**Current Name:** "Anchored in Time" (temporary/working title)
**Previous:** "Timeline Racing"
**Selected:** October 18, 2025

The name "Anchored in Time" emphasizes the core mechanic of placing fixed points to anchor claims across timelines. Better captures the strategic territorial control aspect than the racing theme.

## Documentation Files

### Core Documentation
- **CLAUDE.md** (this file) - Technical design decisions, preferences, mechanics, requirements
- **story.md** - Narrative journey of development. Update regularly with breakthroughs, quotes, emotional moments, and key decisions. Purpose: preserve our collaborative story for when the game is amazing.
- **TODO.md** ⚠️ - **PERSISTENT TASK LIST** - Update at end of each session! Contains all pending work with file references for implementation details.
- **game-001-timelines.md** - Deep exploration of timeline racing mechanics
- **SESSION-NOTES-2025-10-18.md** - Session notes from character implementation
- **FIXES_2025-10-19.md** - Bug fixes and improvements (Oct 19, 2025)
- **SUMMARY_2025-10-19.md** - Complete system summary (Oct 19, 2025)

### Implementation Documentation
- **demo/CLAUDE.md** - Demo application architecture and file structure
- **demo/MECHANICS.md** - Complete game mechanics reference
- **demo/test/TESTING-FRAMEWORK-PLAN.md** - Testing framework documentation

### Character Documentation
- **designs/characters/alpha/temp-chars.txt** - ChatGPT prompts for 29 character card art generation
- **designs/characters/alpha/timeline.md** - Chronological timeline of all 29 character eras
- **designs/characters/CLAUDE.md** - Character design notes and balance decisions
- **demo/classes/characters.md** - Character implementation details

### Tournament Analysis System (Oct 19, 2025)
- **demo/test/README_HEADLESS.md** - ⚡ Headless tournament runner for fast batch testing (command-line, no browser)
- **demo/test-results/QUICKSTART.md** - ⭐ Start here! Quick start guide for tournament visualization
- **demo/test-results/README_CHARACTER_ANALYSIS.md** - 👤 Character-centric analysis (aggregate stats per character, NEW!)
- **demo/test-results/COMPLETE_WORKFLOW.md** - Full tournament analysis workflow (setup → analysis → iteration)
- **demo/test-results/GALLERY_GUIDE.md** - Interactive HTML gallery viewer features
- **demo/test-results/README_VISUALIZATION.md** - Technical details on visualization system
- **demo/test-results/WORKFLOW_DIAGRAM.txt** - ASCII diagram of complete workflow

## Development Strategy

**Current Phase:** Developing Candidate #1 (Time Stream Engineers with Fixed Points mechanic)
- Status: NOT 100% committed, fleshing out to properly evaluate
- Goal: Develop mechanics sufficiently to judge viability

**Future Phases:**
- Complete restart of discovery process (avoiding space/time/fixed points entirely)
- Generate Candidate #2 through fresh exploration
- Possibly generate Candidate #3
- Compare all candidates before final commitment

**Philosophy:** Invest deeply in ideas to understand them, but keep options open. Better to explore multiple paths than commit too early.

## Current Status & Approach
**What we're doing:** Deep refinement of Game Candidate #1 (Time Stream Engineers). Board structure, movement mechanics, and win conditions have crystallized. Currently working through detailed implementation questions.

**Latest Session (Oct 1, 2025):** Major breakthrough on board structure - moved from abstract rubber band/peg system to concrete branching timeline layout with looping mechanics and convergence endgame.

**Goal:** Design a family-friendly board game that:
- Works across age ranges (kids can play simply, adults find depth)
- Creates memorable, laugh-filled experiences
- Emphasizes strategy over luck
- Scales well for different player counts

**Method:** Exploring possibilities through questions, documenting preferences, then will synthesize into coherent game concept. Not committing to specific mechanics yet - all "yes" answers indicate openness, not requirements.

**Good question examples:**
- "Could you see this being a loud, active game where people are shouting and laughing?"
- "Could you see the game having moments where timing is crucial?"
- "Could you see the game creating memorable stories that players talk about after?"

**Off-track examples (too implementation-specific):**
- "Could you see the game working better on a grid/squares or with point-to-point movement?"
- Questions about specific deck mechanics or board layout details
- Getting into implementation before understanding the game's soul

## Core Design Preferences (from discovery questions)
**Note: "Yes" responses indicate openness to possibilities, not requirements. Final game may be simple and use only a subset of these elements.**
- **Dice**: Could work in the game
- **Cards**: Yes, as a component
- **Direct competition**: Yes, but uncertain about specific resources
- **Building/progression**: Players could build something over time
- **Asymmetric roles/abilities**: Strong yes (+1) - different characters/classes with strengths/weaknesses
- **Modular/changing board**: Possible option
- **Simultaneous actions**: Maybe, especially for co-op to reduce downtime
- **Turn length concern**: Must avoid long individual turns with 6+ players
- **Hidden information**: Could be key - kids love being "sneaky"
- **Trading/negotiation**: Yes - likes emergent "side deals" (Risk/Monopoly examples)
- **Betrayal mechanic**: Only if player-chosen, not forced roles
- **Combat/conflict**: Not opposed to it
- **Victory conditions**: No strong preference yet between race-to-goal vs fixed rounds
- **Player count**: Wide scalability ideal (even solo mode?), but not at quality cost
- **Luck vs skill**: Hates pure luck (War, Uno, Old Maid), prefers Risk over Monopoly
  - Luck as input to decisions, not determining outcomes
- **Resource management**: Yes
- **Area control**: Possibility
- **Set collection**: Yes
- **Tech tree/upgrades**: Yes
- **Storytelling/narrative**: Maybe
- **Fantasy setting**: Sure
- **Modern/contemporary setting**: Maybe
- **Cooperative elements**: Yes - even within competitive games
- **Missions/quests**: Yes - wants variety/collection, not repetitive
- **Event cards affecting all**: Yes
- **Social atmosphere**: Should generate shouting/laughing/heated fun moments
- **Racing elements**: Okay with racing to objectives, but not panicky/stressful
- **Plans getting wrecked**: Yes but painful - needs good reason/clever play
- **Shifting alliances**: Sure
- **Help self vs hurt others choices**: 5/9
- **Bluffing/deception**: 7/9
- **Creates memorable stories**: 8/9
- **Deep long-term planning**: 3/9
- **Catch-up mechanics**: 5/9
- **Timing crucial moments**: 2/9
- **Clever combos/synergies**: 8/9
- **Limited actions per turn**: 5/9
- **Spectacular endings**: 8/9
- **Built-in humor**: 9/9
- **Fun with wide age gaps**: 9/9
- **Drinking/party game**: 2/9
- **Personal playstyles emerge**: 9/9
- **Dramatic reversals**: 5/9 (nerve-touching but acceptable)
- **Replayability with same group**: 9++/9
- **"Take that" moments**: Yes but not central (maybe 4/9?)
- **Everyone has a chance until the end**: 10/9 - crucial, no clear losers lagging
  - Note: Maybe not even about "winning" - could be everyone wins/loses together, or mixed outcomes
- **Simultaneous table eruptions**: 9/9
- **Table space needs**: Could work with lots (has 3D printer), but not required
- **Physical dexterity elements**: 4/9
- **Real-time elements**: 4/9
- **Player elimination**: 0/9 - absolutely not
- **Multiple scoring paths**: 8/9
- **Creativity as option not requirement**: Players can be creative (arranging elements thoughtfully) OR just play functionally (random arrangement still works) - both valid approaches

## Key Design Pillars Emerging
1. Strategic decisions matter more than luck
2. Asymmetric player powers/roles
3. Hidden information creates engagement
4. Quick turns or simultaneous play to minimize downtime
5. Scalable complexity (family-friendly but engaging for adults)

## Game Soul Concepts (from synthesis)

### The Chaotic Orchestra
- Highest scores cluster around humor (9), memorable stories (8), clever combos (8), personal playstyles (9), simultaneous eruptions (9)
- Everyone conducting their own symphony but occasionally crashes together in glorious chaos
- Controlled mayhem where individual genius meets group insanity

### The Sneaky Negotiator  
- Hidden info + emergent side deals + bluffing (7) + shifting alliances
- No forced betrayal, low "take that" (4)
- Diplomatic intrigue through whispers and winks, not mean backstabbing
- Family survival theme fits perfectly - secretly hoarding while pretending to help

### The Equalizer Engine
- Everyone has a chance (10/9) + multiple scoring paths (8) + no elimination (0)
- Tension without despair
- Being ahead makes you target, being behind gives options
- Constantly recalibrating game state

### The Creative Sandbox
- Creativity optional, personal playstyles (9), multiple paths
- Less puzzle to solve, more instrument to play
- Different engagement styles all feel valid

### What's NOT wanted (consistently low scores)
- Drinking game (2)
- Timing pressure (2) 
- Long-term planning (3)
- Dexterity elements (4)
- **Core insight: Strategy without stress, thinking without paralysis**

## Theme Concepts to Explore
### "Family Survival" Concept
- Comedy/chaos theme about family managing daily crises
- Players choose roles: mother, crazy uncle, preschool girl, neighbor, etc.
- Challenges like forgotten birthdays, soccer games, crying babies
- Would allow player scalability (character generation like D&D)
- Note: Just one fun possibility, not final direction

### "Space/Time Travel" Concept
- Space exploration, galaxies, stars, travelling
- Possibly time travel mechanics
- Could combine with asymmetric roles (different alien species? time travelers from different eras?)
- Note: Another exploration path

### "Hidden Setup/Deduction Warfare" Concept
- Like Battleship's setup phase - players arrange "their stuff" secretly
- But instead of pure luck guessing, strategic ways to discover/overcome opponents
- Hidden information but with deduction/strategy not random guessing
- Could be literal war or abstract conflict
- Players building something secret then having to defend/attack strategically

### "Reality Control Powers" Concept
- Based on question: "god-like control over Time, Space, Matter, or Mind?"
- Stephen: "That question itself could be the start of an entire game"
- Players choose fundamental force to control, each with different mechanics
- Note Stephen's insight: "time and space are one in the same, space-time and that also includes matter"
- Could explore interconnections between powers rather than treating as separate

### "Secret Envelope Passing" Mechanic (BREAKTHROUGH!)
- Inspired by Underground Railroad concept
- Physical envelopes with secret documents inside
- Public papers that everyone can read
- "Double-secret tag-along things" - hidden items passed with obvious ones
- Stephen: "what if part of the game requires you to pass things around to different players"
- Core mechanic potential: smuggling/trading with hidden information
- Must be kid-friendly theme (no actual illegal activities)

## Keyword Discovery Process (In Progress)
**Goal:** Identify 3±1 core keywords to guide game design exploration

**Methodology:** 20 rapid-fire choice questions (pick 1 of 3 options)
- Can be used later as "poll the audience" tool for playtester feedback
- Stephen noted these questions are fun even without game context - personality assessment aspect

## CORE KEYWORDS (Final)
**The foundation for all design decisions:**

1. **REVEAL** - The emotional core. Payoff moments. "Reveal something you've been crafting all along."
2. **NETWORKS** - The mechanical core. Players interconnected through negotiation, affecting each other.
3. **ADAPTATION** - The skill expression. React and adjust (not deep planning). Creativity in response.
4. **ACCESSIBILITY** *(design constraint)* - Must work for wide age gaps. Inclusive play.

These capture: the WHY (Reveal), the HOW (Networks), the SKILL (Adaptation), and the WHO (Accessibility).

## CORE DESIGN REQUIREMENTS

**Asymmetric Player Characters (HIGH PRIORITY)**
- Players choose from pre-made character cards at game start
- NOT just colored tokens with identical properties
- **Target:** 25 unique character cards (expanded from 10-20 goal)
- Characters should feel meaningfully different in playstyle
- Ties to asymmetric roles preference (+1 enthusiasm from discovery)

**Character Card Structure:**
- 1 Strength (rated 6-10, where 5 is neutral)
- 1 Weakness (rated 1-6, where 5 is neutral)
- 1 Neutral Modifier (flavor/variety, no numerical advantage)
- **Balance Rule:** Strength + Weakness = 10-12 (±1 flexibility for tuning)
- Examples: 10+1, 9+2, 8+3, 7+4, 7+5, 6+5 all valid

**⭐ Character Design Guide (NEW - October 20, 2025):**
- **Location:** `/designs/characters/CHARACTER_DESIGN_GUIDE.md`
- **Data-driven power level ranges** (based on 308-game gauntlet testing)
- **Anti-patterns to avoid** (e.g., +3 credits per FP = 81.5% win rate)
- **Approved ability categories** with proven examples
- **Testing methodology** for balancing new characters
- **REQUIRED READING** before designing new characters!

**Current Progress:**
- ✅ 29 ChatGPT art generation prompts created
- ✅ Theme: "Time Refugees from Different Eras"
- ✅ Era span: Ice Age (~40,000 BCE) → Deep Space Future (~3000+ CE)
- ✅ 8/29 characters implemented and tested
- ✅ Comprehensive design guide created from gauntlet data
- ⚠️ 1 character identified as broken (Imhotep v1: 81.5% win rate)
- 📋 Next: Redesign Imhotep, test remaining 21 characters
- 📁 Location: `/designs/characters/alpha/temp-chars.txt`

**Character Distribution:**
- Ancient/Prehistoric (6 chars): Cave Painter, Mammoth Hunter, Grok, Farmer, Scribe, Astronomer
- Classical (3 chars): Egypt, Greece, Rome
- Medieval (6 chars): Dark Ages, Monastery, Viking, Aztec, Medieval, Plague
- Renaissance-Revolution (4 chars): Renaissance, Japan, Revolution, Industrial
- Modern-Future (6 chars): Wild West, Victorian, Space Age, Cyberpunk, Far Future, Deep Space

## LEADING THEME CANDIDATES (from setting exploration)

**Top Tier (8/9):**
- **Constellation Variants** (Star Collectors, Night Sky Cartographers, Constellation Weavers)
  - Set collection → power bonuses (Risk-style)
  - Temporary lines that can break/lock
  - Stars cycle back to neutral to prevent domination

**Strong Contenders (7/9):**
- **Garden Architects** - Secret envelope mechanic perfect fit! Sabotage/help neighbors through "fertilizer" vs "roundup" deception
- **Asteroid Belt** - Mining colonies, resource networks
- **Bustling Marketplace** - Traders, secret deals
- **Archaeological Dig** - Stargate SG1 vibes
- **Enchanted Library** - Magical books, spell interactions

**BREAKTHROUGH THEME:**
- **Time Stream Engineers / Timeline Racing** - "everytime you mention 'time stream' or 'paradoxes' or 'past/future' I get a bit giddy and excited"
  - Core: Racing through time on branching timelines toward unknown endpoint
  - Fixed points as main mechanic (checkpoints, steal zones, strategic anchors)
  - Time units as resource/currency
  - Time machine as ultimate goal/macguffin
  - STATUS: Deep exploration in progress - see game-001-timelines.md for full details

## CORE GAME MECHANICS (Time Stream Engineers)

### The Central Insight
Stephen: "maybe 'fixed points' are essentially the MAIN mechanic of the entire game......"

**Not "a time travel game with fixed points" - it's "a fixed points game themed around time travel."**

### The Core Loop Discovery
Everyone racing from PAST → PRESENT (or START → ENDPOINT)

**Movement System:**
- **Following existing timelines = FAST** (roll 6 = move 12 spaces on established path)
  - Exploiting someone else's path
  - Creates interdependence (NETWORKS keyword!)
- **Forging new timelines = SLOW** (roll 6 = move 6 spaces breaking new ground)
  - Unique path creation
  - Strategic choice: fast but dependent vs slow but independent

**Fixed Points = Checkpoints:**
- Lock in your progress so path doesn't collapse
- Limited resource (like football timeouts)
- Strategic timing: Lock now (safe/mediocre) vs risk it (better position/vulnerable)
- Solves "everyone has a chance" (10/9 requirement) - can't fall too far behind checkpoints

**Getting Stranded:**
- "Dad's stuck in the dinosaur age!" = hilarious family moments
- Wrong timeline branch = limited options until you escape

**The REVEAL Moment:**
- Your timeline route IS what you've been crafting
- When you reach endpoint, your path is revealed and scored
- Maybe score for traffic on your timeline? (Others using your path validates it)

### Era-Based Abilities (50/50 - keep light if included)
**The Board = Timeline Eras:**
- Prehistoric → Ancient → Medieval → Industrial → Modern → Future
- Each era unlocks different actions
- Position determines what you CAN do

**Examples (concept only):**
- Prehistoric: Brute force, limited cooperation
- Medieval: Trading/negotiation unlocks
- Industrial: Fast travel, mass gathering
- Modern: Communication across eras
- Future: Powerful but unstable abilities

**Strategic Implications:**
- Route choice matters (need to visit certain eras for abilities?)
- Character synergy (specialists in certain eras?)
- Stuck = Limited options until you progress
- Network opportunities (need someone's timeline through specific era)

### Fixed Point Variants (All could layer together):

**A. Random Discovery**
- Dice/cards spawn new fixed point locations
- Race to reach them

**B. Hidden/Uncoverable**
- Fixed points exist but must be investigated/revealed
- Detective work element

**C. Purchaseable Checkpoints (CORE)**
- Limited store: 3-5 per player (like timeouts)
- OR shared pool (creates competition)
- When to lock = critical decision

**D. Offensive/Defensive**
- Lock yours AND unlock opponents
- Overlapping points bind multiple players
- Shared fate mechanics

**E. Machine Breaking**
- Remove fixed points (high risk/reward)
- Late game power
- Creates dramatic reversals

**Mode-Specific Applications:**
- **Co-op:** Hidden points to uncover, shared pool, defend against chaos removing points
- **PvP:** Random discovery, individual timeouts, offensive locking
- **1-vs-Rest:** Saboteur breaks points, group has larger pool, overlapping creates shared fate

### Open Questions:
1. **Endpoint:** Pre-determined? Players vote at start? Random each game? Mode-dependent?
2. **Wormholes:** Random spawns? Player-created? Character abilities?
3. **First to finish:** Game over? Or score and continue?
4. **Scoring:** Traffic on your timeline? Distance traveled? Efficiency? Checkpoints claimed?
5. **Era abilities:** How complex? How many per era? Required or optional mechanic?

### Why This Works:
- **REVEAL:** Crafted timeline path reveals at end
- **NETWORKS:** Following others' paths creates interdependence
- **ADAPTATION:** Board morphs as players create branches
- **ACCESSIBILITY:** Roll dice, move pieces (simple), but route strategy emerges naturally
- **Humor:** Getting stranded, paradoxes, timeline chaos
- **Everyone has chance:** Checkpoints prevent runaway leaders
- **No elimination:** Everyone racing to endpoint, multiple scoring opportunities

## Latest Mechanical Breakthroughs (Oct 1, 2025)

### Board Structure - Branching Timelines
```
PAST ←—————————————————————————————————————→ FUTURE
BIG BANG
    ●—●—●—●—●—●—●—●—●—●—●—●—●—●  Timeline A
       \      |     |               ↺ Loop!
        ●—●—●—●—●—●—●—●—●—●—●—●  Timeline B
             \      |               ↺
              ●—●—●—●—●—●—●—●—●  Timeline C
                   \                ↺
                    ●—●—●—●—●—●  Timeline D
                         \          ↺
                          ●—●—●—●  Timeline E
                               \    ↺
                                ●—●  Timeline F
```
- All players start at Big Bang
- 6 timelines with different lengths and characteristics
- Branch points (\) where timelines split
- Wormholes (|) allow jumping between timelines
- Reaching endpoint loops back to start with rewards

### Timeline Characteristics
- **Timeline A:** Fast movement, few obstacles, longest loop
- **Timeline D:** Many obstacles but fast movement (high risk/reward)
- **Timeline F:** Slow movement, shortest loop (quick cycles)
- **Each endpoint:** Unique reward (time units, abilities, etc.)

### Looping Mechanic
- Completing a timeline returns you to Big Bang
- Gain rewards (time units, bonuses, power-ups)
- Each lap potentially changes difficulty/rewards
- Strategic: Jump to different timeline just before endpoint to grab desired reward

### Convergence Endgame
- Game starts with 6 divergent timelines
- As game progresses, timelines begin collapsing/merging
- Time machine holder drives convergence (destructive power)
- Game ends when all timelines converge into ONE
- All fixed points concentrate on final timeline

### Win Condition - IMPLEMENTED
- **Game End:** First player to complete 3 loops triggers scoring
- **Scoring:** (Fixed Points × 3) + (Time Credits × 1) = Total Score
- **Winner:** Highest total score
- Time credits = resource currency (also worth 1 pt each at game end)
- Fixed points must be placed on board to count for scoring

---

**All 20 Keyword Choices:**
1. Q1 (Discovery/Construction/Manipulation) → **Construction**
2. Q2 (Chaos/Order/Balance) → **Balance**
3. Q3 (Secrets/Alliances/Resources) → **Resources**
4. Q4 (Competition/Cooperation/Negotiation) → **Negotiation**
5. Q5 (Reveal/Accumulate/Transform) → **Reveal**
6. Q6 (Timing/Positioning/Momentum) → **Momentum** (very hard choice)
7. Q7 (Adaptation/Commitment/Deception) → **Adaptation**
8. Q8 (Expansion/Consolidation/Disruption) → **Expansion**
9. Q9 (Layers/Chains/Networks) → **Networks** (torn between 1 & 3)
10. Q10 (Exploration/Exploitation/Exchange) → **Exploitation**
11. Q11 (Synchronization/Asymmetry/Escalation) → **Synchronization**
12. Q12 (Territory/Influence/Assets) → **Assets**
13. Q13 (Patterns/Stories/Systems) → **Patterns**
14. Q14 (Risk/Certainty/Probability) → **Probability**
15. Q15 (Efficiency/Creativity/Strategy) → **Creativity** (very torn, almost chose Strategy)
16. Q16 (Tension/Surprise/Satisfaction) → **Tension**
17. Q17 (Community/Rivalry/Independence) → **Independence** (wanted all 3!)
18. Q18 (Depth/Accessibility/Variety) → **Accessibility** (wanted 2 & 3)
19. Q19 (Spectacle/Subtlety/Cleverness) → **Cleverness**
20. Q20 (Emergence/Design/Expression) → **Design**

## Future Development Ideas
- **Poll the Audience:** Create regular polls/surveys for friends and potential players
  - Can use keyword questions as personality/thought assessments
  - Generate discussions about similarities/differences in responses
  - Gather feedback on design decisions throughout development
  - Make it a recurring activity (daily/weekly polls during work breaks)

## Stephen's Core Interests/Patterns (from exploration)
- **Hidden complexity that reveals itself** - long cons, crafting reveals
- **Control within chaos** - apocalypse but with safety rules, testing yourself with guardrails
- **Teaching through metaphor and demonstration** - conceptual bridging
- **Competition as learning** - hates luck losses, loves learning from better players
- **Freedom to explore** - teleportation, detective work, investigation
- **Protecting group experience over personal victory** - modulates competition style based on game length and player engagement
- **Identity/perspective twists** - Fight Club style "everyone connected" reveals
- **Childhood patterns**: collecting/trading, patient strategy, systems mastery, building

## Emerging Theme Direction
"Something about orchestrating/revealing interconnected plans where players are simultaneously competing and inadvertently helping each other build toward spectacular revelations"
- Stephen: "oh its tracking alright"

## Games Referenced
- **Likes elements of**: Risk (strategic despite dice), Chess (simple rules/deep gameplay)
- **Dislikes**: War, Uno, Old Maid (pure luck), Monopoly (too luck-heavy)
- **Family game examples**: Ticket to Ride, King of Tokyo (different engagement levels)

---

## LATEST SESSION - Foundation Reset & Working Rules

**Major Simplification:** Stripped back to clean slate board, simplified movement, established working rules.

### Board Structure
- 6 parallel timelines (A-F), all 20 nodes long, all equal difficulty
- Coordinate system: 0-9, A-K (hexadecimal style for columns 10-20)
- No pre-printed connections - blank board
- All players start at column 0, choose which timeline

### Working Rules Established
1. **Looping:** Linear movement 0→K, then K→0 (earn 1 fixed point per loop)
2. **Direction:** Forward only (PAST→FUTURE), exceptions via time machine/characters
3. **Fixed Points:** Place only on current space, can stockpile, permanent once placed
4. **Time Credits:** Physical tokens (resource, not victory points), starting amount TBD
5. **Turn Structure:** Draw card (undefined) → Roll d6 → Move → Optional fixed point placement

### Wormholes - Player-Created Mid-Movement
- Cost time credits (expensive)
- Place during movement: Roll 5, move to space 3, create wormhole, jump to adjacent timeline, continue
- Adjacent only (same column, ±1 row)
- **Passing through:** Choose to use or continue
- **Landing exactly:** Forced through automatically
- **Fixed point override:** Must use wormhole if fixed point present

### Removed/Tabled
- Fast follow vs slow forge
- Timeline characteristics (all equal now)
- Branch points
- Pre-existing wormholes
- Loop rewards as time units
- Era-based abilities

### Now Defined (October 2025 Implementation)
- ✅ **Win condition:** First to 3 loops, score = (Fixed Points × 3) + Time Credits
- ✅ **Time machine mechanics:** Spawns at K after first loop, enables backward movement
- ✅ **Card deck:** 16 cards implemented (movement, resources, chaos, theft)
- ✅ **Board structure:** 9 timelines × 21 positions, hexadecimal notation
- ✅ **Movement system:** Forward/backward/vertical with wormholes
- ✅ **Loop completion:** Wrap K→0, gain 1 fixed point per loop

### Still Undefined
- Timeline convergence mechanics (how 9→1 timeline collapse)
- Time credit costs for actions (currently not consumed)
- Character cards with asymmetric abilities
- Era-based abilities (50/50 on inclusion)
- Advanced Time Machine powers beyond backward movement

---

## MAJOR PIVOT: "CLAIM YOUR TIMELINE" WIN CONDITION (October 18, 2025)

### Complete Win Condition Overhaul
**Old System (Deprecated):** First to 3 loops → score by FP × 3 + Credits → highest wins
**New System (Current):** First to claim ALL 10 positions on assigned timeline = instant win

**Key Changes:**
- Each player randomly assigned a timeline at game start
- Must place YOUR fixed points on positions 0-9 of YOUR timeline
- Enemies can grief by placing their FPs on your timeline (blocking you)
- Time Fragments + Time Credits = removal tools for enemy FPs

### Enemy FP Removal Mechanics
**When landing on enemy FP on YOUR assigned timeline:**
- **Option A:** Spend 1 Time Fragment to remove it
- **Option B:** Spend 10 Time Credits to remove it

**Strategic Implications:**
- Fragments are scarce (4 total at column 7, one per assigned timeline)
- Credits earned through gameplay (turn income + bonuses)
- Creates territorial warfare: grief enemies, defend your timeline

### Credit Economy System
**Income Sources:**
- **Turn income:** 1 base credit + 1 per owned FP on your assigned timeline
  - Early game: 1 credit/turn
  - Mid game: 3-6 credits/turn
  - Late game: 11 credits/turn (with full timeline control)
- **Spot bonuses:** +2/+3/+5 credits when placing FP on bonus spots
- **Card effects:** Various cards grant/remove credits

**Expenses:**
- Remove enemy FP: 10 credits
- Future mechanics (character abilities, etc.)

**Game Start:**
- All players: 0 credits, 0 wormholes, 0 fixed points
- Start at position 0 of assigned timeline
- Earn everything through gameplay

### Spot Bonus System (NEW)
**Trigger:** Placing FP on bonus spot awards time credits
**Pattern:** Geometric diamond/hourglass (12 spots total)
- 2× +5 credits (center: A-5, J-5)
- 6× +3 credits (middle ring: B-3, B-7, E-1, E-9, F-1, F-9, I-3, I-7)
- 4× +2 credits (outer: C-2, C-8, H-2, H-8)

**Strategic value:** Plan FP placement routes to maximize credit income for removal costs

---

## CURRENT IMPLEMENTATION STATUS (October 19, 2025)

### Fully Working Demo
**Location:** `/demo/test/` directory
**Files:** `index.html` (UI) + `index.js` (logic) + `/classes/` (domain)
**Status:** ✅ Complete playable game with "Claim Your Timeline" win condition and 29 unique characters

### Implemented Features

**Character System:** [NEW - Oct 19]
- **29 unique characters** spanning Neanderthal → Post-Singularity
- **Asymmetric abilities** with Strength + Weakness + Special
- **Balanced design** using 10-12 point system (Strength + Weakness = 10-12)
- **Ability types implemented:**
  - Card draw mechanics (draw 2/choose 1, no card draw)
  - Dice modifiers (simple, conditional based on timeline/placement/rank)
  - Starting resource modifications (credits, wormholes, FPs)
  - Turn income bonuses (+2 credits/turn)
  - Loop completion bonuses (2 FPs/loop, 1 FP/2 loops)
  - Special dice rolling (roll 2 pick higher, roll 2 average)
  - Fragment interactions (+5 credits on pickup, cannot pickup)
  - Wormhole traversal rules (all wormholes optional)
  - FP removal cost modifiers (5 credits, 12 credits)
  - Landing bonuses (+5 credits, +3 credits, tolls)
  - Spot bonus enhancements (+3 extra, +1 extra)
  - Advanced placement (remote placement, adjacent placement)
  - Resource conversion (5 credits ↔ 1 wormhole)
- **Character selection UI** in test harness
- **All abilities integrated with AI** for automated balance testing

**Board & Movement:**
- **10 parallel timelines (A-J), 10 positions each (0-9)** [Updated Oct 15]
- Forward movement (always available)
- Backward movement (requires Time Machine)
- Vertical movement (creates/uses wormholes)
- Direction locking (can't go forward AND backward same turn)
- **Mandatory wormhole traversal (landing on wormhole = forced)** [Updated Oct 15]
- Loop completion with wrapping (9→0)

**Resources:**
- **Wormholes: 4 per player at start**, create permanent openings [Updated Oct 18]
- Fixed Points: Earn 1 per loop, place on current position
- Time Credits: Start with 0, earn via turn income and spot bonuses

**Time Fragments:** [Updated Oct 18]
- 4 total at column 7 (one per assigned player timeline)
- Pick up by landing on them (carried, stealable)
- Used to remove enemy FPs (1 fragment = remove 1 FP)
- No longer banked or tracked for win condition

**Time Machine:**
- **Spawns at position 9 after first loop completion** [Updated Oct 15]
- Collection by landing on it
- Stealing by landing on holder
- Enables backward movement
- Visual marker (⏰) on holder's token
- **Bug Fix (Oct 15):** No longer respawns after collection

**Card System (16 cards):**
- Time Boost: +2/+3 moves
- Time Drag: -1 move, skip turn
- Wormhole cards: Gain 2/3 wormholes, collapse random wormhole
- Credit cards: Gain 3/lose 2 time credits
- Teleport: Jump to adjacent timeline, forward 3 spaces
- Interactive: Time Storm (all move), Grand Theft Temporal (steal machine)
- Anchor: Gain 1 fixed point
- Silly: Déjà Vu, Butterfly Effect (reroll)

**Win Condition:** [Updated Oct 18]
- Each player assigned a unique timeline at game start
- First to place their FPs on ALL 10 positions (0-9) of their assigned timeline = instant win
- No scoring, no loops needed - pure territorial control
- Enemy FPs can block your positions (must remove with fragments or 10 credits)

**AI Players:**
- 3 AI opponents with decision-making
- Strategy: forced moves, wormhole usage, backward movement, creation
- Automated turns with delays for visibility

**Visual Features:** [Updated Oct 18]
- Grid board with color-coded elements
- Player tokens with Time Machine marker (⏰)
- **Wormhole ownership indicators (colored borders: red=P1, blue=P2, green=P3, orange=P4)**
- **Fixed point ownership indicators (colored "F" markers by player)**
- **Assigned timeline indicators (🎯 icon in player stats)**
- **Spot bonus markers (visible credit values on board)**
- Current player panel with full stats
- Card display panel with last drawn card
- Movement controls with arrow pad + End Turn button
- **Fragment removal button (when landing on enemy FP)**
- Game log with highlighted important events
- **Win condition banner (🏆 overlay when player claims timeline)**
- Debug controls (card selection, dice forcing)
- Test scenario loaders (Rewrite History + Win Condition tests)
- **Interactive rulebook with collapsible sections**
- **Test scenario loaders with emoji-based instructions**

### Architecture Quality
- **Clean separation:** Domain classes, game logic, UI layer
- **No DOM in logic:** All game functions are pure
- **State-driven rendering:** Single updateUI() re-renders everything
- **Modular code:** Each file has single responsibility

### Testing & Debugging [Enhanced Oct 19]
- **Automated Character Balance Testing:**
  - Character selection dropdowns (Alice and Bob)
  - Configurable game count (1, 3, 5, or 10 games)
  - Visual playback with real-time board updates
  - Game counter labels (Game 1/3, 2/3, 3/3)
  - Single CSV export with all games
  - Win rate summaries and aggregate statistics
  - Turn-by-turn data with character names
- **Tournament System (NEW - Oct 19):**
  - **Full automated tournament** with all 29 characters
  - **Single-elimination bracket** (32 slots: 29 chars + 3 byes)
  - **3 games per matchup** for statistical significance (fast testing mode)
  - **~87 total games** per tournament run
  - **Interactive bracket visualization** with live updates
  - **Winner progression:** Round 1 → Round 2 → Quarterfinals → Semifinals → Finals
  - **Visual indicators:** Active matchup highlighting, winner backgrounds, bye styling
  - **Tournament statistics:** Current round, matchup, games completed, champion
  - **TWO CSV exports:**
    1. `tournament_bracket_*.csv` - Bracket results (who won each matchup)
    2. `tournament_games_*.csv` - ⭐ **TURN-BY-TURN DATA** for all games (critical for balance analysis)
  - **Tie-breaking system:** Win count → if tied, char1 advances
  - **Board playback** shows every game during tournament
  - **Automated character balance analysis** at scale
- Manual playtesting via HTML interface
- AI players for automated testing (strategic, goal-oriented)
- Debug log system for state tracking
- Forced card/dice selection for scenarios
- Time Machine state logging
- Test scenario loaders for edge cases

### Tournament Data Visualization System (Oct 19, 2025) 🆕
**Location:** `/demo/test-results/`

**Complete workflow for analyzing tournament results with interactive visualizations.**

#### Core Components:
- **setup_and_run.sh** - ⭐ Main entry point (one command does everything)
- **visualize_tournament.py** - Generates 6-graph analysis charts per game
- **generate_gallery.py** - Creates interactive HTML gallery viewer
- **view_charts.html** - Browser-based gallery (auto-opens after visualization)
- **venv/** - Python virtual environment (auto-created on first run)
- **charts/** - Generated PNG files (one per game)

#### Quick Start:
```bash
cd /home/stephen/Documents/boardgame/demo/test-results
./setup_and_run.sh tournament_games_2025-10-19T13-55-28.csv --all
```

#### What Gets Generated:
**Per-Game Charts (6 graphs each):**
1. **Credit Accumulation** - Income over time (detect hoarding/starvation)
2. **Wormhole Resources** - Usage patterns (detect waste/shortage)
3. **Fixed Points** - Inventory vs Placed on assigned timeline (win progress tracking)
4. **Time Fragments** - Collection patterns
5. **Credit Efficiency** - Average credits per turn (running average)
6. **Win Progress %** - Path to 10 FPs (detect stalls/delays)
7. **Summary Stats** - Final resources, winner, turn count, efficiency metrics

#### Interactive Gallery Features:
- 🖼️ Grid or single-column view toggle
- 🔍 Click to enlarge (full-screen modal)
- ⌨️ Keyboard navigation (← → arrows, ESC to close)
- 🔎 Filter games by number (type "2,5,12")
- 📊 Auto-regenerates every visualization run
- 🎨 Beautiful dark theme matching game aesthetic

#### Balance Analysis Capabilities:
**Identifies:**
- Credit hoarding (100+ credits unused)
- Credit starvation (stuck at 0-5)
- Wormhole waste (10+ unused at game end)
- Slow pacing (100+ turns)
- Fast pacing (<30 turns)
- FP progress stalls (stuck at 7/10 for 20+ turns)
- Character-specific resource patterns
- Win condition efficiency differences

#### Documentation:
- **QUICKSTART.md** - Start here! Quick reference
- **COMPLETE_WORKFLOW.md** - Full process (tournament → visualization → analysis → iteration)
- **GALLERY_GUIDE.md** - Gallery viewer features
- **README_VISUALIZATION.md** - Technical implementation details
- **WORKFLOW_DIAGRAM.txt** - ASCII workflow diagram

#### Dependencies:
- Python 3.12+ with venv
- matplotlib (auto-installed on first run)
- Modern web browser for gallery

### Recent Fixes (October 19, 2025)
**1. Fixed Point Ownership Display Bug (CRITICAL):**
- **Problem:** Board showed generic "F" for all FPs regardless of owner, making timelines appear "full" when they had mixed ownership
- **Solution:** Color-coded FP markers by player (F1=red, F2=blue, F3=teal, F4=yellow)
- **Files Modified:** `/demo/test/test-harness.html` (lines 577-615 rendering, lines 245-265 CSS)
- **Impact:** Visually explains why games continue after timeline looks "full" - FP removal warfare is now visible!

**2. Tournament Game Data Export (CRITICAL):**
- **Problem:** Tournament only exported bracket summary, not turn-by-turn data needed for balance analysis
- **Solution:** Added second download button "Download Game Data (All Turns)"
- **Files Modified:** `/demo/test/test-harness.html`
- **Impact:** Can now analyze resource patterns, character balance, game pacing with full metrics!

### Known Issues
- **None** (All known bugs fixed as of October 19)

### Next Development Steps
1. **Headless Tournament Runner** - Non-visual batch testing for CI/CD
2. **Continue Balance Testing:** Full 29-character tournament with visualization analysis
3. **AI Strategy Tuning:** Improve assigned timeline prioritization
4. **Character Balance Iteration:** Adjust based on tournament visualization insights
5. **Timeline Convergence:** Implement endgame collapse mechanic
6. **Time Credit Economy:** Add costs for wormhole creation
7. **More Cards:** Expand deck to 30-50 cards
8. **Polish:** Animations, sound effects, better visual feedback

---

## CHARACTER BALANCE TESTING RESULTS (October 19, 2025)

### Testing Infrastructure
- **Character Selection UI:** Dropdown menus for Alice and Bob to select specific characters
- **Configurable Game Count:** 1, 3, 5, or 10 games per test session
- **Visual Playback:** Watch all games play out with board updates
- **CSV Export:** Single file contains all games with character names and turn-by-turn data
- **Metrics Tracked:** Win rates, turn counts, resource accumulation, FP placement progress

### Initial Matchup: Grok the Swift vs Merchant of Time

**Total Games:** 6 (two 3-game batches)

**Overall Results:**
- **Grok (Alice): 6 wins / 6 games (100% win rate)**
- **Merchant (Bob): 0 wins / 6 games (0% win rate)**

**Game Quality Analysis:**
- **Photo Finishes:** 5 out of 6 games decided by 1-2 turns
- **Merchant Final Progress:** 8-9/10 FPs in 5 games, 5/10 FPs in 1 game
- **Average Game Length:** 39-137 turns (high variance due to timeline assignments)

**Character Abilities Verified:**
- ✅ Grok's +1 dice modifier working (visible movement advantage)
- ✅ Merchant's +10 starting credits working (resource economy advantage)
- ✅ Merchant's 0 starting wormholes working (early game handicap)

**Resource Economy Findings:**
| Game | Alice Avg Credits | Bob Avg Credits | Winner |
|------|------------------|-----------------|--------|
| 1    | 265              | 177             | Alice  |
| 2    | 71               | 57              | Alice  |
| 3    | 72               | 76              | Alice  |
| 4    | 92               | 94              | Alice  |

**Key Insight:** Merchant accumulated MORE credits in 2 out of 4 analyzed games, but credits alone don't win - speed matters more.

**Balance Assessment:**
- **Grok appears slightly overpowered** (+1 dice every turn compounds over time)
- **Games are competitive** (not blowouts - Bob finishes 80-90% complete)
- **Merchant's weakness may be too harsh** (0 starting wormholes severely limits early movement)
- **AI improvement confirmed** (Bob now reaches 8-9 FPs vs 0-7 in early tests)

**Suggested Character Adjustments:**
- Option A: Reduce Grok's dice bonus or make it conditional
- Option B: Give Merchant 1-2 starting wormholes instead of 0
- Option C: Test more matchups to see if other characters counter Grok

**Next Recommended Tests:**
1. **Centurion vs Neon Flash** - Efficiency vs Speed (2 FPs/loop with -1 dice vs roll 2 pick higher)
2. **The Astronomer vs Imhotep's Heir** - Strategic placement vs early advantage (remote placement vs 3 starting FPs)

---

## NEW MECHANICS TO IMPLEMENT (October 15, 2025 - Late Session)

### 1. "Rewrite History" - Backward Time Travel Clears Wormholes

**Rule:** When player moves backward with Time Machine, wormholes are removed from that timeline.

**Mechanics:**
- Trigger: When turn ends (no moves left) after using Time Machine
- Effect: Clear wormholes from player's final position up to first fixed point (or end of timeline if no FP)
- Only affects the timeline where player ended their turn
- Wormhole AT final position survives (clear from position+1 onward)
- Players standing on removed wormholes stay put (wormhole vanishes beneath them)
- Time Fragments are NOT affected (only wormholes)
- Direction lock enforced: Cannot go forward AND backward same turn

**Edge Cases Defined:**
- Multiple fixed points: Stop at FIRST fixed point ahead
- Landing on fixed point: Protects all future wormholes
- Fixed points behind: Ignored (only look forward)
- Ownership irrelevant: Clear ALL wormholes (yours + enemies)
- Other timelines: Unaffected (only same timeline)

**Strategic Value:**
- Offensive: Destroy enemy wormhole infrastructure
- Defensive: Clear cluttered timeline for clean run
- Risk/reward: Might destroy your own wormholes
- Positioning matters: Where you END determines what's cleared

### 2. Wormhole Ownership - Optional vs Mandatory Traversal

**Rule:** Your wormholes are optional, enemy wormholes are mandatory.

**Current State:** Wormholes already track `creatorId` in Board class

**Proposed Changes:**
- **Your wormholes:** Can CHOOSE to traverse or bypass
- **Enemy wormholes:** MUST traverse (forced)
- Landing on wormhole: Check ownership before forcing traversal
- Passing by wormhole: Same ownership rules apply

**Strategic Implications:**
- Offensive placement: Create wormholes to disrupt enemy routes
- Defensive placement: Create escape routes only you can use
- Wormhole traps: Force enemies into detours
- Safe passages: Your wormholes = express lanes you can skip

**Questions to Resolve:**
- Visual indication: How to show wormhole ownership? (Color-code? Symbol?)
- Column sharing: Multiple wormholes same position = each player needs their own?
- Clearing behavior: Rewrite History clears all wormholes (not just yours)
- Multiple at same spot: Should only allow ONE wormhole per position per timeline

**Implementation Note:** Board already has structure: `{ timeline, position, creatorId }`

### 3. ALTERNATIVE WIN CONDITION (To Explore)

**Concept:** Claim Your Timeline

**Setup:**
- Each player chooses/is assigned a timeline at game start
- That becomes "their" timeline for the game
- Still free to move around entire board

**Win Condition:**
- First player to place fixed points on ALL positions of their timeline wins
- Example: Timeline C is yours, place FP at C-0, C-1, C-2... C-9 = Victory

**Time Fragments - New Purpose:**
- Instant-speed prevention tokens (like Magic: The Gathering instants)
- Spend fragment to block another player's action
- Example: Enemy moving backward to clear wormholes → spend fragment to prevent it
- Example: Enemy about to place winning fixed point → spend fragment to block it
- Creates tension: When to save fragments vs when to use them

**Strategic Changes:**
- Everyone knows everyone's goal timeline (public information)
- Race to claim positions on YOUR timeline
- Interference play: Block enemy fixed points on their timeline
- Fragment collection becomes critical defensive resource
- Movement around board: Gathering fragments, interfering with enemies

**Why Interesting:**
- Clear visible progress (can see who's closest to winning)
- Direct competition (fighting over same timeline positions)
- Instant-speed interaction (fragments create dramatic moments)
- Still maintains "everyone has a chance" (fragments can block winning move)

**Questions:**
- How many FP needed? All 10 positions? Or just 7/10?
- Can you place FP on enemy timelines? (Blocking strategy?)
- Fragment scarcity: Still 8 total? More needed for this mechanic?
- Timeline assignment: Random? Choice? Draft?

**Status:** Concept stage, requires playtesting current win condition first

### Documentation
- **MECHANICS.md** - Complete mechanics reference (this update)
- **CLAUDE.md** - Design history and decisions (this file)
- **game-001-timelines.md** - Detailed exploration notes
- **story.md** - Narrative journey of development

---