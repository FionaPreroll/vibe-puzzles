import { isPlayable, type Variant } from '../core/variants';
import { load, save } from './storage';
import { playTypeKey } from './storageKeys';

/**
 * The puzzle types a Play button on the home page can open: the regular, playable types of the
 * game's main rules (`mode` left out) or of one of its modes.
 */
export function playTypes(variants: Variant[], mode?: string): Variant[] {
	return variants.filter((v) => !v.special && v.mode === mode && isPlayable(v));
}

/**
 * The type the Play button opens: the one picked in its menu, while it is still one of
 * `playTypes`, otherwise the first of them.
 */
export function playType(game: string, variants: Variant[], mode?: string): Variant | undefined {
	const types = playTypes(variants, mode);
	const picked = load<string | null>(playTypeKey(game, mode), null);
	return types.find((v) => v.key === picked) ?? types[0];
}

export function savePlayType(game: string, variant: Variant) {
	save(playTypeKey(game, variant.mode), variant.key);
}
