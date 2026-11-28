import { cellPlace, withStates } from '../../client/speech';
import { t } from '../../i18n/index.svelte';
import { CROSS, STAR, unitsOf, type StarsAnalysis, type StarsPuzzle } from './rules';

/** What the board shows of the rules: wrong units and touching stars in red. */
export interface StarsShown {
	errors: boolean;
}

/**
 * What a screen reader says about `cell`: where it is, its mark, and the stars of its row,
 * column and region, e.g. "Row 2, column 3: star. Row: 1 of 2 stars. Column: 2 of 2 stars
 * (complete). Region: 3 of 2 stars (error)".
 */
export function sayCell(
	p: StarsPuzzle,
	cells: readonly number[],
	a: StarsAnalysis,
	cell: number,
	shown: StarsShown
): string {
	const row = Math.floor(cell / p.width);
	const col = cell % p.width;
	const mark = cells[cell];
	const what =
		mark === STAR
			? t('games.stars.speech.star') +
				(shown.errors && a.touches[cell] ? ` (${t('speech.error')})` : '')
			: mark === CROSS
				? t('games.stars.speech.cross')
				: t('speech.empty');
	const [r, c, g] = unitsOf(p, cell);
	const count = (unit: number, key: string) => {
		const placed = a.placed[unit];
		const error = shown.errors && a.wrong[unit];
		return t(key, {
			stars: withStates(t('games.stars.speech.count', { placed, stars: p.stars }), [
				error && t('speech.error'),
				!error && a.full[unit] && t('speech.complete')
			])
		});
	};
	return [
		`${cellPlace(row, col)}: ${what}`,
		count(r, 'games.stars.speech.row'),
		count(c, 'games.stars.speech.column'),
		count(g, 'games.stars.speech.region')
	].join('. ');
}
