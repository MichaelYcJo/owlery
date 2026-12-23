// What the head of a workflow file or an inspector module file says of the
// text the Files tab draws, apart from the page that asks for its reading and
// draws it (../workflow-edit): how long a pause in the typing comes before a
// reading is asked, whether an answer is of the text the drawing holds, the
// sentence of what the loaders read, refused or could not be asked, how it
// stands while a newer text waits for its reading, the line the refused key
// stands on, and the menus that choose a stage's provider and model and a
// workflow's inspector module, each with where its value stands in the text,
// and which work items a save of the file changes.
// Like every module of this folder, it draws nothing.
import { joined } from "../../shared/inspection-sheet";
import type { FileEdit } from "../../shared/protocol-files";
import type { WorkItem } from "../../shared/protocol-work-item";
import { type DraftChoices, type DraftNamed, type DraftReading, type DraftRefusal, OWL_CHAIN } from "../../shared/protocol-workflow-draft";
import { lineOfKey, valueSpan } from "./json-places";

/** How long, in milliseconds, the text stands unchanged before its reading is asked, so a run of keys asks once at its end. It is chosen and not measured: one reading is a few runs of git in the daemon, and a person who stopped typing reads the answer a moment later. */
export const DRAFT_PAUSE_MS = 250;

/** What the head knows of a text: what the daemon answered of it, the first three null where the daemon does not know the request. */
export type DraftAnswer = Pick<DraftReading, "refusal" | "reads" | "unread" | "choices">;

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

/** One menu of the head: the names its value stands under in the text, from the top, what a screen reader and the pointer hear it named, the values it offers, the one of them the text holds, or null with the words the text's own value is named by where it holds another. */
export interface ChoiceMenu {
  names: readonly string[];
  label: string;
  options: readonly string[];
  value: string | null;
  notOffered: string | null;
}

/** One row of the head's choices: the names of the place of the text it is of, from the top, the name it opens with, its menus, and a sentence, null where every menu of the row stands. */
export interface ChoiceRow {
  names: readonly string[];
  name: string;
  menus: ChoiceMenu[];
  says: string | null;
}

/** What the head offers to choose in a text: its rows, and the sentence that stands in their place where the text offers none. */
export interface ChoicesShown {
  rows: ChoiceRow[];
  says: string | null;
}

/** The most characters a menu names a value by that it does not offer. */
const NOT_OFFERED_MOST = 40;

/** The object a value is, or null where it is none. */
const objectOf = (value: unknown): Readonly<Record<string, unknown>> | null => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null);

/** The value a text holds that a menu does not offer, as the menu names it: a string's own words, and a blank string and any other value as the text writes it, on one line and cut where it is long. */
function notOfferedSays(value: unknown, written: string): string {
  const words = typeof value === "string" && value.trim() !== "" ? value : written.replace(/\s+/gu, " ");
  return `${words.length > NOT_OFFERED_MOST ? `${words.slice(0, NOT_OFFERED_MOST - 1)}…` : words} (not offered)`;
}

/** What the row of the object `held`, which stands under `names` in `text`, offers: a menu for each of `parts` the object holds, and a sentence that names each it does not. */
function menusOf(text: string, names: readonly string[], held: Readonly<Record<string, unknown>>, parts: readonly { part: string; label: string; options: readonly string[] }[]): Pick<ChoiceRow, "menus" | "says"> {
  const menus: ChoiceMenu[] = [];
  const lacks: string[] = [];
  for (const { part, label, options } of parts) {
    const at = [...names, part];
    const span = valueSpan(text, at);
    if (span === null) {
      lacks.push(`\`${part}\``);
      continue;
    }
    const value = held[part];
    const offered = typeof value === "string" && options.includes(value) ? value : null;
    menus.push({ names: at, label, options, value: offered, notOffered: offered === null ? notOfferedSays(value, text.slice(span.from, span.to)) : null });
  }
  return { menus, says: lacks.length === 0 ? null : `The text holds no ${lacks.join(" and no ")} here.` };
}

/**
 * What the head offers to choose in the draft `text` of the file `named`
 * names, as the daemon's `choices` give the values: a row for each stage the
 * text holds, by the stage's name, with its provider and its model, and, for
 * a workflow, a row for its inspector module last. A module's one stage is
 * named by its key, `stage`. A value that is none of the choices stands in
 * its menu, named as not offered (S19). Where the text holds no JSON, or no
 * object where a stage or the file's top stands, what cannot be found is
 * offered no menu and a sentence says why (S20). Null where the daemon gave
 * no choices, as one of an earlier build gives none.
 */
