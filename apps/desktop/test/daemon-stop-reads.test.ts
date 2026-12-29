// layer: daemon
// What each act leaves whose git hangs when a running daemon closes
// (`src/daemon/daemon.ts#Daemon.close`): an index act, a creation from an
// issue, one that copies files, a settle and a delete of a work item. A `git`
// before the real one on the path hangs or waits at the command a case names,
// and each case gives the close short waits, so it closes within them. What
// ends which git, with no daemon, is `stop-reads.test.ts`'s, and the stop of
// the daemon's process `daemon-stop-hangs.test.ts`'s. No case starts a pane
// or an agent.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { type IdleCause, STAY_LIMIT_MS } from "../src/daemon/stay";
import { CLONE, COPY_ENDED } from "../src/daemon/worktree-setup";
import { MARKER } from "../src/shared/protocol-repository";
import { create, picking } from "./creation-issues-cases";
import { cleanups, client, daemon, heldGit, NONE_RUNNING } from "./daemon-run";
import { lossOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { inIndex, withTwoHunks } from "./hand-git-cases";
import { gitThat, hangingProgram } from "./hanging-hook";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { pause, STATE_MS, until } from "./waits";

/** The program a case starts in the place of `/bin/cp`, or null for the real one: the daemon names its clone itself, and on this volume none lasts. */
const clone = vi.hoisted(() => ({ program: null as string | null }));
vi.mock("node:child_process", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:child_process")>();
  const spawn = (program: string, ...rest: unknown[]): unknown => (actual.spawn as (...all: unknown[]) => unknown)(program === CLONE && clone.program !== null ? clone.program : program, ...rest);
  return { ...actual, spawn };
});

/** How long a git that starts after the reads were ended may run in a case, which gives one that has to answer the suite's bound. */
const late = vi.hoisted(() => ({ ms: 2000 }));
vi.mock("../src/daemon/under-way", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/daemon/under-way")>()),
  get LATE_GIT_MS() {
    return late.ms;
  },
}));

/** The close's two waits, short: the one for the acts that write, and the one after it for the reads. */
const SHORT: Partial<DaemonOptions> = { commitCloseWaitMs: 100, readsWaitMs: 100 };

/** The test `gitThat` is given for a command of git's with the words, whatever options stand before it. */
const names = (words: string): string => `case " $* " in *" ${words} "*) true ;; *) false ;; esac`;

/** The one git of a case that hangs, once it does. */
const hangs = (made: { hung: () => number[] }): Promise<true> => until(() => (made.hung().length > 0 ? (true as const) : undefined), "the git that hangs");

/** A run folder of the case's own, which outlives the daemon the case closes. */
function runFolder(): string {
  const at = mkdtempSync(join(tmpdir(), "owlery-stop-reads-"));
  cleanups.push(() => removeFolder(at));
  return at;
}

/** The work items a daemon started again on the run folder lists, by their titles. */
async function listedIn(runDir: string, worktreesRoot: string): Promise<string[]> {
  const next = await client((await daemon({ runDir, worktreesRoot })).url);
  return (await next.message("ready")).workItems.map(({ title }) => title);
}

