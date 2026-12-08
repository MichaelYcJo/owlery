// layer: daemon
// The route of a work item (`src/daemon/daemon-route.ts`): the route a
// creation or a pane's answer stores, the branches the person merges, the
// person's change of the route, the routing a first chain start writes, and
// who plans and who builds as the routing at the head says
// (`WorkItem.roles`), and the skeleton of the workflow it runs there
// (`WorkItem.skeleton`). Each creation the daemon makes names no kind of
// pane, so no case starts one: the cases that read the route a pane is
// started with, or the route sent while the commit of the person's change
// waits for a working pane, stand in `daemon-route-work-item-panes.test.ts`.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { dayOf, type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion } from "../src/daemon/decision-record-text";
import { MARKER } from "../src/shared/protocol-repository";
import { DIRECT_NO_CHAIN } from "../src/daemon/daemon-chain-start";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git, temporaryRepository } from "./repositories";
import { TODAY } from "./chain-work-item";
import { cleanups, daemon, client, clone, withStoredWorkItems, storedWorlds, NONE_RUNNING } from "./daemon-run";
import { BUNDLE, writeAlone } from "./chain-command-run";

/** The work items a case starts from, in a world this file builds once for each list of titles. */
const stored = storedWorlds(["Handed", "Pane", "Unrouted"], ["Alone", "Chain", "Unrouted", "Missing", "Reviewed", "Reviewed alone"]);

/** Who plans and who builds as the routing a hand-over writes says. */
const HANDED_ROWS = { planning: "framer", implementation: "crafter" };

