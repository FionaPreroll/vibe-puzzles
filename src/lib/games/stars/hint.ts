import { CROSS, isSolvedState, STAR, unitCount, type StarsPuzzle, type StarsState } from './rules';
import { OPEN, StarsSolver, solveStars, type Band, type Known } from './solver';

/**
 * How a step follows, simplest first:
 *
 * - `around`: the cells around a star hold none.
 * - `full`: a unit (row, column or region) has all its stars; its other cells hold none.
 * - `fill`: a unit has as many cells left as it needs stars: each holds one.
 * - `confined`: wherever a unit's missing stars go, they give another unit all the stars it
 *   still needs, so the rest of that unit holds none (a region within one row: the rest of the
 *   row stays empty).
 * - `touched`: wherever a unit's missing stars go, one of them touches the cells.
 * - `always`: every way to place a unit's missing stars uses the cells.
 * - `never`: a star on the cells would leave a unit no room for the rest of its stars.
 * - `band`: rows (or columns) and as many regions within them, or reaching into them.
 * - `assumption`: the cell tried the other way, the rules follow until one breaks.
 */
export type StarsTechnique =
	'around' | 'full' | 'fill' | 'confined' | 'touched' | 'always' | 'never' | 'band' | 'assumption';

export type StarsHint =
	| {
			/** Marks the solution breaks: stars where none goes, crosses where one goes. */
			kind: 'mistake' | 'stuck';
			cells: number[];
	  }
	| {
			kind: 'step';
			technique: StarsTechnique;
			/** The cells that follow, all `STAR` or all `CROSS` (`value`). */
			cells: number[];
			value: number;
			/**
			 * The unit the step looks at (see `unitCount`); for `around` the star's region, for an
			 * assumption the unit that breaks (-1: two stars touch, -2: a band).
			 */
			unit: number;
			/** `around`: the star. */
			star?: number;
			/** `confined`: the unit that gets all its missing stars from `unit`. */
			other?: number;
			/** Stars `unit` still needs. */
			missing?: number;
			/** `band`: the lines, and the regions within them or reaching into them. */
			band?: Band & { regions: number[] };
	  };

const solutions = new WeakMap<StarsPuzzle, Known | null>();

/** The solution of a puzzle, kept per puzzle; null when the solver finds none in its budget. */
export function solutionOf(p: StarsPuzzle): Known | null {
	if (!solutions.has(p)) solutions.set(p, solveStars(p, 1, 20_000).solutions[0] ?? null);
	return solutions.get(p)!;
}

type Step = Extract<StarsHint, { kind: 'step' }>;

/** The step with the most cells, the first of them on a tie; null for none. */
function most(steps: Step[]): Step | null {
	let best: Step | null = null;
	for (const s of steps) if (!best || s.cells.length > best.cells.length) best = s;
	return best;
}

/** What the unit rules (`around`, `full`, `fill`) give, each technique in turn. */
function countSteps(p: StarsPuzzle, solver: StarsSolver, known: Known): Step | null {
	const around: Step[] = [];
	for (let c = 0; c < known.length; c++) {
		if (known[c] !== STAR) continue;
		const cells = [...solver.around[c]].filter((d) => known[d] === OPEN);
		const unit = solver.unitOf[3 * c + 2];
		if (cells.length)
			around.push({ kind: 'step', technique: 'around', cells, value: CROSS, unit, star: c });
	}
	const full: Step[] = [];
	const fill: Step[] = [];
	for (let u = 0; u < unitCount(p); u++) {
		const cells = [...solver.units[u]];
		const open = cells.filter((c) => known[c] === OPEN);
		const missing = p.stars - cells.filter((c) => known[c] === STAR).length;
		if (!open.length) continue;
		if (missing === 0)
			full.push({ kind: 'step', technique: 'full', cells: open, value: CROSS, unit: u });
		else if (open.length === missing) {
			fill.push({ kind: 'step', technique: 'fill', cells: open, value: STAR, unit: u, missing });
		}
	}
	return most(around) ?? most(full) ?? most(fill);
}

