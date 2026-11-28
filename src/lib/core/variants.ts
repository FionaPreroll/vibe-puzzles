import { hashString } from './rng';

export type Difficulty = 'easy' | 'normal' | 'hard';
export type SpecialKind = 'daily' | 'weekly' | 'monthly';

export interface Variant {
	/** Stable key, used in URLs, saves and leaderboards. */
	key: string;
	label: string;
	width: number;
	height: number;
	difficulty: Difficulty;
	special?: SpecialKind;
	/** A rule set other than the game's main one, e.g. 'calc' for Calcudoku in Sudoku. */
	mode?: string;
	/**
	 * Opposite edges of the board touch, as in Pipes: what leaves it on one side comes back on the
	 * other. The picker shows such types in a column of their own, named by this, not by difficulty.
	 */
	wrap?: boolean;
	/**
	 * What the size alone does not say, shown after it in the type's name and in the picker:
	 * "★★" for a Stars board with two stars in every row, column and region.
	 */
	note?: string;
	/**
	 * Listed but not playable yet: the type keeps its place (puzzle IDs hold it), but has no
	 * puzzles, no collection and no pinned generator, so its generator may still change.
	 */
	comingSoon?: boolean;
}

/** Whether a type can be played (it exists and is not just announced). */
export const isPlayable = (v: Variant | undefined): v is Variant => !!v && !v.comingSoon;

/**
 * Where each mode other than the game's main one starts: its first playable regular type, in
 * the order the modes first appear (Calcudoku 5×5 Easy in Sudoku).
 */
export function modeStarts(variants: Variant[]): (Variant & { mode: string })[] {
	const starts = new Map<string, Variant & { mode: string }>();
	for (const v of variants) {
		if (v.mode && !v.special && isPlayable(v) && !starts.has(v.mode)) {
			starts.set(v.mode, { ...v, mode: v.mode });
		}
	}
	return [...starts.values()];
}

const SEED_SPACE = 1 << 26;
const VARIANT_SLOTS = 16;

/** Public puzzle ID: encodes the variant and the generator seed. */
export function encodePuzzleId(variantIndex: number, seed: number): number {
	return (seed % SEED_SPACE) * VARIANT_SLOTS + variantIndex;
}

export function decodePuzzleId(id: number): { variantIndex: number; seed: number } {
	return { variantIndex: id % VARIANT_SLOTS, seed: Math.floor(id / VARIANT_SLOTS) };
}

/**
 * A puzzle ID as typed or linked, if it names a puzzle of a game with `variantCount` types: a
 * whole number whose type exists and whose seed a generator can take.
 */
export function parsePuzzleId(text: string | null, variantCount: number): number | undefined {
	const id = Number(text);
	if (!text || !Number.isSafeInteger(id) || id <= 0) return undefined;
	const { variantIndex, seed } = decodePuzzleId(id);
	return variantIndex < variantCount && seed >= 1 && seed < SEED_SPACE ? id : undefined;
}

/** Like `parsePuzzleId`, for a game's types: only an ID of a playable type counts. */
export function parsePlayableId(text: string | null, variants: Variant[]): number | undefined {
	const id = parsePuzzleId(text, variants.length);
	return id && isPlayable(variants[decodePuzzleId(id).variantIndex]) ? id : undefined;
}

export function randomSeed(random: () => number = Math.random): number {
	return 1 + Math.floor(random() * (SEED_SPACE - 1));
}

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO-8601 week key, e.g. 2026-W41 (UTC). */
function isoWeekKey(date: Date): string {
	const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
	const day = d.getUTCDay() || 7;
	d.setUTCDate(d.getUTCDate() + 4 - day);
	const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
	const week = Math.ceil(((d.getTime() - yearStart) / 86400000 + 1) / 7);
	return `${d.getUTCFullYear()}-W${pad(week)}`;
}

/** Key of the current period of a special type, e.g. 2026-10-07, 2026-W41, 2026-10. */
export function periodKey(kind: SpecialKind, date = new Date()): string {
	const y = date.getUTCFullYear();
	const m = pad(date.getUTCMonth() + 1);
	if (kind === 'daily') return `${y}-${m}-${pad(date.getUTCDate())}`;
	if (kind === 'weekly') return isoWeekKey(date);
	return `${y}-${m}`;
}

/** When the period with key `key` (see `periodKey`) starts, or null for no such key. */
export function periodStart(kind: SpecialKind, key: string): Date | null {
	let date: Date | null = null;
	if (kind === 'daily' && /^\d{4}-\d\d-\d\d$/.test(key)) date = new Date(`${key}T00:00:00Z`);
	else if (kind === 'monthly' && /^\d{4}-\d\d$/.test(key)) date = new Date(`${key}-01T00:00:00Z`);
	else if (kind === 'weekly' && /^\d{4}-W\d\d$/.test(key)) {
		// Week 1 is the one with 4 January in it; weeks start on Monday.
		const jan4 = new Date(Date.UTC(Number(key.slice(0, 4)), 0, 4));
		const monday = 4 - ((jan4.getUTCDay() || 7) - 1);
		date = new Date(Date.UTC(jan4.getUTCFullYear(), 0, monday + (Number(key.slice(6)) - 1) * 7));
	}
	// A key that only looks like one (2026-02-31) names another period.
	return date && !Number.isNaN(date.getTime()) && periodKey(kind, date) === key ? date : null;
}

/** When the next period of a special type starts (midnight UTC; weeks start on Monday). */
export function nextPeriodStart(kind: SpecialKind, date = new Date()): Date {
	const y = date.getUTCFullYear();
	const m = date.getUTCMonth();
	const d = date.getUTCDate();
	if (kind === 'daily') return new Date(Date.UTC(y, m, d + 1));
	if (kind === 'weekly') return new Date(Date.UTC(y, m, d + 8 - (date.getUTCDay() || 7)));
	return new Date(Date.UTC(y, m + 1, 1));
}

/** Approximate lifetime of a special period's save, in days. */
export const SPECIAL_RETENTION_DAYS: Record<SpecialKind, number> = {
	daily: 31,
	weekly: 77,
	monthly: 183
};

/** Seed of the puzzle that every player gets for a special period. */
export function specialSeed(gameId: string, kind: SpecialKind, period: string): number {
	return 1 + (hashString(`${gameId}:${kind}:${period}`) % (SEED_SPACE - 1));
}

/**
 * The regular type closest to a special one: same rules (mode and wrap), then the same
 * difficulty, then the nearest size. "New puzzle" on a special type continues here (or stays, if
 * there is none).
 */
export function regularCounterpart(variants: Variant[], special: Variant): Variant {
	const regular = variants.filter(
		(v) => !v.special && v.mode === special.mode && !!v.wrap === !!special.wrap && isPlayable(v)
	);
	const area = (v: Variant) => v.width * v.height;
	const score = (v: Variant) => [
		v.difficulty === special.difficulty ? 0 : 1,
		Math.abs(area(v) - area(special))
	];
	return (
		regular.sort((a, b) => {
			const [x, y] = [score(a), score(b)];
			return x[0] - y[0] || x[1] - y[1];
		})[0] ?? special
	);
}
