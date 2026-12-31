// layer: daemon
// The commit of a person's word (`src/daemon/daemon-word.ts`): what it commits,
// its pass and its retries, and what it waits for. No case starts a pane: the
// cases whose word waits for a pane stand in `daemon-word-panes.test.ts`. What
// the commit's turn decides from what it read, and the commit's paths, subject
// and trailer, are calls in `word-commit.test.ts`.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readDecisionRecord, withBatchQuestion, withDecision, withStep } from "../src/daemon/decision-record-text";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { CHAIN_RUNS_SAYS } from "../src/daemon/work-item-setting";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { signalsSent } from "./signals-sent";
import { branchOf, commitFile, git, runs } from "./repositories";
import { RETURNED } from "./returned-record";
import { heldGit } from "./chain-run";
import { cleanups, daemon, client, commitsEnded, watchedGit, daemonWithoutBranch, silent, withStoredWorkItems, storedWorlds, settled, withDirectory, recordIn, logged, noBranchWorld, NONE_RUNNING, handedOver, parkedByHand } from "./daemon-run";
import { lossOf } from "./daemon-work-items-cases";
import { DEFAULT, WHO, QUICK, RECORD, commitsIn, newest, inboxItem, carried, rests, reversal } from "./daemon-word-cases";
import { heldWork } from "./held-work";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { world } from "./worlds";
import { leastSpan } from "./timer-bounds";
import { pause, until } from "./waits";

/** The work items a case starts from, in a world this file builds once for each list of titles. */
const stored = storedWorlds(["Reversed"], ["Looked at"], ["First name"], ["Elsewhere"], ["Left"], ["In order"], ["Closing"], ["Chained"], ["Thrice"], ["Ignored"], ["Hooked"], ["Routed", "Unrouted"], ["Under way"], ["Hung"], ["Closing on a signer"], ["Restarted"], ["A stage's blocks"], ["Reversed again"]);

/** The world of `daemonWithoutBranch`, built once for this file. */
const noBranch = world(() => noBranchWorld());

