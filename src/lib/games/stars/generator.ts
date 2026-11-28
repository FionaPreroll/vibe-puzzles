import { neighbours } from '../../core/grid';
import { Rng } from '../../core/rng';
import type { Difficulty } from '../../core/variants';
import { STAR, type StarsPuzzle } from './rules';
import { OPEN, StarsLevel, StarsSolver, deduce, type Known } from './solver';

/** Region layouts tried per puzzle, each with the same `Rng`. */
const ATTEMPTS = 200;
/** Cells moved per layout until the techniques decide every cell, before it is given up. */
const CHANGES = 400;
/** Moves without fewer open cells before one rules out a second solution (`cutSolution`). */
const STALE = 25;
/** Rounds of `STALE` moves without fewer open cells before a layout is given up. */
const GIVE_UP = 3;
/** Search nodes to find a second solution in. */
const SOLUTION_NODES = 300;
/** Moves tried on a hard layout to leave `Basic` more cells it cannot decide. */
const HARDEN = 120;
/** The share of cells that `Basic` leaves open on a hard puzzle, at least. */
const HARD_MIN_OPEN = 0.1;
/** And at most: a hard puzzle starts with some steps that `Basic` finds. */
const HARD_MAX_OPEN = 0.6;

export interface GeneratedStars {
	puzzle: StarsPuzzle;
	/** 1 for a star, 0 for an empty cell, row by row. */
	solution: number[];
}

/** Rows tried per search for random stars, and searches before it gives up. */
const STAR_NODES = 2_000;
const STAR_SEARCHES = 20;

/**
 * Random stars for an `n`×`n` board, `k` in every row and column, none touching another: row by
 * row, each a random choice of columns that keeps clear of the row above and leaves room for the
 * stars still missing. Two neighbouring columns hold a star in at most every other row (any two
 * of their cells in neighbouring rows touch), so each pair of neighbouring columns must still
 * have room for its stars in the rows left (and so each column). A search that tries more than
 * `nodes` rows starts again; null after `STAR_SEARCHES`.
 */
export function randomStars(n: number, k: number, rng: Rng, nodes = STAR_NODES): Uint8Array | null {
	// The sets of k columns at least two apart, in a random order per row.
	const sets: number[][] = [];
	const build = (from: number, set: number[]) => {
		if (set.length === k) {
			sets.push(set.slice());
			return;
		}
		for (let c = from; c < n; c++) {
			set.push(c);
			build(c + 2, set);
			set.pop();
		}
	};
	build(0, []);
	for (let search = 0; search < STAR_SEARCHES; search++) {
		const stars = new Uint8Array(n * n);
		const need = new Int32Array(n).fill(k);
		let budget = nodes;
		const fill = (row: number, above: readonly number[]): boolean => {
			if (row === n) return true;
			if (--budget < 0) return false;
			const left = n - row - 1;
			/**
			 * Stars columns `c` and `c + 1` can still take: in every other row of those left,
			 * without the next one if this row has a star in them.
			 */
			const room = (set: readonly number[], c: number) =>
				Math.ceil((set.includes(c) || set.includes(c + 1) ? left - 1 : left) / 2);
			for (const set of rng.shuffle(sets.slice())) {
				if (set.some((c) => !need[c] || above.some((a) => Math.abs(a - c) <= 1))) continue;
				for (const c of set) need[c]--;
				let ok = true;
				for (let c = 0; c + 1 < n && ok; c++) {
					if (need[c] + need[c + 1] > room(set, c)) ok = false;
				}
				if (ok && fill(row + 1, set)) {
					for (const c of set) stars[row * n + c] = 1;
					return true;
				}
				for (const c of set) need[c]++;
				if (budget < 0) return false;
			}
			return false;
		};
		if (fill(0, [])) return stars;
	}
	return null;
}

/**
 * Regions for the stars: every star grows a patch of cells (each step a random cell next to a
 * patch joins it), then neighbouring patches join in groups of `k` (the patch with the fewest
 * free neighbours first), so that every region holds `k` stars. Null if the patches cannot be
 * grouped.
 */
