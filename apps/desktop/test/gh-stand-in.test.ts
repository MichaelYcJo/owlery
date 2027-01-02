// layer: process
// The stand-in for `gh` the chain's cases make (`test/chain-run.ts#ghStandIn`).
// A call waits at its lock while another call holds it, and a case can end and
// remove its folder while a call of its daemon still waits there. The cases of
// the lock run the stand-in as the daemon runs `gh pr view`, with a `sleep`
// first on its `PATH` that notes its first run: before it holds the lock, the
// stand-in runs `sleep` only in the lock's wait, so the note says the call
// waits there. Two cases end a call by the daemon's close, one after its `mkdir`
// made the lock and one while it waits at the lock another call holds. Two more
// cases run it as the daemon reads a failed check's output and as the merge reads the rules, the runs, the base's tip and the
// reviews, and one as the daemon reads an issue a build waits for. Two more run it as a call takes its answer: the call that the count
// names keeps the answer that stood then, and a held call answers as the
// answer stands at its release. Four more hold what a call notes: its body
// stands once `calls` lists it, and a call that the daemon's close ends before
// its count leaves its body and its held mark to no later call, and removes no
// note of a call `calls` lists. Two more hold a call between the write of its
// number and its count's rename, with an `mv` first on its `PATH`: `calls`
// then lists the calls counted before it, whole, `heldBy` names no process id
// for the call, and the daemon's close there leaves the call counted. One more
// reads `heldBy` and `waits` by the number `calls` gives a call, where a read
// of the draft releases took the stand-in's first number. The last three end
// a call after its count, with an `rmdir` first on its `PATH`, and the last
// with an `mv` too: the call keeps its notes, renames its count and lets the
// lock go once, and removes no lock a later call holds. Three more hold whose
// head a read of a pull request answers, that no folder decides it, and that
// the stand-in refuses what it cannot be sure of. Two more hold the
// same of the stand-ins of `bring-up-world.ts` and `watch-merge-cases.ts`.
import { type ChildProcess, execFile, spawn } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
import { VIEW_FIELDS } from "../src/daemon/github";
import { issueDoneArgs } from "../src/daemon/issue-done";
import { reviewsArgs } from "../src/daemon/merge-reviews";
import { turnGh } from "./bring-up-world";
import { bareRemote, callKind, type GhStandIn, ghStandIn, NO_REVIEWS, OPEN_ISSUE, PULL_REQUEST_URL } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { until } from "./waits";
import { mergeGh } from "./watch-merge-cases";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** How a call of the stand-in ended: its exit code and what it printed on each stream. */
interface Ended {
  code: number | null;
  out: string;
  err: string;
}

/** The stand-in in a temporary repository, told that pull request #1 has the main checkout's head, for the cases whose subject is not whose head a read answers. */
function toldGh(made: { repo: string; base: string }): GhStandIn {
  const gh = ghStandIn(cleanups, made.base);
  gh.pullRequestOf(1, made.repo);
  return gh;
}

/**
 * A stand-in for `gh` in a temporary repository with its lock standing, as a
 * call that holds it leaves it, and a call of `gh pr view` with the arguments
 * the daemon gives it (`src/daemon/github.ts`), which the case has read waits
 * at the lock. The case's cleanup stops the call by its process id, where it
 * still runs, and waits for it to end before anything is removed.
 */
async function waitingCall(): Promise<{ folder: string; repo: string; gh: ReturnType<typeof ghStandIn>; call: ChildProcess; ended: Promise<Ended> }> {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const gh = toldGh(made);
  const folder = dirname(gh.gh[0]);
  mkdirSync(join(folder, "lock"));
  const bin = join(made.base, "bin");
  const waits = join(bin, "waits");
  mkdirSync(bin);
  standIn(join(bin, "sleep"), `touch '${waits}'\nexec /bin/sleep "$@"`);
  const call = spawn(gh.gh[0], ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], { cwd: made.repo, env: { ...process.env, PATH: `${bin}:${process.env.PATH ?? ""}` } });
  let out = "";
  let err = "";
  call.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
  call.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
  const ended = new Promise<Ended>((resolve) => call.on("close", (code) => resolve({ code, out, err })));
  cleanups.push(async () => {
    if (call.exitCode === null && call.signalCode === null) {
      call.kill("SIGKILL");
      await ended;
    }
  });
  await until(() => (existsSync(waits) ? true : undefined), "the stand-in's mark that its call waits");
  return { folder, repo: made.repo, gh, call, ended };
}

/**
 * Starts a call of `gh` with the arguments given, with `bin` first on its `PATH` where given, and gives how it ends. A call started
 * `detached` leads its own process group, as the daemon's calls do, so the case can end it and what it runs with one signal.
 */
