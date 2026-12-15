// The failed-check events of a followed pull request, judged from values
// alone: from the checks a read of the watch lists at the pull request's head
// and the events the daemon stores, which events stand after the read and
// which of them owe a read of what GitHub gives of the failure
// (`check-output.ts`), and how the store reads an event. The watch's subject
// (`daemon-pull-request.ts#PullRequestSubject`) calls these at each read it
// stores, reads the outputs owed, and removes the text of each event that no
// longer stands. Nothing here calls git or `gh`, stores, logs or sends a
// message.
import type { FailedCheck, PullRequest } from "../shared/protocol-github";

/** Whether two events are one: the same check's name at the same head. */
export function sameEvent(a: Pick<FailedCheck, "name" | "head">, b: Pick<FailedCheck, "name" | "head">): boolean {
  return a.name === b.name && a.head === b.head;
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
 * The events that stand after a read of the watch (`read`), given those the
 * daemon stored (`stored`), and those that owe a read of their output now.
 * One event stands for each check the read lists failed, in the order of the
 * read's list, at the read's head; a second check of a name already listed
 * failed is the same event, since a client asks for an output by the name. A
 * stored event of the same name at the same head keeps its `since` and its
 * `output`, and takes the address the read gives; any other is new, with the
 * read's time as its `since` and its output `unread`. A stored event the read
 * no longer lists failed at its head, because the check passed, runs again or
 * the head moved, stands no more. An event owes a read of its output where
 * its output is `unread` and this daemon began no read of it, as for a new
 * event and one a daemon before this one stored, or began the last one
 * `restMs` or longer ago.
 */
export function failuresAfter(read: Pick<PullRequest, "head" | "list">, stored: readonly FailedCheck[] | undefined, reads: FailureReads): { events: FailedCheck[]; owed: FailedCheck[] } {
  const events: FailedCheck[] = [];
  for (const check of read.list) {
    if (check.state !== "failed" || events.some((event) => event.name === check.name)) continue;
    const kept = stored?.find((event) => sameEvent(event, { name: check.name, head: read.head }));
    events.push(kept === undefined ? { name: check.name, link: check.link, head: read.head, since: reads.at, output: "unread" } : { ...kept, link: check.link });
  }
  const owed = events.filter((event) => {
    if (event.output !== "unread") return false;
    const tried = reads.tried(event);
    return tried === undefined || reads.clock - tried >= reads.restMs;
  });
  return { events, owed };
}

/** The pull request with the events given, and with none where the list is empty, as a store of an earlier build holds none. */
export function withFailures(pullRequest: PullRequest, events: readonly FailedCheck[]): PullRequest {
  const { failedChecks: _, ...rest } = pullRequest;
  return events.length === 0 ? rest : { ...rest, failedChecks: [...events] };
}

/** The stored pull request with what a read of the event's output gave as its `output`, or null where the event no longer stands in it with its output `unread`, as after a later read cleared it or a store replaced the pull request while `gh` was asked. */
export function withOutput(pullRequest: PullRequest | null | undefined, event: Pick<FailedCheck, "name" | "head">, output: "kept" | "none"): PullRequest | null {
  const events = pullRequest?.failedChecks;
  if (pullRequest == null || events === undefined || !events.some((each) => sameEvent(each, event) && each.output === "unread")) return null;
  return { ...pullRequest, failedChecks: events.map((each) => (sameEvent(each, event) ? { ...each, output } : each)) };
}

const OUTPUTS: readonly unknown[] = ["kept", "none", "unread"];

/** Whether a value is an event as the store writes one. */
export function isFailedCheck(value: unknown): value is FailedCheck {
  if (typeof value !== "object" || value === null) return false;
  const event = value as Record<string, unknown>;
  return typeof event.name === "string" && (event.link === null || typeof event.link === "string") && typeof event.head === "string" && typeof event.since === "number" && OUTPUTS.includes(event.output);
}

/** Only the fields of an event, as the store keeps it. */
export function failedCheckOf({ name, link, head, since, output }: FailedCheck): FailedCheck {
  return { name, link, head, since, output };
}
