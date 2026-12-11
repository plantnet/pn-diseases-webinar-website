import type { ImageMetadata } from "astro";
import france2030 from "../assets/partners/france-2030.png";
import inrae from "../assets/partners/inrae.png";
import inria from "../assets/partners/inria.png";
import plantagroeco from "../assets/partners/plantagroeco.png";

export interface Partner {
	name: string;
	logo: ImageMetadata;
}

export const partners: readonly Partner[] = [
	{ name: "Pl@ntAgroEco", logo: plantagroeco },
	{ name: "Inria", logo: inria },
	{ name: "INRAE", logo: inrae },
	{ name: "France 2030", logo: france2030 },
];