function startedCall(gh: Pick<GhStandIn, "gh">, repo: string, args: string[], bin?: string, detached = false): { ended: Promise<Ended>; call: ChildProcess } {
  const call = spawn(gh.gh[0], args, { cwd: repo, detached, env: { ...process.env, PATH: `${bin === undefined ? "" : `${bin}:`}${process.env.PATH ?? ""}` } });
  let out = "";
  let err = "";
  call.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
  call.stderr.on("data", (chunk: Buffer) => (err += chunk.toString()));
  const ended = new Promise<Ended>((resolve) => call.on("close", (code) => resolve({ code, out, err })));
  cleanups.push(async () => {
    if (call.exitCode === null && call.signalCode === null) {
      call.kill("SIGKILL");
      await ended;
    }
  });
  return { ended, call };
}

/** Starts a call of `gh pr view` as the daemon gives it, with `bin` first on its `PATH` where given, and gives how it ends. */
function startedView(gh: ReturnType<typeof ghStandIn>, repo: string, bin?: string): Promise<Ended> {
  return startedCall(gh, repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin).ended;
}

/** The number, the address and the head that a call of `gh pr view` of the address prints, started in the folder. */
async function viewed(gh: Pick<GhStandIn, "gh">, from: string, url: string): Promise<unknown[]> {
  const { code, out, err } = await startedCall(gh, from, ["pr", "view", url, "--json", VIEW_FIELDS]).ended;
  if (code !== 0) return [code, err];
  const { number, url: address, headRefOid } = JSON.parse(out) as Record<string, unknown>;
  return [number, address, headRefOid];
}

/** Ends a call started `detached` as the daemon's close does, with SIGTERM to its process group, and waits for it to end. */
async function endedByClose(started: { ended: Promise<Ended>; call: ChildProcess }): Promise<Ended> {
  signalledByClose(started.call);
  return started.ended;
}

/** Sends SIGTERM to the process group of a call started `detached`, as the daemon's close does. */
function signalledByClose(call: ChildProcess): void {
  const { pid } = call;
  // A call whose spawn failed has no process id, and the group of 0 is the case's own.
  if (pid === undefined) throw new Error("the call to end has no process id: its spawn failed");
  process.kill(-pid, "SIGTERM");
}

