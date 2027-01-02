// layer: process
// The end of a process whose thread a call holds once its stop has begun
// (`src/daemon/held-stop.ts`), and what the process had started, listed and
// ended from outside that thread (`src/daemon/daemon-children.ts`). Each case
// of the first runs `held-stop-process.ts`, whose thread stands in the open of
// a named pipe nobody writes to. The built daemon held so is
// `daemon-stop-hangs.test.ts`'s, and what the second thread does with a
// reading that gives nothing `stop-limit.test.ts`'s.
import { execFileSync, spawn } from "node:child_process";
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { type DaemonChild, childrenOf, deletesFiles, endChildren } from "../src/daemon/daemon-children";
import { HELD_TIMES, type HeldTimes } from "../src/daemon/held-stop";
import type { HeldCase } from "./held-stop-process";
import { ownPath } from "./own-repository";
import { removeFolder } from "./remove-folder";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const made = (): string => mkdtempSync(join(tmpdir(), "owlery-held-stop-"));
const folder = (): string => {
  const base = made();
  cleanups.push(() => removeFolder(base));
  return base;
};

/** The two scripts the cases run, bundled once for the file. */
let [stops, thread] = ["", ""];
beforeAll(async () => {
  const base = made();
  [stops, thread] = [join(base, "held-stop-process.js"), join(base, "held-stop.js")];
  const entries = [[ownPath("apps/desktop/test/held-stop-process.ts", __filename), stops], [ownPath("apps/desktop/src/daemon/held-stop-main.ts", __filename), thread]] as const;
  for (const [entry, outfile] of entries) await build({ entryPoints: [entry], outfile, bundle: true, platform: "node", format: "cjs", logLevel: "error" });
  return () => removeFolder(base);
});

/** The thread's times of a case, short, whose latest one no case comes to where it names none. */
const SHORT: HeldTimes = { endMs: 600, stillMs: 500, deletedWaitMs: 400, latestMs: 60_000, lookMs: 50 };

/** Ends each process of the ids that still runs, at the case's end. */
const endsLater = (pids: () => readonly number[]): void => {
  cleanups.push(() => {
    for (const pid of pids()) if (runs(pid)) process.kill(pid, "SIGKILL");
  });
};

/** A program that does `body`, notes its id and sleeps, with that id once the file `noted` holds it. */
function sleeping(base: string, name: string, body = ":"): { file: string; noted: string; pid: () => number | undefined } {
  const [file, noted] = [join(base, name), join(base, `${name.replaceAll("/", "-")}.pid`)];
  standIn(file, `${body}\necho $$ > '${noted}.part'\nmv '${noted}.part' '${noted}'\nexec sleep 120`);
  const pid = (): number | undefined => (existsSync(noted) ? Number(readFileSync(noted, "utf8")) || undefined : undefined);
  endsLater(() => [pid()].flatMap((one) => one ?? []));
  return { file, noted, pid };
}

/** A process that stops as the case has it, with its output in a file as the daemon's log is. It runs in the folder `cwd`, where a removal's git starts. */
function stopping(base: string, given: Partial<HeldCase>, cwd = base) {
  const [pipe, log] = [join(base, "pipe"), join(base, "log")];
  execFileSync("mkfifo", [pipe]);
  const out = openSync(log, "a");
  const child = spawn(process.execPath, [stops, JSON.stringify({ thread, times: SHORT, programs: [], after: [], step: "holds", pipe, ...given } satisfies HeldCase)], { cwd, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: ["ignore", out, out] });
  closeSync(out);
  cleanups.push(() => void child.kill("SIGKILL"));
  let over = false;
  const ended = new Promise<[number | null, NodeJS.Signals | null]>((resolve) => child.once("exit", (code, signal) => ((over = true), resolve([code, signal]))));
  const lines = (): string[] => readFileSync(log, "utf8").split("\n").filter((line) => line !== "");
  return { child, ended, over: () => over, lines };
}

