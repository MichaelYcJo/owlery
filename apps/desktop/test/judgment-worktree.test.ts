// layer: daemon
// The worktree the orchestrator judges for a repository in
// (`src/daemon/judgment-worktree.ts`, #2107): what stands in it, when it goes,
// what the next daemon removes of an earlier one's, and that no session
// begins where git makes none. Each case asks the daemon's own subject, on a
// temporary repository and the fake adapter, and no case starts an agent. That
// a release's proposal and its number judge there, and what each says where
// the worktree cannot be made, is `daemon-release-proposal.test.ts`'s and
// `daemon-release-number.test.ts`'s; the session's own account, model and
// grant are `daemon-role-sessions-repository.test.ts`'s.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { Daemon, DaemonOptions } from "../src/daemon/daemon";
import type { HeadlessSession, RoleSessionsSubject } from "../src/daemon/daemon-role-sessions";
import { JUDGMENT, type Judged, JudgmentWorktrees } from "../src/daemon/judgment-worktree";
import { makeSessionWorktree, removeSessionWorktree } from "../src/daemon/session-worktrees";
import { closeEnded, endReads, namesUnderWay } from "../src/daemon/under-way";
import { reader } from "./daemon-machine-cases";
import { cleanups, client, daemon } from "./daemon-run";
import { gitThat } from "./hanging-hook";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { pause, until } from "./waits";

/** The environment of the person's git in a case: the run's `PATH` and the run's own configuration of git. */
const environment = (): Record<string, string> => Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));

/** A judgment as a caller asks it, whose prompt is the folder it is given and which nothing ends. */
const judged = (more: Partial<Judged> = {}): Judged => ({ prompt: (checkout) => checkout, releaseId: null, env: environment(), ended: new AbortController().signal, ...more });

/** The linked worktrees git lists in the repository, each as its lines. */
const linked = (repo: string): string[][] =>
  git(repo, "worktree", "list", "--porcelain")
    .trim()
    .split("\n\n")
    .slice(1)
    .map((block) => block.split("\n"));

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
  /** Waits until git lists none of the folders and none stands. */
  const gone = (...folders: string[]) => until(() => (folders.every((folder) => !existsSync(folder) && !linked(made.repo).some(([first]) => first === `worktree ${folder}`)) ? true : undefined), "the removal of each judgment's worktree", { read: () => linked(made.repo) });
  return { ...made, d, c, judgments, roleSessions, judge, gone };
}