describe("the stand-in for gh", () => {
  /** A worktree of the repository at a commit of its own, in a folder of this name, added with the arguments given. */
  const worktreeOf = (made: { repo: string; base: string }, name: string, ...added: string[]): string => {
    const at = join(made.base, name);
    git(made.repo, "worktree", "add", "--quiet", ...added, at);
    git(at, "-c", "commit.gpgsign=false", "commit", "--quiet", "--allow-empty", "-m", name);
    return at;
  };
  const SECOND_URL = PULL_REQUEST_URL.replace(/1$/u, "2");
  const THIRD_URL = PULL_REQUEST_URL.replace(/1$/u, "3");

  it("answers a read of a pull request with the head of the worktree the case told it, of the branch it was opened of, or of the work item that was the only one at its first read, whichever folder the call starts in, and with the head it last had once that is gone (#2201)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    const first = worktreeOf(made, "first", "-b", "first");
    // A worktree on no branch, as one Owlery makes for a step of its own, is no work item's.
    const step = worktreeOf(made, "step", "--detach");
    for (const from of [made.repo, first, step]) expect(await viewed(gh, from, PULL_REQUEST_URL), from).toEqual([1, PULL_REQUEST_URL, head(first)]);
    const second = worktreeOf(made, "second", "-b", "second");
    const third = worktreeOf(made, "third", "-b", "third");
    gh.pullRequestOf(2, second);
    // The numbers of the two others are taken, so the one opened now is the third.
    expect((await startedCall(gh, made.repo, ["pr", "create", "--head", "third", "--title", "t"]).ended).out).toBe(`${THIRD_URL}\n`);
    const read = async (from: string) => [await viewed(gh, from, PULL_REQUEST_URL), await viewed(gh, from, SECOND_URL), await viewed(gh, from, THIRD_URL)];
    const heads = [[1, PULL_REQUEST_URL, head(first)], [2, SECOND_URL, head(second)], [3, THIRD_URL, head(third)]];
    for (const from of [made.repo, first, second]) expect(await read(from), from).toEqual(heads);
    for (const [name, at] of [["first", first], ["third", third]] as const) {
      git(made.repo, "worktree", "remove", at);
      git(made.repo, "branch", "--quiet", "-D", name);
    }
    expect(await read(made.repo)).toEqual(heads);
  });

  it.each([
    ["the worktree the case told is gone before any read", (gh: GhStandIn, made: { repo: string; base: string }) => {
      const first = worktreeOf(made, "first", "-b", "first");
      gh.pullRequestOf(1, first);
      worktreeOf(made, "second", "-b", "second");
      git(made.repo, "worktree", "remove", first);
    }],
    ["two worktrees stand on a branch and the case told neither", (_: GhStandIn, made: { repo: string; base: string }) => ["first", "second"].forEach((name) => worktreeOf(made, name, "-b", name))],
    ["the only linked worktree stands on no branch", (_: GhStandIn, made: { repo: string; base: string }) => void worktreeOf(made, "step", "--detach")],
    ["no worktree is linked", () => undefined],
  ])("fails a read of a pull request, and the case, where %s (#2201)", async (_, before) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn([], made.base);
    before(gh, made);
    expect(await viewed(gh, made.repo, PULL_REQUEST_URL)).toEqual([97, `the stand-in for gh is not told whose pull request ${PULL_REQUEST_URL} is\n`]);
    expect(() => gh.calls()).toThrow(`gh was asked for ${PULL_REQUEST_URL}, and the stand-in knows no head of it`);
  });

  it.each([
    ["of a work item brought up to its base", turnGh, "turn-gh", (name: string, number: number): [string, string] => [`pr-${name}`, String(number)]],
    ["of a merge a person gave Owlery", mergeGh, "merge-gh", (_: string, number: number, at: string): [string, string] => [`of-${String(number)}`, at]],
  ] as const)("answers from the stand-in %s with the head a pull request last had once its worktree is not to be read, and refuses the read, and fails the case, where no read came before (#2201)", async (_, of, folder, telling) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    bareRemote(made.base, made.repo);
    // The remote holds the main checkout's branch too, whose head is another's.
    git(made.repo, "push", "--quiet", "origin", "HEAD");
    const gh = of([], made.base);
    const told = (name: string, number: number): string => {
      const at = worktreeOf(made, name, "-b", name);
      git(at, "push", "--quiet", "origin", "HEAD");
      const [file, text] = telling(name, number, at);
      writeFileSync(join(made.base, folder, file), text);
      return at;
    };
    const first = told("first", 1);
    const had = [1, PULL_REQUEST_URL, head(first)];
    expect(await viewed(gh, made.repo, PULL_REQUEST_URL)).toEqual(had);
    // Git reads nothing in the folder, and then the folder is gone.
    writeFileSync(join(first, ".git"), "gitdir: nowhere\n");
    expect(await viewed(gh, made.repo, PULL_REQUEST_URL)).toEqual(had);
    rmSync(first, { recursive: true });
    expect(await viewed(gh, made.repo, PULL_REQUEST_URL)).toEqual(had);
    expect(() => gh.calls()).not.toThrow();
    rmSync(told("second", 2), { recursive: true });
    expect(await viewed(gh, made.repo, SECOND_URL)).toEqual([97, `the stand-in for gh is not told whose pull request ${SECOND_URL} is\n`]);
    expect(() => gh.calls()).toThrow(`gh was asked for ${SECOND_URL}, and the stand-in knows no head of it`);
  });

  it("refuses, in the stand-in of a work item brought up to its base, the merge of a pull request whose worktree is gone, and the list of a branch whose head it never read and cannot read (#2201)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const remote = bareRemote(made.base, made.repo);
    const gh = turnGh([], made.base);
    const [first, second] = [worktreeOf(made, "first", "-b", "first"), worktreeOf(made, "second", "-b", "second")];
    for (const [name, number] of [["first", "1"], ["second", "2"]] as const) writeFileSync(join(made.base, "turn-gh", `pr-${name}`), number);
    rmSync(first, { recursive: true });
    writeFileSync(join(second, ".git"), "gitdir: nowhere\n");
    const asked = async (...args: string[]) => {
      const { code, err } = await startedCall(gh, made.repo, args).ended;
      // Git's own words of the folder it cannot read stand before the refusal.
      return [code, err.trim().split("\n").at(-1)];
    };
    expect(await asked("pr", "merge", PULL_REQUEST_URL, "--merge")).toEqual([97, `the stand-in for gh is not told whose pull request ${PULL_REQUEST_URL} is`]);
    expect(git(remote, "for-each-ref").trim()).toBe("");
    expect(await asked("pr", "list", "--head", "second", "--state", "open")).toEqual([97, "the stand-in for gh is not told whose pull request #2 is"]);
  });

  it("refuses to be told that a pull request is a second work item's, whether the case told it of the first or `pr create` opened it there (#2201)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    const [first, second] = [worktreeOf(made, "first", "-b", "first"), worktreeOf(made, "second", "-b", "second")];
    gh.pullRequestOf(1, first);
    gh.pullRequestOf(1, first);
    expect(() => gh.pullRequestOf(1, second)).toThrow(`pull request #1 is ${first}'s already`);
    await startedCall(gh, made.repo, ["pr", "create", "--head", "second", "--title", "t"]).ended;
    expect(() => gh.pullRequestOf(2, first)).toThrow("pull request #2 is second's already");
  });

  it("ends a call that waits at its lock once its folder is removed, with an exit code other than 0 and nothing printed", async () => {
    const { folder, ended } = await waitingCall();
    // The folder goes in one step, its lock with it, so the call cannot take the lock between the removal of the lock and that of the folder.
    const gone = `${folder}-gone`;
    renameSync(folder, gone);
    removeFolder(gone);
    let how: Ended | undefined;
    void ended.then((end) => (how = end));
    const { code, out, err } = await until(() => how, "the end of the call whose folder went");
    expect(code).not.toBe(0);
    expect(code).not.toBeNull();
    expect([out, err]).toEqual(["", ""]);
  });

  it("lets the lock go and ends the call with 143 when the daemon's close ends the call after its `mkdir` made the lock, so a later call takes it", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    // The call's `mkdir` makes the lock and waits at a mark, so the close ends the call between its `mkdir` and the trap that lets the lock go.
    standIn(join(bin, "mkdir"), `/bin/mkdir "$@"; touch '${bin}/arrived'; while [ ! -e '${bin}/released' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done`);
    const started = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    // The call's cleanup ends the stand-in and not its `mkdir`, which holds the call's output open, so a case that fails lets the `mkdir` end first.
    cleanups.push(() => writeFileSync(join(bin, "released"), ""));
    await until(() => (existsSync(join(bin, "arrived")) ? true : undefined), "the call after its `mkdir` made the lock");
    signalledByClose(started.call);
    writeFileSync(join(bin, "released"), "");
    expect((await started.ended).code).toBe(143);
    // A call ended before its trap stands is counted by no one.
    expect([existsSync(lock), gh.calls().length]).toEqual([false, 0]);
    expect(await startedView(gh, made.repo)).toMatchObject({ code: 0 });
  });

  it("ends a call that waits at a lock another call holds with 143 when the daemon's close ends it, and leaves the lock it did not take", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    mkdirSync(lock);
    const bin = join(made.base, "bin");
    const waits = join(bin, "waits");
    mkdirSync(bin);
    standIn(join(bin, "sleep"), `touch '${waits}'\nexec /bin/sleep "$@"`);
    const started = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    await until(() => (existsSync(waits) ? true : undefined), "the stand-in's mark that its call waits");
    expect((await endedByClose(started)).code).toBe(143);
    expect([existsSync(lock), gh.calls().length]).toEqual([true, 0]);
  });

  it("keeps a call waiting at its lock while its folder stands, noting no call, and the call then takes its number and answers `pr view` once the lock is gone", async () => {
    const { folder, repo, gh, call, ended } = await waitingCall();
    expect([call.exitCode, call.signalCode]).toEqual([null, null]);
    expect(gh.calls()).toEqual([]);
    rmSync(join(folder, "lock"), { recursive: true });
    const head = git(repo, "rev-parse", "HEAD").trim();
    expect(await ended).toEqual({
      code: 0,
      out: `{"number":1,"url":"${PULL_REQUEST_URL}","state":"OPEN","isDraft":false,"headRefOid":"${head}","baseRefName":"main","mergedAt":null,"statusCheckRollup":[]}\n`,
      err: "",
    });
    expect(gh.calls()).toEqual([["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS]]);
  });

  it("answers the list of merged pull requests apart from the list of open ones: with none where the case set no answer, and with that kind's answer alone (#1899)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const run = (args: string[]): Promise<string> => new Promise((resolve, reject) => execFile(gh.gh[0], args, { cwd: made.repo }, (error, stdout) => (error ? reject(error) : resolve(stdout))));
    const lists = ["open", "merged"].map((state) => ["pr", "list", "--head", "feature", "--state", state, "--json", "number"]);
    expect(lists.map(callKind)).toEqual(["list", "merged"]);
    const both = async (): Promise<string[]> => [await run(lists[0] ?? []), await run(lists[1] ?? [])];
    expect(await both()).toEqual(["[]\n", "[]\n"]);
    gh.answer("merged", { out: "merged ones" });
    expect(await both()).toEqual(["[]\n", "merged ones"]);
    gh.answer("list", { out: "open ones" });
    expect(await both()).toEqual(["open ones", "merged ones"]);
  });

  it("answers the reads of a failed check's output where the case set no answer, with no check run, no annotation, no status and an empty log, keys each by its kind, and lists each among the calls", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const head = "a".repeat(40);
    const reads = [
      ["api", `repos/owner/project/commits/${head}/check-runs?check_name=app&per_page=100`, "--hostname", "github.com"],
      ["api", "repos/owner/project/check-runs/21/annotations?per_page=100", "--hostname", "github.com"],
      ["api", `repos/owner/project/commits/${head}/status?per_page=100`, "--hostname", "github.com"],
      ["run", "view", "--job", "21", "--log-failed", "--repo", "github.com/owner/project"],
    ];
    expect(reads.map(callKind)).toEqual(["checks", "annotations", "status", "log"]);
    const run = (args: string[]): Promise<Ended> =>
      new Promise((resolve) => {
        const call = spawn(gh.gh[0], args, { cwd: made.repo });
        let out = "";
        call.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
        call.on("close", (code) => resolve({ code, out, err: "" }));
      });
    const answers = [];
    for (const args of reads) answers.push(await run(args));
    expect(answers.map(({ code, out }) => [code, out])).toEqual([
      [0, '{"total_count":0,"check_runs":[]}\n'],
      [0, "[]\n"],
      [0, '{"state":"pending","statuses":[]}\n'],
      [0, ""],
    ]);
    gh.answer("log", { out: "FAIL\n" });
    gh.answer("checks", { exit: 1 });
    expect((await run(reads[3] ?? [])).out).toBe("FAIL\n");
    expect((await run(reads[0] ?? [])).code).toBe(1);
    expect(gh.calls()).toEqual([...reads, reads[3], reads[0]]);
    expect([["api", "graphql"], ["api", "repos/owner/project/pulls"], ["api", "repos/owner/project/check-runs/21"], ["run", "list"], ["pr", "repo"]].map(callKind)).toEqual([null, null, null, null, null]);
  });

  it("answers the reads a merge takes where the case set no answer, with no rule, no workflow run, the head at the base's tip and no review, keys each by its kind, answers a read as the case set it, and lists the read of the workflow runs apart from the calls (#2128)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const head = "a".repeat(40);
    const reads = [
      ["api", "repos/{owner}/{repo}/rules/branches/release/x"],
      ["api", `repos/{owner}/{repo}/actions/runs?head_sha=${head}&per_page=100`],
      ["api", `repos/{owner}/{repo}/compare/release/x...${head}`],
      ["api", "graphql", ...reviewsArgs(PULL_REQUEST_URL, 1, null)],
    ];
    expect(reads.map(callKind)).toEqual(["rules", "runs", "compare", "reviews"]);
    const run = (args: string[]): Promise<string> =>
      new Promise((resolve) => {
        const call = spawn(gh.gh[0], args, { cwd: made.repo });
        let out = "";
        call.stdout.on("data", (chunk: Buffer) => (out += chunk.toString()));
        call.on("close", () => resolve(out));
      });
    const answers = [];
    for (const args of reads) answers.push(await run(args));
    expect(answers).toEqual(["[]\n", '{"total_count":0,"workflow_runs":[]}\n', '{"behind_by":0}\n', `${NO_REVIEWS}\n`]);
    gh.answer("compare", { out: '{"behind_by":3}' });
    gh.answer("reviews", { out: "{}" });
    expect([await run(reads[2] ?? []), await run(reads[3] ?? [])]).toEqual(['{"behind_by":3}', "{}"]);
    expect([gh.calls(), gh.runReads()]).toEqual([[reads[0], reads[2], reads[3], reads[2], reads[3]], [reads[1]]]);
  });

  it("answers the read of an issue a build waits for with an open one that nothing closes where the case set no answer, then as the case set it, and lists it apart from the calls (#2017)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const read = ["api", "graphql", ...issueDoneArgs(7, null)];
    expect((await startedCall(gh, made.repo, read).ended).out).toBe(`${OPEN_ISSUE}\n`);
    gh.answer("issue", { out: "{}" });
    expect((await startedCall(gh, made.repo, read).ended).out).toBe("{}");
    expect([gh.calls(), gh.issueReads(), callKind(read)]).toEqual([[], [read, read], null]);
  });

  it("refuses with exit 97 a gh api of a path that is none of the reads of a failed check's output and of a merge, and its list of calls then throws", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    // The stand-in's own check of its calls would fail this case's cleanup, so it is kept apart and never run.
    const gh = ghStandIn([], made.base);
    const code = await new Promise<number | null>((resolve) => spawn(gh.gh[0], ["api", "repos/owner/project/check-runs/21"], { cwd: made.repo }).on("close", resolve));
    expect(code).toBe(97);
    expect(() => gh.calls()).toThrow("gh was called with api repos/owner/project/check-runs/21, which is none of pr list, pr create, pr edit, pr view, pr merge, repo view, run view, the gh api of a commit's check runs or statuses or of a check run's annotations, the gh api of a branch's rules or of a commit's comparison with a branch, and the gh api graphql of a pull request's reviews");
  });

  it("answers a call that the count names with the answer that stood then, whole, when the case sets the next answer once `calls` lists it, and the next call with the next answer", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    // The call's first `cat` of a file named `seconds` waits at a mark. The stand-in reads that file once the call has its answer, so the call stands between its count and its answer's end, or after it, which the case reads from the mark.
    const bin = join(made.base, "bin");
    const arrived = join(bin, "arrived");
    const released = join(bin, "released");
    mkdirSync(bin);
    standIn(join(bin, "cat"), `case "$*" in *seconds) touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done ;; esac\nexec /bin/cat "$@"`);
    gh.answer("view", { out: "first\n", err: "warned\n", seconds: 0, exit: 3 });
    const first = startedView(gh, made.repo, bin);
    await until(() => (existsSync(arrived) && gh.calls().length === 1 ? true : undefined), "the call counted and at its answer's `seconds`");
    gh.answer("view", { out: "second\n" });
    writeFileSync(released, "");
    expect(await first).toEqual({ code: 3, out: "first\n", err: "warned\n" });
    expect(await startedView(gh, made.repo, bin)).toEqual({ code: 0, out: "second\n", err: "" });
  });

  it("answers a call that a held answer holds as the answer stands at its release, and notes its process id once `calls` lists it", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    gh.answer("view", { held: true, out: "before\n" });
    const held = startedView(gh, made.repo);
    await until(() => (gh.calls().length === 1 && gh.heldBy(1) !== null ? true : undefined), "the held call counted and its process id noted");
    gh.answer("view", { out: "after\n", exit: 2 });
    gh.release("view");
    expect(await held).toEqual({ code: 2, out: "after\n", err: "" });
  });

  it("lists a call only once the text of its `--body-file` stands", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    // The call's `cat` of the body file copies it and then waits at a mark, so the call stands inside its copy of the body.
    const bin = join(made.base, "bin");
    const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
    mkdirSync(bin);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The body.\n");
    standIn(join(bin, "cat"), `case "$*" in *note.md) /bin/cat "$@"; touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; exit 0 ;; esac\nexec /bin/cat "$@"`);
    const edit = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], bin);
    await until(() => (existsSync(arrived) ? true : undefined), "the call in its copy of the body");
    expect(gh.calls()).toEqual([]);
    writeFileSync(released, "");
    await until(() => (gh.calls().length === 1 ? true : undefined), "the call counted");
    expect(gh.bodies()).toEqual(["The body.\n"]);
    await edit.ended;
  });

  it("leaves no body to the next call when the daemon's close ends a call after its copy of its body and before its count", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const bin = join(made.base, "bin");
    const arrived = join(bin, "arrived");
    mkdirSync(bin);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The ended call's body.\n");
    standIn(join(bin, "cat"), `case "$*" in *note.md) /bin/cat "$@"; touch '${arrived}'; while [ -e '${bin}' ]; do /bin/sleep 0.02; done; exit 0 ;; esac\nexec /bin/cat "$@"`);
    const edit = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], bin, true);
    await until(() => (existsSync(arrived) ? true : undefined), "the call in its copy of the body");
    expect((await endedByClose(edit)).code).toBe(143);
    expect(await startedView(gh, made.repo)).toMatchObject({ code: 0 });
    // The next call takes the ended call's number, and names no body file.
    expect(gh.calls()).toEqual([["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS]]);
    expect(gh.bodies()).toEqual([null]);
  });

  it("holds the next call of a kind when the daemon's close ends a call after it took the held mark and before its count, as the held call that was meant", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const bin = join(made.base, "bin");
    const arrived = join(bin, "arrived");
    mkdirSync(bin);
    // The call's `touch` of the held mark makes it and then waits, so the call stands between its mark and its count.
    standIn(join(bin, "touch"), `case "$*" in *held-taken) /usr/bin/touch "$@"; /usr/bin/touch '${arrived}'; while [ -e '${bin}' ]; do /bin/sleep 0.02; done; exit 0 ;; esac\nexec /usr/bin/touch "$@"`);
    gh.answer("view", { held: true, out: "held\n" });
    const first = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    await until(() => (existsSync(arrived) ? true : undefined), "the call at its held mark");
    expect((await endedByClose(first)).code).toBe(143);
    const second = startedView(gh, made.repo);
    await until(() => (gh.calls().length === 1 && gh.heldBy(1) !== null ? true : undefined), "the next call counted and held");
    gh.release("view");
    expect(await second).toEqual({ code: 0, out: "held\n", err: "" });
  });

  it("keeps the body and held process id of a call `calls` lists when the daemon's close ends a later call where it reads the count", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const folder = dirname(gh.gh[0]);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The counted call's body.\n");
    gh.answer("edit", { held: true });
    const first = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note]);
    cleanups.push(() => gh.release("edit"));
    await until(() => (gh.calls().length === 1 && gh.heldBy(1) !== null ? true : undefined), "the first call counted and held");
    // The second call waits at the first process it runs once it holds the lock: a `cat` of the count where a process reads the count, and otherwise the `readlink` of its answer, after the count is read.
    const bin = join(made.base, "bin");
    const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
    mkdirSync(bin);
    const waits = `touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done`;
    standIn(join(bin, "cat"), `if [ "$1" = '${folder}/count' ]; then ${waits}; fi\nexec /bin/cat "$@"`);
    standIn(join(bin, "readlink"), `${waits}\nexec /usr/bin/readlink "$@"`);
    const second = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    // The call's cleanup ends the stand-in and not the process it waits in, which holds the call's output open, so a case that fails lets that process end first.
    cleanups.push(() => writeFileSync(released, ""));
    await until(() => (existsSync(arrived) ? true : undefined), "the second call holding the lock at the first process it runs");
    expect((await endedByClose(second)).code).toBe(143);
    expect([existsSync(join(folder, "lock")), gh.calls().length, gh.bodies(), gh.heldBy(1)]).toEqual([false, 1, ["The counted call's body.\n"], first.call.pid]);
    gh.release("edit");
    expect((await first.ended).code).toBe(0);
  });

  it("lists the call counted before it, whole, while a held call stands between the write of its number and its count's rename, and names no held process id for that call, and both calls and its process id once the rename ran", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const folder = dirname(gh.gh[0]);
    const view = ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS];
    const listing = ["pr", "list", "--head", "feature"];
    expect(await startedView(gh, made.repo)).toMatchObject({ code: 0 });
    const bin = join(made.base, "bin");
    const [arrived, released] = [join(bin, "arrived"), join(bin, "released")];
    mkdirSync(bin);
    // The call's `mv` waits at a mark before it renames, so the call stands with its number and its held process id written and its count not renamed yet.
    standIn(join(bin, "mv"), `touch '${arrived}'; while [ ! -e '${released}' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; exec /bin/mv "$@"`);
    gh.answer("list", { held: true });
    const list = startedCall(gh, made.repo, listing, bin);
    // The call's cleanup ends the stand-in and not its `mv`, which holds the call's output open, so a case that fails lets the `mv` end first.
    cleanups.push(() => writeFileSync(released, ""));
    cleanups.push(() => gh.release("list"));
    await until(() => (existsSync(arrived) ? true : undefined), "the call at its count's rename");
    expect(gh.calls()).toEqual([view]);
    // The call's held process id stands already, and the count does not name the call yet.
    expect([existsSync(join(folder, "held-2")), gh.heldBy(2)]).toEqual([true, null]);
    writeFileSync(released, "");
    await until(() => (gh.calls().length === 2 && gh.waits(2) ? true : undefined), "the call counted and waiting for its release");
    expect([gh.calls(), gh.heldBy(2)]).toEqual([[view, listing], list.call.pid]);
    gh.release("list");
    expect(await list.ended).toMatchObject({ code: 0 });
  });

  it("names a call's held process id and its wait by the call's number among the calls `calls` lists, and none for a number it lists no call at, where a read of the draft releases took the stand-in's first number", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    // The read of the draft releases is no call `calls` lists, so the held call it comes before is the first `calls` lists and the second the stand-in counts.
    expect((await startedCall(gh, made.repo, [...DRAFTS_ARGS]).ended).code).toBe(0);
    gh.answer("view", { held: true });
    const held = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS]);
    cleanups.push(() => gh.release("view"));
    await until(() => (gh.calls().length === 1 && gh.waits(1) ? true : undefined), "the held call counted and waiting for its release");
    expect([gh.heldBy(1), gh.waits(1), gh.heldBy(2), gh.waits(2)]).toEqual([held.call.pid, true, null, false]);
    gh.release("view");
    expect((await held.ended).code).toBe(0);
  });

  it("names the call in its count, keeps its body, lets the lock go and ends the call with 143 when the daemon's close ends the call at its count's rename", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    // The call's `mv` waits at a mark before it renames, so the call stands with its number written and its count not renamed yet.
    standIn(join(bin, "mv"), `touch '${bin}/arrived'; while [ ! -e '${bin}/released' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; exec /bin/mv "$@"`);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The counted call's body.\n");
    const started = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], bin, true);
    // The call's cleanup ends the stand-in and not its `mv`, which holds the call's output open, so a case that fails lets the `mv` end first.
    cleanups.push(() => writeFileSync(join(bin, "released"), ""));
    await until(() => (existsSync(join(bin, "arrived")) ? true : undefined), "the call at its count's rename");
    signalledByClose(started.call);
    writeFileSync(join(bin, "released"), "");
    expect((await started.ended).code).toBe(143);
    expect([existsSync(lock), gh.calls().length, gh.bodies()]).toEqual([false, 1, ["The counted call's body.\n"]]);
  });

  it("keeps a counted call's body and held process id, and the lock a later call holds, when the daemon's close ends the call after its `rmdir` let the lock go, and the call ends with 143 once its `rmdir` ends", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    const [early, late] = [join(made.base, "early"), join(made.base, "late")];
    mkdirSync(early);
    mkdirSync(late);
    // The first call's `rmdir` lets the lock go and then waits at a mark. The second call's waits at a mark before it lets the lock go, so the second call stands counted and holding the lock.
    standIn(join(early, "rmdir"), `/bin/rmdir "$@"; touch '${early}/arrived'; while [ ! -e '${early}/released' ] && [ -e '${early}' ]; do /bin/sleep 0.02; done`);
    standIn(join(late, "rmdir"), `touch '${late}/arrived'; while [ ! -e '${late}/released' ] && [ -e '${late}' ]; do /bin/sleep 0.02; done; exec /bin/rmdir "$@"`);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The counted call's body.\n");
    gh.answer("edit", { held: true });
    const first = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], early, true);
    // The call's cleanup ends the stand-in and not its `rmdir`, which holds the call's output open, so a case that fails lets each `rmdir` end first.
    cleanups.push(() => writeFileSync(join(early, "released"), ""));
    await until(() => (existsSync(join(early, "arrived")) ? true : undefined), "the first call after its `rmdir` let the lock go");
    expect([gh.calls().length, gh.bodies(), gh.heldBy(1)]).toEqual([1, ["The counted call's body.\n"], first.call.pid]);
    const second = startedView(gh, made.repo, late);
    cleanups.push(() => writeFileSync(join(late, "released"), ""));
    await until(() => (existsSync(join(late, "arrived")) ? true : undefined), "the second call counted and holding the lock");
    signalledByClose(first.call);
    writeFileSync(join(early, "released"), "");
    expect((await first.ended).code).toBe(143);
    expect([existsSync(lock), gh.bodies(), gh.heldBy(1)]).toEqual([true, ["The counted call's body.\n", null], first.call.pid]);
    writeFileSync(join(late, "released"), "");
    expect(await second).toMatchObject({ code: 0 });
    expect(existsSync(lock)).toBe(false);
  });

  it("lets the lock go, keeps a counted call's body and ends the call with 143 when the daemon's close ends the call after its count and before its `rmdir` lets the lock go", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    // The call's `rmdir` waits at a mark before it lets the lock go, so the call stands counted and holding the lock.
    standIn(join(bin, "rmdir"), `touch '${bin}/arrived'; while [ ! -e '${bin}/released' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done; exec /bin/rmdir "$@"`);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The counted call's body.\n");
    const started = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note], bin, true);
    // The call's cleanup ends the stand-in and not its `rmdir`, which holds the call's output open, so a case that fails lets the `rmdir` end first.
    cleanups.push(() => writeFileSync(join(bin, "released"), ""));
    await until(() => (existsSync(join(bin, "arrived")) ? true : undefined), "the call counted and in its `rmdir`");
    signalledByClose(started.call);
    writeFileSync(join(bin, "released"), "");
    expect((await started.ended).code).toBe(143);
    expect([existsSync(lock), gh.calls().length, gh.bodies()]).toEqual([false, 1, ["The counted call's body.\n"]]);
  });

  it("renames its count again, and lets the lock go again, where its `mv` or its `rmdir` ends with the code of a signal, as where the daemon's close ends the call's subshell before its command runs", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = toldGh(made);
    const lock = join(dirname(gh.gh[0]), "lock");
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    // The first `mv` and the first `rmdir` each change nothing and end with 143, the code of a process SIGTERM ended; the next of each does its work.
    standIn(join(bin, "mv"), `if [ ! -e '${bin}/mv-ended' ]; then touch '${bin}/mv-ended'; exit 143; fi\nexec /bin/mv "$@"`);
    standIn(join(bin, "rmdir"), `if [ ! -e '${bin}/rmdir-ended' ]; then touch '${bin}/rmdir-ended'; exit 143; fi\nexec /bin/rmdir "$@"`);
    expect(await startedView(gh, made.repo, bin)).toMatchObject({ code: 0 });
    expect([existsSync(join(bin, "mv-ended")), existsSync(join(bin, "rmdir-ended")), gh.calls().length, existsSync(lock)]).toEqual([true, true, 1, false]);
  });
});
