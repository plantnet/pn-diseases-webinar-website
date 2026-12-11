import { z } from "astro/zod";

export interface Deployment {
	site: string;
	base: string;
}

const deploymentEnv = z.object({
	WEBINAR_SITE_URL: z.url({ protocol: /^https?$/ }).default("http://localhost:4321"),
	WEBINAR_BASE_PATH: z
		.string()
		.regex(/^[\w\-/]*$/, "must be a URL path such as /my-repo")
		.default("/"),
});

function normaliseBase(path: string): string {
	const trimmed = path.replace(/^\/+|\/+$/g, "");
	return trimmed === "" ? "/" : `/${trimmed}`;
}

export function resolveDeployment(env: Record<string, string | undefined>): Deployment {
	const parsed = deploymentEnv.parse(env);
	return {
		site: new URL(parsed.WEBINAR_SITE_URL).origin,
		base: normaliseBase(parsed.WEBINAR_BASE_PATH),
	};
}
