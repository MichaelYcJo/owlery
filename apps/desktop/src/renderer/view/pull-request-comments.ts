// What a work item's view shows of what logins other than the person's own
// wrote on its pull request (`frame/design.md` C6 to C8 of #71), apart from
// the page that draws it: the people's events and then the bots', each with
// its author, what it is, its place on the diff's lines, its age, its
// address, its text and what the person did with it, and the sentence under
// them; and the pick of each check that failed at its head, which the hand
// takes with the comments (`frame/design.md` W1 of #72). The texts come from
// the daemon's answer to `readPullRequestComments`, which
// ../pull-request-comments asks for and holds. A row shows a text, and a pick
// a check's name, with a sign in the place of what a person cannot see
// (`shared/unseen-text.ts#seenText`), as the batch and the crafter's prompt
// give them, and a pick of a comment holds for the text it was made on, which
// is the text a hand carries. Like every module of this folder, it draws
// nothing.
import { joined } from "../../shared/inspection-sheet";
import type { CommentEvent, CommentPlace, FailedCheckRef, HandedCommentRef } from "../../shared/protocol-github";
import type { WorkItem } from "../../shared/protocol-work-item";
import { seenText } from "../../shared/unseen-text";
import { pullRequestOf } from "../../shared/work-item-reads";
import { writerOf } from "../../shared/came-back";
import { ageOf } from "./words";

/** The label above the bots' events. */
export const FROM_BOTS = "From bots";

/** The words of the button that sets the picked events aside, and of an event the person set aside. */
export const SET_ASIDE = "Set aside";

/** The words of the button that hands the picked events to the crafter as one batch. */
export const HAND = "Hand to the crafter";

/** What the part says until the daemon answers the read of the texts. */
export const TEXTS_READING = "Reading what was written.";

/** What an event's row says in place of its text where the daemon keeps none of it. */
export const TEXT_NOT_KEPT = "Owlery keeps no text of this.";

/** What an event's row says in place of its text where GitHub gave it no words, as an approval with none. */
export const NO_WORDS = "No words.";

/** What the window last read of the texts of a work item's events (../pull-request-comments): the work item and the texts by kind and id, or the daemon's refusal of the read in its words. */
export type CommentTextsRead = { workItemId: number } & ({ texts: readonly { kind: CommentEvent["kind"]; id: number; text: string }[] } | { refusal: string });

/** One event's row of the part. */
export interface CommentRow {
  /** The event's kind and id as one text (`eventKey`), which a pick holds. */
  key: string;
  event: Pick<CommentEvent, "kind" | "id">;
  /** The author's login, or "A deleted account". */
  author: string;
  /** What the event is, after the author's login: "approved", "requested changes", "reviewed", "commented on lines", "commented on a file" or "commented". */
  what: string;
  /** For a comment on the diff, the words of the button that opens its place in the Changes tab, the path and its lines as a `location:` names them, with what the button's title says and the place it opens; null for the other kinds. */
  place: { label: string; title: string; opens: CommentPlace } | null;
  /** How long ago GitHub's time of it is. */
  age: string;
  url: string;
  /** Its text whole, as `seenText` shows it, `NO_WORDS` where GitHub gave none, `TEXT_NOT_KEPT` where the daemon's answer holds none of it, or nothing until the window holds an answer. */
  text: string;
  /** The text the row shows as the daemon sent it, which a pick is made on and a hand carries: empty where GitHub gave no words, and null while the row shows none, until the window holds an answer, where the daemon refused the read and where its answer holds none of it. */
  given: string | null;
  /** What the person did with it: "Handed in batch" and the batch's number, "Set aside", or nothing for an open event. */
  state: string;
  /** Whether the person can pick it: every event but one handed to the crafter. */
  pickable: boolean;
}

/** The pick of one check that failed at the pull request's head, which its row in the checks' list draws. */
export interface CheckPick {
  /** The check's name as one text (`checkKey`), which a pick holds. */
  key: string;
  /** The check as a hand names it, its name as GitHub gives it. */
  check: FailedCheckRef;
  /** Its name as `seenText` shows it. */
  name: string;
  /** What the person did with it: "Handed in batch" and the batch's number, or nothing for an open check. */
  state: string;
  /** Whether the person can pick it: every check but one handed to the crafter. */
  pickable: boolean;
}

