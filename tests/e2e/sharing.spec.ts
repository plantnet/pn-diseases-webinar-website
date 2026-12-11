import { expect, test } from "@playwright/test";

test("the link preview image and canonical URL point at this deployment", async ({
	page,
	request,
	baseURL,
}) => {
	await page.goto("./");
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", baseURL ?? "");

	const imageUrl = await page.locator('meta[property="og:image"]').getAttribute("content");
	expect(imageUrl).toBe(`${baseURL}share-image.jpg`);
	const image = await request.get(imageUrl ?? "");
	expect(image.ok()).toBe(true);
	expect(image.headers()["content-type"]).toBe("image/jpeg");
	const size = (await image.body()).length;
	expect(size).toBeGreaterThan(10_000);
	expect(size).toBeLessThan(300_000);
});

test("the structured data is valid JSON describing the event", async ({ page }) => {
	await page.goto("./");
	const raw = await page.locator('script[type="application/ld+json"]').textContent();
	const json = JSON.parse(raw ?? "");
	expect(json["@type"]).toBe("Event");
	expect(json.eventAttendanceMode).toBe("https://schema.org/OnlineEventAttendanceMode");
});
