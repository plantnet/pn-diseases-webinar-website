import type { Document } from "happy-dom";
import { beforeAll, describe, expect, it } from "vitest";
import { links } from "../../src/config/links";
import { partners } from "../../src/config/partners";
import { photoLicence, showcasePhotos } from "../../src/config/showcase";
import { speakerPhotos } from "../../src/config/speakers";
import { fr } from "../../src/i18n/fr";
import Home from "../../src/pages/index.astro";
import { renderToDocument } from "./render";

describe("home page", () => {
	let doc: Document;

	beforeAll(async () => {
		doc = await renderToDocument(Home);
	});

	it("renders in French with the title and a description that carries the date", () => {
		expect(doc.documentElement.lang).toBe("fr");
		expect(doc.title).toBe(fr.meta.title);
		expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
			fr.meta.description("mardi 2 février 2027"),
		);
	});

	it("gives link previews an absolute URL, title and image", () => {
		const meta = (property: string) =>
			doc.querySelector(`meta[property="${property}"]`)?.getAttribute("content");
		expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
			"https://plantnet.example.org/",
		);
		expect(meta("og:url")).toBe("https://plantnet.example.org/");
		expect(meta("og:title")).toBe(fr.meta.title);
		expect(meta("og:locale")).toBe("fr_FR");
		expect(meta("og:image")).toBe("https://plantnet.example.org/share-image.jpg");
		expect(meta("og:image:alt")).toContain(fr.hero.heading);
		expect(doc.querySelector('meta[name="twitter:card"]')?.getAttribute("content")).toBe(
			"summary_large_image",
		);
	});

	it("describes the event for search engines", () => {
		const script = doc.querySelector('script[type="application/ld+json"]');
		const json = JSON.parse(script?.textContent ?? "{}");
		expect(json["@type"]).toBe("Event");
		expect(json.startDate).toBe("2027-02-02T13:00:00.000Z");
		expect(json.performer).toHaveLength(fr.speakers.people.length);
	});

	it("shows the hero heading, lede and the event card", () => {
		expect(doc.querySelector("h1")?.textContent).toBe(fr.hero.heading);
		expect(doc.querySelector(".hero .lede")?.textContent).toBe(fr.hero.lede);
		expect(doc.querySelector(".hero .audience")?.textContent).toBe(
			`${fr.hero.audienceLabel} ${fr.hero.audience}`,
		);
		expect(doc.querySelector("[data-event-card] time")?.textContent).toBe("mardi 2 février 2027");
	});

	it("has one h2 per section, in reading order", () => {
		const headings = [...doc.querySelectorAll("main h2")].map((h) => h.textContent);
		expect(headings).toEqual([
			fr.programme.heading,
			fr.speakers.heading,
			fr.showcase.heading,
			fr.contribute.heading,
			fr.faq.heading,
		]);
	});

	it("lists every speaker, stat, step and question", () => {
		expect(doc.querySelectorAll(".person")).toHaveLength(fr.speakers.people.length);
		expect(doc.querySelectorAll(".stat")).toHaveLength(fr.showcase.stats.length);
		expect(doc.querySelectorAll(".step")).toHaveLength(fr.contribute.steps.length);
		expect(doc.querySelectorAll("details")).toHaveLength(fr.faq.items.length + 1);
	});

	it("links each speaker who has a professional page to it, over HTTPS", () => {
		const names = [...doc.querySelectorAll(".person .name")];
		expect(names.map((name) => name.querySelector("a")?.getAttribute("href"))).toEqual(
			fr.speakers.people.map((person) => person.url),
		);
		for (const person of fr.speakers.people) {
			if (person.url) expect(new URL(person.url).protocol).toBe("https:");
		}
	});

	it("shows each speaker's portrait as a decorative image, or their initials without one", () => {
		const avatars = [...doc.querySelectorAll(".person .avatar")].map((avatar) => ({
			tag: avatar.tagName,
			alt: avatar.getAttribute("alt"),
		}));
		expect(avatars).toEqual(
			fr.speakers.people.map((person) =>
				speakerPhotos[person.name] ? { tag: "IMG", alt: "" } : { tag: "SPAN", alt: null },
			),
		);
	});

	it("has no portrait for a name missing from the speakers", () => {
		const names = fr.speakers.people.map((person) => person.name);
		expect(names).toEqual(expect.arrayContaining(Object.keys(speakerPhotos)));
	});

	it("links to the app stores, the web app and the project", () => {
		const hrefs = [...doc.querySelectorAll("a")].map((a) => a.getAttribute("href"));
		expect(hrefs).toEqual(
			expect.arrayContaining([
				links.appStore,
				links.googlePlay,
				links.webApp,
				links.diseasesAndPests,
				links.project,
				links.plantnet,
				`mailto:${links.contactEmail}`,
			]),
		);
	});

	it("shows every partner logo, named by its alt text", () => {
		const alts = [...doc.querySelectorAll("footer img")].map((img) => img.getAttribute("alt"));
		expect(alts).toEqual(partners.map((partner) => partner.name));
	});

	it("captions every showcase photo with its photographer and licence", () => {
		const figures = [...doc.querySelectorAll("figure")];
		expect(figures).toHaveLength(showcasePhotos.length);
		figures.forEach((figure, index) => {
			const photo = showcasePhotos[index];
			expect(figure.querySelector("img")?.getAttribute("alt")).toBe(
				fr.showcase.photos[photo?.key ?? "pest"].alt,
			);
			expect(figure.querySelector(".credit")?.textContent).toContain(photo?.credit);
			expect(figure.querySelector(".credit a")?.getAttribute("href")).toBe(photoLicence.url);
		});
	});

	it("labels the Pl@ntNet logo for assistive technologies", () => {
		const logo = doc.querySelector(".hero svg.logo");
		expect(logo?.getAttribute("role")).toBe("img");
		expect(logo?.getAttribute("aria-label")).toBe(fr.hero.logoLabel);
	});

	it("has a skip link pointing at the main landmark", () => {
		const skipLink = doc.querySelector("a.skip-link");
		expect(skipLink?.textContent).toBe(fr.skipLink);
		const target = skipLink?.getAttribute("href")?.slice(1) ?? "";
		expect(doc.getElementById(target)?.tagName).toBe("MAIN");
	});
});
