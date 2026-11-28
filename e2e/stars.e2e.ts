import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { STAR, type StarsPuzzle } from '../src/lib/games/stars/rules';
import { solveStars } from '../src/lib/games/stars/solver';

// The first 5×5 Normal puzzle of the bundled collection.
const bank = JSON.parse(readFileSync('static/puzzles/stars/5n/0000.json', 'utf8')).puzzles as {
	id: number;
	puzzle: StarsPuzzle;
}[];
const { id, puzzle } = bank[0];
const W = puzzle.width;
const [solution] = solveStars(puzzle, 1).solutions;
const stars = Array.from(solution.keys()).filter((c) => solution[c] === STAR);
/** A cell in the middle of the board, with all its eight neighbours. */
const MIDDLE = 2 * W + 2;

async function open(page: Page) {
	await page.addInitScript(() => localStorage.setItem('vp:puzzleSource', '"bank"'));
	await page.goto(`/stars?v=5n&id=${id}`);
	const board = page.getByRole('application', { name: 'Puzzle board' });
	await expect(board).toBeVisible({ timeout: 30_000 });
	await page.waitForLoadState('networkidle');
	const grid = (await board.locator('rect').first().boundingBox())!;
	const cell = grid.width / W;
	const at = (c: number) =>
		[grid.x + ((c % W) + 0.5) * cell, grid.y + (Math.floor(c / W) + 0.5) * cell] as const;
	return {
		board,
		click: (c: number, options?: { button: 'right' }) => page.mouse.click(...at(c), options),
		drag: async (from: number, to: number) => {
			await page.mouse.move(...at(from));
			await page.mouse.down();
			await page.mouse.move(...at(to), { steps: 10 });
			await page.mouse.up();
		},
		star: (c: number) => board.locator(`[data-star="${c}"]`),
		cross: (c: number) => board.locator(`[data-cross="${c}"]`),
		auto: (c: number) => board.locator(`[data-auto="${c}"]`)
	};
}

test('Stars is listed in early access, with its daily puzzle and no tutorial', async ({ page }) => {
	await page.goto('/');
	const card = page
		.getByRole('listitem')
		.filter({ has: page.getByRole('heading', { name: 'Stars' }) });
	await expect(card.getByText('Early access')).toBeVisible();
	await expect(card.getByRole('link', { name: 'Learn Stars' })).toHaveCount(0);
	await expect(card.getByRole('link', { name: /Daily puzzle/ })).toBeVisible();
});

test('every size is playable, named with its stars: a link to 14×14 Hard opens it', async ({
	page
}) => {
	await page.goto('/stars?v=14h');
	await expect(page.getByText(/Puzzle ID/i).first()).toBeVisible({ timeout: 30_000 });
	await expect(page).toHaveURL(/v=14h/);
	await expect(page.getByRole('application', { name: 'Puzzle board' })).toBeVisible();
	for (const name of ['5×5 ★ Normal', '8×8 ★ Hard', '10×10 ★★ Normal', '14×14 ★★★ Hard']) {
		await expect(page.getByRole('button', { name, exact: true })).toBeEnabled();
	}
	await expect(page.getByRole('button', { name: /Monthly\s*14×14 ★★★/ })).toBeEnabled();
	await expect(page.getByRole('button', { name: /Soon$/ })).toHaveCount(0);
});

test('a collection puzzle is solved by placing its stars', { tag: '@webkit' }, async ({ page }) => {
	const { board, click } = await open(page);
	await expect(page.getByText('Early access').first()).toBeVisible();
	for (const c of stars) await click(c);
	await expect(board.locator('[data-star]')).toHaveCount(stars.length);
	await expect(page.getByText(/Solved in/).first()).toBeVisible();
});

