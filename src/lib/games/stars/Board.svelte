<script lang="ts">
	import { boardPad, celebrationFills, coordinateLabels, labelFontSize } from '../../core/grid';
	import { colours } from '../../core/palette';
	import type { BoardProps, KeyPress } from '../../core/types';
	import { boardInput, interpolate, touchAction, type BoardPoint } from '../../client/boardInput';
	import { KeyCursor } from '../../client/keyCursor.svelte';
	import BoardSpeech from '../../components/game/BoardSpeech.svelte';
	import Spotlight, { spotlightWidth } from '../../components/game/Spotlight.svelte';
	import { t } from '../../i18n/index.svelte';
	import { applyStroke, extendStroke, startStroke, type Stroke } from './input';
	import {
		analyze,
		CROSS,
		EMPTY,
		STAR,
		unitCells,
		type StarsPuzzle,
		type StarsState
	} from './rules';
	import type { StarsSettingKey } from './settings';
	import { sayCell } from './speech';

	let {
		puzzle,
		state: board,
		settings,
		tool,
		cellSize,
		readonly,
		lastChange,
		blank = false,
		keys,
		celebrate = false,
		touchMode,
		onmove,
		spotlight,
		mistake,
		area,
		trial
	}: BoardProps<StarsPuzzle, StarsState, StarsSettingKey> = $props();

	const w = $derived(puzzle.width);
	const h = $derived(puzzle.height);
	const pad = $derived(boardPad(cellSize, settings.showCoordinates && !blank, 3));
	const width = $derived(w * cellSize + 2 * pad);
	const height = $derived(h * cellSize + 2 * pad);
	const errorColour = $derived(settings.blueErrors ? colours.blueError : colours.error);
	const errorFill = $derived(settings.blueErrors ? colours.blueErrorFill : colours.errorFill);
	/** Hint outlines: as thick as `Spotlight` draws them, inset from the cell's edges. */
	const spotWidth = $derived(spotlightWidth(cellSize));
	const spotInset = $derived(Math.max(4, spotWidth));
	const units = $derived(unitCells(puzzle));

	// ---- Moves --------------------------------------------------------------------------------

	/** A move under way, from the pointer or the keys, previewed until it is let go. */
	let pending = $state.raw<Stroke | null>(null);

	/** The board with the move under way applied; nothing marked for printing. */
	const shown = $derived.by((): StarsState => {
		if (blank) return { cells: board.cells.map(() => EMPTY), auto: board.auto.map(() => 0) };
		return pending ? applyStroke(board, pending).state : board;
	});
	const a = $derived(analyze(puzzle, shown.cells));

	function cellAt(p: BoardPoint): number {
		const c = Math.min(w - 1, Math.max(0, Math.floor(p.x)));
		const r = Math.min(h - 1, Math.max(0, Math.floor(p.y)));
		return r * w + c;
	}

	function begin(cell: number, inverse: boolean) {
		if (readonly) return;
		pending = startStroke(board.cells, tool, cell, inverse);
	}

	function extend(cell: number) {
		if (pending) pending = extendStroke(pending, cell);
	}

	function commit() {
		const p = pending;
		pending = null;
		if (!p) return;
		const { state, changed } = applyStroke(board, p);
		if (changed.length) onmove(state, changed.map(String));
	}

	/** Inside a corner triangle with legs of a third of the cell: a drag there skips the cell. */
	function inCorner(p: BoardPoint) {
		const u = p.x - Math.floor(p.x);
		const v = p.y - Math.floor(p.y);
		const third = 1 / 3;
		return u + v < third || 1 - u + v < third || u + 1 - v < third || 2 - u - v < third;
	}

	const input = boardInput(
		{
			start(p, how) {
				if (!how.touch) keyCursor.hide();
				begin(cellAt(p), how.inverse);
			},
			drag(to, from) {
				if (!pending) return;
				for (const p of interpolate(from, to, 4)) {
					if (p.x < 0 || p.y < 0 || p.x >= w || p.y >= h || inCorner(p)) continue;
					extend(cellAt(p));
				}
			},
			end: commit,
			cancel: () => (pending = null)
		},
		{
			layout: () => ({ width, pad, cellSize }),
			touchMode: () => touchMode,
			enabled: (touch) => !blank && !(touch && readonly)
		}
	);

	// Keyboard: a cursor on the cells. Ctrl/Cmd or Shift with the arrows marks the cells on the way,
	// from the one the cursor leaves (Shift the opposite mark), when the key goes up.
	const keyCursor = new KeyCursor<number>({
		first: () => 0,
		step(at, rows, cols) {
			const r = Math.floor(at / w) + rows;
			const c = (at % w) + cols;
			return r < 0 || r >= h || c < 0 || c >= w ? null : r * w + c;
		},
		shiftDraws: true,
		begin(from, key) {
			if (pending || readonly) return false;
			begin(from, key === 'shift');
			return true;
		},
		extend: (_, to) => extend(to),
		commit,
		cancel: () => (pending = null),
		press(at) {
			begin(at, false);
			commit();
		}
	});
	const cursor = $derived(keyCursor.at);
	/** For screen readers: the cell under the cursor, with the stars of its row, column and region. */
	const speech = $derived(
		keys && cursor != null && !blank
			? sayCell(puzzle, shown.cells, a, cursor, { errors: !!settings.highlightErrors })
			: ''
	);
	const speechId = $props.id();

	$effect(() =>
		keys?.({
			keydown(e: KeyPress) {
				if (blank) return false;
				const at = keyCursor.at;
				const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
				if (at != null && plain && e.key === ' ' && e.shiftKey) {
					e.preventDefault();
					begin(at, true);
					commit();
					return true;
				}
				return keyCursor.keydown(e);
			},
			keyup: (e: KeyPress) => keyCursor.keyup(e),
			blur: () => keyCursor.blur()
		})
	);

	// ---- Drawing ------------------------------------------------------------------------------

	const px = (col: number) => pad + col * cellSize;
	const py = (row: number) => pad + row * cellSize;

	/** The borders between regions, as one path. */
	const borders = $derived.by(() => {
		const segs: string[] = [];
		for (let r = 0; r < h; r++) {
			for (let c = 0; c < w; c++) {
				const i = r * w + c;
				if (c < w - 1 && puzzle.regions[i] !== puzzle.regions[i + 1]) {
					segs.push(`M${px(c + 1)} ${py(r)}v${cellSize}`);
				}
				if (r < h - 1 && puzzle.regions[i] !== puzzle.regions[i + w]) {
					segs.push(`M${px(c)} ${py(r + 1)}h${cellSize}`);
				}
			}
		}
		return segs.join('');
	});

	/** Cells of the rows, columns and regions that surely break the rules, tinted in red. */
	const wrongCells = $derived.by(() => {
		const out = new Set<number>();
		if (blank || !settings.highlightErrors) return out;
		a.wrong.forEach((wrong, u) => {
			if (wrong) for (const c of units[u]) out.add(c);
		});
		return out;
	});

	/** A five-pointed star around the middle of a cell. */
	function starPath(cell: number): string {
		const cx = px((cell % w) + 0.5);
		const cy = py(Math.floor(cell / w) + 0.5);
		const outer = cellSize * 0.4;
		const inner = outer * 0.42;
		const points: string[] = [];
		for (let k = 0; k < 10; k++) {
			const angle = -Math.PI / 2 + (k * Math.PI) / 5;
			const r = k % 2 ? inner : outer;
			points.push(
				`${(cx + r * Math.cos(angle)).toFixed(2)} ${(cy + r * Math.sin(angle)).toFixed(2)}`
			);
		}
		return `M${points.join('L')}Z`;
	}

	function starFill(cell: number) {
		if (settings.highlightErrors && a.touches[cell]) return errorColour;
		return trial?.has(String(cell)) ? colours.trial : colours.line;
	}

	/** Win animation: every region in its own colour for a moment. */
	const celebration = $derived(celebrate && !blank ? celebrationFills(puzzle.regions, w, h) : null);
