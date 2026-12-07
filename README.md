# Vibe Puzzles

[![CI](https://github.com/FionaPreroll/vibe-puzzles/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/FionaPreroll/vibe-puzzles/actions/workflows/ci.yml) [![codecov](https://codecov.io/gh/FionaPreroll/vibe-puzzles/graph/badge.svg?branch=main)](https://codecov.io/gh/FionaPreroll/vibe-puzzles)

A collection of logic puzzles that runs in the browser, in English and German. Every puzzle has a unique solution; puzzles are generated on the device or taken from a pre-generated collection.

![The home page: eight games, each with its tutorial and its daily puzzle, Bridges, Pixels and Stars in early access](docs/screenshots/home.png)

- **Tetroid**: shade one tetromino in every region so that all shaded cells connect, no 2×2 block is shaded and equal tetrominoes never touch.
- **Pinwheel**: divide the grid into regions with one circle each, every region point-symmetric around its circle.
- **Sudoku**: fill the 9×9 grid so that every row, column and 3×3 box holds the digits 1 to 9 once.
- **Calcudoku**, a mode of Sudoku: 5×5, 7×7 or 9×9 without boxes; every row and column holds each digit once, and the digits of each cage give its target with its operation (+, −, ×, ÷).
- **Loop**: draw one closed loop along the grid lines; a number in a cell tells how many of its four sides the loop uses. 5×5 to 25×30, Normal and Hard, plus daily, weekly and monthly specials. Numbers that have all their lines turn grey (a setting, on by default); with error highlighting a number turns red when its lines or crosses contradict it, and, once the lines form one closed loop, when it has too few.
- **Pipes**: turn the tiles until all pipes join into one network, without loose ends and without loops. Water from the source in the middle fills every pipe joined to it. 5×5 to 25×25, each with and without wrap (opposite edges touch, so a pipe can leave the board on one side and come back on the other), plus daily, weekly and monthly specials. A click turns a tile clockwise, Shift+click back; a right click (or holding a tile on a touch screen, or the Lock tool) locks it so that it stays put. With error highlighting, pipes turn red where they surely break a rule: a pipe off the board, a loop, a group of tiles cut off from the rest, a pipe between two locked tiles that meets a closed side. The Note tool notes the side between two tiles: a click near it sets a blue "=" (a pipe joins the tiles there), a right click (or holding it on a touch screen) a red "x" (none does), and a drag sets "=" from tile to tile. Notes lie on the sides, not on the tiles, so they stay put while the tiles turn. Two settings, both on by default, tint a tile red when no way of turning it fits its notes, and let a click skip the ways that do not fit them.
- **Bridges** (early access): join the islands with bridges so that all of them form one group; the number on an island says how many bridges end there. Bridges run straight across or up and down over water, never cross each other or an island, and two islands take at most two. Normal and Hard from 7×7 to 25×25, and daily, weekly and monthly specials. A click between two islands adds a bridge (then a second, then none), a drag from island to island builds one between each pair it passes; a right click (or holding a link on a touch screen, or the Cross tool) crosses a link out. Islands with all their bridges turn grey, the islands joined to the last bridge are tinted (two settings, on by default), and with error highlighting an island turns red when it has too many bridges, can no longer get enough, or closes off a finished group from the rest. No tutorial yet.
- **Pixels** (early access), also known as a nonogram: fill cells so that every row and column shows its blocks; the numbers beside a row and above a column are the lengths of its blocks of filled cells, in order, with at least one empty cell between two of them. The filled cells make a picture. Normal (the rows and columns decide every cell one at a time) and Hard (some cells need trying out) from 5×5 to 25×25, and daily, weekly and monthly specials. A click fills a cell or clears it, a right click (or the Cross tool) crosses it out, and a drag along a row or column marks every cell on the way that looked like the first one; on a touch screen a tap steps a cell from filled to cross to empty. A line's numbers turn grey once its blocks are in place, the row and column under the pointer are tinted (two settings, on by default), and with error highlighting a line's numbers turn red when its marks leave no room for its blocks. No tutorial yet.
- **Stars** (early access), also known as Star Battle: place stars so that every row, column and region holds the same number of them, one on 5×5 to 8×8, two on 10×10 and three on 14×14 (shown as ★, ★★ or ★★★ after the size), and no two stars touch, not even at a corner. Normal (one row, column or region at a time decides every cell) and Hard (bands of rows or columns against the regions in them, on the big boards sometimes a cell tried out) for every size, and daily, weekly and monthly specials. A click sets a star or takes it away, a right click (or the Cross tool) crosses a cell out, and a drag crosses out every empty cell on the way (from a cross it clears crosses); on a touch screen a tap steps a cell from star to cross to empty. The cells around a star get dots by themselves, and the rest of a full row, column or region can too (two settings, the first on by default); with error highlighting a row, column or region turns red when it has too many stars or no room left for the ones it lacks, and touching stars turn red. No tutorial yet.

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/tetroid.png" width="260" alt="A Tetroid puzzle half solved: shaded tetrominoes and crosses"><br><b>Tetroid</b></td>
    <td align="center"><img src="docs/screenshots/pinwheel.png" width="260" alt="A Pinwheel puzzle half solved: lines between regions, some regions coloured"><br><b>Pinwheel</b></td>
    <td align="center"><img src="docs/screenshots/sudoku.png" width="260" alt="A Sudoku half filled in, with notes"><br><b>Sudoku</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/calcudoku.png" width="260" alt="A 7×7 Calcudoku half filled in"><br><b>Calcudoku</b></td>
    <td align="center"><img src="docs/screenshots/loop.png" width="260" alt="A 10×10 Loop half drawn, with crosses around the zeros"><br><b>Loop</b></td>
    <td align="center"><img src="docs/screenshots/pipes.png" width="260" alt="A Pipes puzzle: the tiles around the source turned and locked, water in the joined pipes"><br><b>Pipes</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/bridges.png" width="260" alt="A 7×7 Bridges puzzle: the bridges in the upper half built, islands with all their bridges greyed out, crosses where none goes"><br><b>Bridges</b></td>
    <td align="center"><img src="docs/screenshots/pixels.png" width="260" alt="A 10×10 Pixels puzzle: the upper half of the picture filled in, crosses on the empty cells there, the numbers of the finished rows greyed out"><br><b>Pixels</b></td>
    <td align="center"><img src="docs/screenshots/stars.png" width="260" alt="A 10×10 Stars puzzle with two stars per row, column and region: the stars of the upper half placed, dots around them and crosses on the other cells there"><br><b>Stars</b></td>
  </tr>
</table>

Built with SvelteKit 3, Svelte 5, TypeScript and Tailwind CSS 4. The optional server runs on Cloudflare Workers with D1.

## Screenshots

The screenshots are taken by `pnpm screenshots` and kept up to date by the workflow "Update README screenshots" (see [Continuous integration](#continuous-integration)).

### Looks

The seasonal looks follow the calendar (Halloween in October, winter in November and January, Christmas in December) or the player's choice in the footer; night mode works with each of them.

<table>
  <tr><th></th><th>Day</th><th>Night</th></tr>
  <tr>
    <th>Classic</th>
    <td><img src="docs/screenshots/look-classic-day.png" width="400" alt="The home page in the classic look by day"></td>
    <td><img src="docs/screenshots/look-classic-night.png" width="400" alt="The home page in the classic look by night"></td>
  </tr>
  <tr>
    <th>Halloween</th>
    <td><img src="docs/screenshots/look-halloween-day.png" width="400" alt="The home page in the Halloween look by day"></td>
    <td><img src="docs/screenshots/look-halloween-night.png" width="400" alt="The home page in the Halloween look by night"></td>
  </tr>
  <tr>
    <th>Winter</th>
    <td><img src="docs/screenshots/look-winter-day.png" width="400" alt="The home page in the winter look by day"></td>
    <td><img src="docs/screenshots/look-winter-night.png" width="400" alt="The home page in the winter look by night"></td>
  </tr>
  <tr>
    <th>Christmas</th>
    <td><img src="docs/screenshots/look-christmas-day.png" width="400" alt="The home page in the Christmas look by day"></td>
    <td><img src="docs/screenshots/look-christmas-night.png" width="400" alt="The home page in the Christmas look by night"></td>
  </tr>
</table>

### Features

<table>
  <tr>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/hint.png" width="260" alt="A Sudoku hint: the box to look at tinted, the cell framed, and the reason below the board"><br><b>Hints</b> in two stages: first where to look, then the step and why</td>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/trial.png" width="260" alt="A Loop trial: the lines drawn since Try in teal, with Keep and Discard below"><br><b>Trials</b>: new marks show in teal until they are kept or discarded</td>
    <td align="center" valign="top" width="33%"><img src="docs/screenshots/inside.png" width="260" alt="The Inside page: the film of how a Loop puzzle is made, with chapters and player controls"><br><b>Inside</b>: how a puzzle is made, as a film</td>
  </tr>
  <tr>
    <td align="center" valign="top" colspan="2"><img src="docs/screenshots/tutorial.png" width="540" alt="Step 2 of the Pinwheel tutorial beside its board"><br><b>Tutorials</b>: a guided first puzzle for every game</td>
    <td align="center" valign="top"><img src="docs/screenshots/phone.png" width="125" alt="Pinwheel on a phone"> <img src="docs/screenshots/phone-de-night.png" width="125" alt="Calcudoku on a phone, in German, by night"><br><b>Phones</b>, in English and German</td>
  </tr>
  <tr>
    <td align="center" valign="top" colspan="3"><img src="docs/screenshots/widescreen.png" width="800" alt="Pipes 10×10 on a tablet in landscape: the board takes the screen's height, everything else sits in a column on the left"><br><b>Widescreen</b> on tablets and phones in landscape</td>
  </tr>
</table>

## Features

- **Puzzles**: deterministic generators, so a puzzle ID (shown under the board) gives the same puzzle on every device. Normal and hard puzzles in several sizes (Sudoku and Calcudoku also easy; Pipes has one level, each size with and without wrap), plus daily, weekly and monthly specials. The special puzzle of the current day, week or month is played once: solved, it opens solved (also on another signed-in device, where it counts for the streak too) and cannot start over.
- **Playing**: undo and redo, checkpoints, notes (Sudoku; Space switches between digits and notes), timers, error highlighting, zoom (on touch screens also with two fingers), keyboard and touch controls ("?" lists the shortcuts), print and share. The play bar under the board holds undo, redo, the Try button, the tools and the Hint button (on phones it stays at the bottom of the screen); sharing the board, printing and starting over are in the "More" menu. A daily, weekly or monthly puzzle still open when its period ends (midnight UTC) says that the new one is out, and its "Today's puzzle" button opens it. An interactive tutorial puzzle on the first visit of each game. On the home page, each Play button shows the puzzle type it opens, and its menu picks another size and difficulty, remembered per button on this device (`playType.ts`, `PlayButton.svelte`). Where the browser has the Screen Wake Lock API (Chrome and Firefox on Android, Safari, desktop browsers), the screen stays on during a game (`ScreenAwake` in `wakeLock.ts`): for 5 minutes after the last touch, click or key by default; the settings pick 2, 15 or 30 minutes, always while a puzzle is open, or off, on this device. A solved puzzle or a hidden page lets the screen go.
- **Trials** in every game: "Try" (key T) marks the position, and every mark set from then on shows in teal (Tetroid shades in a teal grey, Pinwheel colours paler) until the player keeps the trial ("Keep", or T again) or discards it ("Discard", Shift+T), which goes back to where it began and takes its moves out of the undo history. A running trial is saved with the game; solving the puzzle ends it. Each game says which board elements differ between two states (`GameModule.changes`).
- **Hints** in every game, in two stages: the Hint button (key H) first tints where to look (a box, a cage, a region) and names the rule, without the result; pressing it again (or "Show the step") points at what follows from the player's marks. Its text shows right below the play bar on wide screens, as wide as the board, and below the board on phones; other messages show in the top bar. A game with a hint counts as solved, but its time is no best time and it is not ranked; sharing the solve says how many hints it took. A setting hides the button (turned on mid-game, the game stays hinted). Sudoku's "Paint wrong digits red" compares every digit with the solution, so it counts as a hint too: once per puzzle, as soon as it is on before the puzzle is solved (the settings say so). A setting does this with `countsAsHint`.

  - **Wrong marks** come first: marks that do not match the solution are framed at once, in the error colour. They stay framed through other moves until the player changes them (undo brings them back) or closes the message (✕); Hint after a move looks again, as a new hint.

  - **Tetroid**: cells to shade, and cells that stay empty only where none to shade follow. On hard puzzles, where no rule decides a cell, the hint tries a placement, shows that it fails and deduces on from there until cells to shade follow.

  - **Sudoku and Calcudoku**: a digit and why it goes there.

  - **Pinwheel**: edges that need a line, with the cells known to belong to their region tinted. The hint deduces on past edges that would only get a cross (two cells of one region) until a line follows, and names crosses only where none does. On hard puzzles, where no rule decides an edge, the hint tries a region for a cell and shows that it fails.

  - **Loop**: edges that get a line, and why. A line that rests on crosses the player has not set yet (the sides of a 0, a dot where two lines meet, …) comes with those edges tinted and a sentence on why they stay empty; crosses alone are named only where no line follows. Rarely, the hint tries an edge and names what breaks.

  - **Pipes**: a tile that can lie only one way, given the tiles the player locked, and why: the edge of the board, the locked tiles around it, a loop it would close or a group it would cut off; rarely these rules over a few tiles in turn. The step says how far to turn the tile, and to lock it. Locked tiles that lie wrong count as wrong marks, and so do notes the solution breaks (a pipe across an "x", none across an "="); hints build on locked tiles only, not on notes.

  - **Bridges**: links that need more bridges, and why: what an island still needs against what its neighbours can take (with the links that take fewer bridges than two tinted, and a sentence why: a bridge crosses them, the island across is full or needs one more, more would close off a group), a part of the board with only one way left to the rest, or the ways to give one island its bridges without closing off a group. Rarely, the hint tries a link out and names what breaks. Bridges and crosses the solution breaks count as wrong marks.

  - **Pixels**: cells a row or column decides, and why: a block that covers them however far it slides, a line whose blocks are all in place or that has none, cells no block reaches, or every way to place the blocks agreeing. Where no line decides a cell, the hint tries one the other way and names the line that breaks.

  - **Stars**: cells a row, column or region decides, and why: the cells around a star, a unit with all its stars or with just as many cells left as it lacks, or every way to place its missing stars agreeing (they all give another row, column or region its stars, touch the cells, or use them). Then bands of rows or columns with as many regions inside them, or reaching into them, as they have lines. Where nothing decides a cell, the hint tries one the other way and names what breaks.

- **Puzzle collection**: a growing set of pre-generated puzzles (see [Puzzle collection](#puzzle-collection)). Players choose between the collection, puzzles generated on their device, or both at random (the default).
- **Appearance**: English and German, picked from the browser language and switchable in the header. On touch screens in landscape (tablets and phones on their side) and on desktop screens lower than 1000 px (`LARGE_SCREEN`, `defaultLayout`) the game page is widescreen by default; large desktop screens keep the standard layout. In widescreen the board takes the screen's height, and everything else sits in a column on the left (`WidePanel`) that folds into a strip with the play bar. Screens lower than 500 px (a phone on its side, `SHORT_SCREEN`) hide the header bar (`headerBar`; the logo button in the panel brings it down), leave the footer below the screen and get a compact panel. The settings move the column to the right or switch to the standard layout, or follow the game's default (`auto`, stored until the player picks a layout, so a changed default reaches them); the browser tests use the standard layout unless they set another. Night mode for the whole site including the boards; it follows the system's colour scheme until switched in the header. Screenshots and prints stay light. Seasonal looks (`theme.ts`, mirrored by the script in `app.html` that sets `data-theme` before the first paint): Halloween from 1 October to 1 November, winter for the rest of November and from 28 December to the end of January, Christmas from 1 to 27 December; the footer switches the look. Each look has its stylesheet in `src/routes/` (`halloween.css`, `winter.css`, `christmas.css`), its decorations in `src/lib/components/<look>/` (shown with `.<look>-only`) and its board colours in `palette.ts`.
- **Offline**: installable as an app (PWA) and playable offline after the first visit. Installed on Android, the status bar takes the colour of the header bar (`<meta name="theme-color">`, kept up to date by `systemBars.ts`) and the page reaches under the navigation bar (`viewport-fit=cover`; the safe area insets keep its content clear of it). The manifest's colours are black, for browsers that colour the bars from it alone (Firefox). Files of the puzzle collection are cached when a puzzle type first needs them and kept across app updates; offline, a type without a cached file gets puzzles generated on the device. The build gives every type a revision, a hash of its files (`scripts/revisions.ts`), and the app asks for each file with it (`?r=`): the service worker serves a cached copy of that revision at once and replaces any other copy from the network before it is used, so an update that changed a type never shows its old puzzles.
- **Your data**: progress, settings and statistics (solves, streaks, best and average times) stay in the browser. The statistics page lists the puzzles solved today (since local midnight, `solvesToday` in `daySummary.ts`) and shares them as one text with a link to the home page: one line per puzzle type played, with how many were solved and the best time of the day (`dayTypes`), the hardest types first and, within a difficulty, the fastest first; the best time leaves out solves with hints unless every solve of the type took them, and such types come after the others of their difficulty. The About page exports them to a backup file and imports it again; the file format is published as a JSON Schema (`static/backup.schema.json`). An import either merges the backup with what the browser has (`mergeBackup`: nothing of either is lost; statistics are added up, a puzzle solved on both devices counted once; of two saved games or settings the newer wins, of the same puzzle the solved one, and a solved game never replaces one still open; the player and everything else stay as they are, and uploads waiting for another player are left out) or replaces what it has (`restoreBackup`). The export can leave out parts (saved games, statistics, settings, the player code with its waiting uploads) and games (`backupPart` sorts every key); a file without the player code can be passed on. "Link for another device" carries the chosen backup in a link instead (`backupLink.ts`): its JSON, compressed (deflate) and in base64url, in the fragment of a link to the About page (`/about#backup=…`), which the host never sees; a QR code (`uqr`) shows it while the link fits into QR version 25 (1,273 characters at the lowest error correction), about as dense as a phone reads off a screen. The About page opened with such a link takes the fragment out of the address and offers to import the backup.
- **Inside** (`/inside`, linked from the About page and, from tablet width up, the footer): how the puzzles are made and graded, as a film on the game's own board. It plays like a video, in chapters, with a scrubber, single steps, speeds from 0.5× to 4× and the keys of a video player. A caption says what happens, and "More detail" adds the technical side. One film per game (none for Pipes and Bridges yet), each made from its generator's own trace:
  - **Sudoku** (a normal 9×9): the backtracking search fills the grid, digging takes pairs of givens out while singles still solve the puzzle, and the rating solver solves it with pencil marks.
  - **Tetroid** (a normal 6×6): tetrominoes are planted where they keep the rules, the free cells grow into regions around them, regions with a second tetromino of their own (drawn in teal) are reshaped or replanted, then cells move until deduction alone settles every region; the deduction is shown pass by pass (shapes, connection, look-ahead).
  - **Loop** (a normal 7×7): a region of cells grows from one cell while its border stays one loop (a cell that would make the loop touch itself or enclose a hole is turned away, its lines drawn in teal); every cell gets the number of loop edges around it; numbers come out while the basic rules still solve the puzzle, and where they would get stuck, the film shows how far they get; then the rules solve the puzzle a cell or a dot at a time.
  - **Pinwheel** (a hard 7×7): galaxies grow from enclosed cells in mirror pairs and swallow single cells; the solver finds a second partition (drawn in teal) and a cell with its mirror image is cut out until the partition is unique; propagation alone then gets stuck, which makes the puzzle hard, and the film says how many earlier attempts were too easy.

  "Another example" replays another seed. Once a puzzle is solved, "How was this puzzle made?" in the game's "More" menu opens the film of that very puzzle, for the small types the films explain: Sudoku 9×9 Easy and Normal (and the daily one), Pinwheel 5×5 and 7×7, Tetroid 6×6 and 8×8 Normal, Loop 5×5 and 7×7 Normal. For any other puzzle, and for a collection puzzle that an earlier version of its generator made, the page says why there is no film of it and shows the example. The page keeps apart from the game (see [The Inside page](#the-inside-page)).

- **Changelog**: the About page lists what changed in each version (`CHANGELOG.md`), and the version in the footer leads there. See [Changelog and versions](#changelog-and-versions).
- **Optional server**: anonymous players with a name, games and settings synced across devices with a sync code, server-issued puzzles and online leaderboards. Statistics stay per device, but the days, weeks and months a player solved are shared (`periods:<game>:<variant>`), so a daily, weekly or monthly streak goes on from whichever device they solve on. Without it, everything else works the same.

## Development

Requires Node 24 and pnpm. The pnpm version is pinned in the `packageManager` field of `package.json`; any installed pnpm (e.g. from `npm install -g pnpm`) switches to it on its own.

```sh
pnpm install
pnpm dev            # dev server without the API
pnpm cf:dev         # build and run with the API and a local D1 database
pnpm lint           # prettier and eslint (pnpm format fixes the formatting)
pnpm check          # svelte-check and type checks of the worker and service worker
pnpm test           # unit tests (pnpm test:unit watches, pnpm test:coverage measures coverage); *.fuzz.test.ts feed the API, game logic and storage random input (FUZZ_RUNS, FUZZ_SEED)
pnpm test:e2e       # browser tests in Chromium, and those tagged @webkit in WebKit (Safari's engine)
pnpm test:server    # browser tests against the server: a ranked solve and the leaderboard, sync between devices, settings, streaks, offline start
pnpm test:soak      # long play sessions (desktop, phone): nothing leaks (SOAK_ACTIONS=600, SOAK_SEED)
pnpm test:perf      # generator, page load and move latency budgets (PERF_BUDGET_SCALE=1)
pnpm screenshots    # the README's screenshots in docs/screenshots: writes those that look different
pnpm bank:grow      # add puzzles to the collection (--per-variant N --max-minutes M)
pnpm bank:regrade   # replace collection puzzles that miss their type's difficulty
```

The browser tests need Chromium and WebKit: run `pnpm exec playwright install chromium webkit` once, or point `CHROMIUM_PATH` at an installed Chromium. `pnpm test:e2e --project chromium` leaves WebKit out. WebKit runs a selection, the tests tagged `@webkit` (`test('…', { tag: '@webkit' }, …)`): the home page, a move in each game, taps on a phone and the backup. It cannot drag with a finger (Playwright only taps there), so the touch drags stay in Chromium.

pnpm settings live in `pnpm-workspace.yaml`. pnpm runs the install scripts of dependencies only when they are listed under `allowBuilds` there, and fails the install for any other dependency that has one; decide for each new one whether it needs its script.

## Project layout

```
src/lib/core/            shared types, seeded RNG, puzzle IDs, settings, collection format, board colours
src/lib/games/<id>/      one folder per game: rules, solver, generator, logic, Board.svelte, index.ts
src/lib/games/logic.ts   registry of game logic (used by the client and the server)
src/lib/games/index.ts   registry of game modules (logic plus UI)
src/lib/client/          browser-side storage and its keys, backup, API client, game session, generator web worker
src/lib/client/session/  the game session's parts: saves (format, migration, housekeeping), save slot, undo history, clock, puzzle source, messages
src/lib/components/      game shell, tutorial and dialogs
src/lib/inside/          the Inside page: films (frames from a generator's trace), the player, its own texts
src/lib/components/game/ the game page's parts: board fit, shortcuts, tools, sharing, page lifecycle, and the components around the board
src/lib/i18n/            translations (en.ts is the reference, de.ts must have the same keys)
src/service-worker/      offline cache
src/routes/              pages: home, games, statistics (scores), player, about, inside
static/puzzles/          the puzzle collection, one folder per game and puzzle type
static/backup.schema.json   JSON Schema of the backup file
scripts/                 grow-puzzle-bank.ts, collection.ts (collection files), revisions.ts (their revisions), licenses.ts (licence notices), changelog.ts (CHANGELOG.md for the About page)
worker/                  Cloudflare Worker: REST API and storage
migrations/              D1 schema
e2e/                     browser tests
e2e-server/              browser tests against the server
e2e-load/, perf/         soak and performance tests
e2e-screenshots/         the README's screenshots (positions.ts: the half-played games they show)
docs/                    technical documentation (generators.md: how puzzles and their difficulty are made), screenshots/ for the README
CHANGELOG.md             what changes for players, newest first
```

### Adding a game

1. Create `src/lib/games/<id>/` with a `settings.ts` (the game's settings, `withCommon([...])`, and the type of their keys), a `logic.ts` exporting a `GameLogic` (variants, generator, solution counter, difficulty rating, state encoding, answer check) and an `index.ts` exporting a `GameModule` (name, tools, settings, an optional tutorial puzzle, an optional `hint` for the Hint button and a `Board.svelte` component). The puzzle type extends `BasePuzzle` (`width`, `height`); both take the settings' key type as their third parameter, so the board's `settings` only has the common settings and the game's own.
2. Take every board colour from `src/lib/core/palette.ts` (`colours.<name>`), never a colour literal: that is how boards follow night mode and keep screenshots and prints light. A unit test rejects colour literals in boards and checks the contrast of the palette's colour pairs in both themes.
3. Add the texts (tagline, rules, notes, control hints, tutorial steps) under `games.<id>` in every file in `src/lib/i18n/`.
4. Register the logic in `src/lib/games/logic.ts` and the module in `src/lib/games/index.ts`.
5. Generators must be deterministic for a seed and must not depend on time, so puzzle IDs work everywhere. [docs/generators.md](docs/generators.md) describes how the existing generators build unique puzzles and grade their difficulty. Pin a few IDs of each new generator setting in `src/lib/games/generator-ids.test.ts` (a test fails until every setting is pinned).
6. Only ever append new puzzle types to a game's variant list (at most 16): a puzzle ID stores the type's position in the list, so moving or inserting one changes every ID, save, link and leaderboard entry. A unit test pins the order.

### The Inside page

The films of `/inside` explain the generators and solvers without weighing on the game:

- **Traces**: a generator or solver takes an optional `trace` callback (`SudokuTraceEvent`, `PinwheelTraceEvent`, `TetroidTraceEvent` and `LoopTraceEvent`, next to each game's solver). It is called only where the algorithm decides something, never in its innermost loops, and it draws no random numbers and changes no order: a unit test generates the same seeds with and without a tracer and compares the puzzles.
- **Films**: `src/lib/inside/films/` turns a trace into frames: a puzzle and a state for the game's board, its highlights, a caption and an optional technical line, each held for a number of beats. The film is computed in full before it plays, so seeking is instant (`Timeline`, `FilmPlayer`).
- **Links from the game**: the game knows only `src/lib/core/filmLink.ts`: which games have a film, and the query for a puzzle (`?game=…&id=…&p=…`, `p` a check of the puzzle that does not depend on the order of its keys). `filmFor` in `src/lib/inside/films/index.ts` reads it: the film of the puzzle where the game's film explains its type and the generator makes that puzzle of its ID today, else the example and why.
- **Texts**: in `src/lib/inside/i18n/` (`ti`), not in the app's dictionaries, which every page loads. German needs the same keys as English (unit test).
- **Bundles**: only `src/routes/inside/` imports the Inside code; a lint rule (`no-restricted-imports` in `eslint.config.js`) holds everyone else to that. The service worker leaves the page's built files out of its install and caches them when the page is first opened (`insideFiles` in `vite.config.ts` names them; a browser test checks it), so players who never open the page never download it.

## Puzzle collection

### Layout

`static/puzzles/<game>/<type>/` holds pre-generated puzzles with their IDs; `scripts/collection.ts` reads and writes this layout.

- A regular type is split into chunks of 100 puzzles (`0000.json`, `0001.json`, …) in the order they were added, with an `index.json` listing the IDs of each chunk. New puzzles fill the last chunk, so full chunks never change.
- `puzzles/sizes.json` holds the number of puzzles of every regular type. The app and the server bundle it at build time, so a random pick loads one chunk and no index: it takes a puzzle from that chunk that the device (or, on the server, the player) has not had yet, and tries another chunk if every one in it was played. Opening a puzzle by its ID (links, history) loads the index and one chunk, or generates the puzzle on the device when the ID is not in the collection.
- A regular type holds at most 5000 puzzles (`MAX_PER_TYPE` in `src/lib/core/bank.ts`), which bounds its index at about 50 KB (25 KB compressed). Daily, weekly and monthly types have no cap; the calendar bounds them. A puzzle ID is a seed, so nothing is lost at the cap: other puzzles are generated on the device.
- A device remembers every collection puzzle it played, up to the cap of 5000 per type (about 55 KB in the browser's storage at most), so it sees no puzzle twice until it has played all of a type; then it generates new ones on the device.
- Special types keep one file per month (daily) or year (weekly, monthly), e.g. `daily/2026-10.json`.

The collection also saves generating time when a puzzle is opened by an ID it contains.

### Growing it

The `Grow puzzle collection` workflow runs every Monday, or by hand with the number of new puzzles per type and a time limit.

1. It stores the special puzzles of the coming periods first.
2. Then it adds puzzles with fresh random seeds to every type in turns, so a time limit still leaves each type with new puzzles. A type at the cap of 5000 gets none; its turns go to the others. The run ends by updating `puzzles/sizes.json`. Each puzzle is checked for a unique solution and for its type's difficulty before it is stored; a seed that fails is skipped, which changes no ID.
3. It proposes the new puzzles in a pull request against `main` from the branch `feature/grow_puzzle_collection`. While that pull request is open, later runs add to it, and it merges itself once CI passes (auto-merge).

The unit tests check every stored puzzle again (valid, one solution, the difficulty of its type): on `main` all of them, in a pull request only the collection files it changes, unless it changes the game logic (`src/lib/games`, `src/lib/core`). This takes minutes, so CI runs it as the separate job "Puzzle collection" without coverage (the vitest project `collection`). Locally, `BANK_TEST_SINCE=origin/main pnpm test` does the same, and `pnpm exec vitest --run --project collection` runs only this check. Special puzzles of periods before `DIFFICULTY_CHECKED_FROM` (`scripts/collection.ts`) are exempt from the difficulty check: they were stored before the generators were fixed and may have been played. `pnpm bank:regrade` replaces puzzles that miss their difficulty with new ones in their place, for example after a generator change (see [docs/generators.md](docs/generators.md#changing-a-generator)).

### Repository settings it needs

- **Allow GitHub Actions to create and approve pull requests** (Settings, Actions, General).
- A fine-grained token with contents and pull requests write access in the repository secret `BANK_PR_TOKEN`. Pull requests opened with the default token start no other workflows, so CI would not run on them.
- **Allow auto-merge** (Settings, General) and a branch protection rule on `main` with required status checks for auto-merge to wait for.

## Branches and pull requests

- `main` is the stable branch and is deployed. Nobody pushes to it directly.
- `dev` is optional, for testing.
- Every feature or fix gets its own branch off `origin/main` (`feature/<name_in_snake_case>`, or `fix/<name>`) and one pull request against `main`. Keep each pull request to one feature or fix.
- A pull request that changes what players see adds that change to `CHANGELOG.md` (see below).
- A change that builds on an open pull request (or touches the same lines) branches off that pull request's branch and uses it as its base; the description names the pull request it builds on. Once the base is merged, the pull request is retargeted to `main`.

## Changelog and versions

- `CHANGELOG.md` lists what changes for players, newest first, in the format of [Keep a Changelog](https://keepachangelog.com/): a release per `## [x.y.z] - YYYY-MM-DD` heading, its changes in the sections `### Added`, `### Changed`, `### Fixed` and `### Removed`, one per `- ` item (continued on indented lines), with `**bold**` and `` `code` `` inside. Text before a release's first section is a note on it.
- The About page shows the changelog in English, with its headings in the player's language. `scripts/changelog.ts` reads it when the app is built, and the build fails on a line it does not understand.
- Changes that have no version yet go under `## [Unreleased]` at the top; the About page lists them as "Not in a version yet", above the newest version. Both stay open, older versions fold away.
- A new version: rename `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD` and set the same version in `package.json`, which the footer and the About page show. A unit test fails while the newest version in the changelog differs from the one in `package.json`. Versions follow [Semantic Versioning](https://semver.org/).

## Continuous integration

- **CI** runs on every push to `main` and `dev` and on every pull request, whatever its base: lint and type checks, unit tests with coverage (reported to Codecov), browser tests and the server tests. On `main` it then deploys, but only once all of these have passed. Coverage counts the TypeScript modules; Svelte components and the service worker are covered by the browser tests.
- **Soak test** plays a long session every night (or by hand) and checks that nothing leaks: memory, DOM nodes (also detached ones), listeners, timers, animation frames, observers, object URLs, workers and storage. A failed night opens an issue, or comments on the one still open; the run's artifacts hold the measurements of every round.
- **Grow puzzle collection**: see [Growing it](#growing-it).
- **Update README screenshots**, by hand only (Actions, "Update README screenshots", "Run workflow" on the branch to update): takes the screenshots again (`pnpm screenshots`) in the browser tests' container and, if any looks different, proposes the new ones in a pull request against that branch, from `feature/update_screenshots` (a run replaces the screenshots of a pull request that is still open). It never merges itself. What would change from run to run is fixed (the date, the clock, the puzzles and positions, the moment the animations show, the font, the commit in the footer), so a run without visible changes proposes nothing. Its pull request is opened with `BANK_PR_TOKEN` (see [Repository settings it needs](#repository-settings-it-needs)), so that CI runs on it. A pull request that changes `e2e-screenshots/` takes the screenshots as a check and keeps them as an artifact.
- **Deploy to GitHub Pages** and **Deploy to Cloudflare Workers**: run as the last jobs of CI, see [Deployment](#deployment).

## Deployment

Nothing is deployed without passing tests: both deploys run only from CI on `main` (`pages.yml` and `cloudflare.yml` are reusable workflows that CI calls), after lint, type checks, unit, browser and server tests have all passed. If any of them fails, nothing goes live. They only publish the newest commit of their branch: a newer run cancels a deploy that is still in progress, and each deploy checks again right before going live, so a run for an older commit never replaces a newer site.

### GitHub Pages (static, no server features)

1. In the repository settings under **Pages**, set the source to **GitHub Actions**.
2. Push to `main`. Once the tests pass, CI's `Deploy to GitHub Pages` job builds with `BASE_PATH=/<repository name>` and publishes the site.

Without a server the app keeps everything in the browser; the player page and the online leaderboard say that the server is not available. The workflow builds with `HAS_SERVER=false`, so the app never asks for one.

### Cloudflare Workers (with server features)

One-time setup:

1. Create the database: `pnpm exec wrangler d1 create vibe-puzzles`.
2. Add the repository secrets `CLOUDFLARE_API_TOKEN` (with Workers and D1 edit permissions), `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_D1_DATABASE_ID` (the ID printed in step 1).
3. Set the repository variable `CLOUDFLARE_DEPLOY` to `true` to deploy on every push to `main` whose tests pass, or run the `CI` workflow on `main` by hand (it deploys once its tests pass, even without the variable).

To deploy from a local machine instead, put the database ID into `wrangler.jsonc` and run `pnpm cf:deploy`.

### Connection defaults

The connection button in the header (a cloud) shows whether the server answers and how fast. Its menu switches offline mode, syncs by hand and turns the update check on or off. A player's choice is kept on that device only. The build sets the defaults with these environment variables (`true`/`false`, also `1`/`0`, `yes`/`no`, `on`/`off`):

| Variable               | Default | Effect                                                                                                  |
| ---------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `HAS_SERVER`           | `true`  | `false`: the build has no server, so the app never calls the API (the GitHub Pages workflow sets this). |
| `DEFAULT_OFFLINE_MODE` | `false` | `true`: offline mode is on until the player switches it off.                                            |
| `DEFAULT_UPDATE_CHECK` | `true`  | `false`: the app does not look for new versions by itself until the player switches it on.              |

So a Cloudflare build syncs by default, and a GitHub Pages build never calls an API.

- **Offline mode** sends nothing by itself: no health check, no sync, no score uploads, no update checks, and the service worker serves pages from its cache (a puzzle file that is not cached is generated on the device instead). **Sync now** in the menu still sends what waits and fetches the open game, its settings and the periods solved, once per tap; **Check now** looks for a new version.
- **Outbox**: saves and settings that could not be uploaded (no connection, a server error, or offline mode) wait in local storage, newest version per key, and go out when the device is back online, the page is shown again, the server answers again, or on **Sync now**. Solves timed on the device wait the same way; a solve of a server-issued (ranked) puzzle does not, because the server measures its time up to the moment the answer arrives.
- **Update check**: while online, the app asks for `_app/version.json` every 30 minutes and when the page is shown again (at most every 5 minutes) and offers to reload when there is a new version.

## Server

### Server puzzles

The Cloudflare deployment hands out puzzles from the server (`SERVER_PUZZLES` is `"true"` in `wrangler.jsonc`). The server never generates a puzzle itself: it only uses the pre-generated collection in `static/puzzles`, which is deployed with the app. That keeps every request well within the CPU limits of the Workers free plan.

- A signed-in player gets a random collection puzzle they have not had yet, with a ticket. The puzzle ID is shown only after the puzzle is solved.
- Daily, weekly and monthly specials come from the collection too: the `Grow puzzle collection` workflow stores the puzzle of each coming period ahead of time (about 400 days, 60 weeks and 14 months).
- A ranked time is measured by the server, from issuing the puzzle to receiving the correct answer.
- Only server-issued puzzles are ranked. Puzzles opened by ID or shared links still work but are not ranked.
- A game solved with a hint is not ranked either (`hinted` in the submission).
- If the collection has no puzzle for a type, the server says so and the browser generates one; that game is not ranked.

Because the collection is public, a determined player can look a puzzle up in it or feed it to a solver program; the server clock still keeps ranked times honest about when the puzzle was handed out.

The server deletes old tickets once a day (a cron trigger in `wrangler.jsonc`): unsolved ones 45 days after they were issued, solved ones 7 days after the solve. A player keeps at most 500 unsolved tickets; a new one deletes the oldest unsolved beyond that. A game whose ticket is gone can still be solved, but is not ranked.

A ticket counts as solved only once its score is stored, so a solve whose score could not be stored (a server error) can be sent again.

### Saves

The server keeps up to 500 saves and 4 MiB of saves per player (`SAVE_LIMITS` in `worker/api.ts`); a player of every game and type needs about 200. Beyond that, the saves stored longest ago are deleted. The daily cron also deletes saves that were not stored for 400 days. Either way, the device that made a save keeps its own copy.

### API

| Method         | Path              | Purpose                                        |
| -------------- | ----------------- | ---------------------------------------------- |
| GET            | `/api/health`     | Server availability                            |
| POST/GET/PATCH | `/api/player`     | Register, look up (by token), rename           |
| GET/PUT        | `/api/saves/:key` | Load and store a saved game (newest wins)      |
| POST           | `/api/puzzles`    | Puzzle from the collection (`SERVER_PUZZLES`)  |
| POST           | `/api/scores`     | Submit a solve; the server verifies the answer |
| GET            | `/api/scores`     | Leaderboard for a game and variant             |

### Security

- Players authenticate with a random token (the sync code); only its SHA-256 hash is stored.
- Requests that write to the database, and leaderboards, are rate limited on Cloudflare (`ratelimits` in `wrangler.jsonc`): registering a player to 5 per minute per client address, `POST /api/puzzles` to 30, `PUT /api/saves/:key` to 120 and `POST /api/scores` to 60 per minute per player, and `GET /api/scores` to 60 per minute per client address. Above that the API answers 429. Cloudflare counts per location and roughly, so these limits slow a flood down rather than stop it exactly.
- On top of that, one client address registers at most 20 players per day (UTC, `SIGNUPS_PER_DAY` in `worker/api.ts`). The count is kept under a SHA-256 hash of the day and the address, and the daily cron deletes the counts of earlier days.
- A player has at most 500 unsolved tickets (`OPEN_TICKETS`); a new one deletes the oldest unsolved beyond that.
- Submitted answers are always checked on the server, before anything is stored. Without `SERVER_PUZZLES` the solve times come from the client, so leaderboards are easy to cheat; with it, times are measured by the server, though a player can still feed a puzzle to a solver program.
- A solve under a puzzle ID must be of the puzzle that ID stands for: with the collection, the server compares the submitted puzzle with the collection's puzzle for that ID (also for the daily, weekly and monthly puzzles). For an ID the collection does not hold, the first correct solve fixes its puzzle; a wrong answer fixes nothing.