export function randomRegions(n: number, k: number, stars: Uint8Array, rng: Rng): number[] | null {
	const cells = n * n;
	const patch = new Int32Array(cells).fill(-1);
	let patches = 0;
	for (let i = 0; i < cells; i++) if (stars[i]) patch[i] = patches++;
	// Each patch grows at its own pace, so that some stay small and others spread out.
	const pace = Array.from({ length: patches }, () => 0.05 + rng.next() ** 2);
	const edge: number[][] = Array.from({ length: patches }, () => []);
	for (let i = 0; i < cells; i++) if (patch[i] >= 0) edge[patch[i]].push(...neighbours(i, n, n));
	for (let left = cells - patches; left > 0;) {
		let total = 0;
		for (let p = 0; p < patches; p++) if (edge[p].length) total += pace[p];
		let pick = rng.next() * total;
		let p = 0;
		while (!edge[p].length || (pick -= pace[p]) > 0) p++;
		const at = rng.int(edge[p].length);
		const c = edge[p][at];
		edge[p][at] = edge[p][edge[p].length - 1];
		edge[p].pop();
		if (patch[c] >= 0) continue;
		patch[c] = p;
		left--;
		for (const d of neighbours(c, n, n)) if (patch[d] < 0) edge[p].push(d);
	}
	if (k === 1) return Array.from(patch);
	const near = Array.from({ length: patches }, () => new Set<number>());
	for (let i = 0; i < cells; i++) {
		for (const d of neighbours(i, n, n)) if (patch[d] !== patch[i]) near[patch[i]].add(patch[d]);
	}
	const group = new Int32Array(patches).fill(-1);
	const free = (p: number) => [...near[p]].filter((q) => group[q] < 0).length;
	/** The patches with the fewest free neighbours, one at random. */
	const tightest = (options: number[]) => {
		const least = Math.min(...options.map(free));
		return rng.pick(options.filter((p) => free(p) === least));
	};
	for (let g = 0; g < n; g++) {
		const left = [...group.keys()].filter((p) => group[p] < 0);
		const members = [tightest(left)];
		group[members[0]] = g;
		while (members.length < k) {
			const options = [...new Set(members.flatMap((p) => [...near[p]]))].filter(
				(q) => group[q] < 0
			);
			if (!options.length) return null;
			const next = tightest(options);
			group[next] = g;
			members.push(next);
		}
	}
	return Array.from(patch, (p) => group[p]);
}

/** Whether the cells of region `r` other than `without` are joined along their sides. */
function joinedWithout(regions: number[], n: number, r: number, without: number): boolean {
	let start = -1;
	let size = 0;
	for (let i = 0; i < regions.length; i++) {
		if (regions[i] !== r || i === without) continue;
		size++;
		if (start < 0) start = i;
	}
	if (start < 0) return false;
	const seen = new Uint8Array(regions.length);
	seen[start] = 1;
	const stack = [start];
	let reached = 1;
	while (stack.length) {
		for (const d of neighbours(stack.pop()!, n, n)) {
			if (seen[d] || d === without || regions[d] !== r) continue;
			seen[d] = 1;
			reached++;
			stack.push(d);
		}
	}
	return reached === size;
}

/** What `rate` finds. */
export interface Rating {
	/** What the techniques know; null for a contradiction (a layout with its stars has none). */
	known: Known | null;
	/** Cells they leave open, and cells `Basic` alone leaves open. */
	open: number;
	basicOpen: number;
	slack: number;
}

/**
 * What the techniques up to `level` leave known of a layout's puzzle: how many cells are open,
 * and how much freedom the units have left (`slack`: per unit with stars missing, the log of
 * the ways to choose cells for them among its open ones), which tells layouts with as many open
 * cells apart.
 */
