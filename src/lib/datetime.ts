const LOCAL_DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en", { timeZone });
		return true;
	} catch {
		return false;
	}
}

function wallClockMs(instant: number, timeZone: string): number {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	}).formatToParts(instant);
	const get = (type: Intl.DateTimeFormatPartTypes): number =>
		Number(parts.find((part) => part.type === type)?.value);
	return Date.UTC(
		get("year"),
		get("month") - 1,
		get("day"),
		get("hour"),
		get("minute"),
		get("second"),
	);
}

export function utcOffsetMinutes(instant: Date, timeZone: string): number {
	return (wallClockMs(instant.getTime(), timeZone) - instant.getTime()) / 60_000;
}

/**
 * Converts a wall-clock time such as `2027-01-28T14:00` in `timeZone` to an instant. Throws for
 * a time that does not exist there (invalid date, or skipped by a daylight-saving change).
 */
export function zonedToInstant(localDateTime: string, timeZone: string): Date {
	const match = LOCAL_DATE_TIME.exec(localDateTime);
	if (!match) {
		throw new Error(`"${localDateTime}" is not a local date-time of the form YYYY-MM-DDTHH:mm`);
	}
	const [year, month, day, hour, minute] = match.slice(1).map(Number) as [
		number,
		number,
		number,
		number,
		number,
	];
	const wall = Date.UTC(year, month - 1, day, hour, minute);
	const normalised = new Date(wall);
	if (
		normalised.getUTCMonth() !== month - 1 ||
		normalised.getUTCDate() !== day ||
		normalised.getUTCHours() !== hour
	) {
		throw new Error(`"${localDateTime}" is not a valid calendar date-time`);
	}
	const firstGuess = wall - utcOffsetMinutes(new Date(wall), timeZone) * 60_000;
	const instant = wall - utcOffsetMinutes(new Date(firstGuess), timeZone) * 60_000;
	if (wallClockMs(instant, timeZone) !== wall) {
		throw new Error(`"${localDateTime}" does not exist in ${timeZone}`);
	}
	return new Date(instant);
}

export function formatUtcOffset(minutes: number): string {
	if (minutes === 0) return "UTC";
	const sign = minutes > 0 ? "+" : "−";
	const hours = Math.floor(Math.abs(minutes) / 60);
	const rest = Math.abs(minutes) % 60;
	return `UTC${sign}${hours}${rest ? `:${String(rest).padStart(2, "0")}` : ""}`;
}

export interface WallClock {
	date: string;
	hours: string;
	minutes: string;
}

export function toWallClock(instant: Date, timeZone: string, locale: string): WallClock {
	const date = new Intl.DateTimeFormat(locale, { timeZone, dateStyle: "full" }).format(instant);
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		hour: "2-digit",
		minute: "2-digit",
	}).formatToParts(instant);
	const get = (type: Intl.DateTimeFormatPartTypes): string =>
		parts.find((part) => part.type === type)?.value ?? "";
	return { date, hours: String(Number(get("hour"))), minutes: get("minute") };
}
