import { describe, expect, it } from "vitest";
import Faq from "../../src/components/Faq.astro";
import { fr } from "../../src/i18n/fr";
import { renderToDocument } from "./render";

async function firstItem(registrationOpen: boolean) {
	const doc = await renderToDocument(Faq, { t: fr.faq, registrationOpen });
	const first = doc.querySelector("details");
	return {
		question: first?.querySelector("summary")?.textContent,
		answer: first?.querySelector("p")?.textContent,
		count: doc.querySelectorAll("details").length,
	};
}

describe("Faq", () => {
	it("asks how to register first, and says the form is coming while it is not online", async () => {
		expect(await firstItem(false)).toEqual({
			question: fr.faq.registration.question,
			answer: fr.faq.registration.answerSoon,
			count: fr.faq.items.length + 1,
		});
	});

	it("points at the registration button once the form is online", async () => {
		expect((await firstItem(true)).answer).toBe(fr.faq.registration.answerOpen);
	});
});
