// layer: daemon
// The folder the orchestrator judges for a repository in
// (`src/daemon/judgment-worktree.ts`, #2107), a git repository of its own
// (#2247): what stands in it, when it goes, what the next daemon removes of an
// earlier one's and leaves of one that runs beside it, and that no session
// begins where it cannot be made. The hold that tells the two apart is
// `held-folder.test.ts`'s. What
// such a repository holds from each kind of clone is
// `commit-repository.test.ts`'s. Each case asks the daemon's own subject, on a
// temporary repository and the fake adapter, and no case starts an agent. That
// a release's proposal and its number judge there, and what each says where
// the folder cannot be made, is `daemon-release-proposal.test.ts`'s and
// `daemon-release-number.test.ts`'s; the session's own account, model and
// grant are `daemon-role-sessions-repository.test.ts`'s.
import { appendFileSync, chmodSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { Daemon, DaemonOptions } from "../src/daemon/daemon";
import type { HeadlessSession, RoleSessionsSubject } from "../src/daemon/daemon-role-sessions";
import { makeCommitRepository } from "../src/daemon/commit-repository";
import { JUDGMENT_PREFIX, type Judged, JudgmentWorktrees } from "../src/daemon/judgment-worktree";
import { reader } from "./daemon-machine-cases";
import { cleanups, client, daemon } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { standInAsStarted } from "./stand-ins";
import { pause, until } from "./waits";

/** The environment of the person's git in a case: the run's `PATH` and the run's own configuration of git. */
const environment = (): Record<string, string> => Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));

/** A judgment as a caller asks it, whose prompt is the folder it is given and which nothing ends. */
const judged = (more: Partial<Judged> = {}): Judged => ({ prompt: (checkout) => checkout, releaseId: null, env: environment(), ended: new AbortController().signal, ...more });

/** The folders of the judgments that stand below Owlery's folder of worktrees. */
const standing = (root: string): string[] =>
  (existsSync(root) ? readdirSync(root) : []).flatMap((name) => readdirSync(join(root, name)).filter((entry) => entry.startsWith(JUDGMENT_PREFIX)).map((entry) => join(root, name, entry))).sort();

/** The parts of a daemon a case asks by name. */
const partsOf = (d: Daemon) => (d as unknown as { parts: { judgments: JudgmentWorktrees; roleSessions: RoleSessionsSubject } }).parts;

/** A daemon that keeps the one repository of the case, as its id 1, with its subject of the judgments. */
async function keeping(options: Partial<DaemonOptions> = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, machine: reader().machine, ...options });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  const { judgments, roleSessions } = partsOf(d);
  /** Begins a judgment of the repository, and gives its session with the folder it was begun in. */
  const judge = async (more: Partial<Judged> = {}): Promise<{ session: HeadlessSession; folder: string }> => {
    const session = await judgments.begin({ id: 1, folder: made.repo }, judged(more));
    if (session === null) throw new Error("no session began");
    return { session, folder: session.info.prompt };
  };
  /** Waits until none of the folders stands. */
  const gone = (...folders: string[]) => until(() => (folders.every((folder) => !existsSync(folder)) ? true : undefined), "the removal of each judgment's folder", { read: () => standing(made.root) });
  return { ...made, d, c, judgments, roleSessions, judge, gone };
}

