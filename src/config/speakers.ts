import type { ImageMetadata } from "astro";
import lydiaBoussetVaslin from "../assets/speakers/lydia-bousset-vaslin.png";
import thomasPaillot from "../assets/speakers/thomas-paillot.webp";

/** Portraits keyed by the speaker's name as written in the dictionary; a speaker without one shows their initials. */
export const speakerPhotos: Readonly<Record<string, ImageMetadata>> = {
	"Lydia Bousset-Vaslin": lydiaBoussetVaslin,
	"Thomas Paillot": thomasPaillot,
};