/** What the view's pull request section shows of the events of its work item's pull request. */
export interface CommentsFacts {
  /** The people's events, oldest first. */
  people: CommentRow[];
  /** The bots' events, oldest first, which stand under `FROM_BOTS`. */
  bots: CommentRow[];
  /** The sentence under the events: `TEXTS_READING` until the window holds an answer of this work item's texts, the daemon's refusal of the read in its words, or nothing, and nothing where no comment event stands. */
  says: string;
  /** The pick of each check that failed at the pull request's head, in the order the pull request lists them. */
  checks: CheckPick[];
}

/** An event's kind and id as one text, which tells two events apart. */
export function eventKey(event: Pick<CommentEvent, "kind" | "id">): string {
  return `${event.kind}:${String(event.id)}`;
}

/** A failed check's name as one text, which no comment event's key is. */
export function checkKey(name: string): string {
  return `check:${name}`;
}

const REVIEW_SAYS: Record<NonNullable<CommentEvent["review"]>, string> = { approved: "approved", "changes-requested": "requested changes", commented: "reviewed" };

/** What an event is, as its row says it after the author's login. */
function whatOf(event: CommentEvent): string {
  if (event.kind === "review") return REVIEW_SAYS[event.review ?? "commented"];
  if (event.kind === "line") return event.place?.lines ? "commented on lines" : "commented on a file";
  return "commented";
}

/** A comment's place as a `location:` names it: the path and its lines, as in `src/login.ts:3-4`, `src/login.ts:3` for one line, and the path alone for a comment on a file with no line. */
export function placeLabel(place: CommentPlace): string {
  const { path, lines } = place;
  if (lines === null) return path;
  return lines.first === lines.last ? `${path}:${String(lines.first)}` : `${path}:${String(lines.first)}-${String(lines.last)}`;
}

/** What an event's row shows of what the person did with it. */
function stateOf(taken: CommentEvent["taken"] | undefined): string {
  if (taken === null || taken === undefined) return "";
  return taken === "set aside" ? SET_ASIDE : `Handed in batch ${String(taken)}`;
}

/** The row of one event, `texts` being the texts of this work item's answer, or null where the window holds none. */
function rowOf(event: CommentEvent, texts: CommentTextsRead | null, now: number): CommentRow {
  const kept = texts !== null && "texts" in texts ? texts.texts.find((text) => text.kind === event.kind && text.id === event.id) : undefined;
  const given = !event.words ? "" : (kept?.text ?? null);
  const text = given === "" ? NO_WORDS : given !== null ? seenText(given) : texts !== null && "texts" in texts ? TEXT_NOT_KEPT : "";
  const place = event.place === null ? null : { label: placeLabel(event.place), title: `Open ${placeLabel(event.place)} in the Changes tab`, opens: event.place };
  return { key: eventKey(event), event: { kind: event.kind, id: event.id }, author: writerOf(event.author), what: whatOf(event), place, age: ageOf(Date.parse(event.written), now), url: event.url, text, given, state: stateOf(event.taken), pickable: typeof event.taken !== "number" };
}

/**
 * The facts of the events of a work item's pull request as its view lists
 * them, `read` being what the window last read of the texts and `now` the
 * time the ages are counted to: the people's events and then the bots', each
 * group in the order of GitHub's times, oldest first, as the pull request
 * holds them, and the pick of each check that failed at its head. Null where
 * the work item has no pull request or its pull request holds neither, as
 * one a daemon of an earlier build sent.
 */
export function commentsFacts(workItem: WorkItem, read: CommentTextsRead | null, now: number): CommentsFacts | null {
  const pullRequest = pullRequestOf(workItem);
  const events = pullRequest?.comments ?? [];
  const failed = (pullRequest?.failedChecks ?? []).filter((event) => event.head === pullRequest?.head);
  if (events.length === 0 && failed.length === 0) return null;
  const ours = read !== null && read.workItemId === workItem.id ? read : null;
  const rows = events.map((event) => ({ bot: event.bot, row: rowOf(event, ours, now) }));
  return {
    people: rows.filter(({ bot }) => !bot).map(({ row }) => row),
    bots: rows.filter(({ bot }) => bot).map(({ row }) => row),
    says: events.length === 0 ? "" : ours === null ? TEXTS_READING : "refusal" in ours ? ours.refusal : "",
    checks: failed.map(({ name, taken }) => ({ key: checkKey(name), check: { kind: "check", name }, name: seenText(name), state: stateOf(taken), pickable: typeof taken !== "number" })),
  };
}

