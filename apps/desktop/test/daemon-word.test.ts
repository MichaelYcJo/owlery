// layer: pty
// The commit of a person's word (`src/daemon/daemon-word.ts`): what it commits,
// its pass and its retries, and what it waits for. Every daemon runs on the
// fake adapter, on a temporary repository, and no case starts an agent.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readDecisionRecord, withBatchQuestion, withDecision, withStep } from "../src/daemon/decision-record-text";
import { COMMIT_END_GRACE_MS } from "../src/daemon/worktree-stands";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import type { ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, commitFile, git, runs } from "./repositories";
import { heldGit } from "./chain-run";
import { cleanups, daemon, client, watchedGit, daemonWithoutBranch, PROOFER, silent, withWorkItems, settled, withDirectory, recordIn, logged, noBranchWorld, handedOver, parkedByHand } from "./daemon-run";
import { world } from "./worlds";
import { standIn } from "./stand-ins";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());

describe("the commit of a person's word", () => {
  const DEFAULT = { kind: "default", says: "Start from main.", grounds: "The default base." } as const;
  const WHO = "Owlery Test <test@owlery.invalid>, Owlery Test <test@owlery.invalid>";
  /** How many commits the worktree's branch holds. */
  const commitsIn = (worktree: string): number => Number(git(worktree, "rev-list", "--count", "HEAD"));
  /** The newest commit of the worktree's branch: its subject, the rest of its message, who wrote and who committed it, and the paths it changed. */
  const newest = (worktree: string) => ({
    subject: git(worktree, "log", "-1", "--format=%s").trim(),
    body: git(worktree, "log", "-1", "--format=%b").trim(),
    by: git(worktree, "log", "-1", "--format=%an <%ae>, %cn <%ce>").trim(),
    paths: git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n"),
  });
  /** What git says of the worktree's changes, a line for each path. */
  const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
  /** The pass over the owed words and the first wait of a retry, short, so a case waits on what happens. */
  const QUICK = { wordPassMs: 50, wordRetryMs: 200 } as const;
  /** The limit the cases of a commit that does not end give, in milliseconds: long enough that git reaches the hook while other suites load the machine. */
  const LIMIT_MS = 2000;
  /** The record's path in the worktree of a work item whose directory `withDirectory` made under its default name. */
  const RECORD = "agentory/threads/1-item/decisions.md";
  /** What a work item's word waits for while a pane or a headless session of it works. */
  const WORKING = { waits: "session", why: "a session of the work item is working" } as const;
  type Client = Awaited<ReturnType<typeof client>>;
  /** The work item as an inbox carries it. */
  const inboxItem = (m: ServerMessage, workItemId: number): WorkItem | undefined => (m.type === "inbox" ? m.workItems.find((each) => each.id === workItemId) : undefined);
  /** Waits for an inbox, from the client's message `from` on, that carries this `wordOwed` for the work item. */
  const carried = (c: Client, workItemId: number, wordOwed: WorkItem["wordOwed"], from: number): Promise<true> =>
    c.until(() => (c.messages.slice(from).some((m) => JSON.stringify(inboxItem(m, workItemId)?.wordOwed) === JSON.stringify(wordOwed)) ? true : undefined));
  /** Waits until the last inbox the client was sent carries this `wordOwed` for the work item. */
  const rests = (c: Client, workItemId: number, wordOwed: WorkItem["wordOwed"]): Promise<true> =>
    c.until(() => (JSON.stringify(inboxItem(c.messages.filter((m) => m.type === "inbox").at(-1) ?? c.messages[0]!, workItemId)?.wordOwed) === JSON.stringify(wordOwed) ? true : undefined));
  /** A reversal of the decision, answered `done`. */
  const reversal = async (c: Client, requestId: number, workItemId: number, decisionId: number): Promise<void> => {
    c.send({ type: "reverseDecision", requestId, workItemId, decisionId, message: `Not ${String(decisionId)}.` });
    expect(await c.message("done", (m) => m.requestId === requestId)).toEqual({ type: "done", requestId });
  };
  /** A pane of the work item whose agent says it is working, and its session's id. */
  const workingPane = async (d: Daemon, c: Client, requestId: number, workItemId: number): Promise<number> => {
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
    const { session } = await c.message("started", (m) => m.requestId === requestId);
    d.agentEvent(session.id, "UserPromptSubmit", {});
    return session.id;
  };
  /** Writes a hook of the repository, which its worktrees run, that notes its process id in a file beside the repository and then runs `body`, and gives the ids noted so far. The case's cleanup ends by its id each one that still runs. */
  const hook = (made: { base: string; repo: string }, name: string, body: string): (() => number[]) => {
    const noted = join(made.base, `${name}-pids.txt`);
    standIn(join(made.repo, ".git", "hooks", name), `echo $$ >> '${noted}'\n${body}`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    return started;
  };
  /** A hook's body that waits for a file that never comes. */
  const never = (made: { base: string }): string => `while [ ! -e '${join(made.base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`;
  /** Waits until no process of the ids runs. */
  const gone = (started: () => number[]) => until(() => (started().some(runs) ? undefined : true), "the end of each hook the commits started", { read: () => started().filter(runs) });
  /** Whether git's lock of the worktree's index stands. */
  const locked = (worktree: string): boolean => existsSync(join(git(worktree, "rev-parse", "--absolute-git-dir").trim(), "index.lock"));

  it("commits a reversal where no session of the work item is working: one new commit whose only path is `decisions.md`, under the person's identity, with the subject that names the decision and the trailer that names the work item's directory, and a change staged beside it and one not staged stand as they stood; an `answerQuestions` gives a commit of its own, which the daemon's close waits for", async () => {
    const { d, c, workItems } = await withWorkItems(["Reversed"]);
    const a = workItems[0]!;
    const directory = withDirectory(a, "1795330500-reversed");
    const record = "agentory/threads/1795330500-reversed/decisions.md";
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May the session push?", grounds: "A push needs the person's approval." }] });
    writeFileSync(join(a.worktree, "staged.txt"), "staged\n");
    git(a.worktree, "add", "staged.txt");
    writeFileSync(join(a.worktree, "README.md"), "changed and not staged\n");
    const stood = status(a.worktree);
    expect(stood).toEqual([" M README.md", "?? agentory/README.md", `?? ${record}`, "?? agentory/threads/1795330500-reversed/routing.md", "A  staged.txt"]);
    expect(commitsIn(a.worktree)).toBe(1);

    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "기본값 말고 main에서 시작해 주세요" });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1795330500-reversed", by: WHO, paths: [record] });
    expect(git(a.worktree, "show", `HEAD:${record}`)).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "기본값 말고 main에서 시작해 주세요" });
    // The record is committed and nothing else moved: the staged file is still staged and not committed, and the other change is still not staged.
    const left = stood.filter((line) => line !== `?? ${record}`);
    expect(status(a.worktree)).toEqual(left);

    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 2, answer: "Yes, push." }] });
    await c.message("done", (m) => m.requestId === 2);
    // No wait but the close's: the commit under way has ended when the close has.
    await d.close();
    expect(commitsIn(a.worktree)).toBe(3);
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's answers", body: "IADD-Routing: 1795330500-reversed", by: WHO, paths: [record] });
    expect(git(a.worktree, "show", `HEAD:${record}`)).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    expect(status(a.worktree)).toEqual(left);
  });

  it("commits a step the person marked taken as their word: `markStepTaken` is answered `done`, the record's step reads `taken` in a commit of the record alone whose subject names the step, and the inbox carries it; a step taken already and an id that names no step are refused in the window's words, with the record as it stood", async () => {
    const { c, workItems } = await withWorkItems(["Looked at"]);
    const a = workItems[0]!;
    const directory = withDirectory(a, "1795946049-looked-at");
    const record = "agentory/threads/1795946049-looked-at/decisions.md";
    const look = { does: "Look at the work.", how: "Open `site/index.html` in a browser and read the hero.", grounds: "Done is the person's eye.", by: "orchestrator" };
    writeFileSync(join(directory, RECORD_FILE), withStep(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base." }), look));
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: record the judgment");
    const before = commitsIn(a.worktree);

    c.send({ type: "markStepTaken", requestId: 1, workItemId: a.id, stepId: 2 });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record that the person took step 2", body: "IADD-Routing: 1795946049-looked-at", by: WHO, paths: [record] });
    expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps).toEqual([{ id: 2, ...look, state: "taken" }]);
    expect(await c.until(() => (c.messages.some((m) => inboxItem(m, a.id)?.steps?.[0]?.state === "taken") ? true : undefined))).toBe(true);

    const stood = readFileSync(join(directory, RECORD_FILE), "utf8");
    c.send({ type: "markStepTaken", requestId: 2, workItemId: a.id, stepId: 2 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "Step 2 is taken already." });
    c.send({ type: "markStepTaken", requestId: 3, workItemId: a.id, stepId: 1 });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "No step 1 stands in the work item's record." });
    expect(readFileSync(join(directory, RECORD_FILE), "utf8")).toBe(stood);
    expect(commitsIn(a.worktree)).toBe(before + 1);
  });

  it("rewrites the `Branch` row of the work item's `routing.md` at a rename of its branch, in a commit of that file alone with the trailer that names the directory, so the work item still carries its decision at the reads after it; a rename of the name alone writes and commits nothing", async () => {
    const { d, c, url, workItems } = await withWorkItems(["First name"], { commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a, "1795388700-renamed");
    const routing = "agentory/threads/1795388700-renamed/routing.md";
    const stood = readFileSync(join(directory, "routing.md"), "utf8");
    d.decided(a.id, DEFAULT);
    await c.message("inbox", (m) => m.workItems[0]?.decisions.length === 1);

    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Another name", branch: false });
    await c.message("done", (m) => m.requestId === 1);
    await settled(c);
    expect([readFileSync(join(directory, "routing.md"), "utf8"), commitsIn(a.worktree)]).toEqual([stood, 1]);

    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(stood).toContain(`| Branch | ${a.branch} |\n`);
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toBe(stood.replace(`| Branch | ${a.branch} |`, "| Branch | owlery/second-name |"));
    expect(newest(a.worktree)).toEqual({ subject: "chore: name the renamed branch in the work item's routing", body: "IADD-Routing: 1795388700-renamed", by: WHO, paths: [routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(status(a.worktree)).toEqual(["?? agentory/README.md", "?? agentory/threads/1795388700-renamed/decisions.md"]);
    // A wait that measures time on purpose: the record is read again at each interval within it, by the branch's new name.
    await pause(200, "the record's reads by the new name");
    const later = (await (await client(url)).message("ready")).workItems[0];
    expect([later?.branch, later?.decisions.map((decision) => decision.says)]).toEqual(["owlery/second-name", ["Start from main."]]);
  });

  it("waits at its close for a rename of the branch under way, a step of the queue of what takes a folder or a branch: the close resolves once the rename's git has ended, the branch stands renamed, and a rename queued behind it starts nothing", async () => {
    const { d, c, made, workItems } = await withWorkItems(["First name"]);
    const a = workItems[0]!;
    // The rename is held at git's own rename of the branch.
    const held = heldGit(cleanups, made.base, '[ "$1" = branch ] && [ "$2" = -m ] && [ "$3" = owlery/first-name ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await c.until(() => (held.waiting() ? true : undefined));
    // The second rename waits on the queue behind the first, and its turn comes after the close.
    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Third name", branch: true });
    await settled(c);
    let closed = false;
    const closing = d.close().then(() => {
      closed = true;
    });
    // A wait that measures time on purpose: a close that did not wait for the rename would resolve within it.
    await pause(300, "a close that waits for no rename");
    expect(closed).toBe(false);
    held.release();
    await closing;
    expect(git(a.worktree, "symbolic-ref", "--short", "HEAD").trim()).toBe("owlery/second-name");
  });

  it("refuses a rename of the branch while the work item's chain is running, with the branch, the routing and the name as they were, takes a rename of the name alone meanwhile, and renames the branch once the chain rests", async () => {
    // The fake proofer's answer holds no round record, so the chain stops when round 1's session ends.
    const { c, d, workItems } = await withWorkItems(["First name"], { roleAdapter: fakeAdapter({ delayMs: 250 }) });
    const a = workItems[0]!;
    const directory = withDirectory(a, "1795388700-renamed");
    // A chain starts only on a branch whose records name a broad gate command.
    writeFileSync(join(a.worktree, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: add the records and declare the routing");
    const stood = readFileSync(join(directory, "routing.md"), "utf8");
    const chainOf = (): WorkItem["chain"] | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).at(-1)?.chain;

    await d.startChain(a.id, true);
    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("The work item's chain is running, and it finds the work item's records by the branch's name. Rename the branch once the chain rests.");
    expect(chainOf()?.state).toBe("running");
    expect([git(a.worktree, "symbolic-ref", "--short", "HEAD").trim(), readFileSync(join(directory, "routing.md"), "utf8"), commitsIn(a.worktree)]).toEqual([a.branch, stood, 2]);
    c.send({ type: "renameWorkItem", requestId: 3, id: a.id, title: "Second name", branch: false });
    await c.message("done", (m) => m.requestId === 3);
    expect((await c.message("inbox", (m) => m.workItems[0]?.title === "Second name")).workItems[0]).toMatchObject({ title: "Second name", branch: a.branch });

    await c.until(() => (chainOf()?.state === "stopped" ? true : undefined));
    c.send({ type: "renameWorkItem", requestId: 4, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 4);
    expect(git(a.worktree, "symbolic-ref", "--short", "HEAD").trim()).toBe("owlery/second-name");
  });

  /** Runs git in a worktree where the command is expected to stop on a conflict, and gives its exit code. */
  const stopping = (worktree: string, ...args: string[]): number | null => spawnSync("git", args, { cwd: worktree, encoding: "utf8" }).status;
  /**
   * Each state of a worktree in which a person's word is refused before it is written and nothing is committed, with the commands that bring it about and the reason the refusal gives.
   * The work item's branch holds the commit "mine" and the branch `theirs` the commit "theirs", which change one line of `README.md` each, so each of the two taken onto the other stops on a conflict.
   */
  const NOT_COMMITTED: { name: string; bring: (worktree: string) => void; says: (branch: string) => string }[] = [
    { name: "on a detached HEAD", bring: (worktree) => void git(worktree, "checkout", "--quiet", "--detach"), says: (branch) => `the worktree is not on the branch ${branch}` },
    { name: "on another branch", bring: (worktree) => void git(worktree, "checkout", "--quiet", "theirs"), says: (branch) => `the worktree is not on the branch ${branch}` },
    { name: "in a rebase that stopped on a conflict", bring: (worktree) => expect(stopping(worktree, "rebase", "theirs")).toBe(1), says: () => "a rebase is under way in the worktree" },
    { name: "in a merge that stopped on a conflict", bring: (worktree) => expect(stopping(worktree, "merge", "theirs")).toBe(1), says: () => "a merge is under way in the worktree" },
    { name: "in a cherry-pick that stopped on a conflict", bring: (worktree) => expect(stopping(worktree, "cherry-pick", "theirs")).toBe(1), says: () => "a cherry-pick is under way in the worktree" },
    { name: "in a revert that has not been committed", bring: (worktree) => void git(worktree, "revert", "--no-commit", "HEAD"), says: () => "a revert is under way in the worktree" },
    {
      name: "in a `git am` that stopped on a conflict",
      bring: (worktree) => {
        writeFileSync(join(worktree, "..", "theirs.patch"), git(worktree, "format-patch", "-1", "theirs", "--stdout"));
        expect(stopping(worktree, "am", join(worktree, "..", "theirs.patch"))).not.toBe(0);
      },
      says: () => "a rebase or a `git am` is under way in the worktree",
    },
  ];

  /** The refusal of a person's word for the reason given, as the window shows it. */
  const refusal = (why: string): string => `Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`;

  it.each(NOT_COMMITTED)("refuses a reversal and an answer where the worktree is $name: each is answered with an `error` that says why, the record stands byte for byte as it stood, no inbox follows, no branch and no HEAD moves, the index stands as it stood, and the log holds nothing", async ({ bring, says }) => {
    const { d, c, workItems } = await withWorkItems(["Elsewhere"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May the session push?", grounds: "A push needs the person's approval." }] });
    git(a.worktree, "checkout", "--quiet", "-b", "theirs");
    writeFileSync(join(a.worktree, "README.md"), "theirs\n");
    git(a.worktree, "commit", "--quiet", "-am", "theirs");
    git(a.worktree, "checkout", "--quiet", branchOf(a));
    writeFileSync(join(a.worktree, "README.md"), "mine\n");
    git(a.worktree, "commit", "--quiet", "-am", "mine");
    bring(a.worktree);
    /** Where every branch and the worktree's HEAD stand, and what git says of the worktree's changes. */
    const stands = (): unknown[] => [git(a.worktree, "for-each-ref", "refs/heads"), git(a.worktree, "rev-parse", "HEAD"), status(a.worktree), readFileSync(join(directory, RECORD_FILE), "utf8")];
    const stood = stands();
    const said = logged();
    await settled(c);
    const before = c.messages.length;
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: refusal(says(branchOf(a))) });
    c.send({ type: "answerQuestions", requestId: 2, workItemId: a.id, answers: [{ questionId: 2, answer: "Yes, push." }] });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: refusal(says(branchOf(a))) });
    await settled(c);
    // The third is the refusal `settled` waits for.
    expect(c.messages.slice(before).map((m) => m.type)).toEqual(["error", "error", "error"]);
    await d.close();
    expect(said).toEqual([]);
    expect(stands()).toEqual(stood);
  });

  it("refuses a reversal and an answer for a work item with no branch yet before anything is written, says so, and moves no branch and no HEAD", async () => {
    const { c, worktree, branches } = await daemonWithoutBranch(noBranch);
    const stands = (): unknown[] => [branches(), git(worktree, "rev-parse", "HEAD"), status(worktree)];
    const stood = stands();
    c.send({ type: "reverseDecision", requestId: 1, workItemId: 1, decisionId: 1, message: "No." });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "Nothing was written: the work item has no branch yet." });
    c.send({ type: "answerQuestions", requestId: 2, workItemId: 1, answers: [{ questionId: 2, answer: "Yes, push." }] });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "Nothing was written: the work item has no branch yet." });
    expect(stands()).toEqual(stood);
  });

  it("commits nothing where the worktree leaves its branch after a word was written: a HEAD detached while an earlier commit is held leaves the later word written and answered `done`, moves the work item's branch nowhere, and the log says why", async () => {
    const { d, c, made: repository, workItems } = await withWorkItems(["Left"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    for (const says of ["One.", "Two."]) d.decided(a.id, { ...DEFAULT, says });
    // The hook holds the first commit until the case lets it go.
    const [started, go] = [join(repository.base, "hook-started"), join(repository.base, "hook-go")];
    standIn(join(repository.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    const said = logged();
    const reverse = (decisionId: number): void => c.send({ type: "reverseDecision", requestId: decisionId, workItemId: a.id, decisionId, message: `Not ${String(decisionId)}.` });
    reverse(1);
    await c.until(() => (existsSync(started) ? true : undefined));
    // The second word is written while the worktree is on its branch, and its commit waits behind the first.
    reverse(2);
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    // HEAD is detached where it stands, with no read of the index the held commit has locked.
    git(a.worktree, "update-ref", "--no-deref", "HEAD", git(a.worktree, "rev-parse", "HEAD").trim());
    const branchAt = (): string => git(a.worktree, "rev-parse", `refs/heads/${a.branch}`);
    const stood = branchAt();
    writeFileSync(go, "");
    await d.close();
    expect(said).toEqual([`the person's word was not committed: the worktree is not on the branch ${a.branch}`]);
    expect(branchAt()).toBe(stood);
    // The held commit, which passed its checks on the branch, is the one commit made, and the second word is in the file alone.
    expect(git(a.worktree, "log", "--format=%s", "HEAD").trim().split("\n")).toEqual(["chore: record the person's reversal of decision 1", "first"]);
    expect(recordIn(directory)?.decisions.map(({ state }) => state)).toEqual([1, 2].map((id) => ({ is: "reversed", message: `Not ${String(id)}.` })));
  });

  it("takes the words of one worktree in the order they came: twelve reversals sent one behind another are each answered `done` in that order, though git is asked where the worktree stands for each", async () => {
    const { d, c, workItems } = await withWorkItems(["In order"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const ids = Array.from({ length: 12 }, (_, index) => index + 1);
    for (const id of ids) d.decided(a.id, { ...DEFAULT, says: `Decision ${String(id)}.` });
    await settled(c);
    const before = c.messages.length;
    for (const id of ids) c.send({ type: "reverseDecision", requestId: id, workItemId: a.id, decisionId: id, message: `Not ${String(id)}.` });
    await c.until(() => (c.messages.filter((m) => m.type === "done").length === ids.length ? true : undefined));
    expect(c.messages.slice(before).flatMap((m) => (m.type === "done" ? [m.requestId] : []))).toEqual(ids);
    await d.close();
    expect(recordIn(directory)?.decisions.map(({ state }) => state)).toEqual(ids.map((id) => ({ is: "reversed", message: `Not ${String(id)}.` })));
  });

  it("waits at its close for a word whose worktree is still being read: a reversal sent just before the close is written and committed when the close has ended", async () => {
    const { d, c, workItems } = await withWorkItems(["Closing"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    // A socket's messages are taken in the order they came, so the answer to the second says the daemon has the first, whose read of the worktree by git takes longer than that answer.
    c.send({ type: "setWorkItem", requestId: 2, id: a.id, pinned: true });
    await c.message("done", (m) => m.requestId === 2);
    await d.close();
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "No." });
    expect(commitsIn(a.worktree)).toBe(2);
    expect(newest(a.worktree).subject).toBe("chore: record the person's reversal of decision 1");
  });

  it("leaves the record written and not committed while a headless session of the work item is working, and while a pane of it is, with `wordOwed` saying so, and commits it within a turn of the pass once the session has stopped working, with no word sent after: a commit of the record alone with the subject and the trailer of the reversal, and `wordOwed` null; the other work item's word is committed meanwhile", async () => {
    const { d, c, workItems } = await withWorkItems(["Worked in", "Quiet"], { ...QUICK, roleAdapter: fakeAdapter({ delayMs: 400 }) });
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    for (const says of ["One.", "Two."]) d.decided(a.id, { ...DEFAULT, says });
    for (const says of ["One.", "Two."]) d.decided(b.id, { ...DEFAULT, says });

    // A headless session works in the first work item, and none in the second.
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    await reversal(c, 3, b.id, 1);
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined));
    expect(newest(b.worktree).subject).toBe("chore: record the person's reversal of decision 1");
    expect(commitsIn(a.worktree)).toBe(1);
    await c.message("headless", (m) => m.headless.state === "finished");
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);

    // A pane of the first work item says it is working, and then that its turn has ended, while its process stays.
    const pane = await workingPane(d, c, 4, a.id);
    const later = c.messages.length;
    await reversal(c, 5, a.id, 2);
    await carried(c, a.id, WORKING, later);
    await reversal(c, 6, b.id, 2);
    await c.until(() => (commitsIn(b.worktree) === 3 ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(2);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 2", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    expect(git(a.worktree, "show", `HEAD:${RECORD}`)).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    await rests(c, a.id, null);
  });

  it("leaves the record written and not committed while the work item's chain is running, with `wordOwed` naming the chain, and commits it within a turn of the pass once the chain has stopped", async () => {
    // The fake proofer's answer holds no round record, so the chain stops when round 1's session ends.
    const { c, d, workItems } = await withWorkItems(["Chained"], { ...QUICK, roleAdapter: fakeAdapter({ delayMs: 400 }) });
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    // A chain starts only on a branch whose records name a broad gate command.
    writeFileSync(join(a.worktree, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: add the records and declare the routing");
    const chainOf = (): WorkItem["chain"] | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems : [])).at(-1)?.chain;
    await d.startChain(a.id, true);
    const from = c.messages.length;
    await reversal(c, 1, a.id, 1);
    await carried(c, a.id, { waits: "session", why: "the work item's chain is running" }, from);
    expect(commitsIn(a.worktree)).toBe(2);
    await c.until(() => (chainOf()?.state === "stopped" ? true : undefined));
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("makes no commit of a word left for a working pane where a commit made in the worktree meanwhile carried it: once the pane has stopped working, `wordOwed` is null, no `git add` of a path runs at the turns of the pass, and the branch holds the worktree's commit alone", async () => {
    const { d, c, made, workItems } = await withWorkItems(["Carried"], QUICK);
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const watched = watchedGit(made.base);
    const pane = await workingPane(d, c, 1, a.id);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    // The session's own commit carries the record.
    git(a.worktree, "add", RECORD);
    git(a.worktree, "commit", "--quiet", "-m", "the session's commit");
    // The word's commit adds its paths by name; the snapshot that ends the pane's turn adds the whole worktree to the daemon's own index (`worktree-snapshot.ts`), which commits nothing.
    const addsOfPaths = (): number => watched.noted().filter((line) => line.startsWith("add -- ")).length;
    const adds = addsOfPaths();
    d.agentEvent(pane, "Stop", {});
    await rests(c, a.id, null);
    // A wait that measures time on purpose: each turn of the pass within it would try a word still owed.
    await pause(20 * QUICK.wordPassMs, "twenty turns of the pass");
    expect(addsOfPaths()).toBe(adds);
    expect(git(a.worktree, "log", "--format=%s").trim().split("\n")).toEqual(["the session's commit", "first"]);
  });

  it("names the commit of a reversal and an answer owed together the person's word: a pane works while a decision is reversed and a question is answered, and once its turn has ended one commit carries both", async () => {
    const { d, c, workItems } = await withWorkItems(["Both"], QUICK);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May the session push?", grounds: "A push needs the person's approval." }] });
    const pane = await workingPane(d, c, 1, a.id);
    await reversal(c, 2, a.id, 1);
    c.send({ type: "answerQuestions", requestId: 3, workItemId: a.id, answers: [{ questionId: 2, answer: "Yes, push." }] });
    await c.message("done", (m) => m.requestId === 3);
    expect(commitsIn(a.worktree)).toBe(1);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's word", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    const committed = readDecisionRecord(git(a.worktree, "show", `HEAD:${RECORD}`));
    expect([committed.decisions[0]?.state.is, committed.questions[0]?.state.is]).toEqual(["reversed", "answered"]);
    expect(recordIn(directory)).toEqual(committed);
  });

  it("commits a word left while the work item's pane worked once the person interrupted the pane's turn, read from its session log, within a turn of the pass and with no word sent after", async () => {
    const { d, c, workItems } = await withWorkItems(["Interrupted", "Quiet"], QUICK);
    const [a, b] = workItems as [(typeof workItems)[0], (typeof workItems)[0]];
    const directory = withDirectory(a);
    withDirectory(b);
    d.decided(a.id, DEFAULT);
    d.decided(b.id, DEFAULT);

    // A Claude Code pane of the first work item works.
    const pane = await workingPane(d, c, 1, a.id);
    await reversal(c, 2, a.id, 1);
    await reversal(c, 3, b.id, 1);
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(1);

    // The person presses Esc during the pane's Bash call, and the pane's process stays.
    await interruptToolCall(d, pane, sessionLog(cleanups));
    await c.message("inbox", (m) => m.sessions.some((each) => each.id === pane && each.alive && each.state === "waiting"));
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree).subject).toBe("chore: record the person's reversal of decision 1");
    expect(recordIn(directory)).toEqual(readDecisionRecord(git(a.worktree, "show", `HEAD:${RECORD}`)));
  });

  it("makes the commits of one worktree one after another, each of the file as it stands at its turn: two reversals written while a commit is under way wait for it, the first of their turns commits both under the subject of the person's word, the second's turn commits nothing, and the log holds nothing", async () => {
    const { d, c, made: repository, workItems } = await withWorkItems(["Thrice"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    for (const says of ["One.", "Two.", "Three."]) d.decided(a.id, { ...DEFAULT, says });
    // The hook holds the first commit, which has the index locked, until the case lets it go.
    const [started, go] = [join(repository.base, "hook-started"), join(repository.base, "hook-go")];
    standIn(join(repository.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    const said = logged();
    const reverse = (decisionId: number): void => c.send({ type: "reverseDecision", requestId: decisionId, workItemId: a.id, decisionId, message: `Not ${String(decisionId)}.` });
    reverse(1);
    await c.until(() => (existsSync(started) ? true : undefined));
    reverse(2);
    reverse(3);
    await c.message("done", (m) => m.requestId === 3);
    writeFileSync(go, "");
    await d.close();
    expect(git(a.worktree, "log", "--format=%s").trim().split("\n")).toEqual(["chore: record the person's word", "chore: record the person's reversal of decision 1", "first"]);
    const committed = (commit: string): unknown[] => readDecisionRecord(git(a.worktree, "show", `${commit}:agentory/threads/1-item/decisions.md`)).decisions.map(({ state }) => state.is);
    expect([committed("HEAD~1"), committed("HEAD")]).toEqual([["reversed", "decided", "decided"], ["reversed", "reversed", "reversed"]]);
    expect(git(a.worktree, "show", "HEAD:agentory/threads/1-item/decisions.md")).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    expect(said).toEqual([]);
  });

  it("says in the log why a record that git ignores was not committed, and answers `done`", async () => {
    const { c, made: repository, workItems } = await withWorkItems(["Ignored"]);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    writeFileSync(join(repository.repo, ".git", "info", "exclude"), "agentory/\n");
    const said = logged();
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "No." });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (said.length > 0 ? true : undefined));
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's word was not committed: .*ignored/s);
    expect(commitsIn(a.worktree)).toBe(1);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "No." });
  });

  it("answers `done` and keeps the record written where the commit fails, says so in the lists and tries again: a `pre-commit` hook that prints a line and exits 1 leaves the branch with no new commit and the record not staged, `wordOwed` carries the retry with the hook's line, the log holds git's words once, the hook's among them, and once the hook is gone a later try commits the record and `wordOwed` is null", async () => {
    const { c, made: repository, workItems } = await withWorkItems(["Hooked"], QUICK);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    // A worktree runs the hooks of its repository.
    const refusing = join(repository.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const said = logged();
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    const stood = status(a.worktree);
    await reversal(c, 1, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    // A wait that measures time on purpose: it holds two waits of the retry, and each try in them fails as the first did.
    await pause(3 * QUICK.wordRetryMs, "two waits of the retry");
    // The next try is held before it stages the record, so the case reads the index between two tries: a try under way holds the record staged
    // between its `git add` and its reset, and a loaded run read it there (#586).
    const next = heldGit(cleanups, repository.base, '[ "$1" = add ]');
    await c.until(() => (next.waiting() ? true : undefined));
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's word was not committed: /);
    expect(said[0]).toContain("the hook says no");
    expect(commitsIn(a.worktree)).toBe(1);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
    expect(status(a.worktree)).toEqual(stood);

    rmSync(refusing);
    next.release();
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
    expect(said).toHaveLength(1);
  });

  it("commits the routing a batch's answer rewrote with the record, as one commit of the two files under the subject that says so, and tries both again after a failed commit; a routing no commit holds stays out of the commit of a word", async () => {
    const given = await withWorkItems(["Routed", "Unrouted"], QUICK);
    const [a, b] = given.workItems as [WorkItem, WorkItem];
    const directory = withDirectory(a, "1-routed");
    const routing = "agentory/threads/1-routed/routing.md";
    const record = "agentory/threads/1-routed/decisions.md";
    const route = { asks: "Which route does this work item take?", grounds: "The person left the route to the orchestrator.", by: "orchestrator", sets: "route" as const, options: [{ label: "Whole Owl Chain", implies: "" }, { label: "Inspection only", implies: "" }], default: "Whole Owl Chain" };
    writeFileSync(join(directory, RECORD_FILE), withBatchQuestion("", route));
    // The routing and the record stand committed, as a creation from an issue leaves them.
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    // The second work item's directory stands written and never committed.
    const unrouted = withDirectory(b, "2-unrouted");
    writeFileSync(join(unrouted, RECORD_FILE), withBatchQuestion("", route));
    const refusing = join(given.made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    const said = logged();
    const { c } = await handedOver(given, [[a.id, b.id]], QUICK);
    const before = commitsIn(a.worktree);
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Inspection only" }, { workItemId: b.id, questionId: 1, answer: "Inspection only" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    expect(commitsIn(a.worktree)).toBe(before);
    expect(status(a.worktree)).toEqual([` M ${record}`, ` M ${routing}`]);
    expect(said.some((line) => line.includes("the hook says no"))).toBe(true);

    rmSync(refusing);
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's answers and the work item's routing", body: "IADD-Routing: 1-routed", by: WHO, paths: [record, routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toContain("| Review | straight to the PR |");
    expect(status(a.worktree)).toEqual([]);
    // The second work item's answer rewrote a routing no commit holds, so its commit holds the record alone and leaves the routing as it stood, not committed.
    await c.until(() => (git(b.worktree, "log", "-1", "--format=%s").trim() === "chore: record the person's answers" ? true : undefined));
    expect(newest(b.worktree).paths).toEqual(["agentory/threads/2-unrouted/decisions.md"]);
    expect(status(b.worktree)).toEqual(["?? agentory/README.md", "?? agentory/threads/2-unrouted/routing.md"]);
  });

  it("tries a failed word again at the next turn of the pass once the record's text changes, before the wait after the failure is over: an edit of a decision's grounds, which is no word of the person's, after the refusing hook is gone, gives the commit within a few turns, where the wait is a minute", async () => {
    // A wait far longer than the case, so only the change of the record can make the try due.
    const { c, made, workItems } = await withWorkItems(["Edited"], { wordPassMs: 50, wordRetryMs: 60_000 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    await reversal(c, 1, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    rmSync(refusing);
    // A wait that measures time on purpose: the pass's turns within it, while the record stands as it failed, try nothing.
    await pause(300, "turns of the pass with the record unchanged");
    expect(commitsIn(a.worktree)).toBe(1);
    const file = join(directory, RECORD_FILE);
    const text = readFileSync(file, "utf8");
    expect(text.split(DEFAULT.grounds)).toHaveLength(2);
    writeFileSync(file, text.replace(DEFAULT.grounds, `${DEFAULT.grounds} Edited.`));
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("tries a failed word again at the next turn of the pass once the branch's head moves while a client is connected, before the wait after the failure is over: a commit made by hand after the refusing hook is gone gives the daemon's commit of the record, where the wait is a minute", async () => {
    const { c, made, workItems } = await withWorkItems(["Moved"], { wordPassMs: 50, wordRetryMs: 60_000, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    await reversal(c, 1, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    rmSync(refusing);
    // A wait that measures time on purpose: the pass's turns within it, while the head stands as it failed, try nothing.
    await pause(300, "turns of the pass with the head unchanged");
    expect(commitsIn(a.worktree)).toBe(1);
    commitFile(a.worktree, "moved.ts");
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("holds a failed word while a pane of the work item works, and tries it at the first turn of the pass after the pane stops working, before the wait after the failure is over, where the wait is a minute", async () => {
    // A wait far longer than the case, so only the end of the hold can make the try due.
    const { d, c, made, workItems } = await withWorkItems(["Held after a failure"], { wordPassMs: 50, wordRetryMs: 60_000 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "echo 'the hook says no.' >&2\nexit 1");
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    await reversal(c, 1, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: "the hook says no" });
    rmSync(refusing);
    const pane = await workingPane(d, c, 2, a.id);
    await rests(c, a.id, WORKING);
    // A wait that measures time on purpose: each turn of the pass within it finds the word held, and tries nothing.
    await pause(10 * QUICK.wordPassMs, "ten turns of the pass with the word held");
    expect(commitsIn(a.worktree)).toBe(1);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("says a word waits for nothing while its first try is under way: an inbox sent while the try's `git commit` is held carries `wordOwed` null, and the commit is made once it is let go", async () => {
    const { c, made, workItems } = await withWorkItems(["Under way"], QUICK);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    const held = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    await reversal(c, 1, a.id, 1);
    await c.until(() => (held.waiting() ? true : undefined));
    const from = c.messages.length;
    c.send({ type: "setWorkItem", requestId: 2, id: a.id, pinned: true });
    await c.message("done", (m) => m.requestId === 2);
    const sent = await c.until(() => c.messages.slice(from).find((m) => inboxItem(m, a.id) !== undefined));
    expect(inboxItem(sent, a.id)?.wordOwed).toBeNull();
    held.release();
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    await rests(c, a.id, null);
  });

  it("commits a word left for a working pane once the pane's process exits while the pane still says it is working, within a turn of the pass: a pane that is not alive holds no word", async () => {
    // A pane of the kind that reports its state ends by itself after a second and a half, and every other pane stays.
    const commandFor = (kind: string) => (kind === "claude" ? { command: "/bin/sh", args: ["-c", "sleep 1.5"], env: {} } : silent());
    const { d, c, workItems } = await withWorkItems(["Exited"], { ...QUICK, commandFor });
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const pane = await workingPane(d, c, 1, a.id);
    const from = c.messages.length;
    await reversal(c, 2, a.id, 1);
    await carried(c, a.id, WORKING, from);
    expect(commitsIn(a.worktree)).toBe(1);
    // The exit leaves the pane's state as its agent last said it, working.
    await c.message("exit", (m) => m.id === pane);
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("tries a commit that keeps failing again at waits that double: a `pre-commit` hook that notes the time of each run and exits 1 runs again no sooner than the retry's wait after the first try, twice it after the second and four times it after the third", async () => {
    const RETRY_MS = 300;
    const { c, made, workItems } = await withWorkItems(["Retried"], { wordPassMs: 50, wordRetryMs: RETRY_MS });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const times = join(made.base, "hook-times");
    standIn(join(made.repo, ".git", "hooks", "pre-commit"), `perl -MTime::HiRes=time -e 'printf "%d\\n", time * 1000' >> '${times}'\nexit 1`);
    const said = logged();
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    await reversal(c, 1, a.id, 1);
    const ran = (): number[] => (existsSync(times) ? readFileSync(times, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    await c.until(() => (ran().length >= 4 ? true : undefined));
    const [first, second, third, fourth] = ran() as [number, number, number, number];
    expect([second - first >= RETRY_MS, third - second >= 2 * RETRY_MS, fourth - third >= 4 * RETRY_MS]).toEqual([true, true, true]);
    expect(said).toHaveLength(1);
  });

  it("ends a commit whose `pre-commit` hook never ends at the daemon's limit, so the worktree's later commits and the close are not held: two reversals are each answered `done`, the log holds the sentence of the limit once, the second word's try runs the hook again once the first was ended, and the close resolves with no commit made and no `index.lock` left", async () => {
    const { d, c, made, workItems } = await withWorkItems(["Hung"], { commitLimitMs: LIMIT_MS, commitCloseWaitMs: 200 });
    const a = workItems[0]!;
    withDirectory(a);
    for (const says of ["One.", "Two."]) d.decided(a.id, { ...DEFAULT, says });
    const started = hook(made, "pre-commit", never(made));
    const said = logged();
    await reversal(c, 1, a.id, 1);
    await reversal(c, 2, a.id, 2);
    // A bound that measures time on purpose: the first try is ended at the daemon's limit, so the second starts within the limit of each try and the grace of an end.
    await c.until(() => (started().length === 2 ? true : undefined), 3 * LIMIT_MS + COMMIT_END_GRACE_MS);
    expect(said).toEqual(["the person's word was not committed: git commit did not end in 2 seconds and was ended"]);
    await d.close();
    await gone(started);
    expect(commitsIn(a.worktree)).toBe(1);
    expect(locked(a.worktree)).toBe(false);
  });

  it("ends at its close a commit under way whose `pre-commit` hook never ends, after the close's wait and under the default limit: the close resolves within the wait and the grace, the record holds the reversal and is not staged, no `index.lock` stands, the hook's process is gone, and the log holds nothing", async () => {
    const WAIT_MS = 500;
    const { d, c, made, workItems } = await withWorkItems(["Closing on a hook"], { commitCloseWaitMs: WAIT_MS });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    const started = hook(made, "pre-commit", never(made));
    const stood = status(a.worktree);
    const said = logged();
    await reversal(c, 1, a.id, 1);
    await c.until(() => (started().length === 1 ? true : undefined));
    const from = Date.now();
    await d.close();
    const took = Date.now() - from;
    // The close's one timer of the wait.
    expect(took).toBeGreaterThanOrEqual(leastSpan(WAIT_MS));
    expect(took).toBeLessThan(WAIT_MS + COMMIT_END_GRACE_MS);
    await gone(started);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
    expect(status(a.worktree)).toEqual(stood);
    expect(locked(a.worktree)).toBe(false);
    expect(commitsIn(a.worktree)).toBe(1);
    expect(said).toEqual([]);
  });

  it("commits at a daemon's start a word whose commit failed before the last daemon closed: once the hook is gone, a new daemon on the same run folder commits it when a client connects, with the subject of what is owed", async () => {
    const { d, c, made, runDir, workItems } = await withWorkItems(["Restarted"]);
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const refusing = join(made.repo, ".git", "hooks", "pre-commit");
    standIn(refusing, "exit 1");
    const said = logged();
    await reversal(c, 1, a.id, 1);
    await c.until(() => (said.length === 1 ? true : undefined));
    await d.close();
    rmSync(refusing);
    expect(commitsIn(a.worktree)).toBe(1);
    // The new daemon's pass over the owed words comes as often as the other cases' (`QUICK`), so the case waits on the commit and not on the pass's interval.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, wordPassMs: QUICK.wordPassMs });
    await (await client(url)).message("ready");
    await until(() => (commitsIn(a.worktree) === 2 ? true : undefined), "the commit of the word that failed before", { read: () => commitsIn(a.worktree) });
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
  });

  it("commits nothing for the blocks a stage wrote: a record no commit holds, with a decision that stands `decided` and a question that stands `open`, is read at each interval, git is never asked for its committed text, no `git add` runs, no commit is made and `wordOwed` is null", async () => {
    const { d, c, made, workItems } = await withWorkItems(["A stage's blocks"], { ...QUICK, commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const watched = watchedGit(made.base);
    d.decided(a.id, DEFAULT);
    await parkedByHand(c, a.id, directory, { by: "inspector", questions: [{ asks: "May the session push?", grounds: "A push needs the person's approval." }] });
    // A wait that measures time on purpose: each interval within it reads the records, and each turn of the pass would try a word owed.
    await pause(20 * QUICK.wordPassMs, "twenty turns of the pass over the stage's blocks");
    expect(watched.noted().filter((line) => line.includes(RECORD))).toEqual([]);
    expect(watched.calls("add")).toBe(0);
    expect(commitsIn(a.worktree)).toBe(1);
    await rests(c, a.id, null);
  });
});
