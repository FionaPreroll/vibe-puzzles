import * as rules from './rules';
import { around, unitCells, type StarsPuzzle } from './rules';

/**
 * The deduction for Stars. What is known of each cell uses the board's marks: `OPEN` (not
 * decided yet), `STAR`, or `CROSS` for a cell without a star. So the player's position is what
 * they know, as it is.
 *
 * Its techniques, weakest first (`StarsLevel`):
 *
 * - `Basic`: one unit (row, column or region) at a time. The cells around a star hold none; a
 *   unit with all its stars holds no more; a unit with as many open cells as it needs stars has
 *   a star in each. And every way to place the unit's missing stars in its open cells, without
 *   two touching and without more in another unit than it takes, all at once (`placements`): a
 *   cell that none of them uses holds no star, one that all use holds one, a cell next to a star
 *   of every one of them holds none, and a unit that every way gets all its missing stars from
 *   holds no more elsewhere (a region that lies in one row leaves the rest of the row empty).
 * - `Count`: bands of rows or columns against the regions. As many regions as rows lie within
 *   a band of rows: their stars fill the band, so its other cells hold none. As many regions as
 *   rows reach into the band: the band takes all their stars, so they hold none outside it.
 * - `Trial`: a cell is tried as a star and as empty, and the techniques up to `Count` follow
 *   from it; where they run into a contradiction, the cell is the other way.
 */
export const StarsLevel = { Basic: 1, Count: 2, Trial: 3 } as const;
export type StarsLevel = (typeof StarsLevel)[keyof typeof StarsLevel];

/**
 * A cell not decided yet: the board's mark for a cell the player has not marked. The marks are
 * copied into constants of this module, which the hot loops read faster than imported ones.
 */
export const OPEN: number = rules.EMPTY;
const STAR: number = rules.STAR;
const CROSS: number = rules.CROSS;

/** What is known of every cell, row by row: `OPEN`, `STAR` or `CROSS`. */
export type Known = Uint8Array;

/**
 * A unit is placed (see `placements`) only while its missing stars have at most so many ways to
 * lie in its open cells, counted without the rules: early on a big region has thousands, and
 * nothing follows from them yet.
 */
const PLACEMENT_LIMIT = 200;

/** Ways to choose `k` of `n`, or `Infinity` past `cap`. */
function choose(n: number, k: number, cap: number): number {
	let out = 1;
	for (let i = 0; i < k; i++) {
		out = (out * (n - i)) / (i + 1);
		if (out > cap) return Infinity;
	}
	return out;
}

/** What `placements` finds out about a unit. */
export interface Placements {
	/** Ways to place the unit's missing stars; 0 when there is none (a contradiction). */
	count: number;
	/** Open cells of the unit that no way uses. */
	never: number[];
	/** Open cells of the unit that every way uses. */
	always: number[];
	/** Open cells (in the unit or not) next to a star of every way. */
	touched: number[];
	/**
	 * Other units that every way gives all their missing stars: their open cells outside the
	 * unit hold none. With those cells.
	 */
	confined: { unit: number; cells: number[] }[];
}

/**
 * A band of `Count`: rows (or columns with `rows` false) `from` to `to`, as many as the regions
 * `within` it (or, without `within`, as the regions that reach into it).
 */
export interface Band {
	rows: boolean;
	from: number;
	to: number;
	within: boolean;
}

export interface SolveResult {
	/** Each solution found, at most `limit`: `STAR` or `CROSS` per cell. */
	solutions: Known[];
	/** False if the node budget ran out before the search was complete. */
	finished: boolean;
	nodes: number;
}

/** A cell a trial decided: tried the other way, the techniques broke `unit` (-1: two stars touched). */
export interface TrialStep {
	cell: number;
	value: number;
	unit: number;
	/** Units looked at after the trial until one broke. */
	steps: number;
}

