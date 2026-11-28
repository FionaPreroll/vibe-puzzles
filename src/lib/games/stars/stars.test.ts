import { describe, expect, it } from 'vitest';
import { neighbours } from '../../core/grid';
import { Rng } from '../../core/rng';
import { isPlayable } from '../../core/variants';
import { i18n } from '../../i18n/index.svelte';
import {
	cutSolution,
	fitsStarsDifficulty,
	generateStars,
	harden,
	makeDecided,
	moveCell,
	randomRegions,
	randomStars,
	rate
} from './generator';
import { stars } from './index';
import { applyStroke, extendStroke, startStroke } from './input';
import { STARS_PER_SIZE, STARS_VARIANTS, starsLogic } from './logic';
import {
	analyze,
	applyAutoCrosses,
	around,
	cellKey,
	CROSS,
	EMPTY,
	fit,
	isSolvedBy,
	isSolvedState,
	STAR,
	touching,
	unitCells,
	unitCount,
	unitKind,
	unitsOf,
	type StarsPuzzle,
	type StarsState
} from './rules';
import { deduce, OPEN, rateStars, solveStars, StarsLevel, StarsSolver, type Known } from './solver';

/** A puzzle from its rows of region letters, `a` for region 0. */
const board = (k: number, ...rows: string[]): StarsPuzzle => ({
	width: rows[0].length,
	height: rows.length,
	stars: k,
	regions: Array.from(rows.join(''), (ch) => ch.charCodeAt(0) - 97)
});
/** Marks from text: `*` a star, `x` a cross, `.` not marked. */
const marks = (text: string) =>
	Array.from(text, (ch) => (ch === '*' ? STAR : ch === 'x' ? CROSS : EMPTY));
const known = (text: string): Known => Uint8Array.from(marks(text));
/** Known cells as text, like `marks` takes them. */
const shown = (k: ArrayLike<number>) =>
	Array.from(k, (v) => (v === STAR ? '*' : v === CROSS ? 'x' : '.')).join('');
const state = (text: string): StarsState => ({
	cells: marks(text),
	auto: new Array(text.length).fill(0)
});

/** Four 2×2 blocks: two solutions, mirror images of each other. */
const QUAD = board(1, 'aabb', 'aabb', 'ccdd', 'ccdd');
/** Regions a and b lie in row 1, which takes one star: no solution. */
const CRAMPED = board(1, 'aabb', 'cccc', 'dddd', 'dddd');

/**
 * Every solution, as text, found the plain way: row by row, every choice of cells that keeps
 * clear of the stars so far and of full columns and regions. It checks the solver.
 */
function brute(p: StarsPuzzle, limit = Infinity): string[] {
	const { width: w, height: n, stars: k } = p;
	const out: string[] = [];
	const star = new Array<boolean>(w * n).fill(false);
	const col = new Array<number>(w).fill(0);
	const region = new Array<number>(n).fill(0);
	const place = (r: number, from: number, left: number) => {
		if (out.length >= limit) return;
		if (!left) {
			if (r + 1 < n) place(r + 1, 0, k);
			else if (col.every((x) => x === k) && region.every((x) => x === k)) {
				out.push(star.map((s) => (s ? '*' : 'x')).join(''));
			}
			return;
		}
		for (let c = from; c < w; c++) {
			const i = r * w + c;
			if (col[c] >= k || region[p.regions[i]] >= k || around(i, w, n).some((j) => star[j])) {
				continue;
			}
			star[i] = true;
			col[c]++;
			region[p.regions[i]]++;
			place(r, c + 2, left - 1);
			star[i] = false;
			col[c]--;
			region[p.regions[i]]--;
		}
	};
	place(0, 0, k);
	return out;
}

/** `n` cells of an `n`×`n` board, at random: seeds for regions that may have no solution. */
function anyCells(n: number, rng: Rng): Uint8Array {
	const cells = new Uint8Array(n * n);
	for (const c of rng.shuffle([...cells.keys()]).slice(0, n)) cells[c] = 1;
	return cells;
}

