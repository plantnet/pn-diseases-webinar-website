import { expect, test } from "@playwright/test";
import { event } from "../../src/config/event";

const minute = 60_000;

function visibleBlock(page: import("@playwright/test").Page, phase: string) {
	return page.locator(`[data-event-card] [data-when="${phase}"]`);
}

test("before the event, the card offers registration and calendar links", async ({ page }) => {
	await page.clock.install({ time: new Date(event.start.getTime() - 60 * minute) });
	await page.goto("./");
	await expect(visibleBlock(page, "upcoming")).toBeVisible();
	await expect(page.getByRole("link", { name: "Google Agenda" })).toBeVisible();
	await expect(visibleBlock(page, "ended")).toBeHidden();
});

test("the card switches to live then ended as the event starts and ends", async ({ page }) => {
	await page.clock.install({ time: new Date(event.start.getTime() - minute) });
	await page.goto("./");
	await expect(visibleBlock(page, "upcoming")).toBeVisible();

	await page.clock.fastForward(2 * minute);
	await expect(visibleBlock(page, "live")).toBeVisible();
	await expect(visibleBlock(page, "upcoming")).toBeHidden();

	await page.clock.fastForward(event.end.getTime() - event.start.getTime());
	await expect(visibleBlock(page, "ended")).toBeVisible();
	await expect(visibleBlock(page, "live")).toBeHidden();
});

test.describe("for a visitor in Paris", () => {
	test.use({ timezoneId: "Europe/Paris" });

	test("no local time is added", async ({ page }) => {
		await page.goto("./");
		await expect(page.locator("[data-local-time]")).toBeHidden();
	});
});

test.describe("for a visitor in Montréal", () => {
	test.use({ timezoneId: "America/Montreal" });

	test("the time is also given in their time zone", async ({ page }) => {
		await page.goto("./");
		await expect(page.locator("[data-local-time]")).toHaveText(
			"Soit de 8 h à 10 h dans votre fuseau horaire (UTC−5).",
		);
	});
});
