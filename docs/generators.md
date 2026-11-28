# Puzzle generators

How the generators build puzzles, guarantee a unique solution and set the difficulty. Code: `src/lib/games/<game>/generator.ts` (Calcudoku: `src/lib/games/sudoku/calc/generator.ts`), with the solvers next to them.

## Common ground

### Puzzle IDs and seeds

A puzzle ID encodes the puzzle type and a generator seed (`src/lib/core/variants.ts`):

```
id = seed × 16 + variantIndex        seed in [1, 2^26), variantIndex in [0, 16)
```

`variantIndex` is the type's position in the game's variant list, which is why new types may only be appended. Special puzzles use a seed derived from game, kind and period (`specialSeed`: FNV-1a hash of `"<game>:<kind>:<period>"`), so every player gets the same daily, weekly and monthly puzzle.

### Determinism

The same ID must give the same puzzle on every device, in every browser and on the server:

- All randomness comes from `Rng` (`src/lib/core/rng.ts`, mulberry32 seeded with the puzzle seed). Nothing reads `Math.random`, the clock or the platform.
- Budgets are counted in search nodes, iterations and attempts, never in time, so a slow device does not cut a search short where a fast one finishes it.
- Changing a generator, a solver it calls or even the order in which it draws random numbers changes the puzzle behind existing IDs. Shared links and leaderboard entries then point at a different puzzle, and the collection (`static/puzzles`) no longer matches what devices generate for the same ID. `src/lib/games/generator-ids.test.ts` pins a few IDs of every generator setting, so such a change fails loudly; treat it like a format migration (see [Changing a generator](#changing-a-generator)).

### Where generation runs

- In the browser, `src/lib/client/generate.ts` runs generators in a Web Worker (on the main thread if workers are blocked), caches a prefetched next puzzle, and gives up after 180 s (`GENERATE_TIMEOUT_MS`), which only catches a generator that never finishes.
- `scripts/grow-puzzle-bank.ts` runs the same generators to fill the collection, checks each puzzle for a unique solution and for its type's difficulty (`fitsDifficulty`) again, and stores it under its ID. A seed that fails a check is skipped.
- The server never generates; it hands out collection puzzles.

### The shared recipe

Every generator follows the same three steps:

1. **Build a solution** at random: a filled grid, a set of tetrominoes, a partition into regions, a loop, a network of pipes, islands joined by bridges, stars with regions grown around them.
2. **Make it unique.**
   - Sudoku and Loop go the other way round: they start from a full grid (every digit, or every cell's clue) and remove givens or clues only while a logical solver still solves the puzzle, which proves the solution unique.
   - Calcudoku, Tetroid and Pinwheel use a complete solver (propagation plus backtracking) to look for a second solution, with `limit: 2` and a node budget. While it finds one, the generator changes the puzzle where the two solutions differ (a cell becomes its own cage, a cell moves to another region, a galaxy is split) and tries again. A search that runs out of nodes discards the attempt.
   - Pipes changes its network where the solver's techniques get stuck until they decide every tile, which, as with Sudoku and Loop, proves the solution unique.
   - Stars moves cells between regions where its techniques get stuck until they decide every cell, as Pipes does with its network; where they stall, it moves a star of a second solution out of its region.
   - Bridges on 7×7 changes nothing: it draws new islands and bridges until its techniques decide every link (which proves the solution unique) at the requested level. From 10×10 on it changes bridges where its techniques get stuck until they decide every link, as Pipes does with its network.
3. **Grade it.** A logical solver that never guesses replays the puzzle with a limited set of techniques. The difficulty is the weakest set of techniques that solves it. Easy and normal Sudoku, normal Tetroid, normal Loop, Pipes and normal Stars are right by construction: their last step already uses that logical solver (Sudoku digs with singles only, Loop with its basic rules; Tetroid reshapes regions until propagation solves the puzzle, Pipes its network until its techniques decide every tile). Otherwise, if the result does not match the requested difficulty, the generator starts a new attempt with the same `Rng` (so still deterministic), up to an attempt limit, and then keeps the best or first puzzle it found (see [Fallbacks](#fallbacks)).

Each game's `GameLogic.fitsDifficulty(puzzle, variant)` applies the same rating to any stored puzzle; the collection script and tests use it.

## Difficulty at a glance

| Game      | Easy                                       | Normal                                                                     | Hard                                                                         |
| --------- | ------------------------------------------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Sudoku    | Singles only, at least 36 givens           | Singles only, as few givens as singles allow                               | Needs locked candidates or naked/hidden pairs or triples; never guessing     |
| Calcudoku | Cage arithmetic and line eliminations only | Also hidden singles and naked pairs in lines (may need them, need not)     | Needs hidden singles or naked pairs; never guessing; larger cages, fewer − ÷ |
| Tetroid   | –                                          | Solvable by propagation with the connectivity look-ahead, without guessing | Not solvable without guessing                                                |
| Pinwheel  | –                                          | Solvable by propagation alone                                              | Not solvable without case analysis                                           |
| Loop      | –                                          | Basic rules only, as few clues as they allow                               | Needs inside and outside; never guessing; as few clues as that allows        |
| Pipes     | –                                          | Solvable by its three techniques alone, without trying anything            | –                                                                            |
| Bridges   | –                                          | Counting and closed-off groups decide every link                           | Needs the connection rules or a one-step trial; never guessing               |
| Pixels    | –                                          | The rows and columns alone decide every cell, one line at a time           | Needs cells tried both ways for 10 % to 35 % of the board; never guessing    |
| Stars     | –                                          | One row, column or region at a time decides every cell                     | Needs bands of rows or columns, or a trial, for 10 % to 60 % of the board    |

Specials use these levels too: Sudoku, Tetroid and Loop daily normal, weekly and monthly hard; Pinwheel all three hard. Pipes has one level; a board with wrap (opposite edges touch) is the harder kind of each size: daily 10×10, weekly 15×15 and monthly 25×25 with wrap. Bridges: daily 10×10 normal, weekly 15×15 and monthly 25×25 hard. Stars: daily 10×10 normal, weekly 10×10 and monthly 14×14 hard.

## Sudoku

`generateSudoku(size, difficulty, seed)` in `src/lib/games/sudoku/generator.ts`.

1. **Solution**: `solveSudoku` on an empty grid with the `Rng` shuffling the digit order at each branch: a random valid grid.
2. **Digging** (`dig`): visit cell pairs that are point-symmetric to each other (`i` and `n − 1 − i`) in random order and remove both givens if the puzzle stays solvable by `ratePuzzle` up to `maxLevel`. Being solvable by logic also proves the solution unique, so no search is needed while digging. Givens stay point-symmetric.
3. **Difficulty**:
   - _Easy_ digs with singles only and stops removing at 36 givens (`EASY_GIVENS`, scaled for smaller grids), so there are always several obvious next steps.
   - _Normal_ digs with singles only, as far as it gets.
   - _Hard_ digs allowing subsets, then accepts the puzzle only if singles alone do not solve it. About one attempt in eight does, so it tries up to 200 solutions (`HARD_ATTEMPTS`; with 30, about 1 seed in 60 ran out) and otherwise keeps the one that needs the most (hard first, then fewest givens).

**Rating solver** (`ratePuzzle` in `solver.ts`) works with pencil marks the way a person does: naked and hidden singles first; only when none is left, locked candidates (pointing and claiming) and naked and hidden subsets of two or three. `Level.Singles` and `Level.Subsets` are the two levels.

**Complete solver** (`solveSudoku`): backtracking over row, column and box bit masks, always branching on the empty cell with the fewest candidates.

**Hints** (`sudokuHint` in `hint.ts`) start from the player's board: the digits rule out their peers, and a cell with notes keeps only the noted digits. Wrong digits, and notes that leave out the right digit, come first. Otherwise the hint looks for a single: a hidden single in a box, then in a row or column, then a naked single. Without one it applies the eliminations of `ratePuzzle` (locked candidates, then naked, then hidden subsets) one at a time until a single shows up, and names the hardest one it needed. The cells of the last elimination (the box-line intersection, the subset), else the unit with the only place for the digit, else the cell's row, column and box, are the area the hint tints first, before it names the digit. Following the hints solves every easy, normal and hard puzzle, since they use the techniques that grade them.

## Calcudoku

`generateCalc(n, difficulty, seed)` in `src/lib/games/sudoku/calc/generator.ts`; the Sudoku game shows the result as a board with cages and no givens.

1. **Solution**: a random Latin square (`randomLatinSquare`: the complete solver on an empty puzzle with shuffled digits).
2. **Cages** (`partition`): grow connected groups from random start cells, with sizes drawn from the difficulty's weights (`PROFILES[difficulty].sizes` for sizes 1, 2, 3, 4). Hard allows no single cells; a leftover single joins a neighbouring cage of fewer than four cells, if there is one.
3. **Operations** (`makeCage`): one cell shows its digit (`=`). Two cells get − or ÷ with the profile's probability (`diffDivShare`, ÷ only when it divides evenly), otherwise + or ×. Larger cages get + (60 %) or ×.
4. **Unique** (`makeUnique`): if the advanced logical solver solves the puzzle it is unique. Otherwise the complete solver (`limit: 2`, 2,000 nodes) looks for two solutions; a cell where they differ is cut out as a single-cell cage (showing its digit), and the rest of its cage is split into connected pieces. Repeat until unique.
5. **Difficulty**: an attempt is accepted when it fits the profile's `maxLevel` and, for hard, needs more than `CalcLevel.Basic`, and when it has few single-cell cages (at most `n` on easy, `n / 3` otherwise). Up to 40 attempts (`ATTEMPTS`); otherwise the best one by fit, then fewest single-cell cages. If no attempt ends unique (never observed), it throws `generation failed` like the other generators.

| Profile | Cage size weights (1, 2, 3, 4) | − or ÷ on two cells | Allowed techniques | Must need advanced |
| ------- | ------------------------------ | ------------------- | ------------------ | ------------------ |
| Easy    | 1, 6, 3, –                     | 70 %                | Basic              | no                 |
| Normal  | 0.3, 5, 4, 1                   | 50 %                | Advanced           | no                 |
| Hard    | 0, 4, 4, 2                     | 30 %                | Advanced           | yes                |

**Rating solver** (`rateCalc` in `calc/solver.ts`), applied until nothing changes:

- `CalcLevel.Basic`: each cage keeps only digits that occur in some digit tuple meeting its target (cells of the cage in one line must differ), and a placed digit leaves its row and column.
- `CalcLevel.Advanced`: also hidden singles and naked pairs in rows and columns.

**Hints** (`calcHint` in `calc/hint.ts`) work like the Sudoku ones, with rows, columns and cages: from the player's digits and notes, a hidden single in a row or column, else a naked single; without one, the cage arithmetic of `rateCalc` (`filterCage`), then naked pairs, until a single shows up. A cage that leads to a single by itself comes first, so the hint can tint it and name it by its label ("12+"); only when no cage does that alone are the cages filtered one after the other. Following the hints solves every easy, normal and hard puzzle.

## Tetroid

`generateTetroid(width, height, difficulty, seed)` in `src/lib/games/tetroid/generator.ts`. The solution is planted first and the regions are drawn around it.

1. **Plant** (`plant`): place tetrominoes (L, I, T, S, in all orientations; never O) one by one at random, each touching the ones before, never forming a shaded 2×2 block and never touching a tetromino of the same type, until none fits any more. Every tetromino becomes the seed of one region.
2. **Grow regions** (`growRegions`): assign the unshaded cells to neighbouring regions by random flood fill, preferring the region where the cell opens the fewest _alternatives_. An alternative is another placement in that region that fits with all other planted tetrominoes, i.e. a second solution that differs in this region only. These are cheap to count.
3. **Unique** (`makeUnique`), up to `2 × cells` iterations:
   - While some region has alternatives, move an unshaded cell of it to a neighbouring region where that removes the most alternatives (a short tabu list keeps it from undoing recent moves; worse moves are sometimes accepted to escape dead ends). If no move helps, swap the region's planted tetromino for one of its alternatives, which reshapes the pockets around it.
   - Once no region has single-region alternatives, the complete solver (`limit: 2`, 1,500 nodes) looks for combined alternatives; a cell the other solution shades is moved to another region. Normal puzzles skip this phase and leave combined alternatives to the next step.
   - Moving an unshaded cell never invalidates the planted solution.
4. **Solvable by logic** (`makeLogical`, normal only), up to `cells` iterations: run propagation with the look-ahead (`TetroidSolver.propagated`). If every region is down to one placement, the puzzle is solved by deduction, which also proves the solution unique. Otherwise propagation is stuck: some regions still have placements besides their planted tetromino. Each of those covers an unshaded cell of its region, and moving such a cell to a neighbouring region rules it out.
   - The move prefers cells that many stuck placements share and avoids targets where the cell would open a new single-region alternative (a short tabu list again).
   - If every such cell holds its region together (moving it would split the region), another unshaded cell of a stuck region moves instead, preferably one next to them, which frees them for a later move.
   - Then propagation runs again. Most puzzles need a few dozen moves at most. An attempt that runs out of iterations or moves is discarded; about 3 in 5 attempts succeed on 6×6, more on bigger boards.
5. **Difficulty**: _normal_ is right by construction. _Hard_ must not be solved by propagation with the look-ahead: up to 100 attempts (`ATTEMPTS`); about one unique attempt in four fits on 6×6, one in two on 10×10; if none fits, the first unique puzzle (see [Fallbacks](#fallbacks)).

**Solver** (`TetroidSolver` in `solver.ts`): one domain per region, the placements of an L, I, T or S inside it. Propagation, to a fixpoint:

- Arc consistency: a placement dies when every remaining placement of a neighbouring region conflicts with it (same type touching, or a shaded 2×2 together), or when it would complete a 2×2 with cells that are certainly shaded.
- Connectivity: all certainly shaded cells must lie in one component of possibly shaded cells; placements outside it die.
- Look-ahead (`advanced`): choosing a placement must leave all certain cells connectable. At the root it runs to a fixpoint, below it once per node, since it is the expensive part.

With `branch: false` the solver stops after propagation; otherwise it branches on the region with the fewest placements left.

**Hints** (`tetroidHint` in `hint.ts`) use the same deductions one at a time, starting from the player's marks: placements that contradict a cross or miss a shaded cell are gone first. Then the simplest technique that rules out any placement runs, in this order: same shape touching, 2×2 block, a mix of both against a neighbouring region, look-ahead. After each round the hint looks for empty cells that all remaining placements of their region cover (shade) or none covers (cross), and names the region whose eliminations needed the simplest technique. Cells to shade come first: the next hint starts over from the marks, so it does not need the crosses, and the rounds go on past them until something to shade follows. Crosses are named only when nothing to shade follows (on hard puzzles, before case analysis), and never the rest of a region that the player's own shaded cells already settle. Connectivity on its own is left out: the look-ahead covers it. Marks that disagree with the solution come first. When no technique decides a cell, the hint tries the placements of the regions with the fewest options, each through the solver's propagation (`TetroidSolver.consistent`, at most 400 per hint): a placement that leads to a contradiction is ruled out, and the first one after which cells follow is named, with its cells tinted. Only when that fails too does the hint name the region with the fewest placements as a place to start case analysis. The area a step tints is its region plus the neighbouring regions whose options ruled out placements there. Following the hints solves every normal puzzle, because they run the same propagation that grades it, and 79 of 80 hard bank puzzles (6×6 to 20×20).

## Pinwheel

`generatePinwheel(width, height, difficulty, seed)` in `src/lib/games/pinwheel/generator.ts`. Centres can sit on a cell, an edge or a corner (coordinates in half cells).

1. **Partition** (`partition`): start at a free cell with few free neighbours (with some randomness), put a centre on it or on an adjacent edge or corner whose covered cells are free, and grow the galaxy by adding cells together with their mirror image through the centre, up to a random target size. Repeat until every cell belongs to a galaxy. Then let galaxies swallow single-cell galaxies in symmetric pairs (`absorbSingles`), so there are few 1×1 pieces.
2. **Unique** (`makeUnique`), up to `cells` iterations: the complete solver (`limit: 2`, 3,000 nodes) looks for a second partition; a cell where it differs is cut out of its galaxy together with its mirror, as long as the rest stays connected. The pair becomes a new galaxy (a domino if the two cells touch, two single cells otherwise).
3. **Hiding the construction**: centres are sorted in reading order before they are stored.
4. **Difficulty**: _normal_ must be solved by propagation alone; _hard_ must not be. Up to 10,000 attempts (`ATTEMPTS`), then the first unique puzzle. Puzzles that need case analysis are rare on small boards (about one unique partition in 500 on 5×5, one in 90 on 7×7, one in 17 on 10×10 and one in 3 on 15×15), but an attempt on a small board takes a fraction of a millisecond. The hard puzzles found are still varied: 200 seeds of 5×5 hard gave 177 distinct puzzles, counting rotations and mirror images as the same.

Two other ways to make hard puzzles did not help and are not used: larger galaxies (a bigger `maxSize` in `partition`) did not raise the share of hard partitions, and removing centres while the puzzle stays unique left small boards solvable by propagation.

**Solver** (`PinwheelSolver` in `solver.ts`): a domain of possible centres per cell (bitmaps cell × centre). Propagation enforces symmetry (a centre stays possible for a cell only while it is possible for the cell's mirror, and a decided cell decides its mirror) and connectivity (a cell can belong to a centre only if it reaches the centre's covered cells through cells that may also belong to it). Branching picks the cell with the fewest possible centres and tries each.

**Hints** (`pinwheelHint` in `hint.ts`) assign cells to centres like the solver, starting from the player's marks: a line keeps the cells on its sides in different galaxies, a cross joins them. Lines that contradict the solution, and crosses between galaxies, come first. Otherwise the simplest deduction that rules something out runs, in this order: the player's marks, symmetry, connectivity (the centres' own cells and cells without a mirror come for free). After each round the hint looks for open edges whose cells can share no galaxy (a line) or surely share one (a cross) and names the lines around one galaxy first. When no deduction decides an edge, the hint tries the centres left for the cells with the fewest options (at most 300 per hint): a centre that leads to a contradiction after the deductions run to the end is ruled out for the cell, and the first one after which edges follow is named, with the cell and its mirror tinted. The area of other steps is the galaxy's known cells. Following the hints solves every normal puzzle, which is graded by the same propagation, and 56 of 60 hard bank puzzles (5×5 to 15×15); the others end at a cell with the fewest centres left, the place to start case analysis.

## Loop

`generateLoop(width, height, difficulty, seed)` in `src/lib/games/loop/generator.ts`. Types: 5×5, 7×7, 10×10, 15×15, 20×20 and 25×30 (width 25, height 30), Normal and Hard; daily 10×10 normal, weekly 15×15 hard, monthly 25×30 hard.

1. **Loop** (`randomLoop`): grow a region of "inside" cells from one random cell to 40–60 % of the board, preferring cells with a single inside neighbour so the loop takes more turns. A cell is only added while the region's border stays one simple loop: the outside cells stay connected to the edge of the board, and no dot has inside cells on one diagonal and outside cells on the other.
   - From 10×10 on (`spreadLoop`), a region grown this way stays one lump and leaves big patches the loop never comes near: on 25×30 typically 7×7 to 8×8 cells, up to 12×12, which the puzzle fills with 0s or leaves blank. So big boards also prefer cells that reach into parts of the board with few inside cells (the share of inside cells within 3 rows and columns, weighted `1 + 20 × (1 − share)³`), which sends arms across the board, and a loop that still leaves a square of more than 3×3 cells untouched (`emptySquare`) is drawn again, up to 30 times (then the one with the smallest such square; not observed). 5×5 and 7×7 keep the plain loop, so their IDs keep their puzzles.
2. **Clues**: every cell gets the number of loop edges around it. If the difficulty's techniques cannot solve the board with all clues, the attempt is dropped.
3. **Digging**: visit the cells in random order and remove each clue while the rating solver still solves the puzzle with the difficulty's techniques (`LoopLevel.Basic` for normal, `LoopLevel.Advanced` for hard), which also proves the solution unique. A clue kept once stays needed, so the result has as few clues as the techniques allow.
4. **Difficulty**: _normal_ is right by construction. _Hard_ counts when the basic techniques alone no longer solve it; up to 40 attempts (`ATTEMPTS`), then the first puzzle (see [Fallbacks](#fallbacks)). In practice the first attempt fits: digging down to what inside and outside allow leaves the basic rules stuck.

**Rating solver** (`rateLoop` and `LoopSolver.rate` in `solver.ts`) decides edges as line or cross, with a flag per cell corner that says whether at least one, or at most one, of the corner's two edges is a line. Techniques, weakest first:

- `LoopLevel.Basic`, applied until nothing changes:
  - _Cells_: a cell keeps the ways to draw its four edges that fit its clue and its corners' flags. Edges and flags that all of them agree on are decided.
  - _Dots_: a dot does the same with its rule (two lines or none) and the flags of the corners at it. This is how a corner passes on what it knows to the cell diagonally across the dot: a 3 in the corner of the grid draws its outer edges, two 3s on a diagonal draw their far sides, a line running into the corner of a 1 crosses the 1's far edges.
  - _No early loop_: an edge that would close a loop is crossed, unless that loop is the whole solution.
- `LoopLevel.Advanced`, only when the basic rules are stuck, then back to them: _inside and outside_. Every cell is inside or outside the loop, and so is the border of the grid. A line between two cells means they differ, a cross that they match, which links cells into classes (union-find with the colour difference to the root). A clue and a dot rule out colourings of the classes around them (a 2 has two neighbours on the other side; no dot has inside cells on one diagonal and outside cells on the other), which links classes that may be far apart; two cells in one class decide the edge between them.

`fitsDifficulty` (`fitsLoopDifficulty`) applies the same definition to any stored puzzle: normal must be solved by the basic rules, hard by inside and outside and not by the basic rules alone, and in both cases removing any clue must leave the techniques stuck.

**Complete solver** (`LoopSolver.solve`): the basic rules and inside and outside at every node, then branching on an open edge, preferably one that continues a line. `countSolutions`, the collection and the hints use it. With the basic rules alone it took minutes on some 10×10 hard puzzles (and gave up on others after 2 million nodes); with inside and outside it solves every puzzle of the generator without branching, in milliseconds.

**Trials** (`startTrials` and `breaks`): whether deciding one edge runs the techniques into a contradiction, which the hints' assumptions try edge after edge. It goes on from where the techniques stopped without that edge and looks again only at what the edge changes, which gives the same answer as rating from the start (the techniques only ever add to what they know) at a fraction of the cost.

**Hints** (`loopHint` in `hint.ts`) start from the player's lines and crosses. Marks that disagree with the solution come first. Otherwise the simplest deduction that decides an open edge is named, in this order:

1. _Number_: a number with all its lines (cross the rest; a 0 crosses all four), or with just enough free sides (draw them).
2. _Dot_: two lines meet (cross the rest), a line has one way to go on, or a dot without a line has one free edge left (cross it).
3. _No early loop_: an edge between the two ends of one line, which would close a loop while other lines or numbers still need it.
4. _Corners_: a number with the dots at its corners. Every way to draw its open sides is tried; a way fits when the number keeps its count and no dot gets three lines, or a single line with no free edge left. Edges that all ways agree on follow (a 3 in the corner of the grid, a line running into the corner of a 3).
5. _Pair_: the same with two numbers that share a dot (two 3s on a diagonal), then _2×2 block_ with the four cells of a block.
6. _Inside and outside_: two cells by an open edge that a walk over the player's marks connects (beyond the grid counts as one more cell). An odd number of lines on the way puts them on different sides (a line), an even number on the same side (a cross). The shortest walk is tinted.
7. _Assumption_: a line or a cross on an open edge (next to a line or a number first) that the basic rules, then inside and outside, run into a contradiction with. The hint names what breaks (a number's count, a dot, a loop that closes too early, inside and outside) and tints it.

Each step first tints where to look (the number, the dot, the line, the walk) with the rule that applies, then highlights the edges and says whether they get lines or crosses. Following the hints solves all 444 bank puzzles (5×5 and 7×7, normal and hard), never with a wrong mark. Assumptions are 0.2 % to 0.3 % of the steps on normal puzzles and 0.6 % to 0.9 % on hard ones; 7 to 34 puzzles of each 111 need one at all. On the bigger boards (the puzzles measured above) the hints solve every puzzle too; assumptions are 1 % to 3 % of the steps on normal puzzles and 3 % to 6 % on hard ones, more on bigger boards, where inside and outside link cells far apart through numbers and dots, which no hint names yet.

A hint scans the whole board again after every cross it finds on the way to a line, so on big boards it keeps what it worked out: a window (`cachedWindow`) is tried again only when an edge it reads changed, inside and outside only search a walk between cells that decided edges join, and assumptions use the trials of the rating solver. The hints are the same as without these shortcuts (checked step by step on 115 puzzles of every size) and take about 25 ms in the median and 300 ms at most on 25×30. Before, single hints took up to 4 s on 15×15, and the first hint of some 10×10 hard puzzles 2 minutes, as it solves the puzzle to find wrong marks (see the complete solver).

## Pipes

`generatePipes(width, height, wrap, seed)` in `src/lib/games/pipes/generator.ts`. Types: 5×5, 7×7, 10×10, 15×15, 20×20 and 25×25, each without and with wrap (`Variant.wrap`: opposite edges touch, so a pipe that leaves on one side comes back on the other); daily 10×10, weekly 15×15 with wrap, monthly 25×25 with wrap. A tile is the set of sides its pipe opens to (UP 1, RIGHT 2, DOWN 4, LEFT 8), stored as one hex digit per cell, and turning it is a bit rotation. The source, where the water comes from, is always the middle tile (`sourceOf`).

1. **Network** (`randomTree`): a random spanning tree of the board, grown from the source by randomized Prim: each step adds a random pipe from the tree to a tile outside it. No tile gets pipes on all four sides: a cross lies the same every way and would only fill the board.
2. **Unique** (`perturb`): the solver's techniques run on the network's tiles. Where they get stuck, a pipe they could not rule out joins the network, and another pipe of the loop this closes leaves it (preferably one they were not sure of either), so the network stays a tree and no tile gets four pipes. Once the techniques decide every tile, the solution is unique, as they only ever rule out ways that no solution has. A straight looks the same turned half round, so its two turns count as one.
   - Up to 10×10, most networks need one change at most; 25×25 needs a median of 6 (8 with wrap), and up to 58 for the slowest 5 %.
   - Up to 50 changes per network and 100 networks (`PERTURBATIONS`, `TREES`). Where a stuck spot has only one way out and the next change takes it back, the changes swap the same two pipes back and forth until the limit, and the generator starts over with a new network: at most 1.5 % of the boards up to 20×20 without wrap, 4 % to 7 % of 20×20 with wrap and of 25×25. No seed has needed a third network.
   - The generator keeps what the techniques made of every network it tried, so a network met again costs no new solve. It draws the same random numbers either way, so the puzzles stay the same, and the slowest 5 % of 25×25 got about 40 % faster. Not swapping a pipe back that just left would avoid the back and forth instead, but it changes the puzzle behind 5 % to 40 % of the IDs (see [Changing a generator](#changing-a-generator)) and was not faster.
3. **Deal** (`deal`): every tile turned a random number of quarters, again if the board would start solved.

**Solver** (`PipesSolver` in `solver.ts`) keeps the ways each tile can still lie (a set of masks) and narrows them with three techniques, weakest first (`PipesLevel`):

- `Fit`: a way must fit the edge of the board (no pipe leads off a board without wrap) and the neighbours: a side where every way of the neighbour opens back needs a pipe, a side where none does takes none.
- `Loop`: known pipes join tiles into groups (union-find); a way that joins two tiles of one group closes a loop.
- `Closed`: a way that leaves a group without a loose end, short of the whole board, cuts it off from the rest: two ends that face each other, or a tile that closes a group's last way out. Each tile keeps its number of openings however it lies, so a group knows how many pipes still have to leave it.

`propagate` runs them until nothing changes. The generator calls it directly; `fitsDifficulty` and the collection go through `solvesAlone`, which also checks that it decides every tile. `solve` also branches on the tile with the fewest ways left, with a node budget, for `countSolutions`.

**On the board** (`analyze` in `rules.ts`): water fills the tiles joined to the source by pipes that meet. An error is only what is wrong whatever the other tiles do: a pipe that leads off a board without wrap, the pipes of a loop (the connections that are not bridges, by Tarjan's bridge search), every pipe of a group of joined tiles without a loose end that leaves tiles out, and a pipe between two locked tiles that meets a closed side. A loose end between free tiles is unfinished, not wrong. A board is solved when every opening meets another one and the water reaches every tile; since the tiles have exactly the openings of a network without a loop (two per pipe, one pipe fewer than tiles, which `isValidPuzzle` checks), such a board has no loop.

**Hints** (`pipesHint` in `hint.ts`) take the locked tiles as what the player knows. A locked tile that lies wrong comes first. Otherwise the hint looks for an unlocked tile that can lie only one way, with the simplest reasoning that finds one: the edge of the board alone (`edge`), the locked tiles around it (`fit`), a loop it would close or a group it would cut off through the locked tiles' pipes (`loop`, `closed`), or these rules over a few tiles in turn (`chain`, with the tiles narrowed on the way tinted). Among tiles found the same way, one that lies wrong comes before one that only needs locking. The first press tints where to look and names the rule; the second says how far to turn the tile (a quarter either way or half round) and to lock it. When no rule decides a tile (only on puzzles with more than one solution), the hint points at a tile that lies wrong and has the most ways left.

Following the hints solves every puzzle tried, never with a wrong step: 200 each of 5×5 and 7×7, 100 of 10×10, 30 of 15×15, 15 of 20×20 and 10 of 25×25, with and without wrap (measured on 2026-10-28). `fit` takes 77 % to 90 % of the steps; `edge` 5 % (25×25) to 21 % (5×5) without wrap and none with wrap; `closed` 9 % to 12 % with wrap and up to 5 % without; `loop` about 1 %; `chain` at most 4 % (5×5 with wrap). A hint takes 0.02 ms (5×5) to 0.13 ms (25×25) on average; the first one of a puzzle takes up to 35 ms on 25×25, as it solves the puzzle to find wrong locks.

## Bridges

`generateBridges(width, height, difficulty, seed)` in `src/lib/games/bridges/generator.ts`. Types: 7×7, 10×10, 15×15, 20×20 and 25×25, each Normal and Hard; daily 10×10 Normal, weekly 15×15 and monthly 25×25 Hard. A puzzle is one character per cell, `.` for water or the number of an island (1 to 8). The links (`bridgesGraph` in `rules.ts`) join two islands in the same row or column with only water between them, numbered island by island in reading order (the link to the right first, then the one below); a state holds 0 to 2 bridges per link, or 3 for a cross the player set.

**7×7** (`drawnBridges`) draws whole layouts until one fits. This was the first generator, and 7×7 puzzle IDs keep it:

1. **Islands** (`randomIslands`): a quarter of the cells, placed one at a time: the first anywhere, each next one in line with an island already there, two or more cells away over water, and never next to another island. So every island faces another one, and the islands can be joined.
2. **Bridges** (`randomBridges`): a random spanning tree of the links whose bridges do not cross (randomized Kruskal), then a few more links where no bridge crosses them (10 %), and a second bridge on a link with one (35 %). Up to 20 trees per set of islands; about 29 % of the sets have none, as their links cross too much. Each island's number is the bridges at it (`puzzleOf`).
3. **Grade** (`rate`): the solver's techniques, weakest first, until they decide every link; the level is the strongest one that was needed. Normal takes a puzzle that `Count` and `Isolation` decide, Hard one that needs `Connect` or `Trial` (`fitsLevel`). A puzzle they do not decide (about 54 % of those with a tree, all with more than one solution in a sample of 5,000) or that misses the level is dropped, and the next attempt draws new islands from the same `Rng`. Normal needs a median of 2 attempts (21 at most in 1,000 seeds), Hard 102 (1,128 at most), out of 5,000 (`ATTEMPTS`).

**10×10 and up** (`grownBridges`): random layouts this big seldom have a spanning tree whose bridges do not cross, and the techniques decide fewer of those that have one (about 20 % of random 15×15 layouts have one solution). So the islands grow with their bridges, and then the bridges change until the techniques decide every link:

1. **Grow** (`grownLayout`): the first island anywhere, each next one two or more cells away from an island already there, in line with it over water that no bridge crosses yet, never next to another island, with a bridge to it (a second one at 35 % on Normal, 20 % on Hard). The islands take up to a quarter of the cells on Normal and 30 % on Hard, fewer where no spot is left (a median of 23 islands on 10×10, 47 on 15×15, 78 on 20×20 and 115 on 25×25). Then more links get a bridge where none crosses them (10 % on Normal, 30 % on Hard). The bridges join all islands and none crosses another, so they are a solution of the puzzle their counts make.
2. **Change** where the techniques get stuck: a link that the techniques of the level (`Isolation` for Normal, `Connect` for Hard) leave open gets another number of bridges (`otherValues`: up to two, a bridge only where none crosses it, none only where the other bridges still join all islands), and so the islands at its ends other numbers. The change stays if it leaves the techniques no more links open, otherwise it is undone; up to 300 changes per layout (`CHANGES`). Once they leave no link open, the solution is unique.
3. **Harden** (Hard only): a puzzle that `Isolation` decides alone is dropped. Otherwise 100 more changes follow on links at random (`HARDEN`), and each stays if `Connect` still decides every link and `Isolation` leaves at least as many open as before. This raises the share of links that `Isolation` leaves open from a median of 48 % to 65 % on 10×10, 35 % to 58 % on 15×15, 26 % to 45 % on 20×20 and 18 % to 42 % on 25×25. Changes near the links `Isolation` leaves open did worse than changes anywhere.

A layout that its changes do not decide, or a hard one that `Isolation` decides alone, is dropped, and the next one grows from the same `Rng`; up to 2,000 (`GROWN_ATTEMPTS`). Normal needed one layout for every seed measured; Hard a median of 24 on 10×10 (198 at most in 200 seeds), 8 on 15×15, 6 on 20×20 and 4 on 25×25. As the changes stop at `Connect`, hard puzzles from 10×10 on need `Connect` but never a `Trial`.

**Solver** (`BridgesSolver` in `solver.ts`) keeps the fewest and the most bridges each link can still take (`Known`) and narrows them with four techniques (`BridgesLevel`):

- `Count`: an island takes as many bridges as its number. If its other links can take at most so many, the rest goes to this one; if they already hold so many, this one takes at most what is left. A sure bridge blocks every link across it.
- `Isolation`: the islands joined by sure bridges form groups, each with the bridges it still needs. A link may not take the bridges that would join groups (or close one) into a group that needs none, while other islands are left: two 1s facing each other, two 2s with a double bridge.
- `Connect`: every island must reach every other one. A link that is the only way left between two parts of the board (a bridge of the graph of links that can still take one, by Tarjan's search) gets a bridge. And every way to give one island its bridges is tried at once (`combosAt`): only those that close off no group count.
- `Trial`: a link's fewest or most bridges are tried with the techniques up to `Connect`; where they run into a contradiction (a number that cannot be met, a closed group, a part cut off), the link cannot take them.

`propagate` runs them until nothing changes. `solve` also branches on the link with the fewest values left, with the techniques up to `Connect` at every node and a node budget, for `countSolutions`. The techniques only ever rule out what no solution has, so a puzzle they decide has one solution; and on 7×7 they decided every one of the 2,281 puzzles with one solution among 5,000 random layouts.

**On the board** (`analyze` in `rules.ts`): an island is wrong only when it is wrong whatever comes: more bridges than its number, fewer and no room left for the rest (counting crosses, links blocked by a bridge and what the island across still takes), or a member of a group that has all its bridges and leaves other islands out. The board never builds a bridge across another one. A board is solved when every island has its bridges and all islands form one group.

**Hints** (`bridgesHint` in `hint.ts`) take the player's bridges and crosses as what they know. Bridges and crosses the solution breaks come first. Otherwise the hint looks for links that need more bridges than they have, with the simplest reasoning that finds some:

1. _Need_: an island's number against what its links can still take, first from what the player built alone, then with what the islands' numbers rule out (a link to a full island takes no more, to one that needs one more no second), then with links that would close off a group. Each link the step rests on that takes fewer bridges than two and that the player has not crossed comes with its reason, the fewest that the step needs; an island that takes every bridge its links can hold comes first.
2. _Connect_: a part of the board with only one way left to the rest; the smaller part is tinted.
3. _Combo_: the ways to give one island its bridges without closing off a group all share a bridge.
4. _Assumption_: a link that the techniques up to `Connect`, tried with its fewest bridges, run into a contradiction with; the hint names what breaks.

The first press tints where to look and names the rule; the second says how many bridges go on the highlighted links. When no rule decides a link (only on puzzles with more than one solution), the hint points at a link that lacks bridges.

Following the hints from the empty board solves every puzzle tried, never with a wrong step: 300 each of 7×7 Normal and Hard (measured on 2026-11-26). Normal puzzles need only _need_ (3,089 steps). On Hard puzzles _need_ takes 88 % of the steps, _combo_ 6 %, _assumption_ 6 % (175 of the 300 puzzles need one) and _connect_ 0.1 %. A hint takes 0.03 to 0.05 ms on average, the first one of a puzzle up to 1 ms.

On the bigger boards (2026-11-27: 50 each of 10×10 and 15×15, 25 each of 20×20 and 25×25, Normal and Hard) the hints solve every puzzle too, never with a wrong step. Normal puzzles again need only _need_; on Hard ones _need_ takes 94 % (10×10) to 98 % (25×25) of the steps, _combo_ 5 % to 2 % and _connect_ under 1 %, and none needs an _assumption_. A hint takes 0.06 to 0.15 ms on average, 9 ms at most.

## Pixels

`generatePixels(width, height, difficulty, seed)` in `src/lib/games/pixels/generator.ts`. Types: 5×5, 10×10, 15×15, 20×20 and 25×25, each Normal and Hard; daily 10×10 Normal, weekly 15×15 and monthly 25×25 Hard. A puzzle is the numbers of its rows and columns (`rows`, `cols`): the lengths of the blocks of filled cells in each line, in order, none for an empty line. A state holds per cell 0 (not marked), 1 (filled) or 2 (crossed out, so it stays empty); a board is solved when every row and column shows its blocks.

1. **Picture** (`randomPicture`): every cell filled at 50 % (52 % on Hard), then one round in which each cell takes the value that most of the cells around it and itself have (a tie keeps it). That joins the cells into blobs, so a picture has long blocks and few lone cells, more like a drawn one than noise.
2. **Decide** (`makeDecided`): no row or column may be empty or full (`plainLines`): a 0 or a number as long as the line is decided at a glance, and without this rule 93 of 100 puzzles on 5×5 Normal had such a line, a third of all their lines. So while there is one, a cell of such a line flips; then a cell that the solver's techniques up to the level (`Line` for Normal, `Probe` for Hard) leave open. A flip stays if it leaves fewer such lines, or as many and no more cells open, otherwise it is undone; up to 400 flips (`CHANGES`). Once there are none and the techniques decide every cell, the solution is unique, as the techniques only conclude what every solution has.
3. **Harden** (Hard only): 150 more flips anywhere (`HARDEN`). Each stays if it leaves no row or column empty or full, `Probe` still decides every cell and `Line` leaves at least as many open as before, up to 35 % of the cells; the probe only runs where the lines leave the right share, which keeps this fast. A puzzle whose lines leave fewer than 10 % of the cells open is dropped, so every hard puzzle needs the probe for a fair part of the board, not for a corner.

A picture that its flips do not decide, or a hard one under 10 %, is dropped, and the next one is drawn from the same `Rng`; up to 200 (`ATTEMPTS`). The lines leave a median of 32 % (5×5, where 8 of the 25 cells is the most) to 35 % of a hard puzzle open, at least 10 % (10×10) to 17 % (25×25). A puzzle has 1.4 (5×5 Normal) to 5.0 (25×25 Hard) numbers per line on average and about half of its cells filled (47 % to 52 %). Looking at each line alone, from the empty board, decides a median of 40 % of the cells on 5×5 Normal (68 % at most) down to 9 % on 25×25 Normal; on Hard 24 % (5×5) down to 7 %.

**Solver** (`PixelsSolver` in `solver.ts`) knows of each cell whether it is filled, empty or not decided yet, in the board's own marks, so the player's position is what the hints start from. Its techniques (`PixelsLevel`):

- `Line`: one row or column at a time, every way to place its blocks that fits what is known of its cells, all at once (`LineSolver`: dynamic programming forwards and backwards over the blocks placed and the cells used, `O(cells × blocks)`). A cell that every way fills is filled, one that none fills stays empty. Each new cell queues the line across it, until no line has news (`propagate`). A line whose cells are all decided only checks its blocks.
- `Probe`: where the lines get stuck, every open cell is tried filled and empty, and the lines follow from it; where they break a line, the cell is the other way, and the lines go on from there. A trial that breaks nothing is not repeated for the cells it decides, until something new is known: they could only break where the trial itself would have.

`solve` runs both at every node and branches on an open cell of the line with the fewest open cells, with a node budget, for `countSolutions`. A generated puzzle takes one node, 10 ms at most on 25×25 Hard; the whole collection checks in about two seconds.

**On the board** (`analyze` in `rules.ts`): a line's numbers turn red when its marks leave no way to place its blocks (too many filled cells, a block too long, too little room). Its numbers turn grey once its filled cells are exactly its blocks, and single numbers before that when their block is closed off by crosses or the edge from either end of the line. The numbers stand left of the rows and above the columns; the game module's `boardSize` gives the game view the size of the board with them, so the cells shrink to make room (`clueSpace` in `draw.ts`).

**Hints** (`pixelsHint` in `hint.ts`) take the player's filled cells and crosses as what they know. Marks the solution breaks come first. Otherwise every line gets what `Line` decides in it, each cell named by the simplest reason that explains it: _overlap_ (slid to one end and to the other, a block covers the same cells both ways), _done_ (the filled cells already make all the blocks), _zero_ (the line has none; generated puzzles have no such line, but the player's position or a puzzle from elsewhere may), _reach_ (no block reaches the cells, slid either way) and _line_ (every way that fits the marks fills the cells, or none does). The hint takes the first reason in that order, fills before crosses, in the line with the most such cells. Where no line decides a cell, _assumption_: the cell whose trial the other way breaks a line soonest, and the line that breaks. The first press tints the line and says where to look and how; the second marks the cells and says why.

Following the hints from the empty board solves every puzzle tried, never with a wrong step: 100 each of 5×5, 50 of 10×10, 20 of 15×15, 10 of 20×20 and 5 of 25×25, Normal and Hard (measured on 2026-11-27). On Normal puzzles _overlap_ takes 57 % (5×5) to 68 % of the steps, _done_ 42 % to 15 % and _reach_ 1 % to 20 %; _line_ under 1 %. A 5×5 Normal puzzle takes 9 to 19 steps (median 13). Hard puzzles need an _assumption_ every one, for 4 % to 6 % of their steps; _overlap_ takes about half of them, _reach_ 8 % (5×5) to 29 %, _done_ 37 % to 11 % and _line_ up to 4 %. A hint takes 0.03 ms (5×5) to 0.9 ms (25×25 Hard) on average, 49 ms at most.

## Stars

`generateStars(n, k, difficulty, seed)` in `src/lib/games/stars/generator.ts`. Types: 5×5, 6×6 and 8×8 with one star in every row, column and region, 10×10 with two and 14×14 with three, each Normal and Hard; daily 10×10 Normal, weekly 10×10 and monthly 14×14 Hard. The stars per unit go with the size (`STARS_PER_SIZE` in `logic.ts`) and show after it in the type's name, "10×10 ★★" (`Variant.note`). A puzzle is its regions (`regions`, one number per cell, as many regions as rows) and the stars per unit (`stars`). A state holds per cell 0 (not marked), 1 (a star) or 2 (crossed out), and which crosses the helpers set (`auto`; stored as a mark 3 of its own); a board is solved when every row, column and region has its stars and no two touch, not even at a corner.

1. **Stars** (`randomStars`): row by row, a random set of `k` columns at least two apart and clear of the row above. Any two cells of two neighbouring columns in neighbouring rows touch, so such a pair holds a star in at most every other row; a set stays only if every pair still has room for the stars it lacks in the rows left. A search that tries more than 2,000 rows starts again (none of 200 seeds checked per size needed to).
2. **Regions** (`randomRegions`): every star grows a patch, a random cell next to it at a time, each patch at its own random pace, so that some stay small and others spread out. With two or three stars per region, neighbouring patches then join in groups, the patch with the fewest free neighbours first. About one in six groupings on 10×10 and 14×14 leaves patches that cannot join; new stars are drawn then.
3. **Decide** (`makeDecided`): a cell without a star moves to a neighbouring region (its own region staying joined), near the cells the techniques up to the level (`Basic` for Normal, `Count` for Hard) leave open. A move stays if it leaves no more cells open (with as many, no more freedom: the log of the ways each unit could still place its stars), otherwise it is undone; on Hard, `Basic` must still leave at least 10 % of the cells open. After 25 moves without fewer open cells, the complete solver looks for a second solution from what the techniques know (300 nodes) and moves a star of it that the solution does not have to a neighbouring region, where that solution then has a star too many. Where it finds none on Hard, `Trial` may decide the rest, which also proves the solution unique. After 400 moves, or more than three such rounds in a row without fewer open cells, the layout is given up. Once the techniques decide every cell, the solution is unique, as they only conclude what every solution has.
4. **Harden** (Hard, when `Count` decides the layout): 120 more moves anywhere (`HARDEN`). Each stays if `Count` still decides every cell and `Basic` leaves at least as many open as before, up to 60 % of the cells. A hard puzzle whose share left to `Basic` lies outside 10 % to 60 % is dropped, so every one needs the stronger techniques for a fair part of the board but starts with some steps of the basic kind.

Up to 200 layouts per puzzle (`ATTEMPTS`), all from the same `Rng`. On Hard, `Basic` leaves a median of 56 % to 58 % (5×5 to 10×10) and 47 % (14×14) of the cells open, at least 10 %. `Count` decides 98 % or more of the hard puzzles up to 8×8, 87 % on 10×10 and half of them on 14×14; the others need a `Trial`.

**Solver** (`StarsSolver` in `solver.ts`) knows of each cell whether it holds a star, none, or is not decided yet, in the board's own marks, so the player's position is what the hints start from. Its techniques (`StarsLevel`):

- `Basic`: one unit (row, column or region) at a time. The cells around a star hold none; a unit with all its stars holds no more; a unit with as many open cells as it lacks stars has a star in each. And every way to place a unit's missing stars in its open cells, without two touching and without giving another unit more than it takes, all at once (`placements`, while there are at most 200 ways to choose the cells, counted without the rules): a cell that no way uses holds no star, one that all use holds one, a cell next to a star of every way holds none, and a unit that every way gives all the stars it lacks holds none elsewhere (a region within one row leaves the rest of the row empty). A new star queues the units across its row, column and region for placing again, since what these take decides where the others' stars can go.
- `Count`: bands of 1 to n − 1 neighbouring rows, or columns, against the regions (`bands`). As many regions within a band as it has lines: their stars are all the band takes, so its other cells hold none. As many regions reaching into it as it has lines: the band takes all their stars, so their cells outside it hold none. More regions within a band than lines, or fewer reaching into it, is a contradiction.
- `Trial`: where `Count` gets stuck, every open cell is tried as a star and as empty, and `Count` follows from it; where that breaks a rule, the cell is the other way. As with Pixels, a trial that breaks nothing is not repeated for the cells it decides until something new is known.

`solve` runs `Count` at every node and branches on the unit with the fewest open cells per missing star, a star first, with a node budget (20,000 for `countSolutions`). A generated puzzle takes one node. A unit test checks the solver against a plain row-by-row search on 144 random layouts of 5×5 to 8×8 with no, one or many solutions: the solutions agree exactly, and every cell each level decides holds in every solution.

**On the board** (`analyze` in `rules.ts`): a row, column or region turns red when it has more stars than it takes, or too few cells left (neither crossed out nor next to a star) for the stars it lacks without two touching; a star that touches another turns red. The helpers (`applyAutoCrosses`) dot the empty cells around a star (on by default) and the rest of a unit with all its stars (off by default); a dot goes when nothing needs it any more, a cross the player set stays.

**Hints** (`starsHint` in `hint.ts`) take the player's stars and crosses as what they know. Marks the solution breaks come first. Then the simplest reason that decides cells: _around_ (the cells around a star), _full_ (a unit with all its stars), _fill_ (a unit with as many cells left as it lacks stars), then the placements of a unit: _confined_ (they give another unit all the stars it lacks), _touched_ (one of them touches the cells), _always_ (all use the cells) and _never_ (a star there leaves no room for the others); then a _band_ (the one with the fewest lines); and where none decides a cell, _assumption_: the cell whose trial the other way breaks a rule soonest, with the unit or band that breaks. Within a reason, the unit with the most cells. The first press tints the unit (the star, the band's regions) and says where to look; the second marks the cells and says why.

Following the hints from the empty board solves every puzzle tried, never with a wrong step: 100 each of 5×5 and 6×6, 50 each of 8×8 and 10×10, 20 of 14×14 Normal and 10 of 14×14 Hard (measured on 2026-11-28). On Normal puzzles _fill_ takes 31 % to 36 % of the steps, _full_ 7 % (14×14) to 39 % (8×8), _around_ 19 % to 23 %, _confined_ 8 % to 16 % and _touched_ 2 % to 24 %, the more the bigger the board; _always_ under 1 %. Hard puzzles add _band_ (6 % of the steps on 5×5, 0.4 % on 14×14) and need an _assumption_ on 2 of 100 puzzles of 5×5 and 6×6, none of 50 on 8×8, 7 of 50 on 10×10 and 7 of 10 on 14×14. _never_ comes last among the placements and did not come up. A 5×5 Normal puzzle takes 10 to 18 steps (median 14), a 14×14 Hard one 69 to 89. A hint takes 0.03 ms (5×5) to 0.4 ms (14×14 Hard) on average, 22 ms at most.

## Fallbacks

Each generator has an attempt limit, so it always ends in bounded work. When no attempt hits the requested difficulty, the puzzle may not match it:

| Generator      | Attempts | When none fits                                                 |
| -------------- | -------- | -------------------------------------------------------------- |
| Sudoku hard    | 200      | Best attempt: needs subsets if any did, then fewest givens     |
| Calcudoku      | 40       | Best attempt: fits the level, then fewest single-cell cages    |
| Tetroid normal | 100      | None: `generation failed` (never a puzzle that needs guessing) |
| Tetroid hard   | 100      | First unique puzzle, whatever its difficulty                   |
| Pinwheel       | 10,000   | First unique puzzle, whatever its difficulty                   |
| Loop normal    | 40       | None: `generation failed` (not observed)                       |
| Loop hard      | 40       | First puzzle, solvable by the basic rules (not observed)       |
| Pipes          | 100 × 50 | None: `generation failed` (not observed; at most 2 networks)   |
| Bridges 7×7    | 5,000    | None: `generation failed` (not observed; at most 1,128 tried)  |
| Bridges 10×10+ | 2,000    | None: `generation failed` (not observed; at most 198 grown)    |
| Pixels         | 200      | None: `generation failed` (not observed)                       |
| Stars          | 200      | None: `generation failed` (not observed)                       |

The limits are far above what the measurements below need, so in practice the difficulty is always right. A returned puzzle is always valid and unique.

Until 2026-10 (issue #84), Tetroid took the first unique puzzle after its 5th attempt, Pinwheel after its 9th and Sudoku hard tried 30 solutions. Some Tetroid normal puzzles then needed guessing (5 of 12 at 20×20) and most Pinwheel hard puzzles below 15×15 did not need case analysis (2 of 40 at 5×5).

## Measurements

Measured on 2026-10-09 (commit `e88783b`, after issue #84) with each game's `fitsDifficulty`, which rates a puzzle with the generator's own solver. A puzzle counts as graded right when the rating matches its type: for Sudoku, singles only for easy and normal and subsets needed for hard; for Calcudoku, the rules in the profile table; for Tetroid and Pinwheel, solvable without guessing exactly when normal. Times are for generation alone, single-threaded on the build container (three measurements at a time), not a phone.

### Fresh puzzles (seeds 1 to N)

| Type                  | N    | Graded right | Median  | Max    |
| --------------------- | ---- | ------------ | ------- | ------ |
| Sudoku 9×9 easy       | 40   | 40           | 2 ms    | 23 ms  |
| Sudoku 9×9 normal     | 40   | 40           | 3 ms    | 48 ms  |
| Sudoku 9×9 hard       | 40   | 40           | 53 ms   | 154 ms |
| Calcudoku 5×5, all    | 30   | 30 each      | ≤ 4 ms  | 55 ms  |
| Calcudoku 7×7, all    | 30   | 30 each      | ≤ 40 ms | 181 ms |
| Calcudoku 9×9 easy    | 30   | 30           | 120 ms  | 215 ms |
| Calcudoku 9×9 normal  | 30   | 30           | 201 ms  | 397 ms |
| Calcudoku 9×9 hard    | 30   | 30           | 523 ms  | 2.9 s  |
| Tetroid 6×6 normal    | 40   | 40           | 12 ms   | 262 ms |
| Tetroid 6×6 hard      | 40   | 40           | 44 ms   | 236 ms |
| Tetroid 8×8 normal    | 40   | 40           | 46 ms   | 379 ms |
| Tetroid 8×8 hard      | 40   | 40           | 55 ms   | 334 ms |
| Tetroid 10×10 normal  | 40   | 40           | 90 ms   | 657 ms |
| Tetroid 10×10 hard    | 40   | 40           | 119 ms  | 548 ms |
| Tetroid 15×15 normal  | 12   | 12           | 0.4 s   | 1.2 s  |
| Tetroid 15×15 hard    | 12   | 12           | 0.5 s   | 1.7 s  |
| Tetroid 20×20 normal  | 12   | 12           | 0.9 s   | 2.6 s  |
| Tetroid 20×20 hard    | 12   | 12           | 3.9 s   | 10.8 s |
| Pinwheel 5×5 normal   | 40   | 40           | < 1 ms  | 5 ms   |
| Pinwheel 5×5 hard     | 40   | 40           | 48 ms   | 283 ms |
| Pinwheel 7×7 normal   | 40   | 40           | 1 ms    | 10 ms  |
| Pinwheel 7×7 hard     | 40   | 40           | 24 ms   | 132 ms |
| Pinwheel 10×10 normal | 40   | 40           | 2 ms    | 17 ms  |
| Pinwheel 10×10 hard   | 40   | 40           | 12 ms   | 78 ms  |
| Pinwheel 15×15 normal | 12   | 12           | 8 ms    | 29 ms  |
| Pinwheel 15×15 hard   | 12   | 12           | 7 ms    | 90 ms  |
| Pinwheel 20×20 hard   | 6    | 6            | 101 ms  | 401 ms |
| Loop 5×5 normal       | 40   | 40           | 4 ms    | 20 ms  |
| Loop 5×5 hard         | 40   | 40           | 9 ms    | 29 ms  |
| Loop 7×7 normal       | 40   | 40           | 12 ms   | 36 ms  |
| Loop 7×7 hard         | 40   | 40           | 19 ms   | 88 ms  |
| Loop 10×10 normal     | 40   | 40           | 31 ms   | 51 ms  |
| Loop 10×10 hard       | 40   | 40           | 59 ms   | 64 ms  |
| Loop 15×15 normal     | 20   | 20           | 180 ms  | 210 ms |
| Loop 15×15 hard       | 20   | 20           | 243 ms  | 278 ms |
| Loop 20×20 normal     | 10   | 10           | 0.6 s   | 0.7 s  |
| Loop 20×20 hard       | 10   | 10           | 1.0 s   | 1.1 s  |
| Loop 25×30 normal     | 5    | 5            | 2.6 s   | 2.7 s  |
| Loop 25×30 hard       | 5    | 5            | 4.0 s   | 4.6 s  |
| Pipes 5×5, both       | 1000 | 1000 each    | < 1 ms  | 4 ms   |
| Pipes 7×7, both       | 1000 | 1000 each    | < 1 ms  | 8 ms   |
| Pipes 10×10, both     | 400  | 400 each     | < 1 ms  | 11 ms  |
| Pipes 15×15 normal    | 200  | 200          | 1 ms    | 13 ms  |
| Pipes 15×15 wrap      | 200  | 200          | 3 ms    | 37 ms  |
| Pipes 20×20 normal    | 100  | 100          | 5 ms    | 40 ms  |
| Pipes 20×20 wrap      | 100  | 100          | 10 ms   | 117 ms |
| Pipes 25×25 normal    | 100  | 100          | 16 ms   | 98 ms  |
| Pipes 25×25 wrap      | 100  | 100          | 26 ms   | 161 ms |
| Bridges 7×7 normal    | 1000 | 1000         | < 1 ms  | 16 ms  |
| Bridges 7×7 hard      | 300  | 300          | 25 ms   | 247 ms |
| Bridges 10×10 normal  | 400  | 400          | < 1 ms  | 4 ms   |
| Bridges 10×10 hard    | 200  | 200          | 25 ms   | 116 ms |
| Bridges 15×15 normal  | 200  | 200          | 1 ms    | 17 ms  |
| Bridges 15×15 hard    | 100  | 100          | 45 ms   | 149 ms |
| Bridges 20×20 normal  | 100  | 100          | 2 ms    | 20 ms  |
| Bridges 20×20 hard    | 100  | 100          | 76 ms   | 257 ms |
| Bridges 25×25 normal  | 100  | 100          | 4 ms    | 20 ms  |
| Bridges 25×25 hard    | 100  | 100          | 122 ms  | 405 ms |
| Pixels 5×5 normal     | 100  | 100          | < 1 ms  | 6 ms   |
| Pixels 5×5 hard       | 100  | 100          | 10 ms   | 54 ms  |
| Pixels 10×10 normal   | 100  | 100          | < 1 ms  | 15 ms  |
| Pixels 10×10 hard     | 100  | 100          | 16 ms   | 95 ms  |
| Pixels 15×15 normal   | 50   | 50           | < 1 ms  | 9 ms   |
| Pixels 15×15 hard     | 50   | 50           | 66 ms   | 232 ms |
| Pixels 20×20 normal   | 25   | 25           | 1 ms    | 37 ms  |
| Pixels 20×20 hard     | 25   | 25           | 125 ms  | 478 ms |
| Pixels 25×25 normal   | 25   | 25           | 3 ms    | 101 ms |
| Pixels 25×25 hard     | 25   | 25           | 422 ms  | 821 ms |
| Stars 5×5 normal      | 200  | 200          | < 1 ms  | 8 ms   |
| Stars 5×5 hard        | 200  | 200          | 20 ms   | 164 ms |
| Stars 6×6 normal      | 200  | 200          | 1 ms    | 17 ms  |
| Stars 6×6 hard        | 200  | 200          | 27 ms   | 236 ms |
| Stars 8×8 normal      | 100  | 100          | 3 ms    | 26 ms  |
| Stars 8×8 hard        | 100  | 100          | 40 ms   | 143 ms |
| Stars 10×10 normal    | 100  | 100          | 43 ms   | 271 ms |
| Stars 10×10 hard      | 100  | 100          | 146 ms  | 589 ms |
| Stars 14×14 normal    | 50   | 50           | 186 ms  | 1.0 s  |
| Stars 14×14 hard      | 25   | 25           | 0.6 s   | 3.1 s  |

Loop was measured on 2026-10-10 (on top of commit `ccd2ccd`), with the clue-minimal definition of `fitsDifficulty`. Normal and hard puzzles have about as many clues (median 10 on 5×5, 19 on 7×7); the difference is how far the basic rules get. On a hard puzzle they stop with 13 % to 100 % of the edges still open (median 57 % on 5×5 and 50 % on 7×7, 100 seeds each), so every hard puzzle needs inside and outside for a good part of the board, not for one last edge.

The sizes from 10×10 on were measured on 2026-10-17, with the spread loop; their times are the median and maximum of seeds 1 to 5 in `pnpm test:perf`. Every puzzle has one solution (the complete solver agrees), and every one fits its type. All have about 40 % of their cells numbered, of which 15 % to 18 % are 0s and 16 % to 20 % are 3s, and none leaves a square of more than 3×3 cells that the loop does not touch (with the plain loop: up to 4×4 on 10×10, 5×5 on 20×20 and 12×12 on 25×30). On hard puzzles the basic rules stop with a median of 43 % (10×10) to 54 % (15×15) of the edges open; as on 5×5 and 7×7, a few percent stop late (9 of 200 10×10 hard puzzles below 20 %, the lowest at 5 %).

Pipes was measured on 2026-10-28 (on top of commit `d2bda16`, with the kept results of step 2). A Pipes puzzle counts as graded right when the complete solver finds exactly one solution and the three techniques alone decide every tile. The unit tests check 1,000 seeds each of 5×5 and 7×7 and 200 of 10×10, with and without wrap, the same way. The kept results left the medians as they were and brought the slowest 5 % of 25×25 from 120 to 130 ms down to 70 to 80 ms.

Bridges was measured on 2026-11-26 (on top of commit `ad89a16`). A Bridges puzzle counts as graded right when the complete solver finds exactly one solution and the rating fits its type. Of the normal puzzles, 65 % need `Count` alone and 35 % `Isolation`; of the hard ones, 42 % need `Connect` and 58 % a `Trial`. The slowest 5 % of hard puzzles take 143 ms or more. A 7×7 puzzle has 9 to 12 islands (median 12).

The Bridges sizes from 10×10 on were measured on 2026-11-27 (on top of commit `27450ee`), the same way. Of the normal puzzles, 51 % need `Count` alone on 10×10, 29 % on 15×15, 11 % on 20×20 and 4 % on 25×25, the others `Isolation`; every hard one needs `Connect`. The slowest 5 % of hard puzzles take 64 ms (10×10) to 282 ms (25×25) or more.

Pixels was measured on 2026-11-27 (on top of commit `f334603`, with the rule against empty and full lines). A Pixels puzzle counts as graded right when the complete solver finds exactly one solution and `fitsDifficulty` agrees: the lines alone decide every cell on Normal, only the probe on Hard. None has an empty or a full line. The slowest 10 % of hard puzzles take 23 ms (5×5) to 717 ms (25×25) or more.

Stars was measured on 2026-11-28 (on top of commit `ba9ce1a`, while the collection grew alongside). A Stars puzzle counts as graded right when the complete solver finds exactly one solution and `fitsDifficulty` agrees: `Basic` alone decides every cell on Normal; on Hard it leaves 10 % or more open and `Count` or `Trial` decides them. The slowest 10 % of hard puzzles take 65 ms (5×5) to 2.0 s (14×14) or more.

Before the fix (2026-10-08, commit `9a96875`), Tetroid missed on up to 12 of 40 per type and on 5 of 12 at 20×20 normal, Pinwheel hard below 15×15 was graded right for only 2 to 16 of 40, and Tetroid 20×20 normal took a median of 8.3 s.

### Stored collection

Every regular puzzle, and every special puzzle from `DIFFICULTY_CHECKED_FROM` on, fits its type's difficulty; `bank.test.ts` checks this whenever the collection changes. Of the 8 dailies before those dates (2026-10-07 to 2026-10-09), kept because they have been played, the 3 Pinwheel dailies miss.

### What this means

- **Every type** hits its level on fresh puzzles. Sudoku and Calcudoku did before; Tetroid normal is now right by construction, and Tetroid hard, Pinwheel hard and Sudoku hard search long enough.
- **Tetroid 20×20 normal** got much faster (median 0.9 s instead of 8.3 s), because `makeLogical` replaces most of the complete solver's work in `makeUnique`.
- **Small Pinwheel hard boards** cost the most attempts, but each is so cheap that they stay well within budget.

## Changing a generator

Any change to a generator, to a solver it calls or to the order of its random draws can change the puzzle behind existing IDs. Treat it as a migration:

1. `src/lib/games/generator-ids.test.ts` fails for the pinned IDs whose puzzle changed. Make sure only the intended ones changed, then replace their hashes in the same pull request, so the migration is visible in review.
2. What happens to existing IDs:
   - **Collection puzzles keep their puzzle.** The app loads a stored puzzle before generating one, and the server only hands out stored puzzles, so their IDs stay stable even if the generator would now make something else (only an offline device without the cached collection file generates the new puzzle). Saved games store their puzzle too.
   - **Other generated IDs** (shared links, a device's own puzzles) show the new puzzle. The server remembers the first puzzle submitted for an ID (`fingerprint` in `worker/store.ts`), so solving the new puzzle of an ID that someone solved before the change is refused as not matching its ID. Generated IDs rarely repeat (2^26 seeds per type), so this mostly concerns shared links.
3. If the rating got stricter, `pnpm bank:regrade` replaces stored puzzles that miss their type's difficulty:
   - A regular puzzle gets a new one with a fresh seed in its place, so all other puzzles keep their chunk and position. A device whose cached chunk is older than the index then simply generates the new ID, which gives the same puzzle as the stored one. The removed ID keeps working: devices generate its puzzle.
   - A special puzzle is generated again for its period (its seed is fixed), or dropped and left to on-device generation if it still misses.
   - Special puzzles of periods before `DIFFICULTY_CHECKED_FROM` (`scripts/collection.ts`) are kept even when misgraded, because players may already have solved them. Move those dates to a few days after the change will be deployed, so that no current period changes its puzzle.

The fix for issue #84 went this way. It changed all Tetroid normal puzzles and the Tetroid hard, Pinwheel and Sudoku hard seeds that used to end in a fallback; every other ID kept its puzzle. In the collection it replaced 1,569 misgraded puzzles, then generated every special again from the next day (dailies), the week in progress (weeklies) and the month in progress (monthlies) on, so that they are what the generator now makes for their IDs: 358 Tetroid dailies, 4 Pinwheel dailies and the Tetroid weekly of 2026-W41 changed.

The Loop rating (2026-10-10) went this way too: the basic rules got stronger (corner flags) and both levels became clue-minimal, so every Loop ID changed its puzzle. `pnpm bank:regrade` replaced 100 of the 111 stored 5×5 Normal puzzles, which had clues to spare under the new rules; the 11 others already fit. Loop had no specials yet.

The Pixels rule against empty and full lines (2026-11-27, the day the game came out) changed the puzzle behind 6 of the 14 pinned IDs, all on 5×5 and 10×10. Its stored regular puzzles were all replaced by new ones with fresh seeds, and the specials were generated again from the daily of 2026-12-01, the weekly of 2026-W50 and the monthly of 2027-01 on. The specials before those, which players may already have had, kept the old generator's puzzles.

## Traces

The Inside page (`/inside`) shows the generators at work from their own trace. A generator that has a film takes an optional `trace` callback:

- **Sudoku** (`generateSudoku(size, difficulty, seed, trace)`): the search that fills the grid reports each digit it tries (`place`) and the ones a dead end takes back (`unplace`). Digging reports each pair it takes out (`try`) and whether it stays out (`keep`) or goes back (`restore`). Hard puzzles report each attempt. `ratePuzzle(puzzle, level, trace)` reports the candidates at the start, each single with the unit it was found in, and each elimination.
- **Pinwheel** (`generatePinwheel(width, height, difficulty, seed, trace)`): each attempt (`attempt`); the partition's new galaxies with the cells under their centre (`centre`), each cell taken with its mirror image (`grow`) and each pair of single cells swallowed (`absorb`); every second solution the solver finds (`second`, with both assignments), the cut that follows (`split`) and the end (`unique`); and the rating (`rated`). An attempt given up on the way to a unique partition (never seen in practice) has no rating. `PinwheelSolver.solve({ trace })` reports each round of propagation: the cells settled so far (`round`). A cut never makes a domino: a cell next to its own mirror image lies under the centre, and those cells are never cut.
- **Tetroid** (`generateTetroid(width, height, difficulty, seed, trace)`): each attempt (`attempt`); each planted tetromino (`plant`) and each free cell joining a region (`assign`); while regions have a second tetromino of their own, one of them (`alternative`), the cells that move (`move`) and the tetrominoes swapped in (`replant`), then `alone`; for hard puzzles every second solution the solver finds (`second`), for normal ones every time propagation gets stuck, with the cells the stuck placements cover (`stuck`); the end (`unique`) and, for hard puzzles, the rating (`rated`). `TetroidSolver.solve({ trace })` reports the cells propagation has decided at the start and after each pass that changed something, with the rule of that pass (`round`: `shapes`, `connect` or `lookAhead`).
- **Loop** (`generateLoop(width, height, difficulty, seed, trace)`): each attempt (`attempt`); below 10×10, each cell that joins the region inside the loop (`grow`) and each cell left out because the loop would touch itself or enclose outside cells (`block`); the clue of every cell (`clues`); and each clue taken out, with whether the techniques still solve the puzzle without it (`remove`). `rateLoop(puzzle, level, from, trace)` (or `LoopSolver.rate`) reports each rule that decides edges, with the lines and crosses it decided: a cell's (`cell`), a dot's (`dot`), the rule against closing a loop too early (`loop`) and inside and outside (`sides`). It checks for a tracer once per cell or dot it looks at; the performance budgets hold.
- A tracer only listens. It is called where the algorithm decides something, never in its innermost loops; it draws no random numbers and changes no order, so a generator makes the same puzzle with or without one (unit test). Without a tracer, the calls cost a check each.

## Tests and budgets

- Unit tests per game check uniqueness, validity, determinism and the difficulty of generated puzzles: Sudoku (9×9, and a seed whose first 30 attempts failed), Calcudoku (4×4 to 7×7), Tetroid (6×6 and 8×8 normal and hard, 10×10 normal), Pinwheel (5×5 normal and hard, 7×7 and 10×10 hard), Loop (5×5, 7×7 and 10×10 normal and hard, 15×15 hard, the spread loop of big boards, single-edge trials against rating from the start, and the techniques on small patterns), Pipes (1,000 seeds each of 5×5 and 7×7, 200 of 10×10 and a few of every bigger size, with and without wrap; the techniques and the errors on small boards) Bridges (7×7 and 10×10 normal and hard, 15×15 hard; the grown layouts, the changes a link can take and the techniques on small boards) Pixels (5×5 and 10×10 normal and hard, 15×15 hard; the line solver, the probe, puzzles with two solutions or none, and the hints on small boards) and Stars (5×5 to 10×10 normal and hard, 14×14 normal; the solver against a plain search on random layouts with no, one or many solutions, the placements, bands and trials on small boards, and the hints from the empty board).
- `src/lib/games/generator-ids.test.ts` pins the puzzle behind a few IDs of every distinct generator setting (rule set, size, difficulty, wrap) and checks that every setting is pinned.
- `src/lib/games/bank.test.ts` checks every stored puzzle for validity, a unique solution and its type's difficulty (special puzzles from `DIFFICULTY_CHECKED_FROM` on; see the README on `BANK_TEST_SINCE`).
- `perf/generate.perf.ts` (`pnpm test:perf`) holds median time budgets per board size over five fixed seeds: 200 ms (5×5) up to 20 s (20×20 and larger), four times as much for Calcudoku. `PERF_BUDGET_SCALE` relaxes them on slow machines.
