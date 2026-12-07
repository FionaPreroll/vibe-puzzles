<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { playType, playTypes, savePlayType } from '../client/playType';
	import type { Variant } from '../core/variants';
	import type { AnyGame } from '../games';
	import { columnLabel, sizeLabel, t, variantColumn } from '../i18n/index.svelte';
	import VariantPicker from './VariantPicker.svelte';

	/**
	 * A Play button on the home page, split in two: the link plays the puzzle type shown beside it,
	 * and that part opens a menu of the types (sizes × difficulties) to pick another one, which is
	 * remembered (`playType.ts`). One per rule set: the game's own (`mode` left out) or a mode's,
	 * such as Calcudoku in Sudoku.
	 */
	let { game, mode, text }: { game: AnyGame; mode?: string; text: string } = $props();

	const uid = $props.id();
	const types = $derived(playTypes(game.variants, mode));
	/** Read once mounted: the prerendered page shows the first type. */
	let picked = $state<Variant>();
	const current = $derived(picked ?? types[0]);
	/** "7×7 Hard"; just "Hard" where all types have one size, as Sudoku's. */
	const short = $derived(
		new Set(types.map(sizeLabel)).size > 1
			? `${sizeLabel(current)} ${columnLabel(variantColumn(current))}`
			: columnLabel(variantColumn(current))
	);
	const name = $derived(mode ? t(`mode.${mode}`) : game.name);

	let anchor: HTMLElement | undefined = $state();
	let menu: HTMLElement | undefined = $state();

	onMount(() => {
		picked = playType(game.id, game.variants, mode);
	});

	function pick(key: string) {
		const v = types.find((x) => x.key === key);
		if (v) {
			picked = v;
			savePlayType(game.id, v);
		}
		menu?.hidePopover();
	}

	/**
	 * The menu sits in the top layer, where the card cannot clip it: below the button, its left
	 * edge on the button's, kept on the screen. Placed before it shows, from its width in CSS.
	 */
	function place(node: HTMLElement) {
		function onbeforetoggle(e: Event) {
			if ((e as ToggleEvent).newState !== 'open' || !anchor) return;
			const box = anchor.getBoundingClientRect();
			const screen = document.documentElement.clientWidth;
			const width = Math.min(288, screen - 32);
			const left = Math.max(16, Math.min(box.left, screen - width - 16));
			node.style.width = `${width}px`;
			node.style.left = `${left + scrollX}px`;
			node.style.top = `${box.bottom + 6 + scrollY}px`;
		}
		function ontoggle(e: Event) {
			if ((e as ToggleEvent).newState !== 'open') return;
			node.querySelector<HTMLElement>('[aria-current="true"]')?.focus();
			node.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
		}
		// A turned phone or a resized window would leave the menu beside its button.
		const onresize = () => node.matches(':popover-open') && node.hidePopover();
		node.addEventListener('beforetoggle', onbeforetoggle);
		node.addEventListener('toggle', ontoggle);
		window.addEventListener('resize', onresize);
		return () => {
			node.removeEventListener('beforetoggle', onbeforetoggle);
			node.removeEventListener('toggle', ontoggle);
			window.removeEventListener('resize', onresize);
		};
	}
</script>

<!-- One button with two parts, so that each look's button style (round, glowing, …) holds for
     the whole; the parts only tint on hover. -->
<span class="btn btn-primary gap-0 p-0" bind:this={anchor}>
	<a
		class="rounded-l-[inherit] py-1.5 pr-2.5 pl-3 hover:bg-black/10 dark:hover:bg-white/10"
		href={`${resolve('/[game]', { game: game.id })}?v=${current.key}`}>{text}</a
	>
	<span class="w-px self-stretch bg-current opacity-30" aria-hidden="true"></span>
	<button
		class="flex items-center gap-1 rounded-r-[inherit] py-1.5 pr-2 pl-2 font-normal hover:bg-black/10 dark:hover:bg-white/10"
		aria-label={t('home.playType', { game: name, variant: short })}
		title={t('home.playType', { game: name, variant: short })}
		aria-haspopup="dialog"
		popovertarget="{uid}-menu"
		>{short}<svg viewBox="0 0 12 12" class="size-3" aria-hidden="true"
			><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" /></svg
		></button
	>
</span>
<div
	id="{uid}-menu"
	popover="auto"
	role="dialog"
	class="popover absolute inset-auto m-0 text-inherit"
	aria-label={t('home.playTypes', { game: name })}
	bind:this={menu}
	{@attach place}
>
	<p class="section-title">{t('home.playTypes', { game: name })}</p>
	<VariantPicker {game} current={current.key} onpick={pick} only={mode ?? ''} />
</div>
