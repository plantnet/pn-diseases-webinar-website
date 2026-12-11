import { defineConfig, devices } from "@playwright/test";

const port = 4322;
// Served under a sub-path, like a github.io project page, so root-relative URLs fail the tests.
const basePath = "/pn-diseases-webinar-website";

export default defineConfig({
	testDir: "tests/e2e",
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: `http://localhost:${port}${basePath}/`,
		trace: "retain-on-failure",
	},
	projects: [
		{
			name: "phone",
			use: { ...devices["Pixel 7"] },
		},
		{
			name: "desktop",
			use: { ...devices["Desktop Chrome"] },
		},
	],
	webServer: {
		// Without --ignore-lock, Astro 7 exits when any preview server of this project is already
		// running, so the tests would silently hit that one and its possibly stale build.
		command: `npm run build && npx astro preview --port ${port} --ignore-lock`,
		url: `http://localhost:${port}${basePath}/`,
		env: {
			WEBINAR_SITE_URL: `http://localhost:${port}`,
			WEBINAR_BASE_PATH: basePath,
		},
		reuseExistingServer: false,
		timeout: 120_000,
	},
});
