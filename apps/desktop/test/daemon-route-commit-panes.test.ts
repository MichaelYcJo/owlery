// layer: pty
// The commit of the person's change of a work item's route in its view while
// a pane of the work item works or holds a stage (`src/daemon/daemon-route.ts`):
// the change waits for the pane's session or its stage, and what the commit
// meets once it is let go. Each case starts a Claude Code pane and has its
// agent say it works, which the daemon keeps only while the pane runs, so it
// needs this layer; the other cases of the commit stand in
// `daemon-route-commit.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion } from "../src/daemon/decision-record-text";
import { routingText } from "../src/daemon/chain/routing";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git } from "./repositories";
import { BUNDLE } from "./chain-command-run";
import { chainCommand } from "../src/daemon/chain-command";
import { client, PROOFER, withStoredWorkItems, storedWorlds, handedOver } from "./daemon-run";
import { NOW, DAY, status, commitsIn, newest, storedItems, onOwlChain, QUICK, CHANGED, declared, change, lastOf, routeRests } from "./daemon-route-commit-cases";
import { standIn } from "./stand-ins";
import { pause } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles, with no pane: each case starts its own. */
const stored = storedWorlds(["Worked in"], ["Staged"], ["First name"], ["Batched", "Asked later"], ["Broken", "Rebased"], ["Doubled"], ["Declared first"], ["Twice"], ["Shelved", "Deleted"]);

