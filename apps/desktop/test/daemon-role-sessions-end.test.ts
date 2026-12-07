// layer: pty
// How a role session ends (`src/daemon/daemon-role-sessions.ts`): at the
// daemon's close, at its limit and at a client's stop, and which ended
// sessions the daemon keeps listed. Every daemon runs on the fake adapter, on
// a temporary repository, and no case starts an agent.
import { mkdtempSync, realpathSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type DaemonOptions } from "../src/daemon/daemon";
import { HEADLESS_KEPT, HEADLESS_LIMIT_MS } from "../src/daemon/daemon-role-sessions";
import type { ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { temporaryRepository } from "./repositories";
import { cleanups, client, NONE_RUNNING, PROOFER, startedWith, watchedGit, heldGit } from "./daemon-run";
import { told, withWorkItem, watched } from "./daemon-role-sessions-cases";
import { pause, until } from "./waits";

describe("headless sessions", () => {
  it("stops every run still going when the daemon closes, and none of them again at its limit", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 5000 }));
    const { daemon: d, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 300 });
    await d.startRoleSession(workItem.id, "One", PROOFER);
    await d.startRoleSession(workItem.id, "Two", PROOFER);
    // Each run starts once git has named the repository's folder the proofer's commands are refused.
    await until(() => (seen.started.length === 2 ? true : undefined), "both runs started", { read: () => seen.started });
    expect(seen.stopped).toBe(0);
    await d.close();
    expect(seen.stopped).toBe(2);
    // A wait that measures time on purpose: a stop after the close would have come within it.
    await pause(400, "no stop after the close");
    expect(seen.stopped).toBe(2);
  });

  it("waits at its close until each run it stopped has ended", async () => {
    const inner = fakeAdapter({ delayMs: 60_000 });
    let ended = 0;
    // The run's process takes a moment to end after its stop.
    const roleAdapter: RoleAdapter = {
      name: inner.name,
      features: inner.features, notice: inner.notice,
      start: async (options, listener) => {
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: async () => {
            await run.stop();
            // A wait that measures time on purpose: the stand-in's process ends this long after its stop, and the close waits for that end.
            await pause(300, "the stand-in's end after its stop");
            ended++;
          },
        };
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    // The run starts once git has named the repository's folder the proofer's commands are refused, and the close waits only for a run that has started.
    await c.until(() => (inner.starts.length === 1 ? true : undefined));
    await d.close();
    expect(ended).toBe(1);
  });

  it("stops a run whose adapter was asked to start before the daemon closed and starts only after it", async () => {
    const inner = fakeAdapter({ delayMs: 5000 });
    let asked = 0;
    let stopped = 0;
    const roleAdapter: RoleAdapter = {
      name: "slow",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        asked++;
        // A wait that measures time on purpose: the stand-in's run starts a moment after it is asked for, once the daemon has closed.
        await pause(150, "the stand-in's start after the close");
        const run = await inner.start(options, listener);
        return {
          ...run,
          stop: () => {
            stopped++;
            return run.stop();
          },
        };
      },
    };
    const { daemon: d, workItem } = await withWorkItem({ roleAdapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    // The adapter is asked once git has named the repository's folder the proofer's commands are refused and the head the run starts on.
    await until(() => (asked === 1 ? true : undefined), "the adapter asked once", { read: () => asked });
    await d.close();
    expect(stopped).toBe(0);
    // The run starts once the adapter's own wait has passed.
    await until(() => (stopped === 1 ? true : undefined), "the late run stopped", { read: () => stopped });
  });

  /**
   * A daemon of a work item on its own branch, whose git runs through the
   * suite's stand-ins: `noted` gives each git run's arguments, and the git
   * that `when` names in the work item's worktree waits until `release`.
   */
  async function heldInWorktree(when: string, options: Partial<DaemonOptions> = {}) {
    const started = await withWorkItem(options, 1, "held");
    const base = mkdtempSync(join(tmpdir(), "owlery-held-"));
    cleanups.push(() => rmSync(base, { recursive: true, force: true }));
    const noted = watchedGit(base);
    const held = heldGit(base, `[ "$(pwd -P)" = '${realpathSync.native(started.workItem.worktree)}' ] && ${when}`);
    return { ...started, noted, held };
  }

  it("starts nothing more for a session whose commands git was still reading when the daemon closed: no git reads the head the run would start on, and the adapter is never asked (#513)", async () => {
    const { adapter, seen } = watched();
    const { daemon: d, workItem, noted, held } = await heldInWorktree('[ "$1" = rev-parse ] && [ "$3" = --git-common-dir ]', { roleAdapter: adapter });
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    await until(() => (held.waiting() ? true : undefined), "the held read of the repository's folder");
    const heads = (): string[] => noted.noted().filter((line) => line.startsWith("rev-parse --verify HEAD^{commit}"));
    // The session's launch read the head once, for the routing and the work item's workflow, before the session began (#347).
    expect(heads()).toEqual(["rev-parse --verify HEAD^{commit}"]);
    const closing = d.close();
    held.release();
    await closing;
    // A wait that measures time on purpose: a git or a start after the close would have come within it.
    await pause(400, "no git and no start after the close");
    expect(heads()).toEqual(["rev-parse --verify HEAD^{commit}"]);
    expect(seen.started).toEqual([]);
    // The close entered the session still working, and the start it ended changes no session's state after it.
    expect((d as unknown as { headless: Map<number, { info: HeadlessInfo }> }).headless.get(headless.id)?.info.state).toBe("working");
  });

  it("asks the adapter for no run where the daemon closed while git read the head the run would start on (#513)", async () => {
    const { adapter, seen } = watched();
    // The launch reads the head first, for the routing and the work item's workflow (#347), and passes; the read of the head the run would start on is held.
    const second = `{ [ -e "$(dirname "$0")/head-read" ] || { touch "$(dirname "$0")/head-read"; false; }; }`;
    const { daemon: d, workItem, held } = await heldInWorktree(`[ "$1" = rev-parse ] && [ "$2" = --verify ] && [ "$3" = "HEAD^{commit}" ] && ${second}`, { roleAdapter: adapter });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await until(() => (held.waiting() ? true : undefined), "the held read of the head");
    const closing = d.close();
    held.release();
    await closing;
    // A wait that measures time on purpose: a start after the close would have come within it.
    await pause(400, "no start after the close");
    expect(seen.started).toEqual([]);
  });

  /** An adapter that answers the prompt "Quick?" at once and any other after a minute, and counts the runs it stopped. */
  function quickOrSlow() {
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    return watched({ name: "fake", features: ["role-tools", "permission-requests"], notice: quick.notice, start: (options, listener) => (startedWith(options) === "Quick?" ? quick : slow).start(options, listener) });
  }

  it("carries what the agent's process printed on its error stream: every client sees the failed session with it, and `ready` lists it so", async () => {
    const printed = "error: unknown option '--no-such-option'\n";
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "exit", errorOutput: printed }) }, 2);
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    const failed = { ...headless, state: "failed", error: "the session exited with code 1 and gave no result", errorOutput: printed };
    for (const c of clients) expect((await c.message("headless", (m) => m.headless.state === "failed")).headless).toEqual(failed);
    expect((await (await client(url)).message("ready")).headless).toEqual([failed]);
  });

  it("writes into a session that ended the error output its exit carries, and tells every client only where it changed", async () => {
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: fakeAdapter({ fail: "result", errorOutput: "a trace" }) });
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.errorOutput === "a trace");
    expect(told(c).map((h) => [h.state, h.error, h.errorOutput])).toEqual([
      ["working", null, ""],
      ["failed", "the fake adapter was told to fail", ""],
      ["failed", "the fake adapter was told to fail", "a trace"],
    ]);
  });

  it("stops a session still working at its limit: it fails with the limit's error and says the limit stopped it, its run is stopped, and the daemon may then go idle", async () => {
    const { adapter, seen } = watched(fakeAdapter({ delayMs: 60_000 }));
    let idle = 0;
    // The pane ends at once, so only the headless session can keep the daemon.
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter: adapter, headlessLimitMs: 200, idleExitMs: 100, onIdle: () => idle++, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    const headless = await d.startRoleSession(workItem.id, "Q", PROOFER);
    const failed = (await c.message("headless", (m) => m.headless.state === "failed")).headless;
    expect(failed).toEqual({ ...headless, state: "failed", error: "the session reached its time limit and was stopped", stopped: "limit" });
    // The limit can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (seen.stopped === 1 ? true : undefined));
    c.socket.close();
    await c.until(() => (idle === 1 ? true : undefined));
    // Where the options name no limit, a session works an hour at most.
    expect(HEADLESS_LIMIT_MS).toBe(60 * 60_000);
  });

  it("stops at its limit a session whose adapter is still starting, once it has started, and leaves alone a session that ended before its limit", async () => {
    const inner = quickOrSlow();
    let stopped = 0;
    // A wait that measures time on purpose: the prompt "Slow to start?" waits for its adapter for 400 ms, past the limit.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) === "Slow to start?") await pause(400, "a start past the limit");
        const run = await inner.adapter.start(options, listener);
        return {
          ...run,
          stop: () => {
            stopped++;
            return run.stop();
          },
        };
      },
    };
    const { daemon: d, c, workItem } = await withWorkItem({ roleAdapter, headlessLimitMs: 200 });
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const quick = (await c.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Slow to start?", PROOFER);
    expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toMatchObject({ stopped: "limit" });
    expect(stopped).toBe(0);
    await c.until(() => (stopped === 1 ? true : undefined));
    // A wait that measures time on purpose: a second stop would have come within it.
    await pause(300, "no second stop");
    expect(stopped).toBe(1);
    expect(told(c).filter((h) => h.id === quick.id).map((h) => h.state)).toEqual(["working", "working", "finished"]);
  });

  it("stops a working session at a client's request: it answers `done`, and every client sees the session failed with the request's error and saying a request stopped it; a session that ended is left as it is, and an id it does not list is refused", async () => {
    const { adapter, seen } = quickOrSlow();
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter: adapter }, 2);
    const [one, two] = clients as [(typeof clients)[0], (typeof clients)[0]];
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    const finished = (await one.message("headless", (m) => m.headless.state === "finished")).headless;
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    one.send({ type: "stopHeadless", requestId: 3, id: headless.id });
    expect(await one.message("done", (m) => m.requestId === 3)).toEqual({ type: "done", requestId: 3 });
    const failed = { ...headless, state: "failed", error: "the session was stopped at a request before it finished", stopped: "request" };
    for (const c of [one, two]) expect((await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed")).headless).toEqual(failed);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await one.until(() => (seen.stopped === 1 ? true : undefined));
    const before = one.messages.length;
    one.send({ type: "stopHeadless", requestId: 4, id: finished.id });
    one.send({ type: "stopHeadless", requestId: 5, id: headless.id });
    await one.message("done", (m) => m.requestId === 5);
    one.send({ type: "stopHeadless", requestId: 6, id: 99 });
    expect(await one.message("error", (m) => m.requestId === 6)).toEqual({ type: "error", requestId: 6, message: "no headless session 99" });
    // A wait that measures time on purpose: a message for the requests before would have arrived within it, and a second stop would have come.
    await pause(100, "no message for the requests before");
    // Every message but a pane's `output`: the work item's shell pane prints its own, which a loaded run delivered inside the wait, and a headless session sends none (#905).
    expect(one.messages.slice(before).flatMap((m) => (m.type === "output" ? [] : [[m.type, "requestId" in m ? m.requestId : null]]))).toEqual([["done", 4], ["done", 5], ["error", 6]]);
    expect(seen.stopped).toBe(1);
    expect((await (await client(url)).message("ready")).headless).toEqual([finished, failed]);
  });

  it("keeps the sessions that ended last, as many as it is told, and every one still working: the one that ended first leaves the list, and every client is told", async () => {
    const quick = fakeAdapter();
    let finishSlow: (() => void) | undefined;
    // The prompt "Slow?" ends when the case says so, and any other at once.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) !== "Slow?") return quick.start(options, listener);
        finishSlow = () => {
          listener({ type: "result", text: "slow", isError: false, usage: null });
          listener({ type: "exit", exitCode: 0, errorOutput: "" });
        };
        return { stop: () => Promise.resolve(), answer: () => {} };
      },
    };
    const { daemon: d, clients, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 2 }, 2);
    const [one, two] = clients as [(typeof clients)[0], (typeof clients)[0]];
    const dropped = (c: { messages: ServerMessage[] }) => c.messages.flatMap((m) => (m.type === "headlessDropped" ? [m.id] : []));
    const start = async (prompt: string) => (await d.startRoleSession(workItem.id, prompt, PROOFER)).id;
    const finishedOne = (id: number) => one.message("headless", (m) => m.headless.id === id && m.headless.state === "finished");
    const slow = await start("Slow?");
    for (const prompt of ["A", "B"]) await finishedOne(await start(prompt));
    // A wait that measures time on purpose: a session dropped for the bound would have been told within it.
    await pause(50, "no session dropped");
    expect(dropped(one)).toEqual([]);
    const fourth = await start("C");
    await finishedOne(fourth);
    for (const c of [one, two]) await c.until(() => (dropped(c).length === 1 ? true : undefined));
    // The session that started first ends last, so the second session ended first and leaves first, and the first is kept. Its run starts once git has named the repository's folder the proofer's commands are refused, which the sessions started after it do not wait for.
    (await one.until(() => finishSlow))();
    for (const c of [one, two]) await c.until(() => (dropped(c).length === 2 ? true : undefined));
    expect([dropped(one), dropped(two)]).toEqual([[2, 3], [2, 3]]);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.id)).toEqual([slow, fourth]);
    // Where the options name no number, the daemon keeps fifty.
    expect(HEADLESS_KEPT).toBe(50);
  });

  it("counts toward the bound no session that left the list with its work item", async () => {
    const { daemon: d, c, url, workItem } = await withWorkItem({ keptHeadless: 1, commandFor: () => ({ command: "/bin/sh", args: ["-c", "exit 0"], env: {} }) });
    // The pane ends at once, so the removal names no running session.
    await c.message("exit");
    await d.startRoleSession(workItem.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [workItem.id], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 2);
    const other = temporaryRepository();
    cleanups.push(other.remove);
    c.send({ type: "createWorkItem", requestId: 3, repo: other.repo, title: "Asked next", kind: "shell", cols: 80, rows: 24 });
    const next = (await c.message("workItemCreated", (m) => m.requestId === 3)).workItem;
    const headless = await d.startRoleSession(next.id, "Q", PROOFER);
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "finished");
    // A wait that measures time on purpose: a `headlessDropped` would have arrived within it.
    await pause(100, "no headlessDropped");
    expect(c.messages.some((m) => m.type === "headlessDropped")).toBe(false);
    expect((await (await client(url)).message("ready")).headless.map((h) => h.id)).toEqual([headless.id]);
  });

  it("changes nothing at an exit that arrives for a session it no longer lists", async () => {
    const quick = fakeAdapter();
    let exitFirst = (): void => {};
    // The first session gives its result at once, and its process exits, printing on its error stream, only when the case says so.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: async (options, listener) => {
        if (startedWith(options) !== "First?") return quick.start(options, listener);
        setTimeout(() => listener({ type: "result", text: "first", isError: false, usage: null }), 0);
        exitFirst = () => listener({ type: "exit", exitCode: 0, errorOutput: "late" });
        return { stop: () => Promise.resolve(), answer: () => {} };
      },
    };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 1 });
    await d.startRoleSession(workItem.id, "First?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    await d.startRoleSession(workItem.id, "Second?", PROOFER);
    await c.message("headlessDropped");
    const before = c.messages.length;
    exitFirst();
    // A wait that measures time on purpose: a message for the dropped session's late exit would have arrived within it.
    await pause(100, "no message for the late exit");
    // Every message but a pane's `output`: the work item's shell pane prints its own, which a slowed run delivered inside the wait, as #905's case met.
    expect(c.messages.slice(before).filter((m) => m.type !== "output")).toEqual([]);
    expect((await (await client(url)).message("ready")).headless.map((h) => [h.id, h.errorOutput])).toEqual([[2, ""]]);
  });

  it("changes nothing at a start that fails after its session ended: a session a stop ended keeps what ended it, and one that left the list is told to nobody and counts toward the bound no more", async () => {
    const quick = fakeAdapter();
    const rejects: (() => void)[] = [];
    // A start for the prompt "Slow?" fails only when the case says so, and any other prompt is answered at once.
    const roleAdapter: RoleAdapter = {
      name: "fake",
      features: ["role-tools", "permission-requests"],
      notice: () => Promise.resolve(null),
      start: (options, listener) =>
        startedWith(options) !== "Slow?" ? quick.start(options, listener) : new Promise((_, reject) => rejects.push(() => reject(new Error("the login shell found no CLI")))),
    };
    const { daemon: d, c, url, workItem } = await withWorkItem({ roleAdapter, keptHeadless: 1 });
    const start = async (prompt: string) => (await d.startRoleSession(workItem.id, prompt, PROOFER)).id;
    const stop = async (requestId: number, id: number) => {
      c.send({ type: "stopHeadless", requestId, id });
      await c.message("done", (m) => m.requestId === requestId);
    };
    const listed = async () => (await (await client(url)).message("ready")).headless.map((h) => [h.id, h.error, h.stopped]);
    // What the daemon told of headless sessions after the client's `before`th message. The work item's pane prints meanwhile.
    const toldSince = (before: number) => c.messages.slice(before).filter((m) => m.type === "headless" || m.type === "headlessDropped");
    // The adapter is called once git has named the repository's folder the proofer's commands are refused, after the session is listed, so the case waits for each call before its stop: the stop then falls while the adapter's start is under way.
    const called = (count: number) => c.until(() => (rejects.length === count ? true : undefined));
    // A session stopped while its adapter starts, and still listed.
    const first = await start("Slow?");
    await called(1);
    await stop(2, first);
    let before = c.messages.length;
    rejects[0]!();
    // A wait that measures time on purpose: a message for the run that started once its session was stopped would have arrived within it.
    await pause(100, "no message for the stopped session's run");
    expect(toldSince(before)).toEqual([]);
    expect(await listed()).toEqual([[first, "the session was stopped at a request before it finished", "request"]]);
    // A session stopped while its adapter starts, then dropped by the bound once a later session ended.
    const second = await start("Slow?");
    await called(2);
    await stop(4, second);
    const third = await start("Quick?");
    await c.message("headless", (m) => m.headless.id === third && m.headless.state === "finished");
    await c.message("headlessDropped", (m) => m.id === second);
    before = c.messages.length;
    rejects[1]!();
    // A wait that measures time on purpose: a message for the run that started once its session was dropped would have arrived within it.
    await pause(100, "no message for the dropped session's run");
    expect(toldSince(before)).toEqual([]);
    expect((await listed()).map(([id]) => id)).toEqual([third]);
  });
});
