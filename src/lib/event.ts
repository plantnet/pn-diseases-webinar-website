import { z } from "astro/zod";
import { isTimeZone, zonedToInstant } from "./datetime";

const httpsUrl = z.url({ protocol: /^https$/ });

export const eventInputSchema = z
	.object({
		start: z.string(),
		end: z.string(),
		timeZone: z.string().refine(isTimeZone, "must be an IANA time zone such as Europe/Paris"),
		registrationUrl: httpsUrl.optional(),
		replay: z
			.object({
				youtubeId: z.string().regex(/^[\w-]{11}$/, "must be an 11-character YouTube video id"),
				slidesUrl: httpsUrl.optional(),
			})
			.optional(),
	})
	.transform((input, ctx) => {
		try {
			return {
				...input,
				start: zonedToInstant(input.start, input.timeZone),
				end: zonedToInstant(input.end, input.timeZone),
			};
		} catch (error) {
			ctx.addIssue({
				code: "custom",
				message: error instanceof Error ? error.message : String(error),
			});
			return z.NEVER;
		}
	})
	.refine((event) => event.end > event.start, "end must be after start");

export type EventInput = z.input<typeof eventInputSchema>;
export type WebinarEvent = z.output<typeof eventInputSchema>;

export function defineEvent(input: EventInput): WebinarEvent {
	return eventInputSchema.parse(input);
}
