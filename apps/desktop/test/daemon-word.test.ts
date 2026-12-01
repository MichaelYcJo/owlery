// layer: pty
// What the daemon writes for a person and watches for a work item: the commit
// of a person's word, the watch of an open pull request, and a Claude Code
// pane on the owl chain. Every daemon runs on the fake adapter, on a temporary
// repository, with a stand-in for gh, and no case starts an agent.
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { AccountLogins } from "../src/daemon/adapters/adapter";
import { claudeLogins } from "../src/daemon/adapters/claude-accounts";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { paneCommands, shellQuote, writeHookSettings } from "../src/daemon/hooks";
import { ISSUE_FILE, issueRecordSays, issueRecordText } from "../src/daemon/issue-record";
import { carriedIn, paneHead, writePaneChain } from "../src/daemon/pane-chain";
import { RECORD_FILE, readDecisionRecord, withBatchQuestion, withDecision, withStep } from "../src/daemon/decision-record";
import { COMMIT_END_GRACE_MS } from "../src/daemon/worktrees";
import { dayOf, routingText } from "../src/daemon/chain";
import { MARKER } from "../src/daemon/records-place";
import { interruptToolCall, lines, SECOND_PROMPT, sessionLog } from "./interrupted-turn";
import { type PullRequest, type ServerMessage, type WorkItem } from "../src/shared/protocol";
import { branchedWorktree, branchOf, commitFile, git, runs, temporaryRepository } from "./repositories";
import { ghStandIn, heldGit, PULL_REQUEST_URL } from "./chain-run";
import { BUNDLE } from "./chain-command-run";
import { chainCommand } from "../src/daemon/chain-command";
import { VIEW_FIELDS } from "../src/daemon/github";
import { NO_MARKS, cleanups, daemon, client, watchedGit, daemonWithoutBranch, PROOFER, silent, withWorkItems, settled, withDirectory, recordIn, logged, noBranchWorld, handedOver, parkedByHand } from "./daemon-run";
import { world } from "./worlds";
import { standIn } from "./stand-ins";
import { untilGone } from "./built-app";
import { removeFolder } from "./remove-folder";
import { leastSpan } from "./timer-bounds";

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
  const never = (made: { base: string }): string => `while [ ! -e '${join(made.base, "never")}' ]; do sleep 0.2; done`;
  /** Waits until no process of the ids runs. */
  const gone = (started: () => number[]) => vi.waitFor(() => expect(started().filter(runs)).toEqual([]), { timeout: 5000, interval: 50 });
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
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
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
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined), 3000);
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
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
    expect(stood).toContain(`| Branch | ${a.branch} |\n`);
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toBe(stood.replace(`| Branch | ${a.branch} |`, "| Branch | owlery/second-name |"));
    expect(newest(a.worktree)).toEqual({ subject: "chore: name the renamed branch in the work item's routing", body: "IADD-Routing: 1795388700-renamed", by: WHO, paths: [routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(status(a.worktree)).toEqual(["?? agentory/README.md", "?? agentory/threads/1795388700-renamed/decisions.md"]);
    // A wait that measures time on purpose: the record is read again at each interval within it, by the branch's new name.
    await new Promise((resolve) => setTimeout(resolve, 200));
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
    await new Promise((resolve) => setTimeout(resolve, 300));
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

    await c.until(() => (chainOf()?.state === "stopped" ? true : undefined), 10_000);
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
    standIn(join(repository.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ]; do sleep 0.05; done`);
    const said = logged();
    const reverse = (decisionId: number): void => c.send({ type: "reverseDecision", requestId: decisionId, workItemId: a.id, decisionId, message: `Not ${String(decisionId)}.` });
    reverse(1);
    await c.until(() => (existsSync(started) ? true : undefined), 3000);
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
    await c.until(() => (c.messages.filter((m) => m.type === "done").length === ids.length ? true : undefined), 10000);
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
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined), 3000);
    expect(newest(b.worktree).subject).toBe("chore: record the person's reversal of decision 1");
    expect(commitsIn(a.worktree)).toBe(1);
    await c.message("headless", (m) => m.headless.state === "finished");
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);

    // A pane of the first work item says it is working, and then that its turn has ended, while its process stays.
    const pane = await workingPane(d, c, 4, a.id);
    const later = c.messages.length;
    await reversal(c, 5, a.id, 2);
    await carried(c, a.id, WORKING, later);
    await reversal(c, 6, b.id, 2);
    await c.until(() => (commitsIn(b.worktree) === 3 ? true : undefined), 3000);
    expect(commitsIn(a.worktree)).toBe(2);
    d.agentEvent(pane, "Stop", {});
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined), 3000);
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
    await c.until(() => (chainOf()?.state === "stopped" ? true : undefined), 10_000);
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined), 3000);
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("makes no commit of a word left for a working pane where a commit made in the worktree meanwhile carried it: once the pane has stopped working, `wordOwed` is null, no `git add` runs at the turns of the pass, and the branch holds the worktree's commit alone", async () => {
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
    const adds = watched.calls("add");
    d.agentEvent(pane, "Stop", {});
    await rests(c, a.id, null);
    // A wait that measures time on purpose: each turn of the pass within it would try a word still owed.
    await new Promise((resolve) => setTimeout(resolve, 20 * QUICK.wordPassMs));
    expect(watched.calls("add")).toBe(adds);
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
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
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
    await c.until(() => (commitsIn(b.worktree) === 2 ? true : undefined), 3000);
    expect(commitsIn(a.worktree)).toBe(1);

    // The person presses Esc during the pane's Bash call, and the pane's process stays.
    await interruptToolCall(d, pane, sessionLog(cleanups));
    await c.message("inbox", (m) => m.sessions.some((each) => each.id === pane && each.alive && each.state === "waiting"));
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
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
    standIn(join(repository.repo, ".git", "hooks", "pre-commit"), `touch '${started}'\nwhile [ ! -f '${go}' ]; do sleep 0.05; done`);
    const said = logged();
    const reverse = (decisionId: number): void => c.send({ type: "reverseDecision", requestId: decisionId, workItemId: a.id, decisionId, message: `Not ${String(decisionId)}.` });
    reverse(1);
    await c.until(() => (existsSync(started) ? true : undefined), 3000);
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
    await c.until(() => (said.length > 0 ? true : undefined), 3000);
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
    await new Promise((resolve) => setTimeout(resolve, 3 * QUICK.wordRetryMs));
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's word was not committed: /);
    expect(said[0]).toContain("the hook says no");
    expect(commitsIn(a.worktree)).toBe(1);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
    expect(status(a.worktree)).toEqual(stood);

    rmSync(refusing);
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 5000);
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
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined), 5000);
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's answers and the work item's routing", body: "IADD-Routing: 1-routed", by: WHO, paths: [record, routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toContain("| Review | straight to the PR |");
    expect(status(a.worktree)).toEqual([]);
    // The second work item's answer rewrote a routing no commit holds, so its commit holds the record alone and leaves the routing as it stood, not committed.
    await c.until(() => (git(b.worktree, "log", "-1", "--format=%s").trim() === "chore: record the person's answers" ? true : undefined), 5000);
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
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(commitsIn(a.worktree)).toBe(1);
    const file = join(directory, RECORD_FILE);
    const text = readFileSync(file, "utf8");
    expect(text.split(DEFAULT.grounds)).toHaveLength(2);
    writeFileSync(file, text.replace(DEFAULT.grounds, `${DEFAULT.grounds} Edited.`));
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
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
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(commitsIn(a.worktree)).toBe(1);
    commitFile(a.worktree, "moved.ts");
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined), 3000);
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "IADD-Routing: 1-item", by: WHO, paths: [RECORD] });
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
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined), 3000);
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
    await c.until(() => (ran().length >= 4 ? true : undefined), 15_000);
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
    await c.until(() => (started().length === 1 ? true : undefined), 5000);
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
    await c.until(() => (said.length === 1 ? true : undefined), 3000);
    await d.close();
    rmSync(refusing);
    expect(commitsIn(a.worktree)).toBe(1);
    // The new daemon's pass over the owed words comes as often as the other cases' (`QUICK`), so the case waits on the commit and not on the pass's interval.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, wordPassMs: QUICK.wordPassMs });
    await (await client(url)).message("ready");
    await vi.waitFor(() => expect(commitsIn(a.worktree)).toBe(2), { timeout: 5000, interval: 50 });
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
    await new Promise((resolve) => setTimeout(resolve, 20 * QUICK.wordPassMs));
    expect(watched.noted().filter((line) => line.includes(RECORD))).toEqual([]);
    expect(watched.calls("add")).toBe(0);
    expect(commitsIn(a.worktree)).toBe(1);
    await rests(c, a.id, null);
  });
});

// Each case's daemon reads a stored pull request through a stand-in for gh, so no case reaches GitHub.
describe("the watch of an open pull request", () => {
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const VIEW = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
  const SECOND_URL = "https://github.com/owner/project/pull/2";
  const run = (name: string, status: string, conclusion: string | null = null) => ({ __typename: "CheckRun", name, status, conclusion, detailsUrl: `https://github.com/owner/project/runs/${name}`, workflowName: "inspection" });

  /**
   * A daemon whose store holds one work item with an open pull request
   * the stage pushed at the branch's head, a stand-in for gh, a counting
   * holder of the Mac, a read every 100 milliseconds while the checks run
   * and every minute otherwise, and no client.
   */
  async function watched(options: Partial<DaemonOptions> = {}, item: Record<string, unknown> = {}, other: Record<string, unknown> | null = null) {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const place = await branchedWorktree({ folder: made.repo, title: "Watched", root: made.root });
    const at = git(place.worktree, "rev-parse", "HEAD").trim();
    const stored: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    const plain = { id: 1, title: "Watched", branch: place.branch, worktree: place.worktree, createdAt: 1, baseCommit: place.baseCommit, baseBranch: place.baseBranch ?? null, pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: stored };
    const workItems: Record<string, unknown>[] = [{ ...plain, ...item }];
    if (other !== null) {
      // A second work item, whose pull request is number 2.
      const second = await branchedWorktree({ folder: made.repo, title: "Watched too", root: made.root });
      workItems.push({ ...plain, id: 2, title: "Watched too", branch: second.branch, worktree: second.worktree, baseCommit: second.baseCommit, baseBranch: second.baseBranch ?? null, pullRequest: { ...stored, number: 2, url: SECOND_URL }, ...other });
    }
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify([{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems }]));
    const gh = ghStandIn(cleanups, made.base);
    const seen = { held: 0 };
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, prPollMs: 100, prRestPollMs: 60_000, now: () => 7, holdAwake: () => (seen.held++, { release: () => undefined }), ...options });
    /** What gh pr view answers for this pull request, with its checks and anything else given, after `seconds` where given. */
    const answer = (rollup: unknown[], more: Record<string, unknown> = {}, seconds?: number) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup, ...more }), seconds });
    return { d, url, gh, seen, at, stored, answer };
  }

  /** The work item's pull request as the newest `ready` or `inbox` a client got lists it. */
  const pullRequestIn = (c: Awaited<ReturnType<typeof client>>): PullRequest | null | undefined => {
    const newest = c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
    return newest?.workItems[0]?.pullRequest;
  };

  it("reads the pull request at a client's hello and again while its checks run, with one call of gh and no agent, and holds neither the Mac nor a session for it", async () => {
    const w = await watched();
    w.answer([run("inspection", "IN_PROGRESS")]);
    const c = await client(w.url);
    const pending = await c.until(() => (pullRequestIn(c)?.checks === "pending" ? pullRequestIn(c) : undefined));
    expect(pending).toEqual({ ...w.stored, checks: "pending", list: [{ name: "inspection", state: "pending", link: "https://github.com/owner/project/runs/inspection" }], listCount: 1, readAt: 7 });
    expect(w.gh.calls()[0]).toEqual(VIEW);
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    expect(passed?.list).toEqual([{ name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" }]);
    // Each read is the one call, and none started a session or held the Mac.
    for (const call of w.gh.calls()) expect(call).toEqual(VIEW);
    expect(c.messages.some((m) => m.type === "headless")).toBe(false);
    expect((await c.message("ready")).headless).toEqual([]);
    expect(w.seen.held).toBe(0);
    // The checks passed at the pushed commit, so the next read waits a minute.
    const calls = w.gh.calls().length;
    // A wait that measures time on purpose: a read that did not wait a minute would have called gh within it.
    await pause(500);
    expect(w.gh.calls()).toHaveLength(calls);
    // A second client's hello reads it again at once.
    const second = await client(w.url);
    await second.message("ready");
    await c.until(() => (w.gh.calls().length === calls + 1 ? true : undefined));
  });

  it("reads again soon while GitHub's head is not the commit the stage pushed, though the checks passed", async () => {
    const w = await watched();
    w.answer([run("inspection", "COMPLETED", "SUCCESS")], { headRefOid: "e".repeat(40) });
    const c = await client(w.url);
    await c.until(() => (w.gh.calls().length >= 3 ? true : undefined));
    expect(pullRequestIn(c)).toMatchObject({ head: "e".repeat(40), pushed: w.at, checks: "passed" });
  });

  it("lists a failed check with its address, and gives the pull request the failed result", async () => {
    const w = await watched();
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")]);
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.checks === "failed" ? pullRequestIn(c) : undefined));
    expect(failed?.list).toEqual([
      { name: "build", state: "failed", link: "https://github.com/owner/project/runs/build" },
      { name: "inspection", state: "passed", link: "https://github.com/owner/project/runs/inspection" },
    ]);
  });

  it("reads a merged and a closed pull request no more", async () => {
    for (const [state, as] of [["MERGED", "merged"], ["CLOSED", "closed"]] as const) {
      const w = await watched();
      w.answer([run("inspection", "IN_PROGRESS")], { state, mergedAt: state === "MERGED" ? "2026-11-23T10:00:00Z" : null });
      const c = await client(w.url);
      await c.until(() => (pullRequestIn(c)?.state === as ? true : undefined));
      // A wait that measures time on purpose: a second read of a pull request in that state would have called gh within it.
      await pause(500);
      expect(w.gh.calls(), state).toHaveLength(1);
    }
  });

  it("keeps what the last read gave where gh fails, with one sentence that holds gh's first line, reads again after the longer wait, and clears the sentence at a read that succeeds", async () => {
    const w = await watched({ prRestPollMs: 700 });
    w.gh.answer("view", { err: "\nHTTP 502: Bad Gateway (https://api.github.com/graphql)\nmore\n", exit: 1 });
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.failure ? pullRequestIn(c) : undefined));
    expect(failed).toEqual({ ...w.stored, failure: "gh pr view exited with code 1: HTTP 502: Bad Gateway (https://api.github.com/graphql)" });
    // A wait that measures time on purpose: gh is not called again within it, not after 100 milliseconds as while checks run.
    await pause(300);
    expect(w.gh.calls()).toHaveLength(1);
    w.answer([run("inspection", "IN_PROGRESS")]);
    const read = await c.until(() => (pullRequestIn(c)?.failure === null ? pullRequestIn(c) : undefined));
    expect(read).toMatchObject({ checks: "pending", failure: null, readAt: 7 });
    expect(w.gh.calls()).toHaveLength(2);
    // An answer that does not read is a failed read too.
    w.gh.answer("view", { out: "not json\n" });
    expect(await c.until(() => pullRequestIn(c)?.failure ?? undefined)).toBe("gh pr view printed no pull request Owlery reads");
    // So is an answer whose checks are no list.
    w.answer([run("inspection", "IN_PROGRESS")]);
    await c.until(() => (pullRequestIn(c)?.failure === null ? true : undefined));
    w.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: w.at, baseRefName: "main", mergedAt: null, statusCheckRollup: null }) });
    expect(await c.until(() => pullRequestIn(c)?.failure ?? undefined)).toBe("gh pr view printed no pull request Owlery reads");
  });

  it("says where no gh stands on the PATH of the login shell, and keeps the pull request as the last read gave it", async () => {
    const w = await watched({ gh: undefined, gateEnv: { PATH: "/usr/bin:/bin" } });
    const c = await client(w.url);
    const failed = await c.until(() => (pullRequestIn(c)?.failure ? pullRequestIn(c) : undefined));
    expect(failed).toEqual({ ...w.stored, failure: "no gh stands on the PATH of the login shell, so Owlery cannot read the pull request; GitHub's CLI is at https://cli.github.com" });
  });

  it("calls gh for no work item while no client is connected, nor once its client left, nor for an archived work item", async () => {
    const w = await watched();
    w.answer([run("inspection", "IN_PROGRESS")]);
    // A wait that measures time on purpose: a read with no client connected would have called gh within it.
    await pause(400);
    expect(w.gh.calls()).toHaveLength(0);
    const c = await client(w.url);
    await c.until(() => (w.gh.calls().length >= 2 ? true : undefined));
    c.socket.close();
    // A wait that measures time on purpose: a read under way when the client left ends within it.
    await pause(300);
    const calls = w.gh.calls().length;
    // A wait that measures time on purpose: a read once the client left would have called gh within it.
    await pause(400);
    expect(w.gh.calls()).toHaveLength(calls);
    // Of two work items, the archived one's pull request is not read, and the other's is, in the same turn.
    const archived = await watched({}, { archivedAt: 5 }, {});
    archived.answer([run("inspection", "IN_PROGRESS")], { number: 2, url: SECOND_URL });
    const other = await client(archived.url);
    await other.until(() => (archived.gh.calls().length >= 2 ? true : undefined));
    expect(new Set(archived.gh.calls().map((call) => call[2]))).toEqual(new Set([SECOND_URL]));
  });

  /** The work item's pull request as the inbox just before a client's last message lists it, and that message. */
  const answered = (c: Awaited<ReturnType<typeof client>>) => {
    const [inbox, last] = c.messages.slice(-2);
    return { before: inbox?.type === "inbox" ? inbox.workItems[0]?.pullRequest : inbox?.type, last };
  };

  it("reads the pull request again at a `readLists` with one call of gh, though its next read is a minute off, and answers with what that call gave once it ended", async () => {
    // An answer that waited for the bound and not for the call's end would come after the case's wait for `done`.
    const w = await watched({ listsWaitMs: 60_000 });
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    await c.until(() => (pullRequestIn(c)?.checks === "passed" ? true : undefined));
    expect(w.gh.calls()).toHaveLength(1);
    // The call ends after git has been read, so the answer holds what it gave only where it waited for it.
    w.answer([run("inspection", "COMPLETED", "SUCCESS"), run("build", "COMPLETED", "FAILURE")], {}, 1);
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toEqual([VIEW, VIEW]);
    expect(answered(c)).toMatchObject({ before: { checks: "failed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("answers a `readLists` once `listsWaitMs` has passed where gh has not answered, with the pull request as the last read gave it", async () => {
    const w = await watched({ listsWaitMs: 300, githubLimitMs: 10_000 });
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    const c = await client(w.url);
    const passed = await c.until(() => (pullRequestIn(c)?.checks === "passed" ? pullRequestIn(c) : undefined));
    w.gh.answer("view", { hangs: true });
    const sent = Date.now();
    c.send({ type: "readLists", requestId: 1 });
    await c.message("done", (m) => m.requestId === 1);
    // The one timer of `listsWaitMs`.
    expect(Date.now() - sent).toBeGreaterThanOrEqual(leastSpan(300));
    expect(w.gh.calls()).toHaveLength(2);
    expect(answered(c)).toEqual({ before: passed, last: { type: "done", requestId: 1 } });
  });

  it("reads the pull request again after the read under way where a `readLists` arrives while gh is asked, since that read began before it", async () => {
    const w = await watched({ listsWaitMs: 3000 });
    // Each call is held until the case lets it go, so no limit of the daemon counts the time its stand-in takes to start. The first answers as the stand-in does where no answer is set, the pull request open with no check, and the second with the check passed.
    w.gh.answer("view", { held: true });
    const c = await client(w.url);
    await c.message("ready");
    await c.until(() => (w.gh.calls().length === 1 ? true : undefined));
    c.send({ type: "readLists", requestId: 1 });
    // A wait that measures time on purpose: the `readLists` arrives within it, while gh is still asked.
    await pause(50);
    w.gh.answer("view", { held: true });
    w.gh.release("view");
    await c.until(() => (w.gh.calls().length === 2 ? true : undefined));
    w.answer([run("inspection", "COMPLETED", "SUCCESS")]);
    w.gh.release("view");
    await c.message("done", (m) => m.requestId === 1);
    expect(w.gh.calls()).toHaveLength(2);
    expect(answered(c)).toMatchObject({ before: { checks: "passed", failure: null }, last: { type: "done", requestId: 1 } });
  });

  it("ends at its close the watch's call of gh under way and waits for it: the close resolves once the call's process is gone, and nothing comes into the stand-in's folder after it", async () => {
    const w = await watched();
    // The call is held until the case lets it go, which it never does, so only the close can end it.
    w.gh.answer("view", { held: true });
    const c = await client(w.url);
    await c.message("ready");
    await c.until(() => (w.gh.calls().length === 1 ? true : undefined));
    const pid = w.gh.heldBy(1);
    expect(pid === null ? null : runs(pid)).toBe(true);
    await w.d.close();
    expect(runs(pid!)).toBe(false);
    // A call that outlived the close would take its release, removing the file the release writes, and answer.
    w.gh.release("view");
    // A wait that measures time on purpose: such a call polls for its release every 20 ms, and would take it within it.
    await pause(300);
    expect(existsSync(join(dirname(w.gh.gh[0]), "released-view"))).toBe(true);
    expect(w.gh.calls()).toHaveLength(1);
  });
});

describe("a Claude Code pane and the owl chain", () => {
  /** A stand-in for the person's shell: it writes the arguments it was given, one a line, and then its environment, into a file named for the pane, and ends. No `claude` runs. */
  function standInShell(base: string): { shell: string; given: (pane: number) => Promise<{ args: string[]; env: Record<string, string> }> } {
    const shell = join(base, "shell-stand-in");
    standIn(shell, `{ printf '%s\\n' "$@"; printf -- '--env--\\n'; env; } > '${base}'/pane-$OWLERY_PANE_ID.partial\nmv '${base}'/pane-$OWLERY_PANE_ID.partial '${base}'/pane-$OWLERY_PANE_ID.txt`);
    const given = async (pane: number) => {
      const file = join(base, `pane-${String(pane)}.txt`);
      const end = Date.now() + 5000;
      while (!existsSync(file)) {
        if (Date.now() > end) throw new Error(`pane ${String(pane)} wrote nothing`);
        await new Promise((r) => setTimeout(r, 20));
      }
      const [args = "", env = ""] = readFileSync(file, "utf8").split("--env--\n");
      return { args: args.split("\n").slice(0, -1), env: Object.fromEntries(env.split("\n").filter((line) => line.includes("=")).map((line) => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)])) };
    };
    return { shell, given };
  }

  /** The Claude Code config folder a case's daemon reads: `.claude` of a home of the case's own, which holds nothing unless the case writes it. */
  const configOf = (made: { base: string }): string => join(made.base, "home", ".claude");
  const KEY = "agentic@agenticseal";

  /** A daemon whose panes are launched as the app's daemon launches them (`main.ts`), with the stand-in for the shell, a run folder of the case's own, a stand-in for the chain command's script, and an adapter that answers the config folder of the case's own as the default login's, and a client of it. */
  async function launching(made: { base: string; root: string }, options: Partial<DaemonOptions> = {}) {
    const runDir = join(made.base, "run");
    const script = join(made.base, "chain-stand-in.js");
    writeFileSync(script, "process.stdout.write(JSON.stringify(process.argv.slice(2)));\n");
    const bundleDir = join(made.base, "bundle");
    const stand = standInShell(made.base);
    const settings = writeHookSettings(runDir);
    const chain = writePaneChain(runDir, { node: process.execPath, script, bundleDir });
    const { url } = await daemon({
      runDir,
      worktreesRoot: made.root,
      roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made) }),
      commandFor: paneCommands({ SHELL: stand.shell }, settings, join(runDir, "hooks.sock"), carriedIn(chain)),
      ...options,
    });
    const c = await client(url);
    await c.message("ready");
    return { c, runDir, settings, chain, bundleDir, given: stand.given };
  }

  /** Writes a config folder a person hands over at `config`, whose user settings enable the AgenticSeal plugin and one other, with the plugin installed under the folder, as an earlier build read it to keep the plugin out of a pane. */
  function handedWithPlugin(config: string): string {
    const installed = join(config, "plugins", "cache", "agenticseal", "agentic", "1.0.0");
    mkdirSync(join(installed, "skills", "code-review", "scripts"), { recursive: true });
    writeFileSync(join(installed, "skills", "code-review", "scripts", "chain_check.py"), "# the check\n");
    writeFileSync(join(config, "settings.json"), `${JSON.stringify({ enabledPlugins: { [KEY]: true, "notes@handed": true } })}\n`);
    writeFileSync(join(config, "plugins", "installed_plugins.json"), `${JSON.stringify({ version: 2, plugins: { [KEY]: [{ scope: "user", installPath: installed, version: "1.0.0" }] } })}\n`);
    return config;
  }

  /** Each file under the folders with its bytes, and each link with where it points, so a case reads that nothing was added, removed or written. */
  function heldIn(...folders: string[]): unknown[] {
    return folders.flatMap((folder) =>
      (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean; isSymbolicLink(): boolean }[])
        .map((entry) => {
          const path = join(entry.parentPath, entry.name);
          return [path, entry.isSymbolicLink() ? `-> ${readlinkSync(path)}` : entry.isFile() ? readFileSync(path, "base64") : null];
        })
        .sort(),
    );
  }

  it("launches a Claude Code pane of a work item on the owl chain with the bundle and the settings file every pane shares under every account, the person's own and a handed folder that enables the AgenticSeal plugin, asks nothing first, sends a repository's chain as whether it is on the owl chain alone, and changes no file of either folder", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "plugins"), { recursive: true });
    writeFileSync(join(own, "settings.json"), `${JSON.stringify({ enabledPlugins: { "notes@own": true } })}\n`);
    writeFileSync(join(own, "plugins", "installed_plugins.json"), '{ "version": 2, "plugins": {} }\n');
    const handed = handedWithPlugin(join(made.base, "Handed"));
    const before = heldIn(own, handed);
    const { c, runDir, settings, chain, given } = await launching(made);
    c.send({ type: "addAccount", requestId: 1, folder: handed });
    await c.message("accounts", (m) => m.accounts.length === 2);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Both logins", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(c.messages.findLast((m) => m.type === "inbox")?.repositories[0]?.chain).toEqual({ owl: true });
    const launched = async (requestId: number, accountId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId: workItem.id, accountId });
      const { session } = await c.message("started", (m) => m.requestId === requestId);
      return given(session.id);
    };
    const carried = `--plugin-dir '${join(made.base, "bundle")}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`;
    const system = await launched(10, 0);
    expect([system.args[3], system.env.OWLERY_CHAIN]).toEqual([`exec claude --settings '${settings}' ${carried}`, chain.launcher]);
    const byHanded = await launched(11, 1);
    expect([byHanded.args[3], byHanded.env.OWLERY_CHAIN]).toEqual([`exec env CLAUDE_CONFIG_DIR='${handed}' claude --settings '${settings}' ${carried}`, chain.launcher]);
    expect(readdirSync(runDir).filter((name) => name.startsWith("claude-pane-"))).toEqual([]);
    expect(heldIn(own, handed)).toEqual(before);
  });

  /** A temporary repository whose main checkout holds the workflow at `path`, committed, so a work item's worktree holds it. */
  function repositoryWith(path: string | null, text = "name: a check\n") {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    if (path !== null) {
      mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
      writeFileSync(join(made.repo, path), text);
      git(made.repo, "add", "--all");
      git(made.repo, "commit", "--quiet", "-m", "ci: a check");
    }
    return made;
  }
  const PLUGIN_CHECK = 'jobs:\n  hygiene:\n    steps:\n      - run: python3 "$RUNNER_TEMP/agentic/skills/code-review/scripts/chain_check.py"\n';

  it("launches a Claude Code pane of a work item whose worktree holds Owlery's workflow with the role bundle, the head of the run folder and a launcher of the chain command that runs, and a shell of the same work item with none of them", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const { c, runDir, settings, chain, bundleDir, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "On the owl chain", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.args).toEqual(["-l", "-i", "-c", `exec claude --settings '${settings}' --plugin-dir '${bundleDir}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`]);
    expect(readFileSync(join(runDir, "pane-head.md"), "utf8")).toBe(paneHead());
    expect([pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE, pane.env.OWLERY_PANE_ID]).toEqual([chain.launcher, "main", String(session.id)]);
    // The launcher the pane's environment names runs the command's script and hands it its arguments.
    expect(JSON.parse(spawnSync(pane.env.OWLERY_CHAIN!, ["owed", "--base", "main"], { encoding: "utf8", cwd: workItem.worktree }).stdout)).toEqual(["owed", "--base", "main"]);
    // A pane that continues carries the same, before the option that continues.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id, continueLatest: true });
    const continued = await given((await c.message("started", (m) => m.requestId === 2)).session.id);
    expect(continued.args[3]).toBe(`${pane.args[3]!} --continue`);
    // A shell of the work item is the person's login shell, with no word of the chain.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    const shell = await given((await c.message("started", (m) => m.requestId === 3)).session.id);
    expect(shell.args).toEqual(["-l"]);
    expect([shell.env.OWLERY_CHAIN, shell.env.OWLERY_BASE]).toEqual([undefined, undefined]);
  });

  it("gives a pane none of the pane variables of a daemon started in an Owlery pane: a pane on the owl chain carries its own, a shell carries none of the chain's, no runner where its daemon wrote none, and its own id and socket, and each keeps the daemon's run folder", async () => {
    // The daemon's own environment, as a daemon started in a pane of another Owlery holds it, until the case ends.
    const outer = { OWLERY_CHAIN: "/outer/owl-chain", OWLERY_BASE: "outer-base", OWLERY_PANE_ID: "99", OWLERY_HOOK_SOCKET: "/outer/hooks.sock", OWLERY_RUN: "/outer/owl-run", OWLERY_RUN_DIR: "/daemon/run" };
    const own = Object.fromEntries(Object.keys(outer).map((name) => [name, process.env[name]]));
    Object.assign(process.env, outer);
    cleanups.push(() => {
      for (const [name, value] of Object.entries(own)) {
        if (value === undefined) delete process.env[name];
        else process.env[name] = value;
      }
    });
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const { c, runDir, chain, given } = await launching(made);
    const read = (pane: { env: Record<string, string | undefined> }): (string | undefined)[] => [pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE, pane.env.OWLERY_PANE_ID, pane.env.OWLERY_HOOK_SOCKET, pane.env.OWLERY_RUN, pane.env.OWLERY_RUN_DIR];
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Inside a pane", kind: "claude", cols: 80, rows: 24 });
    const { workItem, session } = await c.message("workItemCreated");
    expect(read(await given(session.id))).toEqual([chain.launcher, "main", String(session.id), join(runDir, "hooks.sock"), undefined, "/daemon/run"]);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    const shell = (await c.message("started", (m) => m.requestId === 2)).session;
    expect(read(await given(shell.id))).toEqual([undefined, undefined, String(shell.id), join(runDir, "hooks.sock"), undefined, "/daemon/run"]);
  });

  it.each([
    ["AgenticSeal's check", ".github/workflows/hygiene.yml", `name: hygiene\n${PLUGIN_CHECK}`],
    ["no check", null, ""],
  ])("launches a Claude Code pane of a work item whose worktree holds %s with the settings alone", async (_what, path, text) => {
    const made = repositoryWith(path, text);
    const { c, settings, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "On no chain of Owlery's", kind: "claude", cols: 80, rows: 24 });
    const { session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.args).toEqual(["-l", "-i", "-c", `exec claude --settings '${settings}'`]);
    expect([pane.env.OWLERY_CHAIN, pane.env.OWLERY_BASE]).toEqual([undefined, undefined]);
  });

  it("leaves every file under the person's Claude Code folder with the bytes it held, and adds none, when a pane on the owl chain opens and ends", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const home = join(made.base, "home");
    mkdirSync(join(home, ".claude", "plugins"), { recursive: true });
    writeFileSync(join(home, ".claude", "settings.json"), '{ "enabledPlugins": { "agentic@agenticseal": true } }\n');
    writeFileSync(join(home, ".claude", "plugins", "installed_plugins.json"), '{ "version": 2, "plugins": {} }\n');
    const held = (): unknown[] =>
      (readdirSync(join(home, ".claude"), { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
        .map((entry) => [join(entry.parentPath, entry.name), entry.isFile() ? readFileSync(join(entry.parentPath, entry.name), "base64") : null])
        .sort();
    const before = held();
    // The daemon and the pane it launches both read this home, until the case ends.
    const own = process.env.HOME;
    process.env.HOME = home;
    cleanups.push(() => {
      process.env.HOME = own;
    });
    const { c, given } = await launching(made);
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Settings stay", kind: "claude", cols: 80, rows: 24 });
    const { session } = await c.message("workItemCreated");
    const pane = await given(session.id);
    expect(pane.env.HOME).toBe(home);
    expect(pane.env.OWLERY_CHAIN).toBeDefined();
    await c.message("exit", (m) => m.id === session.id);
    expect(held()).toEqual(before);
  });

  /** The id of the conversation the recorded session's hook events carry (`fixtures/claude-interrupted-turn.json`). */
  const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";

  /**
   * A stand-in for the person's shell that stays: once it listens for its end and has written its size, it writes `start` and the command it was given into a file named for the pane, and its process id into another, runs until it is ended, and then writes `end`. No `claude` runs.
   * Its files stand in a folder of their own, removed once, after the daemon closed and each shell's process is gone: the close signals a pane's process and does not wait for it (`Daemon#close`), and the shell writes `end` 200 ms after the signal.
   */
  function holdingShell(at: string): { shell: string; launches: (pane: number, count: number) => Promise<string[]>; pid: (pane: number) => number; size: (pane: number) => string } {
    const base = mkdtempSync(join(tmpdir(), "owlery-holding-shell-"));
    cleanups.push(async () => {
      const pids = readdirSync(base)
        .filter((name) => /^pid-\d+\.txt$/u.test(name))
        .map((name) => Number(readFileSync(join(base, name), "utf8")));
      // The 5 seconds is a give-up, not a wait: the poll returns once every shell is gone.
      const left = await untilGone(pids, 5000);
      if (left.length > 0) throw new Error(`the shells ${left.join(", ")} of the holding shell's panes still run after the daemon closed`);
      removeFolder(base);
    });
    const shell = join(at, "holding-shell");
    standIn(shell, `log='${base}'/launches-$OWLERY_PANE_ID.txt\nprintf '%s\\n' $$ > '${base}'/pid-$OWLERY_PANE_ID.txt\ntrap 'sleep 0.2; printf "end\\n" >> "$log"; exit 0' HUP TERM\nstty size > '${base}'/size-$OWLERY_PANE_ID.txt\nprintf 'start %s\\n' "$4" >> "$log"\nwhile :; do sleep 0.05; done`);
    const read = (pane: number): string[] => {
      const file = join(base, `launches-${String(pane)}.txt`);
      return existsSync(file) ? readFileSync(file, "utf8").split("\n").slice(0, -1) : [];
    };
    // The 5 seconds is a give-up, not a wait: the poll returns once the pane's file holds the lines asked for. On
    // 2026-11-27, in three runs of this group beside eight `yes` loops on a 12-core Mac (load average up to 15), the
    // longest took 485 ms.
    const launches = async (pane: number, count: number) => {
      const end = Date.now() + 5000;
      while (read(pane).length < count) {
        if (Date.now() > end) throw new Error(`pane ${String(pane)} wrote ${String(read(pane).length)} of ${String(count)} lines: ${read(pane).join(" | ")}`);
        await new Promise((r) => setTimeout(r, 20));
      }
      return read(pane);
    };
    return { shell, launches, pid: (pane) => Number(readFileSync(join(base, `pid-${String(pane)}.txt`), "utf8")), size: (pane) => readFileSync(join(base, `size-${String(pane)}.txt`), "utf8").trim() };
  }

  /** A daemon whose panes are launched as `launching` launches them, with the stand-in for the shell that stays, and a client of it. The command of a pane launched under the folder `unstartable` cannot be made. */
  async function changing(made: { base: string; root: string }, options: Partial<DaemonOptions> = {}, unstartable?: string) {
    const runDir = join(made.base, "run");
    const script = join(made.base, "chain-stand-in.js");
    writeFileSync(script, "process.stdout.write(JSON.stringify(process.argv.slice(2)));\n");
    const bundleDir = join(made.base, "bundle");
    const hold = holdingShell(made.base);
    const settings = writeHookSettings(runDir);
    const chain = writePaneChain(runDir, { node: process.execPath, script, bundleDir });
    const launch = paneCommands({ SHELL: hold.shell }, settings, join(runDir, "hooks.sock"), carriedIn(chain));
    const { daemon: d, url } = await daemon({
      runDir,
      worktreesRoot: made.root,
      roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made) }),
      commandFor: (kind, id, start) => {
        if (unstartable !== undefined && start.accountDir === unstartable) throw new Error("the pane's settings file could not be written");
        return launch(kind, id, start);
      },
      ...options,
    });
    const c = await client(url);
    await c.message("ready");
    const answer = (requestId: number) => c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    return { d, c, url, runDir, settings, answer, carried: `--plugin-dir '${bundleDir}' --append-system-prompt-file '${join(runDir, "pane-head.md")}'`, launches: hold.launches, pid: hold.pid, size: hold.size };
  }

  /** A config folder at `folder` whose `projects` is a link to `projects`, the conversations it then keeps. */
  function sharing(folder: string, projects: string): string {
    mkdirSync(folder, { recursive: true });
    symlinkSync(projects, join(folder, "projects"));
    return folder;
  }

  it("changes a running Claude Code pane's account: ends its process and waits for its exit, makes the new account's missing links, and starts the CLI on the pane's conversation under the new folder, with the owl chain's options and no --continue, in the same pane, which names the new account, shows nothing of the old process and reads its session log no more; a pane whose events carried no conversation's id starts anew (scenario 8)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    writeFileSync(join(own, "CLAUDE.md"), "# mine\n");
    const handed = sharing(join(made.base, "Handed"), join(own, "projects"));
    // The made account's sign-in is a process that ends at once with a login no email names, and the folder handed over holds none.
    const logins: AccountLogins = { ...claudeLogins({ locate: () => Promise.reject(new Error("no CLI runs in a case")), envOf: () => ({}), ownFolder: () => own }), signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }), status: (at) => Promise.resolve({ signedIn: at !== handed, loginEndsAt: null, name: null }) };
    const { d, c, url, runDir, settings, carried, launches, answer, size } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own, logins }) });
    // The folder handed over takes its id once the agent has answered of it, so the made one is asked for after that answer.
    c.send({ type: "addAccount", requestId: 1, folder: handed });
    await answer(1);
    c.send({ type: "addAccount", requestId: 2, cols: 80, rows: 12 });
    await c.message("accounts", (m) => m.accounts.length === 3);
    const madeFolder = join(runDir, "accounts", "2");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Moved", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    const opened = async (requestId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId: workItem.id, accountId: 1 });
      return (await c.message("started", (m) => m.requestId === requestId)).session;
    };
    const pane = await opened(5);
    const first = `start exec env CLAUDE_CONFIG_DIR='${handed}' claude --settings '${settings}' ${carried}`;
    expect(await launches(pane.id, 1)).toEqual([first]);
    // The pane works on a turn of a conversation, and its session log is read.
    const log = sessionLog(cleanups);
    writeFileSync(log, lines(0, SECOND_PROMPT));
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION, transcript_path: log });
    await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.state === "working"));
    rmSync(join(madeFolder, "CLAUDE.md"));
    expect(size(pane.id)).toBe("24 80");
    c.send({ type: "resize", id: pane.id, cols: 100, rows: 30 });
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    expect(await launches(pane.id, 3)).toEqual([first, "end", `start exec env CLAUDE_CONFIG_DIR='${madeFolder}' claude --settings '${settings}' ${carried} --resume '${CONVERSATION}'`]);
    expect(readlinkSync(join(madeFolder, "CLAUDE.md"))).toBe(join(own, "CLAUDE.md"));
    // The new process starts at the size the window last gave the pane.
    expect(size(pane.id)).toBe("30 100");
    const inbox = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2)));
    expect(inbox.sessions.find((listed) => listed.id === pane.id)).toEqual({ ...pane, accountId: 2, alive: true, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null });
    // The old process's session log is read no more: the interruption it gains now tells nobody, and the pane never ended for any client.
    appendFileSync(log, lines(SECOND_PROMPT, Infinity));
    // A wait that measures time on purpose: an event read from the old log would have been told within it.
    await new Promise((r) => setTimeout(r, 400));
    expect(c.messages.slice(from).filter((m) => (m.type === "agent" || m.type === "exit") && m.id === pane.id)).toEqual([]);
    expect((await (await client(url)).message("ready")).sessions.find((listed) => listed.id === pane.id)?.state ?? null).toBeNull();
    // An id that is no conversation's is never put on the command line: that pane starts anew under the new account.
    const fresh = await opened(7);
    await launches(fresh.id, 1);
    d.agentEvent(fresh.id, "UserPromptSubmit", { session_id: "x'; rm -rf ~; '" });
    c.send({ type: "changeAccount", requestId: 8, id: fresh.id, accountId: 2 });
    expect(await answer(8)).toEqual({ type: "done", requestId: 8 });
    expect((await launches(fresh.id, 3))[2]).toBe(`start exec env CLAUDE_CONFIG_DIR='${madeFolder}' claude --settings '${settings}' ${carried}`);
  });

  it("tells a Claude Code pane of a work item made from an issue where the issue's record stands again when a change of its account starts it on the pane's conversation (scenario 12, #399, round 2, finding 2)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const { d, c, settings, carried, launches, answer } = await changing(made, { commitPollMs: 50 });
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    git(made.repo, "branch", "feat/told-again");
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Told again", branch: "feat/told-again", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    // The work item's directory names its branch and holds the issue's record as a creation from issue #7 commits it, and the daemon's read of the record names the issue.
    const record = issueRecordText({ number: 7, title: "Start from an issue", url: "https://github.com/owner/project/issues/7", state: "open", labels: [], assignees: [], updatedAt: "", author: "owner", createdAt: "2026-11-20T09:00:00Z", body: "Do it.", comments: [] }, Date.UTC(2026, 10, 29));
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), record);
    await c.message("inbox", (m) => m.workItems.some((item) => item.id === workItem.id && item.issue?.number === 7));
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    const told = `--append-system-prompt ${shellQuote(issueRecordSays(7, `agentory/threads/1-item/${ISSUE_FILE}`))}`;
    expect(await launches(pane.id, 1)).toEqual([`start exec env CLAUDE_CONFIG_DIR='${first}' claude --settings '${settings}' ${carried} ${told}`]);
    d.agentEvent(pane.id, "UserPromptSubmit", { session_id: CONVERSATION });
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 2 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    // The relaunch builds a start of its own (`daemon-panes.ts#PanesSubject.changeAccount`), and the paragraph stands in it before the conversation it resumes.
    expect((await launches(pane.id, 3))[2]).toBe(`start exec env CLAUDE_CONFIG_DIR='${second}' claude --settings '${settings}' ${carried} ${told} --resume '${CONVERSATION}'`);
  });

  it("drops the stage a changed pane's session told at the exit of the process the change ends, though the pane stays, and sends the drop in the lists the change sends (issue #223)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const { d, c, launches, answer } = await changing(made);
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Stage moves", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    d.stageTold({ is: "stage", folder: workItem.worktree, pane: pane.id, kind: "round", round: 1 });
    const listed = () => c.messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? m.workItems : [])).filter((item) => item.id === workItem.id).at(-1);
    await c.until(() => (listed()?.paneStage ? true : undefined));
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 2 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    await launches(pane.id, 3);
    // The pane stays, under the new account, and its new process resumes the conversation, so no role of the old one runs: the place reads as the records say.
    const inbox = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2)));
    expect(inbox.sessions.find((listed) => listed.id === pane.id)?.alive).toBe(true);
    expect(inbox.workItems.find((item) => item.id === workItem.id)?.paneStage).toBeNull();
  });

  it("keeps the name and the colour `setPane` gave a pane through a change of its account, and refuses `setPane` of a sign-in pane, which has no tab, setting nothing", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const projects = join(made.base, "projects");
    mkdirSync(projects);
    const first = sharing(join(made.base, "First"), projects);
    const second = sharing(join(made.base, "Second"), projects);
    const logins: AccountLogins = { furnish: () => {}, signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), status: () => Promise.resolve({ signedIn: false, loginEndsAt: null, name: null }), signOut: () => Promise.resolve() };
    const { c, url, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: configOf(made), logins }) });
    c.send({ type: "addAccount", requestId: 1, folder: first });
    c.send({ type: "addAccount", requestId: 2, folder: second });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Marked", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    c.send({ type: "setPane", requestId: 5, id: pane.id, name: "review", colour: "pink" });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    await launches(pane.id, 3);
    const changed = await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.accountId === 2 && listed.alive));
    expect(changed.sessions.find((listed) => listed.id === pane.id)).toMatchObject({ accountId: 2, name: "review", colour: "pink" });
    // A sign-in pane stands in no work item and has no tab to name.
    c.send({ type: "signIn", requestId: 7, id: 1, cols: 80, rows: 12 });
    const signIn = (await c.message("started", (m) => m.requestId === 7)).session;
    c.send({ type: "setPane", requestId: 8, id: signIn.id, name: "login", colour: "green" });
    expect(await answer(8)).toMatchObject({ type: "error", requestId: 8, message: "A sign-in pane has no tab to name or colour." });
    expect((await (await client(url)).message("ready")).sessions.find((listed) => listed.id === signIn.id)).toMatchObject(NO_MARKS);
  });

  it("refuses with its reason, and ends nothing, a change of a shell, of a sign-in pane, of a working headless session, to an account whose folder keeps other conversations, to the account the pane runs under, to an account it does not keep, of a pane whose process ended, and a second change of a pane while the first waits (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const other = join(made.base, "Other");
    mkdirSync(join(other, "projects"), { recursive: true });
    let release = (): void => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    cleanups.push(() => release());
    const logins: AccountLogins = { furnish: () => {}, signIn: () => Promise.resolve({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), status: () => Promise.resolve({ signedIn: false, loginEndsAt: null, name: null }), signOut: () => Promise.resolve() };
    const { d, c, launches, answer, pid } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own, logins, work: () => held }) });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: other });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Refused", kind: "shell", cols: 80, rows: 24 });
    const { workItem, session: shell } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    const headless = await d.startRoleSession(workItem.id, "Hold", PROOFER);
    c.send({ type: "signIn", requestId: 6, id: 1, cols: 80, rows: 12 });
    const signIn = (await c.message("started", (m) => m.requestId === 6)).session;
    const refused = async (requestId: number, change: { id: number; accountId: number; headless?: true }) => {
      c.send({ type: "changeAccount", requestId, ...change });
      return ((await answer(requestId)) as { message?: string }).message;
    };
    expect(await refused(10, { id: shell.id, accountId: 1 })).toBe("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
    expect(await refused(11, { id: signIn.id, accountId: 2 })).toBe("A sign-in pane runs under the account it signs in.");
    expect(await refused(12, { id: headless.id, headless: true, accountId: 2 })).toBe("A headless session keeps the account it started under.");
    expect(await refused(13, { id: pane.id, accountId: 2 })).toBe(`"Same" and "Other" do not keep the same conversations, so the pane's conversation would not be found under "Other".`);
    expect(await refused(14, { id: pane.id, accountId: 1 })).toBe(`The pane runs under "Same" already.`);
    expect(await refused(15, { id: pane.id, accountId: 9 })).toBe("No account 9 is kept.");
    expect(await refused(16, { id: 99, accountId: 0 })).toBe("No pane 99 is open.");
    // Two folders that keep no conversations at all keep none in common either.
    for (const [requestId, name] of [[20, "Bare"], [21, "Bare too"]] as const) {
      mkdirSync(join(made.base, name));
      c.send({ type: "addAccount", requestId, folder: join(made.base, name) });
      await answer(requestId);
    }
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 22, workItemId: workItem.id, accountId: 3 });
    const bare = (await c.message("started", (m) => m.requestId === 22)).session;
    await launches(bare.id, 1);
    expect(await refused(23, { id: bare.id, accountId: 4 })).toBe(`"Bare" and "Bare too" do not keep the same conversations, so the pane's conversation would not be found under "Bare too".`);
    // Nothing was ended: the pane's process runs, the session works, and the shell and the sign-in pane stand.
    expect(await launches(pane.id, 1)).toHaveLength(1);
    const listed = await c.until(() => c.messages.findLast((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox"));
    expect([shell.id, signIn.id, pane.id].map((id) => listed.sessions.find((each) => each.id === id)?.alive)).toEqual([true, true, true]);
    expect(c.messages.findLast((m): m is Extract<ServerMessage, { type: "headless" }> => m.type === "headless" && m.headless.id === headless.id)?.headless.state ?? headless.state).toBe("working");
    // A pane closed while its process ends is not started again.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 24, workItemId: workItem.id, accountId: 1 });
    const closed = (await c.message("started", (m) => m.requestId === 24)).session;
    await launches(closed.id, 1);
    c.send({ type: "changeAccount", requestId: 25, id: closed.id, accountId: 0 });
    c.send({ type: "close", id: closed.id });
    expect(await answer(25)).toEqual({ type: "error", requestId: 25, message: "The pane was closed before its account changed." });
    // A wait that measures time on purpose: a closed pane started again would have launched within it.
    await new Promise((r) => setTimeout(r, 300));
    expect(await launches(closed.id, 2)).toEqual([expect.stringMatching(/^start /), "end"]);
    // Two changes of one pane sent together: the second is refused, and one process at a time runs the pane.
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 26, workItemId: workItem.id, accountId: 1 });
    const twice = (await c.message("started", (m) => m.requestId === 26)).session;
    await launches(twice.id, 1);
    c.send({ type: "changeAccount", requestId: 27, id: twice.id, accountId: 0 });
    c.send({ type: "changeAccount", requestId: 28, id: twice.id, accountId: 0 });
    expect(await answer(28)).toEqual({ type: "error", requestId: 28, message: "The pane's account is being changed already." });
    expect(await answer(27)).toEqual({ type: "done", requestId: 27 });
    // A wait that measures time on purpose: a third launch, from the refused change, would have come within it.
    await new Promise((r) => setTimeout(r, 300));
    expect((await launches(twice.id, 3)).filter((line) => line.startsWith("start "))).toHaveLength(2);
    // A pane whose process ended has nothing to move.
    process.kill(pid(pane.id), "SIGTERM");
    await c.message("exit", (m) => m.id === pane.id);
    expect(await refused(17, { id: pane.id, accountId: 0 })).toBe("The pane's process has ended, so it has nothing to move to another account.");
    release();
  });

  it("drops on a changed pane what the old process's events left, an interruption and a log that went unread, so the new process's events alone set its state and its log is said again where it is not read; and leaves a pane whose new process cannot start ended, saying why (scenario 8)", async () => {
    const said = logged();
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const broken = sharing(join(made.base, "Broken"), join(own, "projects"));
    const { d, c, launches, answer } = await changing(made, { sessionLogWaitMs: 100 }, broken);
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: broken });
    await c.message("accounts", (m) => m.accounts.length === 3);
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Left behind", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 4, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 4)).session;
    await launches(pane.id, 1);
    const unread = (path: string) => said.filter((line) => line.startsWith(`the session log of pane ${String(pane.id)} is not read`) && line.includes(path));
    // A log the old process named is never read, and its turn ends interrupted.
    const missing = sessionLog(cleanups);
    d.agentEvent(pane.id, "UserPromptSubmit", { transcript_path: missing });
    await c.until(() => (unread(missing).length === 1 ? true : undefined));
    await interruptToolCall(d, pane.id, sessionLog(cleanups));
    await c.message("inbox", (m) => m.sessions.some((listed) => listed.id === pane.id && listed.state === "waiting"));
    c.send({ type: "changeAccount", requestId: 5, id: pane.id, accountId: 0 });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    // The new process's tool end leaves it working, as no interruption of its own began its state.
    const changed = c.messages.length;
    d.agentEvent(pane.id, "PostToolUse", { tool_name: "Bash" });
    const after = await c.until(() => c.messages.slice(changed).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && (m.sessions.find((listed) => listed.id === pane.id)?.state ?? null) !== null));
    expect(after.sessions.find((listed) => listed.id === pane.id)?.state).toBe("working");
    const again = sessionLog(cleanups);
    d.agentEvent(pane.id, "UserPromptSubmit", { transcript_path: again });
    await c.until(() => (unread(again).length === 1 ? true : undefined));
    // Under a folder whose launch cannot start, the pane stays, ended, and says why.
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 6, id: pane.id, accountId: 2 });
    expect(await answer(6)).toEqual({ type: "error", requestId: 6, message: "the pane's settings file could not be written" });
    const ended = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((listed) => listed.id === pane.id && !listed.alive)));
    expect(ended.sessions.find((listed) => listed.id === pane.id)?.accountId).toBe(2);
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.id === pane.id && m.data.includes(`[the pane could not start under "Broken": the pane's settings file could not be written]`))).toBe(true);
  });

  it("starts no process for a change whose account was removed, whose work item was archived or whose daemon closed while the old process ended: the pane ends as its process did, and one whose account went says why (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const gone = sharing(join(made.base, "Gone"), join(own, "projects"));
    const { d, c, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own }) });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    c.send({ type: "addAccount", requestId: 2, folder: gone });
    await c.message("accounts", (m) => m.accounts.length === 3);
    const item = async (requestId: number, title: string) => {
      c.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
      return c.message("workItemCreated", (m) => m.workItem.title === title);
    };
    const opened = async (requestId: number, workItemId: number) => {
      c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId, accountId: 1 });
      const pane = (await c.message("started", (m) => m.requestId === requestId)).session;
      await launches(pane.id, 1);
      return pane;
    };
    const ended = [expect.stringMatching(/^start /), "end"];
    // The account the pane changes to is removed while the old process ends: the pane stays ended under its own account and says why.
    const { workItem: kept } = await item(3, "Kept");
    const lost = await opened(4, kept.id);
    const from = c.messages.length;
    c.send({ type: "changeAccount", requestId: 5, id: lost.id, accountId: 2 });
    c.send({ type: "removeAccount", requestId: 6, id: 2 });
    expect(await answer(6)).toEqual({ type: "done", requestId: 6 });
    expect(await answer(5)).toEqual({ type: "error", requestId: 5, message: "No account 2 is kept." });
    const listed = await c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox" && m.sessions.some((each) => each.id === lost.id && !each.alive)));
    expect(listed.sessions.find((each) => each.id === lost.id)?.accountId).toBe(1);
    expect(c.messages.slice(from).some((m) => m.type === "output" && m.id === lost.id && m.data.includes("[the pane could not start: no account 2 is kept]"))).toBe(true);
    // The work item is archived while the old process ends.
    const { workItem: archived, session: shell } = await item(7, "Archived");
    const pane = await opened(8, archived.id);
    c.send({ type: "changeAccount", requestId: 9, id: pane.id, accountId: 0 });
    c.send({ type: "archiveWorkItem", requestId: 10, id: archived.id, running: { panes: [shell.id, pane.id], headless: [] } });
    expect(await answer(9)).toEqual({ type: "error", requestId: 9, message: "The pane was closed before its account changed." });
    expect(await answer(10)).toEqual({ type: "done", requestId: 10 });
    await c.message("exit", (m) => m.id === pane.id);
    // The daemon closes while the old process ends.
    const last = await opened(11, kept.id);
    c.send({ type: "changeAccount", requestId: 12, id: last.id, accountId: 0 });
    // A wait that measures time on purpose: within it the change begins to end the old process, so the daemon closes while it ends.
    await new Promise((r) => setTimeout(r, 50));
    await d.close();
    // A wait that measures time on purpose: a launch after the close would have come within it.
    await new Promise((r) => setTimeout(r, 400));
    expect([await launches(lost.id, 2), await launches(pane.id, 2), await launches(last.id, 2)]).toEqual([ended, ended, ended]);
  });

  it("refuses a change whose pane's process has not ended within the wait, and the pane then ends when its process exits, as any end of it does (scenario 9)", async () => {
    const made = repositoryWith(".github/workflows/owlery-inspection.yml");
    const own = configOf(made);
    mkdirSync(join(own, "projects"), { recursive: true });
    const same = sharing(join(made.base, "Same"), join(own, "projects"));
    const { c, launches, answer } = await changing(made, { roleAdapter: fakeAdapter({ defaultLoginFolder: own }), endWaitMs: 50 });
    c.send({ type: "addAccount", requestId: 1, folder: same });
    await c.message("accounts", (m) => m.accounts.length === 2);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Slow", kind: "shell", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id, accountId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 3)).session;
    await launches(pane.id, 1);
    // The stand-in takes 200 ms to answer its hangup, four times the wait.
    c.send({ type: "changeAccount", requestId: 4, id: pane.id, accountId: 0 });
    expect(await answer(4)).toEqual({ type: "error", requestId: 4, message: "The pane's process did not end in time, so its account was not changed. The pane ends once its process exits." });
    await c.message("exit", (m) => m.id === pane.id);
    // A wait that measures time on purpose: a launch of the new account after the exit would have come within it.
    await new Promise((r) => setTimeout(r, 300));
    expect(await launches(pane.id, 2)).toEqual([expect.stringMatching(/^start /), "end"]);
  });
});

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
  const turnsOfThePass = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 10 * QUICK.wordPassMs));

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
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1 });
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
    await new Promise((resolve) => setTimeout(resolve, 3 * QUICK.wordRetryMs));
    expect([commitsIn(a.worktree), readFileSync(routing, "utf8"), status(a.worktree)]).toEqual([before, stood, []]);
    expect(said.filter((line) => line.includes("the hook says no"))).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's change of work item \d+'s route was not committed: /u);
    rmSync(refusing);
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
    const { c, made, workItems } = await withWorkItems(["Retried"], { wordPassMs: QUICK.wordPassMs, wordRetryMs: RETRY_MS });
    const a = workItems[0]!;
    declared(made, a);
    const times = join(made.base, "hook-times");
    standIn(join(made.repo, ".git", "hooks", "pre-commit"), `perl -MTime::HiRes=time -e 'printf "%d\\n", time * 1000' >> '${times}'\nexit 1`);
    await change(c, 1, a.id, { route: "inspection", destination: "pull-request" }, "One file of copy.");
    const ran = (): number[] => (existsSync(times) ? readFileSync(times, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    await c.until(() => (ran().length >= 4 ? true : undefined), 15_000);
    const [first, second, third, fourth] = ran() as [number, number, number, number];
    expect([second - first >= RETRY_MS, third - second >= 2 * RETRY_MS, fourth - third >= 4 * RETRY_MS]).toEqual([true, true, true]);
  });
});