describe("an act whose git hangs at the daemon's close", () => {
  it("ends as one whose git failed: an index act stages nothing, and no git is left, where the daemon that no one asked to end closes at the end of its waits (S2, S3)", async () => {
    const exits: IdleCause[] = [];
    const clock = { now: Date.UTC(2026, 11, 30, 9) };
    const { c, a, d, made } = await withTwoHunks({ ...SHORT, idleExitMs: 50, onIdle: (cause) => exits.push(cause), now: () => clock.now });
    const that = gitThat(cleanups, made.base, names("check-ignore"), "hang");
    c.send({ type: "changeIndex", requestId: 1, workItemId: a.id, act: "stage", path: "two.txt", hunk: null });
    await hangs(that);
    c.socket.close();
    await until(() => (d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
    clock.now += STAY_LIMIT_MS;
    await until(() => (exits.length > 0 ? true : undefined), "the daemon's own request to exit");
    expect(exits).toEqual(["wait limit"]);
    await d.close();
    expect([await that.ended(), inIndex(a.worktree)]).toEqual([1, ""]);
  });

  it("takes a creation from an issue back where git hangs at the commit of its records: no worktree, no branch and no work item stands (S6)", async () => {
    const runDir = runFolder();
    // The close's first wait ends the hung git, and the gits that take the creation back run after it, so the end of the reads comes later than they take.
    const made = await picking(true, { ...SHORT, readsWaitMs: STATE_MS, runDir });
    // The `git add` of the records, and not the `git worktree add` before it.
    const that = gitThat(cleanups, made.base, `case " $* " in *" worktree "*) false ;; *" add "*) true ;; *) false ;; esac`, "hang");
    made.c.send(create(made.repo, 1));
    await hangs(that);
    await made.d.close();
    await that.ended();
    expect([git(made.repo, "worktree", "list", "--porcelain").match(/^worktree /gmu)?.length, git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim()]).toEqual([1, "main"]);
    expect(await listedIn(runDir, made.root)).toEqual([]);
  });

  it("keeps the work item of a creation from an issue that was stored, where the git hangs that reads its branch (S6)", async () => {
    const runDir = runFolder();
    const made = await picking(true, { ...SHORT, runDir });
    // The first `git log` after the work item was stored.
    const that = gitThat(cleanups, made.base, `[ -e '${join(runDir, "repositories.json")}' ] && ${names("log")}`, "hang");
    made.c.send(create(made.repo, 1));
    await hangs(that);
    await made.d.close();
    await that.ended();
    expect(await listedIn(runDir, made.root)).toEqual(["Start from an issue"]);
  });

  it("stores the work item of a creation that still copies, names each path not copied, and leaves no part of one in its place (S7)", async () => {
    const made = repository();
    writeFileSync(join(made.repo, ".gitignore"), "large\nlast\n");
    git(made.repo, "add", ".gitignore");
    git(made.repo, "commit", "--quiet", "-m", "ignore");
    for (const name of ["large", "last"]) writeFileSync(join(made.repo, name), `${name}\n`);
    writeFileSync(join(made.repo, ".worktreeinclude"), "large\nlast\n");
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const { daemon: d, url } = await daemon({ ...SHORT, runDir, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    clone.program = join(made.base, "cp");
    cleanups.push(() => void (clone.program = null));
    const copy = hangingProgram(cleanups, clone.program, join(made.base, "hung-copies.txt"), { body: 'echo half > "$5"' });
    c.send({ type: "createWorkItem", requestId: 1, repo: made.repo, title: "Copies", cols: 80, rows: 24 });
    await until(() => (copy.hung().length === 1 ? true : undefined), "the copy that hangs");
    await d.close();
    expect(await copy.ended()).toBe(1);
    const next = await client((await daemon({ runDir, worktreesRoot: made.root })).url);
    const [item] = (await next.message("ready")).workItems;
    expect(item?.setup).toMatchObject({ copied: [], failedCopies: [{ path: "large", why: COPY_ENDED }, { path: "last", why: COPY_ENDED }] });
    expect(git(item!.worktree, "status", "--porcelain", "--ignored")).toBe("");
  });

  it("commits nothing of a settle whose git hangs once it took the records out of the index, and puts them back (S9)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const record = "agentory/threads/1-x/frame/design.md";
    for (const [path, text] of [["agentory/README.md", `${MARKER}\n`], [record, "# Design\n"]] as const) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "docs: the release's records");
    const commit = git(made.repo, "rev-parse", "HEAD");
    const { daemon: d, url } = await daemon({ ...SHORT, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: made.repo });
    await c.message("inbox");
    c.send({ type: "planSettle", requestId: 2, id: 1 });
    const { plan } = await c.message("settlePlan", (m) => m.requestId === 2);
    const that = gitThat(cleanups, made.base, names("rm"), "hang");
    c.send({ type: "settleRecords", requestId: 3, id: 1, stamp: plan.stamp });
    await hangs(that);
    late.ms = STATE_MS;
    cleanups.push(() => void (late.ms = 2000));
    expect(existsSync(join(made.repo, record))).toBe(false);
    await d.close();
    expect([await that.ended(), git(made.repo, "rev-parse", "HEAD"), git(made.repo, "status", "--porcelain"), readFileSync(join(made.repo, record), "utf8")]).toEqual([1, commit, "", "# Design\n"]);
  });
});

describe("a delete whose removal of the worktree outlasts the daemon's close", () => {
  it("holds the close until git ended, removes the worktree whole, and leaves the work item listed whose branch it did not get to remove, as before (S10)", async () => {
    const made = repository();
    const { c, daemon: d, workItem, runDir } = await withWorkItem(made, SHORT, null);
    const { stamp } = await lossOf(c, workItem.id);
    const held = heldGit(made.base, names("worktree remove"));
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp, force: true, running: NONE_RUNNING });
    await until(() => (held.waiting() ? true : undefined), "the held removal");
    let closed = false;
    const closing = d.close().then(() => (closed = true));
    // A wait that measures time on purpose: the close's two waits of 100 ms and the two seconds an ended git has pass within it.
    await pause(2500, "a removal the close does not end");
    expect([closed, existsSync(workItem.worktree)]).toEqual([false, true]);
    held.release();
    await closing;
    expect([existsSync(workItem.worktree), await listedIn(runDir, made.root)]).toEqual([false, ["First name"]]);
    expect(git(made.repo, "worktree", "list", "--porcelain")).not.toContain(basename(workItem.worktree));
  });
});
