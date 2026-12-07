import { expect, test, type Page } from '@playwright/test';
import { colours as palette } from '../src/lib/core/palette';

/** Click the centre of cell (r, c) of a size×size board. */
async function clickCell(page: Page, size: number, r: number, c: number) {
	const box = (await page.getByRole('application', { name: 'Puzzle board' }).boundingBox())!;
	// The board has a 3 px margin around the grid.
	const cell = (box.width - 6) / size;
	await page.mouse.click(box.x + 3 + (c + 0.5) * cell, box.y + 3 + (r + 0.5) * cell);
}

test(
	'the Sudoku tutorial can be solved with the number pad',
	{ tag: '@webkit' },
	async ({ page }) => {
		await page.goto('/sudoku');
		await expect(page).toHaveURL(/\/sudoku\/tutorial$/);
		const pad = page.getByRole('toolbar', { name: 'Number pad' });
		// Solution: 1234 / 3412 / 2143 / 4321; the empty cells and their digits.
		const moves: [number, number, number][] = [
			[0, 2, 3],
			[1, 1, 4],
			[2, 2, 4],
			[2, 3, 3],
			[3, 0, 4],
			[3, 1, 3],
			[3, 2, 2],
			[3, 3, 1]
		];
		for (const [r, c, d] of moves) {
			await clickCell(page, 4, r, c);
			await pad.getByRole('button', { name: String(d), exact: true }).click();
		}
		await expect(page.getByText('Well done!')).toBeVisible();
	}
);

test(
	'Sudoku takes digits and notes from the keyboard and keeps them',
	{ tag: '@webkit' },
	async ({ page }) => {
		await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
		await page.goto('/sudoku?v=9n');
		await expect(page.getByText(/Puzzle ID/i).first()).toBeVisible({ timeout: 30_000 });
		const board = page.getByRole('application', { name: 'Puzzle board' });

		// Find an empty cell: arrow keys walk the board from the top-left cell.
		const text = async () => (await board.locator('text').allTextContents()).join('');
		await expect(board.locator('text').first()).toBeVisible();
		const before = await text();
		await clickCell(page, 9, 0, 0);
		let entered = false;
		for (let k = 0; k < 81 && !entered; k++) {
			await page.keyboard.press('7');
			entered = (await text()) !== before;
			if (!entered) await page.keyboard.press('ArrowRight');
		}
		expect(entered).toBe(true);
		// The same digit again clears it; Shift+digits add notes.
		await page.keyboard.press('7');
		expect(await text()).toBe(before);
		await page.keyboard.press('Shift+Digit1');
		await page.keyboard.press('Shift+Digit5');
		await expect(board.locator('g.notes text')).toHaveText(['1', '5']);

		// The game is saved: notes survive a reload.
		await page.reload();
		await expect(board.locator('g.notes text')).toHaveText(['1', '5'], { timeout: 30_000 });
	}
);

