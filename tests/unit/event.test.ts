import { describe, expect, it } from "vitest";
import { defineEvent, type EventInput } from "../../src/lib/event";
import { eventPhase, msUntilNextPhase } from "../../src/lib/event-phase";

const base: EventInput = {
	start: "2027-01-28T14:00",
	end: "2027-01-28T15:30",
	timeZone: "Europe/Paris",
};

describe("defineEvent", () => {
	it("resolves wall-clock times to instants in the event's time zone", () => {
		const event = defineEvent(base);
		expect(event.start.toISOString()).toBe("2027-01-28T13:00:00.000Z");
		expect(event.end.toISOString()).toBe("2027-01-28T14:30:00.000Z");
	});

	it("keeps an https registration URL and a replay", () => {
		const event = defineEvent({
			...base,
			registrationUrl: "https://forms.example.org/webinar",
			replay: { youtubeId: "dQw4w9WgXcQ", slidesUrl: "https://example.org/slides.pdf" },
		});
		expect(event.registrationUrl).toBe("https://forms.example.org/webinar");
		expect(event.replay?.youtubeId).toBe("dQw4w9WgXcQ");
	});

	it.each<[string, Partial<EventInput>]>([
		["an end before the start", { end: "2027-01-28T13:00" }],
		["an end equal to the start", { end: "2027-01-28T14:00" }],
		["an unknown time zone", { timeZone: "Europe/Atlantis" }],
		["an impossible date", { start: "2027-02-30T14:00" }],
		["an http registration URL", { registrationUrl: "http://forms.example.org" }],
		["a YouTube URL instead of a video id", { replay: { youtubeId: "https://youtu.be/x" } }],
	])("rejects %s", (_label, override) => {
		expect(() => defineEvent({ ...base, ...override })).toThrow();
	});
});

describe("eventPhase", () => {
	const event = defineEvent(base);
	const withReplay = defineEvent({ ...base, replay: { youtubeId: "dQw4w9WgXcQ" } });

	it.each([
		["2027-01-28T12:59:59.999Z", "upcoming"],
		["2027-01-28T13:00:00.000Z", "live"],
		["2027-01-28T14:29:59.999Z", "live"],
		["2027-01-28T14:30:00.000Z", "ended"],
	])("at %s the event is %s", (now, phase) => {
		expect(eventPhase(event, new Date(now))).toBe(phase);
	});

	it("is in replay once it has ended and a recording is set", () => {
		expect(eventPhase(withReplay, new Date("2027-01-28T14:30:00Z"))).toBe("replay");
	});

	it("ignores the recording until the event has ended", () => {
		expect(eventPhase(withReplay, new Date("2027-01-28T13:30:00Z"))).toBe("live");
	});

	it.each([
		["2027-01-28T12:00:00Z", 3_600_000],
		["2027-01-28T14:00:00Z", 1_800_000],
		["2027-01-28T14:30:00Z", undefined],
	])("at %s the phase changes in %s ms", (now, ms) => {
		expect(msUntilNextPhase(event, new Date(now))).toBe(ms);
	});
});
