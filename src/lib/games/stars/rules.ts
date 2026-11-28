import type { BasePuzzle } from '../../core/types';

/**
 * Stars: the grid is split into as many regions as it has rows. Every row, every column and
 * every region holds the same number of stars (`stars`: one on the small boards, more on the
 * big ones), and no two stars touch, not even at a corner.
 */
export interface StarsPuzzle extends BasePuzzle {
	/** Stars in every row, column and region. */
	stars: number;
	/** The region of every cell, row by row, numbered from 0 to `width - 1`. */
	regions: number[];
}

export interface StarsState {
	/** `EMPTY`, `STAR` or `CROSS` per cell, row by row. */
	cells: number[];
	/** 1 where a cross was set by the auto-cross helpers, not by the player. */
	auto: number[];
}

/** A cell the player has not marked. */
export const EMPTY = 0;
/** A star. */
export const STAR = 1;
/** A cell the player crossed out: it holds no star. */
export const CROSS = 2;

/**
 * The units of a puzzle, each a row, a column or a region that holds `stars` stars: rows first
 * (unit `r` is row `r`), then columns (unit `n + c`), then regions (unit `2n + region`), for a
 * board of `n` rows. Hints, the solver and the board name units by these numbers.
 */
export const unitCount = (p: BasePuzzle) => 3 * p.height;

/** The kind of a unit: a row, a column or a region. */
export function unitKind(p: BasePuzzle, unit: number): 'row' | 'column' | 'region' {
	return unit < p.height ? 'row' : unit < 2 * p.height ? 'column' : 'region';
}

/** The cells of every unit, in reading order. */
export function unitCells(p: StarsPuzzle): number[][] {
	const n = p.height;
	const w = p.width;
	const out: number[][] = Array.from({ length: 3 * n }, () => []);
	for (let i = 0; i < w * n; i++) {
		out[Math.floor(i / w)].push(i);
		out[n + (i % w)].push(i);
		out[2 * n + p.regions[i]].push(i);
	}
	return out;
}

/** The units of a cell: its row, its column and its region. */
export function unitsOf(p: StarsPuzzle, cell: number): [number, number, number] {
	const n = p.height;
	return [Math.floor(cell / p.width), n + (cell % p.width), 2 * n + p.regions[cell]];
}

/** The cells around `cell` that a star there touches: up to eight, the corners too. */
export function around(cell: number, w: number, h: number): number[] {
	const r = Math.floor(cell / w);
	const c = cell % w;
	const out: number[] = [];
	for (let dr = -1; dr <= 1; dr++) {
		for (let dc = -1; dc <= 1; dc++) {
			if (!dr && !dc) continue;
			const rr = r + dr;
			const cc = c + dc;
			if (rr >= 0 && rr < h && cc >= 0 && cc < w) out.push(rr * w + cc);
		}
	}
	return out;
}

/** Whether two cells touch, along a side or at a corner. */
export function touching(a: number, b: number, w: number): boolean {
	return (
		a !== b &&
		Math.abs(Math.floor(a / w) - Math.floor(b / w)) <= 1 &&
		Math.abs((a % w) - (b % w)) <= 1
	);
}

/** Whether the stars of `isStar` keep every rule: so many per unit, none touching another. */
export function isSolvedBy(p: StarsPuzzle, isStar: (cell: number) => boolean): boolean {
	const w = p.width;
	for (const cells of unitCells(p)) {
		if (cells.filter(isStar).length !== p.stars) return false;
	}
	for (let i = 0; i < w * p.height; i++) {
		if (isStar(i) && around(i, w, p.height).some(isStar)) return false;
	}
	return true;
}

export const isSolvedState = (p: StarsPuzzle, s: StarsState) =>
	isSolvedBy(p, (i) => s.cells[i] === STAR);

/** What the board shows of a position: units that are done or surely wrong, stars that touch. */
export interface StarsAnalysis {
	/** Per unit: the stars in it. */
	placed: number[];
	/** Per unit: it has all its stars. */
	full: boolean[];
	/**
	 * Per unit: it breaks the rules whatever comes: more stars than it takes, or too few cells
	 * left that are neither crossed out nor next to a star for the stars it still needs.
	 */
	wrong: boolean[];
	/** Per cell: a star that touches another star. */
	touches: boolean[];
}

/** Units done and wrong, and stars that touch, for the board. */
export function analyze(p: StarsPuzzle, cells: readonly number[]): StarsAnalysis {
	const w = p.width;
	const h = p.height;
	const touches = cells.map((m, i) => m === STAR && around(i, w, h).some((j) => cells[j] === STAR));
	// A cell can still take a star when it is not crossed out and touches no star.
	const free = cells.map((m, i) => m === EMPTY && !around(i, w, h).some((j) => cells[j] === STAR));
	const placed: number[] = [];
	const full: boolean[] = [];
	const wrong: boolean[] = [];
	for (const unit of unitCells(p)) {
		const stars = unit.filter((i) => cells[i] === STAR).length;
		placed.push(stars);
		full.push(stars === p.stars);
		wrong.push(
			stars > p.stars ||
				!fit(
					unit.filter((i) => free[i]),
					p.stars - stars,
					w
				)
		);
	}
	return { placed, full, wrong, touches };
}

/** Whether `need` stars fit into `cells` (in reading order) without touching each other. */
export function fit(cells: readonly number[], need: number, w: number): boolean {
	if (need <= 0) return true;
	for (let k = 0; k + need <= cells.length; k++) {
		const rest = cells.filter((c, j) => j > k && !touching(c, cells[k], w));
		if (fit(rest, need - 1, w)) return true;
	}
	return false;
}

/**
 * The auto-cross helpers: crosses on the empty cells around a star (`around`), and on the empty
 * cells of a row, column or region with all its stars (`full`). Auto crosses that are no longer
 * needed go away; the player's own crosses stay.
 */
export function applyAutoCrosses(
	p: StarsPuzzle,
	state: StarsState,
	aroundStars: boolean,
	fullUnits: boolean
): StarsState {
	const w = p.width;
	const h = p.height;
	const needed = new Uint8Array(state.cells.length);
	if (aroundStars) {
		state.cells.forEach((m, i) => {
			if (m === STAR) for (const j of around(i, w, h)) needed[j] = 1;
		});
	}
	if (fullUnits) {
		for (const unit of unitCells(p)) {
			if (unit.filter((i) => state.cells[i] === STAR).length >= p.stars) {
				for (const i of unit) needed[i] = 1;
			}
		}
	}
	let cells: number[] | null = null;
	let auto: number[] | null = null;
	for (let i = 0; i < state.cells.length; i++) {
		const m = state.cells[i];
		const set = m === EMPTY && needed[i];
		const clear = m === CROSS && state.auto[i] && !needed[i];
		if (!set && !clear) continue;
		cells ??= state.cells.slice();
		auto ??= state.auto.slice();
		cells[i] = set ? CROSS : EMPTY;
		auto[i] = set ? 1 : 0;
	}
	return cells && auto ? { cells, auto } : state;
}

/** The key of a cell as the board names changes, hints and highlights: its index. */
export const cellKey = (cell: number) => String(cell);
