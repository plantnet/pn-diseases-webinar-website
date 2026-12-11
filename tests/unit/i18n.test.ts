import { describe, expect, it } from "vitest";
import { fr } from "../../src/i18n/fr";

function strings(value: unknown, path = ""): [string, string][] {
	if (typeof value === "string") return [[path, value]];
	if (value !== null && typeof value === "object") {
		return Object.entries(value).flatMap(([key, child]) =>
			strings(child, path ? `${path}.${key}` : key),
		);
	}
	return [];
}

describe("French dictionary", () => {
	it.each(strings(fr))("%s uses a non-breaking space around : ; ! ? « »", (_path, text) => {
		expect(text).not.toMatch(/ [:;!?»]|« /);
		expect(text).not.toMatch(/[^\s  /:][;!?»]|«[^\s  ]/);
	});
});
