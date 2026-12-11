import { describe, expect, it } from "vitest";
import Programme from "../../src/components/Programme.astro";
import type { ProgrammeItem } from "../../src/i18n/dictionary";
import { fr } from "../../src/i18n/fr";
import { renderToDocument } from "./render";

function render(items: ProgrammeItem[]) {
	return renderToDocument(Programme, { t: { ...fr.programme, items } });
}

describe("Programme", () => {
	it("says the programme is coming while it has no items", async () => {
		const doc = await render([]);
		expect(doc.querySelector("h2")?.textContent).toBe(fr.programme.heading);
		expect(doc.querySelector(".upcoming")?.textContent).toBe(fr.programme.upcoming);
		expect(doc.querySelector("ol")).toBeNull();
	});

	it("lists each item with its time, and its speaker when it has one", async () => {
		const doc = await render([
			{ time: "14 h", title: "Accueil" },
			{ time: "14 h 10", title: "Les maladies dans Pl@ntNet", speaker: "Thomas Paillot" },
		]);
		const items = [...doc.querySelectorAll(".item")].map((item) => ({
			time: item.querySelector(".time")?.textContent,
			title: item.querySelector(".title")?.textContent,
			speaker: item.querySelector(".speaker")?.textContent,
		}));
		expect(items).toEqual([
			{ time: "14 h", title: "Accueil", speaker: undefined },
			{ time: "14 h 10", title: "Les maladies dans Pl@ntNet", speaker: "Thomas Paillot" },
		]);
		expect(doc.querySelector(".upcoming")).toBeNull();
	});
});