test('a click sets a star and dots around it; the right button crosses a cell out', async ({
	page
}) => {
	const { board, star, cross, auto, click } = await open(page);
	await click(MIDDLE);
	await expect(star(MIDDLE)).toHaveCount(1);
	// The cells around it get dots: no star can go there.
	await expect(board.locator('[data-auto]')).toHaveCount(8);
	await click(MIDDLE);
	await expect(star(MIDDLE)).toHaveCount(0);
	await expect(board.locator('[data-auto]')).toHaveCount(0);

	// The right button crosses instead of opening the browser's menu.
	await page.evaluate(() =>
		window.addEventListener('contextmenu', (e) => {
			(window as unknown as { menu: boolean }).menu = !e.defaultPrevented;
		})
	);
	await click(0, { button: 'right' });
	await expect(cross(0)).toHaveCount(1);
	expect(await page.evaluate(() => (window as unknown as { menu: boolean }).menu)).toBe(false);
	// A star next to it leaves the player's cross a cross, and dots the rest.
	await click(W + 1);
	await expect(cross(0)).toHaveCount(1);
	await expect(auto(1)).toHaveCount(1);

	const undo = page.getByRole('button', { name: 'Undo' }).filter({ visible: true });
	await undo.click();
	await expect(star(W + 1)).toHaveCount(0);
	await expect(board.locator('[data-auto]')).toHaveCount(0);
	await expect(cross(0)).toHaveCount(1);
});

test('a drag crosses out the empty cells on the way and leaves stars alone', async ({ page }) => {
	const { board, star, cross, click, drag } = await open(page);
	await click(MIDDLE);
	// A drag from an empty cell crosses out the empty cells of the row below the star, and
	// leaves the dots around the star as they are.
	await drag(3 * W, 3 * W + 4);
	for (const c of [3 * W, 3 * W + 4]) await expect(cross(c)).toHaveCount(1);
	for (let c = 3 * W + 1; c < 3 * W + 4; c++) {
		await expect(board.locator(`[data-auto="${c}"]`)).toHaveCount(1);
	}
	await expect(star(MIDDLE)).toHaveCount(1);
	// A drag from a star takes it away and leaves the other cells as they are.
	await drag(MIDDLE, MIDDLE + 2);
	await expect(star(MIDDLE)).toHaveCount(0);
	await expect(cross(MIDDLE + 2)).toHaveCount(0);
});

test('the keys set stars and crosses under the cursor and say what is there', async ({ page }) => {
	const { board, star, cross } = await open(page);
	const speech = page.getByTestId('board-speech');
	await board.focus();
	// The first arrow shows the cursor on the first cell.
	await page.keyboard.press('ArrowRight');
	await expect(speech).toHaveText(
		'Row 1, column 1: empty. Row: 0 of 1 stars. Column: 0 of 1 stars. Region: 0 of 1 stars'
	);
	await page.keyboard.press('Space');
	await expect(star(0)).toHaveCount(1);
	await expect(speech).toContainText('Row 1, column 1: star. Row: 1 of 1 stars (complete)');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Shift+Space');
	await expect(cross(2)).toHaveCount(1);
	await expect(speech).toContainText('Row 1, column 3: crossed out.');

	// Shift with the arrows crosses out the cells on the way when it is let go.
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.down('Shift');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.up('Shift');
	for (const c of [2 * W + 2, 2 * W + 3, 2 * W + 4]) await expect(cross(c)).toHaveCount(1);
});

test('the hint tints where to look, then points at the cells', async ({ page }) => {
	const { board } = await open(page);
	const status = page.getByRole('status');
	await page.getByRole('button', { name: 'Hint' }).click();
	await expect(status).toContainText(/Look at (row|column) \d|Look at the tinted/);
	expect(await board.locator('g.area > *').count()).toBeGreaterThan(0);
	await page.getByRole('button', { name: 'Show the step' }).click();
	await expect(status).toContainText(/So (put a star|the highlighted)/);
	expect(await board.locator('g.spotlight > *').count()).toBeGreaterThan(0);
});
