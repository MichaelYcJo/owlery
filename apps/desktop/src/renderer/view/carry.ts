// The dialog that carries a decision the person reversed to an issue (#139,
// `frame/design.md` A1 to A4, A8 and A11), or another row that keeps a
// directory at a settle (#2023, S13 to S16), apart from the page that draws it:
// what it says of the draft the daemon answered with
// (`src/shared/protocol-carry.ts`), which issue the fields name, whether its
// button carries, what the fields hold where the dialog opens again on what
// the person already typed for, and the sentences of a carry's
// answers. The daemon drafts, opens the issue and writes the commit
// (`src/daemon/daemon-carry.ts`). Like every module of this folder, it draws
// nothing.
import type { CarryDraft, Carried, CarryOf, CarryTo } from "../../shared/protocol-carry";
import type { CarriedRow, RowEnds } from "../../shared/protocol-settle";
import { rowName } from "./answer-row";
import { refusalSays } from "./connection";

/** What the dialog is open on: its repository's id, the work item in whose worktree the carry is made, absent where it is made in the repository's main checkout, the work item's directory as the settle's plan or `WorkItem.lateReversals` names it, and the decision's id, or the row in its place. */
export type CarryTarget = { repositoryId: number; workItemId?: number; directory: string } & CarryOf;

/** The row, where a press of this window carries it: null for a row that `carry` does not end. A step has no carry, since the person files its issue as the step says. */
export function carriable(ends: RowEnds | undefined): CarriedRow | null {
  return ends === undefined || ends.row.is === "step" || !ends.does.includes("carry") ? null : ends.row;
}

/** What is carried as a sentence names it, before "of" its directory. */
export function carryName({ decision, row }: CarryOf): string {
  return row === undefined ? `decision ${String(decision)}` : rowName(row);
}

/** A sentence's text with its first letter a capital. */
const opening = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** What the daemon answered the ask for a draft with: the draft, or its refusal, which names a request the daemon does not know as `unknown`. */
export type CarryDrafted = CarryDraft | { refusal: { message: string; unknown?: true } };

/** The texts of the dialog's three fields. */
export interface CarryFields {
  title: string;
  body: string;
  issue: string;
}

/** What the window keeps of what the person opened the dialog on, until it is carried or the page loads again: the draft the daemon gave last, the texts the fields' texts started from, those texts, and the sentence of a carry whose issue stands and whose commit was not made, or whose issue GitHub may hold, or of one refused since another carry of the same had opened its issue, or empty, which the dialog says again each time it opens. */
export interface KeptCarry {
  draft: CarryDraft;
  from: Pick<CarryFields, "title" | "body">;
  fields: CarryFields;
  opened: string;
}

/** What the dialog holds: what it is open on, the daemon's answer to the ask for the draft, or null until it answers, the fields' texts, whether a carry of the same waits for its answer, the refusal of the last carry, or empty, and whether the record changed under texts the person typed. */
export interface CarryState {
  target: CarryTarget;
  drafted: CarryDrafted | null;
  fields: CarryFields;
  carrying: boolean;
  refused: string;
  changed: boolean;
}

/** What the dialog says, and the state of its fields and its button. */
export interface CarryWords {
  head: string;
  /** What the carry does, and the repository its issue goes to. */
  scope: string;
  /** What stands in place of the fields: `READING_SAYS` until the draft is read, the refusal of a draft that could not be read, and empty once one is read. */
  reading: string;
  /** Whether the fields are drawn, are drawn once the draft is read, or are not drawn. */
  fields: "drawn" | "coming" | "none";
  /** The sentence above the fields: why the draft is blocked, or that the record changed under what the person typed, or empty. */
  above: string;
  /** Whether the fields take what is typed. */
  takes: boolean;
  refusal: string;
  /** The sentence of a carry whose answer is awaited, in the refusal's place, or empty. */
  waits: string;
  submit: { label: string; enabled: boolean };
  /** The label of the button that closes the dialog: "Cancel", and "Close" while the answer is awaited, since a close stops no carry that was sent. */
  close: string;
}

