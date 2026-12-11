import { defineConfig } from "astro/config";
import { resolveDeployment } from "./src/lib/deployment";

const { site, base } = resolveDeployment(process.env);

export default defineConfig({
	site,
	base,
	trailingSlash: "ignore",
	i18n: {
		locales: ["fr"],
		defaultLocale: "fr",
		routing: {
			prefixDefaultLocale: false,
		},
	},
});
