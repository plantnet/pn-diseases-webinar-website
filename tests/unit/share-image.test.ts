import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import logoSvg from "../../src/assets/plantnet-logo-title.svg?raw";
import { fr } from "../../src/i18n/fr";
import { defineEvent } from "../../src/lib/event";
import { shareImageAlt, shareImageContentFor } from "../../src/lib/event-presentation";
import { renderShareImage, shareImageSize } from "../../src/lib/share-image";

const event = defineEvent({
	start: "2027-02-02T14:00",
	end: "2027-02-02T16:00",
	timeZone: "Europe/Paris",
});
const content = shareImageContentFor(event, fr);

describe("share image", () => {
	it("carries the heading, the schedule with its time zone, and the format", () => {
		expect(content).toEqual({
			heading: fr.hero.heading,
			date: "mardi 2 février 2027",
			time: "de 14 h à 16 h",
			timeZone: "heure de Paris (UTC+1)",
			format: fr.event.format,
		});
		expect(shareImageAlt(content)).toBe(
			`${fr.hero.heading} — mardi 2 février 2027, de 14 h à 16 h, heure de Paris (UTC+1). En ligne, en français.`,
		);
	});

	it("renders a 1200×630 PNG", async () => {
		const require = createRequire(import.meta.url);
		const fontPath = require.resolve("@fontsource/pt-sans/files/pt-sans-latin-700-normal.woff");
		const png = await renderShareImage(content, {
			fonts: [{ name: "PT Sans", data: await readFile(fontPath), weight: 700, style: "normal" }],
			logoSvg,
		});
		const view = new DataView(png.buffer);
		expect([...png.subarray(1, 4)].map((c) => String.fromCharCode(c)).join("")).toBe("PNG");
		expect(view.getUint32(16)).toBe(shareImageSize.width);
		expect(view.getUint32(20)).toBe(shareImageSize.height);
	});
});
