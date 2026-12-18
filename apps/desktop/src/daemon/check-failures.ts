// The failed-check events of a followed pull request, judged from values
// alone: from the checks a read of the watch lists at the pull request's head
// and the events the daemon stores, which events stand after the read and
// which of them owe a read of what GitHub gives of the failure
// (`check-output.ts`), the events a read stores beside the pull request
// stored meanwhile, which failed checks a hand to the crafter takes and the
// mark of each handed in its batch (`frame/design.md` H1 and H3 of #72), and
// how the store reads an event. The watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) calls these at each read it
// stores and at each store of a pull request a place newly read, the chain's
// stage, the look's adoption and the person's press, which judge the events
// of the pull request stored at the same address against the read, then reads
// the outputs owed, and removes the text of each event that no longer stands, and the line comments' subject
// (`daemon-line-comments.ts#LineCommentsSubject`) at each hand. Nothing here
// calls git or `gh`, stores, logs or sends a message.
import type { FailedCheck, FailedCheckRef, PullRequest } from "../shared/protocol-github";
import type { HandedCheck } from "./comment-batch";

/** Whether two events are one: the same check's name at the same head at the same address, which GitHub gives each run of a check. An address is compared as text, and none equals only none. */
export function sameEvent(a: Pick<FailedCheck, "name" | "head" | "link">, b: Pick<FailedCheck, "name" | "head" | "link">): boolean {
  return a.name === b.name && a.head === b.head && a.link === b.link;
}

/** The name of an event in the daemon's memory, as the times of its output's reads, the outputs owed and the reads under way hold it: what `sameEvent` compares. */
export function eventKey(event: Pick<FailedCheck, "name" | "head" | "link">): string {
  return JSON.stringify([event.name, event.head, event.link]);
}

/** What a judgment of the events reads beside the read and the stored events. */
export interface FailureReads {
  /** The daemon's clock at the read, which a new event's `since` takes. */
  at: number;
  /** The machine's clock, on which the waits between two reads of an output are measured, as the watch's turns are. */
  clock: number;
  /** How long a read of an output that did not succeed waits before the next (`prRestPollMs`). */
  restMs: number;
  /** When this daemon last began a read of the event's output, on the machine's clock, or undefined where it began none. */
  tried: (event: FailedCheck) => number | undefined;
}

/**
 * The events that stand after a read (`read`) of the watch, or of a place
 * that newly read the pull request at the address stored, given those the
 * daemon stored (`stored`, which `failuresCarried` gives a store of a newly
 * read pull request), and those that owe a read of their output now.
 * One event stands for each name the read lists failed, in the order of the
 * read's list, at the read's head, since a client asks for an output by the
 * name. A stored event of the name at the read's head keeps its `since`, its
 * `output` and its `taken` where the read lists the check failed at its
 * address, whether or not the read lists it failed at another address too, as
 * a read lists the earlier run of a check beside the later where the events of
 * the head's workflow runs could not be read
 * (`pull-request-checks.ts#newestRuns`). Where none of the read's failed
 * listings of the name is at the stored event's address, the event is new, at
 * the address of the first of them, with the read's time as its `since` and
 * its output `unread`, as the later run of a check at the same head is, which
 * GitHub gives an address of its own. A stored event the read no longer lists
 * failed at its head and its address, because the check passed, runs again or
 * the head moved, stands no more. An event owes a read of its output where
 * its output is `unread` and this daemon began no read of it, as for a new
 * event and one a daemon before this one stored, or began the last one
 * `restMs` or longer ago.
 */
export function failuresAfter(read: Pick<PullRequest, "head" | "list">, stored: readonly FailedCheck[] | undefined, reads: FailureReads): { events: FailedCheck[]; owed: FailedCheck[] } {
  const events: FailedCheck[] = [];
  for (const check of read.list) {
    if (check.state !== "failed" || events.some((event) => event.name === check.name)) continue;
    // Where the read lists the check failed more than once, as where the events of the head's workflow runs could not be read (`pull-request-checks.ts#newestRuns`), the stored event stands while any of those listings is its run.
    const listed = read.list.filter((each) => each.state === "failed" && each.name === check.name);
    const kept = stored?.find((event) => listed.some((each) => sameEvent(event, { name: each.name, head: read.head, link: each.link })));
    events.push(kept ?? { name: check.name, link: check.link, head: read.head, since: reads.at, output: "unread" });
  }
  const owed = events.filter((event) => {
    if (event.output !== "unread") return false;
    const tried = reads.tried(event);
    return tried === undefined || reads.clock - tried >= reads.restMs;
  });
  return { events, owed };
}

/** The failed-check events a store of a newly read pull request at the address `url` judges against (`failuresAfter`): those of the pull request stored where it is at that address, as one a person reopened on GitHub, and none where the addresses differ or nothing was stored, so each check failed at the read's head is then a new event. */
export function failuresCarried(stored: PullRequest | null | undefined, url: string): readonly FailedCheck[] | undefined {
  return stored?.url === url ? stored.failedChecks : undefined;
}