/** The buttons under the lists, by their class: "Hand to the crafter" wherever the part stands, and "Set aside" where an event stands, since a failed check is not set aside (`frame/plan.md` row A11 of #72). */
export function actsOf(facts: CommentsFacts): ("hand" | "set-aside")[] {
  return facts.people.length + facts.bots.length === 0 ? ["hand"] : ["hand", "set-aside"];
}

/** What the person picked, by `eventKey` and `checkKey`: for a comment the text it was picked on, as its row's `given`, or null where the row showed none, and null for a failed check. */
export type Picks = ReadonlyMap<string, string | null>;

/** The rows of `facts` the person can pick and picked, in the order of the rows. */
function pickedRows(facts: CommentsFacts, picks: Picks): CommentRow[] {
  return [...facts.people, ...facts.bots].filter((row) => row.pickable && picks.has(row.key));
}

/** The failed checks of `facts` the person can pick and picked, in the order the pull request lists them. */
function pickedChecks(facts: CommentsFacts, picks: Picks): CheckPick[] {
  return facts.checks.filter((pick) => pick.pickable && picks.has(pick.key));
}

/**
 * The picks that stand on the rows as `facts` draws them, and the author of
 * each picked comment whose text was edited since its pick, each once. A
 * pick is let go where the row shows another text than the one it was made
 * on, and where the lists no longer hold what it names or it was handed
 * since. A pick made while the row showed no text takes the text the row
 * shows now, and one whose row shows none now stays. No pick stands where
 * the part shows nothing (`commentsFacts` gives null).
 */
export function picksStanding(facts: CommentsFacts | null, picks: Picks): { picks: Map<string, string | null>; edited: string[] } {
  const standing = new Map<string, string | null>();
  if (facts === null) return { picks: standing, edited: [] };
  const edited = new Set<string>();
  for (const { key, given, author } of pickedRows(facts, picks)) {
    const on = picks.get(key) ?? null;
    if (on !== null && given !== null && on !== given) edited.add(author);
    else standing.set(key, on ?? given);
  }
  for (const { key } of pickedChecks(facts, picks)) standing.set(key, null);
  return { picks: standing, edited: [...edited] };
}

/** The sentence under the buttons where a picked comment was edited and its pick let go, naming the authors `picksStanding` gives. GitHub lets others than its author edit a comment, so the sentence says of whom it is and not who edited it. */
export function editedSays(authors: readonly string[]): string {
  return `The writing of ${joined(authors)} that you picked was edited on GitHub, so its pick was let go. Read the new text and pick it again.`;
}

/** The comments a press of "Set aside" takes: each picked one the person can pick, in the order of the rows, whether or not its text stands on its row. */
export function setAsideTakes(facts: CommentsFacts, picks: Picks): Pick<CommentEvent, "kind" | "id">[] {
  return pickedRows(facts, picks).map((row) => row.event);
}

/**
 * What a press of "Hand to the crafter" takes: the picked comments in the
 * order of the rows, each with the text it was picked on, then the picked
 * failed checks in theirs. It takes nothing while a picked comment's row
 * shows no text or another one, so no text is handed that is not on the
 * screen, and where a picked comment holds no words, which the daemon
 * refuses. The button is pressable where this takes something.
 */
export function handCarries(facts: CommentsFacts, picks: Picks): (HandedCommentRef | FailedCheckRef)[] {
  const rows = pickedRows(facts, picks);
  const comments = rows.flatMap(({ key, event, given }) => (given !== null && given !== "" && given === picks.get(key) ? [{ ...event, text: given }] : []));
  return comments.length < rows.length ? [] : [...comments, ...pickedChecks(facts, picks).map((pick) => pick.check)];
}
