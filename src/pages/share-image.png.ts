import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import type { APIRoute } from "astro";
import logoSvg from "../assets/plantnet-logo-title.svg?raw";
import { event } from "../config/event";
import { defaultLocale, getDictionary } from "../i18n";
import { shareImageContentFor } from "../lib/event-presentation";
import { renderShareImage } from "../lib/share-image";

const require = createRequire(import.meta.url);

async function font(weight: 400 | 700) {
	const path = require.resolve(`@fontsource/pt-sans/files/pt-sans-latin-${weight}-normal.woff`);
	return { name: "PT Sans", data: await readFile(path), weight, style: "normal" as const };
}

export const GET: APIRoute = async () => {
	const t = getDictionary(defaultLocale);
	const png = await renderShareImage(shareImageContentFor(event, t), {
		fonts: [await font(400), await font(700)],
		logoSvg,
	});
	return new Response(png, { headers: { "Content-Type": "image/png" } });
};
