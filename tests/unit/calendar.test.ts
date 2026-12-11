import { describe, expect, it } from "vitest";
import {
	type CalendarEvent,
	googleCalendarUrl,
	outlookCalendarUrl,
	toIcs,
} from "../../src/lib/calendar";

const event: CalendarEvent = {
	uid: "20270128T130000Z-diseases-webinar@plantnet.org",
	title: "Webinaire Pl@ntNet : maladies, ravageurs; carences",
	description: "Inscription : https://example.org/\nÀ bientôt\\",
	location: "En ligne",
	url: "https://example.org/pn-diseases-webinar-website/",
	start: new Date("2027-01-28T13:00:00Z"),
	end: new Date("2027-01-28T14:30:00Z"),
};
const stamp = new Date("2026-12-10T09:08:07.654Z");

function unfold(ics: string): string[] {
	return ics.replace(/\r\n /g, "").split("\r\n");
}

describe("toIcs", () => {
	const ics = toIcs(event, stamp);

	it("is a CRLF-terminated VCALENDAR with one VEVENT", () => {
		expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
		expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
		expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1);
		expect(ics.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
	});

	it("writes times in UTC", () => {
		const lines = unfold(ics);
		expect(lines).toContain("DTSTART:20270128T130000Z");
		expect(lines).toContain("DTEND:20270128T143000Z");
		expect(lines).toContain("DTSTAMP:20261210T090807Z");
	});

	it("escapes commas, semicolons, backslashes and newlines in text", () => {
		const lines = unfold(ics);
		expect(lines).toContain("SUMMARY:Webinaire Pl@ntNet : maladies\\, ravageurs\\; carences");
		expect(lines).toContain("DESCRIPTION:Inscription : https://example.org/\\nÀ bientôt\\\\");
	});

	it("folds lines at 75 octets without splitting a character", () => {
		const long = toIcs({ ...event, description: "é".repeat(100) }, stamp);
		const physical = long.split("\r\n");
		for (const line of physical) {
			expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
		}
		expect(unfold(long)).toContain(`DESCRIPTION:${"é".repeat(100)}`);
	});
});

describe("calendar links", () => {
	it("builds a Google Calendar template link in UTC", () => {
		const url = new URL(googleCalendarUrl(event));
		expect(url.origin + url.pathname).toBe("https://calendar.google.com/calendar/render");
		expect(url.searchParams.get("action")).toBe("TEMPLATE");
		expect(url.searchParams.get("text")).toBe(event.title);
		expect(url.searchParams.get("dates")).toBe("20270128T130000Z/20270128T143000Z");
		expect(url.searchParams.get("details")).toBe(event.description);
	});

	it("builds an Outlook compose link with ISO times", () => {
		const url = new URL(outlookCalendarUrl(event));
		expect(url.origin).toBe("https://outlook.office.com");
		expect(url.searchParams.get("subject")).toBe(event.title);
		expect(url.searchParams.get("startdt")).toBe("2027-01-28T13:00:00.000Z");
		expect(url.searchParams.get("enddt")).toBe("2027-01-28T14:30:00.000Z");
	});
});
