<script lang="ts">
	import { onMount } from 'svelte';
	import musicdrawer from '$lib/assets/canvas.png';

	const STORAGE_KEY = 'header-collapsed';

	let collapsed = $state(false);

	// Read after mount rather than at init: the server always renders the
	// header open, and starting from the same state keeps hydration clean.
	onMount(() => {
		collapsed = localStorage.getItem(STORAGE_KEY) === '1';
	});

	function toggle() {
		collapsed = !collapsed;
		localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
	}
</script>

<header class="header" class:collapsed>
	<div class="drawer" id="header-drawer" inert={collapsed}>
		<div class="content">
			<div class="logo"><img src={musicdrawer} alt="Music Drawer logo" /></div>
			<div class="title">Music Drawer</div>
		</div>
	</div>
	<button
		class="handle"
		type="button"
		onclick={toggle}
		aria-expanded={!collapsed}
		aria-controls="header-drawer"
	>
		<span class="chevron" aria-hidden="true">▲</span>
		<span>{collapsed ? 'Music Drawer' : 'hide'}</span>
	</button>
</header>

<style>
	.header {
		flex: 0 0 auto;
		/* The drawer row animates between its content's height and nothing;
		   the handle row underneath is always there to bring it back. */
		display: grid;
		grid-template-rows: 1fr auto;
		background-color: beige;
		transition: grid-template-rows 0.25s ease;
	}

	.header.collapsed {
		grid-template-rows: 0fr auto;
	}

	.drawer {
		min-height: 0;
		overflow: hidden;
	}

	.content {
		/* Equal side tracks with the title in the middle one, so the title is
		   centred on the header itself. Flex cannot do this: the logo eats width
		   first, which only ever centres the title in what is left over. */
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: clamp(0.5rem, 2vw, 2rem);
		padding: clamp(0.75rem, 3vw, 2rem);
	}

	.logo {
		display: flex;
		align-items: center;
		justify-self: start;
	}

	.logo img {
		width: clamp(140px, 40vw, 400px);
		/* Holds the logo inside its track rather than overflowing it, which is
		   what keeps the two side tracks equal -- and so the title centred. */
		max-width: 100%;
	}

	.title {
		text-align: center;
		font-size: clamp(2rem, 8vw, 6.25rem);
		line-height: 1.1;
		word-break: break-word;
	}

	.handle {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		border: none;
		border-top: 3px dashed black;
		background-color: beige;
		color: black;
		font: inherit;
		font-size: 0.9rem;
		padding: 0.25rem;
		cursor: pointer;
	}

	.handle:hover {
		background-color: #ecebc8;
	}

	.handle:focus-visible {
		outline: 3px solid black;
		outline-offset: -3px;
	}

	.chevron {
		display: inline-block;
		transition: transform 0.25s ease;
	}

	.collapsed .chevron {
		transform: rotate(180deg);
	}

	.collapsed .handle {
		border-top: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.header,
		.chevron {
			transition: none;
		}
	}

	@media (max-width: 600px) {
		.content {
			/* One track: logo above title, both centred. */
			grid-template-columns: minmax(0, 1fr);
			justify-items: center;
		}

		.logo {
			justify-self: center;
		}
	}
</style>
