// The recording of a Claude Code session whose agents worked in the
// background, `fixtures/claude-background-agents.json`: each hook event in
// the order it came, by what became of the agent it is about. No case starts
// `claude`.
import { readFileSync } from "node:fs";
import { join } from "node:path";

/** One hook event's input, as Claude Code gave it to the hook's command. */
export type HookInput = { hook_event_name: string; agent_id?: string; [field: string]: unknown };

/** What became of the agent of each part of the recording. */
export type Recorded = "ends by itself" | "stopped by the session" | "stopped by the person" | "turn interrupted" | "still running at the session's end";

const RECORDED = JSON.parse(readFileSync(join(__dirname, "fixtures", "claude-background-agents.json"), "utf8")) as { events: { stage: Recorded; payload: HookInput }[] };

/** The events of one part of the recording, in their order. */
export const recorded = (part: Recorded): HookInput[] => RECORDED.events.filter(({ stage }) => stage === part).map(({ payload }) => payload);

/** The events of a part up to and with the first `Stop`, at which the session's turn ends beside its agent, and those after it. */
export function atTurnEnd(part: Recorded): { until: HookInput[]; after: HookInput[] } {
  const events = recorded(part);
  const stop = events.findIndex(({ hook_event_name }) => hook_event_name === "Stop") + 1;
  return { until: events.slice(0, stop), after: events.slice(stop) };
}
