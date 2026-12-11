import { describe, expect, it } from "vitest";
import { resolveDeployment } from "../../src/lib/deployment";

describe("resolveDeployment", () => {
	it("defaults to the local preview server at the root", () => {
		expect(resolveDeployment({})).toEqual({ site: "http://localhost:4321", base: "/" });
	});

	it("keeps only the origin of the site URL", () => {
		const { site } = resolveDeployment({ WEBINAR_SITE_URL: "https://plantnet.github.io/repo/" });
		expect(site).toBe("https://plantnet.github.io");
	});

	it.each([
		["/repo", "/repo"],
		["repo", "/repo"],
		["/repo/", "/repo"],
		["//", "/"],
		["", "/"],
	])("normalises base path %j to %j", (input, expected) => {
		expect(resolveDeployment({ WEBINAR_BASE_PATH: input }).base).toBe(expected);
	});

	it("rejects a site URL that is not http(s)", () => {
		expect(() => resolveDeployment({ WEBINAR_SITE_URL: "ftp://example.org" })).toThrow();
	});

	it("rejects a base path carrying a query or a scheme", () => {
		expect(() => resolveDeployment({ WEBINAR_BASE_PATH: "/repo?x=1" })).toThrow();
		expect(() => resolveDeployment({ WEBINAR_BASE_PATH: "https://x/repo" })).toThrow();
	});
});
