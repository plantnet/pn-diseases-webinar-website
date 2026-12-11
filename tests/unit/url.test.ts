import { describe, expect, it } from "vitest";
import { joinBase } from "../../src/lib/url";

describe("joinBase", () => {
	it.each([
		["/", "favicon.svg", "/favicon.svg"],
		["/", "/favicon.svg", "/favicon.svg"],
		["/repo", "favicon.svg", "/repo/favicon.svg"],
		["/repo/", "favicon.svg", "/repo/favicon.svg"],
		["/repo/", "/images/logo.svg", "/repo/images/logo.svg"],
		["/repo", "", "/repo/"],
	])("joins %j and %j into %j", (base, path, expected) => {
		expect(joinBase(base, path)).toBe(expected);
	});
});