/** Whether the cells of every region hang together and every region holds `k` stars. */
function fair(p: StarsPuzzle, stars: ArrayLike<number>) {
	const n = p.height;
	for (let r = 0; r < n; r++) {
		const cells = p.regions.flatMap((x, i) => (x === r ? [i] : []));
		const seen = new Set([cells[0]]);
		const stack = [cells[0]];
		while (stack.length) {
			for (const d of neighbours(stack.pop()!, n, n)) {
				if (p.regions[d] !== r || seen.has(d)) continue;
				seen.add(d);
				stack.push(d);
			}
		}
		if (seen.size !== cells.length) return false;
		if (cells.filter((c) => stars[c]).length !== p.stars) return false;
	}
	return true;
}

describe('stars rules', () => {
	it('numbers rows, then columns, then regions', () => {
		const p = board(1, 'aab', 'acb', 'ccb');
		expect(unitCount(p)).toBe(9);
		expect(unitCells(p)).toEqual([
			[0, 1, 2],
			[3, 4, 5],
			[6, 7, 8],
			[0, 3, 6],
			[1, 4, 7],
			[2, 5, 8],
			[0, 1, 3],
			[2, 5, 8],
			[4, 6, 7]
		]);
		expect([0, 2, 3, 5, 6, 8].map((u) => unitKind(p, u))).toEqual([
			'row',
			'row',
			'column',
			'column',
			'region',
			'region'
		]);
		expect(unitsOf(p, 4)).toEqual([1, 4, 8]);
		expect(cellKey(5)).toBe('5');
	});

	it('knows which cells touch, at a side or a corner', () => {
		expect(around(0, 3, 3)).toEqual([1, 3, 4]);
		expect(around(4, 3, 3)).toEqual([0, 1, 2, 3, 5, 6, 7, 8]);
		expect(around(5, 3, 2)).toEqual([1, 2, 4]);
		expect(touching(0, 4, 3)).toBe(true);
		expect(touching(1, 3, 3)).toBe(true);
		expect(touching(0, 2, 3)).toBe(false);
		// The end of one row and the start of the next are far apart.
		expect(touching(2, 3, 3)).toBe(false);
		expect(touching(4, 4, 3)).toBe(false);
	});

	it('takes stars that keep every rule', () => {
		const one = marks('.*..' + '...*' + '*...' + '..*.');
		expect(isSolvedBy(QUAD, (i) => one[i] === STAR)).toBe(true);
		expect(isSolvedState(QUAD, state('x*xx' + 'xxx*' + '*xxx' + 'xx*x'))).toBe(true);
		expect(isSolvedState(QUAD, state('..*.' + '*...' + '...*' + '.*..'))).toBe(true);
		// A star missing, or two in a region.
		expect(isSolvedState(QUAD, state('.*..' + '...*' + '*...' + '....'))).toBe(false);
		expect(isSolvedState(QUAD, state('*...' + '..*.' + '.*..' + '...*'))).toBe(false);
		// One star in every row, column and region, but on a diagonal they touch.
		const rows = board(1, 'aaaa', 'bbbb', 'cccc', 'dddd');
		expect(isSolvedState(rows, state('*...' + '.*..' + '..*.' + '...*'))).toBe(false);
	});

	it('marks the units that are full and those that break the rules', () => {
		const a = analyze(QUAD, marks('.*..' + '....' + 'xxxx' + '*...'));
		expect(a.placed).toEqual([1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0]);
		expect(a.full).toEqual(a.placed.map((x) => x === 1));
		// Row 3 has every cell crossed out; the others have room left.
		expect(a.wrong.flatMap((wrong, u) => (wrong ? [u] : []))).toEqual([2]);
		expect(a.touches.some(Boolean)).toBe(false);
		const two = analyze(QUAD, marks('**..' + '....' + '....' + '....'));
		expect(two.touches.slice(0, 3)).toEqual([true, true, false]);
		expect(two.wrong[0]).toBe(true);
		// Region a has no cell left that keeps clear of its two stars.
		expect(two.wrong[8]).toBe(true);
	});

	it('counts the room a unit has left for its stars exactly', () => {
		// Row 1 of a two-star board: the free cells must not touch, and stars rule out their
		// neighbours.
		const p = board(2, 'aaaaaa', 'bbbbbb', 'cccccc', 'dddddd', 'eeeeee', 'ffffff');
		const wrongRow = (text: string) => analyze(p, marks(text.padEnd(36, '.'))).wrong[0];
		expect(wrongRow('..xx..')).toBe(false);
		expect(wrongRow('..xxxx')).toBe(true);
		expect(wrongRow('.x.xxx')).toBe(false);
		expect(wrongRow('*.....')).toBe(false);
		expect(wrongRow('*.xxxx')).toBe(true);
		expect(wrongRow('*.*.*.')).toBe(true);
		expect(fit([0, 1], 2, 6)).toBe(false);
		expect(fit([0, 2], 2, 6)).toBe(true);
		expect(fit([], 0, 6)).toBe(true);
		expect(fit([0], 2, 6)).toBe(false);
	});

	it('crosses out the cells around a star and the rest of a full unit', () => {
		const s = state('x...' + '.*..' + '....' + '....');
		const around = applyAutoCrosses(QUAD, s, true, false);
		expect(shown(around.cells)).toBe('xxx.' + 'x*x.' + 'xxx.' + '....');
		// The player's cross stays the player's.
		expect(around.auto.join('')).toBe('0110' + '1010' + '1110' + '0000');
		const full = applyAutoCrosses(QUAD, s, false, true);
		expect(shown(full.cells)).toBe('xx..' + 'x*xx' + '.x..' + '.x..');
		// The star goes: so do its crosses, but not the player's.
		const gone = { ...around, cells: around.cells.map((m) => (m === STAR ? EMPTY : m)) };
		const back = applyAutoCrosses(QUAD, gone, true, true);
		expect(back).toEqual(state('x...' + '....' + '....' + '....'));
		// Nothing to change: the same state.
		const plain = state('.'.repeat(16));
		expect(applyAutoCrosses(QUAD, plain, true, true)).toBe(plain);
		expect(applyAutoCrosses(QUAD, around, true, false)).toBe(around);
	});
});