export function rate(p: StarsPuzzle, level: StarsLevel): Rating {
	const solver = new StarsSolver(p);
	const known = solver.start();
	solver.level = level === StarsLevel.Basic ? StarsLevel.Basic : StarsLevel.Count;
	const ok = level === StarsLevel.Trial ? solver.trial(known) : solver.propagate(known);
	const cells = p.width * p.height;
	if (!ok) return { known: null, open: cells, basicOpen: cells, slack: Infinity };
	let slack = 0;
	for (const unit of solver.units) {
		let open = 0;
		let stars = 0;
		for (const c of unit) {
			if (known[c] === OPEN) open++;
			else if (known[c] === STAR) stars++;
		}
		for (let i = 0; i < p.stars - stars; i++) slack += Math.log2((open - i) / (i + 1));
	}
	return { known, open: StarsSolver.open(known), basicOpen: solver.basicOpen, slack };
}

/** Whether `a` leaves no more open than `b`, and with as many no more slack. */
const noWorse = (a: Rating, b: Rating) =>
	a.open < b.open || (a.open === b.open && a.slack <= b.slack);

/**
 * A cell moved to a neighbouring region: one without a star (so every region keeps its stars)
 * whose region stays joined without it, near the cells `known` leaves open (anywhere without
 * `known`). False if the cell picked cannot move.
 */
export function moveCell(
	regions: number[],
	n: number,
	stars: Uint8Array,
	known: Known | null,
	rng: Rng
): { cell: number; from: number } | null {
	const cells = regions.length;
	const near: number[] = [];
	for (let c = 0; c < cells; c++) {
		if (stars[c]) continue;
		if (known && known[c] !== OPEN && !neighbours(c, n, n).some((d) => known[d] === OPEN)) continue;
		if (neighbours(c, n, n).some((d) => regions[d] !== regions[c])) near.push(c);
	}
	// A few picks, until one leaves its region joined.
	for (let tries = 0; tries < 8 && near.length; tries++) {
		const cell = rng.pick(near);
		const from = regions[cell];
		if (!joinedWithout(regions, n, from, cell)) continue;
		const to = rng.pick(neighbours(cell, n, n).filter((d) => regions[d] !== from));
		regions[cell] = regions[to];
		return { cell, from };
	}
	return null;
}

/**
 * A second solution, found from `known` (what the techniques know), with a star that `stars`
 * does not have; null if the search finds none (the solution is then most likely unique).
 */
function secondSolution(p: StarsPuzzle, stars: Uint8Array, known: Known): Known | null {
	return (
		new StarsSolver(p)
			.solve(2, SOLUTION_NODES, known)
			.solutions.find((s) => s.some((v, c) => (v === STAR) !== (stars[c] === 1))) ?? null
	);
}

/**
 * A move that rules out a second solution: one of its stars that the stars do not have moves to
 * a neighbouring region, which then holds a star too many in that solution. False if none of its
 * stars can move.
 */
export function cutSolution(p: StarsPuzzle, stars: Uint8Array, other: Known, rng: Rng): boolean {
	const n = p.height;
	const options = [...other.keys()].filter(
		(c) =>
			other[c] === STAR &&
			!stars[c] &&
			neighbours(c, n, n).some((d) => p.regions[d] !== p.regions[c]) &&
			joinedWithout(p.regions, n, p.regions[c], c)
	);
	if (!options.length) return false;
	const cell = rng.pick(options);
	const from = p.regions[cell];
	p.regions[cell] =
		p.regions[rng.pick(neighbours(cell, n, n).filter((d) => p.regions[d] !== from))];
	return true;
}

/**
 * Move cells between regions until the techniques up to `level` (`Basic` or `Count`) decide
 * every cell: a move stays if it leaves no more cells open (or as many, and no more slack),
 * otherwise it is undone. After `STALE` moves without fewer open cells, a move rules out a
 * second solution (`cutSolution`) and stays; when there is none, `Trial` may decide what `Count`
 * leaves open. After `GIVE_UP` such rounds in a row the layout is given up. The level that decides every cell in the end (the solution is then unique: the
 * techniques only conclude what every solution has), or null.
 */
