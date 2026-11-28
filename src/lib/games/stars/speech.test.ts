import { afterEach, describe, expect, it } from 'vitest';
import { i18n } from '../../i18n/index.svelte';
import { analyze, CROSS, EMPTY, STAR, type StarsPuzzle } from './rules';
import { sayCell } from './speech';

afterEach(() => {
	i18n.locale = 'en';
});

describe('sayCell', () => {
	const p: StarsPuzzle = {
		width: 4,
		height: 4,
		stars: 1,
		regions: Array.from('aabbaabbccddccdd', (ch) => ch.charCodeAt(0) - 97)
	};
	const marks = (text: string) =>
		Array.from(text, (ch) => (ch === '*' ? STAR : ch === 'x' ? CROSS : EMPTY));
	const say = (text: string, cell: number, errors = true) => {
		const cells = marks(text);
		return sayCell(p, cells, analyze(p, cells), cell, { errors });
	};

	it('says where a cell is, its mark and the stars of its row, column and region', () => {
		expect(say('.'.repeat(16), 5)).toBe(
			'Row 2, column 2: empty. Row: 0 of 1 stars. Column: 0 of 1 stars. Region: 0 of 1 stars'
		);
		const s = '.*..' + 'x...' + '....' + '....';
		expect(say(s, 1)).toBe(
			'Row 1, column 2: star. Row: 1 of 1 stars (complete). Column: 1 of 1 stars (complete). Region: 1 of 1 stars (complete)'
		);
		expect(say(s, 4)).toBe(
			'Row 2, column 1: crossed out. Row: 0 of 1 stars. Column: 0 of 1 stars. Region: 1 of 1 stars (complete)'
		);
	});

	it('says what is red, as the board shows it', () => {
		const s = '**..' + '....' + '....' + '....';
		expect(say(s, 0)).toBe(
			'Row 1, column 1: star (error). Row: 2 of 1 stars (error). Column: 1 of 1 stars (complete). Region: 2 of 1 stars (error)'
		);
		expect(say(s, 0, false)).toBe(
			'Row 1, column 1: star. Row: 2 of 1 stars. Column: 1 of 1 stars (complete). Region: 2 of 1 stars'
		);
	});

	it('speaks the language of the page', () => {
		i18n.locale = 'de';
		expect(say('x' + '.'.repeat(15), 0)).toBe(
			'Zeile 1, Spalte 1: durchgestrichen. Zeile: 0 von 1 Sternen. Spalte: 0 von 1 Sternen. Region: 0 von 1 Sternen'
		);
	});
});