/** What the dialog says until the draft is read. */
export const READING_SAYS = "Reading the record…";

/** What a carry of each kind of row writes in its record, and what of the row then stands in the issue, as far as its text says it. */
const ROW_CARRIES: Record<CarriedRow["is"], { writes: string; holds: string }> = {
  question: { writes: "writes the question as carried to it", holds: "the question" },
  ask: { writes: "writes the question as carried to it", holds: "the question" },
  memo: { writes: "closes the row as carried to it", holds: "what the row names" },
  plan: { writes: 'writes "deferred" and its number into the Status cell of each open phase', holds: "what is left to build" },
};

/** What the dialog says a carry of a row writes, on the branch named, and what becomes of the directory. */
function rowScope({ is }: CarriedRow, on: string): string {
  const { writes, holds } = ROW_CARRIES[is];
  return `${writes} in one commit on ${on}, which it does not push. ${is === "plan" ? "A later part of the work is built from the directory's records. " : ""}Once no other row keeps the directory, "Settle" removes it, and the issue's own text and the repository's history are then what holds ${holds}.`;
}

/** What the dialog says the carry does: it names the repository of the draft at its web address, or, where none is read, the remote it is read from, what is written, and where its commit lands: in the main checkout, for a row on the branch the draft names, or on the branch of the work item whose worktree a decision is carried in. */
export function scopeSays({ row, workItemId }: Pick<CarryTarget, "row" | "workItemId">, draft: Pick<CarryDraft, "repository" | "branch"> | null): string {
  const repository = draft?.repository ?? null;
  const opens = `Owlery opens an issue in ${repository === null ? "the repository this checkout's remote origin names" : new URL(repository).pathname.slice(1)} under your GitHub account, or takes the one there that you name below, and`;
  if (row !== undefined) return `${opens} ${rowScope(row, draft?.branch == null ? "the branch the main checkout stands on" : `the branch ${draft.branch}`)}`;
  return `${opens} writes the decision as carried to it in one commit ${workItemId !== undefined ? "on the work item's branch, which it does not push." : "in the main checkout, which it does not push; after that, the settle no longer keeps the directory for this decision."}`;
}
/** What the field of an issue that exists asks for, until something is typed. */
export const ISSUE_ASKS = "A number, such as 12";
/** The sentence beside the field of an issue that exists. */
export const ISSUE_SAYS = "Owlery adds nothing to that issue, neither the title nor the body above.";
/** The label of the button that opens an issue, and of the one that carries to an issue that exists. */
export const OPENS = "Open the issue and carry";
export const CARRIES = "Carry to this issue";
/** What stands above the fields where the record's block changed since the draft the person's texts started from. */
export const CHANGED_SAYS = "The record changed since you wrote the text below, so read it against the record again. A field you leave empty holds the record's own text when you open this again.";

/** The number the field of an issue that exists holds, with or without a `#` before it: null where the field is empty, and `undefined` where its text is no issue's number. */
export function issueNumber(text: string): number | null | undefined {
  const typed = text.trim();
  if (typed === "") return null;
  const number = /^#?([1-9][0-9]*)$/u.exec(typed)?.[1];
  return number !== undefined && Number.isSafeInteger(Number(number)) ? Number(number) : undefined;
}

/** Where the fields' texts carry it: to the issue named, or to a new one with the title and the body, or null where they name neither: an empty title, or a text for the number that is no number, which names no issue and must not open one. */
export function carryTo(fields: CarryFields): CarryTo | null {
  const issue = issueNumber(fields.issue);
  if (issue === undefined) return null;
  if (issue !== null) return { issue };
  return fields.title.trim() === "" ? null : { title: fields.title, body: fields.body };
}

