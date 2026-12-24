// What the committed records of a work item say for its inspection sheet:
// the review rounds with their findings, the inspection's record, and the
// earlier inspections a later one followed.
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
  /** The base's name, without the commit of it the verdict's `target:` line holds beside it; the line's commit where the base was given by one. */
  base: string;
  item: string;
  gate: string | null;
  rounds: number;
  builtBy: string[];
  inspectedBy: string | null;
  model: string | null;
  rules: string | null;
}

/** One event that came back from the work item's pull request and was handed to the crafter, as a handed section of a batch's record holds it (#72, H4): a failed check or a comment, the check's name or the login of the comment's author, null for a deleted account, the batch's number, and the section's close, `open` where it holds none. A close `deferred`, which no pass of a batch is asked to write, reads as `rejected`, since the change was not made. */
export interface CameBackEvent {
  kind: "check" | "comment";
  name: string | null;
  batch: number;
  close: "open" | "fixed" | "rejected";
}

/** An event of what came back on an earlier inspection's way back, with its fix as the section's close block holds it (#72, H5): the commit a `fixed` close names, as written there, and the answer a close read as `rejected` gives; each null where the close is another or holds none. */
export interface CameBackFix extends CameBackEvent {
  commit: string | null;
  answer: string | null;
}

/** An inspection before the newest that cleared, as the head's `inspection.md` holds its verdict block (#66, H3). */
export interface EarlierInspection {
  /** Its run's number, counted from 1 in the file's order of verdict blocks. */
  run: number;
  /** The commit it cleared, whole. */
  commit: string;
  /** The oldest commit on the head's own line after `commit` that changed a path other than the closing records, whole, with its subject and whether git reads none of an `IADD-Routing:`, an `AICD-Routing:` and a `Seal-Routing:` trailer in its message, so that it was made outside the chain; or null where none stands, where the head does not hold `commit`, or where the next later block that clears a commit the head holds cleared a commit before that one, so that the lapse is that block's. */
  lapsedBy: { commit: string; subject: string; outsideChain: boolean } | null;
  /** The commits on the head's own line from `lapsedBy.commit` on, the oldest first, up to the one before the commit that lapsed the next inspection that cleared, or to the head where none did: the commits a stage of the way back from that lapse started at, which the sheet sums the ledger's entries over. None where `lapsedBy` is null. */
  wayBack: string[];
  /** What came back from the pull request on its way back: each handed section of the batch records a commit of `wayBack` added, the lowest batch first and each batch in its record's order, with its close read at the head (`daemon/came-back.ts#handedBetween`). None where `wayBack` is empty. A daemon of an earlier build sends no such field, and a client reads its absence as none. */
  cameBack?: CameBackFix[];
}

/** What the committed records of a work item say for its inspection sheet, read at the branch's head commit. The daemon sends each string cut at 2,000 characters. */
export interface BackRecords {
  /** The head commit the records were read at. */
  head: string;
  /** The inspection's record, or null where the newest verdict block clears nothing. */
  record: InspectionRecord | null;
  /** The name of the check that the base the chain reads the branch against names in `Test runner` (`daemon/test-runner.ts#testRunnerAt`), read when the records were, or absent where it names none and where git could not read the base. A daemon of an earlier build sends none, and a client reads its absence as none. */
  testRunner?: string;
  /** The commit that lapsed the inspection, or null where the inspection did not lapse or no commit is named. */
  lapsedBy: { commit: string; subject: string } | null;
  /** The earlier inspections, the oldest first. A daemon of an earlier build sends none, and a client reads its absence as none. */
  earlier?: EarlierInspection[];
  /** The rounds, the first first. */
  rounds: BackRound[];
  /** One for each call a stage's role was refused: the stage's kind and round, read from the row of `trail/refusals.md` that names it, as in `ruling 2`, and the rule's name. */
  refusals: { kind: ChainStageKind; round: number; rule: string }[];
  /** How many rows of `trail/refusals.md` were not read. */
  unreadRefusals: number;
  /** Each stage the head's records say ran, in the order the chain runs them: its kind, its round, or null where one file holds every run of its kind, the paths of the records it left from the work item's directory, and the commit its record says it read, as written there, or null where its form names none. */
  left: { kind: ChainStageKind; round: number | null; paths: string[]; read: string | null }[];
}