describe("the commit of the person's change of the route in the work item's view", () => {
  type Client = Awaited<ReturnType<typeof client>>;
  /** What a change waits for while a pane or a headless session of the work item works. */
  const WORKING = { waits: "session", why: "a session of the work item is working" } as const;
  /** A pane of the work item whose agent says it is working, and its session's id. */
  const workingPane = async (d: Daemon, c: Client, requestId: number, workItemId: number): Promise<number> => {
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
    const { session } = await c.message("started", (m) => m.requestId === requestId);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    return session.id;
  };
  /** A wait that measures time on purpose: turns of the pass within it would commit a change that nothing holds back. */
  const turnsOfThePass = (): Promise<void> => pause(10 * QUICK.wordPassMs, "turns of the pass that would commit a change nothing holds back");

  it("commits nothing while a pane's session of the work item works, nor while a headless session of it works, with `routeOwed` saying so and the change and nothing else written in the store, and the pass commits it once the session has stopped, with no word sent after (#393 scenarios 15 and 17)", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Worked in"]), { ...QUICK, now: () => NOW, roleAdapter: fakeAdapter({ delayMs: 400 }) });
    const a = workItems[0]!;
    const { place } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    await turnsOfThePass();
    expect([commitsIn(a.worktree), status(a.worktree)]).toEqual([before, []]);
    expect(storedItems(runDir)[0]?.routeChange).toEqual({ grounds: "One file of copy.", at: NOW });
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: CHANGED, body: "IADD-Routing: 1795925900-routed", paths: [`${place}/routing.md`] });
    expect(git(a.worktree, "show", `HEAD:${place}/routing.md`)).toContain("| Review | straight to the PR |\n");
    await routeRests(c, a.id, null);
    // The store clears the change once its commit has ended; the next change carries the same time on the case's clock, so it waits for that.
    await c.until(() => (storedItems(runDir)[0]?.routeChange === null ? true : undefined));

    // A headless session of the work item works, outside any chain.
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    await change(c, 3, a.id, { route: "whole", destination: "pull-request" }, "The whole chain after all.");
    await routeRests(c, a.id, WORKING);
    expect(commitsIn(a.worktree)).toBe(before + 1);
    await c.message("headless", (m) => m.headless.state === "finished");
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD:${place}/routing.md`)).toContain(`Changed ${DAY} by the person, in the work item's view: "Whole Owl Chain" and "Open the pull request". Grounds: The whole chain after all.\n`);
    await routeRests(c, a.id, null);
    await c.until(() => (storedItems(runDir)[0]?.routeChange === null ? true : undefined));
  });

  it("commits nothing while a pane's stage stands though the pane's session waits on the person, nor while a broad gate of the worktree holds its turn on the machine, and the pass commits it once the stage has ended or the gate has given its turn back (#393 scenario 16)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Staged"]), QUICK);
    const a = workItems[0]!;
    const { place } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    // The session asks the person for a permission in the middle of the round, so it is not working, and its stage stands.
    d.agentEvent(pane, "PermissionRequest", { tool_name: "Bash" });
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, { waits: "session", why: "a pane of the work item is running a stage of its chain" });
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before);
    d.stageTold({ is: "stage-ended", folder: a.worktree });
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).paths).toEqual([`${place}/routing.md`]);
    await routeRests(c, a.id, null);

    // A broad gate of the worktree holds its turn on the machine.
    const gate = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await change(c, 3, a.id, { route: "whole", destination: "stop" }, "Keep it on the branch.");
    await routeRests(c, a.id, { waits: "session", why: "the worktree's broad gate is running or waits for its turn" });
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before + 1);
    gate?.end();
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD:${place}/routing.md`)).toContain("| Destination | stop before the pull request |\n");
    await routeRests(c, a.id, null);
  });

  it("commits the change over a `routing.md` that a rename of the branch rewrote while a pane worked, so the commit holds the new `Branch` row under the change (#393 scenario 19)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["First name"]), QUICK);
    const a = workItems[0]!;
    const { place, routing } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (readFileSync(routing, "utf8").includes("| Branch | owlery/second-name |") ? true : undefined));
    await change(c, 3, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    expect(commitsIn(a.worktree)).toBe(before);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: CHANGED, body: "IADD-Routing: 1795925900-routed", paths: [`${place}/routing.md`] });
    const text = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect([text.includes("| Branch | owlery/second-name |\n"), text.includes("| Review | straight to the PR |\n")]).toEqual([true, true]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("commits the change over the routing a batch's answer rewrote whose word waits, and the record's word after it; and refuses the batch's answer to the route while a change of the view waits, with the sentence that says what it waits for, writing nothing (#393 scenarios 19 and 29)", async () => {
    const given = await withStoredWorkItems(stored(["Batched", "Asked later"]), { ...QUICK, now: () => NOW });
    const [a, b] = given.workItems as [WorkItem, WorkItem];
    const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
    const first = declared(given.made, a, "1795925901-batched");
    writeFileSync(join(a.worktree, first.place, RECORD_FILE), withBatchQuestion("", route));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: record the batch");
    const second = declared(given.made, b, "1795925902-asked-later");
    const { d, c } = await handedOver(given, [[a.id], [b.id]], { ...QUICK, now: () => NOW });
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    c.send({ type: "answerBatch", requestId: 2, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Inspection only" }] });
    await c.message("done", (m) => m.requestId === 2);
    await change(c, 3, a.id, { route: "review", destination: "stop" }, "A review is enough.");
    await routeRests(c, a.id, WORKING);
    expect(commitsIn(a.worktree)).toBe(before);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    // The change is committed first, over the batch's rewrite, and the record's answer after it, alone.
    expect(git(a.worktree, "log", "-2", "--format=%s").trim().split("\n")).toEqual(["chore: record the person's answers", CHANGED]);
    expect(newest(a.worktree).paths).toEqual([`${first.place}/${RECORD_FILE}`]);
    const text = git(a.worktree, "show", `HEAD:${first.place}/routing.md`);
    expect(text).toContain("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n");
    expect(text).toMatch(new RegExp(`\nChanged ${DAY} by the person, in the batch: [^\n]+\n+Changed ${DAY} by the person, in the work item's view: "Review only" and "Stop at the branch"\\. Grounds: A review is enough\\.\n`, "u"));
    expect(status(a.worktree)).toEqual([]);

    // A pane's session judged the second work item's route while its change of the view waited, and the batch's answer then comes after that change.
    const other = await workingPane(d, c, 4, b.id);
    await change(c, 5, b.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, b.id, WORKING);
    writeFileSync(join(b.worktree, second.place, RECORD_FILE), withBatchQuestion("", route));
    git(b.worktree, "add", "--all");
    git(b.worktree, "commit", "--quiet", "-m", "chore: record the batch");
    const stood = [commitsIn(b.worktree), readFileSync(join(b.worktree, second.place, RECORD_FILE), "utf8"), readFileSync(second.routing, "utf8")];
    c.send({ type: "answerBatch", requestId: 6, request: 2, answers: [{ workItemId: b.id, questionId: 1, answer: "Whole Owl Chain" }] });
    expect(await c.message("error", (m) => m.requestId === 6)).toEqual({ type: "error", requestId: 6, message: `Your change of work item ${String(b.id)}'s route in its view is not in routing.md yet: a session of the work item is working. Answer its route once Owlery has committed it.` });
    expect([commitsIn(b.worktree), readFileSync(join(b.worktree, second.place, RECORD_FILE), "utf8"), readFileSync(second.routing, "utf8")]).toEqual(stood);
    d.agentEvent(other, "Stop", {});
    await c.until(() => (newest(b.worktree).subject === CHANGED ? true : undefined));
  });

  it("writes nothing at the commit's turn where a person broke the routing after the change was stored, or where a rebase is under way, says why in `routeOwed`, and the next pass commits the change once the routing reads or the rebase has ended, before the wait after the failure is over, where the wait is a minute (#393 scenarios 20 and 21)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Broken", "Rebased"]), { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000 });
    const [a, b] = workItems as [WorkItem, WorkItem];
    const broken = declared(made, a, "1795925903-broken");
    const rebased = declared(made, b, "1795925904-rebased");
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    const stood = readFileSync(broken.routing, "utf8");
    writeFileSync(broken.routing, stood.replace("| Destination | open the pull request |\n", "| Destination | open the pull request |\n| Merge | the person |\n| Merge | the person |\n"));
    const before = commitsIn(a.worktree);
    d.agentEvent(pane, "Stop", {});
    const refused = await c.until(() => (lastOf(c, a.id)?.routeOwed?.waits === "retry" ? lastOf(c, a.id)?.routeOwed : undefined));
    expect(refused?.why).toMatch(/^agentory\/threads\/1795925903-broken\/routing\.md cannot take the change: /u);
    expect([commitsIn(a.worktree), readFileSync(broken.routing, "utf8").includes("| Merge | the person |\n| Merge | the person |")]).toEqual([before, true]);
    writeFileSync(broken.routing, stood);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD:${broken.place}/routing.md`)).toContain("| Review | straight to the PR |\n");

    // The change is stored while a pane works in the second worktree, and a rebase then stops there on a conflict in its routing, which the writer could not read.
    const other = await workingPane(d, c, 3, b.id);
    await change(c, 4, b.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, b.id, WORKING);
    const at = commitsIn(b.worktree);
    git(b.worktree, "checkout", "--quiet", "-b", "theirs", "HEAD~1");
    mkdirSync(join(b.worktree, rebased.place), { recursive: true });
    writeFileSync(rebased.routing, "| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n");
    git(b.worktree, "add", "--all");
    git(b.worktree, "commit", "--quiet", "-m", "chore: their routing");
    git(b.worktree, "checkout", "--quiet", branchOf(b));
    expect(spawnSync("git", ["rebase", "theirs"], { cwd: b.worktree, encoding: "utf8" }).status).toBe(1);
    const conflicted = readFileSync(rebased.routing, "utf8");
    d.agentEvent(other, "Stop", {});
    await routeRests(c, b.id, { waits: "retry", why: "a rebase is under way in the worktree" });
    expect(readFileSync(rebased.routing, "utf8")).toBe(conflicted);
    git(b.worktree, "rebase", "--abort");
    await c.until(() => (commitsIn(b.worktree) === at + 1 ? true : undefined));
    expect(newest(b.worktree).subject).toBe(CHANGED);
    await routeRests(c, b.id, null);
  });

  it("writes nothing at the commit's turn where a second directory of the records names the branch after the change was stored, says why in `routeOwed`, and leaves every file of the worktree as it stood (#393 round 1, finding 2)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Doubled"]), { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000 });
    const a = workItems[0]!;
    declared(made, a);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    // A branch name used again before the settle removed the earlier work's directory, committed while the change waited.
    const earlier = "1795000000-an-earlier-work-on-the-branch";
    mkdirSync(join(a.worktree, "agentory", "threads", earlier));
    writeFileSync(join(a.worktree, "agentory", "threads", earlier, "routing.md"), routingText(earlier, branchOf(a), DAY, null, { route: "whole", destination: "pull-request", answered: DAY }));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: an earlier work's routing");
    const before = commitsIn(a.worktree);
    d.agentEvent(pane, "Stop", {});
    await routeRests(c, a.id, { waits: "retry", why: `two directories of the worktree's records name the branch ${branchOf(a)}` });
    expect([commitsIn(a.worktree), status(a.worktree)]).toEqual([before, []]);
  });

  it("writes the change over the routing a pane opened before it declared while the change waited on the pane's session, which names the old answer (#393 scenario 27)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Declared first"]), { ...QUICK, now: () => NOW });
    const a = workItems[0]!;
    onOwlChain(made, [a.worktree]);
    // A chain starts only on a branch whose records name a broad gate command.
    writeFileSync(join(a.worktree, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: name the broad gate");
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    // The pane opened before the change carries the old answer, and its session's `start` declares the directory with it.
    const runFolder = join(made.base, "pane-run");
    mkdirSync(runFolder);
    const started = await chainCommand(["start"], { cwd: a.worktree, env: { PATH: process.env.PATH, HOME: made.base, OWLERY_RUN_DIR: runFolder, OWLERY_BASE: "main", OWLERY_ROUTE: JSON.stringify({ route: "whole", destination: "pull-request", answered: DAY }) }, bundleDir: BUNDLE, version: "0.0.2", now: () => NOW, input: () => Promise.resolve(""), say: () => undefined });
    expect(started.code).toBe(0);
    expect(newest(a.worktree).subject).toBe("chore: declare the work item's routing");
    const [path] = newest(a.worktree).paths;
    expect(git(a.worktree, "show", `HEAD:${path ?? ""}`)).toContain("| Review | through the review chain |\n");
    const before = commitsIn(a.worktree);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toMatchObject({ subject: CHANGED, paths: [path] });
    const text = git(a.worktree, "show", `HEAD:${path ?? ""}`);
    expect(text).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n");
    expect(text).toContain(`\nChanged ${DAY} by the person, in the work item's view: "Inspection only" and "Open the pull request". Grounds: One file of copy.\n`);
  });

  it("commits the second of two changes alone where the first waited, and where the first's commit was under way when the second was stored, commits the second after it, the first's commit clearing nothing (#393 scenario 28)", async () => {
    let clock = NOW;
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Twice"]), { ...QUICK, now: () => (clock += 1) });
    const a = workItems[0]!;
    const { place, routing } = declared(made, a);
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "The first change.");
    await change(c, 3, a.id, { route: "review", destination: "stop" }, "The second change.");
    await routeRests(c, a.id, WORKING);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    const text = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect([text.includes("| Review | through the review chain |\n| Destination | stop before the pull request |\n| Inspection | none |\n"), text.includes("The second change."), text.includes("The first change.")]).toEqual([true, true, false]);
    await routeRests(c, a.id, null);
    // A wait that measures time on purpose: a turn of the pass within it would commit what the first commit left owed.
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before + 1);

    // The third change's commit waits in its hook until the case releases it, and the fourth is stored meanwhile.
    const released = join(made.base, "released");
    const arrived = join(made.base, "arrived");
    standIn(join(made.repo, ".git", "hooks", "pre-commit"), `touch '${arrived}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    await change(c, 4, a.id, { route: "whole", destination: "pull-request" }, "The third change.");
    await c.until(() => (existsSync(arrived) ? true : undefined));
    await change(c, 5, a.id, { route: "inspection", destination: "stop" }, "The fourth change.");
    writeFileSync(released, "");
    await c.until(() => (commitsIn(a.worktree) === before + 3 ? true : undefined));
    expect(git(a.worktree, "show", `HEAD~1:${place}/routing.md`)).toContain("The third change.");
    const last = git(a.worktree, "show", `HEAD:${place}/routing.md`);
    expect([last.includes("| Review | straight to the PR |\n| Destination | stop before the pull request |\n"), last.includes("The fourth change.")]).toEqual([true, true]);
    expect(readFileSync(routing, "utf8")).toBe(last);
    await c.until(() => (storedItems(runDir)[0]?.routeChange === null ? true : undefined));
  });

  it("commits nothing for an archived work item, whose `routeOwed` is null, commits the change once it is restored, and keeps no change of a deleted one (#393 scenario 33)", async () => {
    // The daemon reads the branches 30 ms apart, so what the archive, the restore and the commit change reaches the lists at once and not up to 3 s after: the case asserts no interval of that read.
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Shelved", "Deleted"]), { ...QUICK, commitPollMs: 30 });
    const [a, b] = workItems as [WorkItem, WorkItem];
    declared(made, a, "1795925905-shelved");
    declared(made, b, "1795925906-deleted");
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    c.send({ type: "archiveWorkItem", requestId: 3, id: a.id, running: { panes: [pane], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    await c.until(() => (c.messages.some((m) => m.type === "inbox" && m.archived.some((each) => each.id === a.id && each.routeOwed === null)) ? true : undefined));
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before);
    expect(storedItems(runDir).find(({ id }) => id === a.id)?.routeChange).not.toBeNull();
    c.send({ type: "restoreWorkItem", requestId: 4, id: a.id });
    await c.message("done", (m) => m.requestId === 4);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe(CHANGED);

    const other = await workingPane(d, c, 5, b.id);
    await change(c, 6, b.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, b.id, WORKING);
    c.send({ type: "readLoss", requestId: 7, id: b.id });
    const loss = await c.message("workItemLoss", (m) => m.requestId === 7);
    c.send({ type: "deleteWorkItem", requestId: 8, id: b.id, stamp: loss.loss.stamp, force: true, running: { panes: [other], headless: [] } });
    await c.message("done", (m) => m.requestId === 8);
    expect(storedItems(runDir).map(({ id }) => id)).toEqual([a.id]);
  });
});
