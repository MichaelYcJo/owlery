// layer: pty
// The route of a work item as its panes meet it (`src/daemon/daemon-route.ts`):
// the route and its day each pane of the work item is started with, from a
// creation's route or a pane's answer, and the route a work item is sent
// with while the commit of the person's change waits for a working pane.
// Each case starts a pane and reads what it was started with or that it
// works, which the daemon keeps only while the pane runs, so it needs this
// layer; the other cases of the route stand in
// `daemon-route-work-item.test.ts`. Every daemon runs on the fake adapter, on
// a temporary repository, and no case starts an agent.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { MARKER } from "../src/shared/protocol-repository";
import type { PaneStart } from "../src/daemon/daemon-panes";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { TODAY } from "./chain-work-item";
import { cleanups, daemon, client, commitsEnded, withStoredWorkItems, storedWorlds } from "./daemon-run";

/** The work items a case starts from, in a world this file builds once for each list of titles, with no pane: the case starts its own. */
const stored = storedWorlds(["Waiting"]);

/** Who plans and who builds as the routing a hand-over writes says. */
const HANDED_ROWS = { planning: "framer", implementation: "crafter" };

describe("the route of a work item", () => {
  it("stores the route a creation carries, sends it on the work item, and starts each pane of it with the route and the day it was given (scenarios 6 and 7)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const starts: PaneStart[] = [];
    const { url } = await daemon({ worktreesRoot: made.root, now: () => Date.UTC(2026, 10, 29, 12), commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Review it", kind: "claude", cols: 80, rows: 24, route: { route: "review", destination: "stop" } });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    expect(workItem.route).toEqual({ route: "review", destination: "stop" });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    const day = dayOf(Date.UTC(2026, 10, 29, 12));
    expect(starts.map(({ route }) => route)).toEqual([{ route: "review", destination: "stop", answered: day }, { route: "review", destination: "stop", answered: day }]);
    // A creation with no route stores none, and its work item and panes carry none.
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "As before", kind: "claude", cols: 80, rows: 24 });
    const before = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    expect(["route" in before, starts.at(-1)?.route]).toEqual([false, null]);
    // A daemon started again reads the stored route.
    const later = await client(url);
    expect((await later.message("ready")).workItems.find((item) => item.id === workItem.id)?.route).toEqual({ route: "review", destination: "stop" });
  });

  it("keeps a pane's answer as the route of the work item whose worktree the folder is, sends it on the work item with no routing on the branch, answers it at a later ask, and starts each later pane with it and `in` `pane`, the direct route among them (scenarios 4 and 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const starts: PaneStart[] = [];
    const now = Date.UTC(2026, 10, 29, 12);
    const day = dayOf(now);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now, commandFor: (_kind, _id, start) => (starts.push(start), { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }) });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, title: string): Promise<WorkItem> => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
      return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
    };
    const workItem = await create(1, "Pane it");
    expect(d.routeAsked(workItem.worktree)).toEqual({ is: "route", stands: null });
    expect(d.routeKept({ is: "keep-route", folder: workItem.worktree, route: "inspection", destination: "stop" })).toEqual({ is: "route", stands: { route: "inspection", destination: "stop", answered: day, in: "pane" } });
    const inbox = await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.route !== undefined && item.route !== null));
    expect(inbox.workItems.find((item) => item.id === workItem.id)?.route).toEqual({ route: "inspection", destination: "stop" });
    expect(d.routeAsked(`${workItem.worktree}/`)).toEqual({ is: "route", stands: { route: "inspection", destination: "stop", answered: day, in: "pane" } });
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    await c.message("started", (m) => m.requestId === 2);
    expect(starts.at(-1)?.route).toEqual({ route: "inspection", destination: "stop", answered: day, in: "pane" });
    // The direct route a pane answers is stored as the work item's, with no routing on the branch.
    const direct = await create(3, "Direct it");
    expect(d.routeKept({ is: "keep-route", folder: direct.worktree, route: "direct", destination: null })).toEqual({ is: "route", stands: { route: "direct", destination: null, answered: day, in: "pane" } });
    const directInbox = await c.message("inbox", (m) => m.workItems.some((item) => item.id === direct.id && item.route !== undefined && item.route !== null));
    expect(directInbox.workItems.find((item) => item.id === direct.id)?.route).toEqual({ route: "direct", destination: null });
    // A form's route is answered as the form's.
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Formed", kind: "shell", cols: 80, rows: 24, route: { route: "review", destination: "stop" } });
    const formed = (await c.message("workItemCreated", (m) => m.requestId === 4)).workItem;
    expect(d.routeAsked(formed.worktree)).toEqual({ is: "route", stands: { route: "review", destination: "stop", answered: day, in: "form" } });
  });
});

describe("the person's change of the route that no commit holds", () => {
  it("sends the stored answer as the work item's route while its commit waits, though the routing at the head names the route before it, with `routeOwed` saying what the commit waits for, and git's reason after a failed try, and who plans and who builds as the routing at the head says all the while; and the route the commit made once it is made (#393 scenario 5, #558 S6)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Waiting"]), { wordPassMs: 50, wordRetryMs: 200, commitPollMs: 30 });
    const a = workItems[0]!;
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    const name = "1795925907-waiting";
    mkdirSync(join(a.worktree, "agentory", "threads", name), { recursive: true });
    writeFileSync(join(a.worktree, "agentory", "README.md"), `${MARKER}\n`);
    // The routing a hand-over writes, which names the framer and the crafter.
    writeFileSync(join(a.worktree, "agentory", "threads", name, "routing.md"), routingText(name, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }, null, new Map(), null, true));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const last = (): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === a.id) : [])).at(-1);
    await c.until(() => (last()?.route?.route === "whole" ? true : undefined));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 1, workItemId: a.id });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    c.send({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (last()?.routeOwed?.waits === "session" ? true : undefined));
    expect([last()?.route, last()?.routeOwed]).toEqual([{ route: "inspection", destination: "pull-request" }, { waits: "session", why: "a session of the work item, or an agent it started, is working" }]);
    // The lists say so before the first try has ended.
    await commitsEnded(d, a.worktree);
    expect(git(a.worktree, "show", `HEAD:agentory/threads/${name}/routing.md`)).toContain("| Review | through the review chain |\n");
    // The stored answer stands in for the routing's route, and the rows are still the routing's at the head.
    expect(last()?.roles).toEqual(HANDED_ROWS);

    const signsNoMore = signsThrough(made.repo, REFUSES);
    d.agentEvent(session.id, "Stop", {});
    await c.until(() => (last()?.routeOwed?.waits === "retry" ? true : undefined));
    expect([last()?.route, last()?.routeOwed]).toEqual([{ route: "inspection", destination: "pull-request" }, { waits: "retry", why: SIGNER_REFUSES }]);
    signsNoMore();
    await c.until(() => (last()?.routeOwed === null ? true : undefined));
    expect(last()?.route).toMatchObject({ route: "inspection", destination: "pull-request" });
    expect(git(a.worktree, "show", `HEAD:agentory/threads/${name}/routing.md`)).toContain("| Review | straight to the PR |\n");
    expect(last()?.roles).toEqual(HANDED_ROWS);
  });
});
