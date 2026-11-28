import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { encodePuzzleId, isPlayable } from '../core/variants';
import { GAME_LOGIC } from './logic';

/**
 * A puzzle ID stands for whatever the generator makes of its seed, so a change to a generator, a
 * solver it calls or the order of its random draws silently changes the puzzle behind every
 * generated ID: shared links show another puzzle, and a device without the collection gets
 * another daily puzzle than everyone else.
 *
 * This test pins the puzzle behind a few IDs of every distinct generator setting (rule set, size,
 * difficulty and wrap; special types share the setting of a regular type except Pinwheel's
 * monthly 20×20). Types that are only announced (`comingSoon`) have no IDs yet, so they are left out. If
 * it fails, the generator changed what an ID means. When that is deliberate, treat it
 * as a migration (see docs/generators.md) and replace the hashes with the new ones.
 *
 * Keys are `<game> <type> <seed>`; values are the first 16 hex digits of the SHA-256 of the
 * generated puzzle as JSON. Seeds are picked so that big puzzles stay quick to generate.
 */
const PINNED: Record<string, string> = {
	'tetroid 6n 1': '47d6cf32cee95d4f',
	'tetroid 6n 2': '21e6c9de61d5bb04',
	'tetroid 6h 1': 'eaa6a650f88beef9',
	'tetroid 6h 2': '3d2bd60b106aaaff',
	'tetroid 8n 1': '2497ceda7b8891d9',
	'tetroid 8n 2': '02c2f80ff59b9748',
	'tetroid 8h 1': '255361e5e82a0bfa',
	'tetroid 8h 2': '0f430de03647a6e0',
	'tetroid 10n 1': 'c8c4f24c76f8b2de',
	'tetroid 10n 2': '0b66ddcdf09798c4',
	'tetroid 10h 1': '32d9fd37cccc65d3',
	'tetroid 10h 2': 'e27073ad77f0419b',
	'tetroid 15n 2': 'a257ff5a7ad1f1eb',
	'tetroid 15h 1': 'c273eeaf15afc653',
	'tetroid 20n 1': 'e6b11a5d89fa7356',
	'tetroid 20h 2': '1c5101f0ae625545',
	'pinwheel 5n 1': 'c20a0211fd80198a',
	'pinwheel 5n 2': 'd0eb8c324b46f163',
	'pinwheel 5h 1': '3444f9e8cf78fd5b',
	'pinwheel 5h 2': '93694d88a92c033f',
	'pinwheel 7n 1': 'cc8467c4018f2ca0',
	'pinwheel 7n 2': '255ac76d0438a80e',
	'pinwheel 7h 1': 'aad68387e7db34b7',
	'pinwheel 7h 2': 'ab409c7e2615b737',
	'pinwheel 10n 1': 'a508cae9592d43b3',
	'pinwheel 10n 2': '7414073d3b03ec56',
	'pinwheel 10h 1': 'eaff8db760a413ac',
	'pinwheel 10h 2': '66cd11bb267d1000',
	'pinwheel 15n 2': '33ad12789b80f42c',
	'pinwheel 15h 2': '6487a148bdb3fca8',
	'pinwheel monthly 2': '3d2f69a5bf65d337',
	'sudoku 9e 1': 'ea49061732062b79',
	'sudoku 9e 2': '1293a8b7fe55ce09',
	'sudoku 9n 1': 'f897bfeb4f3178dd',
	'sudoku 9n 2': 'f10c760c22e1a0e9',
	'sudoku 9h 1': 'b73e024a843d8de8',
	'sudoku 9h 2': '791417479cd8555d',
	'sudoku c5e 1': 'eb3291af09601a4e',
	'sudoku c5e 2': '205a4a7ab0ae315d',
	'sudoku c5n 1': 'f502b26c319dded7',
	'sudoku c5n 2': '45bb89e1891e82d3',
	'sudoku c5h 1': 'c7090f3400e0289d',
	'sudoku c5h 2': '4ebb2e675482d968',
	'sudoku c7e 1': '234117ddef4dd69e',
	'sudoku c7e 2': 'fb12f1f341f2a4cc',
	'sudoku c7n 1': '2c9cdc7373a73709',
	'sudoku c7n 2': '938fe9e0dc1b9364',
	'sudoku c7h 1': 'aa10c130db1e9c95',
	'sudoku c7h 2': '4f21ef3e32bb5e13',
	'sudoku c9e 1': 'cff57b5dd23360e5',
	'sudoku c9e 2': 'fff8fe68602f29c1',
	'sudoku c9n 1': 'dae7fd291803f970',
	'sudoku c9n 2': 'fb76d99a75b2a786',
	'sudoku c9h 1': '7c5013b70677a45c',
	'sudoku c9h 2': '6459a1f29ab946b2',
	'loop 5n 1': '809cc2688282ee29',
	'loop 5n 2': '2b2be3b66c453043',
	'loop 5h 1': 'eb66db073a0c07da',
	'loop 5h 2': '1cb13d13e6c2d549',
	'loop 7n 1': 'd0421f34c7840e6f',
	'loop 7n 2': 'f0b2ed39e5cb8e1f',
	'loop 7h 1': 'ba714946c189a79d',
	'loop 7h 2': '3a796f1fa84091e4',
	'loop 10n 1': '8e498041e97c3366',
	'loop 10n 2': 'f23a6758e357c8f3',
	'loop 10h 1': '6bb5b8f73b103d97',
	'loop 10h 2': '6233b97c22ecc0dd',
	'loop 15n 1': '46e71ebea6c528dc',
	'loop 15h 1': '50c563e39f3ce15b',
	'loop 20n 1': '798a98678dc67d86',
	'loop 20h 1': 'ab970a6a53efa8c6',
	'loop 25x30n 1': 'fce977fc4e2bf2ad',
	'loop 25x30h 1': '57425beb8e018673',
	'pipes 5n 1': '751505be14a8ae70',
	'pipes 5n 2': '24ceed6f5ace93ba',
	'pipes 5w 1': '9978ad2242b1bba1',
	'pipes 5w 2': 'fb0d2af1c7744b06',
	'pipes 7n 1': '2a0560631045c622',
	'pipes 7n 2': 'a3eac0d8fb661394',
	'pipes 7w 1': '2a14a43a14386945',
	'pipes 7w 2': 'b3b3ce27eebff623',
	'pipes 10n 1': 'e6716963f872863c',
	'pipes 10n 2': 'b60eaf6922aa5f70',
	// 10n 21 and 25n 6: the generator swaps the same two pipes back and forth until its limit,
	// then starts over with a new network.
	'pipes 10n 21': '7f897d0dc4c3b724',
	'pipes 10w 1': '68b72c41853a04a5',
	'pipes 10w 2': '9d53d2bf43f53585',
	'pipes 15n 1': '43a7be745cfff5a3',
	'pipes 15w 1': '0bd7a31e0d23273e',
	'pipes 20n 1': '362d70fd848b439e',
	'pipes 20w 1': '326161e35edbb3d1',
	'pipes 25n 1': '91bb8fd041a9e9aa',
	'pipes 25n 6': 'd189204ff77b764d',
	'pipes 25w 1': 'a51d5c592856728b',
	'bridges 7n 1': '1a5cadfdc07e234b',
	'bridges 7n 2': 'f1654dadeeabebcd',
	'bridges 7h 1': 'e0c6bdc7b9c54fce',
	'bridges 7h 2': 'f1c240551654648f',
	'bridges 10n 1': 'f3e098fe1ad04b8f',
	'bridges 10n 2': 'af632cf4137efcf2',
	'bridges 10h 1': '1ae455d6d21ebd68',
	'bridges 10h 2': '4ab012b5c0f8e806',
	'bridges 15n 1': '729d8d3056a897a2',
	'bridges 15h 1': '90c04f06116762a7',
	'bridges 20n 1': '114e28166f36140a',
	'bridges 20h 1': '06c1bc245f082f48',
	'bridges 25n 1': '29745594189939ed',
	'bridges 25h 1': 'e61763696284d1c8',
	'pixels 5n 1': 'e4ffa285153dbd57',
	'pixels 5n 2': 'e1f5c75d9130633e',
	'pixels 5h 1': 'dde0ed1bd6850824',
	'pixels 5h 2': '68d319319d602f49',
	'pixels 10n 1': '87ab97f730008d56',
	'pixels 10n 2': 'e3abed17ebab40f8',
	'pixels 10h 1': '7a33b805126a20a9',
	'pixels 10h 2': 'ff95feef524b5071',
	'pixels 15n 1': 'c123bad3b7298b3e',
	'pixels 15h 1': '9f7e1266a26d98a6',
	'pixels 20n 1': 'a542c7ea2dd804b4',
	'pixels 20h 1': '4d62577d887a855a',
	'pixels 25n 1': '6881e40fd35b23de',
	'pixels 25h 1': '4b290d921cdf8e68',
	'stars 5n 1': '1913b28e559680e7',
	'stars 5n 2': '56b8e51a4a60ab34',
	'stars 5h 1': 'b3be681b5dbcc913',
	'stars 5h 2': 'd26974e80c7a3b4a',
	'stars 6n 1': 'c2a76b47097d79ca',
	'stars 6n 2': '5c14d67329cc56cb',
	'stars 6h 1': '898388809395d2a4',
	'stars 6h 2': '5052234e4329bda5',
	'stars 8n 1': 'bd3989ee0619bd71',
	'stars 8n 2': 'cbe210cdb7b6251c',
	'stars 8h 1': 'd3ff7a43de61981f',
	'stars 8h 2': 'f866a438696bd95f',
	'stars 10n 1': '205c0f4a39e9523d',
	'stars 10n 2': '4a29bc3d16ce11e2',
	'stars 10h 1': '69a247c082e3efdd',
	'stars 10h 2': '8fbef750bea97a8f',
	'stars 14n 1': '4d278824ac629eeb',
	'stars 14h 1': 'df41d0965833e8f6'
};

