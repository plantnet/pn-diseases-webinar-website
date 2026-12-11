export interface CalendarEvent {
	uid: string;
	title: string;
	description: string;
	location: string;
	url: string;
	start: Date;
	end: Date;
}

function icsDateTime(date: Date): string {
	return date
		.toISOString()
		.replace(/[-:]/g, "")
		.replace(/\.\d{3}/, "");
}

function icsText(value: string): string {
	return value
		.replace(/\\/g, "\\\\")
		.replace(/;/g, "\\;")
		.replace(/,/g, "\\,")
		.replace(/\r?\n/g, "\\n");
}

const encoder = new TextEncoder();

// RFC 5545 §3.1: lines are at most 75 octets; longer ones continue on lines starting with a space.
function foldLine(line: string): string {
	const chunks: string[] = [];
	let chunk = "";
	let size = 0;
	for (const char of line) {
		const charSize = encoder.encode(char).length;
		const limit = chunks.length === 0 ? 75 : 74;
		if (size + charSize > limit) {
			chunks.push(chunk);
			chunk = "";
			size = 0;
		}
		chunk += char;
		size += charSize;
	}
	chunks.push(chunk);
	return chunks.join("\r\n ");
}

export function toIcs(event: CalendarEvent, stamp: Date): string {
	const lines = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//Pl@ntNet//Webinar website//FR",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		"BEGIN:VEVENT",
		`UID:${event.uid}`,
		`DTSTAMP:${icsDateTime(stamp)}`,
		`DTSTART:${icsDateTime(event.start)}`,
		`DTEND:${icsDateTime(event.end)}`,
		`SUMMARY:${icsText(event.title)}`,
		`DESCRIPTION:${icsText(event.description)}`,
		`LOCATION:${icsText(event.location)}`,
		`URL:${event.url}`,
		"END:VEVENT",
		"END:VCALENDAR",
	];
	return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

export function googleCalendarUrl(event: CalendarEvent): string {
	const url = new URL("https://calendar.google.com/calendar/render");
	url.search = new URLSearchParams({
		action: "TEMPLATE",
		text: event.title,
		dates: `${icsDateTime(event.start)}/${icsDateTime(event.end)}`,
		details: event.description,
		location: event.location,
	}).toString();
	return url.toString();
}

export function outlookCalendarUrl(event: CalendarEvent): string {
	const url = new URL("https://outlook.office.com/calendar/deeplink/compose");
	url.search = new URLSearchParams({
		path: "/calendar/action/compose",
		rru: "addevent",
		subject: event.title,
		startdt: event.start.toISOString(),
		enddt: event.end.toISOString(),
		body: event.description,
		location: event.location,
	}).toString();
	return url.toString();
}