describe("the route of a work item", () => {
  const WORKFLOW = ".github/workflows/owlery-inspection.yml";

  it("refuses to keep a pane's answer, with its sentence and with nothing stored, for a folder of no work item, a work item that stores a route, a choice that names no route and the merge (scenario 5)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Refuse it", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated", (m) => m.requestId === 1);
    const keep = (route: unknown, destination: unknown, folder = workItem.worktree) => d.routeKept({ is: "keep-route", folder, route, destination });
    expect(keep("inspection", "stop", made.repo)).toEqual({ is: "refused", why: `${made.repo} is the worktree of no work item Owlery keeps, so no route is kept for it.` });
    expect(d.routeAsked(made.repo)).toEqual({ is: "refused", why: `${made.repo} is the worktree of no work item Owlery keeps, so no route is kept for it.` });
    expect(keep("review", "pull-request")).toEqual({ is: "refused", why: '{"route":"review","destination":"pull-request"} names no route of a work item, so no route is kept.' });
    expect(keep("chain", "stop")).toEqual({ is: "refused", why: '{"route":"chain","destination":"stop"} names no route of a work item, so no route is kept.' });
    expect(keep("whole", "merge")).toEqual({ is: "refused", why: "Owlery merges a pull request only where the person chose it in Owlery's window, so a pane keeps no merge." });
    expect(d.routeAsked(workItem.worktree)).toEqual({ is: "route", stands: null });
    expect(keep("review", "stop")).toMatchObject({ is: "route" });
    expect(keep("whole", "pull-request")).toEqual({ is: "refused", why: 'The work item\'s route stands: "Review only". The person changes it with "Route…" in the work item\'s menu.' });
    // A choice that names no route is named so, whether or not a route stands.
    expect(keep("chain", "stop")).toEqual({ is: "refused", why: '{"route":"chain","destination":"stop"} names no route of a work item, so no route is kept.' });
    expect(d.routeAsked(workItem.worktree)).toMatchObject({ is: "route", stands: { route: "review", destination: "stop", in: "pane" } });
  });

  it("refuses a route that does not read, a merge into a base the branches the person merges match and a merge into the default branch, and creates nothing; takes a merge into any other base (scenario 6)", async () => {
    const made = clone();
    git(made.repo, "branch", "release/v1", "main");
    git(made.repo, "branch", "feature/y", "main");
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, fields: object): Promise<ServerMessage> => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title: `Work ${String(requestId)}`, cols: 80, rows: 24, ...fields });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "workItemCreated") && m.requestId === requestId));
    };
    const folders = () => (existsSync(join(made.root, "project")) ? readdirSync(join(made.root, "project")) : []);
    for (const [at, route] of [{ route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, { route: "chain", destination: "stop" }, "whole"].entries()) {
      expect(await create(10 + at, { route })).toEqual({ type: "error", requestId: 10 + at, message: `${JSON.stringify(route)} names no route of a work item, so no work item was created.` });
    }
    // The clone's default branch is `main`, which the default pattern names, read with and without its remote's name.
    for (const [at, base] of ["origin/main", "main"].entries()) {
      expect(await create(20 + at, { base, route: { route: "whole", destination: "merge" } })).toEqual({ type: "error", requestId: 20 + at, message: `${base} matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.` });
    }
    expect(folders()).toEqual([]);
    const merged = await create(30, { base: "release/v1", route: { route: "inspection", destination: "merge" } });
    expect(merged.type === "workItemCreated" && merged.workItem.route).toEqual({ route: "inspection", destination: "merge" });
    // The settings name the branches the person merges as patterns, and a base they match is refused.
    const repoId = merged.type === "workItemCreated" ? merged.workItem.repoId : 0;
    c.send({ type: "setRepository", requestId: 40, id: repoId, personMerges: ["release/*"] });
    await c.message("done", (m) => m.requestId === 40);
    expect(await create(41, { base: "release/v1", route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "error", message: `release/v1 matches the branches you merge (release/*) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request" or another base.` });
    // The default branch stays the person's to merge though the patterns leave it out.
    for (const [at, base] of ["main", "origin/main"].entries()) {
      expect(await create(42 + at, { base, route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "error", message: `${base} is the repository's default branch, which Owlery never merges into, whatever the branches you merge hold. Choose "Open the pull request" or another base.` });
    }
    expect(await create(44, { base: "feature/y", route: { route: "whole", destination: "merge" } })).toMatchObject({ type: "workItemCreated" });
  });

  it("refuses a merge where the work item would start from no branch, and where Owlery cannot tell the repository's default branch, each naming the form's \"Open the pull request\", and creates nothing (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const empty = join(made.base, "empty");
    mkdirSync(empty);
    git(empty, "init", "--quiet");
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const create = async (requestId: number, repo: string, fields: object): Promise<ServerMessage> => {
      c.send({ type: "createWorkItem", requestId, repo, title: `Work ${String(requestId)}`, cols: 80, rows: 24, route: { route: "whole", destination: "merge" }, ...fields });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "workItemCreated") && m.requestId === requestId));
    };
    expect(await create(1, empty, {})).toEqual({ type: "error", requestId: 1, message: 'The work item would start from no branch, so Owlery has no base to merge its pull request into. Choose "Open the pull request" or a base.' });
    // A repository with no remote names no default branch, which the default pattern then reads as every branch, so the patterns leave it out.
    git(made.repo, "branch", "feature/z", "main");
    const registered = await create(2, made.repo, { route: { route: "whole", destination: "pull-request" } });
    c.send({ type: "setRepository", requestId: 3, id: registered.type === "workItemCreated" ? registered.workItem.repoId : 0, personMerges: ["release/*"] });
    await c.message("done", (m) => m.requestId === 3);
    expect(await create(4, made.repo, { base: "feature/z" })).toEqual({ type: "error", requestId: 4, message: 'Owlery cannot tell the repository\'s default branch, which it never merges into, so it merges into no base. Choose "Open the pull request".' });
  });

  it("keeps the patterns of the branches the person merges a setting sets, sends them on the repository and in a plan, reads none and an empty list as the default, and refuses one that is no list of texts (scenario 6)", async () => {
    const made = clone();
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const plan = async (requestId: number) => {
      c.send({ type: "planWorkItem", requestId, repo: made.repo, title: "Planned" });
      return await c.message("workItemPlan", (m) => m.requestId === requestId);
    };
    // A folder the daemon keeps no repository of plans with the default, and the clone's default branch.
    expect(await plan(1)).toMatchObject({ owl: false, defaultBranch: "main", personMerges: ["~DEFAULT_BRANCH"] });
    c.send({ type: "addRepository", requestId: 2, folder: made.repo });
    await c.message("done", (m) => m.requestId === 2);
    const set = async (requestId: number, personMerges: unknown) => {
      c.send({ type: "setRepository", requestId, id: 1, personMerges } as ClientMessage);
      return await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    };
    expect(await set(3, [" main ", "release/*", "", "main"])).toMatchObject({ type: "done" });
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.repositories[0]?.personMerges?.join() === "main,release/*") ? true : undefined));
    expect((await plan(4)).personMerges).toEqual(["main", "release/*"]);
    expect(await set(5, [])).toMatchObject({ type: "done" });
    expect((await plan(6)).personMerges).toEqual(["~DEFAULT_BRANCH"]);
    expect(await set(7, "main")).toEqual({ type: "error", requestId: 7, message: "the branches you merge are a list of patterns, each a text" });
    // The plan says whether the main checkout is on the owl chain.
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), "name: inspection\n");
    expect((await plan(8)).owl).toBe(true);
  });

  it("refuses a setting whose patterns hold a part of the ruleset syntax Owlery does not read, naming each such pattern, and keeps the patterns the repository held (scenario 11)", async () => {
    const made = clone();
    const { url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("done", (m) => m.requestId === 1);
    const set = async (requestId: number, personMerges: unknown) => {
      c.send({ type: "setRepository", requestId, id: 1, personMerges } as ClientMessage);
      return await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    };
    expect(await set(2, ["hotfix/**"])).toMatchObject({ type: "done" });
    expect(await set(3, ["release/*", "release/v?", "~ALL"])).toEqual({ type: "error", requestId: 3, message: "Owlery does not read release/v?, ~ALL: of a GitHub ruleset's syntax it reads *, ** and ~DEFAULT_BRANCH, and no ?, no [ ], no backslash, no other ~ name and no refs/heads/. The settings were not changed." });
    c.send({ type: "planWorkItem", requestId: 4, repo: made.repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 4)).personMerges).toEqual(["hotfix/**"]);
  });

  it("starts no chain for a work item on the direct route where no directory names its branch, and passes over the route where one does (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    git(made.repo, "branch", "feat/direct");
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Direct", cols: 80, rows: 24, branch: "feat/direct", route: { route: "direct", destination: null } });
    const { workItem } = await c.message("workItemCreated");
    await expect(d.startChain(workItem.id, true)).rejects.toThrow(DIRECT_NO_CHAIN);
    // A routing that names the branch stands over the person's answer, so the next reason is another one.
    writeFileSync(join(workItem.worktree, "README.md"), "a change\n");
    mkdirSync(join(workItem.worktree, "agentory", "threads", "1-direct"), { recursive: true });
    writeFileSync(join(workItem.worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(workItem.worktree, "agentory", "threads", "1-direct", "routing.md"), routingText("1-direct", "feat/direct", "2026-11-29"));
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: route it");
    const why = await d.startChain(workItem.id, true).then(() => "started", (error: Error) => error.message);
    expect(why).not.toBe(DIRECT_NO_CHAIN);
  });

  it("refuses the person's change of the route in the work item's view with its sentence, and stores nothing and writes no file: a repository off the Owl Chain, a route that does not read, empty grounds, no branch, an archived work item, the direct route where the records stand, a batch that asks the route, a routing the writer refuses, two directories that name the branch, a change that changes nothing and a merge into a base Owlery does not merge into (#393 scenarios 3, 20, 24 and 29; round 1, finding 2)", async () => {
    const made = clone();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/routed", "main");
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const now = Date.UTC(2026, 10, 30, 12);
    const day = dayOf(now);
    const { url } = await daemon({ runDir, worktreesRoot: made.root, now: () => now });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Routed", cols: 80, rows: 24, base: "main", branch: "feat/routed", route: { route: "whole", destination: "pull-request" } });
    const routed = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Unbranched", cols: 80, rows: 24 });
    const unbranched = await c.message("workItemCreated", (m) => m.requestId === 2);
    const name = "1795925900-routed";
    const place = `agentory/threads/${name}`;
    const routing = join(routed.worktree, place, "routing.md");
    mkdirSync(join(routed.worktree, place), { recursive: true });
    writeFileSync(routing, routingText(name, "feat/routed", day, null, { route: "whole", destination: "pull-request", answered: day }));
    git(routed.worktree, "add", "--all");
    git(routed.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const head = git(routed.worktree, "rev-parse", "HEAD").trim();
    const change = async (requestId: number, workItemId: number, route: unknown, grounds = "The diff is one file of copy."): Promise<ServerMessage> => {
      c.send({ type: "changeRoute", requestId, workItemId, route, grounds });
      return await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "done") && m.requestId === requestId));
    };
    const refused = (requestId: number, message: string) => ({ type: "error", requestId, message });
    const inspection = { route: "inspection", destination: "pull-request" };
    expect(await change(10, routed.id, inspection)).toEqual(refused(10, "The repository is not on the Owl Chain, so the work item has no route to change."));
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, WORKFLOW), "name: inspection\n");
    for (const [at, route] of [{ route: "chain", destination: "stop" }, { route: "review", destination: "pull-request" }, { route: "direct", destination: "stop" }, "whole"].entries()) {
      expect(await change(20 + at, routed.id, route)).toEqual(refused(20 + at, `${JSON.stringify(route)} names no route of a work item, so the route was not changed.`));
    }
    expect(await change(30, routed.id, inspection, "  \n ")).toEqual(refused(30, "Say why the route changes."));
    expect(await change(31, unbranched.workItem.id, inspection)).toEqual(refused(31, "Nothing was written: the work item has no branch yet."));
    expect(await change(32, routed.id, { route: "direct", destination: null })).toEqual(refused(32, `The work item's records stand in ${place}, and the direct route makes none, so Owlery does not change it to the direct route.`));
    // The question of the batch that sets the route is the person's to answer there, as the record holds it before its commit.
    const record = join(routed.worktree, place, RECORD_FILE);
    writeFileSync(record, withBatchQuestion("", { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route", options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" }));
    expect(await change(33, routed.id, inspection)).toEqual(refused(33, "The work item's batch asks its route. Answer it there."));
    rmSync(record);
    // A routing in the worktree that still names the branch, and whose Merge row is written twice, is one the writer cannot rewrite.
    const text = readFileSync(routing, "utf8");
    writeFileSync(routing, text.replace("| Merge | the person |\n", "| Merge | the person |\n| Merge | Owlery |\n"));
    expect(await change(34, routed.id, inspection)).toEqual(refused(34, `${place}/routing.md cannot take the change: the routing's rows cannot be rewritten to the route: a row is written twice, or stands where a renderer hides it.`));
    writeFileSync(routing, text);
    // A branch name used again before the settle removed the earlier work's directory leaves two directories that name the branch, and Owlery cannot tell which is the work item's.
    const earlier = "agentory/threads/1795000000-earlier";
    mkdirSync(join(routed.worktree, earlier));
    writeFileSync(join(routed.worktree, earlier, "routing.md"), routingText("1795000000-earlier", "feat/routed", day, null, { route: "whole", destination: "pull-request", answered: day }));
    expect(await change(39, routed.id, inspection)).toEqual(refused(39, `Two directories of the worktree's records name the branch feat/routed: ${earlier} and ${place}. Owlery cannot tell which is the work item's, so it does not change its route.`));
    rmSync(join(routed.worktree, earlier), { recursive: true });
    expect(await change(35, routed.id, { route: "whole", destination: "pull-request" })).toEqual(refused(35, 'The work item\'s route is already "Whole Owl Chain" and "Open the pull request".'));
    // The merge goes into the base the work item was made on, which is the clone's default branch.
    expect(await change(36, routed.id, { route: "whole", destination: "merge" })).toEqual(refused(36, `main matches the branches you merge (~DEFAULT_BRANCH) in the repository's settings, so Owlery does not merge into it. Choose "Open the pull request".`));
    c.send({ type: "archiveWorkItem", requestId: 37, id: unbranched.workItem.id, running: NONE_RUNNING });
    await c.until(() => c.messages.find((m) => m.type === "done" && m.requestId === 37));
    expect(await change(38, unbranched.workItem.id, inspection)).toEqual(refused(38, `Work item ${String(unbranched.workItem.id)} is archived. Restore it to change its route.`));
    // Nothing was stored, and no file of the worktree changed.
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; route: unknown; routeChange?: unknown }[] }[] };
    const items = stored.repositories.flatMap(({ workItems }) => workItems);
    expect(items.map(({ id, route, routeChange }) => ({ id, route: route === null ? null : { ...(route as object), answeredAt: 0 }, routeChange }))).toEqual([
      { id: routed.id, route: { route: "whole", destination: "pull-request", answeredAt: 0 }, routeChange: null },
      { id: unbranched.workItem.id, route: null, routeChange: null },
    ]);
    expect(git(routed.worktree, "rev-parse", "HEAD").trim()).toBe(head);
    expect(git(routed.worktree, "status", "--porcelain", "--untracked-files=all").trim()).toBe("");
  });

  it("writes the routing of a first chain start from the route the person chose in the form (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "true" })}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/routed");
    const now = Date.UTC(2026, 10, 29, 12);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Routed", cols: 80, rows: 24, base: "main", branch: "feat/routed", route: { route: "review", destination: "stop" } });
    const { workItem } = await c.message("workItemCreated");
    writeFileSync(join(workItem.worktree, "feature.txt"), "a change\n");
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "feat: a change");
    await d.startChain(workItem.id, true);
    // The routing's commit is the chain's first; the later ones of the fake adapter's stages may follow it.
    const routing = (): string | undefined => {
      const paths = git(workItem.worktree, "log", "--format=", "--name-only", "--diff-filter=A", "--", "agentory/threads").split("\n").filter((path) => path.endsWith("/routing.md"));
      return paths[0] === undefined ? undefined : git(workItem.worktree, "show", `HEAD:${paths[0]}`);
    };
    const text = await c.until(routing);
    expect(text).toContain("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n");
    expect(text).toContain(`Answered ${dayOf(now)} by the person, in the "New work item" form of Owlery's window.`);
  });

  it("writes the routing of a first chain start from the route the person answered in a pane, with the pane's answered line (scenario 6)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(made.repo, "agentory", "config.json"), `${JSON.stringify({ "Broad gate": "true" })}\n`);
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: records");
    git(made.repo, "branch", "feat/paned");
    const now = Date.UTC(2026, 10, 29, 12);
    const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => now });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Paned", cols: 80, rows: 24, base: "main", branch: "feat/paned" });
    const { workItem } = await c.message("workItemCreated");
    expect(d.routeKept({ is: "keep-route", folder: workItem.worktree, route: "review", destination: "stop" })).toMatchObject({ is: "route" });
    writeFileSync(join(workItem.worktree, "feature.txt"), "a change\n");
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "feat: a change");
    await d.startChain(workItem.id, true);
    const routing = (): string | undefined => {
      const paths = git(workItem.worktree, "log", "--format=", "--name-only", "--diff-filter=A", "--", "agentory/threads").split("\n").filter((path) => path.endsWith("/routing.md"));
      return paths[0] === undefined ? undefined : git(workItem.worktree, "show", `HEAD:${paths[0]}`);
    };
    const text = await c.until(routing);
    expect(text).toContain("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n");
    expect(text).toContain(`\nAnswered ${dayOf(now)} by the person, in a Claude Code pane of Owlery.\n`);
  });
});

