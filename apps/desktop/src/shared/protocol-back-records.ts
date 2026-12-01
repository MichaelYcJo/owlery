// What the committed records of a work item say for its inspection sheet:
// the review rounds with their findings, and the inspection's record.
import type { ChainStageKind } from "./protocol-chain";

/** One place a finding names: a path from the repository's top, and the line or the span of lines its record writes after the colon, or null. */
export interface FindingPlace {
  path: string;
  lines: string | null;
}

/** A finding of a review round, as its committed record holds it. */
export interface BackFinding {
  number: number;
  /** The words of the finding's heading after its number. */
  says: string;
  severity: string;
  places: FindingPlace[];
  /** The fix pass's close, or null where the finding is open. */
  close: { verdict: "fixed" | "rejected" | "deferred"; commit: string | null; home: string | null; answer: string | null } | null;
  /** The earlier finding this one reopens, and the earlier finding or round it is a regression of. */
  reopens: { round: number; finding: number } | null;
  regression: { round: number; finding: number | null } | null;
}

/** One review round, as its committed record holds it. */
export interface BackRound {
  round: number;
  /** The commit the round block's `target:` names, or null where the record holds no round block the reader returns. */
  target: string | null;
  findings: BackFinding[];
  /** The earlier findings this round confirmed. */
  confirms: { round: number; finding: number }[];
  /** How many lines of the record the reader refused. */
  unread: number;
}

/** The inspection's record: the fields `docs/product.md` gives it, with who built and who inspected. */
export interface InspectionRecord {
  commit: string;
  branch: string | null;
  base: string;
  item: string;
  gate: string | null;
  rounds: number;
  builtBy: string[];
  inspectedBy: string | null;
  model: string | null;
  rules: string | null;
}

/** What the committed records of a work item say for its inspection sheet, read at the branch's head commit. The daemon sends each string cut at 2,000 characters. */
export interface BackRecords {
  /** The head commit the records were read at. */
  head: string;
  /** The inspection's record, or null where the newest verdict block clears nothing. */
  record: InspectionRecord | null;
  /** The commit that lapsed the inspection, or null where the inspection did not lapse or no commit is named. */
  lapsedBy: { commit: string; subject: string } | null;
  /** The rounds, the first first. */
  rounds: BackRound[];
  /** One for each call a stage's role was refused: the stage's kind and round, read from the row of `trail/refusals.md` that names it, as in `ruling 2`, and the rule's name. */
  refusals: { kind: ChainStageKind; round: number; rule: string }[];
  /** How many rows of `trail/refusals.md` were not read. */
  unreadRefusals: number;
  /** Each stage the head's records say ran, in the order the chain runs them: its kind, its round, or null where one file holds every run of its kind, the paths of the records it left from the work item's directory, and the commit its record says it read, as written there, or null where its form names none. */
  left: { kind: ChainStageKind; round: number | null; paths: string[]; read: string | null }[];
}
