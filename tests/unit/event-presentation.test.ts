import { describe, expect, it } from "vitest";
import { fr } from "../../src/i18n/fr";
import { defineEvent } from "../../src/lib/event";
import { calendarEventFor, localScheduleFor, scheduleFor } from "../../src/lib/event-presentation";

const winter = defineEvent({
	start: "2027-01-28T14:00",
	end: "2027-01-28T15:30",
	timeZone: "Europe/Paris",
});

describe("scheduleFor (French)", () => {
	it("formats the date, the time range and the time zone", () => {
		expect(scheduleFor(winter, fr.event)).toEqual({
			date: "jeudi 28 janvier 2027",
			time: "de 14 h à 15 h 30",
			timeZone: "heure de Paris (UTC+1)",
		});
	});

	it("shows the summer offset and unpadded morning hours", () => {
		const summer = defineEvent({
			start: "2027-06-10T09:30",
			end: "2027-06-10T11:00",
			timeZone: "Europe/Paris",
		});
		expect(scheduleFor(summer, fr.event)).toEqual({
			date: "jeudi 10 juin 2027",
			time: "de 9 h 30 à 11 h",
			timeZone: "heure de Paris (UTC+2)",
		});
	});
});

describe("calendarEventFor", () => {
	const pageUrl = "https://plantnet.github.io/pn-diseases-webinar-website/";
	const calendarEvent = calendarEventFor(winter, fr.event, pageUrl);

	it("carries the event's instants and a UID stable for a given start", () => {
		expect(calendarEvent.start).toEqual(winter.start);
		expect(calendarEvent.end).toEqual(winter.end);
		expect(calendarEvent.uid).toBe("20270128T130000Z-diseases-webinar@plantnet.org");
	});

	it("points back to the page", () => {
		expect(calendarEvent.url).toBe(pageUrl);
		expect(calendarEvent.description).toContain(pageUrl);
	});
});

describe("localScheduleFor (French)", () => {
	it("says nothing to a visitor in the event's time zone or at the same offset", () => {
		expect(localScheduleFor(winter, "Europe/Paris", fr.event)).toBeUndefined();
		expect(localScheduleFor(winter, "Europe/Berlin", fr.event)).toBeUndefined();
	});

	it("gives the visitor's own times and offset", () => {
		expect(localScheduleFor(winter, "America/Montreal", fr.event)).toBe(
			"Soit de 8\u00a0h à 9\u00a0h\u00a030 dans votre fuseau horaire (UTC−5).",
		);
	});

	it("adds the date when it differs for the visitor", () => {
		expect(localScheduleFor(winter, "Pacific/Auckland", fr.event)).toBe(
			"Soit le vendredi 29 janvier 2027, de 2\u00a0h à 3\u00a0h\u00a030 dans votre fuseau horaire (UTC+13).",
		);
	});
});
