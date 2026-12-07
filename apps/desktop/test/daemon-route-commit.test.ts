// layer: pty
// The commit of the person's change of a work item's route in its view
// (`src/daemon/daemon-route.ts`): what it commits, what it waits for, and what
// it writes where the commit cannot be made. Every daemon runs on the fake
// adapter, on a temporary repository, and no case starts an agent.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion } from "../src/daemon/decision-record-text";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, commitFile, git } from "./repositories";
import { BUNDLE } from "./chain-command-run";
import { heldGit } from "./chain-run";
import { chainCommand } from "../src/daemon/chain-command";
import { cleanups, client, PROOFER, withWorkItems, logged, handedOver } from "./daemon-run";
import { standIn } from "./stand-ins";
import { pause } from "./waits";

describe("the commit of the person's change of the route in the work item's view", () => {
  /** The day the cases' daemon gives a change, on the person's clock. */
  const NOW = Date.UTC(2026, 10, 30, 12);
  const DAY = dayOf(NOW);
  /** What git says of the worktree's changes, a line for each path. */
  const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
  /** How many commits the worktree's branch holds. */
  const commitsIn = (worktree: string): number => Number(git(worktree, "rev-list", "--count", "HEAD"));
  /** The newest commit of the worktree's branch: its subject, the rest of its message, and the paths it changed. */
  const newest = (worktree: string) => ({
    subject: git(worktree, "log", "-1", "--format=%s").trim(),
    body: git(worktree, "log", "-1", "--format=%b").trim(),
    paths: git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n"),
  });
  /** The work items of the run folder's store, as the file holds them. */
  const storedItems = (runDir: string) => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; route: { route: string; destination: string | null; in?: string } | null; routeChange: unknown }[] }[] }).repositories.flatMap(({ workItems }) => workItems);
  /** Puts the repository on the Owl Chain, as the view reads it at a change, and gives each worktree a records root, committed. */
  const onOwlChain = (made: { repo: string }, worktrees: readonly string[]): void => {
    mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    for (const worktree of worktrees) {
      mkdirSync(join(worktree, "agentory"), { recursive: true });
      writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "chore: records");
    }
  };
  /** The pass over the owed words and the first wait of a retry, short, so a case waits on what happens. */
  const QUICK = { wordPassMs: 50, wordRetryMs: 200 } as const;
  /** The subject of the commit that holds a change. */
  const CHANGED = "chore: record the person's change of the work item's route";
  /** What a change waits for while a pane or a headless session of the work item works. */
  const WORKING = { waits: "session", why: "a session of the work item is working" } as const;
  type Client = Awaited<ReturnType<typeof client>>;
  /** Puts the repository on the Owl Chain and commits in the worktree a directory whose routing declares the whole Owl Chain and "Open the pull request". Gives the directory's place in the worktree and its routing's file. */
  const declared = (made: { repo: string }, workItem: WorkItem, name = "1795925900-routed"): { place: string; routing: string } => {
    onOwlChain(made, [workItem.worktree]);
    const place = `agentory/threads/${name}`;
    const routing = join(workItem.worktree, place, "routing.md");
    mkdirSync(join(workItem.worktree, place), { recursive: true });
    writeFileSync(routing, routingText(name, branchOf(workItem), DAY, null, { route: "whole", destination: "pull-request", answered: DAY }));
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
    return { place, routing };
  };
  /** Sends the person's change of the work item's route, and waits for its `done`. */
  const change = async (c: Client, requestId: number, workItemId: number, route: { route: string; destination: string | null }, grounds: string): Promise<void> => {
    c.send({ type: "changeRoute", requestId, workItemId, route, grounds });
    expect(await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId))).toEqual({ type: "done", requestId });
  };
  /** The work item as the newest inbox carries it. */
  const lastOf = (c: Client, workItemId: number): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((each) => each.id === workItemId) : [])).at(-1);
  /** Waits until the newest inbox carries this `routeOwed` for the work item. */
  const routeRests = (c: Client, workItemId: number, routeOwed: WorkItem["routeOwed"]): Promise<true> => c.until(() => (JSON.stringify(lastOf(c, workItemId)?.routeOwed) === JSON.stringify(routeOwed) ? true : undefined));
  /** A pane of the work item whose agent says it is working, and its session's id. */
  const workingPane = async (d: Daemon, c: Client, requestId: number, workItemId: number): Promise<number> => {
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
    const { session } = await c.message("started", (m) => m.requestId === requestId);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    return session.id;
  };
  /** A wait that measures time on purpose: turns of the pass within it would commit a change that nothing holds back. */
  const turnsOfThePass = (): Promise<void> => pause(10 * QUICK.wordPassMs, "turns of the pass that would commit a change nothing holds back");

  it("commits the change at the message where nothing runs: the head's commit holds routing.md alone, written over the worktree's edit of it, with the subject and the trailer, every other change of the worktree stands as it stood, done comes before the lists that carry the change, and the store holds no change owed (#393 scenarios 9, 14, 18 and 19)", async () => {
    const { c, made, runDir, workItems } = await withWorkItems(["Routed"], { now: () => NOW });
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
    const { d, c, made, runDir, workItems } = await withWorkItems(["Declared", "Direct"], { now: () => NOW });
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

  it("commits nothing while a pane's session of the work item works, nor while a headless session of it works, with `routeOwed` saying so and the change and nothing else written in the store, and the pass commits it once the session has stopped, with no word sent after (#393 scenarios 15 and 17)", async () => {
    const { d, c, made, runDir, workItems } = await withWorkItems(["Worked in"], { ...QUICK, now: () => NOW, roleAdapter: fakeAdapter({ delayMs: 400 }) });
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
    const { d, c, made, workItems } = await withWorkItems(["Staged"], QUICK);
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
    const { d, c, made, workItems } = await withWorkItems(["First name"], QUICK);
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
    const given = await withWorkItems(["Batched", "Asked later"], { ...QUICK, now: () => NOW });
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

  it("writes `routing.md` back as it stood where the commit fails, says the failure in `routeOwed` and the log once, and a later pass commits the change once the hook is gone (#393 scenario 22)", async () => {
    const { c, made, workItems } = await withWorkItems(["Hooked"], QUICK);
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

  it("writes nothing at the commit's turn where a person broke the routing after the change was stored, or where a rebase is under way, says why in `routeOwed`, and the next pass commits the change once the routing reads or the rebase has ended, before the wait after the failure is over, where the wait is a minute (#393 scenarios 20 and 21)", async () => {
    const { d, c, made, workItems } = await withWorkItems(["Broken", "Rebased"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000 });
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
    const { d, c, made, workItems } = await withWorkItems(["Doubled"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000 });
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
    const { d, c, made, workItems } = await withWorkItems(["Declared first"], { ...QUICK, now: () => NOW });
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
    const { d, c, made, runDir, workItems } = await withWorkItems(["Twice"], { ...QUICK, now: () => (clock += 1) });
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
    const { d, c, made, runDir, workItems, sessions } = await withWorkItems(["Shelved", "Deleted"], QUICK);
    const [a, b] = workItems as [WorkItem, WorkItem];
    declared(made, a, "1795925905-shelved");
    declared(made, b, "1795925906-deleted");
    const before = commitsIn(a.worktree);
    const pane = await workingPane(d, c, 1, a.id);
    await change(c, 2, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, a.id, WORKING);
    c.send({ type: "archiveWorkItem", requestId: 3, id: a.id, running: { panes: [sessions[0]!.id, pane], headless: [] } });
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
    c.send({ type: "deleteWorkItem", requestId: 8, id: b.id, stamp: loss.loss.stamp, force: true, running: { panes: [sessions[1]!.id, other], headless: [] } });
    await c.message("done", (m) => m.requestId === 8);
    expect(storedItems(runDir).map(({ id }) => id)).toEqual([a.id]);
  });

  it("takes back the routing and the directory a declaration wrote where its commit fails, so the worktree holds no routing no commit holds, and declares the directory again once the hook is gone (#393 scenarios 22 and 25)", async () => {
    const { c, made, workItems } = await withWorkItems(["Undeclared"], QUICK);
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

  it("tries a change whose commit keeps failing again after a wait that doubles at each failure (#393 scenario 22)", async () => {
    const RETRY_MS = 300;
    const { c, made, workItems } = await withWorkItems(["Retried"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: RETRY_MS, commitPollMs: 30 });
    const a = workItems[0]!;
    declared(made, a);
    // The daemon reads the branch's head the declaration moved before the change, so no read of that move brings a try before its wait is over:
    // a loaded run read it after the first failure, and the next try came early (#580, #667).
    const head = git(a.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (lastOf(c, a.id)?.commits?.some(({ hash }) => head.startsWith(hash)) ? true : undefined));
    const times = join(made.base, "hook-times");
    standIn(join(made.repo, ".git", "hooks", "pre-commit"), `perl -MTime::HiRes=time -e 'printf "%d\\n", time * 1000' >> '${times}'\nexit 1`);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    const ran = (): number[] => (existsSync(times) ? readFileSync(times, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    // The gaps are read from the second try. The daemon's turn of the pass can start a try while the request's own first try is under way,
    // since that try is not marked as running, and the two fail one after the other: the wait after the second failure is then twice the first,
    // as it is after a second try that came alone, so the same three lower bounds hold either way.
    await c.until(() => (ran().length >= 5 ? true : undefined));
    const [, second, third, fourth, fifth] = ran() as [number, number, number, number, number];
    expect([third - second >= 2 * RETRY_MS, fourth - third >= 4 * RETRY_MS, fifth - fourth >= 8 * RETRY_MS]).toEqual([true, true, true]);
  });

  /** Commits the work item's routing, waits until the daemon's read of the branch holds that commit, so the failed try is made at the head it stays at, stores its change, which a `pre-commit` hook refuses, waits until `routeOwed` carries the failure and every try queued meanwhile has ended, and takes the hook away. Gives the count of the branch's commits before the change. The daemon reads the branch at `commitPollMs`, which the case keeps short. */
  const failedOnce = async (c: Client, made: { repo: string }, workItem: WorkItem): Promise<number> => {
    declared(made, workItem);
    const before = commitsIn(workItem.worktree);
    const head = git(workItem.worktree, "rev-parse", "HEAD").trim();
    await c.until(() => (lastOf(c, workItem.id)?.commits?.some(({ hash }) => head.startsWith(hash)) ? true : undefined));
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    await change(c, 1, workItem.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    await routeRests(c, workItem.id, { waits: "retry", why: "the hook says no" });
    // A wait that measures time on purpose: a try a turn of the pass queued behind the message's own ends within it, refused by the hook as the first was.
    await turnsOfThePass();
    rmSync(refusing);
    return before;
  };

  it("tries a change whose commit failed again at the first turn of the pass after a pane of the work item stops working, before the wait after the failure is over, where the wait is a minute", async () => {
    const { d, c, made, workItems } = await withWorkItems(["Held after a failure"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000, commitPollMs: 30 });
    const a = workItems[0]!;
    const before = await failedOnce(c, made, a);
    const pane = await workingPane(d, c, 2, a.id);
    await routeRests(c, a.id, WORKING);
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree).subject).toBe(CHANGED);
    await routeRests(c, a.id, null);
  });

  it("tries a change whose commit failed again at the next turn of the pass once the branch's head moves, before the wait after the failure is over, where the wait is a minute", async () => {
    const { c, made, workItems } = await withWorkItems(["Moved"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: 60_000, commitPollMs: 30 });
    const a = workItems[0]!;
    const before = await failedOnce(c, made, a);
    await turnsOfThePass();
    expect(commitsIn(a.worktree)).toBe(before);
    commitFile(a.worktree, "moved.ts");
    await c.until(() => (commitsIn(a.worktree) === before + 2 ? true : undefined));
    expect(newest(a.worktree).subject).toBe(CHANGED);
    await routeRests(c, a.id, null);
  });

  it("says a change waits for nothing while its first try is under way: an inbox sent while the try's `git commit` is held carries `routeOwed` null, and the commit is made once it is let go", async () => {
    const { c, made, workItems } = await withWorkItems(["Under way"], QUICK);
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