export function choicesShown(named: DraftNamed, choices: DraftChoices | undefined, text: string): ChoicesShown | null {
  if (choices === undefined) return null;
  const chosen = named.kind === "workflow" ? "The provider and the model of each stage and the inspector module are" : "The provider and the model are";
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^\uFEFF/u, ""));
  } catch {
    return { rows: [], says: `${chosen} chosen here once the text holds JSON.` };
  }
  const top = objectOf(json);
  if (top === null) return { rows: [], says: `${chosen} chosen here once the text holds an object.` };
  const stageRow = (name: string, names: readonly string[], value: unknown): ChoiceRow => {
    const stage = objectOf(value);
    if (stage === null) return { names, name, menus: [], says: "The text holds no object here." };
    const of = named.kind === "workflow" ? ` of the stage ${name}` : "";
    const offered = menusOf(text, names, stage, [
      { part: "provider", label: `The provider${of}`, options: choices.providers },
      { part: "model", label: `The model${of}`, options: choices.models },
    ]);
    return { names, name, ...offered };
  };
  if (named.kind === "inspector") return { rows: [stageRow("stage", ["stage"], top.stage)], says: null };
  const stages = objectOf(top.stages);
  const rows = Object.entries(stages ?? {}).map(([name, value]) => stageRow(name, ["stages", name], value));
  const inspector: ChoiceRow = { names: ["inspector"], name: "inspector", ...menusOf(text, [], top, [{ part: "inspector", label: "The inspector module", options: choices.inspectors }]) };
  return { rows: [...(stages === null ? [{ names: ["stages"], name: "stages", menus: [], says: "The text holds no object here." }] : rows), inspector], says: null };
}

/** What the head says of the work items a save changes: whether it changes this one, the other work items whose branch chooses a file of the same name, null where there is none, and what a commit of the module this one is inspected under stops, null for any other file. */
export interface SavesSaid {
  own: string;
  others: string | null;
  stops: string | null;
}

/** Whether a save of the file commits, as the daemon's read of it says: for a file that takes no save, as one whose line breaks are of two kinds, the read says that none commits, and what a commit of it changes is said all the same. */
export function saveCommits(edit: Pick<FileEdit, "readOnly" | "commits"> | null | undefined): boolean {
  return edit?.readOnly !== null || edit.commits;
}

/** What a work item says of the workflow it runs. */
type Runs = Pick<WorkItem, "id" | "repoId" | "title" | "workflow">;

/** Whether the head of a work item's branch chooses the workflow, or a workflow that names the module, that `named` names. */
const runsFile = (named: DraftNamed, { workflow }: Runs): boolean => (named.kind === "workflow" ? workflow?.name : workflow?.inspector) === named.name;

/** Whether a save of the file changes the work item it is made in, and where it does not, or Owlery cannot tell, why (S23, S24, S27). `commits` is whether the save commits. */
function ownSays(named: DraftNamed, workItem: Runs, commits: boolean): string {
  if (!commits) return "A save commits nothing here, so it changes no work item until the file is committed.";
  if (runsFile(named, workItem)) return "A save changes this work item, at its next step.";
  const { workflow } = workItem;
  if (workflow == null) return "Owlery cannot read which workflow this work item runs, so it cannot say whether a save changes it.";
  const runs = named.kind === "workflow" ? `this one runs \`${workflow.name}\`` : workflow.inspector === null ? `the workflow \`${workflow.name}\` of this one names no inspector module that reads` : `this one is inspected under \`${workflow.inspector}\``;
  return `A save changes no work item now: ${runs}, and each work item reads its own branch.`;
}

/**
 * What the head of the file `named` names says of the work items a save
 * changes, in the work item `workItem`, with `listed` the work items the
 * daemon lists, that one among them: a save that commits does so on that one's branch, and
 * each work item reads its workflow and its module at the head of its own.
 * Each other work item of the repository whose branch chooses a file of the
 * name, held there or not, is named by its title, in the order of the lists,
 * after what holds of them, so a person reads that first however many there
 * are. Null where the daemon sent nothing of the work item's workflow (S29),
 * and for a file of the name `owl-chain`, which no work item runs and whose
 * reading says that it stops every stage (S7).
 */
export function savesSays(named: DraftNamed, workItem: Runs, listed: readonly Runs[], commits: boolean): SavesSaid | null {
  if (workItem.workflow === undefined || named.name === OWL_CHAIN) return null;
  const titles = listed.filter((other) => other.id !== workItem.id && other.repoId === workItem.repoId && runsFile(named, other)).map(({ title }) => `"${title}"`);
  return {
    own: ownSays(named, workItem, commits),
    others: titles.length === 0 ? null : titles.length === 1 ? `Until a commit of the file reaches its branch through its base, ${titles[0] ?? ""} reads what its own branch holds.` : `Until a commit of the file reaches their branches through their bases, these read what their own branches hold: ${joined(titles)}.`,
    stops: named.kind === "inspector" && runsFile(named, workItem) ? "A commit of this branch that changes the module stops this work item's broad gate and inspection until the change merges through another branch." : null,
  };
}
