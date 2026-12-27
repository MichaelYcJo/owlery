// The comment events of a followed pull request across reads, judged from
// values alone (`frame/design.md` *Scope* item 2 of #71): from the events a
// comments read gives (`pull-request-comments.ts#commentsOf`) and those the
// daemon stores, which events stand after the read, each keeping its `since`
// and its `taken`, and which are new; the pull request with its events; the
// person's set aside of events; which events a hand to the crafter takes, and
// the mark of each handed in its batch; the comment events and the failed
// checks one hand takes together (`frame/design.md` H3 of #72); and how the
// store reads an event. The
// comments reads' subject (`daemon-pull-request-comments.ts`) calls these,
// stores, and removes the text of each event that no longer stands
// (`comment-texts.ts`). Nothing here calls git or `gh`, stores, logs or sends
// a message.
import type { CommentEvent, CommentPlace, FailedCheck, FailedCheckRef, HandedCommentRef, PullRequest } from "../shared/protocol-github";
import { checksPicked } from "./check-failures";
import { type HandedCheck, type HandedComment, locatable } from "./comment-batch";
import type { CommentText, ReadEvent } from "./pull-request-comments";

/** An event as a client names it: its kind and its whole id. */
export type CommentRef = Pick<CommentEvent, "kind" | "id">;

/** Whether two events are one: the same kind and the same id. */
export function sameComment(a: CommentRef, b: CommentRef): boolean {
  return a.kind === b.kind && a.id === b.id;
}

/**
 * The events that stand after a comments read, given those the daemon stored
 * (`stored`): one for each event the read gives, in its order, with what the
 * read gives of it. A stored event that is the same one keeps its `since` and
 * its `taken`, so a text GitHub changed, or a thread resolved since, is no
 * new event; any other is new, with `at`, the daemon's clock at the read, as
 * its `since` and no `taken`. A stored event the read no longer gives, as one
 * deleted, one of a review dismissed since or one past the newest the read
 * asks for, stands no more.
 */
export function commentsAfter(read: readonly ReadEvent[], stored: readonly CommentEvent[] | undefined, at: number): CommentEvent[] {
  return read.map((event) => {
    const kept = stored?.find((each) => sameComment(each, event));
    return { ...event, since: kept?.since ?? at, taken: kept === undefined ? null : kept.taken };
  });
}

/** The pull request with the events given, and with no field where the list is empty, as a store of an earlier build holds none. */
export function withComments(pullRequest: PullRequest, events: readonly CommentEvent[]): PullRequest {
  const { comments: _, ...rest } = pullRequest;
  return events.length === 0 ? rest : { ...rest, comments: [...events] };
}

/** The events of a pull request a store replaces, to carry into the one it stores where both are the same pull request, by its address, so the person's set aside and hand stand (`check-failures.ts#failuresCarried` gives the failed-check events beside them, to `daemon-pull-request.ts#PullRequestSubject.storeRead` and to `archived-pull-request.ts`); none where the addresses differ or nothing was stored. */
export function commentsCarried(stored: PullRequest | null | undefined, url: string): Pick<PullRequest, "comments"> {
  return stored?.url === url && stored.comments !== undefined ? { comments: stored.comments } : {};
}

/** The words that name an event to a person: what it is, by its kind, and its id. */
function named({ kind, id }: CommentRef): string {
  return `${kind === "review" ? "review" : kind === "line" ? "comment on the diff" : "comment of the conversation"} ${String(id)}`;
}

/**
 * The stored pull request with each event named set aside
 * (`frame/design.md` H3 of #71), or the sentence that refuses it, with nothing
 * set aside: where the list names no event, where the pull request holds no
 * event named, and where it holds one handed to the crafter. An event already
 * set aside stays so.
 */
export function setAside(pullRequest: PullRequest | null, workItemId: number, events: readonly CommentRef[]): PullRequest | string {
  if (events.length === 0) return "Name at least one comment to set aside.";
  const stored = pullRequest?.comments ?? [];
  for (const ref of events) {
    // A client of another build may send what this one does not: an entry that is no object names no event.
    if (!isRecord(ref)) return "Name each comment to set aside by its kind and its id.";
    const event = stored.find((each) => sameComment(each, ref));
    if (event === undefined) return `The pull request of work item ${String(workItemId)} holds no ${named(ref)}.`;
    if (typeof event.taken === "number") return `The ${named(ref)} was handed to the crafter in batch ${String(event.taken)}, so it is not set aside.`;
  }
  return { ...(pullRequest as PullRequest), comments: stored.map((each) => (events.some((ref) => sameComment(each, ref)) ? { ...each, taken: "set aside" } : each)) };
}

/** The sentence a hand that names no event is refused with. */
export const NOTHING_PICKED = "Pick at least one comment or failed check to hand to the crafter.";

/**
 * The events a hand to the crafter names (`frame/design.md` H5 and C9 of
 * #71), each with what the writer of a batch takes of it
 * (`comment-batch.ts#HandedComment`), in the order the pull request holds
 * them, an event named twice taken once; or the sentence that refuses the
 * hand, with nothing handed: where the list names no event, where an entry
 * names none, where the pull request holds no event named, holds one handed
 * already, holds one with no words, or holds one whose text `textOf` gives
 * none of or gives other than the `text` its entry carries, so no text is
 * handed that the person did not pick, and where a comment on the diff stands
 * on a path a `location:` line cannot name (`comment-batch.ts#locatable`). An
 * entry with no `text`, as a client of an earlier build sends, is compared
 * with nothing. An event set aside can be handed.
 */
