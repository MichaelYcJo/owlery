// layer: daemon
// The commit of the person's change of a work item's route in its view
// (`src/daemon/daemon-route.ts`): what it commits, what it waits for, and what
// it writes where the commit cannot be made, a close of the daemon between
// the change and its commit among them. No case starts a pane: the
// cases whose change waits for a pane's session or its stage stand in
// `daemon-route-commit-panes.test.ts`. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { routingText } from "../src/daemon/chain/routing";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git } from "./repositories";
import { client, heldGit, standing } from "./chain-run";
import { DIRECTORY, NAME, TODAY, commitAll, head, write } from "./chain-work-item";
import { cleanups, withStoredWorkItems, storedWorlds, logged } from "./daemon-run";
import { NOW, DAY, status, commitsIn, newest, storedItems, onOwlChain, QUICK, CHANGED, declared, change, lastOf, routeRests } from "./daemon-route-commit-cases";
import { standIn } from "./stand-ins";
import { pause, STATE_MS } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles. */
const stored = storedWorlds(["Routed"], ["Declared", "Direct"], ["Hooked"], ["Undeclared"], ["Under way"]);

describe("the commit of the person's change of the route in the work item's view", () => {
  it("commits the change at the message where nothing runs: the head's commit holds routing.md alone, written over the worktree's edit of it, with the subject and the trailer, every other change of the worktree stands as it stood, done comes before the lists that carry the change, and the store holds no change owed (#393 scenarios 9, 14, 18 and 19)", async () => {
    const { c, made, runDir, workItems } = await withStoredWorkItems(stored(["Routed"]), { now: () => NOW });
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const name = "1795925900-routed";
    const place = `agentory/threads/${name}`;
    const routing = join(a.worktree, place, "routing.md");
    mkdirSync(join(a.worktree, place), { recursive: true });
    writeFileSync(routing, routingText(name, branchOf(a), DAY, null, { route: "whole", destination: "pull-request", answered: DAY }));
    writeFileSync(join(a.worktree, "feature.txt"), "one\n");
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    const before = commitsIn(a.worktree);
    // A person's edit of the routing's *Why this way* and of a source file, a staged file, and a frame stage's drafts, none of which a commit holds.
    appendFileSync(routing, "A note the person wrote.\n");
    writeFileSync(join(a.worktree, "feature.txt"), "two\n");
    writeFileSync(join(a.worktree, "staged.txt"), "staged\n");
    git(a.worktree, "add", "staged.txt");
    mkdirSync(join(a.worktree, place, "frame"));
    writeFileSync(join(a.worktree, place, "frame", "design.md"), "# A draft\n");
    const from = c.messages.length;
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "The diff is one file\nof copy." });
    await c.message("done", (m) => m.requestId === 1);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's change of the work item's route", body: `IADD-Routing: ${name}`, paths: [`${place}/routing.md`] });
    const text = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect(text).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n");
    expect(text).toContain(`\nA note the person wrote.\n\nChanged ${DAY} by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: The diff is one file of copy.\n`);
    expect(status(a.worktree)).toEqual(["?? agentory/threads/1795925900-routed/frame/design.md", "A  staged.txt", " M feature.txt"].sort());
    // The answer comes first, and the lists that carry the route the head now names after it.
    const done = c.messages.findIndex((m, index) => index >= from && m.type === "done" && m.requestId === 1);
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.workItems.some((item) => item.id === a.id && item.route?.route === "inspection")) ? true : undefined));
    const carried = c.messages.findIndex((m, index) => index >= from && m.type === "inbox" && m.workItems.some((item) => item.id === a.id && item.route?.route === "inspection"));
    expect(done).toBeLessThan(carried);
    // The read of the new head can carry the route before the commit's own turn has cleared the change it holds.
    await c.until(() => (storedItems(runDir)[0]?.routeChange === null ? true : undefined));
    expect(storedItems(runDir).map(({ route, routeChange }) => ({ route: route === null ? null : { route: route.route, destination: route.destination, in: route.in }, routeChange }))).toEqual([{ route: { route: "inspection", destination: "pull-request", in: undefined }, routeChange: null }]);
  });

  it("declares the directory with the new route where none names the branch, and writes nothing for the direct route, which a pane then finds standing (#393 scenarios 25, 26 and 31)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Declared", "Direct"]), { now: () => NOW });
    const [a, b] = workItems as [WorkItem, WorkItem];
    onOwlChain(made, [a.worktree, b.worktree]);
    const [first, second] = [commitsIn(a.worktree), commitsIn(b.worktree)];
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "whole", destination: "pull-request" }, grounds: "The issue asks the whole chain." });
    await c.message("done", (m) => m.requestId === 1);
    await c.until(() => (commitsIn(a.worktree) === first + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: declare the work item's routing");
    const [path] = newest(a.worktree).paths;
    expect(path).toMatch(/^agentory\/threads\/\d+-declared\/routing\.md$/u);
    const text = git(a.worktree, "show", `HEAD:${path ?? ""}`);
    expect(text).toContain("| Review | through the review chain |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | the person |\n");
    expect(text).toContain(`\nAnswered ${DAY} by the person, in the work item's view of Owlery's window.\n`);
    expect(text).toContain(`The person chose the route "Whole Owl Chain" and "Open the pull request" in the work item's view of Owlery's window. Grounds: The issue asks the whole chain. `);
    await c.until(() => (storedItems(runDir).find(({ id }) => id === a.id)?.routeChange === null ? true : undefined));
    // A route left to the orchestrator holds the whole chain's rows and the block that waits for the judgment, so it is a change, and once committed, the same change again is none (#393 scenario 30).
    c.send({ type: "changeRoute", requestId: 3, workItemId: a.id, route: { route: "left", destination: "pull-request" }, grounds: "The orchestrator reads the diff." });
    await c.message("done", (m) => m.requestId === 3);
    await c.until(() => (commitsIn(a.worktree) === first + 2 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD:${path ?? ""}`)).toContain("\n```iadd\nroute: left to the orchestrator\n");
    c.send({ type: "changeRoute", requestId: 4, workItemId: a.id, route: { route: "left", destination: "pull-request" }, grounds: "Again." });
    expect(await c.until(() => c.messages.find((m) => (m.type === "error" || m.type === "done") && m.requestId === 4))).toEqual({ type: "error", requestId: 4, message: 'The work item\'s route is already "Leave it to the orchestrator" and "Open the pull request".' });
    // The direct route makes no records, so nothing is written for it, and the store holds it.
    c.send({ type: "changeRoute", requestId: 2, workItemId: b.id, route: { route: "direct", destination: null }, grounds: "One line of copy." });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (storedItems(runDir).find(({ id }) => id === b.id)?.routeChange === null ? true : undefined));
    expect(storedItems(runDir).find(({ id }) => id === b.id)?.route).toMatchObject({ route: "direct", destination: null });
    expect([commitsIn(b.worktree), status(b.worktree)]).toEqual([second, []]);
    // A pane's answer finds the route the view set standing, and names the menu's "Route…".
    expect(d.routeKept({ is: "keep-route", folder: b.worktree, route: "inspection", destination: "stop" })).toEqual({ is: "refused", why: 'The work item\'s route stands: "Direct, no records". The person changes it with "Route…" in the work item\'s menu.' });
  });

  it("writes `routing.md` back as it stood where the commit fails, says the failure in `routeOwed` and the log once, and a later pass commits the change once the hook is gone (#393 scenario 22)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Hooked"]), QUICK);
    const a = workItems[0]!;
    const { routing } = declared(made, a);
    const before = commitsIn(a.worktree);
    const stood = readFileSync(routing, "utf8");
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const said = logged();
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, { waits: "retry", why: "the hook says no" });
    // A wait that measures time on purpose: it holds two waits of the retry, and each try in them fails as the first did.
    await pause(3 * QUICK.wordRetryMs, "two waits of the retry");
    // The next try is held at its first read of where the worktree stands, before it writes the routing, once a try has reset what it staged,
    // so the case reads the worktree between two tries: a try under way holds the routing written and staged until its reset, and a loaded run
    // read it there (#580). A try reads where the worktree stands again after it writes the routing, so the read that follows a reset is held.
    const reset = join(made.base, "a-try-reset");
    const next = heldGit(cleanups, made.base, `{ [ "$1" != reset ] || touch '${reset}'; [ "$1" = rev-parse ] && [ "$2" = --git-path ] && [ -e '${reset}' ]; }`);
    await c.until(() => (next.waiting() ? true : undefined));
    expect([commitsIn(a.worktree), readFileSync(routing, "utf8"), status(a.worktree)]).toEqual([before, stood, []]);
    expect(said.filter((line) => line.includes("the hook says no"))).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's change of work item \d+'s route was not committed: /u);
    rmSync(refusing);
    next.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe(CHANGED);
    await routeRests(c, a.id, null);
  });

  it("takes back the routing and the directory a declaration wrote where its commit fails, so the worktree holds no routing no commit holds, and declares the directory again once the hook is gone (#393 scenarios 22 and 25)", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Undeclared"]), QUICK);
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    const before = commitsIn(a.worktree);
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    // The declaration's reason names the directory it wrote, whose name its time gives.
    const refused = await c.until(() => (lastOf(c, a.id)?.routeOwed?.waits === "retry" ? lastOf(c, a.id)?.routeOwed : undefined));
    expect(refused?.why).toMatch(/^agentory\/threads\/\d+-undeclared\/routing\.md was written and not committed: the hook says no$/u);
    // The declaration's own directory is gone; an empty `threads` folder above it, which git does not see, may stay.
    const threads = join(a.worktree, "agentory", "threads");
    expect([commitsIn(a.worktree), status(a.worktree), existsSync(threads) ? readdirSync(threads) : []]).toEqual([before, [], []]);
    rmSync(refusing);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: declare the work item's routing");
    const [path] = newest(a.worktree).paths;
    expect(git(a.worktree, "show", `HEAD:${path ?? ""}`)).toContain("| Review | straight to the PR |\n");
    expect(status(a.worktree)).toEqual([]);
  });

  it("says a change waits for nothing while its first try is under way: an inbox sent while the try's `git commit` is held carries `routeOwed` null, and the commit is made once it is let go", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Under way"]), QUICK);
    const a = workItems[0]!;
    declared(made, a);
    const before = commitsIn(a.worktree);
    const held = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    c.send({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." });
    await c.until(() => (held.waiting() ? true : undefined));
    const from = c.messages.length;
    c.send({ type: "setWorkItem", requestId: 2, id: a.id, pinned: true });
    await c.message("done", (m) => m.requestId === 2);
    const sent = await c.until(() => c.messages.slice(from).flatMap((m) => (m.type === "inbox" ? m.workItems.filter((each) => each.id === a.id) : [])).at(0));
    expect(sent.routeOwed).toBeNull();
    held.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    await routeRests(c, a.id, null);
  });
});