/** What the dialog says of the state it holds. */
export function carryDialog(state: CarryState): CarryWords {
  const { target, drafted, fields, carrying, refused, changed } = state;
  const issue = issueNumber(fields.issue);
  const said = {
    head: `Carry to an issue: ${target.directory}, ${carryName(target)}`,
    scope: scopeSays(target, drafted !== null && !("refusal" in drafted) ? drafted : null),
    above: "",
    takes: false,
    refusal: "",
    waits: carrying ? `Owlery is carrying ${target.row === undefined ? "the decision" : rowName(target.row)}. Closing this dialog does not stop it, and Owlery says here or in ${target.workItemId === undefined ? "the settle's dialog" : "the status line"} how it ended.` : "",
    submit: { label: OPENS, enabled: false },
    close: carrying ? "Close" : "Cancel",
  };
  if (drafted === null) return { ...said, reading: READING_SAYS, fields: "coming" };
  if ("refusal" in drafted) return { ...said, reading: refusalSays(drafted.refusal), fields: "none" };
  return {
    ...said,
    reading: "",
    fields: "drawn",
    above: drafted.blocked ?? (changed ? CHANGED_SAYS : ""),
    takes: !carrying,
    refusal: carrying ? "" : refused,
    submit: { label: issue === null || issue === undefined ? OPENS : CARRIES, enabled: drafted.blocked === null && !carrying && carryTo(fields) !== null },
  };
}

/**
 * What the fields hold once `draft` is read, given what the window keeps of
 * what is carried: the draft's texts, and each text the person typed in place of
 * them, so a text typed before a refusal that asks to open the dialog again
 * stands when it is opened again. A text that differs from the draft it
 * started from is the person's, and an emptied one is the draft's again. A
 * person's text, and the text it started from, name the commit of the new
 * draft in place of the old one's, and `changed` says that the record reads
 * otherwise than where a person's text started.
 */
export function fieldsOf(kept: KeptCarry | undefined, draft: CarryDraft): { fields: CarryFields; from: KeptCarry["from"]; changed: boolean } {
  const of = (part: "title" | "body"): { text: string; from: string } => {
    if (kept === undefined || kept.fields[part].trim() === "" || kept.fields[part] === kept.from[part]) return { text: draft[part], from: draft[part] };
    const now = (text: string): string => text.replaceAll(kept.draft.commit, draft.commit);
    return { text: now(kept.fields[part]), from: now(kept.from[part]) };
  };
  const [title, body] = [of("title"), of("body")];
  return { fields: { title: title.text, body: body.text, issue: kept?.fields.issue ?? "" }, from: { title: title.from, body: body.from }, changed: title.from !== draft.title || body.from !== draft.body };
}

/** The verb a sentence says of what is carried, of which the plan's phases are many. */
const wasOf = ({ row }: Pick<CarryTarget, "row">): string => (row?.is === "plan" ? "were" : "was");

/** The sentence of a carry whose commit was made, which the dialog of the settle says under its heading, and the status line where the dialog was opened from a work item's view: what was carried, and the issue it went to by its number, its repository and its title. */
export function carriedSays(target: CarryTarget, carried: Carried): string {
  return `${opening(carryName(target))} of ${target.directory} ${wasOf(target)} carried to #${String(carried.issue)} of ${new URL(carried.url).pathname.split("/").slice(1, 3).join("/")}, "${carried.title}".`;
}

/** The sentence of a carry whose issue stands and whose commit was not made: the issue, which Owlery opened or the person named, and why. */
export function unwrittenSays(carried: Carried, unwritten: string, opened: boolean): string {
  const number = `#${String(carried.issue)}`;
  return opened ? `Issue ${number} was opened, ${carried.url}, and the record was not written as carried to it: ${unwritten}` : `The record was not written as carried to ${number}, "${carried.title}": ${unwritten}`;
}

/** What the dialog of the carry adds to `unwrittenSays` where Owlery opened the issue, whose number it put into the field of an issue that exists. */
export const NEXT_PRESS_SAYS = "Its number stands in the field above, so the next press opens no second issue.";

/** The sentence of a refused carry where the dialog of the carry no longer stands to show it. */
export function notCarriedSays(target: CarryTarget, why: string): string {
  return `${opening(carryName(target))} of ${target.directory} ${wasOf(target)} not carried: ${why}`;
}
