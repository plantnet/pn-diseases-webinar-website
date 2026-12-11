import { Resvg } from "@resvg/resvg-js";
import satori, { type SatoriOptions } from "satori";

export const shareImageSize = { width: 1200, height: 630 } as const;

export interface ShareImageContent {
	heading: string;
	date: string;
	time: string;
	timeZone: string;
	format: string;
}

export interface ShareImageAssets {
	fonts: SatoriOptions["fonts"];
	/** The Pl@ntNet logo as SVG markup, with a viewBox. */
	logoSvg: string;
}

type Style = Record<string, string | number>;
type Children = Node | Node[] | string;

interface Node {
	type: string;
	props: { style: Style; children?: Children; src?: string };
}

const colours = {
	background: "#f6f8ed",
	card: "#ffffff",
	cardLine: "#c2d784",
	text: "#1d211c",
	textSubtle: "#60655f",
	accent: "#8eb533",
	logoInk: "#362d31",
};

function box(style: Style, children: Children): Node {
	return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

function aspectRatio(svg: string): number {
	const [, , width, height] =
		svg
			.match(/viewBox="([^"]+)"/)?.[1]
			?.split(/\s+/)
			.map(Number) ?? [];
	if (!width || !height) throw new Error("the logo SVG needs a viewBox");
	return width / height;
}

function capitalise(text: string): string {
	return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

export function shareImageTree(content: ShareImageContent, assets: ShareImageAssets): Node {
	const logoHeight = 64;
	const logo: Node = {
		type: "img",
		props: {
			src: `data:image/svg+xml;base64,${Buffer.from(
				assets.logoSvg.replaceAll("currentColor", colours.logoInk),
			).toString("base64")}`,
			style: { height: logoHeight, width: Math.round(logoHeight * aspectRatio(assets.logoSvg)) },
		},
	};

	return box(
		{
			boxSizing: "border-box",
			width: "100%",
			height: "100%",
			flexDirection: "column",
			justifyContent: "space-between",
			padding: "56px 72px",
			background: colours.background,
			borderTop: `16px solid ${colours.accent}`,
			fontFamily: "PT Sans",
			color: colours.text,
		},
		[
			box({}, logo),
			box({ fontSize: 60, fontWeight: 700, lineHeight: 1.1 }, content.heading),
			box(
				{
					flexDirection: "column",
					alignSelf: "flex-start",
					padding: "20px 32px",
					borderRadius: 16,
					border: `2px solid ${colours.cardLine}`,
					background: colours.card,
					fontSize: 32,
				},
				[
					box({ fontWeight: 700 }, `${capitalise(content.date)}, ${content.time}`),
					box(
						{ marginTop: 4, fontSize: 26, color: colours.textSubtle },
						`${capitalise(content.timeZone)} · ${content.format}`,
					),
				],
			),
		],
	);
}

export async function renderShareImage(
	content: ShareImageContent,
	assets: ShareImageAssets,
): Promise<Uint8Array<ArrayBuffer>> {
	const svg = await satori(shareImageTree(content, assets), {
		...shareImageSize,
		fonts: assets.fonts,
	});
	const png = new Resvg(svg, { fitTo: { mode: "width", value: shareImageSize.width } }).render();
	return new Uint8Array(png.asPng());
}
