// The openings of a closing memo's row: how the `answerer:` line of an open
// row says what kind of row it is, and how the `closure:` line of a closed row
// says the run or the record that closed it. The block grammar takes both
// lines as text (`record-blocks.ts#CLOSING_MEMO_BLOCK`), and this module reads
// the opening inside that text. The form a role follows stands in the role
// bundle's `skills/implement/SKILL.md` *4. The closing memo — only what the
// diff cannot show*, and each spelling stands once in the code, here.
//
// It reads an opening's spelling and no more: whether the phase, the commit or
// the path an opening names is there is `memo-hold.ts`'s to judge. It reads no
// file and no git, so a test and the daemon read alike.
import { stripped } from "./markdown-walk";

/**
 * How the `answerer:` line of an open row opens, by the row's kind, each as
 * the form spells it, with a coordinate's place between `<` and `>`. The line
 * ends at its opening, or goes on with a colon and any text.
 */
export const ANSWERER_OPENINGS = {
  /** The broad gate answers the item, run by Owlery or by the check on GitHub that the base names in `Test runner`. */
  broadGate: "the broad gate",
  /** An act after the pull request's merge first applies the promise, and phase `<N>` of the plan gives the run to that act. */
  laterAct: "a later act, phase <N>",
  /** The row names a part of the work item that is to merge in a later pull request and that the plan does not name, and `item:` says what the part brings. */
  laterPart: "a later part",
  /** The checks of the work item's own pull request run what the item names, from the workflow file `<path>`. */
  pullRequestChecks: "the pull request checks, `<path>`",
  /** The person takes the run after the inspection. */
  person: "the person",
  /** A row of none of the other kinds, which a later stage closes before the inspection. */
  beforeInspection: "before the inspection",
} as const;

/** How the `closure:` line of a closed row opens, by what closed the row, as `ANSWERER_OPENINGS` spells an open row's. The line goes on with a colon and what the run or the record showed of the item. */
export const CLOSURE_OPENINGS = {
  /** A run of `<command>` at `<commit>` closed the item. */
  ran: "ran `<command>` at `<commit>`",
  /** The record of the work item at `<path>` holds what closed the item. */
  recorded: "recorded in `<path>`",
} as const;

/** How the `closure:` line of a row opens that a person closes at a settle (issue #2023), before the person's words: who closed it, which names no run and no record, so it is neither of `CLOSURE_OPENINGS`, which a stage's row takes. A row carried to an issue there holds `carried to #<number>` in place of both. */
export const PERSON_CLOSES = "the person, at a settle: ";

/** The opening of an open row's `answerer:` line, with its coordinate: the phase of `frame/plan.md`, or the workflow file's path from the repository's top. */
export type AnswererOpening = { kind: "broadGate" | "laterPart" | "person" | "beforeInspection" } | { kind: "laterAct"; phase: number } | { kind: "pullRequestChecks"; path: string };

/** The opening of a closed row's `closure:` line, with its coordinate: the command and the commit it ran at, or the record's path from the work item's directory. */
export type ClosureOpening = { kind: "ran"; command: string; commit: string } | { kind: "recorded"; path: string };

/** What stands at each coordinate's place, as the form gives it: a path and a command stand between single backticks and hold none. */
const PLACES: Readonly<Record<string, string>> = {
  "<N>": "(?<phase>[1-9][0-9]*)",
  "<path>": "(?<path>[^`]+)",
  "<command>": "(?<command>[^`]+)",
  "<commit>": "(?<commit>[0-9a-f]{7,40})",
};

/** An `answerer:` line's opening ends the value or stands before a colon, so `the persons` opens with none. */
const ANSWERER_END = "(?=:|$)";
/** A `closure:` line's opening ends at its last backtick, which is a single one. */
const CLOSURE_END = "(?!`)";

/** The coordinates of the opening `spelling` where `text` opens with it and `end` holds after it, none for a spelling with no place, or null where it does not. A spelling holds no character a pattern reads as its own but at its places. */
function coordinates(text: string, spelling: string, end: string): Record<string, string | undefined> | null {
  const found = new RegExp(`^${spelling.replace(/<[A-Za-z]+>/gu, (place) => PLACES[place] ?? place)}${end}`, "u").exec(text);
  return found === null ? null : (found.groups ?? {});
}

/**
 * The opening the value of an open row's `answerer:` line holds, once the
 * white space at its ends is dropped, or null where it holds none. A spelling
 * is held letter for letter, so another case and two spaces hold none.
 */
export function answererOpening(value: string): AnswererOpening | null {
  const text = stripped(value);
  for (const kind of ["broadGate", "laterPart", "person", "beforeInspection"] as const) if (coordinates(text, ANSWERER_OPENINGS[kind], ANSWERER_END) !== null) return { kind };
  const phase = coordinates(text, ANSWERER_OPENINGS.laterAct, ANSWERER_END)?.phase;
  if (phase !== undefined) return { kind: "laterAct", phase: Number(phase) };
  const path = coordinates(text, ANSWERER_OPENINGS.pullRequestChecks, ANSWERER_END)?.path;
  return path === undefined ? null : { kind: "pullRequestChecks", path };
}

/**
 * The opening the value of a closed row's `closure:` line holds, read as
 * `answererOpening` reads one, or null where it holds none. Nothing after the
 * opening is read, so a value that lacks the colon or the words the form asks
 * for holds its opening all the same: whether the words say what closed the
 * item is a reader's judgment.
 */
export function closureOpening(value: string): ClosureOpening | null {
  const text = stripped(value);
  const ran = coordinates(text, CLOSURE_OPENINGS.ran, CLOSURE_END);
  if (ran?.command !== undefined && ran.commit !== undefined) return { kind: "ran", command: ran.command, commit: ran.commit };
  const path = coordinates(text, CLOSURE_OPENINGS.recorded, CLOSURE_END)?.path;
  return path === undefined ? null : { kind: "recorded", path };
}
