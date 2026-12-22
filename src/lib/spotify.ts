const WEB_PATH = /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]+)/;

// The `spotify:` URI the desktop app registers for, or '' when the link is
// not an open.spotify.com page it can show. Short spotify.link URLs only
// resolve by redirect, so they stay web links.
export function spotifyAppUri(href: string): string {
	try {
		const url = new URL(href);
		if (url.hostname !== 'open.spotify.com') return '';
		const match = url.pathname.match(WEB_PATH);
		return match ? `spotify:${match[1]}:${match[2]}` : '';
	} catch {
		return '';
	}
}

// Phones already hand open.spotify.com links to the app through universal
// and app links, so only mouse-driven devices need the handoff.
export function isDesktopPointer(): boolean {
	return matchMedia('(hover: hover) and (pointer: fine)').matches;
}

// How long the app gets to take focus before the web player is opened instead.
const HANDOFF_WAIT_MS = 1500;

// A page cannot ask whether an app is installed, so this tries the app's URI
// and watches for the window losing focus, which is what launching it does.
// If nothing takes focus, the app is assumed missing and the web link opens.
export function openInSpotify(appUri: string, webUrl: string) {
	let handedOff = false;
	const markHandedOff = () => {
		handedOff = true;
	};
	window.addEventListener('blur', markHandedOff);
	document.addEventListener('visibilitychange', markHandedOff);

	window.location.href = appUri;

	setTimeout(() => {
		window.removeEventListener('blur', markHandedOff);
		document.removeEventListener('visibilitychange', markHandedOff);
		if (handedOff) return;

		// Not `noopener` in the features: that makes window.open return null
		// even on success, which would hide a popup blocker. The opener is cut
		// by hand instead.
		const tab = window.open(webUrl, '_blank');
		if (tab) tab.opener = null;
		// The click's activation can be spent by the time the timer fires, and
		// a blocked popup should still get the user to the song.
		else window.location.href = webUrl;
	}, HANDOFF_WAIT_MS);
}