describe('stars solver', () => {
	it('finds exactly the solutions a plain search finds', () => {
		// Random region layouts without the generator's moves, grown around stars or around any
		// cells: from none to many solutions.
		const counts = new Set<number>();
		for (const [n, k, seeds] of [
			[5, 1, 30],
			[6, 1, 30],
			[8, 1, 12]
		] as const) {
			for (let seed = 1; seed <= 2 * seeds; seed++) {
				const rng = new Rng(seed);
				const seeds = seed % 2 ? randomStars(n, k, rng)! : anyCells(n, rng);
				const regions = randomRegions(n, k, seeds, rng)!;
				const p: StarsPuzzle = { width: n, height: n, stars: k, regions };
				const all = brute(p);
				const res = solveStars(p, 1000);
				expect(res.finished).toBe(true);
				expect(res.solutions.map(shown).sort(), `${n} #${seed}`).toEqual(all.sort());
				counts.add(Math.min(all.length, 3));
				// What each level decides holds in every solution.
				for (const level of [StarsLevel.Basic, StarsLevel.Count, StarsLevel.Trial] as const) {
					const decided = deduce(p, level);
					if (!decided) {
						expect(all).toEqual([]);
						continue;
					}
					for (const s of all) {
						for (let c = 0; c < n * n; c++) {
							if (decided[c] !== OPEN) expect(shown([decided[c]])).toBe(s[c]);
						}
					}
				}
			}
		}
		expect([...counts].sort()).toEqual([0, 1, 2, 3]);
	}, 30_000);

	it('runs into contradictions that only counting or trying finds', () => {
		const layout = (n: number, seed: number): StarsPuzzle => {
			const rng = new Rng(seed);
			return {
				width: n,
				height: n,
				stars: 1,
				regions: randomRegions(n, 1, anyCells(n, rng), rng)!
			};
		};
		// A band of rows can no longer get its stars.
		const band = layout(8, 318);
		expect(deduce(band, StarsLevel.Basic)).not.toBeNull();
		const solver = new StarsSolver(band);
		solver.level = StarsLevel.Count;
		expect(solver.propagate(solver.start())).toBe(false);
		expect(solver.broken).toBe(-2);
		expect(brute(band)).toEqual([]);
		// Both ways to fill a cell break a rule.
		const trial = layout(5, 21);
		expect(deduce(trial, StarsLevel.Count)).not.toBeNull();
		expect(deduce(trial, StarsLevel.Trial)).toBeNull();
		expect(brute(trial)).toEqual([]);
	});

	it('goes through the ways to place a unit’s missing stars', () => {
		const solver = new StarsSolver(QUAD);
		// Row 1 has cells 1 and 2 left: both touch cells 5 and 6 below.
		expect(solver.placements(known('x..x' + '....' + '....' + '....'), 0)).toEqual({
			count: 2,
			never: [],
			always: [],
			touched: [5, 6],
			confined: []
		});
		// A region within row 1 gives it its star: the rest of row 1 holds none.
		const inRow = board(1, 'aabb', 'ccbb', 'ccdd', 'dddd');
		const other = new StarsSolver(inRow);
		expect(other.placements(other.start(), 8)).toEqual({
			count: 2,
			never: [],
			always: [],
			touched: [4, 5],
			confined: [{ unit: 0, cells: [2, 3] }]
		});
		// Nothing missing, a cell for each star, or too many ways: nothing to go through.
		expect(solver.placements(known('.*..' + '.'.repeat(12)), 0)).toBeNull();
		expect(solver.placements(known('xx.x' + '.'.repeat(12)), 0)).toBeNull();
		const big = generateStars(14, 3, 'normal', 1).puzzle;
		const bigSolver = new StarsSolver(big);
		expect(bigSolver.placements(bigSolver.start(), 0)).toBeNull();
	});

	it('places two stars apart, and none where it leaves no room', () => {
		const p = board(2, ...'abcdefghij'.split('').map((ch) => ch.repeat(10)));
		const solver = new StarsSolver(p);
		// Row 1 has cells 0 to 2 left: the stars go on 0 and 2.
		const k = known('...' + 'x'.repeat(7) + '.'.repeat(90));
		expect(solver.placements(k, 0)).toMatchObject({ count: 1, never: [1], always: [0, 2] });
		// Row 2 has cells 10 to 12 left, and 10 and 12 lie in a region with one star to go (cell
		// 20 joined it): no way to place its stars.
		const q = { ...p, regions: p.regions.map((r, i) => (i === 20 ? 1 : r)) };
		const cramped = known('.'.repeat(13) + 'x'.repeat(7) + '*' + '.'.repeat(79));
		expect(new StarsSolver(q).placements(cramped, 1)).toEqual({
			count: 0,
			never: [],
			always: [],
			touched: [],
			confined: []
		});
	});

	it('compares bands of rows and columns with the regions in them', () => {
		// Regions a and b lie within rows 1 and 2: cell 4 of region c there holds no star.
		const p = board(1, 'aabb', 'cabb', 'ccdd', 'cddd');
		const solver = new StarsSolver(p);
		const seen: [number[], object][] = [];
		solver.bands(solver.start(), (cells, band) => {
			seen.push([cells, { ...band }]);
			return false;
		});
		expect(seen).toEqual([[[4], { rows: true, from: 0, to: 1, within: true }]]);
		expect(
			solver.bandRegions(solver.start(), { rows: true, from: 0, to: 1, within: true })
		).toEqual([0, 1]);
		// Only region a reaches into row 1: its other cell holds no star.
		const q = board(1, 'aaaa', 'abbb', 'ccdd', 'ccdd');
		const reach = new StarsSolver(q);
		const found: [number[], object][] = [];
		reach.bands(reach.start(), (cells, band) => {
			found.push([cells, { ...band }]);
			return true;
		});
		expect(found[0]).toEqual([[4], { rows: true, from: 0, to: 0, within: false }]);
		expect(reach.bandRegions(reach.start(), { rows: true, from: 0, to: 0, within: false })).toEqual(
			[0]
		);
		// Two regions within one row: no star for one of them.
		const cramped = new StarsSolver(CRAMPED);
		expect(cramped.bands(cramped.start(), () => true)).toBe(false);
		expect(cramped.broken).toBe(-2);
	});

	it('names the unit that breaks', () => {
		const solver = new StarsSolver(QUAD);
		expect(solver.propagate(known('**..' + '.'.repeat(12)))).toBe(false);
		expect(solver.broken).toBe(-1);
		expect(solver.propagate(known('xxxx' + '.'.repeat(12)))).toBe(false);
		expect(solver.broken).toBe(0);
		// A star tried next to a star.
		const k = known('*xxx' + 'x...' + '....' + '....');
		expect(solver.tryCell(k, 5, STAR, new Uint8Array(16))).toBe(false);
		// Regions a and b in row 1 leave it two stars: counted, the band breaks.
		const cramped = new StarsSolver(CRAMPED);
		cramped.level = StarsLevel.Count;
		expect(cramped.propagate(cramped.start())).toBe(false);
		expect(deduce(CRAMPED, StarsLevel.Basic)).toBeNull();
		expect(rateStars(CRAMPED)).toBeNull();
	});

	it('solves up to a limit and a budget, a star first', () => {
		expect(solveStars(QUAD, 5).solutions.map(shown)).toEqual([
			'x*xx' + 'xxx*' + '*xxx' + 'xx*x',
			'xx*x' + '*xxx' + 'xxx*' + 'x*xx'
		]);
		expect(solveStars(QUAD, 1).solutions).toHaveLength(1);
		expect(solveStars(QUAD, 2, 1)).toMatchObject({ solutions: [], finished: false });
		expect(solveStars(CRAMPED).solutions).toEqual([]);
		// The two solutions share only crosses: the techniques find those and no more.
		expect(rateStars(QUAD)).toBeNull();
		expect(shown(deduce(QUAD, StarsLevel.Trial)!)).toBe('x..x' + '.xx.' + '.xx.' + 'x..x');
	});

	it('branches in the unit with the fewest open cells per missing star', () => {
		const solver = new StarsSolver(QUAD);
		expect(solver.branchCell(known('x..x' + '.'.repeat(12)))).toBe(1);
		expect(solver.branchCell(known('x*xx' + 'xxx*' + '*xxx' + 'xx*x'))).toBe(-1);
		// Every unit full, but a cell open: that cell.
		expect(solver.branchCell(known('.*..' + '...*' + '*...' + '..*.'))).toBe(0);
		expect(StarsSolver.done(known('x*'))).toBe(true);
		expect(StarsSolver.open(known('x..*'))).toBe(2);
	});

	it('tries cells where nothing else decides one, and names each the trial decides', () => {
		const levels = new Set<number>();
		for (const seed of [1, 2, 3, 4]) {
			const { puzzle, solution } = generateStars(10, 2, 'hard', seed);
			levels.add(rateStars(puzzle)!);
			const solver = new StarsSolver(puzzle);
			const k = solver.start();
			const steps: number[] = [];
			expect(
				solver.trial(k, (step) => {
					expect(step.value).toBe(solution[step.cell] ? STAR : CROSS);
					steps.push(step.cell);
				})
			).toBe(true);
			expect(shown(k)).toBe(solution.map((v) => (v ? '*' : 'x')).join(''));
			if (rateStars(puzzle) === StarsLevel.Trial) expect(steps.length).toBeGreaterThan(0);
			else expect(steps).toEqual([]);
		}
		expect([...levels].sort()).toEqual([StarsLevel.Count, StarsLevel.Trial]);
		// A position that breaks at once.
		const solver = new StarsSolver(QUAD);
		expect(solver.trial(known('**..' + '.'.repeat(12)))).toBe(false);
	}, 30_000);
});