test('Sudoku settings: auto notes, wrong digits, remaining counts and highlights', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem('vp:tutorialSeen:sudoku', 'true');
		const values = { autoNotes: true, markMistakes: true, highlightErrors: false };
		localStorage.setItem('vp:settings:sudoku', JSON.stringify({ values, updatedAt: 1 }));
	});
	// A fixed puzzle from the collection: a random one may give a digit only once, and then
	// selecting it highlights nothing else.
	await page.goto('/sudoku?v=9n&id=980291457');
	await expect(page.getByText(/Puzzle ID/i).first()).toBeVisible({ timeout: 30_000 });
	const board = page.getByRole('application', { name: 'Puzzle board' });

	// Auto notes: every empty cell gets its possible digits right away.
	await expect(board.locator('g.notes').first()).toBeVisible();
	const empty = await board.locator('g.notes').count();
	const given = await board.locator('text[data-cell]').count();
	expect(empty + given).toBe(81);
	// They only show: opening the game is no move, so there is nothing to undo yet.
	const undo = page.getByRole('button', { name: 'Undo' }).first();
	const redo = page.getByRole('button', { name: 'Redo' }).first();
	await expect(undo).toBeDisabled();

	// The number pad shows how often each digit is still missing.
	const pad = page.getByRole('toolbar', { name: 'Number pad' });
	const one = pad.getByRole('button', { name: '1', exact: true });
	await expect(one).toHaveAttribute('title', /^\d left$/);

	// The givens as [cell, digit], before any digit is entered.
	const givens = await board
		.locator('text[data-cell]')
		.evaluateAll((els) =>
			els.map((e) => [Number(e.getAttribute('data-cell')), e.textContent!.trim()] as const)
		);
	const givenCells = givens.map(([i]) => i);

	// Wrong digits: of the nine digits in an empty cell exactly one is not painted red.
	const cell = [...Array(81).keys()].find((i) => !givenCells.includes(i))!;
	await clickCell(page, 9, Math.floor(cell / 9), cell % 9);
	const colours: string[] = [];
	for (let d = 1; d <= 9; d++) {
		await pad.getByRole('button', { name: String(d), exact: true }).click();
		colours.push((await board.locator(`text[data-cell="${cell}"]`).getAttribute('fill'))!);
	}
	expect(colours.filter((c) => c === palette.error)).toHaveLength(8);

	// Same digit: selecting a given highlights the other cells with its digit.
	const [pick] = givens.find(([, d]) => givens.filter(([, x]) => x === d).length > 1)!;
	await clickCell(page, 9, Math.floor(pick / 9), pick % 9);
	await expect(board.locator(`rect[fill="${palette.sameDigit}"]`).first()).toBeVisible();

	// Undoing the nine digits leads back to the start, notes shown, and they can be redone.
	for (let k = 0; k < 9; k++) await undo.click();
	await expect(undo).toBeDisabled();
	await expect(board.locator('g.notes')).toHaveCount(empty);
	await expect(redo).toBeEnabled();
});

test('auto notes that a trial makes part of the game keep their colour', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('vp:tutorialSeen:sudoku', 'true');
		const values = { autoNotes: true };
		localStorage.setItem('vp:settings:sudoku', JSON.stringify({ values, updatedAt: 1 }));
	});
	await page.goto('/sudoku?v=9n&id=980291457');
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board.locator('g.notes').first()).toBeVisible({ timeout: 30_000 });
	const empty = await board.locator('g.notes').count();
	const givenCells = await board
		.locator('text[data-cell]')
		.evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-cell'))));
	const cell = [...Array(81).keys()].find((i) => !givenCells.includes(i))!;

	// A trial before the first move: its first digit makes the shown notes the player's.
	await page.getByRole('button', { name: 'Try', exact: true }).click();
	await clickCell(page, 9, Math.floor(cell / 9), cell % 9);
	const pad = page.getByRole('toolbar', { name: 'Number pad' });
	await pad.getByRole('button', { name: '1', exact: true }).click();
	await expect(board.locator(`text[data-cell="${cell}"]`)).toHaveAttribute('fill', palette.trial);
	// Only that digit is the trial's: the notes keep their colour.
	await expect(board.locator('g.notes')).toHaveCount(empty - 1);
	await expect(board.locator(`g.notes[fill="${palette.trial}"]`)).toHaveCount(0);
});

test('the Sudoku screenshot shows the whole board', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	await page.setViewportSize({ width: 1100, height: 800 });
	await page.goto('/sudoku?v=9n');
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board.locator('text').first()).toBeVisible({ timeout: 30_000 });
	const width = Number(await board.getAttribute('width'));
	await page.getByRole('button', { name: 'More actions' }).click();
	await page.getByRole('button', { name: 'Share board' }).click();
	const link = page.locator('a[href^="data:image/png"]');
	await expect(link).toBeAttached();
	const size = await link.evaluate(async (a: HTMLAnchorElement) => {
		const img = new Image();
		img.src = a.href;
		await img.decode();
		return [img.naturalWidth, img.naturalHeight];
	});
	expect(size).toEqual([width, width]);
});

