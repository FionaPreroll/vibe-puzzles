import { changedCells } from '../../core/changes';
import type { GameModule, Hint } from '../../core/types';
import { t } from '../../i18n/index.svelte';
import Board from './Board.svelte';
import { starsHint, type StarsHint } from './hint';
import { starsLogic } from './logic';
import {
	cellKey,
	CROSS,
	STAR,
	unitCells,
	unitKind,
	type StarsPuzzle,
	type StarsState
} from './rules';
import { STARS_SETTINGS, type StarsSettingKey } from './settings';

const KIND = { row: 'Row', column: 'Col', region: 'Region' } as const;

/**
 * What the hint button says about a hint of `starsHint`: text keys under `games.stars.hints`,
 * where to look first (the teaser), then the reason and the cells.
 */
export function hintText(puzzle: StarsPuzzle, hint: StarsHint): Hint {
	const key = (k: string) => `games.stars.hints.${k}`;
	const spotlight = hint.cells.map(cellKey);
	if (hint.kind !== 'step') return { kind: hint.kind, spotlight, text: [key(hint.kind)] };
	const units = unitCells(puzzle);
	const n = puzzle.height;
	/** The number a row or column goes by, from 1. */
	const number = (unit: number) => (unit < n ? unit : unit - n) + 1;
	const one = hint.cells.length === 1 ? '1' : '';
	const then = key(`${hint.value === STAR ? 'thenStar' : 'thenCross'}${one}`);
	if (hint.technique === 'around') {
		const star = hint.star!;
		return {
			kind: 'step',
			spotlight,
			area: [star, ...hint.cells].map(cellKey),
			teaser: [key('aroundLook')],
			text: [key('aroundLook'), key('around'), then]
		};
	}
	if (hint.technique === 'assumption') {
		const tried = hint.value === CROSS ? 'Star' : 'Empty';
		const broken =
			hint.unit === -1 ? 'Touch' : hint.unit === -2 ? 'Band' : KIND[unitKind(puzzle, hint.unit)];
		return {
			kind: 'step',
			spotlight,
			area: [...spotlight, ...(hint.unit >= 0 ? units[hint.unit].map(cellKey) : [])],
			teaser: [key('assumeLook')],
			text: [key(`assume${tried}${broken}`), then],
			params: { m: hint.unit >= 0 ? number(hint.unit) : 0 }
		};
	}
	if (hint.technique === 'band') {
		const band = hint.band!;
		const lines = band.rows ? 'Rows' : 'Cols';
		const params = { from: band.from + 1, to: band.to + 1 };
		const look = key(`bandLook${lines}${band.from === band.to ? '1' : ''}`);
		return {
			kind: 'step',
			spotlight,
			area: band.regions.flatMap((r) => units[2 * n + r]).map(cellKey),
			teaser: [look],
			text: [look, key(`band${band.within ? 'Within' : 'Reach'}`), then],
			params
		};
	}
	const kind = KIND[unitKind(puzzle, hint.unit)];
	const look = key(`look${kind}`);
	const last = hint.missing === 1 ? '1' : '';
	const reason =
		hint.technique === 'confined'
			? `confined${KIND[unitKind(puzzle, hint.other!)]}${last}`
			: hint.technique === 'touched' || hint.technique === 'fill'
				? `${hint.technique}${last}`
				: hint.technique;
	const lookAt =
		hint.technique === 'full' || hint.technique === 'fill'
			? `${hint.technique}Look`
			: `placeLook${last}`;
	return {
		kind: 'step',
		spotlight,
		area: units[hint.unit].map(cellKey),
		teaser: [look, key(lookAt)],
		text: [look, key(reason), then],
		params: {
			n: number(hint.unit),
			m: hint.other !== undefined ? number(hint.other) : 0,
			missing: hint.missing ?? 0
		}
	};
}

/** Stars: a star in every row, column and region (or two, or three), none touching another. */
export const stars: GameModule<StarsPuzzle, StarsState, StarsSettingKey> = {
	...starsLogic,
	// "Stars", in German "Sterne": the name follows the language.
	get name() {
		return t('games.stars.name');
	},
	earlyAccess: true,
	icon: '★',
	tools: [
		{ id: 'black', label: 'Star', icon: '★', key: '1' },
		{ id: 'cross', label: 'Cross', icon: '✕', key: '2' },
		{ id: 'rotate', label: 'Cycle', icon: '⇄', key: '3' }
	],
	defaultTool: (touch) => (touch ? 'rotate' : 'black'),
	settings: STARS_SETTINGS,
	board: Board,
	changes: (_, from, to) => changedCells(from.cells, to.cells),
	hint(puzzle, state) {
		const hint = starsHint(puzzle, state);
		return hint && hintText(puzzle, hint);
	}
};