export function handPicked(pullRequest: PullRequest | null, workItemId: number, events: readonly HandedCommentRef[], textOf: (event: CommentRef) => CommentText | null): { event: CommentEvent; comment: HandedComment }[] | string {
  if (events.length === 0) return NOTHING_PICKED;
  const stored = pullRequest?.comments ?? [];
  for (const ref of events) {
    // A client of another build may send what this one does not: an entry that is no object names no event.
    if (!isRecord(ref)) return "Name each comment to hand by its kind and its id.";
    const event = stored.find((each) => sameComment(each, ref));
    if (event === undefined) return `The pull request of work item ${String(workItemId)} holds no ${named(ref)}.`;
    if (typeof event.taken === "number") return `The ${named(ref)} was handed to the crafter in batch ${String(event.taken)} already.`;
    if (!event.words) return `The ${named(ref)} holds no words to hand to the crafter.`;
    const kept = textOf(event);
    if (kept === null) return `Owlery keeps no text of the ${named(ref)}, so it cannot hand it. Owlery reads the text from GitHub again at a later read of the pull request; hand it once the view shows it.`;
    if (ref.text !== undefined && ref.text !== kept.text) return `The text of the ${named(ref)} changed since the view showed it: read it, and hand it again.`;
    if (event.place !== null && !locatable(event.place.path)) return `Owlery cannot hand the ${named(ref)}: it is on \`${event.place.path}\`, and a review finding's location cannot name a path that holds white space, a colon, a \`#\` or a backtick, or that opens with \`/\`.`;
  }
  return stored.flatMap((event) => {
    const text = events.some((ref) => sameComment(event, ref)) ? textOf(event) : null;
    return text === null ? [] : [{ event, comment: { event, text: text.text, hunk: text.hunk } }];
  });
}

/**
 * What one hand to the crafter takes (`frame/design.md` H3 and W4 of #72): the
 * comment events its entries name (`handPicked`), in the pull request's
 * order, and the failed checks they name by the kind `check`
 * (`check-failures.ts#checksPicked`), in the order the pull request lists
 * them, which a batch writes after the comments; or the sentence that refuses
 * the hand, with nothing handed: `NOTHING_PICKED` where the entries name
 * neither, and otherwise the first refusal of the comments' pick, then of
 * the checks'.
 */
export function handTakes(pullRequest: PullRequest | null, workItemId: number, entries: readonly unknown[], textOf: (event: CommentRef) => CommentText | null): { comments: { event: CommentEvent; comment: HandedComment }[]; checks: { event: FailedCheck; check: HandedCheck }[] } | string {
  const isCheck = (entry: unknown): entry is FailedCheckRef => isRecord(entry) && entry.kind === "check";
  const checkRefs = entries.filter(isCheck);
  const commentRefs = entries.filter((entry) => !isCheck(entry)) as HandedCommentRef[];
  if (checkRefs.length === 0 && commentRefs.length === 0) return NOTHING_PICKED;
  const comments = commentRefs.length === 0 ? [] : handPicked(pullRequest, workItemId, commentRefs, textOf);
  if (typeof comments === "string") return comments;
  const checks = checksPicked(pullRequest, workItemId, checkRefs);
  if (typeof checks === "string") return checks;
  return { comments, checks };
}

/** The pull request with each event named marked handed in the batch given, an event it no longer holds left out, as one a comments read let go while the batch was committed, and with no events where it holds none, as a hand of failed checks alone leaves it. */
export function handedIn(pullRequest: PullRequest, events: readonly CommentRef[], batch: number): PullRequest {
  if (pullRequest.comments === undefined) return pullRequest;
  return { ...pullRequest, comments: pullRequest.comments.map((each) => (events.some((ref) => sameComment(each, ref)) ? { ...each, taken: batch } : each)) };
}

const KINDS: readonly unknown[] = ["review", "line", "conversation"];
const REVIEWS: readonly unknown[] = ["approved", "changes-requested", "commented", null];

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isWhole = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value);

/** Whether a value is an event's place as the store writes one. */
function isPlace(value: unknown): value is CommentPlace {
  if (!isRecord(value)) return false;
  const { lines } = value;
  return typeof value.path === "string" && (lines === null || (isRecord(lines) && isWhole(lines.first) && isWhole(lines.last))) && (value.side === "old" || value.side === "new") && typeof value.commit === "string" && typeof value.outdated === "boolean" && typeof value.resolved === "boolean";
}

/** Whether a value is an event as the store writes one. */
export function isCommentEvent(value: unknown): value is CommentEvent {
  if (!isRecord(value)) return false;
  const { taken } = value;
  return KINDS.includes(value.kind) && isWhole(value.id) && (value.author === null || typeof value.author === "string") && typeof value.bot === "boolean" && REVIEWS.includes(value.review) && (value.place === null || isPlace(value.place)) && typeof value.url === "string" && typeof value.written === "string" && typeof value.since === "number" && typeof value.words === "boolean" && (taken === null || taken === "set aside" || isWhole(taken));
}

/** Only the fields of an event, its place and its lines copies, as the store keeps it. */
export function commentEventOf({ kind, id, author, bot, review, place, url, written, since, words, taken }: CommentEvent): CommentEvent {
  const copied = place === null ? null : { path: place.path, lines: place.lines === null ? null : { first: place.lines.first, last: place.lines.last }, side: place.side, commit: place.commit, outdated: place.outdated, resolved: place.resolved };
  return { kind, id, author, bot, review, place: copied, url, written, since, words, taken };
}
