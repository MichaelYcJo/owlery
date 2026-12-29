// layer: logic
import { describe, expect, it } from "vitest";
import { OFFER_SAYS, lapseNotifications, notificationFor, publishNotifications, pullRequestNotifications } from "../src/shared/notices";
import type { PublishedDraft, PullRequest } from "../src/shared/protocol-github";
import type { Repository } from "../src/shared/protocol-repository";
import type { AgentState, SessionInfo } from "../src/shared/protocol-sessions";
import type { CameBack, WorkItem } from "../src/shared/protocol-work-item";
import { noticeOpens, notificationOpens } from "../src/renderer/view/notice-opens";
import { KINDS, LOGIN, PROJECT, SEARCH, session } from "./view-fixtures";

/** The session of the cases, as the lists before held it in the state given. */
const was = (state: AgentState | null) => session(3, { state });

describe("notificationFor", () => {
  it("names the work item and says it waits, when a session's state becomes waiting", () => {
    expect(notificationFor(was("working"), session(3, { state: "waiting" }), false, [LOGIN], KINDS)).toEqual({ title: "Fix the login bug", body: "Needs you" });
  });

  it("says a session finished, when its state becomes finished", () => {
    expect(notificationFor(was("working"), session(3, { state: "finished" }), false, [LOGIN], KINDS)).toEqual({ title: "Fix the login bug", body: "Finished" });
  });

  it("is titled with the tab's label for a pane without a work item", () => {
    expect(notificationFor(undefined, session(3, { workItemId: null, state: "waiting" }), false, [LOGIN], KINDS)).toEqual({ title: "Claude Code", body: "Needs you" });
  });

  it("shows nothing when the state becomes working or none", () => {
    expect(notificationFor(was("waiting"), session(3, { state: "working" }), false, [LOGIN], KINDS)).toBeNull();
    expect(notificationFor(was("finished"), session(3, { state: null }), false, [LOGIN], KINDS)).toBeNull();
  });

  it("shows nothing for a session of a muted work item, and the notification for the same session where the work item is not muted", () => {
    const waits = session(3, { state: "waiting" });
    expect(notificationFor(was("working"), waits, false, [{ ...LOGIN, muted: true }], KINDS)).toBeNull();
    expect(notificationFor(was("working"), session(3, { state: "finished" }), false, [{ ...LOGIN, muted: true }], KINDS)).toBeNull();
    expect(notificationFor(was("working"), waits, false, [LOGIN], KINDS)).toEqual({ title: "Fix the login bug", body: "Needs you" });
    // Another work item's mute says nothing of this session.
    expect(notificationFor(was("working"), waits, false, [LOGIN, { ...SEARCH, muted: true }], KINDS)).toEqual({ title: "Fix the login bug", body: "Needs you" });
  });

  it("shows nothing for a session of an archived work item, which the list of work items does not hold, and the notification for a session of another", () => {
    const shelved: WorkItem = { ...LOGIN, archivedAt: 50 };
    expect(notificationFor(was("working"), session(3, { state: "finished" }), false, [SEARCH], KINDS, [shelved])).toBeNull();
    expect(notificationFor(was("working"), session(3, { state: "waiting" }), false, [SEARCH], KINDS, [shelved])).toBeNull();
    expect(notificationFor(was("working"), session(3, { workItemId: 2, state: "finished" }), false, [SEARCH], KINDS, [shelved])).toEqual({ title: "Speed up search", body: "Finished" });
    expect(notificationFor(undefined, session(3, { workItemId: null, state: "waiting" }), false, [SEARCH], KINDS, [shelved])).toEqual({ title: "Claude Code", body: "Needs you" });
  });

  it("shows nothing for a state the session was already in", () => {
    expect(notificationFor(was("waiting"), session(3, { state: "waiting" }), false, [LOGIN], KINDS)).toBeNull();
    expect(notificationFor(was("finished"), session(3, { state: "finished" }), false, [LOGIN], KINDS)).toBeNull();
  });

  it("says nothing at the end of a turn beside an agent the session started, and that it finished once, when that agent has ended too (#2076, S3)", () => {
    const beside = session(3, { state: "finished", agentWorks: true });
    const done = session(3, { state: "finished" });
    const told = (...lists: SessionInfo[]) => lists.slice(1).map((now, index) => notificationFor(lists[index], now, false, [LOGIN], KINDS)?.body ?? null);
    expect(told(session(3, { state: "working", agentWorks: true }), beside, done, done)).toEqual([null, "Finished", null]);
    // The agent ends in a turn the session began by itself, whose end then tells it.
    expect(told(beside, session(3, { state: "working", agentWorks: true }), session(3, { state: "working" }), done)).toEqual([null, null, "Finished"]);
    // A wait is told beside an agent as without one, and once.
    expect(told(beside, session(3, { state: "waiting", agentWorks: true }), session(3, { state: "waiting" }))).toEqual(["Needs you", null]);
  });

  it("says a wait again where what the pane waits for began later, as what an agent asks beside a turn the person interrupted does, and not where the earlier wait shows again or the pane's process ends (#2076, S7)", () => {
    const cut = session(3, { state: "waiting", stateSince: 100, agentWorks: true });
    const asked = session(3, { state: "waiting", stateSince: 200, stateTool: "Bash", agentWorks: true });
    const told = (before: SessionInfo, now: SessionInfo) => notificationFor(before, now, false, [LOGIN], KINDS)?.body ?? null;
    expect([told(cut, asked), told(asked, asked), told(asked, cut)]).toEqual(["Needs you", null, null]);
    expect(told(cut, { ...asked, alive: false })).toBeNull();
    // A finish is told once, whenever the lists say it began.
    expect(told(session(3, { state: "finished", stateSince: 100 }), session(3, { state: "finished", stateSince: 200 }))).toBeNull();
  });

  it("says no finish of a pane whose process ended beside an agent at work, which that end cut, and one of a turn whose end came with the process's (#2076, S3)", () => {
    const ended = session(3, { alive: false, state: "finished" });
    expect(notificationFor(session(3, { state: "finished", agentWorks: true }), ended, false, [LOGIN], KINDS)).toBeNull();
    expect(notificationFor(session(3, { state: "working" }), ended, false, [LOGIN], KINDS)?.body).toBe("Finished");
  });

  it("shows nothing for the pane in front of a focused window", () => {
    expect(notificationFor(was("working"), session(3, { state: "waiting" }), true, [LOGIN], KINDS)).toBeNull();
  });
});

