import { neighbours, packDigits, unpackDigits } from '../../core/grid';
import type { GameLogic } from '../../core/types';
import type { Variant } from '../../core/variants';
import { fitsStarsDifficulty, generateStars } from './generator';
import {
	applyAutoCrosses,
	CROSS,
	EMPTY,
	isSolvedBy,
	isSolvedState,
	STAR,
	type StarsPuzzle,
	type StarsState
} from './rules';
import type { StarsSettingKey } from './settings';
import { solveStars } from './solver';

/** An auto cross in an encoded state. */
const AUTO = 3;

/** Stars in every row, column and region of a board this size. */
export const STARS_PER_SIZE: Record<number, number> = { 5: 1, 6: 1, 8: 1, 10: 2, 14: 3 };

/** The type's stars as the picker and its name show them: "★★" for two. */
const note = (size: number) => '★'.repeat(STARS_PER_SIZE[size]);

const regular = (size: number): Variant[] =>
	(['normal', 'hard'] as const).map((difficulty) => ({
		key: `${size}${difficulty[0]}`,
		label: `${size}x${size} ${difficulty === 'normal' ? 'Normal' : 'Hard'}`,
		width: size,
		height: size,
		difficulty,
		note: note(size)
	}));

/**
 * Every type of Stars, in their final order: puzzle IDs hold a type's place in this list, so
 * new types may only be appended.
 */
export const STARS_VARIANTS: Variant[] = [
	...[5, 6, 8, 10, 14].flatMap(regular),
	{
		key: 'daily',
		label: 'Special Daily',
		width: 10,
		height: 10,
		difficulty: 'normal',
		special: 'daily',
		note: note(10)
	},
	{
		key: 'weekly',
		label: 'Special Weekly',
		width: 10,
		height: 10,
		difficulty: 'hard',
		special: 'weekly',
		note: note(10)
	},
	{
		key: 'monthly',
		label: 'Special Monthly',
		width: 14,
		height: 14,
		difficulty: 'hard',
		special: 'monthly',
		note: note(14)
	}
];

/** Whether every region of `regions` (numbered 0 to `n - 1`) has a cell and hangs together. */
function regionsJoined(regions: readonly number[], n: number): boolean {
	const seen = new Uint8Array(regions.length);
	let found = 0;
	for (let start = 0; start < regions.length; start++) {
		if (seen[start]) continue;
		if (++found > n) return false;
		seen[start] = 1;
		const stack = [start];
		while (stack.length) {
			for (const d of neighbours(stack.pop()!, n, n)) {
				if (!seen[d] && regions[d] === regions[start]) {
					seen[d] = 1;
					stack.push(d);
				}
			}
		}
	}
	// As many groups of joined cells as regions, each region with cells: each is one group.
	return found === n && new Set(regions).size === n;
}

const isMarkArray = (a: unknown, n: number, max: number): a is number[] =>
	Array.isArray(a) && a.length === n && a.every((x) => Number.isInteger(x) && x >= 0 && x <= max);

export const starsLogic: GameLogic<StarsPuzzle, StarsState, StarsSettingKey> = {
	id: 'stars',
	variants: STARS_VARIANTS,
	generate: (v, seed) => generateStars(v.width, STARS_PER_SIZE[v.width], v.difficulty, seed).puzzle,
	countSolutions(p, limit) {
		const res = solveStars(p, limit, 20_000);
		return { count: res.solutions.length, finished: res.finished };
	},
	// Normal: `Basic` decides every cell; hard: it needs `Count` or `Trial` (`fitsStarsDifficulty`).
	fitsDifficulty: (p, v) => fitsStarsDifficulty(p, v.difficulty),
	isValidPuzzle(p: unknown, v): p is StarsPuzzle {
		if (!p || typeof p !== 'object') return false;
		const q = p as StarsPuzzle;
		const n = v.width;
		if (q.width !== n || q.height !== n || q.stars !== STARS_PER_SIZE[n]) return false;
		if (!isMarkArray(q.regions, n * n, n - 1)) return false;
		return regionsJoined(q.regions, n);
	},
	emptyState: (p) => ({
		cells: new Array<number>(p.width * p.height).fill(EMPTY),
		auto: new Array<number>(p.width * p.height).fill(0)
	}),
	afterMove: (p, s, settings) =>
		applyAutoCrosses(p, s, settings.autoCrossAround, settings.autoCrossFull),
	isSolved: isSolvedState,
	answer: (_, s) => s.cells.map((m) => (m === STAR ? '1' : '0')).join(''),
	verifyAnswer(p, answer) {
		if (answer.length !== p.width * p.height || !/^[01]+$/.test(answer)) return false;
		return isSolvedBy(p, (i) => answer[i] === '1');
	},
	// The auto crosses are stored as crosses of their own (3), so that they stay what they are.
	encodeState: (s) => packDigits(s.cells.map((m, i) => (s.auto[i] ? AUTO : m))),
	decodeState(p, text) {
		try {
			const marks = unpackDigits(text, p.width * p.height);
			if (marks.some((m) => m > AUTO)) return null;
			return {
				cells: marks.map((m) => (m === AUTO ? CROSS : m)),
				auto: marks.map((m) => (m === AUTO ? 1 : 0))
			};
		} catch {
			return null;
		}
	},
	isValidState(p, s: unknown): s is StarsState {
		if (!s || typeof s !== 'object') return false;
		const n = p.width * p.height;
		const t = s as StarsState;
		return (
			isMarkArray(t.cells, n, CROSS) &&
			isMarkArray(t.auto, n, 1) &&
			t.auto.every((a, i) => !a || t.cells[i] === CROSS)
		);
	}
};