export class StarsSolver {
	/** Rows, columns and regions on the board. */
	readonly n: number;
	readonly width: number;
	/** Stars in every unit. */
	readonly k: number;
	readonly cells: number;
	/** The cells of every unit (`unitCells`). */
	readonly units: Int32Array[];
	/** The units of each cell at `3 * cell`: its row, column and region. */
	readonly unitOf: Int32Array;
	/** The cells around each cell. */
	readonly around: Int32Array[];
	readonly #row: Int32Array;
	readonly #col: Int32Array;
	/** Stars and open cells per unit, for the position `propagate` works on. */
	readonly #stars: Int32Array;
	readonly #open: Int32Array;
	readonly #queue: Int32Array;
	readonly #queued: Uint8Array;
	readonly #placeQueue: Int32Array;
	readonly #placeQueued: Uint8Array;
	#head = 0;
	#size = 0;
	#placeHead = 0;
	#placeSize = 0;
	/** The highest technique `propagate` uses: `Basic` or `Count`. */
	level: StarsLevel = StarsLevel.Count;
	/** The unit that broke in the last `propagate` that failed (-1: two stars touched, -2: a band). */
	broken = -1;
	/** Units looked at in the last `propagate`. */
	steps = 0;
	/**
	 * The cells `Basic` left open in the last `propagate` from every unit (without `from`),
	 * before `Count` went on: what `Basic` alone decides, as its rules give the same in any order.
	 */
	basicOpen = -1;
	/** Scratch for `placements`. */
	readonly #used: Int32Array;
	#compat = new Uint8Array(0);
	/** Scratch for `bands`. */
	readonly #lo: Int32Array;
	readonly #hi: Int32Array;
	readonly #regionOpen: Int32Array;
	readonly #regionPre: Int32Array;
	readonly #linePre: Int32Array;

	constructor(readonly puzzle: StarsPuzzle) {
		const w = (this.width = puzzle.width);
		const n = (this.n = puzzle.height);
		this.k = puzzle.stars;
		this.cells = w * n;
		this.units = unitCells(puzzle).map((cells) => Int32Array.from(cells));
		this.unitOf = new Int32Array(3 * this.cells);
		this.#row = new Int32Array(this.cells);
		this.#col = new Int32Array(this.cells);
		for (let i = 0; i < this.cells; i++) {
			this.unitOf[3 * i] = Math.floor(i / w);
			this.unitOf[3 * i + 1] = n + (i % w);
			this.unitOf[3 * i + 2] = 2 * n + puzzle.regions[i];
			this.#row[i] = Math.floor(i / w);
			this.#col[i] = i % w;
		}
		this.around = Array.from({ length: this.cells }, (_, i) => Int32Array.from(around(i, w, n)));
		const units = 3 * n;
		this.#stars = new Int32Array(units);
		this.#open = new Int32Array(units);
		this.#queue = new Int32Array(units);
		this.#queued = new Uint8Array(units);
		this.#placeQueue = new Int32Array(units);
		this.#placeQueued = new Uint8Array(units);
		this.#used = new Int32Array(units);
		this.#lo = new Int32Array(n);
		this.#hi = new Int32Array(n);
		this.#regionOpen = new Int32Array(n);
		this.#regionPre = new Int32Array(n * (n + 1));
		this.#linePre = new Int32Array(n + 1);
	}

	/** Nothing known yet. */
	start(): Known {
		return new Uint8Array(this.cells);
	}

	/** Whether two cells touch, along a side or at a corner (a cell does not touch itself). */
	touching(a: number, b: number): boolean {
		const dr = this.#row[a] - this.#row[b];
		const dc = this.#col[a] - this.#col[b];
		return a !== b && dr <= 1 && dr >= -1 && dc <= 1 && dc >= -1;
	}

	#push(u: number) {
		if (this.#queued[u]) return;
		this.#queued[u] = 1;
		this.#queue[(this.#head + this.#size) % this.#queue.length] = u;
		this.#size++;
	}

	#pushPlace(u: number) {
		if (this.#placeQueued[u]) return;
		this.#placeQueued[u] = 1;
		this.#placeQueue[(this.#placeHead + this.#placeSize) % this.#placeQueue.length] = u;
		this.#placeSize++;
	}