/** The pull request with the events given, and with none where the list is empty, as a store of an earlier build holds none. */
export function withFailures(pullRequest: PullRequest, events: readonly FailedCheck[]): PullRequest {
  const { failedChecks: _, ...rest } = pullRequest;
  return events.length === 0 ? rest : { ...rest, failedChecks: [...events] };
}

/**
 * The events a read of the watch stores (`read`), given the events the pull
 * request stored meanwhile holds (`current`), which differs from the one the
 * read began from in its events' outputs and hands alone: an event the read
 * gives `unread` takes the output `current` holds of the same event, as a read
 * of its output stored it, and an event that stands in `current` takes its
 * `taken`, so a hand that landed while `gh` was asked stands (`frame/design.md`
 * W10 of #72). The rest stands as the read gave it.
 */
export function failuresKept(read: readonly FailedCheck[], current: readonly FailedCheck[] | undefined): FailedCheck[] {
  return read.map((event) => {
    const stands = current?.find((each) => sameEvent(each, event));
    if (stands === undefined) return event;
    const { taken: _, ...rest } = event;
    return { ...rest, output: event.output === "unread" ? stands.output : event.output, ...("taken" in stands ? { taken: stands.taken } : {}) };
  });
}

/** The stored pull request with what a read of the event's output gave as its `output`, or null where the event no longer stands in it with its output `unread`, as after a later read cleared it or a store replaced the pull request while `gh` was asked. */
export function withOutput(pullRequest: PullRequest | null | undefined, event: Pick<FailedCheck, "name" | "head" | "link">, output: "kept" | "none"): PullRequest | null {
  const events = pullRequest?.failedChecks;
  if (pullRequest == null || events === undefined || !events.some((each) => sameEvent(each, event) && each.output === "unread")) return null;
  return { ...pullRequest, failedChecks: events.map((each) => (sameEvent(each, event) ? { ...each, output } : each)) };
}

/**
 * The failed checks a hand to the crafter names (`frame/design.md` H3 and W4
 * of #72), each with what the writer of a batch takes of it
 * (`comment-batch.ts#HandedCheck`), in the order the pull request lists them,
 * a check named twice taken once; or the sentence that refuses the hand, with
 * nothing handed: where an entry names no check by a name, where the pull
 * request holds no event of the name at its head, as after the check passed,
 * ran again or the head moved, and where it holds one handed already.
 */
export function checksPicked(pullRequest: PullRequest | null, workItemId: number, refs: readonly FailedCheckRef[]): { event: FailedCheck; check: HandedCheck }[] | string {
  const stored = (pullRequest?.failedChecks ?? []).filter((event) => event.head === pullRequest?.head);
  for (const ref of refs) {
    // A client of another build may send what this one does not: an entry with no name names no check.
    if (typeof ref.name !== "string") return "Name each failed check to hand by its name.";
    const event = stored.find((each) => each.name === ref.name);
    if (event === undefined) return `The pull request of work item ${String(workItemId)} holds no check "${ref.name}" that failed at its head.`;
    if (typeof event.taken === "number") return `The check "${ref.name}" was handed to the crafter in batch ${String(event.taken)} already.`;
  }
  return stored.filter((event) => refs.some((ref) => ref.name === event.name)).map((event) => ({ event, check: { check: { name: event.name, head: event.head, link: event.link } } }));
}

/** The pull request with each named event marked handed in the batch given, an event it no longer holds left out, as one a read let go while the batch was committed, and with no events where it holds none. */
export function checksHandedIn(pullRequest: PullRequest, events: readonly Pick<FailedCheck, "name" | "head" | "link">[], batch: number): PullRequest {
  if (pullRequest.failedChecks === undefined) return pullRequest;
  return { ...pullRequest, failedChecks: pullRequest.failedChecks.map((each) => (events.some((event) => sameEvent(each, event)) ? { ...each, taken: batch } : each)) };
}

const OUTPUTS: readonly unknown[] = ["kept", "none", "unread"];

/** Whether a value is an event as the store writes one: its hand absent, null or a whole number. */
export function isFailedCheck(value: unknown): value is FailedCheck {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return typeof event.name === "string" && (event.link === null || typeof event.link === "string") && typeof event.head === "string" && typeof event.since === "number" && OUTPUTS.includes(event.output) && (event.taken === undefined || event.taken === null || Number.isSafeInteger(event.taken));
}

/** Only the fields of an event, as the store keeps it, its hand where it holds a batch's number. */
export function failedCheckOf({ name, link, head, since, output, taken }: FailedCheck): FailedCheck {
  return { name, link, head, since, output, ...(typeof taken === "number" ? { taken } : {}) };
}