// Generating and solving many puzzles takes a few seconds with coverage on.
describe('stars generator', () => {
	it('makes the same puzzle for a seed, with one solution, at its level', () => {
		for (const [n, difficulty, seeds] of [
			[5, 'normal', [1, 2, 3]],
			[5, 'hard', [1, 2]],
			[6, 'normal', [1, 2]],
			[6, 'hard', [1, 2, 3]],
			[8, 'normal', [1, 2]],
			[8, 'hard', [1, 2, 3]],
			[10, 'normal', [1, 2]],
			[10, 'hard', [1, 2]],
			[14, 'normal', [1]]
		] as const) {
			for (const seed of seeds) {
				const k = STARS_PER_SIZE[n];
				const { puzzle, solution } = generateStars(n, k, difficulty, seed);
				const name = `${n} ${difficulty} #${seed}`;
				expect(generateStars(n, k, difficulty, seed).puzzle).toEqual(puzzle);
				expect(fair(puzzle, solution), name).toBe(true);
				const text = solution.map((v) => (v ? '*' : 'x')).join('');
				if (n <= 8) expect(brute(puzzle, 2), name).toEqual([text]);
				expect(solveStars(puzzle).solutions.map(shown), name).toEqual([text]);
				expect(fitsStarsDifficulty(puzzle, difficulty), name).toBe(true);
				expect(fitsStarsDifficulty(puzzle, difficulty === 'hard' ? 'normal' : 'hard')).toBe(false);
				const level = rateStars(puzzle)!;
				if (difficulty === 'normal') expect(level).toBe(StarsLevel.Basic);
				else expect(level).toBeGreaterThan(StarsLevel.Basic);
			}
		}
	}, 30_000);

	it('leaves a fair share of a hard puzzle to counting and trying', () => {
		for (const [n, seed] of [
			[6, 1],
			[8, 1],
			[10, 1],
			[10, 3]
		]) {
			const { puzzle } = generateStars(n, STARS_PER_SIZE[n], 'hard', seed);
			const share = StarsSolver.open(deduce(puzzle, StarsLevel.Basic)!) / (n * n);
			expect(share).toBeGreaterThanOrEqual(0.1);
			expect(share).toBeLessThanOrEqual(0.6);
		}
	}, 30_000);

	it('places random stars apart, so many in every row and column', () => {
		expect(randomStars(3, 1, new Rng(1))).toBeNull();
		// Searches that may try only a few rows give up.
		expect(randomStars(10, 2, new Rng(1), 5)).toBeNull();
		for (const [n, k] of [
			[4, 1],
			[10, 2],
			[14, 3]
		]) {
			const s = randomStars(n, k, new Rng(n))!;
			const p = board(k, ...Array.from({ length: n }, () => 'a'.repeat(n)));
			const a = analyze(
				p,
				Array.from(s, (v) => (v ? STAR : CROSS))
			);
			expect(a.placed.slice(0, 2 * n)).toEqual(new Array(2 * n).fill(k));
			expect(a.touches.some(Boolean)).toBe(false);
		}
	});

	it('grows regions around the stars, so many in each', () => {
		for (const [n, k, seed] of [
			[6, 1, 1],
			[10, 2, 1],
			[14, 3, 1]
		]) {
			const rng = new Rng(seed);
			const s = randomStars(n, k, rng)!;
			const regions = randomRegions(n, k, s, rng)!;
			expect(fair({ width: n, height: n, stars: k, regions }, s)).toBe(true);
		}
		// Here the last patches left are not neighbours: they cannot make a region.
		const rng = new Rng(3);
		const s = randomStars(10, 2, rng)!;
		expect(randomRegions(10, 2, s, rng)).toBeNull();
	});

	it('moves a cell without a star to a neighbouring region that stays joined', () => {
		const p = board(1, 'aabb', 'aabb', 'ccdd', 'ccdd');
		const s = Uint8Array.from(marks('.*..' + '...*' + '*...' + '..*.'), (m) =>
			m === STAR ? 1 : 0
		);
		for (let seed = 1; seed <= 20; seed++) {
			const regions = p.regions.slice();
			const moved = moveCell(regions, 4, s, null, new Rng(seed))!;
			expect(s[moved.cell]).toBe(0);
			expect(regions[moved.cell]).not.toBe(moved.from);
			expect(fair({ ...p, regions }, s)).toBe(true);
		}
		// Only near cells still open; none here.
		expect(moveCell(p.regions.slice(), 4, s, known('x'.repeat(16)), new Rng(1))).toBeNull();
		// Regions of one cell cannot give it away.
		const lone = board(1, 'ab', 'cd');
		expect(moveCell(lone.regions.slice(), 2, new Uint8Array(4), null, new Rng(1))).toBeNull();
	});

	it('rules out a second solution by moving one of its stars', () => {
		const p = { ...QUAD, regions: QUAD.regions.slice() };
		const [first, second] = solveStars(QUAD, 2).solutions;
		const s = Uint8Array.from(first, (v) => (v === STAR ? 1 : 0));
		expect(cutSolution(p, s, first, new Rng(1))).toBe(false);
		expect(cutSolution(p, s, second, new Rng(1))).toBe(true);
		expect(fair(p, s)).toBe(true);
		expect(solveStars(p, 3).solutions.map(shown)).not.toContain(shown(second));
	});

	it('moves cells until the techniques decide every cell, or gives up', () => {
		const p = { ...QUAD, regions: QUAD.regions.slice() };
		const s = Uint8Array.from(solveStars(QUAD, 1).solutions[0], (v) => (v === STAR ? 1 : 0));
		expect(makeDecided(p, s, StarsLevel.Basic, new Rng(1))).toBe(StarsLevel.Basic);
		expect(rate(p, StarsLevel.Basic).open).toBe(0);
		expect(fair(p, s)).toBe(true);
		// A 2×2 board has no stars that keep apart: nothing decides it.
		const tiny = board(1, 'aa', 'bb');
		expect(rate(tiny, StarsLevel.Count)).toMatchObject({ known: null, open: 4 });
		expect(
			makeDecided(tiny, Uint8Array.from([1, 0, 0, 1]), StarsLevel.Count, new Rng(1))
		).toBeNull();
	});

	it('hardens a layout up to the share Basic may leave open', () => {
		const { puzzle, solution } = generateStars(8, 1, 'hard', 2);
		const s = Uint8Array.from(solution);
		const before = rate(puzzle, StarsLevel.Basic).open;
		const share = harden(puzzle, s, StarsLevel.Count, new Rng(5));
		expect(share * 64).toBeGreaterThanOrEqual(Math.min(before, 0.6 * 64));
		expect(share).toBeLessThanOrEqual(0.6);
		expect(rate(puzzle, StarsLevel.Basic).open).toBe(share * 64);
		expect(rate(puzzle, StarsLevel.Count).open).toBe(0);
		expect(fair(puzzle, s)).toBe(true);
	});

	it('gives up on a board too small for stars', () => {
		expect(() => generateStars(3, 1, 'normal', 1)).toThrow(
			'generation failed for 3x3 1 stars normal #1'
		);
	});
});

