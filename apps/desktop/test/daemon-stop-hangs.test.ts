// layer: app
// A stop of the built daemon while a real git hangs, as on a folder that does
// not answer: the ignore file of the repository's configuration is a named
// pipe nobody writes to, so the `git check-ignore` of a push waits on it for
// good (issue #2156). A stand-in before the real git hangs where a case says
// which command does. A call that holds the daemon's thread is a git of a
// settle's plan, or a look at a pipe that stands where the daemon keeps a
// file. Each case starts the daemon by the app's own
// `ensureDaemon` and stops it by the app's own `stopDaemon` or by a signal,
// and starts the next one on the same run folder. The limit of the stop alone
// is `stop-limit.test.ts`'s, and what the daemon's close leaves of each act
// `daemon-stop-reads.test.ts`'s.
import { execFileSync } from "node:child_process";
import { closeSync, constants, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type Discovery, readDiscovery } from "../src/daemon/discovery";
import { ARCHIVES_FOLDER } from "../src/daemon/worktree-archive";
import { answers, ensureDaemon, stopDaemon } from "../src/main/daemon-client";
import { alive, untilGone } from "./built-app";
import { bareRemote } from "./chain-run";
import { archivePlanOf } from "./daemon-archive-cases";
import { cleanups, client, NONE_RUNNING } from "./daemon-run";
import { pushed } from "./hand-git-cases";
import { gitThat } from "./hanging-hook";
import { recordReading } from "./recorded-times";
import { branchedWorktree, commitFile, git, temporaryRepository, writeStore } from "./repositories";
import { runAppDist } from "./run-app";
import { CASE_MS, STATE_MS, until } from "./waits";

const daemonScript = (): string => join(runAppDist(), "daemon.js");
const shell = process.env.SHELL;

// `ensureDaemon` hands its daemon this process's environment, and the daemon asks the shell for the person's.
beforeAll(() => {
  process.env.SHELL = "/usr/bin/true";
});
afterAll(() => {
  if (shell === undefined) delete process.env.SHELL;
  else process.env.SHELL = shell;
});

/** The processes `parent` started that run now and whose command holds the words, by their ids. */
function childrenOf(parent: number, words: string): number[] {
  const lines = execFileSync("/bin/ps", ["-axo", "pid=,ppid=,command="], { encoding: "utf8" }).split("\n");
  return lines.flatMap((line) => {
    const [, pid, ppid, command = ""] = /^\s*(\d+)\s+(\d+)\s+(.*)$/u.exec(line) ?? [];
    return Number(ppid) === parent && command.includes(words) ? [Number(pid)] : [];
  });
}

/**
 * A work item with one commit in a repository with a bare remote, and the
 * built daemon on its run folder, started as the app starts it. `hangs` has
 * the repository name a pipe nobody writes to as its ignore file, and `runs`
 * has it name none again.
 */
async function pushing() {
  const made = temporaryRepository();
  const [runDir, pipe, pids] = [join(made.base, "run"), join(made.base, "ignores"), new Set<number>()];
  cleanups.push(async () => {
    for (const pid of pids) if (alive(pid)) process.kill(pid, "SIGKILL");
    await untilGone([...pids], STATE_MS);
    // A git no case noted that still reads the pipe is given its end here.
    try {
      closeSync(openSync(pipe, constants.O_WRONLY | constants.O_NONBLOCK));
    } catch {
      // Nobody reads the pipe.
    }
    made.remove();
  });
  mkdirSync(runDir);
  execFileSync("mkfifo", [pipe]);
  const origin = bareRemote(made.base, made.repo);
  const { repo: _repo, ...place } = await branchedWorktree({ folder: made.repo, title: "Pushed", root: made.root });
  const tip = commitFile(place.worktree, "pushed.txt");
  writeStore(runDir, made.repo, [{ id: 1, title: "Pushed", createdAt: 1, ...place }]);
  const started = async (): Promise<Discovery> => {
    const found = await ensureDaemon(runDir, daemonScript(), STATE_MS);
    pids.add(found.pid);
    return found;
  };
  return {
    runDir,
    tip,
    pids,
    started,
    hangs: () => git(made.repo, "config", "core.excludesFile", pipe),
    runs: () => git(made.repo, "config", "--unset", "core.excludesFile"),
    remote: () => git(origin, "for-each-ref", "--format=%(objectname) %(refname:short)").trim(),
    branch: place.branch,
    base: made.base,
    worktree: place.worktree,
    stopLines: () => readFileSync(join(runDir, "daemon.log"), "utf8").split("\n").filter((line) => line.startsWith("the stop of owlery daemon")),
  };
}

