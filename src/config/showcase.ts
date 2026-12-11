import type { ImageMetadata } from "astro";
import cerealRust from "../assets/showcase/cereal-rust.jpg";
import citrusCanker from "../assets/showcase/citrus-canker.jpg";
import leekMoth from "../assets/showcase/leek-moth.jpg";

export type ShowcasePhotoKey = "fungal" | "bacterial" | "pest";

export interface ShowcasePhoto {
	key: ShowcasePhotoKey;
	image: ImageMetadata;
	credit: string;
}

/** Every photo comes from Pl@ntNet, which publishes them under this licence. */
export const photoLicence = {
	name: "CC BY-SA 4.0",
	url: "https://creativecommons.org/licenses/by-sa/4.0/deed.fr",
} as const;

export const showcasePhotos: readonly ShowcasePhoto[] = [
	{ key: "fungal", image: cerealRust, credit: "Lydia Bousset-Vaslin" },
	{ key: "bacterial", image: citrusCanker, credit: "Samuel Nibouche" },
	{ key: "pest", image: leekMoth, credit: "D. Blancard" },
];