export function makeDecided(
	p: StarsPuzzle,
	stars: Uint8Array,
	level: StarsLevel,
	rng: Rng
): StarsLevel | null {
	let rated = rate(p, level);
	const least = HARD_MIN_OPEN * p.width * p.height;
	let stale = 0;
	// Rounds of `STALE` moves in a row without fewer open cells: after `GIVE_UP`, the layout is
	// given up.
	let rounds = 0;
	for (let change = 0; change < CHANGES && rated.open; change++) {
		if (++stale > STALE && rated.known) {
			stale = 0;
			if (++rounds > GIVE_UP) return null;
			const other = secondSolution(p, stars, rated.known);
			if (other && cutSolution(p, stars, other, rng)) {
				rated = rate(p, level);
				continue;
			}
			// No second solution to rule out: maybe `Trial` decides what `Count` leaves open.
			const tried = !other && level === StarsLevel.Count && rated.basicOpen >= least;
			if (tried && !rate(p, StarsLevel.Trial).open) return StarsLevel.Trial;
		}
		const moved = moveCell(p.regions, p.height, stars, rated.known, rng);
		if (!moved) continue;
		const next = rate(p, level);
		// On the way to a hard puzzle, `Basic` must leave enough to `Count`.
		const enough = level === StarsLevel.Basic || next.basicOpen >= least;
		if (next.open < rated.open && enough) stale = rounds = 0;
		if (noWorse(next, rated) && enough) rated = next;
		else p.regions[moved.cell] = moved.from;
	}
	return rated.open ? null : level;
}

/**
 * Harden a layout that `level` (`Count` or `Trial`) decides: cells anywhere move, and a move
 * stays if `level` still decides every cell and `Basic` leaves at least as many open as before,
 * up to `HARD_MAX_OPEN` (or, while it leaves more, fewer). The share `Basic` leaves open in the
 * end.
 */
export function harden(p: StarsPuzzle, stars: Uint8Array, level: StarsLevel, rng: Rng): number {
	const cells = p.width * p.height;
	const most = HARD_MAX_OPEN * cells;
	let open = rate(p, StarsLevel.Basic).open;
	for (let change = 0; change < HARDEN; change++) {
		const moved = moveCell(p.regions, p.height, stars, null, rng);
		if (!moved) continue;
		const basic = rate(p, StarsLevel.Basic).open;
		const better = open > most ? basic < open : basic >= open && basic <= most;
		if (better && rate(p, level).open === 0) open = basic;
		else p.regions[moved.cell] = moved.from;
	}
	return open / cells;
}

/**
 * A Stars puzzle with one solution: random stars, regions grown around them, then cells moved
 * between regions where the techniques get stuck until they decide every cell. Normal puzzles
 * are decided by `Basic` alone; hard ones need `Count` for a fair part of the board.
 */
export function generateStars(
	n: number,
	k: number,
	difficulty: Difficulty,
	seed: number
): GeneratedStars {
	const rng = new Rng(seed);
	const hard = difficulty === 'hard';
	const level = hard ? StarsLevel.Count : StarsLevel.Basic;
	for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
		const stars = randomStars(n, k, rng);
		const regions = stars && randomRegions(n, k, stars, rng);
		if (!stars || !regions) continue;
		const puzzle: StarsPuzzle = { width: n, height: n, stars: k, regions };
		const decided = makeDecided(puzzle, stars, level, rng);
		if (!decided) continue;
		if (hard) {
			// `Trial` takes too long to harden with; such a layout is hard enough or dropped.
			const open =
				decided === StarsLevel.Count
					? harden(puzzle, stars, decided, rng)
					: rate(puzzle, StarsLevel.Basic).open / (n * n);
			if (open < HARD_MIN_OPEN || open > HARD_MAX_OPEN) continue;
		}
		return { puzzle, solution: Array.from(stars) };
	}
	throw new Error(`generation failed for ${n}x${n} ${k} stars ${difficulty} #${seed}`);
}

/** Whether a puzzle is decided at its level: by `Basic` alone (normal), or only with more. */
export function fitsStarsDifficulty(p: StarsPuzzle, difficulty: Difficulty): boolean {
	const basic = deduce(p, StarsLevel.Basic);
	if (!basic) return false;
	if (StarsSolver.done(basic)) return difficulty !== 'hard';
	if (difficulty !== 'hard' || StarsSolver.open(basic) < HARD_MIN_OPEN * basic.length) return false;
	const known = deduce(p, StarsLevel.Trial);
	return !!known && StarsSolver.done(known);
}
