import { describe, expect, it } from "vitest";
import { defineEvent, type EventInput } from "../../src/lib/event";
import { type EventPageData, eventJsonLd, serialiseJsonLd } from "../../src/lib/structured-data";

const base: EventInput = {
	start: "2027-02-02T14:00",
	end: "2027-02-02T16:00",
	timeZone: "Europe/Paris",
};

function data(input: EventInput): EventPageData {
	return {
		event: defineEvent(input),
		name: "Webinaire",
		description: "Description",
		pageUrl: "https://example.org/webinar/",
		imageUrl: "https://example.org/webinar/share-image.jpg",
		language: "fr",
		audience: "Personnes qui reconnaissent les maladies et ravageurs",
		speakers: [
			{ name: "Ada Lovelace", organisation: "Inria", role: "Chercheuse" },
			{
				name: "Grace Hopper",
				organisation: "INRAE",
				role: "Chargée de recherche",
				url: "https://example.org/grace",
			},
		],
		organiser: { name: "Pl@ntNet", url: "https://plantnet.org/" },
	};
}

describe("eventJsonLd", () => {
	it("describes an online event with UTC times, the page as location, its audience and the speakers", () => {
		const json = eventJsonLd(data(base));
		expect(json).toMatchObject({
			"@type": "Event",
			startDate: "2027-02-02T13:00:00.000Z",
			endDate: "2027-02-02T15:00:00.000Z",
			eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
			location: { "@type": "VirtualLocation", url: "https://example.org/webinar/" },
			audience: {
				"@type": "Audience",
				audienceType: "Personnes qui reconnaissent les maladies et ravageurs",
			},
			performer: [
				{ name: "Ada Lovelace", affiliation: { name: "Inria" } },
				{ name: "Grace Hopper", url: "https://example.org/grace" },
			],
		});
		expect((json.performer as object[])[0]).not.toHaveProperty("url");
		expect(json).not.toHaveProperty("offers");
		expect(json).not.toHaveProperty("recordedIn");
	});

	it("points the offer at the registration form when there is one", () => {
		const json = eventJsonLd(data({ ...base, registrationUrl: "https://forms.example.org/x" }));
		expect(json).toMatchObject({
			offers: { url: "https://forms.example.org/x" },
			location: { url: "https://example.org/webinar/" },
		});
	});

	it("links the recording once there is a replay", () => {
		const json = eventJsonLd(data({ ...base, replay: { youtubeId: "dQw4w9WgXcQ" } }));
		expect(json).toMatchObject({
			recordedIn: { embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" },
		});
	});
});

describe("serialiseJsonLd", () => {
	it("cannot close the surrounding script element", () => {
		const out = serialiseJsonLd({ name: "</script><script>alert(1)</script>" });
		expect(out).not.toContain("<");
		expect(JSON.parse(out)).toEqual({ name: "</script><script>alert(1)</script>" });
	});
});