/** What the ways to place each unit's missing stars give, each technique in turn. */
function placementSteps(p: StarsPuzzle, solver: StarsSolver, known: Known): Step | null {
	const found: Record<'confined' | 'touched' | 'always' | 'never', Step[]> = {
		confined: [],
		touched: [],
		always: [],
		never: []
	};
	for (let u = 0; u < unitCount(p); u++) {
		const res = solver.placements(known, u);
		if (!res?.count) continue;
		const missing = p.stars - [...solver.units[u]].filter((c) => known[c] === STAR).length;
		const step = (technique: StarsTechnique, cells: number[], value: number, other?: number) => ({
			kind: 'step' as const,
			technique,
			cells,
			value,
			unit: u,
			missing,
			...(other === undefined ? {} : { other })
		});
		for (const { unit, cells } of res.confined)
			found.confined.push(step('confined', cells, CROSS, unit));
		if (res.touched.length) found.touched.push(step('touched', res.touched, CROSS));
		if (res.always.length) found.always.push(step('always', res.always, STAR));
		if (res.never.length) found.never.push(step('never', res.never, CROSS));
	}
	return most(found.confined) ?? most(found.touched) ?? most(found.always) ?? most(found.never);
}

/** The band of `Count` with the fewest lines, then the most cells. */
function bandStep(solver: StarsSolver, known: Known): Step | null {
	let best: Step | null = null;
	solver.bands(known, (cells, band) => {
		const lines = (b: Band) => b.to - b.from;
		if (
			!best ||
			lines(band) < lines(best.band!) ||
			(lines(band) === lines(best.band!) && cells.length > best.cells.length)
		) {
			best = {
				kind: 'step',
				technique: 'band',
				cells,
				value: CROSS,
				unit: -2,
				band: { ...band, regions: solver.bandRegions(known, band) }
			};
		}
		return true;
	});
	return best;
}

/** The cell to try where no rule decides one: the one whose trial breaks a rule soonest. */
function assumption(solver: StarsSolver, known: Known): Step | null {
	const scratch = new Uint8Array(known.length);
	let best: { cell: number; value: number; unit: number; steps: number } | null = null;
	for (let c = 0; c < known.length; c++) {
		if (known[c] !== OPEN) continue;
		for (const value of [STAR, CROSS]) {
			if (solver.tryCell(known, c, value, scratch)) continue;
			if (!best || solver.steps < best.steps) {
				best = { cell: c, value, unit: solver.broken, steps: solver.steps };
			}
		}
	}
	if (!best) return null;
	return {
		kind: 'step',
		technique: 'assumption',
		cells: [best.cell],
		value: best.value === STAR ? CROSS : STAR,
		unit: best.unit
	};
}

/**
 * The next step from the player's position: their stars and crosses count as what they know.
 * Marks the solution breaks come first; then the step the simplest reasoning gives, the one with
 * the most cells; where no rule gives one, the cell whose trial breaks a rule soonest.
 */
export function starsHint(p: StarsPuzzle, s: StarsState): StarsHint | null {
	const solution = solutionOf(p);
	if (solution) {
		const wrong = s.cells.flatMap((m, c) =>
			(m === STAR || m === CROSS) && m !== solution[c] ? [c] : []
		);
		if (wrong.length) return { kind: 'mistake', cells: wrong };
	}
	if (isSolvedState(p, s)) return null;
	const known = Uint8Array.from(s.cells);
	const solver = new StarsSolver(p);
	return (
		countSteps(p, solver, known) ??
		placementSteps(p, solver, known) ??
		bandStep(solver, known) ??
		(solution && assumption(solver, known)) ?? {
			kind: 'stuck',
			cells: known.includes(OPEN) ? [known.indexOf(OPEN)] : []
		}
	);
}
