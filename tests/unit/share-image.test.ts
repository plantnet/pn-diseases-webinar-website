import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import sharp from "sharp";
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
			`${fr.hero.heading} — mardi 2 février 2027, de 14 h à 16 h, heure de Paris (UTC+1). En ligne, en français, sur inscription.`,
		);
	});

	it("renders a 1200×630 JPEG small enough for every link preview", async () => {
		const require = createRequire(import.meta.url);
		const fontPath = require.resolve("@fontsource/pt-sans/files/pt-sans-latin-700-normal.woff");
		const jpeg = await renderShareImage(content, {
			fonts: [{ name: "PT Sans", data: await readFile(fontPath), weight: 700, style: "normal" }],
			logoSvg,
			photo: {
				data: await readFile(
					new URL("../../src/assets/showcase/citrus-canker.jpg", import.meta.url),
				),
				credit: "Photo : Samuel Nibouche",
			},
		});
		const { format, width, height } = await sharp(jpeg).metadata();
		expect({ format, width, height }).toEqual({ format: "jpeg", ...shareImageSize });
		expect(jpeg.length).toBeLessThan(300_000);
	});
});
