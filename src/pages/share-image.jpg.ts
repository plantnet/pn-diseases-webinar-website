import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import type { APIRoute } from "astro";
import logoSvg from "../assets/plantnet-logo-title.svg?raw";
import photo from "../assets/showcase/citrus-canker.jpg?inline";
import { event } from "../config/event";
import { photoLicence, showcasePhotos } from "../config/showcase";
import { defaultLocale, getDictionary } from "../i18n";
import { shareImageContentFor } from "../lib/event-presentation";
import { renderShareImage } from "../lib/share-image";

const require = createRequire(import.meta.url);

async function font(weight: 400 | 700) {
	const path = require.resolve(`@fontsource/pt-sans/files/pt-sans-latin-${weight}-normal.woff`);
	return { name: "PT Sans", data: await readFile(path), weight, style: "normal" as const };
}

const photoCredit = showcasePhotos.find((p) => p.key === "bacterial")?.credit ?? "";

export const GET: APIRoute = async () => {
	const t = getDictionary(defaultLocale);
	const jpeg = await renderShareImage(shareImageContentFor(event, t), {
		fonts: [await font(400), await font(700)],
		logoSvg,
		photo: {
			data: Buffer.from(photo.slice(photo.indexOf(",") + 1), "base64"),
			credit: `${t.showcase.photoCredit} ${photoCredit}, ${photoLicence.name}`,
		},
	});
	return new Response(jpeg, { headers: { "Content-Type": "image/jpeg" } });
};
