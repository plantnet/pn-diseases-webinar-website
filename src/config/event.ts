import { defineEvent } from "../lib/event";

/**
 * The webinar's facts. Times are wall-clock times in `timeZone`. Leave `registrationUrl` out while
 * registration is closed; add `replay` once the recording is online to switch the page to replay.
 */
export const event = defineEvent({
	start: "2027-02-02T14:00",
	end: "2027-02-02T16:00",
	timeZone: "Europe/Paris",
});
