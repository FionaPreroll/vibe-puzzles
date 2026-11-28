import { describe, expect, it } from 'vitest';
import de from '../../i18n/de';
import en from '../../i18n/en';
import { generateStars } from './generator';
import { solutionOf, starsHint, type StarsHint } from './hint';
import { hintText, stars } from './index';
import { STARS_PER_SIZE } from './logic';
import { CROSS, EMPTY, STAR, type StarsPuzzle, type StarsState } from './rules';
import { StarsSolver } from './solver';

const board = (k: number, ...rows: string[]): StarsPuzzle => ({
	width: rows[0].length,
	height: rows.length,
	stars: k,
	regions: Array.from(rows.join(''), (ch) => ch.charCodeAt(0) - 97)
});
/** Marks from text: `*` a star, `x` a cross, `.` not marked. */
const state = (text: string): StarsState => ({
	cells: Array.from(text, (ch) => (ch === '*' ? STAR : ch === 'x' ? CROSS : EMPTY)),
	auto: new Array(text.length).fill(0)
});
const empty = (p: StarsPuzzle) => state('.'.repeat(p.width * p.height));

/** See stars.test.ts: two solutions, and none. */
const QUAD = board(1, 'aabb', 'aabb', 'ccdd', 'ccdd');
const CRAMPED = board(1, 'aabb', 'cccc', 'dddd', 'dddd');

/** Follows the hints from `s` while they give steps; every hint on the way goes to `seen`. */
function follow(p: StarsPuzzle, s: StarsState, seen: (h: StarsHint, s: StarsState) => void) {
	for (let n = 0; n <= s.cells.length; n++) {
		const h = starsHint(p, s);
		if (!h) break;
		seen(h, s);
		if (h.kind !== 'step') break;
		s = { ...s, cells: s.cells.map((m, c) => (h.cells.includes(c) ? h.value : m)) };
	}
	return s;
}

const lookup = (dict: object, key: string) =>
	key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], dict);
const key = (k: string) => `games.stars.hints.${k}`;

/** Generated puzzles to follow the hints on: every size, both difficulties. */
const PUZZLES = (
	[
		[5, 'normal', [1, 2]],
		[5, 'hard', [1, 2, 3]],
		[8, 'normal', [1]],
		[8, 'hard', [1, 2]],
		[10, 'normal', [1, 2, 3]],
		[10, 'hard', [1, 2]],
		[14, 'hard', [1, 2]]
	] as const
).flatMap(([n, difficulty, seeds]) =>
	seeds.map((seed) => ({
		name: `${n} ${difficulty} #${seed}`,
		...generateStars(n, STARS_PER_SIZE[n], difficulty, seed)
	}))
);

