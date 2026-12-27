// The requests whose batch is ready with an open question, in the order the
// question screen lists them, which a notice of a batch (`notices.ts`) and the
// window both read. Like every module of this folder, it draws nothing.
import { openInBatch, requestBatch, type RequestBatch } from "./batch";
import type { WorkItem } from "./protocol-work-item";
import { questionsOf } from "./work-item-reads";

/** The latest time the daemon first read an open question of the batch of a request's work items at, or null where it sent none: when the request became ready. */
export function readyAt(workItems: readonly WorkItem[]): number | null {
  const times = workItems.flatMap((workItem) => openInBatch(questionsOf(workItem)).flatMap(({ since }) => (since === null ? [] : [since])));
  return times.length > 0 ? Math.max(...times) : null;
}

/** The ready requests of the work items given (`batch.ts#requestBatch`), the one that became ready first first (`readyAt`), and among those with no time the lower request first. */
export function readyRequests(workItems: readonly WorkItem[]): RequestBatch<WorkItem>[] {
  const requests = [...new Set(workItems.flatMap(({ request }) => (request === null || request === undefined ? [] : [request])))];
  const at = (batch: RequestBatch<WorkItem>): number => readyAt(batch.workItems) ?? Number.POSITIVE_INFINITY;
  return requests
    .map((request) => requestBatch(workItems, request))
    .filter((batch) => batch.ready)
    .sort((a, b) => at(a) - at(b) || a.request - b.request);
}