/** Presses the push of the work item and waits until the daemon's `git check-ignore` of it hangs, and gives the ids of every git the daemon has under way then. */
async function pushHangs(stood: Awaited<ReturnType<typeof pushing>>, daemon: Discovery): Promise<number[]> {
  const c = await client(`ws://127.0.0.1:${String(daemon.port)}`, daemon.token);
  await c.message("ready");
  stood.hangs();
  c.send({ type: "pushWorkItem", requestId: 1, workItemId: 1 });
  await until(() => childrenOf(daemon.pid, " check-ignore ")[0], "the push's `git check-ignore` under way");
  const gits = childrenOf(daemon.pid, "git ");
  for (const pid of gits) stood.pids.add(pid);
  return gits;
}

describe("a stop of the built daemon while a git of a push hangs", () => {
  it("ends the daemon before the stop's limit cuts it at the app's own stop, sends nothing, leaves no git, says in one line of the log what it ended, and leaves the folder to the next daemon, where the push goes through (S1, S5, S13, S15)", async () => {
    const stood = await pushing();
    const first = await stood.started();
    const gits = await pushHangs(stood, first);
    const began = performance.now();
    await stopDaemon(stood.runDir);
    recordReading("the milliseconds the app's stop of a daemon took whose git hung", performance.now() - began);
    expect(await untilGone(gits, STATE_MS)).toEqual([]);
    expect(stood.remote()).toBe("");
    const said = stood.stopLines();
    expect(said).toHaveLength(1);
    expect(said[0]).toMatch(new RegExp(`^the stop of owlery daemon ${String(first.pid)} ended (git [a-z-]+, )*git check-ignore(, git [a-z-]+)*, at \\S+Z$`, "u"));
    stood.runs();
    const next = await stood.started();
    expect(next.pid).not.toBe(first.pid);
    expect(await answers(next)).toBe(true);
    const c = await client(`ws://127.0.0.1:${String(next.port)}`, next.token);
    await c.message("ready");
    expect(await pushed(c, 1)).toMatchObject({ type: "pushed", commit: stood.tip });
    expect(stood.remote()).toBe(`${stood.tip} ${stood.branch}`);
  }, 2 * CASE_MS);

  it("leaves the folder to an app that opens while a signal's stop still waits for the git (S3, S16)", async () => {
    const stood = await pushing();
    const first = await stood.started();
    const gits = await pushHangs(stood, first);
    process.kill(first.pid, "SIGTERM");
    // The stop has begun once the run folder names no daemon.
    await until(() => readDiscovery(stood.runDir) === undefined || undefined, "the stop's removal of `daemon.json`");
    const began = performance.now();
    const next = await stood.started();
    recordReading("the milliseconds an app took to open that began during a stop whose git hung", performance.now() - began);
    expect(next.pid).not.toBe(first.pid);
    expect(alive(first.pid)).toBe(false);
    expect(await untilGone(gits, STATE_MS)).toEqual([]);
    expect(stood.stopLines()).toEqual([expect.not.stringContaining("was cut")]);
  }, 2 * CASE_MS);
});

describe("a stop of the built daemon over a git that no step of it waits for", () => {
  it("kills the first git of a settle's plan, which hangs, before the daemon is gone, and says so in the log", async () => {
    const stood = await pushing();
    const armed = join(stood.base, "armed");
    const path = process.env.PATH;
    const reads = gitThat(cleanups, stood.base, `[ "$*" = "rev-parse --is-inside-work-tree" ] && [ -e '${armed}' ]`, "hang");
    const first = await stood.started();
    process.env.PATH = path;
    const c = await client(`ws://127.0.0.1:${String(first.port)}`, first.token);
    await c.message("ready");
    writeFileSync(armed, "");
    c.send({ type: "planSettle", requestId: 1, id: 1 });
    await until(() => (reads.hung().length > 0 ? true : undefined), "the plan's first git, which hangs");
    await stopDaemon(stood.runDir);
    expect(await reads.ended()).toBe(1);
    expect(stood.stopLines()).toEqual([expect.stringMatching(new RegExp(`^the stop of owlery daemon ${String(first.pid)} ended (git [a-z-]+, )*git rev-parse(, git [a-z-]+)*, at \\S+Z$`, "u"))]);
  }, 2 * CASE_MS);
});