describe("a stop that began and whose thread a call then holds", () => {
  it("ends the process with what it had started, a program that ignores SIGTERM and one of a group a program leads among them, leaves a git that removes a worktree to itself, and names the programs alone in one line of the log (S21, S22, S25)", async () => {
    const base = folder();
    const inGroup = sleeping(base, "in-group");
    const leader = sleeping(base, "leader", `'${inGroup.file}' &`);
    const deaf = sleeping(base, "a-deaf-one", "trap '' TERM");
    const removes = join(base, "bin", "git");
    mkdirSync(join(base, "bin"));
    standIn(removes, `while [ -e "$0" ]; do sleep 0.05; done`);
    const programs = [{ file: leader.file, args: ["--title", "a secret"], leads: true }, { file: deaf.file, args: [], leads: false }, { file: removes, args: ["worktree", "remove", join(base, "a tree")], leads: true }];
    // The git runs on past the latest time, which ends the process beside it.
    const { ended, lines } = stopping(base, { programs, after: [inGroup, leader, deaf].map(({ noted }) => noted), times: { ...SHORT, latestMs: 1500 } });
    expect(await ended).toEqual([null, "SIGKILL"]);
    const [started = "", ...said] = lines();
    const [ledBy, deafOne, git] = started.split(" ").slice(1).map(Number) as [number, number, number];
    endsLater(() => [git]);
    expect([ledBy, deafOne]).toEqual([leader.pid(), deaf.pid()]);
    await until(() => ([inGroup.pid()!, ledBy, deafOne].some(runs) ? undefined : true), "the end of what the process had started");
    expect(runs(git)).toBe(true);
    // The system names a script by the shell or the program it became.
    expect(said).toEqual([expect.stringMatching(/^the stop of owlery daemon \d+ was cut \d+\.\d s after it began, since a call held the daemon's thread, and ended sleep, at \S+Z$/u)]);
  });

  it.each(["waits for a program, then ends", "waits for a program, then hangs"] as const)("leaves the end to the second thread where the end of what held the first lets that one run again, so a program that ignores SIGTERM goes too: %s", async (step) => {
    const base = folder();
    const deaf = sleeping(base, "a-deaf-one", "trap '' TERM");
    // The stop's own limit is long over once the first thread runs again.
    const { ended, lines } = stopping(base, { programs: [{ file: deaf.file, args: [], leads: false }], after: [deaf.noted], step, limitMs: SHORT.endMs / 2 });
    expect(await ended).toEqual([null, "SIGKILL"]);
    await until(() => (runs(deaf.pid()!) ? undefined : true), "the end of the program that ignores SIGTERM");
    expect(lines().slice(1)).toEqual([expect.stringMatching(/since a call held the daemon's thread, and ended sleep, at \S+Z$/u)]);
  });

  it("waits for a git that removes a worktree, and ends the process once that one has ended (S23)", async () => {
    const base = folder();
    const [go, removes] = [join(base, "go"), join(base, "git")];
    standIn(removes, `while [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
    const { ended, over, lines } = stopping(base, { programs: [{ file: removes, args: ["worktree", "remove", "x"], leads: true }] });
    const git = await until(() => Number(lines()[0]?.split(" ")[1]) || undefined, "the git that removes");
    endsLater(() => [git]);
    // A wait that measures time on purpose: the thread's end passes twice within it, and the process stands while git deletes.
    await pause(2 * SHORT.endMs, "the thread's end passed by a deletion");
    expect([over(), runs(git)]).toEqual([false, true]);
    writeFileSync(go, "");
    expect(await ended).toEqual([null, "SIGKILL"]);
    expect(lines().slice(1)).toEqual([expect.stringMatching(/since a call held the daemon's thread, at \S+Z$/u)]);
  });
});

describe("a stop that ends by itself beside the second thread", () => {
  it("keeps its exit code, and the thread writes nothing (S24)", async () => {
    const { ended, lines } = stopping(folder(), { step: "ends", times: HELD_TIMES });
    expect(await ended).toEqual([7, null]);
    expect(lines()).toEqual(["started "]);
  });

  it("stores what became of a worktree's removal that ended right before the second thread's end, and keeps its exit code, since its thread runs (S10, S24)", async () => {
    const base = folder();
    const [bin, taken] = [join(base, "bin"), join(base, "branch taken")];
    mkdirSync(bin);
    // The removal goes on past the stop's own limit and ends before the second thread's, and what follows it lasts past that one.
    standIn(join(bin, "git"), `case "$*" in "worktree remove "*) sleep 0.8 ;; "branch -D "*) sleep 1.5; echo > '${taken}' ;; esac`);
    const { ended, lines } = stopping(base, { step: "removes a worktree and its branch", bin, limitMs: 500, deletedWaitMs: 20_000, times: { ...SHORT, endMs: 1000, stillMs: HELD_TIMES.stillMs } });
    expect(await ended).toEqual([7, null]);
    expect([lines(), existsSync(taken)]).toEqual([["started ", "removed 0, taken 0"], true]);
  });

  it("is ended at the latest time where the git it waits for never ends, though its thread runs, and the log says what it waited for (S23, S25)", async () => {
    const base = folder();
    const bin = join(base, "bin");
    mkdirSync(bin);
    standIn(join(bin, "git"), `case "$*" in "worktree remove "*) while [ -e "$0" ]; do sleep 0.05; done ;; esac`);
    const { ended, lines } = stopping(base, { step: "removes a worktree and its branch", bin, limitMs: 500, times: { ...SHORT, stillMs: HELD_TIMES.stillMs, latestMs: 2500 } });
    expect(await ended).toEqual([null, "SIGKILL"]);
    expect(lines().slice(1)).toEqual([expect.stringMatching(/since the removal or the making of a worktree was not over, at \S+Z$/u)]);
  });

  it("starts no removal of a worktree where its limit comes while git is still asked for its configuration before one, and the log names that question (#314)", async () => {
    const { base, repo, remove } = temporaryRepository();
    cleanups.push(remove);
    // Git is asked first where the folder is a linked worktree.
    const [linked, bin, asked] = [join(base, "linked"), join(base, "bin"), join(base, "asked")];
    git(repo, "worktree", "add", "--quiet", linked);
    mkdirSync(bin);
    standIn(join(bin, "git"), `echo "$*" >> '${asked}'\ncase "$1" in config) while [ -e "$0" ]; do sleep 0.05; done ;; esac`);
    const { ended, lines } = stopping(base, { step: "removes a worktree and its branch", bin, limitMs: 500, times: { ...SHORT, stillMs: HELD_TIMES.stillMs } }, linked);
    expect(await ended).toEqual([null, "SIGKILL"]);
    expect(lines().slice(1)).toEqual([expect.stringMatching(/ was cut \d+\.\d s after it began, with git config still under way, at \S+Z$/u)]);
    // The process can be ended before the program noted what it was asked.
    expect(existsSync(asked) ? readFileSync(asked, "utf8") : "").not.toContain("worktree");
  });

  it("goes on where the thread cannot start, and the log says so with no path", async () => {
    const { ended, lines } = stopping(folder(), { step: "ends once a line is logged", thread: join(folder(), "none.js") });
    expect(await ended).toEqual([7, null]);
    expect(lines().slice(1)).toEqual([expect.stringMatching(/^the stop of owlery daemon \d+ has no second thread, so a call that holds the daemon's thread holds the stop \([A-Z_]+\), at \S+Z$/u)]);
  });
});

describe("what a process has started", () => {
  const starts = ({ file }: { file: string }): number => {
    const { pid } = spawn(file, [], { stdio: "ignore" });
    return pid!;
  };
  /** A program this process started, as the listing gives it. */
  const child = (pid: number, parent = process.pid): DaemonChild => ({ pid, parent, leads: false, name: "sleep", deletes: false });

  // This case ends nothing by the listing, so a listing that holds every program of the machine turns it red and ends none.
  it("holds its own children alone, without the reading's", async () => {
    const base = folder();
    const below = sleeping(base, "below");
    const first = sleeping(base, "first", `'${below.file}' &`);
    const one = starts(first);
    await until(() => first.pid() && below.pid(), "the first program and the one it started");
    const listed = await childrenOf(process.pid);
    expect(listed!.filter(({ pid }) => pid === one)).toEqual([child(one)]);
    expect(listed!.map(({ name }) => name)).not.toContain("ps");
    // Neither this process, nor what started it, nor what its own child started.
    expect(listed!.map(({ pid }) => pid).filter((pid) => [process.pid, process.ppid, below.pid()].includes(pid))).toEqual([]);
  });

  it("is ended with what starts in the second after the signals, and nothing of a list is that holds a process of another parent", async () => {
    const base = folder();
    const [below, later] = [sleeping(base, "below"), sleeping(base, "later")];
    const first = sleeping(base, "first", `'${below.file}' &`);
    const one = starts(first);
    const strange = child((await until(() => first.pid() && below.pid(), "the first program and the one it started"))!, one);
    await expect(endChildren(process.pid, [child(one), strange])).rejects.toThrow("a process of another parent");
    let other = 0;
    expect(await endChildren(process.pid, [], async () => ((other = starts(later)), await until(later.pid, "the later program"), [child(other), strange]))).toEqual([]);
    expect([one, strange.pid, other].map(runs)).toEqual([true, true, true]);
    expect(await endChildren(process.pid, [child(one)], async () => [child(other)])).toEqual(["sleep"]);
    await until(() => ([one, other].some(runs) ? undefined : true), "the end of both");
    expect(runs(strange.pid)).toBe(true);
  });

  it("is sent a hangup before the end, at which a pane's shell, which ignores SIGTERM, writes its history and ends its jobs", async () => {
    const base = folder();
    const [told, ready] = [join(base, "told"), join(base, "ready")];
    standIn(join(base, "shell"), `trap "echo > '${told}'; exit 0" HUP\ntrap '' TERM\necho > '${ready}'\nwhile [ -e "$0" ]; do sleep 0.05; done`);
    const one = starts({ file: join(base, "shell") });
    endsLater(() => [one]);
    await until(() => (existsSync(ready) ? true : undefined), "the shell");
    await endChildren(process.pid, [child(one)]);
    await until(() => (runs(one) ? undefined : true), "the end of the shell");
    expect(existsSync(told)).toBe(true);
  });

  it.each<[string, string, boolean]>([
    ["git", "git worktree remove --force /a/tree", true],
    ["git", "/Applications/A name.app/Contents/usr/bin/git worktree add --quiet /a/tree main", true],
    ["git", "git -c core.fsmonitor=false worktree remove x", true],
    ["git", "git -C /a name/project worktree remove --force /a name/tree", true],
    ["git", "git -C /a name/project -c core.fsmonitor=false worktree add x", true],
    ["bash", "/bin/sh /a name/bin/git worktree remove x", true],
    ["git", "git -C /a name/project worktree list --porcelain", false],
    ["git", "git worktree list --porcelain", false],
    ["git", "git commit -m git worktree remove", false],
    ["git", "git check-ignore /usr/bin/git worktree remove", false],
    ["zsh", "/bin/zsh -l -i -c /usr/bin/git worktree remove x", false],
    ["claude", "claude -p run git worktree remove x", false],
  ])("reads whether %s, run as `%s`, deletes a worktree's files: %s", (name, command, deletes) => {
    expect(deletesFiles(name, command)).toBe(deletes);
  });
});
