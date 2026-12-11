import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("home page loads in French with the logo and a main heading", async ({ page }) => {
	await page.goto("./");
	await expect(page.locator("html")).toHaveAttribute("lang", "fr");
	await expect(page.getByRole("img", { name: "Pl@ntNet" })).toBeVisible();
	await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("every same-origin resource loads under the base path", async ({ page, baseURL }) => {
	const failures: string[] = [];
	page.on("response", (response) => {
		if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
	});
	await page.goto("./");
	await page.waitForLoadState("networkidle");

	const urls = await page.$$eval("link[href], img[src], script[src]", (elements) =>
		elements.map((el) => (el as HTMLLinkElement).href || (el as HTMLImageElement).src),
	);
	const origin = new URL(baseURL ?? "").origin;
	for (const url of urls.filter((u) => u.startsWith(origin))) {
		const response = await page.request.get(url);
		if (!response.ok()) failures.push(`${response.status()} ${url}`);
	}

	expect(failures).toEqual([]);
});

test("the PT Sans web font is used", async ({ page }) => {
	await page.goto("./");
	await page.evaluate(() => document.fonts.ready);
	const loaded = await page.evaluate(() => document.fonts.check('700 1rem "PT Sans"'));
	expect(loaded).toBe(true);
});

test("the skip link moves focus to the main content", async ({ page }) => {
	await page.goto("./");
	await page.keyboard.press("Tab");
	const skipLink = page.getByRole("link", { name: "Aller au contenu principal" });
	await expect(skipLink).toBeFocused();
	await skipLink.press("Enter");
	await expect(page.locator("main")).toBeFocused();
});

test("home page has no horizontal scroll", async ({ page }) => {
	await page.goto("./");
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth,
	);
	expect(overflow).toBeLessThanOrEqual(0);
});

for (const colorScheme of ["light", "dark"] as const) {
	test(`home page has no detectable accessibility violations in ${colorScheme} mode`, async ({
		page,
	}) => {
		await page.emulateMedia({ colorScheme });
		await page.goto("./");
		const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
		expect(results.violations).toEqual([]);
	});
}
