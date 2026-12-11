import type { Speaker } from "../i18n/dictionary";
import type { WebinarEvent } from "./event";

export interface EventPageData {
	event: WebinarEvent;
	name: string;
	description: string;
	pageUrl: string;
	imageUrl: string;
	language: string;
	audience: string;
	speakers: readonly Speaker[];
	organiser: { name: string; url: string };
}

/** A schema.org `Event` for search engines, see https://schema.org/Event. */
export function eventJsonLd(data: EventPageData): Record<string, unknown> {
	const { event } = data;
	return {
		"@context": "https://schema.org",
		"@type": "Event",
		name: data.name,
		description: data.description,
		startDate: event.start.toISOString(),
		endDate: event.end.toISOString(),
		eventStatus: "https://schema.org/EventScheduled",
		eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
		location: { "@type": "VirtualLocation", url: data.pageUrl },
		image: [data.imageUrl],
		inLanguage: data.language,
		audience: { "@type": "Audience", audienceType: data.audience },
		url: data.pageUrl,
		organizer: { "@type": "Organization", ...data.organiser },
		performer: data.speakers.map((speaker) => ({
			"@type": "Person",
			name: speaker.name,
			...(speaker.url && { url: speaker.url }),
			jobTitle: speaker.role,
			affiliation: { "@type": "Organization", name: speaker.organisation },
		})),
		...(event.registrationUrl && {
			offers: {
				"@type": "Offer",
				url: event.registrationUrl,
				availability: "https://schema.org/InStock",
			},
		}),
		...(event.replay && {
			recordedIn: {
				"@type": "VideoObject",
				name: data.name,
				embedUrl: `https://www.youtube-nocookie.com/embed/${event.replay.youtubeId}`,
				thumbnailUrl: data.imageUrl,
				uploadDate: event.end.toISOString(),
			},
		}),
	};
}

/** JSON for an inline `<script>`: `<` is escaped so the content can never close the element. */
export function serialiseJsonLd(data: Record<string, unknown>): string {
	return JSON.stringify(data).replaceAll("<", "\\u003c");
}
