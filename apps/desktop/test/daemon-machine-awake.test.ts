// layer: daemon
// Keeping the Mac awake (`src/daemon/daemon-machine.ts`): the choice and the
// file that keeps it, the hold while a headless session works or the choice
// is `always`, and the hold's loss. Every daemon runs on the fake adapter, on
// a temporary repository, and no case starts an agent or a pane. The holds of
// a pane's agent that works, and of a heavy command beside it, stand in
// `daemon-machine-awake-panes.test.ts`, and the read of a file that holds no
// choice, by a call, in `keep-awake-store.test.ts`.
import { existsSync, mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type DaemonOptions } from "../src/daemon/daemon";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { cleanups, daemon, client, PROOFER } from "./daemon-run";
import { holder, told } from "./keep-awake-cases";
import { pause, until } from "./waits";

describe("keeping the Mac awake", () => {
  const START = { type: "start", cols: 80, rows: 24 };

  /** A run folder of the case's own, removed after it. */
  function runFolder(): string {
    const dir = mkdtempSync(join(tmpdir(), "owlery-keep-awake-"));
    cleanups.push(() => removeFolder(dir));
    return dir;
  }

  /** A daemon given a counting holder, with two clients, and no work item: a case that needs one creates it. */
  async function held(options: Partial<DaemonOptions> = {}) {
    const { holdAwake, wakeDisplay, seen } = holder();
    const { daemon: d, url } = await daemon({ holdAwake, wakeDisplay, ...options });
    const c = await client(url);
    const ready = await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    let requestId = 1;
    /** Sends a message that has no answer, and after it a start the daemon refuses: the refusal arrives once the daemon has handled both. */
    const sendAndWait = async (message: object) => {
      const asked = requestId++;
      c.send(message);
      c.send({ ...START, kind: "shell", requestId: asked, workItemId: 999 });
      await c.message("error", (m) => m.requestId === asked);
    };
    return { daemon: d, url, c, bystander, both: [c, bystander], ready, seen, sendAndWait };
  }

  it("says in `ready` that the choice is `working` and nothing is held where its run folder holds no choice, and holds nothing", async () => {
    const runDir = runFolder();
    const { ready, seen } = await held({ runDir });
    expect(ready.keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 0, released: 0 });
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
  });

  it.each([
    ["finishes", {}, "finished"],
    ["fails", { fail: "exit" }, "failed"],
  ] as const)("holds while a headless session works, with no pane working, and releases the hold when it %s", async (_, adapter, last) => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const { daemon: d, c, both, seen } = await held({ worktreesRoot: made.root, roleAdapter: fakeAdapter({ ...adapter, delayMs: 100 }) });
    // The creation names no kind of pane, so it opens none (`daemon-creation-no-pane.test.ts`).
    c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title: "Asked in", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(seen.held).toBe(0);
    await d.startRoleSession(workItem.id, "Which owl?", PROOFER);
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await c.message("headless", (m) => m.headless.state === last);
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });

  it("holds under `always` with no session, tells every client the choice and the hold in one message, still asks to exit once it is idle, and releases the hold when it closes", async () => {
    let idle = 0;
    const { daemon: d, c, bystander, both, seen } = await held({ idleExitMs: 100, onIdle: () => idle++ });
    bystander.send({ type: "setKeepAwake", choice: "always" });
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "always", held: true });
    for (const each of both) expect(told(each)).toEqual([{ choice: "always", held: true }]);
    c.socket.close();
    bystander.socket.close();
    await until(() => (idle > 0 ? true : undefined), "the ask to exit once both clients left");
    // A wait that measures time on purpose: a second call of `onIdle` would have come within it, an idle limit of 100 ms after the first.
    await pause(300, "no second onIdle");
    expect(idle).toBe(1);
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await d.close();
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });

  it("holds from its start, and says so in `ready`, where the daemon before it on the same run folder was told `always`, from a file the user alone can read", async () => {
    const runDir = runFolder();
    const before = await held({ runDir });
    before.c.send({ type: "setKeepAwake", choice: "always" });
    await before.c.message("keepAwake");
    await before.daemon.close();
    expect(readFileSync(join(runDir, "keep-awake.json"), "utf8")).toBe('{"choice":"always"}');
    expect(statSync(join(runDir, "keep-awake.json")).mode & 0o777).toBe(0o600);

    const { holdAwake, seen } = holder();
    const { url } = await daemon({ runDir, holdAwake });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
  });

  it("tells no client and writes no file for the choice that already stands, and takes one of the three after it", async () => {
    const runDir = runFolder();
    const { both, seen, sendAndWait } = await held({ runDir });
    // A choice that is none of the three and an absent one are refused by `keep-awake-store.test.ts`'s call of `keepAwakeTaken`; the case reads the refusal of the one that stands.
    await sendAndWait({ type: "setKeepAwake", choice: "working" });
    for (const each of both) expect(told(each)).toEqual([]);
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
    expect(seen.held).toBe(0);
    // The choice still stands, and the daemon still takes one of the three.
    await sendAndWait({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect(told(each)).toEqual([{ choice: "never", held: false }]);
    expect(readFileSync(join(runDir, "keep-awake.json"), "utf8")).toBe('{"choice":"never"}');
  });

  it("takes no loss of a hold it released for the loss of the hold that stands", async () => {
    const { url, c, both, seen } = await held();
    c.send({ type: "setKeepAwake", choice: "always" });
    await c.message("keepAwake", (m) => m.keepAwake.held);
    const loseFirst = seen.lose;
    c.send({ type: "setKeepAwake", choice: "never" });
    await c.message("keepAwake", (m) => m.keepAwake.choice === "never");
    c.send({ type: "setKeepAwake", choice: "always" });
    for (const each of both) await each.until(() => (told(each).length === 3 ? true : undefined));
    loseFirst();
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
    for (const each of both) expect(told(each).map((k) => k.held)).toEqual([true, false, true]);
    expect(seen).toMatchObject({ held: 2, released: 1 });
  });

  it("sends no `keepAwake` in `ready`, and takes no choice, where it is given no holder", async () => {
    const runDir = runFolder();
    const { url } = await daemon({ runDir });
    const c = await client(url);
    expect(Object.keys(await c.message("ready")).sort()).toEqual(["accounts", "agentNotice", "answersUnknown", "archived", "budgets", "defaultAccountId", "handsLimits", "headless", "lastLook", "paneKinds", "refreshesUsage", "releases", "repositories", "sessions", "stageModels", "type", "workItems"]);
    c.send({ type: "setKeepAwake", choice: "always" });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 999 });
    await c.message("error", (m) => m.requestId === 1);
    expect(told(c)).toEqual([]);
    expect(existsSync(join(runDir, "keep-awake.json"))).toBe(false);
    expect("keepAwake" in (await (await client(url)).message("ready"))).toBe(false);
  });

  it("stays up and keeps the choice where its run folder cannot be written, and says so in its log", async () => {
    const said: unknown[][] = [];
    const error = console.error;
    console.error = (...args: unknown[]) => void said.push(args);
    cleanups.push(() => {
      console.error = error;
    });
    const { url, c, seen } = await held({ runDir: join(runFolder(), "removed") });
    c.send({ type: "setKeepAwake", choice: "always" });
    expect((await c.message("keepAwake")).keepAwake).toEqual({ choice: "always", held: true });
    expect(seen.held).toBe(1);
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "always", held: true });
    expect(said.map((args) => String(args[0]))).toEqual([expect.stringMatching(/^the choice of when to keep the Mac awake was not written: /)]);
  });
});