describe("a stop of the built daemon over what it cannot end by itself", () => {
  it("ends the process where a git of a settle's plan holds the daemon's thread once the stop began, with that git, says so in the log, and leaves the folder to the next daemon (S21, S22, S25)", async () => {
    const stood = await pushing();
    const [armed, stops] = [join(stood.base, "armed"), join(stood.runDir, "daemon.json")];
    const path = process.env.PATH;
    // The plan's first git, which the daemon waits for with its thread free, ends once the stop took `daemon.json` away. The next one reads the plan's commit, holds the thread (`src/daemon/settle.ts#git`) and never ends.
    const reads = gitThat(cleanups, stood.base, `[ -e '${armed}' ] && case "$*" in "rev-parse --is-inside-work-tree"|*"^{commit}") true ;; *) false ;; esac`, `[ "$2" != --is-inside-work-tree ] || { while [ -e '${stops}' ]; do sleep 0.05; done; exit 0; }`);
    const first = await stood.started();
    process.env.PATH = path;
    // The stop waits for the push that hangs, so the plan goes on to its next git before the stop is over.
    const gits = await pushHangs(stood, first);
    const c = await client(`ws://127.0.0.1:${String(first.port)}`, first.token);
    await c.message("ready");
    writeFileSync(armed, "");
    c.send({ type: "planSettle", requestId: 1, id: 1 });
    await until(() => childrenOf(first.pid, "--is-inside-work-tree")[0], "the plan's first git");
    const began = performance.now();
    await stopDaemon(stood.runDir);
    recordReading("the milliseconds the app's stop of a daemon took whose thread a git held", performance.now() - began);
    expect(alive(first.pid)).toBe(false);
    expect([await reads.ended(), await untilGone(gits, STATE_MS)]).toEqual([1, []]);
    // The stand-in has become the program that sleeps.
    expect(stood.stopLines()).toEqual([expect.stringMatching(new RegExp(`^the stop of owlery daemon ${String(first.pid)} was cut 1\\d\\.\\d s after it began, since a call held the daemon's thread, and ended (?=[^:]*\\bgit\\b)([\\w.-]+, )*sleep(, [\\w.-]+)*, at \\S+Z$`, "u"))]);
    const next = await stood.started();
    expect(await answers(next)).toBe(true);
  }, 2 * CASE_MS);

  it("ends the process at the stop's limit while an archive still writes its store, says so in the log, and the next daemon removes the half-written store and lists the work item as not archived, its folder standing (S8, S12, S15)", async () => {
    const stood = await pushing();
    writeFileSync(join(stood.worktree, "staged.txt"), "staged\n");
    git(stood.worktree, "add", "staged.txt");
    const path = process.env.PATH;
    const store = join(stood.runDir, ARCHIVES_FOLDER, "1");
    // The daemon writes the staged file itself once git printed it. A pipe nobody reads stands at its path in the store by then, so the write never ends, and no part of the daemon names it to the stop.
    gitThat(cleanups, stood.base, '[ "$1" = cat-file ] && [ "$2" = blob ]', `mkfifo '${join(store, "staged", "0")}'; exit 0`);
    const first = await stood.started();
    process.env.PATH = path;
    const c = await client(`ws://127.0.0.1:${String(first.port)}`, first.token);
    await c.message("ready");
    const plan = await archivePlanOf(c, 1);
    c.send({ type: "archiveWorkItem", requestId: 1, id: 1, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } });
    await until(() => (existsSync(join(store, "staged", "0")) ? true : undefined), "the staged file in the archive's store");
    await stopDaemon(stood.runDir);
    expect([alive(first.pid), existsSync(store)]).toEqual([false, true]);
    expect(stood.stopLines()).toEqual([expect.stringMatching(new RegExp(`^the stop of owlery daemon ${String(first.pid)} was cut 1\\d\\.\\d s after it began, with work it cannot name still under way, at \\S+Z$`, "u"))]);
    const next = await stood.started();
    const later = await client(`ws://127.0.0.1:${String(next.port)}`, next.token);
    expect(await later.message("ready")).toMatchObject({ workItems: [{ id: 1 }], archived: [] });
    await until(() => (existsSync(store) ? undefined : true), "the removal of the half-written store");
    expect(git(stood.worktree, "diff", "--cached", "--name-only")).toBe("staged.txt\n");
  }, 2 * CASE_MS);
});