const fingerprint = (puzzle: unknown) =>
	createHash('sha256').update(JSON.stringify(puzzle)).digest('hex').slice(0, 16);

describe('generated puzzle IDs', () => {
	it('pins every distinct generator setting', () => {
		const pinned = new Set(Object.keys(PINNED).map((key) => key.split(' ').slice(0, 2).join(' ')));
		for (const logic of Object.values(GAME_LOGIC)) {
			const settings = new Map<string, string>();
			for (const v of logic.variants.filter(isPlayable)) {
				const setting = `${v.mode ?? ''} ${v.width}x${v.height} ${v.difficulty} ${!!v.wrap}`;
				if (pinned.has(`${logic.id} ${v.key}`)) settings.set(setting, v.key);
				else if (!settings.has(setting)) settings.set(setting, '');
			}
			for (const [setting, key] of settings) expect(key, `${logic.id} ${setting}`).not.toBe('');
		}
	});

	// Big puzzles take a few seconds each, so these get more than the 5 s default.
	it.each(Object.entries(PINNED))(
		'keeps the puzzle of %s',
		(key, hash) => {
			const [game, variantKey, seed] = key.split(' ');
			const logic = GAME_LOGIC[game];
			const index = logic.variants.findIndex((v) => v.key === variantKey);
			const puzzle = logic.generate(logic.variants[index], Number(seed));
			const id = encodePuzzleId(index, Number(seed));
			expect(fingerprint(puzzle), `${game} #${id} changed: a generator migration?`).toBe(hash);
		},
		60_000
	);
});