test('the Sudoku card on the home page plays Sudoku or Calcudoku', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	await page.setViewportSize({ width: 320, height: 800 });
	await page.goto('/');
	const card = page
		.getByRole('listitem')
		.filter({ has: page.getByRole('heading', { name: 'Sudoku' }) });
	const sudoku = card.getByRole('link', { name: 'Play Sudoku', exact: true });
	const calc = card.getByRole('link', { name: 'Play Calcudoku', exact: true });
	await expect(sudoku).toBeVisible();
	await expect(calc).toBeVisible();
	// Each button with its type fits into the card even on the narrowest phone.
	const box = (await card.boundingBox())!;
	for (const type of [
		card.getByRole('button', { name: 'Puzzle type for Sudoku: Easy' }),
		card.getByRole('button', { name: 'Puzzle type for Calcudoku: 5×5 Easy' })
	]) {
		const b = (await type.boundingBox())!;
		expect(b.x + b.width).toBeLessThanOrEqual(box.x + box.width);
	}
	// Games without modes keep their plain "Play".
	const tetroid = page
		.getByRole('listitem')
		.filter({ has: page.getByRole('heading', { name: 'Tetroid' }) });
	await expect(tetroid.getByRole('link', { name: 'Play', exact: true })).toBeVisible();

	// It opens the first Calcudoku type, as the tutorial does when done.
	await calc.click();
	await expect(page).toHaveURL(/\/sudoku\?v=c5e$/);
	await expect(
		page.getByRole('button', { name: /Calcudoku 5×5 Easy, Puzzle types/ })
	).toBeVisible();
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board.locator('g.cages text').first()).toBeVisible({ timeout: 30_000 });
});

test('a Play button on the home page remembers the puzzle type picked in its menu', async ({
	page
}) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	await page.setViewportSize({ width: 412, height: 830 });
	await page.goto('/');
	const card = page
		.getByRole('listitem')
		.filter({ has: page.getByRole('heading', { name: 'Sudoku' }) });
	const calc = card.getByRole('link', { name: 'Play Calcudoku', exact: true });
	const type = card.getByRole('button', { name: /^Puzzle type for Calcudoku:/ });
	await expect(type).toHaveText('5×5 Easy');

	// The menu lists the Calcudoku types only, the current one marked, and no specials.
	await type.click();
	const menu = page.getByRole('dialog', { name: 'Calcudoku puzzle types' });
	await expect(menu).toBeVisible();
	await expect(menu.getByRole('button', { name: 'Calcudoku 5×5 Easy' })).toHaveAttribute(
		'aria-current',
		'true'
	);
	await expect(menu.getByRole('button', { name: /^9×9/ })).toHaveCount(0);
	await expect(menu.getByRole('button', { name: /Daily/ })).toHaveCount(0);
	// The card does not cut it off: its last row can be pressed.
	await menu.getByRole('button', { name: 'Calcudoku 9×9 Hard' }).click({ trial: true });

	// Picking only chooses: the menu closes and the button names the new type.
	await menu.getByRole('button', { name: 'Calcudoku 7×7 Hard' }).click();
	await expect(menu).toBeHidden();
	await expect(page).toHaveURL(/\/$/);
	await expect(type).toHaveText('7×7 Hard');
	await expect(calc).toHaveAttribute('href', /\/sudoku\?v=c7h$/);
	// Sudoku's own button keeps its type.
	await expect(card.getByRole('button', { name: 'Puzzle type for Sudoku: Easy' })).toBeVisible();

	// Escape closes the menu without a change.
	await type.click();
	await expect(menu).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(menu).toBeHidden();

	// Remembered: after a reload the button still plays Calcudoku 7×7 Hard.
	await page.reload();
	await expect(type).toHaveText('7×7 Hard');
	await calc.click();
	await expect(page).toHaveURL(/\/sudoku\?v=c7h$/);
	await expect(
		page.getByRole('button', { name: /Calcudoku 7×7 Hard, Puzzle types/ })
	).toBeVisible();
});

