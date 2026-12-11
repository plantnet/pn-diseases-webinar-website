import { describe, expect, it } from "vitest";
import {
	formatUtcOffset,
	isTimeZone,
	toWallClock,
	utcOffsetMinutes,
	zonedToInstant,
} from "../../src/lib/datetime";

const paris = "Europe/Paris";

describe("zonedToInstant", () => {
	it("converts Paris winter time (UTC+1)", () => {
		expect(zonedToInstant("2027-01-28T14:00", paris).toISOString()).toBe(
			"2027-01-28T13:00:00.000Z",
		);
	});

	it("converts Paris summer time (UTC+2)", () => {
		expect(zonedToInstant("2027-06-10T14:00", paris).toISOString()).toBe(
			"2027-06-10T12:00:00.000Z",
		);
	});

	it("handles the days of the daylight-saving changes", () => {
		expect(zonedToInstant("2027-03-28T14:00", paris).toISOString()).toBe(
			"2027-03-28T12:00:00.000Z",
		);
		expect(zonedToInstant("2027-10-31T14:00", paris).toISOString()).toBe(
			"2027-10-31T13:00:00.000Z",
		);
	});

	it("handles a time zone west of UTC", () => {
		expect(zonedToInstant("2027-01-28T09:30", "America/Montreal").toISOString()).toBe(
			"2027-01-28T14:30:00.000Z",
		);
	});

	it("rejects a time skipped by the spring-forward change", () => {
		expect(() => zonedToInstant("2027-03-28T02:30", paris)).toThrow(/does not exist/);
	});

	it.each(["2027-02-30T10:00", "2027-01-28T24:00", "2027-01-28 14:00", "2027-01-28T14:00Z"])(
		"rejects %j",
		(input) => {
			expect(() => zonedToInstant(input, paris)).toThrow();
		},
	);
});

describe("utcOffsetMinutes and formatUtcOffset", () => {
	it.each([
		["2027-01-28T13:00:00Z", paris, 60, "UTC+1"],
		["2027-06-10T12:00:00Z", paris, 120, "UTC+2"],
		["2027-01-28T13:00:00Z", "UTC", 0, "UTC"],
		["2027-01-28T13:00:00Z", "Asia/Kolkata", 330, "UTC+5:30"],
		["2027-01-28T13:00:00Z", "America/Bogota", -300, "UTC−5"],
	])("at %s in %s the offset is %i minutes, shown %j", (iso, timeZone, minutes, label) => {
		const offset = utcOffsetMinutes(new Date(iso), timeZone);
		expect(offset).toBe(minutes);
		expect(formatUtcOffset(offset)).toBe(label);
	});
});

describe("toWallClock", () => {
	it("gives the date in words and unpadded hours in the event's time zone", () => {
		expect(toWallClock(new Date("2027-01-28T08:05:00Z"), paris, "fr-FR")).toEqual({
			date: "jeudi 28 janvier 2027",
			hours: "9",
			minutes: "05",
		});
	});

	it("uses the event's time zone, not the machine's, across midnight", () => {
		expect(toWallClock(new Date("2027-01-28T23:30:00Z"), paris, "fr-FR").date).toBe(
			"vendredi 29 janvier 2027",
		);
	});
});

describe("isTimeZone", () => {
	it("accepts IANA names and rejects anything else", () => {
		expect(isTimeZone(paris)).toBe(true);
		expect(isTimeZone("Europe/Atlantis")).toBe(false);
	});
});