describe('stars logic', () => {
	const v = STARS_VARIANTS.find((x) => x.key === '5n')!;
	const { puzzle, solution } = generateStars(5, 1, 'normal', 7);
	const solved = solution.map((x) => (x ? STAR : CROSS));

	it('lists every type as playable, with its stars, specials last', () => {
		expect(STARS_VARIANTS.every(isPlayable)).toBe(true);
		expect(STARS_VARIANTS.map((x) => x.note)).toEqual([
			...['★', '★', '★', '★', '★', '★', '★★', '★★', '★★★', '★★★'],
			...['★★', '★★', '★★★']
		]);
		expect(STARS_VARIANTS.filter((x) => x.special).map((x) => x.key)).toEqual([
			'daily',
			'weekly',
			'monthly'
		]);
		expect(starsLogic.generate(v, 7)).toEqual(puzzle);
	});

	it('counts solutions and rates difficulty', () => {
		expect(starsLogic.countSolutions(puzzle, 2)).toEqual({ count: 1, finished: true });
		expect(starsLogic.countSolutions(QUAD, 2)).toEqual({ count: 2, finished: true });
		expect(starsLogic.fitsDifficulty(puzzle, v)).toBe(true);
		expect(starsLogic.fitsDifficulty(CRAMPED, v)).toBe(false);
		expect(fitsStarsDifficulty(QUAD, 'hard')).toBe(false);
	});

	it('checks puzzles from elsewhere', () => {
		expect(starsLogic.isValidPuzzle(puzzle, v)).toBe(true);
		const bad = (q: unknown) => expect(starsLogic.isValidPuzzle(q, v)).toBe(false);
		bad(null);
		bad('puzzle');
		bad({ ...puzzle, width: 4 });
		bad({ ...puzzle, height: 6 });
		bad({ ...puzzle, stars: 2 });
		bad({ ...puzzle, regions: puzzle.regions.slice(1) });
		bad({ ...puzzle, regions: 'x'.repeat(25) });
		bad({ ...puzzle, regions: puzzle.regions.map((r, i) => (i ? r : 5)) });
		bad({ ...puzzle, regions: puzzle.regions.map((r, i) => (i ? r : 0.5)) });
		// A region in two parts, and one region missing.
		bad({
			...puzzle,
			regions: [4, ...[0, 1, 2, 3, 4].flatMap((r) => new Array(5).fill(r)).slice(1)]
		});
		bad({ ...puzzle, regions: [0, 1, 0, ...new Array(22).fill(2)] });
		bad({ ...puzzle, regions: [...new Array(20).fill(0), 1, 1, 2, 2, 3] });
	});

	it('answers, checks answers and keeps states', () => {
		const s = { cells: solved, auto: new Array(25).fill(0) };
		expect(starsLogic.isSolved(puzzle, s)).toBe(true);
		const answer = starsLogic.answer(puzzle, s);
		expect(answer).toBe(solution.join(''));
		expect(starsLogic.verifyAnswer(puzzle, answer)).toBe(true);
		expect(starsLogic.verifyAnswer(puzzle, answer.slice(1))).toBe(false);
		expect(starsLogic.verifyAnswer(puzzle, answer.replace(/.$/, '2'))).toBe(false);
		expect(starsLogic.verifyAnswer(puzzle, '0'.repeat(25))).toBe(false);
		const marked = {
			cells: solved.map((m, c) => (m === STAR ? m : c % 3 ? CROSS : EMPTY)),
			auto: solved.map((m, c) => (m === CROSS && c % 3 === 1 ? 1 : 0))
		};
		expect(starsLogic.decodeState(puzzle, starsLogic.encodeState(marked))).toEqual(marked);
		expect(
			starsLogic.decodeState(
				puzzle,
				starsLogic.encodeState({ cells: new Array(25).fill(4), auto: new Array(25).fill(0) })
			)
		).toBeNull();
		expect(starsLogic.decodeState(puzzle, '%%%')).toBeNull();
		expect(starsLogic.emptyState(puzzle)).toEqual(state('.'.repeat(25)));
		expect(starsLogic.isValidState(puzzle, marked)).toBe(true);
		expect(starsLogic.isValidState(puzzle, null)).toBe(false);
		expect(starsLogic.isValidState(puzzle, { cells: 'x', auto: [] })).toBe(false);
		expect(starsLogic.isValidState(puzzle, { ...marked, auto: [1] })).toBe(false);
		expect(starsLogic.isValidState(puzzle, { ...marked, cells: new Array(25).fill(3) })).toBe(
			false
		);
		// An auto cross where there is no cross.
		expect(starsLogic.isValidState(puzzle, { cells: solved, auto: new Array(25).fill(1) })).toBe(
			false
		);
	});

	it('crosses out after a move as the settings say', () => {
		const s = state('*'.padEnd(25, '.'));
		const settings = { autoCrossAround: true, autoCrossFull: false } as never;
		expect(shown(starsLogic.afterMove!(puzzle, s, settings).cells).slice(0, 7)).toBe('*x...xx');
		const none = { autoCrossAround: false, autoCrossFull: false } as never;
		expect(starsLogic.afterMove!(puzzle, s, none)).toBe(s);
	});
});

