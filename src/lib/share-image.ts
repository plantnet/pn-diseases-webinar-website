import { Resvg } from "@resvg/resvg-js";
import satori, { type SatoriOptions } from "satori";
import sharp from "sharp";

export const shareImageSize = { width: 1200, height: 630 } as const;
const photoWidth = 400;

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
	photo: { data: Uint8Array; credit: string };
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

/** Crops the photo to the right-hand band of the image, small enough to embed. */
export async function sharePhotoDataUri(photo: Uint8Array): Promise<string> {
	const jpeg = await sharp(photo)
		.rotate()
		.resize(photoWidth, shareImageSize.height, { fit: "cover" })
		.jpeg({ quality: 85 })
		.toBuffer();
	return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

export function shareImageTree(
	content: ShareImageContent,
	assets: Pick<ShareImageAssets, "logoSvg">,
	photo: { src: string; credit: string },
): Node {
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

	const text = box(
		{
			boxSizing: "border-box",
			flexGrow: 1,
			height: "100%",
			flexDirection: "column",
			justifyContent: "space-between",
			padding: "48px 56px",
			borderTop: `16px solid ${colours.accent}`,
		},
		[
			box({}, logo),
			box({ fontSize: 54, fontWeight: 700, lineHeight: 1.1 }, content.heading),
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
						{ marginTop: 4, fontSize: 24, color: colours.textSubtle },
						`${capitalise(content.timeZone)} · ${content.format}`,
					),
				],
			),
		],
	);

	const picture = box({ position: "relative", width: photoWidth, height: "100%" }, [
		{
			type: "img",
			props: {
				src: photo.src,
				style: { width: photoWidth, height: shareImageSize.height },
			},
		},
		box(
			{
				position: "absolute",
				right: 12,
				bottom: 12,
				padding: "4px 10px",
				borderRadius: 6,
				background: "rgba(0, 0, 0, 0.55)",
				color: "#ffffff",
				fontSize: 16,
			},
			photo.credit,
		),
	]);

	return box(
		{
			width: "100%",
			height: "100%",
			background: colours.background,
			fontFamily: "PT Sans",
			color: colours.text,
		},
		[text, picture],
	);
}

export async function renderShareImage(
	content: ShareImageContent,
	assets: ShareImageAssets,
): Promise<Uint8Array<ArrayBuffer>> {
	const photo = { src: await sharePhotoDataUri(assets.photo.data), credit: assets.photo.credit };
	const svg = await satori(shareImageTree(content, assets, photo), {
		...shareImageSize,
		fonts: assets.fonts,
	});
	const png = new Resvg(svg, { fitTo: { mode: "width", value: shareImageSize.width } }).render();
	// A JPEG stays well under the ~300 KB above which WhatsApp shows no preview image.
	const jpeg = await sharp(png.asPng()).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
	return new Uint8Array(jpeg);
}