test('Calcudoku shows cages with their results and checks rows and columns', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	await page.goto('/sudoku?v=c5e');
	const board = page.getByRole('application', { name: 'Puzzle board' });
	const labels = board.locator('g.cages text');
	await expect(labels.first()).toBeVisible({ timeout: 30_000 });
	await expect(page.getByRole('button', { name: 'Calcudoku 5×5 Easy' })).toHaveAttribute(
		'aria-current',
		'true'
	);
	// Every cage shows its result, then its operation (none for a single cell).
	for (const label of await labels.allTextContents()) expect(label).toMatch(/^\d+[+−×÷]?$/);
	// No givens: the board starts empty.
	await expect(board.locator('text[data-cell]')).toHaveCount(0);

	// The same digit twice in a row is a mistake, wherever the cages are.
	await clickCell(page, 5, 0, 0);
	await page.keyboard.press('3');
	await clickCell(page, 5, 0, 4);
	await page.keyboard.press('3');
	await expect(board.locator('text[data-cell="0"]')).toHaveAttribute('fill', palette.error);
	await expect(board.locator('text[data-cell="4"]')).toHaveAttribute('fill', palette.error);
	// Not in a different row and column: there are no boxes.
	await page.keyboard.press('3');
	await clickCell(page, 5, 1, 1);
	await page.keyboard.press('3');
	await expect(board.locator('text[data-cell="6"]')).toHaveAttribute('fill', palette.entered);
});

test('a whole Calcudoku can be solved', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('vp:tutorialSeen:sudoku', 'true');
		localStorage.setItem('vp:puzzleSource', '"bank"');
	});
	// Calcudoku 5×5 Easy #513322150 from the bundled collection, and its only solution.
	await page.goto('/sudoku?v=c5e&id=513322150');
	const solution = '1254321354452315341234125';
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board.locator('g.cages text').first()).toBeVisible({ timeout: 30_000 });
	await page.waitForLoadState('networkidle');
	const shareSuccess = page.getByRole('button', { name: 'Share success' });
	const stage = page.locator('.board-stage');
	let before = null;

	for (const [i, d] of [...solution].entries()) {
		if (i === solution.length - 1) {
			// Every cell but the last: not solved yet, and nothing is marked wrong.
			await expect(board.locator(`text[fill="${palette.error}"]`)).toHaveCount(0);
			await expect(shareSuccess).toHaveCount(0);
			before = await stage.boundingBox();
		}
		await clickCell(page, 5, Math.floor(i / 5), i % 5);
		await page.keyboard.press(d);
	}
	await expect(shareSuccess).toBeVisible();
	// The number pad stays, greyed out, so the board's surface keeps its size.
	const pad = page.getByRole('toolbar', { name: 'Number pad' });
	await expect(pad.getByRole('button', { name: '1', exact: true })).toBeDisabled();
	expect(await stage.boundingBox()).toEqual(before);
	await expect(page.getByRole('status')).toContainText('Solved in');
});

test('Calcudoku digits sit in the middle of their cells, below the cage labels', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem('vp:tutorialSeen:sudoku', 'true');
		localStorage.setItem('vp:puzzleSource', '"bank"');
	});
	const board = page.getByRole('application', { name: 'Puzzle board' });
	/** Where the digit in the top left cell sits, as a share of the cell from its top. */
	const digitAt = async (size: number) => {
		await expect(board.locator('g.cages text').first()).toBeVisible({ timeout: 30_000 });
		await clickCell(page, size, 0, 0);
		await page.keyboard.press('1');
		return board.locator('text[data-cell="0"]').evaluate((text) => {
			const cell = text.previousElementSibling!;
			const top = Number(cell.getAttribute('y'));
			return (Number(text.getAttribute('y')) - top) / Number(cell.getAttribute('height'));
		});
	};

	await page.goto('/sudoku?v=c5e&id=513322150');
	expect(await digitAt(5)).toBeCloseTo(0.5, 3);

	// Small cells: the digit moves down just enough to clear the label.
	await page.setViewportSize({ width: 360, height: 800 });
	await page.goto('/sudoku?v=c9n');
	const small = await digitAt(9);
	expect(small).toBeGreaterThan(0.5);
	expect(small).toBeLessThan(0.56);
});