describe("the folder the orchestrator judges for a repository in", () => {
  it("is a repository of its own that holds the files of the main checkout's commit alone, none that git ignores or does not know, no change no commit holds, no stash and no other commit, is none of the clone's worktrees, and is the one folder whose .env files the session's commands may read (S1, S2)", async () => {
    let seen: { files: string[]; readme: string; commits: string; stashes: string } | undefined;
    const fake = fakeAdapter({ work: (cwd) => void (seen = { files: readdirSync(cwd).sort(), readme: readFileSync(join(cwd, "README.md"), "utf8"), commits: git(cwd, "log", "--all", "--format=%H", "HEAD"), stashes: git(cwd, "stash", "list") }) });
    const { repo, root, judge, gone } = await keeping({ roleAdapter: fake });
    git(repo, "commit", "--quiet", "--allow-empty", "-m", "the commit that is judged");
    appendFileSync(join(repo, ".git", "info", "exclude"), ".env\n");
    writeFileSync(join(repo, ".env"), "TOKEN=the person's\n");
    git(repo, "stash", "push", "--quiet", "--all");
    writeFileSync(join(repo, ".env"), "TOKEN=the person's\n");
    writeFileSync(join(repo, "loose.txt"), "not tracked\n");
    writeFileSync(join(repo, "README.md"), "changed, and not committed\n");
    const { session, folder } = await judge();
    expect([dirname(folder), /^\.owlery-judgment-[0-9a-f]{8}$/u.test(basename(folder))]).toEqual([join(root, basename(repo)), true]);
    expect(git(repo, "worktree", "list", "--porcelain")).not.toContain(folder);
    await session.ended;
    expect(seen).toEqual({ files: [".git", "README.md"], readme: "a repository\n", commits: git(repo, "rev-parse", "HEAD"), stashes: "" });
    const [start] = fake.starts;
    expect(start?.cwd).toBe(folder);
    const envFile = (of: string): string => join(of, "**", ".env");
    expect(start?.commands?.unread).toContain(envFile(repo));
    expect(start?.commands?.again.filter((path) => path === envFile(repo) || path === envFile(folder))).toEqual([envFile(folder)]);
    await gone(folder);
  });

  it("goes once the session failed, once its adapter started none, and at once where the role sessions refuse it, where the judgment is not owed any more or was ended as the repository was made, none of which begins a session (S6)", async () => {
    const adapters: RoleAdapter[] = [fakeAdapter({ fail: "result" }), fakeAdapter({ fail: "start" })];
    const base = fakeAdapter();
    let starts = 0;
    const { repo, root, judgments, judge, gone } = await keeping({ roleAdapter: { ...base, start: (given, listener) => (adapters[starts++] ?? base).start(given, listener) } });
    for (const error of ["the fake adapter was told to fail", "the fake adapter was told not to start"]) {
      const { session, folder } = await judge();
      await session.ended;
      expect(session.info).toMatchObject({ state: "failed", error });
      await gone(folder);
    }
    const none = async (id: number, more: Partial<Judged>): Promise<unknown> => {
      const folders: string[] = [];
      const began = await judgments.begin({ id, folder: repo }, judged({ ...more, prompt: (checkout) => (folders.push(checkout), checkout) })).catch((error: Error) => error.message);
      await until(() => (standing(root).length === 0 ? true : undefined), "the removal of the judgment's folder", { read: () => standing(root) });
      return began;
    };
    expect(await none(7, {})).toBe("no repository 7");
    let stood = 0;
    expect(await none(1, { owed: () => ((stood = standing(root).length), false) })).toBeNull();
    expect(stood).toBe(1);
    // A signal that fires as git ends, once the new folder holds its file, which no git of the making reads any more.
    const place = join(root, basename(repo));
    const ended = {
      get aborted() {
        return readdirSync(place).some((name) => existsSync(join(place, name, "README.md")));
      },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    } as unknown as AbortSignal;
    expect(await none(1, { ended })).toBe("the judgment was ended before its session began");
    expect(starts).toBe(2);
  });

  it("stands until the process of a stopped session has ended, and goes at once where the session was stopped as it waited for a place on the machine (S6)", async () => {
    let end = (): void => undefined;
    const ending = new Promise<void>((resolve) => (end = resolve));
    const held = fakeAdapter({ delayMs: 60_000, ending: () => ending });
    const quick = fakeAdapter();
    let starts = 0;
    const { d, c, roleSessions, judge, gone } = await keeping({ endWaitMs: 50, roleAdapter: { ...quick, start: (given, listener) => (starts++ === 0 ? held : quick).start(given, listener) } });
    cleanups.push(end);
    const stopped = await judge();
    await stopped.session.started;
    void roleSessions.stopHeadless(stopped.session, "stopped by the case", "request");
    await stopped.session.ended;
    // A whole judgment later, whose removal takes the way the first one's would take.
    const later = await judge();
    await gone(later.folder);
    expect(existsSync(stopped.folder)).toBe(true);
    end();
    await gone(stopped.folder);

    c.send({ type: "setCaps", requestId: 2, agents: 1 });
    await c.message("done", (m) => m.requestId === 2);
    starts = 0;
    const running = await judge();
    const waiting = await judge();
    expect([running.session.info.state, waiting.session.info.state]).toEqual(["working", "queued"]);
    void roleSessions.stopHeadless(waiting.session, "stopped by the case", "request");
    await gone(waiting.folder);
    expect(existsSync(running.folder)).toBe(true);
    await d.close();
    expect(existsSync(running.folder)).toBe(false);
  });

  it("is gone once the daemon has closed, after the process of the session in it ended, where the session runs, where its adapter is still starting it and where it waits for a place (S6)", async () => {
    const stood: boolean[] = [];
    let folder = "";
    const held = fakeAdapter({ delayMs: 60_000, ending: () => pause(1_000, "a removal that did not wait for the process's end has this long to take the folder").then(() => void stood.push(existsSync(folder))) });
    let starts = 0;
    // The close ends its reads long before the running session's process ends, as where that process outlives its signal.
    const { d, c, root, judge } = await keeping({ readsWaitMs: 50, roleAdapter: { ...held, start: (given, listener) => (starts++ === 0 ? held.start(given, listener) : new Promise(() => undefined)) } });
    c.send({ type: "setCaps", requestId: 2, agents: 2 });
    await c.message("done", (m) => m.requestId === 2);
    const running = await judge();
    folder = running.folder;
    await running.session.started;
    const starting = await judge();
    await until(() => (starts === 2 ? true : undefined), "the adapter's start of the second session");
    const waiting = await judge();
    expect([running, starting, waiting].map(({ session }) => session.info.state)).toEqual(["working", "working", "queued"]);
    await d.close();
    expect(stood).toEqual([true]);
    expect(standing(root)).toEqual([]);
  });

  it("is removed at the next daemon's start where a daemon that was killed left it, also of a repository that Owlery keeps no more, with no folder of another name or at another place and no link, and a removal the system refuses is named in the log and tried at the start after (S6)", async () => {
    const { repo, root, base, remove } = temporaryRepository();
    cleanups.push(remove);
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const at = (name: string): string => join(root, basename(repo), name);
    // The daemons below keep no repository.
    const [left, whole] = [at(`${JUDGMENT_PREFIX}0123abcd`), join(root, "removed-since", `${JUDGMENT_PREFIX}89abcdef`)];
    for (const folder of [left, whole]) await makeCommitRepository(repo, folder, { env: environment() });
    const others = [at("item"), at("a-branch-of-mine-0123abcd"), at(`${JUDGMENT_PREFIX}0123abc`), at(`${JUDGMENT_PREFIX}0123abcde`), at(`${JUDGMENT_PREFIX}0123ABCE`), at(".owlery-settle-0123abcd"), join(root, `${JUDGMENT_PREFIX}0123abcd`), join(at("item"), `${JUDGMENT_PREFIX}0123abcd`), join(base, basename(repo), `${JUDGMENT_PREFIX}0123abcd`)];
    for (const folder of others) mkdirSync(folder, { recursive: true });
    const link = at(`${JUDGMENT_PREFIX}00000000`);
    const led = join(base, "led");
    mkdirSync(led);
    writeFileSync(join(led, "a.txt"), "the person's\n");
    symlinkSync(led, link);
    writeFileSync(join(root, "a-file"), "");

    // The system refuses to take anything out of a folder nobody may write.
    chmodSync(left, 0o500);
    cleanups.push(() => void (existsSync(left) && chmodSync(left, 0o700)));
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const refused = await daemon({ runDir, worktreesRoot: root });
      // The close waits for the whole look.
      await refused.daemon.close();
      const lines = log.mock.calls.map(([line]) => String(line)).filter((line) => line.startsWith("the judgment"));
      expect(lines).toEqual([expect.stringMatching(new RegExp(`^the judgment's repository ${left} was not removed: EACCES`, "u"))]);
    } finally {
      log.mockRestore();
    }
    expect([existsSync(left), existsSync(whole)]).toEqual([true, false]);
    chmodSync(left, 0o700);
    const last = await daemon({ runDir, worktreesRoot: root });
    await last.daemon.close();
    expect(existsSync(left)).toBe(false);
    expect(others.filter((folder) => !existsSync(folder))).toEqual([]);
    expect([lstatSync(link).isSymbolicLink(), readdirSync(led)]).toEqual([true, ["a.txt"]]);
  });

  it("stays while the daemon that made it works in it, whatever daemon starts beside it on the same folder of worktrees, and goes with that daemon's close (S6)", async () => {
    const { d, root, base, judge } = await keeping({ roleAdapter: fakeAdapter({ delayMs: 60_000 }) });
    const { session, folder } = await judge();
    await session.started;
    const left = join(root, "another", `${JUDGMENT_PREFIX}0123abcd`);
    mkdirSync(left, { recursive: true });
    const runDir = join(base, "run-beside");
    mkdirSync(runDir);
    const beside = await daemon({ runDir, worktreesRoot: root });
    // The close waits for the whole look, which took what nobody holds.
    await beside.daemon.close();
    expect(existsSync(left)).toBe(false);
    expect([existsSync(join(folder, "README.md")), session.info.state]).toEqual([true, "working"]);
    await d.close();
    expect(standing(root)).toEqual([]);
  });

  it("is held no more once its removal failed, so a daemon that starts beside takes what the first one left", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      // The system refuses to take anything out of a folder nobody may write.
      const { root, base, judge, gone } = await keeping({ roleAdapter: fakeAdapter({ work: (cwd) => chmodSync(cwd, 0o500) }) });
      const { folder } = await judge();
      cleanups.push(() => void (existsSync(folder) && chmodSync(folder, 0o700)));
      await until(() => (log.mock.calls.some(([line]) => String(line).startsWith(`the judgment's repository ${folder} was not removed: EACCES`)) ? true : undefined), "the line of the failed removal");
      chmodSync(folder, 0o700);
      const runDir = join(base, "run-beside");
      mkdirSync(runDir);
      await daemon({ runDir, worktreesRoot: root });
      await gone(folder);
    } finally {
      log.mockRestore();
    }
  });

  it("is made by the git of the environment the judgment is given, and not of the daemon's own", async () => {
    const { base, judge, gone } = await keeping();
    const bin = join(base, "bin");
    mkdirSync(bin);
    standInAsStarted(join(bin, "git"), `echo "$*" >> '${join(base, "asked")}'; PATH='${process.env.PATH ?? ""}' exec git "$@"`);
    const { folder } = await judge({ env: { ...environment(), PATH: `${bin}:${process.env.PATH ?? ""}` } });
    expect(readFileSync(join(base, "asked"), "utf8")).toContain("fetch");
    await gone(folder);
  });

  it("is not taken for an earlier daemon's where its judgment begins while the daemon's start still reads what was left (S6)", async () => {
    const { repo, root, remove } = temporaryRepository();
    cleanups.push(remove);
    const left = join(root, basename(repo), `${JUDGMENT_PREFIX}0123abcd`);
    mkdirSync(left, { recursive: true });
    const over = new Promise<void>(() => undefined);
    const subject = new JudgmentWorktrees({ worktreesRoot: root, roleSessions: { beginForRepository: (_id, prompt) => ({ info: { prompt }, over, run: undefined }) as unknown as HeadlessSession } });
    const session = await subject.begin({ id: 1, folder: repo }, judged());
    const folder = session?.info.prompt ?? "";
    // The look lists the judgment's folder beside the one that was left, and has ended once the judgment alone is under way.
    subject.start();
    await until(() => ((subject as unknown as { underWay: Set<unknown> }).underWay.size === 1 ? true : undefined), "the end of the start's look", { read: () => standing(root) });
    expect(existsSync(left)).toBe(false);
    expect(existsSync(join(folder, "README.md"))).toBe(true);
    await subject.close();
    expect(standing(root)).toEqual([]);
  });

  it("is taken back where the daemon closes while it is made and nobody ended the judgment, and a folder of worktrees that cannot be read is named in the log and holds up no judgment (S6)", async () => {
    const { repo, root, remove } = temporaryRepository();
    cleanups.push(remove);
    const closedTo = join(root, "closed-to");
    mkdirSync(closedTo, { recursive: true });
    chmodSync(closedTo, 0o000);
    cleanups.push(() => void (existsSync(closedTo) && chmodSync(closedTo, 0o700)));
    let begun = 0;
    const subject = new JudgmentWorktrees({ worktreesRoot: root, roleSessions: { beginForRepository: () => ((begun += 1), {} as HeadlessSession) } });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      subject.start();
      const making = subject.begin({ id: 1, folder: repo }, judged()).catch((error: Error) => error.message);
      await subject.close();
      expect(await making).toBe("the judgment was ended before its session began");
      expect(log.mock.calls.map(([line]) => String(line))).toEqual([expect.stringMatching(new RegExp(`^the judgments' repositories an earlier daemon left in ${closedTo} were not read: EACCES`, "u"))]);
    } finally {
      log.mockRestore();
    }
    chmodSync(closedTo, 0o700);
    expect([begun, standing(root)]).toEqual([0, []]);
  });

  it("begins no session where the repository cannot be made, as from a checkout with no commit, with git's words, and leaves nothing (S7)", async () => {
    const { base, root, judgments } = await keeping();
    const empty = join(base, "empty");
    mkdirSync(empty);
    git(empty, "init", "--quiet");
    let begun = 0;
    await expect(judgments.begin({ id: 1, folder: empty }, judged({ begun: () => (begun += 1) }))).rejects.toThrow(/^Owlery could not read which commit .*empty stands at: fatal: bad revision 'HEAD'/su);
    expect(begun).toBe(0);
    expect(standing(root)).toEqual([]);
  });
});