describe("the notifications of a way back (#72, W7)", () => {
  const CLEARED_AT = "3f2a9c1d0e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c";
  const AGAIN_AT = "9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1e0d";
  const pullRequest = (checks: PullRequest["checks"]): PullRequest => ({ number: 12, url: "https://github.com/o/r/pull/12", state: "open", head: AGAIN_AT, pushed: AGAIN_AT, checks, list: [], listCount: 0, readAt: 10, failure: null });
  const events: CameBack["events"] = [
    { kind: "check", name: "records", batch: 1, close: "fixed" },
    { kind: "comment", name: "lee", batch: 1, close: "rejected" },
  ];
  const back = (cleared: string | null): CameBack => ({ events, cleared });
  /** The work item cleared again at `AGAIN_AT` after what came back, with its pull request's checks as given. */
  const wayBack = (checks: PullRequest["checks"], fields: Partial<WorkItem> = {}): WorkItem => ({ ...LOGIN, inspection: { state: "cleared", commit: AGAIN_AT, why: null }, cameBack: back(AGAIN_AT), pullRequest: pullRequest(checks), ...fields });
  const notified = (before: WorkItem[], now: WorkItem, inFront: number | undefined = undefined) => pullRequestNotifications(before, [now], [], KINDS, inFront);

  it("raises no Inspection lapsed for a lapse the person's hand of what came back made, and raises it for a lapse with nothing handed on its way back", () => {
    const cleared: WorkItem = { ...LOGIN, inspection: { state: "cleared", commit: CLEARED_AT, why: null } };
    const lapsed: WorkItem = { ...LOGIN, inspection: { state: "lapsed", commit: CLEARED_AT, why: "The pass of the person's line comments, batch 1, is owed after the cleared commit `3f2a9c1`." } };
    expect(lapseNotifications([cleared], [{ ...lapsed, cameBack: back(null) }], undefined)).toEqual([]);
    expect(lapseNotifications([cleared], [{ ...lapsed, cameBack: null }], undefined)).toEqual([{ workItemId: 1, title: "Fix the login bug", body: "Inspection lapsed" }]);
    expect(lapseNotifications([cleared], [lapsed], undefined)).toEqual([{ workItemId: 1, title: "Fix the login bug", body: "Inspection lapsed" }]);
  });

  it("raises one notification once the way back ends, titled with the work item's title, saying the inspection cleared again and naming what came back, and no pull request notification of the same change", () => {
    const told = { workItemId: 1, title: "Fix the login bug", body: "Inspection cleared again after check records came back (and 1 more)" };
    expect(notified([wayBack("pending")], wayBack("passed"))).toEqual([told]);
    // The same change with nothing handed on the way back tells the pull request's finish, as before.
    expect(notified([wayBack("pending", { cameBack: null })], wayBack("passed", { cameBack: null }))).toEqual([{ ...told, body: "Finished" }]);
    // A deleted account's comment first, inside the sentence.
    expect(notified([wayBack("pending")], wayBack("passed", { cameBack: { events: [{ kind: "comment", name: null, batch: 2, close: "fixed" }], cleared: AGAIN_AT } }))).toEqual([{ ...told, body: "Inspection cleared again after a deleted account's comment came back" }]);
  });

  it("raises one notification for a way back whose new head GitHub first lists with no check, then with its checks running, then passed, and no finish of the pull request after it, where the caller keeps the ends told across the lists", () => {
    const told = { workItemId: 1, title: "Fix the login bug", body: "Inspection cleared again after check records came back (and 1 more)" };
    const pushing = wayBack("failed", { inspection: { state: "lapsed", commit: CLEARED_AT, why: null }, cameBack: back(null), chain: { state: "running", says: "", since: 5, stages: [{ kind: "pull-request", round: 2, state: "working", failure: null, startedAt: 5, endedAt: null, headlessId: null, refusals: 0, gate: null }] } });
    const lists = [pushing, wayBack("none"), wayBack("pending"), wayBack("passed")];
    const endsTold = new Map<number, string>();
    const raised = lists.slice(1).map((now, at) => pullRequestNotifications([lists[at] ?? now], [now], [], KINDS, undefined, endsTold));
    expect(raised).toEqual([[told], [], []]);
    expect(endsTold).toEqual(new Map([[1, AGAIN_AT]]));
    // An end found while the work item is muted is told by none, and not again once it is not.
    const quiet = new Map<number, string>();
    expect(pullRequestNotifications([pushing], [wayBack("none", { muted: true })], [], KINDS, undefined, quiet)).toEqual([]);
    expect(pullRequestNotifications([wayBack("pending")], [wayBack("passed")], [], KINDS, undefined, quiet)).toEqual([]);
  });

  it("raises none where the way back had ended in the earlier lists at the same cleared commit, where the line comes from another row, where the earlier lists held no reading of the branch or no such work item, and for a muted work item or the one in front", () => {
    expect(notified([wayBack("passed")], wayBack("passed"))).toEqual([]);
    // A check that fails at the new head says its failure, and no way back ended.
    expect(notified([wayBack("pending")], wayBack("failed"))).toEqual([]);
    const { inspection: _, ...unread } = wayBack("pending");
    expect(notified([unread], wayBack("passed"))).toEqual([{ workItemId: 1, title: "Fix the login bug", body: "Finished" }]);
    expect(notified([], wayBack("passed"))).toEqual([{ workItemId: 1, title: "Fix the login bug", body: "Finished" }]);
    expect(notified([wayBack("pending")], wayBack("passed", { muted: true }))).toEqual([]);
    expect(notified([wayBack("pending")], wayBack("passed"), 1)).toEqual([]);
    // A way back that ended at another cleared commit before ends again at this one.
    expect(notified([wayBack("passed", { cameBack: back(CLEARED_AT) })], wayBack("passed"))).toEqual([{ workItemId: 1, title: "Fix the login bug", body: "Inspection cleared again after check records came back (and 1 more)" }]);
  });
});