	/** Counts the stars and open cells of every unit of `known`. */
	#count(known: Known) {
		this.#stars.fill(0);
		this.#open.fill(0);
		for (let i = 0; i < this.cells; i++) {
			const v = known[i];
			if (v === CROSS) continue;
			const counts = v === STAR ? this.#stars : this.#open;
			for (let t = 0; t < 3; t++) counts[this.unitOf[3 * i + t]]++;
		}
	}

	/*
	 * While `propagate` runs, the cells around every star are crossed out. So the rules set a
	 * cross only on a cell without a star, and a star only on an open cell, which touches none.
	 */

	/** A cross on `cell`, unless it has one. */
	#cross(known: Known, cell: number) {
		if (known[cell] !== OPEN) return;
		known[cell] = CROSS;
		for (let t = 0; t < 3; t++) {
			const u = this.unitOf[3 * cell + t];
			this.#open[u]--;
			this.#push(u);
		}
	}

	/**
	 * A star on the open cell `cell`, and crosses around it. Each unit across an open cell of its
	 * row, column or region is queued again, since how many stars these take decides where the
	 * others' stars can lie.
	 */
	#star(known: Known, cell: number) {
		known[cell] = STAR;
		for (let t = 0; t < 3; t++) {
			const u = this.unitOf[3 * cell + t];
			this.#stars[u]++;
			this.#open[u]--;
			this.#push(u);
		}
		const near = this.around[cell];
		for (let j = 0; j < near.length; j++) this.#cross(known, near[j]);
		for (let t = 0; t < 3; t++) {
			const cells = this.units[this.unitOf[3 * cell + t]];
			for (let j = 0; j < cells.length; j++) {
				const c = cells[j];
				if (known[c] !== OPEN) continue;
				for (let s = 0; s < 3; s++) this.#pushPlace(this.unitOf[3 * c + s]);
			}
		}
	}

	/**
	 * The counting rules of a unit: no more stars than it takes, enough open cells for the rest,
	 * all open cells crossed once it is full, all starred when it needs every one. A unit they
	 * leave open is placed (`placements`) once no unit is left to count.
	 */
	#countUnit(known: Known, u: number): boolean {
		const rem = this.k - this.#stars[u];
		const open = this.#open[u];
		if (rem < 0 || open < rem) {
			this.broken = u;
			return false;
		}
		if (!open) return true;
		const cells = this.units[u];
		if (rem === 0) {
			for (let j = 0; j < cells.length; j++) this.#cross(known, cells[j]);
			return true;
		}
		if (open === rem) {
			// A star crosses out its neighbours here: the unit then has too few cells left.
			for (let j = 0; j < cells.length; j++)
				if (known[cells[j]] === OPEN) this.#star(known, cells[j]);
			return true;
		}
		this.#pushPlace(u);
		return true;
	}

	/**
	 * Every way to place the missing stars of unit `u` in its open cells: no two touching, no
	 * other unit given more than it takes. Null when there are too many to go through
	 * (`PLACEMENT_LIMIT`) or nothing is missing.
	 */
	placements(known: Known, u: number): Placements | null {
		this.#count(known);
		return this.#placements(known, u);
	}

	#placements(known: Known, u: number): Placements | null {
		const k = this.k;
		const stars = this.#stars;
		const rem = k - stars[u];
		const unit = this.units[u];
		const open: number[] = [];
		for (let j = 0; j < unit.length; j++) if (known[unit[j]] === OPEN) open.push(unit[j]);
		const m = open.length;
		if (rem <= 0 || m <= rem || choose(m, rem, PLACEMENT_LIMIT) > PLACEMENT_LIMIT) return null;
		const unitOf = this.unitOf;
		const used = this.#used;
		// Pairs of open cells that can both take a star: apart, and no unit across both that
		// takes only one more.
		if (this.#compat.length < m * m) this.#compat = new Uint8Array(m * m * 2);
		const compat = this.#compat;
		for (let a = 0; a < m; a++) {
			const ca = open[a];
			for (let b = a + 1; b < m; b++) {
				const cb = open[b];
				let ok = !this.touching(ca, cb);
				for (let t = 0; t < 3 && ok; t++) {
					const v = unitOf[3 * ca + t];
					if (v !== u && v === unitOf[3 * cb + t] && k - stars[v] < 2) ok = false;
				}
				compat[a * m + b] = ok ? 1 : 0;
			}
		}
		const chosen = new Int32Array(rem);
		const inAll = new Int32Array(m);
		let count = 0;
		/**
		 * Open cells next to a star of every way so far (the first `touchedCount`), and the units
		 * every way gives stars, with the fewest any way gives (the first `leastCount`).
		 */
		const touched: number[] = [];
		let touchedCount = 0;
		const leastUnits: number[] = [];
		const leastStars: number[] = [];
		let leastCount = 0;
		const record = () => {
			for (let j = 0; j < rem; j++) inAll[chosen[j]]++;
			if (!count++) {
				for (let j = 0; j < rem; j++) {
					const c = open[chosen[j]];
					for (const d of this.around[c])
						if (known[d] === OPEN && !touched.includes(d)) touched.push(d);
					for (let t = 0; t < 3; t++) {
						const v = unitOf[3 * c + t];
						if (v !== u && !leastUnits.includes(v)) {
							leastUnits.push(v);
							leastStars.push(used[v]);
						}
					}
				}
				touchedCount = touched.length;
				leastCount = leastUnits.length;
				return;
			}
			let keep = 0;
			for (let x = 0; x < touchedCount; x++) {
				const d = touched[x];
				for (let j = 0; j < rem; j++) {
					if (this.touching(d, open[chosen[j]])) {
						touched[keep++] = d;
						break;
					}
				}
			}
			touchedCount = keep;
			keep = 0;
			for (let x = 0; x < leastCount; x++) {
				const v = leastUnits[x];
				const least = Math.min(leastStars[x], used[v]);
				if (!least) continue;
				leastUnits[keep] = v;
				leastStars[keep++] = least;
			}
			leastCount = keep;
		};
		const place = (from: number, depth: number) => {
			if (depth === rem) {
				record();
				return;
			}
			for (let i = from; i <= m - rem + depth; i++) {
				let ok = true;
				for (let j = 0; j < depth && ok; j++) if (!compat[chosen[j] * m + i]) ok = false;
				if (!ok) continue;
				const c = open[i];
				if (depth >= 2) {
					for (let t = 0; t < 3 && ok; t++) {
						const v = unitOf[3 * c + t];
						if (v !== u && used[v] + 1 > k - stars[v]) ok = false;
					}
					if (!ok) continue;
				}
				for (let t = 0; t < 3; t++) used[unitOf[3 * c + t]]++;
				chosen[depth] = i;
				place(i + 1, depth + 1);
				for (let t = 0; t < 3; t++) used[unitOf[3 * c + t]]--;
			}
		};
		place(0, 0);
		const out: Placements = { count, never: [], always: [], touched: [], confined: [] };
		if (!count) return out;
		out.touched = touched.slice(0, touchedCount);
		for (let a = 0; a < m; a++) {
			if (!inAll[a]) out.never.push(open[a]);
			else if (inAll[a] === count) out.always.push(open[a]);
		}
		for (let x = 0; x < leastCount; x++) {
			const v = leastUnits[x];
			if (leastStars[x] !== k - stars[v]) continue;
			const cells: number[] = [];
			const vc = this.units[v];
			for (let j = 0; j < vc.length; j++) {
				const c = vc[j];
				if (known[c] === OPEN && !this.#inUnit(c, u)) cells.push(c);
			}
			if (cells.length) out.confined.push({ unit: v, cells });
		}
		return out;
	}

	#inUnit(cell: number, u: number): boolean {
		const o = 3 * cell;
		return this.unitOf[o] === u || this.unitOf[o + 1] === u || this.unitOf[o + 2] === u;
	}

	/** Applies what `placements` found for unit `u`; false on a contradiction. */
	#place(known: Known, u: number): boolean {
		if (this.k - this.#stars[u] <= 0) return true;
		const res = this.#placements(known, u);
		if (!res) return true;
		if (!res.count) {
			this.broken = u;
			return false;
		}
		for (const c of res.never) this.#cross(known, c);
		for (const c of res.touched) this.#cross(known, c);
		for (const { cells } of res.confined) for (const c of cells) this.#cross(known, c);
		// Every way has all of these: none is crossed out above, and no two touch.
		for (const c of res.always) this.#star(known, c);
		return true;
	}

	/**
	 * The bands of `Count`: in rows (`rows`) or columns, for every band of 1 to `n - 1`
	 * neighbouring lines, the regions within it and the regions that reach into it. Calls
	 * `onBand` with each set of open cells that follows (the band's other cells, or the regions'
	 * cells outside it) until it returns false. False on a band that cannot get its stars.
	 */
	bands(known: Known, onBand: (cells: number[], band: Band) => boolean): boolean {
		const n = this.n;
		const lo = this.#lo;
		const hi = this.#hi;
		const openOf = this.#regionOpen;
		const pre = this.#regionPre;
		const linePre = this.#linePre;
		for (const rows of [true, false]) {
			// Per region: the first and last line it has a cell in that is not crossed, and its
			// open cells before each line; the open cells before each line.
			lo.fill(n);
			hi.fill(-1);
			openOf.fill(0);
			pre.fill(0);
			linePre.fill(0);
			for (let i = 0; i < this.cells; i++) {
				if (known[i] === CROSS) continue;
				const r = this.puzzle.regions[i];
				const line = rows ? this.#row[i] : this.#col[i];
				if (line < lo[r]) lo[r] = line;
				if (line > hi[r]) hi[r] = line;
				if (known[i] !== OPEN) continue;
				openOf[r]++;
				pre[r * (n + 1) + line + 1]++;
				linePre[line + 1]++;
			}
			for (let r = 0; r < n; r++) {
				for (let line = 1; line <= n; line++)
					pre[r * (n + 1) + line] += pre[r * (n + 1) + line - 1];
			}
			for (let line = 1; line <= n; line++) linePre[line] += linePre[line - 1];
			for (let from = 0; from < n; from++) {
				for (let to = from; to < (from ? n : n - 1); to++) {
					const size = to - from + 1;
					let within = 0;
					let reaching = 0;
					let openWithin = 0;
					let openOutside = 0;
					for (let r = 0; r < n; r++) {
						if (lo[r] >= from && hi[r] <= to) {
							within++;
							openWithin += openOf[r];
						}
						if (lo[r] <= to && hi[r] >= from) {
							reaching++;
							openOutside += openOf[r] - pre[r * (n + 1) + to + 1] + pre[r * (n + 1) + from];
						}
					}
					if (within > size || reaching < size) {
						this.broken = -2;
						return false;
					}
					const band: Band = { rows, from, to, within: within === size };
					if (within === size && linePre[to + 1] - linePre[from] > openWithin) {
						if (!onBand(this.#bandCells(known, band, lo, hi), band)) return true;
					}
					if (reaching === size && openOutside > 0) {
						band.within = false;
						if (!onBand(this.#bandCells(known, band, lo, hi), band)) return true;
					}
				}
			}
		}
		return true;
	}

	/**
	 * The open cells a band rules out: with `within`, those in the band outside the regions
	 * within it, else those outside the band of the regions that reach into it.
	 */
	#bandCells(known: Known, band: Band, lo: Int32Array, hi: Int32Array): number[] {
		const { rows, from, to, within } = band;
		const cells: number[] = [];
		for (let i = 0; i < this.cells; i++) {
			if (known[i] !== OPEN) continue;
			const r = this.puzzle.regions[i];
			const line = rows ? this.#row[i] : this.#col[i];
			const inBand = line >= from && line <= to;
			if (
				within ? inBand && !(lo[r] >= from && hi[r] <= to) : !inBand && lo[r] <= to && hi[r] >= from
			)
				cells.push(i);
		}
		return cells;
	}

	/** The regions a band of `bands` names: those within it, or those that reach into it. */
	bandRegions(known: Known, band: Band): number[] {
		const n = this.n;
		const lo = new Int32Array(n).fill(n);
		const hi = new Int32Array(n).fill(-1);
		for (let i = 0; i < this.cells; i++) {
			if (known[i] === CROSS) continue;
			const r = this.puzzle.regions[i];
			const line = band.rows ? this.#row[i] : this.#col[i];
			lo[r] = Math.min(lo[r], line);
			hi[r] = Math.max(hi[r], line);
		}
		return [...lo.keys()].filter((r) =>
			band.within ? lo[r] >= band.from && hi[r] <= band.to : lo[r] <= band.to && hi[r] >= band.from
		);
	}

	/**
	 * The techniques up to `level` (`Basic` or `Count`) until nothing changes, starting from the
	 * cells of `from`, just decided on a position that `propagate` worked out (or from every
	 * unit). False on a contradiction (`broken` names the unit).
	 */
	propagate(known: Known, from?: readonly number[]): boolean {
		this.#count(known);
		this.#queued.fill(0);
		this.#placeQueued.fill(0);
		this.#head = this.#size = this.#placeHead = this.#placeSize = 0;
		this.broken = -1;
		this.steps = 0;
		if (from) {
			// The cells in `from`, decided on a position whose other stars have the cells around
			// them crossed out, are set again, so that what follows from them follows.
			for (const c of from) {
				const v = known[c];
				for (let t = 0; t < 3; t++) {
					const u = this.unitOf[3 * c + t];
					if (v === STAR) this.#stars[u]--;
					this.#open[u]++;
					this.#push(u);
				}
				known[c] = OPEN;
				if (v === CROSS) this.#cross(known, c);
				else if (this.around[c].some((d) => known[d] === STAR)) {
					this.broken = -1;
					return false;
				} else this.#star(known, c);
			}
		} else {
			for (let u = 0; u < 3 * this.n; u++) this.#push(u);
			for (let c = 0; c < this.cells; c++) {
				if (known[c] !== STAR) continue;
				const near = this.around[c];
				for (let j = 0; j < near.length; j++) {
					if (known[near[j]] === STAR) {
						this.broken = -1;
						return false;
					}
					this.#cross(known, near[j]);
				}
			}
		}
		const units = this.#queue.length;
		for (let first = !from; ; first = false) {
			while (this.#size || this.#placeSize) {
				if (this.#size) {
					const u = this.#queue[this.#head];
					this.#head = (this.#head + 1) % units;
					this.#size--;
					this.#queued[u] = 0;
					this.steps++;
					if (!this.#countUnit(known, u)) return false;
				} else {
					const u = this.#placeQueue[this.#placeHead];
					this.#placeHead = (this.#placeHead + 1) % units;
					this.#placeSize--;
					this.#placeQueued[u] = 0;
					this.steps++;
					if (!this.#place(known, u)) return false;
				}
			}
			if (first) this.basicOpen = StarsSolver.open(known);
			if (this.level < StarsLevel.Count) return true;
			let changed = false;
			// One band at a time: what it crosses out is news for the units first.
			const ok = this.bands(known, (cells) => {
				changed = true;
				for (const c of cells) this.#cross(known, c);
				return false;
			});
			if (!ok) return false;
			if (!changed) return true;
		}
	}

	/**
	 * Tries cell `cell` as `value` on a copy of `known` (into `scratch`) and lets the techniques
	 * up to `Count` follow: false when they run into a contradiction, so the cell is the other way.
	 */
	tryCell(known: Known, cell: number, value: number, scratch: Known): boolean {
		scratch.set(known);
		scratch[cell] = value;
		const level = this.level;
		this.level = StarsLevel.Count;
		const ok = this.propagate(scratch, [cell]);
		this.level = level;
		return ok;
	}

	/**
	 * `Count`, then `Trial` until nothing changes: every cell still open is tried as a star and
	 * as empty, in reading order, and the techniques follow each one that breaks. False on a
	 * contradiction. `onStep` hears each cell a trial decides.
	 *
	 * A trial that breaks nothing is not repeated for what follows from it, until something new
	 * is known: a cell that it decides could only break where the trial itself would have.
	 */
	trial(known: Known, onStep?: (step: TrialStep) => void): boolean {
		this.level = StarsLevel.Count;
		if (!this.propagate(known)) return false;
		const scratch = new Uint8Array(this.cells);
		// Per cell and value (`2 * cell + value - 1`): a trial that cannot break anything now.
		const safe = new Uint8Array(2 * this.cells);
		for (let changed = true; changed;) {
			changed = false;
			for (let c = 0; c < this.cells && !changed; c++) {
				if (known[c] !== OPEN) continue;
				for (const value of [STAR, CROSS]) {
					if (safe[2 * c + value - 1]) continue;
					if (this.tryCell(known, c, value, scratch)) {
						for (let d = 0; d < this.cells; d++) {
							if (scratch[d] !== known[d]) safe[2 * d + scratch[d] - 1] = 1;
						}
						continue;
					}
					const other = value === STAR ? CROSS : STAR;
					onStep?.({ cell: c, value: other, unit: this.broken, steps: this.steps });
					known[c] = other;
					if (!this.propagate(known, [c])) return false;
					safe.fill(0);
					changed = true;
					break;
				}
			}
		}
		return true;
	}

	/** Whether every cell is decided. */
	static done(known: Known): boolean {
		return known.every((v) => v !== OPEN);
	}

	/** Cells still open. */
	static open(known: Known): number {
		let n = 0;
		for (let c = 0; c < known.length; c++) if (known[c] === OPEN) n++;
		return n;
	}

	/**
	 * Every solution, up to `limit`: `Count` at every node, then a branch on an open cell of the
	 * unit with the fewest open cells, a star first. `maxNodes` bounds the search; `finished`
	 * says whether it ran to the end.
	 */
	solve(limit = 2, maxNodes = 200_000, known = this.start()): SolveResult {
		const solutions: Known[] = [];
		let nodes = 0;
		let finished = true;
		this.level = StarsLevel.Count;
		const visit = (k: Known, from?: readonly number[]): void => {
			if (solutions.length >= limit || !finished) return;
			if (++nodes > maxNodes) {
				finished = false;
				return;
			}
			if (!this.propagate(k, from)) return;
			const cell = this.branchCell(k);
			if (cell < 0) {
				solutions.push(k);
				return;
			}
			for (const value of [STAR, CROSS]) {
				const next = k.slice();
				next[cell] = value;
				visit(next, [cell]);
			}
		};
		visit(known.slice());
		return { solutions, finished, nodes };
	}

	/**
	 * The open cell to branch on: the first open one of the unit with the fewest open cells per
	 * missing star, or -1 when every cell is decided.
	 */
	branchCell(known: Known): number {
		this.#count(known);
		let best = -1;
		let fewest = Infinity;
		for (let u = 0; u < 3 * this.n; u++) {
			const open = this.#open[u];
			const rem = this.k - this.#stars[u];
			if (!open || rem <= 0) continue;
			if (open / rem < fewest) {
				fewest = open / rem;
				best = u;
			}
		}
		if (best < 0) return known.indexOf(OPEN);
		return this.units[best].find((c) => known[c] === OPEN)!;
	}
}

/** How far the techniques up to `level` get on a puzzle: what they leave known, or null. */
export function deduce(p: StarsPuzzle, level: StarsLevel): Known | null {
	const solver = new StarsSolver(p);
	const known = solver.start();
	solver.level = level === StarsLevel.Basic ? StarsLevel.Basic : StarsLevel.Count;
	const ok = level === StarsLevel.Trial ? solver.trial(known) : solver.propagate(known);
	return ok ? known : null;
}

/**
 * The weakest level whose techniques decide every cell (which proves the solution unique), or
 * null when even `Trial` leaves cells open.
 */
export function rateStars(p: StarsPuzzle): StarsLevel | null {
	for (const level of [StarsLevel.Basic, StarsLevel.Count, StarsLevel.Trial] as const) {
		const known = deduce(p, level);
		if (!known) return null;
		if (StarsSolver.done(known)) return level;
	}
	return null;
}

/** Solutions of a puzzle, up to `limit`, for `countSolutions`. */
export function solveStars(p: StarsPuzzle, limit = 2, maxNodes = 200_000): SolveResult {
	return new StarsSolver(p).solve(limit, maxNodes);
}