describe('stars hints', () => {
	it('lead from the empty board to the solution, a correct step at a time', () => {
		const techniques = new Set<string>();
		for (const { name, puzzle, solution } of PUZZLES) {
			const solver = new StarsSolver(puzzle);
			const end = follow(puzzle, empty(puzzle), (h, s) => {
				expect(h.kind, name).toBe('step');
				if (h.kind !== 'step') return;
				techniques.add(h.technique);
				expect(h.cells.length).toBeGreaterThan(0);
				for (const c of h.cells) {
					expect(s.cells[c]).toBe(EMPTY);
					expect(solution[c] ? STAR : CROSS, `${name} ${h.technique}`).toBe(h.value);
				}
				if (h.technique === 'assumption') {
					// Tried the other way, the cell breaks the unit the hint names.
					const other = h.value === STAR ? CROSS : STAR;
					const scratch = new Uint8Array(s.cells.length);
					expect(solver.tryCell(Uint8Array.from(s.cells), h.cells[0], other, scratch)).toBe(false);
					expect(solver.broken).toBe(h.unit);
				}
			});
			expect(end.cells).toEqual(solution.map((v) => (v ? STAR : CROSS)));
			expect(starsHint(puzzle, end)).toBeNull();
			expect(stars.hint!(puzzle, end)).toBeNull();
		}
		// `never` is the last placement rule, and generated puzzles always offer another first.
		expect([...techniques].sort()).toEqual([
			'always',
			'around',
			'assumption',
			'band',
			'confined',
			'fill',
			'full',
			'touched'
		]);
	});

	it('point out marks that do not match the solution first', () => {
		const { puzzle, solution } = generateStars(5, 1, 'normal', 1);
		const wrong = solution.indexOf(0);
		const star = solution.indexOf(1);
		const s = state('.'.repeat(25));
		s.cells[wrong] = STAR;
		s.cells[star] = CROSS;
		expect(starsHint(puzzle, s)).toEqual({
			kind: 'mistake',
			cells: [wrong, star].sort((a, b) => a - b)
		});
		expect(stars.hint!(puzzle, s)).toMatchObject({
			kind: 'mistake',
			text: ['games.stars.hints.mistake']
		});
	});

	it('say so where no rule decides a cell', () => {
		expect(solutionOf(CRAMPED)).toBeNull();
		const end = follow(CRAMPED, empty(CRAMPED), () => {});
		expect(starsHint(CRAMPED, end)).toMatchObject({ kind: 'stuck' });
		// The two solutions of QUAD share their crosses; then no trial breaks a rule.
		expect(starsHint(QUAD, state('x..x' + '.xx.' + '.xx.' + 'x..x'))).toEqual({
			kind: 'stuck',
			cells: [1]
		});
		// Nothing left open: nothing to point at.
		expect(starsHint(CRAMPED, state('x'.repeat(16)))).toEqual({ kind: 'stuck', cells: [] });
		expect(stars.hint!(CRAMPED, state('x'.repeat(16)))).toEqual({
			kind: 'stuck',
			spotlight: [],
			text: ['games.stars.hints.stuck']
		});
	});

	it('word the counting rules from where to look to the cells', () => {
		const p = board(1, 'aabb', 'cabb', 'ccdd', 'cddd');
		// The star in cell 1 rules out the cells around it.
		expect(stars.hint!(p, state('.*..' + '....' + '....' + '....'))).toEqual({
			kind: 'step',
			spotlight: ['0', '2', '4', '5', '6'],
			area: ['1', '0', '2', '4', '5', '6'],
			teaser: [key('aroundLook')],
			text: [key('aroundLook'), key('around'), key('thenCross')]
		});
		// Its one solution has stars in cells 1, 7, 8 and 14. With the first two in place and the
		// cells around them crossed out, column 2 has its star: its other cells hold none.
		expect(stars.hint!(p, state('x*xx' + 'xxx*' + '..xx' + '....'))).toMatchObject({
			spotlight: ['9', '13'],
			area: ['1', '5', '9', '13'],
			teaser: [key('lookCol'), key('fullLook')],
			text: [key('lookCol'), key('full'), key('thenCross')],
			params: { n: 2 }
		});
		// Then row 3 has one cell left for its star.
		expect(stars.hint!(p, state('x*xx' + 'xxx*' + '.xxx' + '.x.x'))).toMatchObject({
			spotlight: ['8'],
			teaser: [key('lookRow'), key('fillLook')],
			text: [key('lookRow'), key('fill1'), key('thenStar1')],
			params: { n: 3, missing: 1 }
		});
	});

	it('word each placement and band rule by its reason', () => {
		const texts = new Set<string>();
		for (const { puzzle } of PUZZLES) {
			follow(puzzle, empty(puzzle), (h, at) => {
				const hint = stars.hint!(puzzle, at)!;
				if (h.kind !== 'step') return;
				texts.add(hint.text[h.technique === 'assumption' ? 0 : 1]);
				expect(hint.text.at(-1)).toBe(
					key(`${h.value === STAR ? 'thenStar' : 'thenCross'}${h.cells.length === 1 ? '1' : ''}`)
				);
				expect(hint.spotlight).toEqual(h.cells.map(String));
			});
		}
		expect([...texts].map((t) => t.replace('games.stars.hints.', '')).sort()).toEqual([
			'always',
			'around',
			'assumeEmptyRegion',
			'assumeEmptyRow',
			'assumeStarCol',
			'assumeStarRegion',
			'assumeStarRow',
			'bandReach',
			'bandWithin',
			'confinedCol',
			'confinedCol1',
			'confinedRegion',
			'confinedRegion1',
			'confinedRow',
			'confinedRow1',
			'fill',
			'fill1',
			'full',
			'touched',
			'touched1'
		]);
	});

	it('name the rule that breaks in an assumption, and the band of a count', () => {
		const p = board(1, 'aabb', 'cabb', 'ccdd', 'cddd');
		const assume = (value: number, unit: number) =>
			hintText(p, { kind: 'step', technique: 'assumption', cells: [5], value, unit });
		expect(assume(CROSS, 3)).toEqual({
			kind: 'step',
			spotlight: ['5'],
			area: ['5', '12', '13', '14', '15'],
			teaser: [key('assumeLook')],
			text: [key('assumeStarRow'), key('thenCross1')],
			params: { m: 4 }
		});
		expect(assume(STAR, 6).text[0]).toBe(key('assumeEmptyCol'));
		expect(assume(STAR, 6).params).toEqual({ m: 3 });
		expect(assume(STAR, 9).text[0]).toBe(key('assumeEmptyRegion'));
		expect(assume(CROSS, -1)).toMatchObject({
			area: ['5'],
			text: [key('assumeStarTouch'), key('thenCross1')],
			params: { m: 0 }
		});
		expect(assume(STAR, -2).text).toEqual([key('assumeEmptyBand'), key('thenStar1')]);
		const band = (rows: boolean, from: number, to: number, within: boolean) =>
			hintText(p, {
				kind: 'step',
				technique: 'band',
				cells: [4, 8],
				value: CROSS,
				unit: -2,
				band: { rows, from, to, within, regions: [0, 1] }
			});
		expect(band(true, 0, 1, true)).toEqual({
			kind: 'step',
			spotlight: ['4', '8'],
			area: ['0', '1', '5', '2', '3', '6', '7'],
			teaser: [key('bandLookRows')],
			text: [key('bandLookRows'), key('bandWithin'), key('thenCross')],
			params: { from: 1, to: 2 }
		});
		expect(band(false, 2, 2, false).text).toEqual([
			key('bandLookCols1'),
			key('bandReach'),
			key('thenCross')
		]);
		expect(band(true, 3, 3, true).teaser).toEqual([key('bandLookRows1')]);
		expect(band(false, 0, 2, true).teaser).toEqual([key('bandLookCols')]);
	});

	it('word the placement rules of a unit', () => {
		const p = board(1, 'aabb', 'cabb', 'ccdd', 'cddd');
		const unit = (
			technique: 'never' | 'always' | 'touched' | 'confined',
			missing: number,
			other?: number
		) =>
			hintText(p, {
				kind: 'step',
				technique,
				cells: [3],
				value: technique === 'always' ? STAR : CROSS,
				unit: 8,
				missing,
				...(other === undefined ? {} : { other })
			});
		expect(unit('never', 1)).toEqual({
			kind: 'step',
			spotlight: ['3'],
			area: ['0', '1', '5'],
			teaser: [key('lookRegion'), key('placeLook1')],
			text: [key('lookRegion'), key('never'), key('thenCross1')],
			params: { n: 5, m: 0, missing: 1 }
		});
		expect(unit('always', 2).text).toEqual([key('lookRegion'), key('always'), key('thenStar1')]);
		expect(unit('always', 2).teaser).toEqual([key('lookRegion'), key('placeLook')]);
		expect(unit('touched', 2).text[1]).toBe(key('touched'));
		expect(unit('confined', 1, 0).text[1]).toBe(key('confinedRow1'));
		expect(unit('confined', 2, 5).text[1]).toBe(key('confinedCol'));
		expect(unit('confined', 2, 5).params).toEqual({ n: 5, m: 2, missing: 2 });
		expect(unit('confined', 2, 10).text[1]).toBe(key('confinedRegion'));
		const many = hintText(p, {
			kind: 'step',
			technique: 'fill',
			cells: [12, 14],
			value: STAR,
			unit: 3,
			missing: 2
		});
		expect(many.text).toEqual([key('lookRow'), key('fill'), key('thenStar')]);
	});

	it('come with texts in every language', () => {
		const keys = new Set<string>(Object.keys(en.games.stars.hints).map(key));
		for (const k of keys) {
			expect(lookup(en, k), k).toBeTypeOf('string');
			expect(lookup(de, k), k).toBeTypeOf('string');
		}
		expect(Object.keys(de.games.stars.hints).sort()).toEqual(
			Object.keys(en.games.stars.hints).sort()
		);
		// Every text a hint can name is there.
		const named = [
			'mistake',
			'stuck',
			'aroundLook',
			'around',
			'assumeLook',
			...['Star', 'Empty'].flatMap((v) =>
				['Row', 'Col', 'Region', 'Touch', 'Band'].map((b) => `assume${v}${b}`)
			),
			...['Rows', 'Cols'].flatMap((l) => [`bandLook${l}`, `bandLook${l}1`]),
			'bandWithin',
			'bandReach',
			...['Row', 'Col', 'Region'].flatMap((k) => [`look${k}`, `confined${k}`, `confined${k}1`]),
			...['fullLook', 'fillLook', 'placeLook', 'placeLook1', 'full', 'fill', 'fill1'],
			...['touched', 'touched1', 'always', 'never'],
			...['thenStar', 'thenStar1', 'thenCross', 'thenCross1']
		];
		expect([...named].sort()).toEqual(Object.keys(en.games.stars.hints).sort());
	});
});
