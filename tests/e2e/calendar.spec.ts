import { expect, test } from "@playwright/test";

test("the calendar file is served with the event and a link back to the page", async ({
	request,
	baseURL,
}) => {
	const response = await request.get("webinaire.ics");
	expect(response.ok()).toBe(true);
	expect(response.headers()["content-type"]).toContain("text/calendar");

	const body = await response.text();
	expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/);
	const lines = body.replace(/\r\n /g, "").split("\r\n");
	expect(lines).toContain(`URL:${baseURL}`);
	expect(lines.some((line) => line.startsWith("DTSTART:"))).toBe(true);
});
