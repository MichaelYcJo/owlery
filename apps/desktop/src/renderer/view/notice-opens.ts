// What a click on a notification opens in the window, as its lists stand at
// the click. The notice says what it was told of (`src/shared/notices.ts`,
// `Notice.opens`), and the lists may no longer hold it. Like every module of
// this folder, it draws nothing.
import { readOpens } from "../../shared/notices";
import type { NoticeRelease } from "../../shared/release-stops";
import type { Repository } from "../../shared/protocol-repository";
import type { SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";

/**
 * What a click on a session's notification opens, as the window's lists stand
 * at the click, or null where it opens no view: the session's work item,
 * where the list still holds it, with the session's pane in front where the
 * daemon still lists that pane, and with no pane named where it is closed. A
 * session without a work item opens nothing.
 */
export function notificationOpens(session: Pick<SessionInfo, "id" | "workItemId">, workItems: readonly WorkItem[], sessions: readonly SessionInfo[]): { workItemId: number; pane: number | null } | null {
  const workItem = workItems.find((item) => item.id === session.workItemId);
  if (!workItem) return null;
  return { workItemId: workItem.id, pane: sessions.some((listed) => listed.id === session.id) ? session.id : null };
}

/**
 * What a click on a notice opens beside bringing the window forward, `opens`
 * being the notice's target (`Notice.opens`): the question screen at a
 * request; a work item's view, where the list still holds the work item,
 * with the pane the target names in front where the daemon still lists it
 * (`notificationOpens`); the dialog "Open a release" of the repository of a
 * release, where the lists still hold both; or null, where the screen in front
 * stays.
 */
export function noticeOpens(opens: string, { workItems, sessions, releases, repositories }: { workItems: readonly WorkItem[]; sessions: readonly SessionInfo[]; releases: readonly NoticeRelease[]; repositories: readonly Pick<Repository, "id">[] }): { request: number } | { workItemId: number; pane: number | null } | { releasesOf: number } | null {
  const target = readOpens(opens);
  if (target.at === "window") return null;
  if (target.at === "release") {
    const release = releases.find(({ id }) => id === target.release);
    return release !== undefined && repositories.some(({ id }) => id === release.repositoryId) ? { releasesOf: release.repositoryId } : null;
  }
  if (target.at === "request") return { request: target.request };
  const { workItemId, pane } = target;
  if (pane !== null) return notificationOpens({ id: pane, workItemId }, workItems, sessions);
  return workItems.some((workItem) => workItem.id === workItemId) ? { workItemId, pane: null } : null;
}
