import { formatCountdown } from '../core/time';
import { nextPeriodStart, type Variant } from '../core/variants';
import de from './de';
import en, { type Dictionary } from './en';

export type Locale = 'en' | 'de';

export const LOCALES: { id: Locale; label: string }[] = [
	{ id: 'en', label: 'English' },
	{ id: 'de', label: 'Deutsch' }
];

const DICTIONARIES: Record<Locale, Dictionary> = { en, de };
const STORAGE_KEY = 'vp:locale';

export const i18n = $state({ locale: 'en' as Locale });

function isLocale(value: unknown): value is Locale {
	return value === 'en' || value === 'de';
}

/** Stored choice, else the browser language. Called once on startup in the browser. */
export function initLocale() {
	let stored: string | null = null;
	try {
		stored = localStorage.getItem(STORAGE_KEY);
	} catch {
		/* storage blocked */
	}
	const browser = navigator.languages?.find((l) => isLocale(l.slice(0, 2)))?.slice(0, 2);
	i18n.locale = isLocale(stored) ? stored : isLocale(browser) ? browser : 'en';
	document.documentElement.lang = i18n.locale;
}

export function setLocale(locale: Locale) {
	i18n.locale = locale;
	document.documentElement.lang = locale;
	try {
		localStorage.setItem(STORAGE_KEY, locale);
	} catch {
		/* storage blocked */
	}
}

function lookup(dict: unknown, key: string): unknown {
	let node = dict;
	for (const part of key.split('.')) {
		if (node == null || typeof node !== 'object') return undefined;
		node = (node as Record<string, unknown>)[part];
	}
	return node;
}

type Params = Record<string, string | number>;

/**
 * `t` for other dictionaries, such as a page's own: texts in the current language, else in
 * English, else the key.
 */
export function translator(dictionaries: Record<Locale, unknown>) {
	return (key: string, params?: Params): string => {
		const value = lookup(dictionaries[i18n.locale], key) ?? lookup(dictionaries.en, key);
		if (typeof value !== 'string') return key;
		return params ? value.replace(/\{(\w+)\}/g, (m, p) => String(params[p] ?? m)) : value;
	};
}

/** Text for a dotted key such as `game.undo`, with `{name}` placeholders filled in. */
export const t = translator(DICTIONARIES);

/** A list of texts, e.g. the rules of a game. */
export function tList(key: string): string[] {
	const value = lookup(DICTIONARIES[i18n.locale], key) ?? lookup(en, key);
	return Array.isArray(value) ? (value as string[]) : [];
}

export interface TutorialText {
	text: string;
	/** What to do on the board in this step. */
	task?: string;
	/** Feedback once the task is done. */
	done?: string;
}

/** Tutorial steps: a text each, and a task for the steps done on the board. */
export function tSteps(key: string): TutorialText[] {
	const value = lookup(DICTIONARIES[i18n.locale], key) ?? lookup(en, key);
	return Array.isArray(value) ? (value as TutorialText[]) : [];
}

/** Display name of a puzzle type, e.g. "10×10 Hard" or "Daily". */
export function variantLabel(v: Variant): string {
	if (v.special) return t(`special.${v.special}`);
	const mode = v.mode ? `${t(`mode.${v.mode}`)} ` : '';
	return `${mode}${sizeLabel(v)} ${columnLabel(variantColumn(v))}`;
}

/** The size of a puzzle type, with what the size alone does not say: "10×10 ★★". */
export const sizeLabel = (v: Variant): string =>
	`${v.width}×${v.height}${v.note ? ` ${v.note}` : ''}`;

/** The picker's column of a regular puzzle type: its difficulty, or `wrap` for one with wrap. */
export const variantColumn = (v: Variant): string => (v.wrap ? 'wrap' : v.difficulty);

/** The name of a column of the picker, e.g. "Hard" or "Wrap". */
export const columnLabel = (column: string): string =>
	column === 'wrap' ? t('wrap') : t(`difficulty.${column}`);

/**
 * When the next daily puzzle comes, e.g. "New daily puzzle in 5 h 07 min, at 02:00": it changes
 * at midnight UTC, which is a different hour in every time zone.
 */
export function nextDailyText(now = Date.now()): string {
	const next = nextPeriodStart('daily', new Date(now));
	const at = next.toLocaleTimeString(i18n.locale, { hour: '2-digit', minute: '2-digit' });
	return t('daily.next', { time: formatCountdown(next.getTime() - now), at });
}

function has(key: string): boolean {
	return typeof lookup(DICTIONARIES[i18n.locale], key) === 'string';
}

/** Name of a tool: a game-specific name, the shared one, or the module's English fallback. */
export function toolLabel(gameId: string, tool: { id: string; label: string }): string {
	if (has(`games.${gameId}.tool.${tool.id}`)) return t(`games.${gameId}.tool.${tool.id}`);
	return has(`tool.${tool.id}`) ? t(`tool.${tool.id}`) : tool.label;
}

/** What a tool does, for its tooltip; empty when the game has no hint for it. */
export function toolHint(gameId: string, toolId: string): string {
	const key = `games.${gameId}.toolHint.${toolId}`;
	return typeof lookup(en, key) === 'string' ? t(key) : '';
}

/**
 * How to play a game's board with the keyboard, with `mod` the name of the Ctrl key on this
 * device; empty for a game whose mouse text (`controlsMouse`) names its keys already.
 */
export function controlsKeys(gameId: string, mod: string): string {
	const key = `games.${gameId}.controlsKeys`;
	return typeof lookup(en, key) === 'string' ? t(key, { mod }) : '';
}

/** Keys of a setting text (`setting` or `settingHelp`): the mode's own, the game's, the shared. */
function settingKeys(kind: string, key: string, gameId?: string, mode?: string): string[] {
	const keys = [`${kind}.${key}`];
	if (gameId) keys.unshift(`games.${gameId}.${kind}.${key}`);
	if (gameId && mode) keys.unshift(`games.${gameId}.modes.${mode}.${kind}.${key}`);
	return keys;
}

/** Name of a setting, worded for the game and its mode where they need it. */
export function settingLabel(
	setting: { key: string; label: string },
	gameId?: string,
	mode?: string
): string {
	const key = settingKeys('setting', setting.key, gameId, mode).find(has);
	return key ? t(key) : setting.label;
}

/** What a setting does, worded for the game and its mode; empty when there is no text for it. */
export function settingHelp(key: string, gameId?: string, mode?: string): string {
	const found = settingKeys('settingHelp', key, gameId, mode).find(
		(k) => typeof lookup(en, k) === 'string'
	);
	return found ? t(found) : '';
}
