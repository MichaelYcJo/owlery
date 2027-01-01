// A ring of work items that wait for each other (`protocol-work-item.ts#WorkItem.ring`):
// which work items stand on it, and the one notification that names it. Both
// read the daemon's lists alone, so whichever process holds two lists of the
// daemon can run them. Like every module of this folder, it draws nothing.
import { inProse } from "./path-words";
import { sameBase } from "./protocol-release";
import type { WorkItem } from "./protocol-work-item";

/** What is said of a ring, before the titles of its work items. */
export const WAIT_FOR_EACH_OTHER = "These work items wait for each other, so none can start";

/** What tells one ring from another in one repository and on one base: its issues, wherever it is entered. */
const ringKey = (ring: readonly number[]): string => [...ring].sort((a, b) => a - b).join(" ");

/** What a ring's work items are told apart and named by. */
type OnRing = Pick<WorkItem, "id" | "title" | "repoId" | "baseBranch" | "issue" | "ring" | "muted">;

/** The work items listed that stand on the work item's ring, in the ring's order from the work item's own issue on: those of each of its issues in the same repository and on the same base, the ones whose own ring is this one where an issue has any. None for a work item on no ring. */
export function ringMembers<T extends OnRing>(workItem: OnRing, workItems: readonly T[]): T[] {
  const { ring, repoId, baseBranch } = workItem;
  if (ring === undefined) return [];
  return ring.flatMap((issue) => {
    const its = workItems.filter((other) => other.ring !== undefined && other.repoId === repoId && other.issue?.number === issue && sameBase(other.baseBranch, baseBranch));
    const same = its.filter((other) => other.ring !== undefined && ringKey(other.ring) === ringKey(ring));
    return same.length > 0 ? same : its;
  });
}

/** The ring of each work item given that stands on one, by its id, as `ringNotifications` compares them. */
export const ringsIn = (workItems: readonly Pick<WorkItem, "id" | "ring">[]): Map<number, readonly number[]> => new Map(workItems.flatMap(({ id, ring }) => (ring === undefined ? [] : [[id, ring] as const])));

/**
 * The notifications for the rings made since `before`, the ring each work
 * item stood on then, by its id: one for each ring of `workItems` that no
 * work item on it stood on then. It is titled with the title of the ring's
 * first work item whose notifications are not muted, which a click opens,
 * followed by how many more stand on it, and names them all. None is given
 * for a ring every work item of which is muted. A ring that ended and was
 * made anew is another one. `ring` is the ids of the work items it names.
 */
export function ringNotifications(before: ReadonlyMap<number, readonly number[]>, workItems: readonly OnRing[]): { workItemId: number; title: string; body: string; ring: number[] }[] {
  const seen = new Set<number>();
  return workItems.flatMap((workItem) => {
    const { ring } = workItem;
    if (ring === undefined || seen.has(workItem.id)) return [];
    const key = ringKey(ring);
    const members = ringMembers(workItem, workItems);
    const own = members.filter((member) => member.ring !== undefined && ringKey(member.ring) === key);
    for (const { id } of own) seen.add(id);
    const known = own.some(({ id }) => ringKey(before.get(id) ?? []) === key);
    const first = members.find(({ muted }) => !muted);
    if (known || first === undefined) return [];
    return [{ workItemId: first.id, title: `${first.title} and ${String(members.length - 1)} more`, body: `${WAIT_FOR_EACH_OTHER}: ${inProse(members.map(({ title }) => `“${title}”`))}`, ring: members.map(({ id }) => id) }];
  });
}
