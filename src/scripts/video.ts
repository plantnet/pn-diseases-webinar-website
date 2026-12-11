const allow =
	"accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";

export function enhanceVideos(root: ParentNode): void {
	for (const container of root.querySelectorAll<HTMLElement>("[data-video]")) {
		const frame = container.querySelector<HTMLElement>("[data-video-frame]");
		const button = container.querySelector<HTMLButtonElement>("[data-load-video]");
		const id = button?.dataset.youtubeId;
		if (!frame || !button || !id) continue;

		frame.hidden = false;
		button.addEventListener(
			"click",
			() => {
				const iframe = document.createElement("iframe");
				iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
				iframe.title = button.dataset.title ?? "";
				iframe.allow = allow;
				iframe.allowFullscreen = true;
				frame.replaceChildren(iframe);
				iframe.focus();
			},
			{ once: true },
		);
	}
}
