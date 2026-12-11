import { defaultLocale, getDictionary, isLocale } from "../i18n";
import { eventPhase, msUntilNextPhase, type PhaseTimes } from "../lib/event-phase";
import { localScheduleFor } from "../lib/event-presentation";

// setTimeout overflows and fires at once past 2^31 - 1 ms (about 24.8 days).
const MAX_TIMEOUT = 2 ** 31 - 1;

function readTimes(card: HTMLElement): PhaseTimes | undefined {
	const start = new Date(card.dataset.start ?? "");
	const end = new Date(card.dataset.end ?? "");
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return undefined;
	return card.dataset.hasReplay === "true" ? { start, end, replay: true } : { start, end };
}

function keepPhaseCurrent(card: HTMLElement, times: PhaseTimes): void {
	const now = new Date();
	card.dataset.phase = eventPhase(times, now);
	const wait = msUntilNextPhase(times, now);
	if (wait !== undefined && wait < MAX_TIMEOUT) {
		setTimeout(() => keepPhaseCurrent(card, times), wait + 1_000);
	}
}

function showLocalTime(card: HTMLElement, times: PhaseTimes): void {
	const target = card.querySelector<HTMLElement>("[data-local-time]");
	const timeZone = card.dataset.timeZone;
	if (!target || !timeZone) return;
	const lang = document.documentElement.lang;
	const t = getDictionary(isLocale(lang) ? lang : defaultLocale);
	const visitorTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	const text = localScheduleFor({ ...times, timeZone }, visitorTimeZone, t.event);
	if (text) {
		target.textContent = text;
		target.hidden = false;
	}
}

export function enhanceEventCards(root: ParentNode): void {
	for (const card of root.querySelectorAll<HTMLElement>("[data-event-card]")) {
		const times = readTimes(card);
		if (!times) continue;
		keepPhaseCurrent(card, times);
		showLocalTime(card, times);
	}
}
