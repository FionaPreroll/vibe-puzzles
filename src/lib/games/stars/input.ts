import { nextMark } from '../../client/marks';
import { CROSS, STAR, type StarsState } from './rules';

/**
 * A move with the pointer or the keys: it starts on a cell and runs over the cells it passes.
 * Every cell on the way that has the start cell's mark (`from`) gets the move's mark (`to`), so
 * a drag crosses out empty cells without touching stars. A move that would set a star crosses
 * out instead once it goes on to a second cell: two stars side by side always break the rules,
 * so a click sets a star and a drag crosses out, with the same tool.
 */
export interface Stroke {
	/** The cells on the way, the start cell first. */
	cells: number[];
	from: number;
	to: number;
}

/** A move from `cell` with `tool` (`inverse` for the right button or Shift). */
export function startStroke(
	cells: readonly number[],
	tool: string,
	cell: number,
	inverse: boolean
): Stroke {
	return { cells: [cell], from: cells[cell], to: nextMark(tool, cells[cell], inverse) };
}

/** The move gone on to `cell`, unless it has been there. */
export function extendStroke(s: Stroke, cell: number): Stroke {
	if (s.cells.includes(cell)) return s;
	return { ...s, to: s.to === STAR ? CROSS : s.to, cells: [...s.cells, cell] };
}

/**
 * `state` with a move applied, and the cells it changes. A changed cell is the player's: an auto
 * cross that the move takes away or sets again is no longer one.
 */
export function applyStroke(
	state: StarsState,
	s: Stroke
): { state: StarsState; changed: number[] } {
	const changed = s.from === s.to ? [] : s.cells.filter((c) => state.cells[c] === s.from);
	if (!changed.length) return { state, changed };
	const cells = state.cells.slice();
	const auto = state.auto.slice();
	for (const c of changed) {
		cells[c] = s.to;
		auto[c] = 0;
	}
	return { state: { cells, auto }, changed };
}