describe("who plans and who builds a work item", () => {
  it("sends with each work item the answers of the `Planning` and `Implementation` rows of the routing at its branch's head, as the tree's writer writes them for a hand-over and for a pane's work item, a null row where a row holds another answer, and null where the head holds no routing (#558 S1)", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Handed", "Pane", "Unrouted"]), { commitPollMs: 30 });
    const [handed, pane, unrouted] = workItems as [WorkItem, WorkItem, WorkItem];
    const route = (item: WorkItem, name: string, text: string): void => {
      mkdirSync(join(item.worktree, "agentory", "threads", name), { recursive: true });
      writeFileSync(join(item.worktree, "agentory", "README.md"), `${MARKER}\n`);
      writeFileSync(join(item.worktree, "agentory", "threads", name, "routing.md"), text);
      git(item.worktree, "add", "--all");
      git(item.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    };
    route(handed, "1-handed", routingText("1-handed", branchOf(handed), TODAY, null, null, 46, new Map(), null, true));
    route(pane, "2-pane", routingText("2-pane", branchOf(pane), TODAY));
    writeFileSync(join(unrouted.worktree, "README.md"), "a change\n");
    git(unrouted.worktree, "add", "--all");
    git(unrouted.worktree, "commit", "--quiet", "-m", "docs: a change");
    const last = (item: WorkItem): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === item.id) : [])).at(-1);
    await c.until(() => (last(handed)?.roles && last(pane)?.roles && last(unrouted)?.newCommits === 1 ? true : undefined));
    expect([last(handed)?.roles, last(pane)?.roles, last(unrouted)?.roles]).toEqual([HANDED_ROWS, { planning: "the session", implementation: "the session" }, null]);
    // A row that holds another answer reads as null, and the other row as it reads.
    route(pane, "2-pane", routingText("2-pane", branchOf(pane), TODAY).replace("| Planning | the session |", "| Planning | a person |"));
    await c.until(() => (last(pane)?.roles?.planning === null ? true : undefined));
    expect(last(pane)?.roles).toEqual({ planning: null, implementation: "the session" });
  });
});

