export function joinBase(base: string, path: string): string {
	const prefix = base.replace(/\/+$/, "");
	const suffix = path.replace(/^\/+/, "");
	return `${prefix}/${suffix}`;
}

export function withBase(path: string): string {
	return joinBase(import.meta.env.BASE_URL, path);
}

export function absoluteUrl(path: string, site: URL | undefined): string {
	if (!site) throw new Error("Astro `site` must be set to build absolute URLs");
	return new URL(withBase(path), site).toString();
}
