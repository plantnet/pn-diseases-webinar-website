import type { Dictionary } from "./dictionary";
import { fr } from "./fr";

const dictionaries = { fr } as const satisfies Record<string, Dictionary>;

export type Locale = keyof typeof dictionaries;

export const defaultLocale: Locale = "fr";

export function isLocale(value: string | undefined): value is Locale {
	return value !== undefined && Object.hasOwn(dictionaries, value);
}

export function getDictionary(locale: Locale): Dictionary {
	return dictionaries[locale];
}
