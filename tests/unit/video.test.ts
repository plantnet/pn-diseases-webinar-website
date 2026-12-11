// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { enhanceVideos } from "../../src/scripts/video";

describe("enhanceVideos", () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<div data-video>
				<div data-video-frame hidden>
					<button data-load-video data-youtube-id="dQw4w9WgXcQ" data-title="Replay">Play</button>
				</div>
			</div>`;
	});

	it("reveals the play button but loads nothing from YouTube before a click", () => {
		enhanceVideos(document);
		expect(document.querySelector<HTMLElement>("[data-video-frame]")?.hidden).toBe(false);
		expect(document.querySelector("iframe")).toBeNull();
	});

	it("replaces the button with a privacy-enhanced YouTube player on click", () => {
		enhanceVideos(document);
		document.querySelector<HTMLButtonElement>("[data-load-video]")?.click();
		const iframe = document.querySelector("iframe");
		expect(iframe?.src).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1");
		expect(iframe?.title).toBe("Replay");
		expect(document.querySelector("[data-load-video]")).toBeNull();
	});
});
