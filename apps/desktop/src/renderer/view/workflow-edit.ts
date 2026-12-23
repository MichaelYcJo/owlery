// What the head of a workflow file or an inspector module file says of the
// text the Files tab draws, apart from the page that asks for its reading and
// draws it (../workflow-edit): how long a pause in the typing comes before a
// reading is asked, whether an answer is of the text the drawing holds, the
// sentence of what the loaders read, refused or could not be asked, how it
// stands while a newer text waits for its reading, and the line the refused
// key stands on. Like every module of this folder, it draws nothing.
import type { DraftNamed, DraftReading, DraftRefusal } from "../../shared/protocol-workflow-draft";
import { lineOfKey } from "./json-places";

/** How long, in milliseconds, the text stands unchanged before its reading is asked, so a run of keys asks once at its end. It is chosen and not measured: one reading is a few runs of git in the daemon, and a person who stopped typing reads the answer a moment later. */
export const DRAFT_PAUSE_MS = 250;

/** What the head knows of a text: what the daemon answered of it, all three null where the daemon does not know the request. */
export type DraftAnswer = Pick<DraftReading, "refusal" | "reads" | "unread">;

/** A text with what the daemon answered of it. */
export interface DraftRead {
  text: string;
  answer: DraftAnswer;
}

/** How a person reads the kind of the file. */
const KINDS = { workflow: "workflow", inspector: "inspector module" } as const;

/** Whether the daemon's answer to `requestId` is of the text the drawing holds: it answers the request that waits, and the text is still the one that request sent. Every other answer changes nothing the head says or marks (S11). */
export function answersText(asked: { requestId: number; text: string } | null, requestId: number, text: string): boolean {
  return asked !== null && asked.requestId === requestId && asked.text === text;
}

/** What the daemon's refusal of a request for a reading leaves the head to say: its sentence of why none was made, and nothing where the daemon does not know the request, as one of an earlier build does not (S15, S16). */
export function refusedAsk(refusal: { message: string; unknown?: true }): DraftAnswer {
  return { refusal: null, reads: null, unread: refusal.unknown === true ? null : refusal.message };
}

/** The sentence of an answer: the loaders' refusal whole, what they read, or why no reading was made. Null where the answer holds none. */
function answerSays(named: DraftNamed, { refusal, reads, unread }: DraftAnswer): string | null {
  if (refusal !== null) return refusal.says;
  if (reads === null) return unread;
  if (reads.kind === "workflow") return `Owlery reads this workflow: its skeleton is \`${reads.skeleton}\` and its inspector module is \`${reads.inspector}\`.`;
  return `Owlery reads this inspector module: its ${reads.checks.length === 1 ? "check is" : "checks are"} ${reads.checks.map((check) => `\`${check}\``).join(", ")}.`;
}

/**
 * What the head says of the text the drawing holds: the sentence, null where
 * it says none, whether it is the loaders' refusal of that very text, and
 * whether a reading of it is still to come. Before the first answer it says
 * that the file is being read. Once the text changed it goes on showing the
 * sentence of the text before, so a person reads what they are putting right,
 * and never as a refusal of the text that now stands.
 */
export function draftSays(named: DraftNamed, read: DraftRead | null, text: string): { says: string | null; refused: boolean; waits: boolean } {
  if (read === null) return { says: `Reading the ${KINDS[named.kind]}.`, refused: false, waits: true };
  const current = read.text === text;
  return { says: answerSays(named, read.answer), refused: current && read.answer.refusal !== null, waits: !current };
}

/** The line, from 1, of the draft `text` of the file at `path` that the refusal marks: that of the key it names, or of the nearest key above it that the text holds, and that of the draft's `inspector` where it names another file, as the module a workflow names. Null where it names no file or no key of the draft (S3 to S5, S7). */
export function refusedLine(path: string, text: string, refusal: DraftRefusal | null): number | null {
  if (refusal === null || refusal.file === null) return null;
  if (refusal.file !== path) return lineOfKey(text, "inspector");
  return refusal.key === null ? null : lineOfKey(text, refusal.key);
}
