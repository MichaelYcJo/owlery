// The roles of the approval line, and each kind of stage a chain runs with
// the place it marks on that line, which a line of the inbox, the approval
// line and a session's name read. Like every module of this folder, it
// draws nothing.
import type { ChainStageKind } from "../../shared/protocol-chain";

/** The four roles of the approval line, in its order. */
export const ROLES = ["framer", "crafter", "proofer", "inspector"] as const;
export type Role = (typeof ROLES)[number];

/** One place of the approval line: a role, how far it came, and its words. */
export interface ApprovalPlace {
  role: Role;
  /** The role's name, with one capital. */
  name: string;
  /** The class of the marks that gives the place its shape and its colour: `no-agent` for a place not started, for the crafter's place not read, and for two that have started, the inspector's that says "Gate passed" and the crafter's whose words end in "not finished", and `skipped` for a place out of the route that nothing says of. */
  state: "waiting" | "working" | "finished" | "failed" | "no-agent" | "skipped";
  /** Two words at most, under the name. */
  note: string;
  /** What the mark says after the role's name and a colon, before an age. */
  label: string;
  /** The time the mark's age counts from, or null where its words carry no age. */
  since: number | null;
  /** The line of text this place puts under the places, the role's name, a colon and the text, or null where it has none. Plain text, never markup. */
  under: string | null;
}

/** The words of the broad gate where the window names it: on the gate's line at the view's foot, on the approval line, and on a line of the inbox while the gate runs. */
export const GATE_HEAD = "Broad gate";

/**
 * Each kind of stage a chain runs: the stage in short, as a line of the
 * inbox names it while it runs, who runs it and what it is, and the place
 * it marks on the approval line, with the note under the role's name and
 * the mark's words while it works. The orchestrator's kinds belong to
 * none of the four roles and mark no place, and neither does the pull
 * request stage, which the daemon runs after the inspection. The broad gate is no role's
 * session, so its words name no role, and it marks the inspector's place,
 * since the inspection rests on it. `failed` is what the place says where the
 * stage failed, for a kind whose failure is no failure of its role: a
 * broad gate that failed leaves the inspector's place waiting for the person.
 * Every other kind's place then reads "Failed", with the failed mark. It
 * holds one row for each of `CHAIN_STAGE_KINDS`, so a kind added to the
 * protocol without its row here does not compile.
 */
export const STAGES: Record<ChainStageKind, { short: (round: number) => string; marks: { role: Role; note: (round: number) => string; label: (round: number) => string; failed?: Pick<ApprovalPlace, "state" | "note" | "label"> } | null }> = {
  route: { short: () => "Orchestrator, route", marks: null },
  frame: { short: () => "Framer, frame", marks: { role: "framer", note: () => "Framing", label: () => "Framing" } },
  build: { short: (phase) => `Crafter, phase ${phase}`, marks: { role: "crafter", note: (phase) => `Phase ${phase}`, label: (phase) => `Building phase ${phase}` } },
  round: { short: (round) => `Proofer, round ${round}`, marks: { role: "proofer", note: (round) => `Round ${round}`, label: (round) => `Round ${round}` } },
  "fix-pass": { short: () => "Crafter, fix pass", marks: { role: "crafter", note: () => "Fix pass", label: (round) => `Fix pass on round ${round}` } },
  judgment: { short: () => "Orchestrator, judgment", marks: null },
  ruling: { short: () => "Orchestrator, ruling", marks: null },
  gate: { short: () => GATE_HEAD, marks: { role: "inspector", note: () => GATE_HEAD, label: () => GATE_HEAD, failed: { state: "waiting", note: "Gate failed", label: "Gate failed" } } },
  inspection: { short: () => "Inspector, verdict", marks: { role: "inspector", note: () => "Judging", label: () => "Judging" } },
  "pull-request": { short: () => "Pull request", marks: null },
};