describe("the person's change of the route across a close of the daemon", () => {
  const subject = (worktree: string): string => git(worktree, "log", "-1", "--format=%s").trim();

  it("keeps the change a working session held at the close, and the next daemon on the same run folder commits it once nothing works; a commit of the change that the close ended leaves `routing.md` as it stood and nothing staged, and the next daemon commits the change (#393 scenario 23)", async () => {
    const stood = await standing(cleanups, ["Waiting work"], { roleAdapter: fakeAdapter({ delayMs: 3000 }), wordPassMs: 50, wordRetryMs: 200, commitCloseWaitMs: 300, readyMs: STATE_MS });
    const a = stood.workItems[0]!;
    mkdirSync(join(stood.made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(stood.made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY, null, { route: "whole", destination: "pull-request", answered: TODAY }));
    commitAll(a.worktree, "chore: declare the work item's routing");
    const routing = join(a.worktree, DIRECTORY, "routing.md");
    await stood.d.startRoleSession(a.id, "Quick?", { role: "proofer", stage: "round" });
    expect(await stood.c.asked({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." }, STATE_MS)).toEqual({ type: "done", requestId: 1 });
    await stood.c.until(() => (stood.c.workItem(a.id)?.routeOwed?.waits === "session" ? true : undefined), STATE_MS);
    const at = head(a.worktree);
    await stood.d.close();
    const owed = (): unknown => (JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { routeChange: unknown }[] }[] }).repositories[0]?.workItems[0]?.routeChange;
    expect(owed()).toMatchObject({ grounds: "One file of copy." });
    expect(head(a.worktree)).toBe(at);
    const second = await stood.start({ roleAdapter: fakeAdapter() });
    const c = await client(second, cleanups);
    await c.message("ready", () => true, STATE_MS);
    await c.until(() => (head(a.worktree) !== at ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Review | straight to the PR |\n");
    // The store clears the change once its commit has ended, after git made it; a change sent before that would carry the same time on the cases' clock, and the clearing would take it too.
    await c.until(() => (owed() === null ? true : undefined), STATE_MS);

    // The next change's commit waits in a hook that does not end until the case says so, and the daemon closes meanwhile.
    const arrived = join(stood.made.base, "arrived");
    const ends = join(stood.made.base, "ends");
    const hook = join(stood.made.repo, ".git", "hooks", "pre-commit");
    standIn(hook, `touch '${arrived}'\nwhile [ ! -e '${ends}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    cleanups.push(() => writeFileSync(ends, ""));
    const text = readFileSync(routing, "utf8");
    const moved = head(a.worktree);
    expect(await c.asked({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "review", destination: "stop" }, grounds: "A review is enough." }, STATE_MS)).toEqual({ type: "done", requestId: 2 });
    await c.until(() => (existsSync(arrived) ? true : undefined), STATE_MS);
    await second.d.close();
    expect([readFileSync(routing, "utf8"), head(a.worktree), git(a.worktree, "status", "--porcelain").trim()]).toEqual([text, moved, ""]);
    writeFileSync(ends, "");
    rmSync(hook);
    const third = await stood.start({ roleAdapter: fakeAdapter() });
    const later = await client(third, cleanups);
    await later.message("ready", () => true, STATE_MS);
    await later.until(() => (head(a.worktree) !== moved ? true : undefined), STATE_MS);
    expect(subject(a.worktree)).toBe(CHANGED);
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Destination | stop before the pull request |\n");
  });
});
