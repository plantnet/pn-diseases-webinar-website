import type { APIRoute } from "astro";
import { event } from "../config/event";
import { defaultLocale, getDictionary } from "../i18n";
import { toIcs } from "../lib/calendar";
import { calendarEventFor } from "../lib/event-presentation";
import { absoluteUrl } from "../lib/url";

export const GET: APIRoute = ({ site }) => {
	const t = getDictionary(defaultLocale);
	const calendarEvent = calendarEventFor(event, t.event, absoluteUrl("", site));
	return new Response(toIcs(calendarEvent, new Date()), {
		headers: { "Content-Type": "text/calendar; charset=utf-8" },
	});
};
