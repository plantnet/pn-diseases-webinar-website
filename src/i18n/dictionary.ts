import type { ShowcasePhotoKey } from "../config/showcase";

export interface Speaker {
	name: string;
	organisation: string;
	role: string;
	/** `https://` link to the speaker's professional page. */
	url?: string;
}

export interface ProgrammeItem {
	/** Wall-clock time as shown, e.g. "14 h 15". */
	time: string;
	title: string;
	speaker?: string;
}

export interface Stat {
	value: string;
	label: string;
}

export interface Step {
	title: string;
	text: string;
}

export interface Question {
	question: string;
	answer: string;
}

export interface Dictionary {
	meta: {
		title: string;
		description: (date: string) => string;
		/** Open Graph locale, e.g. "fr_FR". */
		ogLocale: string;
		siteName: string;
	};
	skipLink: string;
	hero: {
		logoLabel: string;
		eyebrow: string;
		heading: string;
		lede: string;
		/** Bold prefix of the audience line, with its colon. */
		audienceLabel: string;
		audience: string;
	};
	event: {
		/** BCP 47 tag for Intl date formatting, e.g. "fr-FR". */
		intlLocale: string;
		time: (hours: string, minutes: string) => string;
		timeRange: (from: string, to: string) => string;
		timeZone: (utcOffset: string) => string;
		format: string;
		localTime: (time: string, utcOffset: string, date: string | undefined) => string;
		registerLabel: string;
		registrationSoon: string;
		/** Shown under the registration button, or under the notice while the form is not online. */
		registrationRequired: string;
		addToCalendar: string;
		calendarGoogle: string;
		calendarOutlook: string;
		calendarFile: string;
		live: string;
		ended: (date: string) => string;
		replayHeading: string;
		watchOnYoutube: string;
		playHere: string;
		videoTitle: string;
		slides: string;
		calendarTitle: string;
		calendarLocation: string;
		calendarDescription: (pageUrl: string) => string;
	};
	programme: {
		heading: string;
		/** Shown instead of the list while `items` is empty. */
		upcoming: string;
		items: ProgrammeItem[];
	};
	speakers: {
		heading: string;
		people: Speaker[];
	};
	showcase: {
		heading: string;
		intro: string;
		stats: Stat[];
		photos: Record<ShowcasePhotoKey, { caption: string; alt: string }>;
		/** Prefixes each photographer's name. */
		photoCredit: string;
		diseasesLinkLabel: string;
	};
	contribute: {
		heading: string;
		intro: string;
		steps: Step[];
		/** Alt text of the official App Store badge. */
		appStore: string;
		/** Alt text of the official Google Play badge. */
		googlePlay: string;
		webApp: string;
	};
	faq: {
		heading: string;
		/** Asked first; the answer depends on whether the registration form is online. */
		registration: { question: string; answerSoon: string; answerOpen: string };
		items: Question[];
	};
	footer: {
		about: string;
		plantnetLinkLabel: string;
		contactLabel: string;
		support: string;
		supportLinkLabel: string;
		partnersHeading: string;
	};
}
