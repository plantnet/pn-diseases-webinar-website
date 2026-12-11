import { describe, expect, it } from "vitest";
import EventCard from "../../src/components/EventCard.astro";
import { fr } from "../../src/i18n/fr";
import { defineEvent, type EventInput } from "../../src/lib/event";
import type { EventPhase } from "../../src/lib/event-phase";
import { renderToDocument } from "./render";

const base: EventInput = {
	start: "2027-02-02T14:00",
	end: "2027-02-02T16:00",
	timeZone: "Europe/Paris",
};
const calendarLinks = {
	google: "https://calendar.google.com/x",
	outlook: "https://outlook.office.com/x",
	file: "/webinaire.ics",
};

async function render(input: EventInput, phase: EventPhase) {
	const doc = await renderToDocument(EventCard, {
		event: defineEvent(input),
		phase,
		calendarLinks,
		t: fr.event,
	});
	const card = doc.querySelector("[data-event-card]");
	if (!card) throw new Error("no event card rendered");
	return card;
}

describe("EventCard", () => {
	it("shows the French schedule and carries the data the browser script needs", async () => {
		const card = await render(base, "upcoming");
		expect(card.querySelector(".time")?.textContent).toBe("de 14 h à 16 h");
		expect(card.querySelector(".zone")?.textContent).toBe("heure de Paris (UTC+1)");
		expect(card.querySelector(".format")?.textContent).toBe(fr.event.format);
		expect(card.getAttribute("data-phase")).toBe("upcoming");
		expect(card.getAttribute("data-start")).toBe("2027-02-02T13:00:00.000Z");
		expect(card.getAttribute("data-end")).toBe("2027-02-02T15:00:00.000Z");
		expect(card.getAttribute("data-time-zone")).toBe("Europe/Paris");
		expect(card.getAttribute("data-has-replay")).toBe("false");
	});

	it("announces that registration opens soon when there is no form", async () => {
		const card = await render(base, "upcoming");
		const upcoming = card.querySelector('[data-when="upcoming"]');
		expect(upcoming?.textContent).toContain(fr.event.registrationSoon);
		expect(upcoming?.querySelector(".register")).toBeNull();
		expect(upcoming?.querySelector(".registration-required")?.textContent).toBe(
			fr.event.registrationRequired,
		);
	});

	it("links to the registration form when there is one", async () => {
		const card = await render(
			{ ...base, registrationUrl: "https://forms.example.org/webinar" },
			"upcoming",
		);
		const register = card.querySelector('[data-when="upcoming"] .register');
		expect(register?.getAttribute("href")).toBe("https://forms.example.org/webinar");
		expect(register?.textContent?.trim()).toBe(fr.event.registerLabel);
		expect(card.querySelector('[data-when="upcoming"] .registration-required')?.textContent).toBe(
			fr.event.registrationRequired,
		);
	});

	it("offers the three calendar options, the file as a download", async () => {
		const card = await render(base, "upcoming");
		const hrefs = [...card.querySelectorAll(".add-to-calendar a")].map((a) =>
			a.getAttribute("href"),
		);
		expect(hrefs).toEqual([calendarLinks.google, calendarLinks.outlook, calendarLinks.file]);
		expect(card.querySelector(`a[href="${calendarLinks.file}"]`)?.hasAttribute("download")).toBe(
			true,
		);
	});

	it("renders the live and ended messages for the browser to switch to", async () => {
		const card = await render(base, "upcoming");
		expect(card.querySelector('[data-when="live"]')?.textContent).toContain(fr.event.live);
		expect(card.querySelector('[data-when="ended"]')?.textContent).toContain(
			fr.event.ended("mardi 2 février 2027"),
		);
		expect(card.querySelector('[data-when="replay"]')).toBeNull();
	});

	it("shows the recording and slides once a replay is set", async () => {
		const card = await render(
			{
				...base,
				replay: { youtubeId: "dQw4w9WgXcQ", slidesUrl: "https://example.org/slides.pdf" },
			},
			"replay",
		);
		expect(card.getAttribute("data-has-replay")).toBe("true");
		const replay = card.querySelector('[data-when="replay"]');
		const hrefs = [...(replay?.querySelectorAll("a") ?? [])].map((a) => a.getAttribute("href"));
		expect(hrefs).toEqual([
			"https://www.youtube.com/watch?v=dQw4w9WgXcQ",
			"https://example.org/slides.pdf",
		]);
		expect(replay?.querySelector("[data-load-video]")?.getAttribute("data-youtube-id")).toBe(
			"dQw4w9WgXcQ",
		);
		expect(replay?.querySelector("iframe")).toBeNull();
	});
});