describe("the skeleton a work item runs", () => {
  it("sends with each work item the name of the skeleton of the workflow its branch's head runs, read with the route: `inspection-alone` under a repository's workflow of that skeleton, the Owl Chain's under the bundle's, null where the head holds no routing, and null where the key that names the workflow names a file the head does not hold, which a later commit of the file reads again (H5)", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Alone", "Chain", "Unrouted", "Missing", "Reviewed", "Reviewed alone"]), { commitPollMs: 30, bundleDir: BUNDLE });
    const [alone, chain, unrouted, missing, reviewed, reviewedAlone] = workItems as [WorkItem, WorkItem, WorkItem, WorkItem, WorkItem, WorkItem];
    const route = (item: WorkItem, name: string, answer: RouteAnswer | null = null): void => {
      mkdirSync(join(item.worktree, "agentory", "threads", name), { recursive: true });
      writeFileSync(join(item.worktree, "agentory", "README.md"), `${MARKER}\n`);
      writeFileSync(join(item.worktree, "agentory", "config.json"), "{}");
      writeFileSync(join(item.worktree, "agentory", "threads", name, "routing.md"), routingText(name, branchOf(item), TODAY, null, answer));
    };
    const commit = (item: WorkItem): void => {
      git(item.worktree, "add", "--all");
      git(item.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    };
    route(alone, "1-alone");
    writeAlone(alone.worktree);
    commit(alone);
    route(chain, "2-chain");
    commit(chain);
    writeFileSync(join(unrouted.worktree, "README.md"), "a change\n");
    git(unrouted.worktree, "add", "--all");
    git(unrouted.worktree, "commit", "--quiet", "-m", "docs: a change");
    // The routes that take no inspection read the order at the head, which the skeleton of the workflow refuses where it holds no such route: the skeleton is sent whichever way that read ends.
    const review: RouteAnswer = { route: "review", destination: "stop", answered: TODAY };
    route(reviewed, "4-reviewed", review);
    commit(reviewed);
    route(reviewedAlone, "5-reviewed-alone", review);
    writeAlone(reviewedAlone.worktree);
    commit(reviewedAlone);
    route(missing, "3-missing");
    writeFileSync(join(missing.worktree, "agentory", "config.json"), JSON.stringify({ Workflow: "alone" }));
    commit(missing);
    const last = (item: WorkItem): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id }) => id === item.id) : [])).at(-1);
    await c.until(() => (last(alone)?.roles && last(chain)?.roles && last(missing)?.roles && last(reviewed)?.roles && last(reviewedAlone)?.roles && last(unrouted)?.newCommits === 1 ? true : undefined));
    expect([last(alone)?.skeleton, last(chain)?.skeleton, last(unrouted)?.skeleton, last(missing)?.skeleton, last(reviewed)?.skeleton, last(reviewedAlone)?.skeleton]).toEqual(["inspection-alone", "rounds-then-inspection", null, null, "rounds-then-inspection", "inspection-alone"]);
    // The file the key names, committed after, is read at the next head.
    writeAlone(missing.worktree);
    commit(missing);
    await c.until(() => (last(missing)?.skeleton === "inspection-alone" ? true : undefined));
  });
});
