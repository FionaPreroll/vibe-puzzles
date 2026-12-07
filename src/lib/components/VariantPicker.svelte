<script lang="ts">
	import { getStats } from '../client/stats';
	import type { AnyGame } from '../games';
	import { periodKey, type Variant } from '../core/variants';
	import {
		columnLabel,
		nextDailyText,
		sizeLabel,
		t,
		variantColumn,
		variantLabel
	} from '../i18n/index.svelte';

	/**
	 * Puzzle types as a size × difficulty table (one per rule set, e.g. Calcudoku in Sudoku; types
	 * with wrap get a column of their own) plus the specials with their status. `only` keeps the
	 * table of one rule set ('' for the game's main one) and leaves out the specials, as the home
	 * page's Play menus do.
	 */
	let {
		game,
		current,
		onpick,
		only
	}: { game: AnyGame; current: string; onpick: (key: string) => void; only?: string } = $props();

	const regular = $derived(
		game.variants.filter((v) => !v.special && (only === undefined || (v.mode ?? '') === only))
	);
	const specials = $derived(only === undefined ? game.variants.filter((v) => v.special) : []);
	const modes = $derived([...new Set(regular.map((v) => v.mode ?? ''))]);
	const columns = $derived([...new Set(regular.map(variantColumn))]);
	const sizesOf = (mode: string) => [
		...new Set(regular.filter((v) => (v.mode ?? '') === mode).map(sizeLabel))
	];

	function find(mode: string, size: string, column: string) {
		return regular.find(
			(v) => (v.mode ?? '') === mode && sizeLabel(v) === size && variantColumn(v) === column
		);
	}

	/** For the countdown to the next daily puzzle, and the ticks of a new period. */
	let now = $state(Date.now());

	/** Follows the statistics: a solve ticks its type at once. */
	function marker(v: Variant) {
		const stats = getStats(game.id, v.key);
		if (v.special) return stats.lastPeriod === periodKey(v.special, new Date(now)) ? '✓' : '';
		return stats.streak >= 100 ? '★' : '';
	}

	$effect(() => {
		const tick = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(tick);
	});

	const cell =
		'w-full rounded-md px-2 py-1.5 text-sm hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-indigo-500';
	const active =
		'bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300';
</script>

<!-- A type that is only announced: greyed out, with "Soon" instead of its marker. Screen
     readers hear the size too, before what the button shows ("15×15 Normal Soon"). -->
{#snippet soon(v: Variant, name: string, size = '')}
	<button
		class="{cell} cursor-not-allowed text-stone-400 hover:bg-transparent dark:text-stone-500 dark:hover:bg-transparent"
		title={t('game.comingSoonTitle', { variant: variantLabel(v) })}
		disabled
	>
		{#if size}<span class="sr-only">{size} </span>{/if}{name}
		<span class="block text-[10px] leading-3 uppercase">{t('game.comingSoon')}</span>
	</button>
{/snippet}

{#each modes as mode (mode)}
	{#if mode && only === undefined}<h3 class="section-title mt-3">{t(`mode.${mode}`)}</h3>{/if}
	<table class="w-full table-fixed text-center">
		<tbody>
			{#each sizesOf(mode) as size (size)}
				<tr>
					<th class="py-0.5 text-left text-sm font-medium tabular-nums">{size}</th>
					{#each columns as d (d)}
						{@const v = find(mode, size, d)}
						<td class="p-0.5">
							{#if v?.comingSoon}
								{@render soon(v, columnLabel(d), size)}
							{:else if v}
								<button
									class="{cell} {v.key === current ? active : ''}"
									aria-label={variantLabel(v)}
									aria-current={v.key === current ? 'true' : undefined}
									onclick={() => onpick(v.key)}
								>
									{columnLabel(d)}<span class="ml-1 text-amber-500">{marker(v)}</span>
								</button>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
{/each}

{#if specials.length}
	<h3 class="section-title mt-3">{t('game.specials')}</h3>
	<ul class="mt-1 grid grid-cols-3 gap-1">
		{#each specials as v (v.key)}
			{@const done = marker(v)}
			<li>
				{#if v.comingSoon}
					{@render soon(v, t(`specialShort.${v.special}`))}
				{:else}
					<!-- Named by what it shows, the size and tick included; the long name is its tooltip. -->
					<button
						class="{cell} {v.key === current ? active : ''}"
						title={variantLabel(v)}
						aria-current={v.key === current ? 'true' : undefined}
						onclick={() => onpick(v.key)}
					>
						{t(`specialShort.${v.special}`)}
						<span class="block text-xs text-stone-500 dark:text-stone-400"
							>{sizeLabel(v)}{v.wrap ? ` ${t('wrap')}` : ''}
							{#if done}<span class="text-emerald-600 dark:text-emerald-400">{done}</span
								>{/if}</span
						>
					</button>
				{/if}
			</li>
		{/each}
	</ul>
	{#if specials.some((v) => v.special === 'daily' && !v.comingSoon)}
		<p class="mt-1 text-xs text-stone-500 dark:text-stone-400">{nextDailyText(now)}</p>
	{/if}
{/if}
