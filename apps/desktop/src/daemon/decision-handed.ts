// A decision a stage hands the daemon to write into a work item's record, read
// as whatever arrived: whether the daemon keeps it, and what it keeps of it.
// The record's subject (`daemon-record.ts#RecordSubject.decided`) calls it
// before it asks the record's writer, and keeps the read of the store, the
// write, the read again, the times and the lists, and their order. It reads
// no state of the daemon and writes nothing.
import type { DecisionKind } from "../shared/protocol-decisions";
import { cutText } from "./daemon-text";

/** The kinds of a decision. */
export const DECISION_KINDS: readonly DecisionKind[] = ["route", "default", "scope", "answered", "chosen", "fold", "local"];

/** A decision as the daemon keeps it: its kind, what was decided, its grounds, why it is costly to undo and who decided, each text without the white space at its ends and cut at `daemon-text.ts#STATE_TEXT_CHARS`, and null where none was given. */
export interface DecisionKept {
  kind: DecisionKind;
  decided: string;
  grounds: string;
  heavy: string | null;
  by: string | null;
}

/**
 * What the daemon keeps of a decision handed to it, or nothing where it
 * refuses it: a decision that is no object, a kind that is none of
 * `DECISION_KINDS`, what was decided or grounds that are no text, a weight
 * or who decided that is given and is no text, and a text that is empty
 * once the white space at its ends is taken off. A weight or who decided
 * that is absent, or null, is kept as null.
 */
export function decisionHanded(decision: unknown): DecisionKept | undefined {
  const { kind, says, grounds, heavy = null, by = null } = (typeof decision === "object" && decision !== null ? decision : {}) as { kind?: unknown; says?: unknown; grounds?: unknown; heavy?: unknown; by?: unknown };
  if (!DECISION_KINDS.includes(kind as DecisionKind) || typeof says !== "string" || typeof grounds !== "string" || (heavy !== null && typeof heavy !== "string") || (by !== null && typeof by !== "string")) return undefined;
  const kept = { kind: kind as DecisionKind, decided: cutText(says.trim()), grounds: cutText(grounds.trim()), heavy: heavy === null ? null : cutText(heavy.trim()), by: by === null ? null : cutText(by.trim()) };
  if (kept.decided === "" || kept.grounds === "" || kept.heavy === "" || kept.by === "") return undefined;
  return kept;
}
