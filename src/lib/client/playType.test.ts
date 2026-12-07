import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryStorage } from '../../test/memory-storage';
import type { Variant } from '../core/variants';
import { sudokuLogic } from '../games/sudoku/logic';
import { playType, playTypes, savePlayType } from './playType';
import { load, save } from './storage';

const variants = sudokuLogic.variants;
const byKey = (key: string) => variants.find((v) => v.key === key)!;

beforeEach(() => vi.stubGlobal('localStorage', new MemoryStorage()));
afterEach(() => vi.unstubAllGlobals());

describe('the type a Play button on the home page opens', () => {
	it('lists the regular types of the main rules or of a mode, without the specials', () => {
		expect(playTypes(variants).map((v) => v.key)).toEqual(['9e', '9n', '9h']);
		const calc = playTypes(variants, 'calc');
		expect(calc.length).toBeGreaterThan(0);
		expect(calc.every((v) => v.mode === 'calc' && !v.special)).toBe(true);
	});

	it('is the first type until one is picked', () => {
		expect(playType('sudoku', variants)?.key).toBe('9e');
		expect(playType('sudoku', variants, 'calc')?.key).toBe(playTypes(variants, 'calc')[0].key);
	});

	it('remembers the pick of each button on its own', () => {
		savePlayType('sudoku', byKey('c7h'));
		expect(load('playType:sudoku:calc', null)).toBe('c7h');
		expect(playType('sudoku', variants, 'calc')?.key).toBe('c7h');
		expect(playType('sudoku', variants)?.key).toBe('9e');
		savePlayType('sudoku', byKey('9h'));
		expect(playType('sudoku', variants)?.key).toBe('9h');
		expect(playType('sudoku', variants, 'calc')?.key).toBe('c7h');
	});

	it('forgets a pick that is no longer one of its types', () => {
		for (const stale of ['daily', 'c7h', 'gone', 42]) {
			save('playType:sudoku', stale);
			expect(playType('sudoku', variants)?.key, String(stale)).toBe('9e');
		}
		const soon: Variant[] = [{ ...byKey('9e') }, { ...byKey('9h'), comingSoon: true }];
		save('playType:sudoku', '9h');
		expect(playType('sudoku', soon)?.key).toBe('9e');
	});
});
