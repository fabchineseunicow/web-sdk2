import { locales } from 'config-lingui';
import { page } from '$app/state';

export type Language = (typeof locales)[number];

export type Key =
	| 'sessionID'
	| 'rgs_url'
	| 'rgsUrl'
	| 'lang'
	| 'language'
	| 'currency'
	| 'device'
	| 'deviceType'
	| 'social'
	| 'demo'
	| 'replay'
	| 'amount'
	| 'game'
	| 'mode'
	| 'version'
	| 'math'
	| 'front'
	| 'event'
	| 'eventId'
	| 'gameId'
	| 'game_id'
	| 'gameID'
	| 'team';

const VALID_LOCALES = locales as readonly string[];
const DEFAULT_REPLAY_RGS = 'rgsd.engine.io';

const mergedSearchParams = () => {
	const merged = new URLSearchParams();

	const add = (search: string | undefined | null) => {
		if (!search) return;
		new URLSearchParams(search).forEach((value, key) => {
			if (value && !merged.get(key)) merged.set(key, value);
		});
	};

	if (typeof window !== 'undefined') {
		add(window.location.search);
		try {
			if (window.parent && window.parent !== window) add(window.parent.location.search);
		} catch {
			// cross-origin parent
		}
		try {
			if (window.top && window.top !== window) add(window.top.location.search);
		} catch {
			// cross-origin top
		}
		try {
			if (document.referrer) add(new URL(document.referrer).search);
		} catch {
			// invalid referrer
		}
	}

	add(page.url.search);
	return merged;
};

const firstParam = (...keys: string[]) => {
	const params = mergedSearchParams();
	for (const key of keys) {
		const value = params.get(key);
		if (value) return value;
	}
	return '';
};

const social = () => firstParam('social') === 'true';

const lang = () => {
	if (social()) return 'en';
	const raw = firstParam('lang', 'language') === 'br' ? 'pt' : firstParam('lang', 'language');
	if (raw && VALID_LOCALES.includes(raw)) return raw as Language;
	return 'en';
};

const sessionID = () => firstParam('sessionID');
const replay = () => firstParam('replay')?.toLowerCase() === 'true';
const rgsUrl = () => firstParam('rgs_url', 'rgsUrl') || (replay() ? DEFAULT_REPLAY_RGS : '');
const currency = () => firstParam('currency');
const amount = () => Number(firstParam('amount')) || 0;
const game = () => firstParam('game', 'gameId', 'game_id', 'gameID');
const version = () => firstParam('version', 'math');
const mode = () => firstParam('mode');
const event = () => firstParam('event', 'eventId');
const team = () => firstParam('team');

export const stateUrlDerived = {
	lang,
	sessionID,
	rgsUrl,
	social,
	currency,
	replay,
	amount,
	game,
	mode,
	version,
	event,
	team,
};