</script>

<!-- Only the svg itself is hit: a touch keeps its target even when the shape under the finger
     is redrawn mid-drag (a removed target would swallow the rest of the gesture). The board the
     keys play is an application to screen readers, which then hand it the arrow keys; Tab brings
     the focus to it. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<svg
	{width}
	{height}
	viewBox="0 0 {width} {height}"
	class="board-focus block touch-manipulation select-none [&_*]:pointer-events-none"
	style:touch-action={touchAction(touchMode)}
	role="application"
	tabindex={keys ? 0 : -1}
	aria-label={t('game.board')}
	aria-describedby={keys ? speechId : undefined}
	{@attach input}
>
	<rect x={px(0)} y={py(0)} width={w * cellSize} height={h * cellSize} fill={colours.surface} />

	{#if wrongCells.size}
		<g fill={errorFill} aria-hidden="true">
			{#each [...wrongCells] as cell (cell)}
				<rect x={px(cell % w)} y={py(Math.floor(cell / w))} width={cellSize} height={cellSize} />
			{/each}
		</g>
	{/if}

	{#if celebration}
		<g class="celebrate-regions" aria-hidden="true">
			{#each celebration as fill, i (i)}
				<rect x={px(i % w)} y={py(Math.floor(i / w))} width={cellSize} height={cellSize} {fill} />
			{/each}
		</g>
	{/if}

	{#if area?.size && !blank}
		<g class="area" fill={colours.cursor} fill-opacity="0.2" aria-hidden="true">
			{#each [...area] as key (key)}
				{@const cell = Number(key)}
				<rect x={px(cell % w)} y={py(Math.floor(cell / w))} width={cellSize} height={cellSize} />
			{/each}
		</g>
	{/if}

	<!-- Thin cell lines, region borders and the frame -->
	<g stroke={colours.gridLine} stroke-width="1" opacity="0.55" aria-hidden="true">
		{#each { length: w - 1 } as _, c (c)}
			<line x1={px(c + 1)} y1={py(0)} x2={px(c + 1)} y2={py(h)} />
		{/each}
		{#each { length: h - 1 } as _, r (r)}
			<line x1={px(0)} y1={py(r + 1)} x2={px(w)} y2={py(r + 1)} />
		{/each}
	</g>
	<path d={borders} stroke={colours.line} stroke-width="2.5" stroke-linecap="square" fill="none" />
	<rect
		x={px(0)}
		y={py(0)}
		width={w * cellSize}
		height={h * cellSize}
		fill="none"
		stroke={colours.line}
		stroke-width="3"
	/>

	<!-- Stars, crosses, and the crosses the helpers set as dots -->
	{#if !blank}
		{#each shown.cells as m, cell (cell)}
			{@const x = px(cell % w) + cellSize / 2}
			{@const y = py(Math.floor(cell / w)) + cellSize / 2}
			{@const inTrial = trial?.has(String(cell))}
			{#if m === STAR}
				<path data-star={cell} d={starPath(cell)} fill={starFill(cell)} />
			{:else if m === CROSS && shown.auto[cell]}
				<circle
					data-auto={cell}
					cx={x}
					cy={y}
					r={Math.max(1.5, cellSize * 0.07)}
					fill={inTrial ? colours.trial : colours.dot}
				/>
			{:else if m === CROSS}
				{@const s = cellSize * 0.18}
				<path
					data-cross={cell}
					d="M{x - s} {y - s}l{2 * s} {2 * s}m0 {-2 * s}l{-2 * s} {2 * s}"
					stroke={inTrial ? colours.trial : colours.cross}
					stroke-width={Math.max(1.5, cellSize * 0.06)}
					stroke-linecap="round"
				/>
			{/if}
		{/each}
	{/if}

	{#if !blank && settings.highlightLastChange}
		<g fill="none" stroke={colours.recent} stroke-width="1.5">
			{#each [...lastChange] as key (key)}
				{@const cell = Number(key)}
				<rect
					x={px(cell % w) + 2.5}
					y={py(Math.floor(cell / w)) + 2.5}
					width={cellSize - 5}
					height={cellSize - 5}
				/>
			{/each}
		</g>
	{/if}

	{#if spotlight?.size && !blank}
		<Spotlight
			{cellSize}
			colour={mistake ? errorColour : colours.cursor}
			background={colours.surface}
			{mistake}
		>
			{#each [...spotlight] as key (key)}
				{@const cell = Number(key)}
				<rect
					x={px(cell % w) + spotInset}
					y={py(Math.floor(cell / w)) + spotInset}
					width={cellSize - 2 * spotInset}
					height={cellSize - 2 * spotInset}
					rx={spotWidth * 1.5}
				/>
			{/each}
		</Spotlight>
	{/if}

	{#if cursor != null && !blank}
		<rect
			x={px(cursor % w) + 1.5}
			y={py(Math.floor(cursor / w)) + 1.5}
			width={cellSize - 3}
			height={cellSize - 3}
			fill="none"
			stroke={colours.cursor}
			stroke-width="3"
			rx="3"
		/>
	{/if}

	{#if settings.showCoordinates && !blank}
		<g
			fill={colours.label}
			font-size={labelFontSize(pad)}
			text-anchor="middle"
			dominant-baseline="central"
		>
			{#each coordinateLabels(w, h, cellSize, pad) as label, k (k)}
				<text x={label.x} y={label.y}>{label.text}</text>
			{/each}
		</g>
	{/if}
</svg>
{#if keys}
	<BoardSpeech id={speechId} game="stars" text={speech} />
{/if}
