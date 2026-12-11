import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import { type Document, Window } from "happy-dom";

export async function renderToDocument(
	component: AstroComponentFactory,
	props: Record<string, unknown> = {},
): Promise<Document> {
	const container = await AstroContainer.create({
		astroConfig: { site: "https://plantnet.example.org" },
	});
	const html = await container.renderToString(component, { props });
	return new new Window().DOMParser().parseFromString(html, "text/html");
}