describe("the notifications of a published draft (#1259, Scope item 11, H5)", () => {
  const OTHER: Repository = { ...PROJECT, id: 2, folder: "/r/other", name: "other" };
  const release = (tag: string, offer: PublishedDraft["offer"], title = `Owlery ${tag.slice(1)}`): PublishedDraft => ({ tag, title, offer });
  const holding = (repository: Repository, published?: PublishedDraft[]): Repository => (published === undefined ? repository : { ...repository, published });

  it("raises one for each release a repository holds as published that it did not hold before, titled with the release's title and is published, and says whether installed signed apps are offered it and why not", () => {
    const now = [release("v0.13.0", "offered"), release("v0.12.1", "not-latest"), release("v0.12.0", "no-update")];
    expect(publishNotifications([PROJECT], [holding(PROJECT, now)])).toEqual([
      { title: "Owlery 0.13.0 is published", body: "Installed signed apps are offered this version." },
      { title: "Owlery 0.12.1 is published", body: "Installed signed apps are not offered this version, because GitHub's latest release is another." },
      { title: "Owlery 0.12.0 is published", body: "Installed signed apps are not offered this version, because the release holds no update files." },
    ]);
    expect(Object.keys(OFFER_SAYS)).toEqual(["offered", "not-latest", "no-update"]);
  });

  it("names the release by its tag where it has no title", () => {
    expect(publishNotifications([PROJECT], [holding(PROJECT, [release("v0.13.0", "offered", "")])])).toEqual([{ title: "v0.13.0 is published", body: OFFER_SAYS.offered }]);
  });

  it("raises none for a release the same repository held before by its tag, and one for a release only another repository held before", () => {
    const earlier = [release("v0.12.0", "offered")];
    const now = [release("v0.13.0", "not-latest"), ...earlier];
    expect(publishNotifications([holding(PROJECT, earlier)], [holding(PROJECT, now)])).toEqual([{ title: "Owlery 0.13.0 is published", body: OFFER_SAYS["not-latest"] }]);
    expect(publishNotifications([holding(PROJECT, now)], [holding(PROJECT, now)])).toEqual([]);
    expect(publishNotifications([holding(OTHER, now), PROJECT], [holding(PROJECT, now)])).toHaveLength(2);
  });

  it("raises none for a release whose offer is null, a release of a repository a signed Owlery does not update from, nor for a repository that holds none", () => {
    expect(publishNotifications([PROJECT, OTHER], [holding(PROJECT, [release("v0.13.0", null)]), OTHER])).toEqual([]);
  });
});