describe('stars board', () => {
	it('sets a star with a click, and crosses out on a drag', () => {
		const cells = marks('..*x');
		const star = startStroke(cells, 'black', 0, false);
		expect(star).toEqual({ cells: [0], from: EMPTY, to: STAR });
		expect(extendStroke(star, 0)).toBe(star);
		expect(extendStroke(star, 1)).toEqual({ cells: [0, 1], from: EMPTY, to: CROSS });
		const cross = extendStroke(extendStroke(startStroke(cells, 'black', 0, true), 1), 2);
		expect(cross).toEqual({ cells: [0, 1, 2], from: EMPTY, to: CROSS });
		expect(extendStroke(cross, 1)).toBe(cross);
		// From a star, a drag takes away the stars on the way.
		expect(extendStroke(startStroke(cells, 'black', 2, false), 3)).toEqual({
			cells: [2, 3],
			from: STAR,
			to: EMPTY
		});
		// Only the cells that look like the first one change, and they are the player's.
		const s = { cells, auto: [0, 1, 0, 1] };
		const { state: after, changed } = applyStroke(s, extendStroke(cross, 3));
		expect(changed).toEqual([0, 1]);
		expect(after).toEqual({ cells: marks('xx*x'), auto: [0, 0, 0, 1] });
		expect(applyStroke(s, { cells: [3], from: CROSS, to: CROSS })).toEqual({
			state: s,
			changed: []
		});
		expect(applyStroke(s, { cells: [3], from: EMPTY, to: STAR })).toEqual({
			state: s,
			changed: []
		});
		expect(startStroke(cells, 'cross', 2, false).to).toBe(CROSS);
		expect(startStroke(cells, 'rotate', 3, false).to).toBe(EMPTY);
	});

	it('names the changed cells and the game in the language', () => {
		const from = state('....');
		expect(stars.changes(QUAD, from, state('*.x.'))).toEqual(['0', '2']);
		expect(stars.defaultTool(true)).toBe('rotate');
		expect(stars.defaultTool(false)).toBe('black');
		expect(stars.name).toBe('Stars');
		i18n.locale = 'de';
		expect(stars.name).toBe('Sterne');
		i18n.locale = 'en';
	});
});
