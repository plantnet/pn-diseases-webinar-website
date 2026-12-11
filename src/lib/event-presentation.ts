import type { Dictionary } from "../i18n/dictionary";
import type { CalendarEvent } from "./calendar";
import { formatUtcOffset, toWallClock, utcOffsetMinutes } from "./datetime";
import type { WebinarEvent } from "./event";
import type { ShareImageContent } from "./share-image";

export interface Schedule {
	date: string;
	time: string;
	timeZone: string;
}

export function scheduleFor(event: WebinarEvent, t: Dictionary["event"]): Schedule {
	const start = toWallClock(event.start, event.timeZone, t.intlLocale);
	const end = toWallClock(event.end, event.timeZone, t.intlLocale);
	return {
		date: start.date,
		time: t.timeRange(t.time(start.hours, start.minutes), t.time(end.hours, end.minutes)),
		timeZone: t.timeZone(formatUtcOffset(utcOffsetMinutes(event.start, event.timeZone))),
	};
}

/**
 * The event's time range in the visitor's time zone, or undefined when it reads the same as in
 * the event's own time zone.
 */
export function localScheduleFor(
	event: Pick<WebinarEvent, "start" | "end" | "timeZone">,
	visitorTimeZone: string,
	t: Dictionary["event"],
): string | undefined {
	const visitorOffset = utcOffsetMinutes(event.start, visitorTimeZone);
	if (visitorOffset === utcOffsetMinutes(event.start, event.timeZone)) return undefined;
	const start = toWallClock(event.start, visitorTimeZone, t.intlLocale);
	const end = toWallClock(event.end, visitorTimeZone, t.intlLocale);
	const eventDate = toWallClock(event.start, event.timeZone, t.intlLocale).date;
	return t.localTime(
		t.timeRange(t.time(start.hours, start.minutes), t.time(end.hours, end.minutes)),
		formatUtcOffset(visitorOffset),
		start.date === eventDate ? undefined : start.date,
	);
}

export function shareImageContentFor(
	event: WebinarEvent,
	t: Pick<Dictionary, "hero" | "event">,
): ShareImageContent {
	const schedule = scheduleFor(event, t.event);
	return {
		heading: t.hero.heading,
		date: schedule.date,
		time: schedule.time,
		timeZone: schedule.timeZone,
		format: t.event.format,
	};
}

/** The share image's alt text: what it says, in one line. */
export function shareImageAlt(content: ShareImageContent): string {
	return `${content.heading} — ${content.date}, ${content.time}, ${content.timeZone}. ${content.format}.`;
}

export function calendarEventFor(
	event: WebinarEvent,
	t: Dictionary["event"],
	pageUrl: string,
): CalendarEvent {
	const startStamp = event.start.toISOString().replace(/[-:]|\.\d{3}/g, "");
	return {
		uid: `${startStamp}-diseases-webinar@plantnet.org`,
		title: t.calendarTitle,
		description: t.calendarDescription(pageUrl),
		location: t.calendarLocation,
		url: pageUrl,
		start: event.start,
		end: event.end,
	};
}