test('picking the digit first: the pad arms a digit, left click enters it, right click notes it', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem('vp:tutorialSeen:sudoku', 'true');
		localStorage.setItem(
			'vp:settings:sudoku',
			JSON.stringify({ values: { digitFirst: true }, updatedAt: 1 })
		);
	});
	await page.goto('/sudoku?v=9e');
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board).toBeVisible({ timeout: 30_000 });
	const pad = page.getByRole('toolbar', { name: 'Number pad' });
	const givens = await board
		.locator('text[data-cell]')
		.evaluateAll((els) => els.map((e) => Number(e.getAttribute('data-cell'))));
	const [a, b] = [...Array(81).keys()].filter((i) => !givens.includes(i));
	const at = async (i: number) => {
		const box = (await board.boundingBox())!;
		const cell = (box.width - 6) / 9;
		return {
			x: box.x + 3 + ((i % 9) + 0.5) * cell,
			y: box.y + 3 + (Math.floor(i / 9) + 0.5) * cell
		};
	};

	// No cell is selected, yet the pad works: it arms the digit.
	const five = pad.getByRole('button', { name: '5', exact: true });
	await five.click();
	await expect(five).toHaveAttribute('aria-pressed', 'true');

	let p = await at(a);
	await page.mouse.click(p.x, p.y);
	await expect(board.locator(`text[data-cell="${a}"]`)).toHaveText('5');
	p = await at(b);
	await page.mouse.click(p.x, p.y, { button: 'right' });
	await expect(board.locator(`text[data-cell="${b}"]`)).toHaveCount(0);
	await expect(board.locator('g.notes text', { hasText: '5' })).toHaveCount(1);

	// The eraser is armed the same way; clicking the digit again disarms it.
	await pad.getByRole('button', { name: 'Erase' }).click();
	await expect(five).toHaveAttribute('aria-pressed', 'false');
	p = await at(a);
	await page.mouse.click(p.x, p.y);
	await expect(board.locator(`text[data-cell="${a}"]`)).toHaveCount(0);
});

test('Space switches between digits and notes in Sudoku and Calcudoku, and the help lists it', async ({
	page
}) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	const digit = page.getByRole('button', { name: 'Digit', exact: true });
	const note = page.getByRole('button', { name: 'Note', exact: true });
	for (const variant of ['9e', 'c5e']) {
		await page.goto(`/sudoku?v=${variant}`);
		// The board takes keys once it shows the puzzle.
		const board = page.getByRole('application', { name: 'Puzzle board' });
		await expect(board.locator('text').first()).toBeVisible({ timeout: 30_000 });
		await expect(digit).toHaveAttribute('aria-pressed', 'true');
		// No cell needs to be selected.
		await page.keyboard.press('Space');
		await expect(note, variant).toHaveAttribute('aria-pressed', 'true');
		await page.keyboard.press('Space');
		await expect(digit, variant).toHaveAttribute('aria-pressed', 'true');
	}

	// A focused button keeps Space: it presses the button instead.
	await note.focus();
	await page.keyboard.press('Space');
	await expect(note).toHaveAttribute('aria-pressed', 'true');
	await page.keyboard.press('Space');
	await expect(note).toHaveAttribute('aria-pressed', 'true');

	await page.locator('body').focus();
	await page.keyboard.press('?');
	const help = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(help.locator('dt', { hasText: 'Space' })).toBeVisible();
	await expect(help.getByText('Switch between Digit and Note')).toBeVisible();
});

test('a button clicked with the mouse leaves Space to the board', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('vp:tutorialSeen:sudoku', 'true'));
	await page.goto('/sudoku?v=c5e');
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board.locator('text').first()).toBeVisible({ timeout: 30_000 });
	await page.waitForLoadState('networkidle');
	const digit = page.getByRole('button', { name: 'Digit', exact: true });
	const note = page.getByRole('button', { name: 'Note', exact: true });

	// Chrome and Firefox focus a clicked button: Space pressed it again instead of switching.
	await note.click();
	await expect(note).toHaveAttribute('aria-pressed', 'true');
	await page.keyboard.press('Space');
	await expect(digit).toHaveAttribute('aria-pressed', 'true');
	await page.keyboard.press('Space');
	await expect(note).toHaveAttribute('aria-pressed', 'true');
	await digit.click();

	// Undo, which repeats on Space and Enter while it has the focus.
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Digit1');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Digit2');
	await expect(board.locator('text[data-cell="1"]')).toHaveText('2');
	await page.getByRole('button', { name: 'Undo' }).first().click();
	await expect(board.locator('text[data-cell="1"]')).toHaveCount(0);
	await page.keyboard.press('Space');
	await expect(note).toHaveAttribute('aria-pressed', 'true');
	await expect(board.locator('text[data-cell="0"]')).toHaveText('1');
});