describe("the worktree the orchestrator judges for a repository in", () => {
  it("holds the files of the main checkout's commit alone, none that git ignores or does not know and no change no commit holds, stands locked with no branch, runs no hook of the repository, and is the one folder whose .env files the session's commands may read (S23)", async () => {
    let seen: { files: string[]; readme: string; listed: string[][] } | undefined;
    const fake = fakeAdapter({ work: (cwd) => void (seen = { files: readdirSync(cwd).sort(), readme: readFileSync(join(cwd, "README.md"), "utf8"), listed: linked(repo) }) });
    const { repo, root, base, judge, gone } = await keeping({ roleAdapter: fake });
    const head = git(repo, "rev-parse", "HEAD").trim();
    appendFileSync(join(repo, ".git", "info", "exclude"), ".env\n");
    writeFileSync(join(repo, ".env"), "TOKEN=the person's\n");
    writeFileSync(join(repo, "loose.txt"), "not tracked\n");
    writeFileSync(join(repo, "README.md"), "changed, and not committed\n");
    standIn(join(repo, ".git", "hooks", "post-checkout"), `touch '${join(base, "hooked")}'`);
    const { session, folder } = await judge();
    expect([dirname(folder), /^\.owlery-judgment-[0-9a-f]{8}$/u.test(basename(folder))]).toEqual([join(root, basename(repo)), true]);
    await session.ended;
    expect(seen).toEqual({ files: [".git", "README.md"], readme: "a repository\n", listed: [[`worktree ${folder}`, `HEAD ${head}`, "detached", "locked owlery judgment worktree"]] });
    const [start] = fake.starts;
    expect(start?.cwd).toBe(folder);
    const envFile = (of: string): string => join(of, "**", ".env");
    expect(start?.commands?.unread).toContain(envFile(repo));
    expect(start?.commands?.again.filter((path) => path === envFile(repo) || path === envFile(folder))).toEqual([envFile(folder)]);
    await gone(folder);
    expect(existsSync(join(base, "hooked"))).toBe(false);
    expect(git(repo, "status", "--porcelain")).toBe(" M README.md\n?? loose.txt\n");
  });

  it("goes once the session failed, once its adapter started none, and at once where the role sessions refuse it, where the judgment is not owed any more or was ended as git made the worktree, none of which begins a session (S24)", async () => {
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
      await until(() => (linked(repo).length === 0 ? true : undefined), "the removal of the judgment's worktree", { read: () => linked(repo) });
      return began;
    };
    expect(await none(7, {})).toBe("no repository 7");
    let stood = 0;
    expect(await none(1, { owed: () => ((stood = linked(repo).length), false) })).toBeNull();
    expect(stood).toBe(1);
    // A signal that fires as git ends, once the new worktree holds its file, which no git of the making reads any more.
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

  it("stands until the process of a stopped session has ended, and goes at once where the session was stopped as it waited for a place on the machine (S24)", async () => {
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

  it("is gone once the daemon has closed, after the process of the session in it ended, where the session runs, where its adapter is still starting it and where it waits for a place (S24)", async () => {
    const stood: boolean[] = [];
    let folder = "";
    const held = fakeAdapter({ delayMs: 60_000, ending: () => pause(1_000, "a removal that did not wait for the process's end has this long to take the folder").then(() => void stood.push(existsSync(folder))) });
    let starts = 0;
    // The close ends its reads long before the running session's process ends, as where that process outlives its signal.
    const { d, c, repo, judge } = await keeping({ readsWaitMs: 50, roleAdapter: { ...held, start: (given, listener) => (starts++ === 0 ? held.start(given, listener) : new Promise(() => undefined)) } });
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
    expect(linked(repo)).toEqual([]);
    expect([running, starting, waiting].filter((each) => existsSync(each.folder))).toEqual([]);
  });

  it("is removed at the next daemon's start where a daemon that was killed left it, whether or not its folder stands, with no other worktree, and a removal git refuses is named in the log and tried at the start after (S24)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { repo, root, base } = made;
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const first = await daemon({ runDir, worktreesRoot: root });
    const c = await client(first.url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("done", (m) => m.requestId === 1);
    await first.daemon.close();
    const make = () => makeSessionWorktree(JUDGMENT, repo, root, "HEAD", { env: environment() });
    const [left, bare] = [await make(), await make()];
    rmSync(bare, { recursive: true, force: true });
    const others = [
      [join(root, basename(repo), `${JUDGMENT.prefix}reason`), "--lock", "--reason", "a person's"],
      [join(root, basename(repo), "named"), "--lock", "--reason", JUDGMENT.reason],
      [join(base, "elsewhere", basename(repo), `${JUDGMENT.prefix}place`), "--lock", "--reason", JUDGMENT.reason],
      [join(root, basename(repo), `${JUDGMENT.prefix}open`)],
    ] as const;
    for (const [folder, ...lock] of others) git(repo, "worktree", "add", "--quiet", "--detach", ...lock, folder, "HEAD");
    const names = (): string[] => linked(repo).map(([line]) => (line ?? "").replace(/^worktree /u, "")).sort();
    const kept = others.map(([folder]) => folder).sort();

    const path = process.env.PATH;
    gitThat(cleanups, base, '[ "$1 $2" = "worktree remove" ]', "refuse");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const refused = await daemon({ runDir, worktreesRoot: root });
      const said = (folder: string): string => `the judgment's worktree ${folder} was not removed: kept by the stand-in`;
      await until(() => (log.mock.calls.filter(([line]) => line === said(left) || line === said(bare)).length === 2 ? true : undefined), "a line of the log for each removal git refused", { read: () => log.mock.calls });
      await refused.daemon.close();
    } finally {
      log.mockRestore();
    }
    expect(names()).toEqual([...kept, left, bare].sort());
    process.env.PATH = path;
    const last = await daemon({ runDir, worktreesRoot: root });
    await until(() => (names().length <= kept.length ? true : undefined), "the removal of what the first daemon left", { read: names });
    // The daemon's close waits for the whole look, so nothing more is removed after it.
    await last.daemon.close();
    expect(names()).toEqual(kept);
  });

  it("is not taken for an earlier daemon's where its judgment begins while the daemon's start still reads what was left (S24)", async () => {
    const { repo, root, base, remove } = temporaryRepository();
    cleanups.push(remove);
    // The first listing, the start's, holds until the case lets it go, so the judgment begins inside the look.
    const path = process.env.PATH ?? "";
    const place = join(root, basename(repo));
    mkdirSync(join(base, "bin"));
    standIn(
      join(base, "bin", "git"),
      [`if [ "$1 $2" = "worktree list" ] && mkdir '${join(base, "listed")}' 2>/dev/null; then`, `while [ -e "$0" ] && [ ! -e '${join(base, "go")}' ]; do sleep 0.05; done`, "fi", `PATH='${path}' exec git "$@"`].join("\n"),
    );
    process.env.PATH = `${join(base, "bin")}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    const over = new Promise<void>(() => undefined);
    const subject = new JudgmentWorktrees({ repositories: () => [{ folder: repo }], worktreesRoot: root, roleSessions: { beginForRepository: (_id, prompt) => ({ info: { prompt }, over, run: undefined }) as unknown as HeadlessSession } });
    subject.start();
    await until(() => (existsSync(join(base, "listed")) ? true : undefined), "the start's look");
    const beginning = subject.begin({ id: 1, folder: repo }, judged());
    // A making that waited for nothing has made the folder of the repository's worktrees by the next turn.
    await new Promise((resolve) => setImmediate(resolve));
    expect(existsSync(place)).toBe(false);
    writeFileSync(join(base, "go"), "");
    const session = await beginning;
    const folder = session?.info.prompt ?? "";
    // The start's look has ended, with each removal it makes.
    await (subject as unknown as { looked: Map<string, Promise<void>> }).looked.get(repo);
    expect(existsSync(join(folder, "README.md"))).toBe(true);
    await subject.close();
    expect(linked(repo)).toEqual([]);
  });

  it("is taken back where the daemon closes while it is made and nobody ended the judgment, and a repository git cannot list at the start is named in the log and keeps no other from its look (S24)", async () => {
    const { repo, root, base, remove } = temporaryRepository();
    cleanups.push(remove);
    const left = await makeSessionWorktree(JUDGMENT, repo, root, "HEAD", { env: environment() });
    const missing = join(base, "missing");
    let begun = 0;
    const subject = new JudgmentWorktrees({ repositories: () => [{ folder: missing }, { folder: repo }], worktreesRoot: root, roleSessions: { beginForRepository: () => ((begun += 1), {} as HeadlessSession) } });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      subject.start();
      const making = subject.begin({ id: 1, folder: repo }, judged()).catch((error: Error) => error.message);
      await subject.close();
      expect(await making).toBe("the judgment was ended before its session began");
      expect(log.mock.calls.map(([line]) => String(line).startsWith(`the judgments' worktrees an earlier daemon left in ${missing} were not read: `))).toEqual([true]);
    } finally {
      log.mockRestore();
    }
    expect([begun, existsSync(left), linked(repo)]).toEqual([0, false, []]);
  });

  it("begins for one repository while git does not answer the start's look in another (S24)", async () => {
    const { repo, root, base, remove } = temporaryRepository();
    const other = temporaryRepository();
    cleanups.push(remove, other.remove);
    const { hung } = gitThat(cleanups, base, `[ "$1 $2" = "worktree list" ] && [ "$(pwd -P)" = "$(cd '${other.repo}' && pwd -P)" ]`, "hang");
    const over = new Promise<void>(() => undefined);
    const subject = new JudgmentWorktrees({ repositories: () => [{ folder: other.repo }, { folder: repo }], worktreesRoot: root, roleSessions: { beginForRepository: (_id, prompt) => ({ info: { prompt }, over, run: undefined }) as unknown as HeadlessSession } });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      subject.start();
      await until(() => (hung().length === 1 ? true : undefined), "the look that git does not answer");
      const session = await subject.begin({ id: 2, folder: repo }, judged());
      expect(existsSync(session?.info.prompt ?? "")).toBe(true);
      for (const pid of hung()) process.kill(pid, "SIGKILL");
      await subject.close();
    } finally {
      log.mockRestore();
    }
    expect(linked(repo)).toEqual([]);
  });

  it("is removed also where the daemon's close ends its reads while the removal reads the configuration for the hooks it turns off (S24)", async () => {
    const { repo, root, remove } = temporaryRepository();
    cleanups.push(remove, closeEnded);
    const folder = await makeSessionWorktree(JUDGMENT, repo, root, "HEAD", { env: environment() });
    const removing = removeSessionWorktree(JUDGMENT, repo, folder);
    // The reading is under way from the turn the removal was called in, so the reads end during it.
    expect(namesUnderWay()).toEqual(["git config"]);
    endReads();
    await removing;
    expect([existsSync(folder), linked(repo)]).toEqual([false, []]);
  });

  it("begins no session where git makes none, as in a checkout with no commit, with git's words, and leaves nothing (S25)", async () => {
    const { base, root, judgments } = await keeping();
    const empty = join(base, "empty");
    mkdirSync(empty);
    git(empty, "init", "--quiet");
    let begun = 0;
    await expect(judgments.begin({ id: 1, folder: empty }, judged({ begun: () => (begun += 1) }))).rejects.toThrow(/^git worktree add failed: .*HEAD/su);
    expect(begun).toBe(0);
    expect(linked(empty)).toEqual([]);
    expect(readdirSync(join(root, "empty"))).toEqual([]);
  });
});