describe("notificationOpens", () => {
  it("opens the session's work item with the session's pane, where both are listed", () => {
    expect(notificationOpens({ id: 4, workItemId: 2 }, [LOGIN, SEARCH], [session(3), session(4, { workItemId: 2 })])).toEqual({ workItemId: 2, pane: 4 });
  });

  it("opens the work item with no pane named, where the session's pane is no longer listed", () => {
    expect(notificationOpens({ id: 4, workItemId: 2 }, [LOGIN, SEARCH], [session(3)])).toEqual({ workItemId: 2, pane: null });
  });

  it("opens nothing for a session whose work item is not in the list, though its pane is", () => {
    expect(notificationOpens({ id: 4, workItemId: 2 }, [LOGIN], [session(4, { workItemId: 2 })])).toBeNull();
  });

  it("opens nothing for a session without a work item", () => {
    expect(notificationOpens({ id: 4, workItemId: null }, [LOGIN, SEARCH], [session(4, { workItemId: null })])).toBeNull();
  });
});

describe("noticeOpens of a release (#2016, S17)", () => {
  const release = { id: 3, repositoryId: 1, version: "0.8.0", close: null };
  const opened = (opens: string, releases: (typeof release)[], repositories: { id: number }[]) => noticeOpens(opens, { workItems: [], sessions: [], releases, repositories });

  it("opens the dialog of the release's repository, and nothing where the lists hold the release or its repository no more", () => {
    expect(opened("release/3", [{ ...release, id: 2, repositoryId: 9 }, release], [{ id: 9 }, { id: 1 }])).toEqual({ releasesOf: 1 });
    expect([opened("release/3", [{ ...release, id: 2 }], [{ id: 1 }]), opened("release/3", [release], [{ id: 9 }])]).toEqual([null, null]);
  });
});

describe("noticeOpens (#1266, C5)", () => {
  const PANES = [session(3), session(4, { workItemId: 2 })];
  const opened = (opens: string, workItems: WorkItem[], sessions: SessionInfo[]) => noticeOpens(opens, { workItems, sessions, releases: [], repositories: [] });

  it("opens what the notice's target names, where the lists still hold it: the work item, the work item with the pane in front, or the question screen at the request", () => {
    expect(opened("work-item/2", [LOGIN, SEARCH], PANES)).toEqual({ workItemId: 2, pane: null });
    expect(opened("work-item/2/pane/4", [LOGIN, SEARCH], PANES)).toEqual({ workItemId: 2, pane: 4 });
    expect(opened("request/7", [], [])).toEqual({ request: 7 });
  });

  it("opens the work item alone where the pane is closed, and nothing where the work item is gone or the target is the window", () => {
    expect(opened("work-item/2/pane/4", [LOGIN, SEARCH], [session(3)])).toEqual({ workItemId: 2, pane: null });
    expect(opened("work-item/2/pane/4", [LOGIN], PANES)).toBeNull();
    expect(opened("work-item/2", [LOGIN], PANES)).toBeNull();
    expect(opened("window", [LOGIN, SEARCH], PANES)).toBeNull();
  });
});
