export type EventPhase = "upcoming" | "live" | "ended" | "replay";

export const eventPhases: readonly EventPhase[] = ["upcoming", "live", "ended", "replay"];

export interface PhaseTimes {
	start: Date;
	end: Date;
	replay?: unknown;
}

export function eventPhase(event: PhaseTimes, now: Date): EventPhase {
	if (now < event.start) return "upcoming";
	if (now < event.end) return "live";
	return event.replay ? "replay" : "ended";
}

/** Milliseconds until the phase next changes, or undefined once the event is over. */
export function msUntilNextPhase(event: PhaseTimes, now: Date): number | undefined {
	if (now < event.start) return event.start.getTime() - now.getTime();
	if (now < event.end) return event.end.getTime() - now.getTime();
	return undefined;
}