describe("the commit of a person's word", () => {
  /** What git says of the worktree's changes, a line for each path. */
  const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
  /** The limit the cases of a commit that does not end give, in milliseconds: long enough that git reaches the signing program while other suites load the machine. */
  const LIMIT_MS = 2000;
  /** Has a program sign the repository's commits that notes its process id in a file beside the repository and then runs `body`, and gives the ids noted so far. The case's cleanup ends by its id each one that still runs. */
  const signer = (made: { base: string; repo: string }, body: string): (() => number[]) => {
    const noted = join(made.base, "signer-pids.txt");
    signsThrough(made.repo, `echo $$ >> '${noted}'\n${body}`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    return started;
  };
  /** A body that waits for a file that never comes. */
  const never = (made: { base: string }): string => `while [ ! -e '${join(made.base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`;
  /** Waits until no process of the ids runs. */
  const gone = (started: () => number[]) => until(() => (started().some(runs) ? undefined : true), "the end of each program that signed a commit", { read: () => started().filter(runs) });
  /** Whether git's lock of the worktree's index stands. */
  const locked = (worktree: string): boolean => existsSync(join(git(worktree, "rev-parse", "--absolute-git-dir").trim(), "index.lock"));

  it("commits a reversal where no session of the work item is working: one new commit whose only path is `decisions.md`, under the person's identity, with the subject that names the decision and the trailer that names the work item's directory, and a change staged beside it and one not staged stand as they stood; an `answerQuestions` gives a commit of its own, which the daemon's close waits for", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["Reversed"]));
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
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "AICD-Routing: 1795330500-reversed", by: WHO, paths: [record] });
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
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's answers", body: "AICD-Routing: 1795330500-reversed", by: WHO, paths: [record] });
    expect(git(a.worktree, "show", `HEAD:${record}`)).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    expect(status(a.worktree)).toEqual(left);
  });

  it("commits a step the person marked taken as their word: `markStepTaken` is answered `done`, the record's step reads `taken` in a commit of the record alone whose subject names the step, and the inbox carries it; a step taken already is refused in the window's words, with the record as it stood", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Looked at"]));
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
    expect(newest(a.worktree)).toEqual({ subject: "chore: record that the person took step 2", body: "AICD-Routing: 1795946049-looked-at", by: WHO, paths: [record] });
    expect(readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`)).steps).toMatchObject([{ id: 2, ...look, state: "taken" }]);
    expect(await c.until(() => (c.messages.some((m) => inboxItem(m, a.id)?.steps?.[0]?.state === "taken") ? true : undefined))).toBe(true);

    const stood = readFileSync(join(directory, RECORD_FILE), "utf8");
    c.send({ type: "markStepTaken", requestId: 2, workItemId: a.id, stepId: 2 });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "Step 2 is taken already." });
    expect(readFileSync(join(directory, RECORD_FILE), "utf8")).toBe(stood);
    expect(commitsIn(a.worktree)).toBe(before + 1);
  });

  it("takes a second reversal of a decision whose first one the fix pass did not carry out, in one commit with the step beside it taken: the lists hold the new words and no reason (#2048 S7)", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Reversed again"]));
    const a = workItems[0]!;
    const directory = withDirectory(a, "1798364833-reversed-again");
    const record = "agentory/threads/1798364833-reversed-again/decisions.md";
    writeFileSync(join(directory, RECORD_FILE), RETURNED);
    git(a.worktree, "add", "--all");
    git(a.worktree, "commit", "--quiet", "-m", "chore: record the fix pass of round 1");
    const before = commitsIn(a.worktree);
    await c.until(() => (c.messages.some((m) => inboxItem(m, a.id)?.decisions[0]?.state === "returned") ? true : undefined));
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "Sign them with the team's key." });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toMatchObject({ by: WHO, paths: [record] });
    const { decisions, steps } = readDecisionRecord(git(a.worktree, "show", `HEAD:${record}`));
    expect([decisions.map(({ state }) => state), steps.map(({ id, state }) => [id, state])]).toEqual([[{ is: "reversed", message: "Sign them with the team's key." }], [[2, "taken"]]]);
    const item = await c.until(() => c.messages.map((m) => inboxItem(m, a.id)).findLast((each) => each?.decisions[0]?.state === "reversed"));
    expect([item.decisions[0]?.reversal, item.decisions[0]?.why ?? null, item.steps?.map(({ state }) => state)]).toEqual(["Sign them with the team's key.", null, ["taken"]]);
  });

  it("rewrites the `Branch` row of the work item's `routing.md` at a rename of its branch, in a commit of that file alone, so the work item still carries its decision at the reads after it", async () => {
    const { d, c, url, workItems } = await withStoredWorkItems(stored(["First name"]), { commitPollMs: 30 });
    const a = workItems[0]!;
    const directory = withDirectory(a, "1795388700-renamed");
    const routing = "agentory/threads/1795388700-renamed/routing.md";
    const stood = readFileSync(join(directory, "routing.md"), "utf8");
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    d.decided(a.id, DEFAULT);
    await c.message("inbox", (m) => m.workItems[0]?.decisions.length === 1);
    expect(commitsIn(a.worktree)).toBe(2);

    c.send({ type: "renameWorkItem", requestId: 2, id: a.id, title: "Second name", branch: true });
    await c.message("done", (m) => m.requestId === 2);
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(stood).toContain(`| Branch | ${a.branch} |\n`);
    expect(readFileSync(join(directory, "routing.md"), "utf8")).toBe(stood.replace(`| Branch | ${a.branch} |`, "| Branch | owlery/second-name |"));
    // The commit's subject and its trailer are decided by `word-commit.ts#wordCommit`; this case reads that the daemon's commit carries them.
    expect(newest(a.worktree)).toEqual({ subject: RENAMED_ROUTING_SUBJECT, body: "AICD-Routing: 1795388700-renamed", by: WHO, paths: [routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(status(a.worktree)).toEqual(["?? agentory/threads/1795388700-renamed/decisions.md"]);
    // The record is read again by the branch's new name. One read of the counts runs at a time, so the second to begin after this point says that the first has ended.
    for (const read of ["a read by the new name", "the read after it"]) {
      const before = d["parts"].reads["commitsReadAt"];
      await until(() => (d["parts"].reads["commitsReadAt"] === before ? undefined : true), read);
    }
    const later = (await (await client(url)).message("ready")).workItems[0];
    expect([later?.branch, later?.decisions.map((decision) => decision.says)]).toEqual(["owlery/second-name", ["Start from main."]]);
  });

  it("waits at its close for a rename of the branch under way, a step of the queue of what takes a folder or a branch: the close resolves once the rename's git has ended, the branch stands renamed, and a rename queued behind it starts nothing", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["First name"]));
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

  it("writes a reversal sent while the branch is being renamed once the rename has ended, and commits it on the branch of the new name (#2198 S7)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["First name"]));
    const a = workItems[0]!;
    const directory = withDirectory(a);
    git(a.worktree, "add", "agentory");
    git(a.worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    d.decided(a.id, DEFAULT);
    const held = heldGit(cleanups, made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Second name", branch: true });
    await until(() => (held.waiting() ? true : undefined), "the rename's git, held");
    const written = d["parts"].word["recordCommits"].get(a.worktree);
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Not 1." });
    // The word stands in the order of the record's commits behind the rename, or is answered with no wait.
    await until(() => (d["parts"].word["recordCommits"].get(a.worktree) !== written || c.messages.some((m) => "requestId" in m && m.requestId === 2) ? true : undefined), "the word behind the rename");
    // A wait that measures time on purpose: a word that waited for no rename is written within it.
    await pause(500, "a word written beside the rename");
    expect([c.messages.some((m) => "requestId" in m && m.requestId === 2), recordIn(directory)?.decisions[0]?.state.is]).toEqual([false, "decided"]);
    held.release();
    expect(await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 2))).toEqual({ type: "done", requestId: 2 });
    await until(() => (git(a.worktree, "status", "--porcelain") === "" ? true : undefined), "the commits of the new name and of the word");
    expect(git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads/owlery").trim()).toBe("owlery/second-name");
    expect(readDecisionRecord(git(made.repo, "show", `owlery/second-name:${RECORD}`)).decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
  });

  it("refuses a reversal sent while the work item is being deleted once the delete has ended, and writes nothing into the folder meanwhile (#2198)", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["First name"]));
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    const { stamp } = await lossOf(c, a.id);
    const held = heldGit(cleanups, made.base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    c.send({ type: "deleteWorkItem", requestId: 1, id: a.id, stamp, force: true, running: NONE_RUNNING });
    await until(() => (held.waiting() ? true : undefined), "the removal's git, held");
    const written = d["parts"].word["recordCommits"].get(a.worktree);
    c.send({ type: "reverseDecision", requestId: 2, workItemId: a.id, decisionId: 1, message: "Not 1." });
    // The word stands in the order of the record's commits behind the delete, or is answered with no wait.
    await until(() => (d["parts"].word["recordCommits"].get(a.worktree) !== written || c.messages.some((m) => "requestId" in m && m.requestId === 2) ? true : undefined), "the word behind the delete");
    // A wait that measures time on purpose: a word that waited for no delete is written within it.
    await pause(500, "a word written beside the delete");
    expect([c.messages.some((m) => "requestId" in m && m.requestId === 2), recordIn(directory)?.decisions[0]?.state.is]).toEqual([false, "decided"]);
    held.release();
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    expect(await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === 2))).toEqual({ type: "error", requestId: 2, message: `no work item ${String(a.id)}` });
    expect(existsSync(a.worktree)).toBe(false);
  });

  it("refuses a rename of the branch while the work item's chain is running, with the branch and the routing as they were, and renames the branch once the chain rests", async () => {
    // The fake proofer's answer holds no round record, so the chain stops when round 1's session ends, which the case has it do.
    const session = heldWork();
    const { c, d, workItems } = await withStoredWorkItems(stored(["First name"]), { roleAdapter: fakeAdapter({ work: session.work }) });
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
    // The sentence, and the rename of the name alone taken meanwhile, are `work-item-setting.ts#renameTaken`'s, which `work-item-setting.test.ts` calls.
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe(CHAIN_RUNS_SAYS);
    expect(chainOf()?.state).toBe("running");
    expect([git(a.worktree, "symbolic-ref", "--short", "HEAD").trim(), readFileSync(join(directory, "routing.md"), "utf8"), commitsIn(a.worktree)]).toEqual([a.branch, stood, 2]);

    session.ends();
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
    // One state alone: `worktree-stands.test.ts` holds each state of a worktree that takes no commit, with `worktree-stands.ts#whyNoCommit`.
    { name: "on a detached HEAD", bring: (worktree) => void git(worktree, "checkout", "--quiet", "--detach"), says: (branch) => `the worktree is not on the branch ${branch}` },
  ];

  /** The refusal of a person's word for the reason given, as the window shows it. */
  const refusal = (why: string): string => `Nothing was written: ${why}. Send it again once the worktree is on its branch and nothing is under way in it.`;

  it.each(NOT_COMMITTED)("refuses a reversal and an answer where the worktree is $name: each is answered with an `error` that says why, the record stands byte for byte as it stood, no inbox follows, no branch and no HEAD moves, the index stands as it stood, and the log holds nothing", async ({ bring, says }) => {
    // The daemon reads the branches at the hello and at a `readLists` alone, and at no interval within the case: a commit the case makes reaches no list among the messages the case counts, as a read at the interval could: the `readLists` of `parkedByHand` leaves the next read of the interval where it stood, so it can come at any step after the helper.
    const { d, c, workItems } = await withStoredWorkItems(stored(["Elsewhere"]), { commitPollMs: 60_000 });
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

  it("commits nothing where the worktree leaves its branch after a word was written: a HEAD detached while the word's commit reads the record leaves the word written and answered `done`, moves the work item's branch nowhere, and the log says why", async () => {
    const { d, c, made: repository, workItems } = await withStoredWorkItems(stored(["Left"]));
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    const said = logged();
    // The word's commit is held where it reads the record at HEAD, after the word was written on the branch and before the commit's own check of where the worktree stands.
    const held = heldGit(cleanups, repository.base, 'case "$*" in "show "*" HEAD:agentory/threads/1-item/decisions.md") true ;; *) false ;; esac');
    c.send({ type: "reverseDecision", requestId: 1, workItemId: a.id, decisionId: 1, message: "Not 1." });
    await c.until(() => (held.waiting() ? true : undefined));
    // HEAD is detached where it stands.
    git(a.worktree, "update-ref", "--no-deref", "HEAD", git(a.worktree, "rev-parse", "HEAD").trim());
    const branchAt = (): string => git(a.worktree, "rev-parse", `refs/heads/${a.branch}`);
    const stood = branchAt();
    held.release();
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await c.until(() => (said.length > 0 ? true : undefined));
    await d.close();
    expect(said).toEqual([`the person's word was not committed: the worktree is not on the branch ${a.branch}`]);
    expect(branchAt()).toBe(stood);
    // No commit was made, and the word is in the file alone.
    expect(git(a.worktree, "log", "--format=%s", "HEAD").trim().split("\n")).toEqual(["first"]);
    expect(recordIn(directory)?.decisions.map(({ state }) => state)).toEqual([{ is: "reversed", message: "Not 1." }]);
  });

  it("takes the words of one worktree in the order they came: twelve reversals sent one behind another are each answered `done` in that order, though git is asked where the worktree stands for each", async () => {
    const { d, c, workItems } = await withStoredWorkItems(stored(["In order"]));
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
    const { d, c, workItems } = await withStoredWorkItems(stored(["Closing"]));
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

  it("leaves the record written and not committed while the work item's chain is running, with `wordOwed` naming the chain, and commits it within a turn of the pass once the chain has stopped", async () => {
    // The fake proofer's answer holds no round record, so the chain stops when round 1's session ends, which the case has it do.
    const session = heldWork();
    const { c, d, workItems } = await withStoredWorkItems(stored(["Chained"]), { ...QUICK, roleAdapter: fakeAdapter({ work: session.work }) });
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
    // The lists say so before the first try has ended.
    await commitsEnded(d, a.worktree);
    expect(commitsIn(a.worktree)).toBe(2);
    session.ends();
    await c.until(() => (chainOf()?.state === "stopped" ? true : undefined));
    await c.until(() => (commitsIn(a.worktree) === 3 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "AICD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
  });

  it("makes the commits of one worktree one after another, each of the file as it stands at its turn: two reversals sent while a commit is under way are written only once it has ended, each answered `done` then, and each is committed in a turn of its own, and the log holds nothing", async () => {
    const { d, c, made: repository, workItems } = await withStoredWorkItems(stored(["Thrice"]));
    const a = workItems[0]!;
    const directory = withDirectory(a);
    for (const says of ["One.", "Two.", "Three."]) d.decided(a.id, { ...DEFAULT, says });
    // The program that signs it holds the first commit, which has the index locked, until the case lets it go.
    const [started, go] = [join(repository.base, "signer-started"), join(repository.base, "signer-go")];
    signsThrough(repository.repo, `touch '${started}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    const said = logged();
    const reverse = (decisionId: number): void => c.send({ type: "reverseDecision", requestId: decisionId, workItemId: a.id, decisionId, message: `Not ${String(decisionId)}.` });
    reverse(1);
    await c.until(() => (existsSync(started) ? true : undefined));
    reverse(2);
    reverse(3);
    // A wait that measures time on purpose: a word written without waiting for the commit under way is answered within it.
    await pause(300, "a word written while a commit under way is signed");
    expect(c.messages.some((m) => m.type === "done" && m.requestId !== 1)).toBe(false);
    writeFileSync(go, "");
    await c.message("done", (m) => m.requestId === 3);
    await d.close();
    expect(git(a.worktree, "log", "--format=%s").trim().split("\n")).toEqual([3, 2, 1].map((id) => `chore: record the person's reversal of decision ${String(id)}`).concat("first"));
    const committed = (commit: string): unknown[] => readDecisionRecord(git(a.worktree, "show", `${commit}:agentory/threads/1-item/decisions.md`)).decisions.map(({ state }) => state.is);
    expect([committed("HEAD~2"), committed("HEAD~1"), committed("HEAD")]).toEqual([
      ["reversed", "decided", "decided"],
      ["reversed", "reversed", "decided"],
      ["reversed", "reversed", "reversed"],
    ]);
    expect(git(a.worktree, "show", "HEAD:agentory/threads/1-item/decisions.md")).toBe(readFileSync(join(directory, RECORD_FILE), "utf8"));
    expect(said).toEqual([]);
  });

  it("says in the log why a record that git ignores was not committed, and answers `done`", async () => {
    const { c, made: repository, workItems } = await withStoredWorkItems(stored(["Ignored"]));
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

  it("answers `done` and keeps the record written where the commit fails, says so in the lists and tries again: a signing program that prints a line and exits 1 leaves the branch with no new commit and the record not staged, `wordOwed` carries the retry with the program's line, the log holds git's words once, the program's among them, and once git signs no more a later try commits the record and `wordOwed` is null", async () => {
    const { c, made: repository, workItems } = await withStoredWorkItems(stored(["Hooked"]), QUICK);
    const a = workItems[0]!;
    const directory = withDirectory(a);
    const signsNoMore = signsThrough(repository.repo, REFUSES);
    const said = logged();
    writeFileSync(join(directory, RECORD_FILE), withDecision("", { kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds }));
    const stood = status(a.worktree);
    await reversal(c, 1, a.id, 1);
    await rests(c, a.id, { waits: "retry", why: SIGNER_REFUSES });
    // A wait that measures time on purpose: it holds two waits of the retry, and each try in them fails as the first did.
    await pause(3 * QUICK.wordRetryMs, "two waits of the retry");
    // The next try is held before it stages the record, so the case reads the index between two tries: a try under way holds the record staged
    // between its `git add` and its reset, and a loaded run read it there (#586).
    const next = heldGit(cleanups, repository.base, '[ "$1" = add ]');
    await c.until(() => (next.waiting() ? true : undefined));
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(/^the person's word was not committed: /);
    expect(said[0]).toContain("the signer refuses");
    expect(commitsIn(a.worktree)).toBe(1);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
    expect(status(a.worktree)).toEqual(stood);

    signsNoMore();
    next.release();
    await c.until(() => (commitsIn(a.worktree) === 2 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "AICD-Routing: 1-item", by: WHO, paths: [RECORD] });
    await rests(c, a.id, null);
    expect(said).toHaveLength(1);
  });

  it("commits the routing a batch's answer rewrote with the record, as one commit of the two files under the subject that says so, and tries both again after a failed commit; a routing no commit holds stays out of the commit of a word", async () => {
    const given = await withStoredWorkItems(stored(["Routed", "Unrouted"]), QUICK);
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
    const signsNoMore = signsThrough(given.made.repo, REFUSES);
    const said = logged();
    const { c } = await handedOver(given, [[a.id, b.id]], QUICK);
    const before = commitsIn(a.worktree);
    c.send({ type: "answerBatch", requestId: 1, request: 1, answers: [{ workItemId: a.id, questionId: 1, answer: "Inspection only" }, { workItemId: b.id, questionId: 1, answer: "Inspection only" }] });
    expect(await c.message("done", (m) => m.requestId === 1)).toEqual({ type: "done", requestId: 1 });
    await rests(c, a.id, { waits: "retry", why: SIGNER_REFUSES });
    // The next try over this work item's files is held before it stages them, so the case reads the index between two tries (#586). The other work item's tries go on.
    const next = heldGit(cleanups, given.made.base, 'case "$*" in "add "*/1-routed/*) true ;; *) false ;; esac');
    await c.until(() => (next.waiting() ? true : undefined));
    expect(commitsIn(a.worktree)).toBe(before);
    expect(status(a.worktree)).toEqual([` M ${record}`, ` M ${routing}`]);
    expect(said.some((line) => line.includes("the signer refuses"))).toBe(true);

    signsNoMore();
    next.release();
    await c.until(() => (commitsIn(a.worktree) === before + 1 ? true : undefined));
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's answers and the work item's routing", body: "AICD-Routing: 1-routed", by: WHO, paths: [record, routing] });
    expect(git(a.worktree, "show", `HEAD:${routing}`)).toBe(readFileSync(join(directory, "routing.md"), "utf8"));
    expect(status(a.worktree)).toEqual([]);
    // The second work item's answer rewrote a routing no commit holds, so its commit holds the record alone and leaves the routing as it stood, not committed.
    await c.until(() => (git(b.worktree, "log", "-1", "--format=%s").trim() === "chore: record the person's answers" ? true : undefined));
    expect(newest(b.worktree).paths).toEqual(["agentory/threads/2-unrouted/decisions.md"]);
    expect(status(b.worktree)).toEqual(["?? agentory/README.md", "?? agentory/threads/2-unrouted/routing.md"]);
  });

  it("says a word waits for nothing while its first try is under way: an inbox sent while the try's `git commit` is held carries `wordOwed` null, and the commit is made once it is let go", async () => {
    const { c, made, workItems } = await withStoredWorkItems(stored(["Under way"]), QUICK);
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

  it("ends a commit whose signing program never ends at the daemon's limit, so the worktree's later commits and the close are not held: two reversals are each answered `done`, the log holds the sentence of the limit once, the second word's try runs the program again once the first was ended, and the close resolves with no commit made and no `index.lock` left", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Hung"]), { commitLimitMs: LIMIT_MS, commitCloseWaitMs: 200 });
    const a = workItems[0]!;
    withDirectory(a);
    for (const says of ["One.", "Two."]) d.decided(a.id, { ...DEFAULT, says });
    const started = signer(made, never(made));
    const said = logged();
    const sent = signalsSent(cleanups);
    await reversal(c, 1, a.id, 1);
    await reversal(c, 2, a.id, 2);
    // The second try starts once the first has ended, which the daemon's limit asked for: SIGTERM ends the program, so no SIGKILL is waited for.
    await c.until(() => (started().length === 2 ? true : undefined));
    expect(sent.signals()).toEqual(["SIGTERM"]);
    expect(said).toEqual(["the person's word was not committed: git commit did not end in 2 seconds and was ended"]);
    await d.close();
    await gone(started);
    expect(commitsIn(a.worktree)).toBe(1);
    expect(locked(a.worktree)).toBe(false);
  });

  it("ends at its close a commit under way whose signing program never ends, after the close's wait and under the default limit: the close resolves within the wait and the grace, the record holds the reversal and is not staged, no `index.lock` stands, the program's process is gone, and the log holds nothing", async () => {
    const WAIT_MS = 500;
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["Closing on a signer"]), { commitCloseWaitMs: WAIT_MS });
    const a = workItems[0]!;
    const directory = withDirectory(a);
    d.decided(a.id, DEFAULT);
    const started = signer(made, never(made));
    const stood = status(a.worktree);
    const said = logged();
    await reversal(c, 1, a.id, 1);
    await c.until(() => (started().length === 1 ? true : undefined));
    const sent = signalsSent(cleanups);
    const from = Date.now();
    await d.close();
    const took = Date.now() - from;
    // The close's one timer of the wait.
    expect(took).toBeGreaterThanOrEqual(leastSpan(WAIT_MS));
    // The close ends the commit as soon as its wait has run out, and SIGTERM ends the program, so it waits for no SIGKILL.
    expect([sent.signals(), sent.waitedBefore()]).toEqual([["SIGTERM"], [WAIT_MS]]);
    await gone(started);
    expect(recordIn(directory)?.decisions[0]?.state).toEqual({ is: "reversed", message: "Not 1." });
    expect(status(a.worktree)).toEqual(stood);
    expect(locked(a.worktree)).toBe(false);
    expect(commitsIn(a.worktree)).toBe(1);
    expect(said).toEqual([]);
  });

  it("commits at a daemon's start a word whose commit failed before the last daemon closed: once git signs no more, a new daemon on the same run folder commits it when a client connects, with the subject of what is owed", async () => {
    const { d, c, made, runDir, workItems } = await withStoredWorkItems(stored(["Restarted"]));
    const a = workItems[0]!;
    withDirectory(a);
    d.decided(a.id, DEFAULT);
    const signsNoMore = signsThrough(made.repo, "exit 1");
    const said = logged();
    await reversal(c, 1, a.id, 1);
    await c.until(() => (said.length === 1 ? true : undefined));
    await d.close();
    signsNoMore();
    expect(commitsIn(a.worktree)).toBe(1);
    // The new daemon's pass over the owed words comes as often as the other cases' (`QUICK`), so the case waits on the commit and not on the pass's interval.
    const { url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, wordPassMs: QUICK.wordPassMs });
    await (await client(url)).message("ready");
    await until(() => (commitsIn(a.worktree) === 2 ? true : undefined), "the commit of the word that failed before", { read: () => commitsIn(a.worktree) });
    expect(newest(a.worktree)).toEqual({ subject: "chore: record the person's reversal of decision 1", body: "AICD-Routing: 1-item", by: WHO, paths: [RECORD] });
  });

  it("commits nothing for the blocks a stage wrote: a record no commit holds, with a decision that stands `decided` and a question that stands `open`, is read at each interval, git is never asked for its committed text, no `git add` runs, no commit is made and `wordOwed` is null", async () => {
    const { d, c, made, workItems } = await withStoredWorkItems(stored(["A stage's blocks"]), { ...QUICK, commitPollMs: 30 });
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
