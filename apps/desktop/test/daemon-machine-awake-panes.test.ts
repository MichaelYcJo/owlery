// layer: pty
// Keeping the Mac awake while a pane's agent works
// (`src/daemon/daemon-machine.ts`): the hold a working pane takes, the hold
// kept while another pane works and released at the last one's end, the
// choice that releases or takes it again, the hold that ends by itself or is
// lost, the display a heavy command holds beside a working pane, and no hold
// after the close at a pane's end. Each case reads a pane's agent state or
// its exit, so it needs this layer; the choice, its file and the holds of a
// headless session or of no session stand in `daemon-machine-awake.test.ts`.
// Every daemon runs on the fake adapter, on a temporary repository, and no
// case starts an agent.
import { describe, expect, it } from "vitest";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import { interruptToolCall, sessionLog } from "./interrupted-turn";
import { cleanups, client, daemonWithWorkItem, paneWorkWorld } from "./daemon-run";
import { holder, told } from "./keep-awake-cases";
import { pause } from "./waits";
import { sharedWorld } from "./worlds";

/** The world of `daemonWithWorkItem`, built once for a run and shared by its files (`worlds.ts#sharedWorld`). */
const paneWork = sharedWorld("daemon-run.ts", paneWorkWorld);

describe("keeping the Mac awake", () => {
  const START = { type: "start", cols: 80, rows: 24 };
  const stateOf = (m: Extract<ServerMessage, { type: "inbox" }>, id: number) => m.sessions.find((s) => s.id === id)?.state;

  /** A daemon given a counting holder, with two clients, and panes whose process ends when a line arrives. */
  async function held(options: Partial<DaemonOptions> = {}) {
    const { holdAwake, wakeDisplay, seen } = holder();
    const { daemon: d, url } = await daemonWithWorkItem(paneWork, { holdAwake, wakeDisplay, commandFor: () => ({ command: "/bin/sh", args: ["-c", "read line; exit 0"], env: {} }), ...options });
    const c = await client(url);
    const ready = await c.message("ready");
    const bystander = await client(url);
    await bystander.message("ready");
    let requestId = 1;
    /** Opens a pane of a kind that reports state. */
    const pane = async () => {
      const asked = requestId++;
      c.send({ ...START, kind: "claude", requestId: asked, workItemId: 1 });
      return (await c.message("started", (m) => m.requestId === asked)).session;
    };
    /** Opens a pane whose agent then sends a prompt, and waits until the inbox lists it as working. */
    const workingPane = async () => {
      const session = await pane();
      d.agentEvent(session.id, "UserPromptSubmit", {});
      await c.message("inbox", (m) => stateOf(m, session.id) === "working");
      return session;
    };
    return { daemon: d, url, c, bystander, both: [c, bystander], ready, seen, pane, workingPane };
  }

  it("holds once when a pane's agent begins to work, tells every client, and holds no second time for a second working pane", async () => {
    const { daemon: d, c, both, seen, pane } = await held();
    const first = await pane();
    const second = await pane();
    expect(seen.held).toBe(0);
    d.agentEvent(first.id, "UserPromptSubmit", {});
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen.held).toBe(1);
    d.agentEvent(second.id, "UserPromptSubmit", {});
    await c.message("inbox", (m) => stateOf(m, second.id) === "working");
    expect(seen).toMatchObject({ held: 1, released: 0 });
    for (const each of both) expect(told(each)).toEqual([{ choice: "working", held: true }]);
  });

  it.each(["asks a permission", "exits", "is closed", "is interrupted"] as const)("keeps the hold while one of two panes still works, and releases it once when the other %s, telling every client", async (end) => {
    const { daemon: d, url, c, both, seen, workingPane } = await held();
    const first = await workingPane();
    const second = await workingPane();
    d.agentEvent(first.id, "Stop", {});
    await c.message("inbox", (m) => stateOf(m, first.id) === "finished");
    expect(seen).toMatchObject({ held: 1, released: 0 });
    expect(told(c)).toEqual([{ choice: "working", held: true }]);
    if (end === "asks a permission") d.agentEvent(second.id, "PermissionRequest", {});
    if (end === "exits") c.send({ type: "input", id: second.id, data: "go\n" });
    if (end === "is closed") c.send({ type: "close", id: second.id });
    // The person presses Esc during the pane's Bash call, which its session log tells and no hook does.
    if (end === "is interrupted") await interruptToolCall(d, second.id, sessionLog(cleanups));
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
    // A pane that exited keeps `working` as its last state, and no longer counts.
    expect((await (await client(url)).message("ready")).keepAwake).toEqual({ choice: "working", held: false });
  });

  it("releases the hold of a working pane when a client chooses `never`, and holds for no pane that begins to work afterwards", async () => {
    const { c, both, seen, workingPane } = await held();
    await workingPane();
    expect(seen).toMatchObject({ held: 1, released: 0 });
    c.send({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect((await each.message("keepAwake", (m) => m.keepAwake.choice === "never")).keepAwake).toEqual({ choice: "never", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1 });
    await workingPane();
    expect(seen).toMatchObject({ held: 1, released: 1 });
    for (const each of both) expect(told(each)).toEqual([{ choice: "working", held: true }, { choice: "never", held: false }]);
  });

  it("tells every client of a choice that leaves the hold as it was, and holds again for a working pane when the choice returns to `working`", async () => {
    const { c, both, seen, workingPane } = await held();
    c.send({ type: "setKeepAwake", choice: "never" });
    for (const each of both) expect((await each.message("keepAwake")).keepAwake).toEqual({ choice: "never", held: false });
    await workingPane();
    expect(seen.held).toBe(0);
    c.send({ type: "setKeepAwake", choice: "working" });
    for (const each of both) expect((await each.message("keepAwake", (m) => m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: true });
    expect(seen).toMatchObject({ held: 1, released: 0 });
  });

  it("tells every client when the hold ends by itself, releases nothing, and holds again when another pane's agent begins to work", async () => {
    const { both, seen, workingPane } = await held();
    await workingPane();
    seen.lose();
    for (const each of both) expect((await each.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 0 });
    await workingPane();
    for (const each of both) await each.until(() => (told(each).length === 3 ? true : undefined));
    expect(seen).toMatchObject({ held: 2, released: 0 });
    for (const each of both) expect(told(each).map((k) => k.held)).toEqual([true, false, true]);
  });

  it("holds nothing, and tells no client of a hold, where the holder reports the hold lost before it returns", async () => {
    let asked = 0;
    const { both, workingPane, ready } = await held({
      holdAwake: (lost) => {
        asked++;
        lost();
        return { release: () => undefined };
      },
    });
    expect(ready.keepAwake).toEqual({ choice: "working", held: false });
    await workingPane();
    expect(asked).toBeGreaterThan(0);
    for (const each of both) expect(told(each)).toEqual([]);
  });

  it("holds the display too and wakes it once at each heavy command's start while one holds a turn, releases the display's hold with the last heavy command, keeps the hold from idle sleep a working pane wants, and asks nothing under `never` (scenario J)", async () => {
    const { daemon: d, c, seen, workingPane } = await held();
    const giver = d.turnGiver();
    const ask = (name: string) => giver.ask({ folder: `/elsewhere/${name}`, name, place: "build", alone: false });
    // Under `working`, with no session working, a heavy command alone holds the Mac and its display.
    const first = await ask("first").turn;
    expect((await c.message("keepAwake")).keepAwake).toEqual({ choice: "working", held: true });
    const second = ask("second");
    first?.end();
    (await second.turn)?.end();
    expect((await c.message("keepAwake", (m) => !m.keepAwake.held)).keepAwake).toEqual({ choice: "working", held: false });
    expect(seen).toMatchObject({ held: 1, released: 1, displays: [true], wakes: 2 });
    // A pane that works holds the Mac from idle sleep, and a heavy command adds the display to that hold until it ends.
    await workingPane();
    const third = await ask("third").turn;
    await c.until(() => (seen.held === 3 ? true : undefined));
    third?.end();
    await c.until(() => (seen.held === 4 ? true : undefined));
    expect(seen).toMatchObject({ held: 4, released: 3, displays: [true, false, true, false], wakes: 3 });
    // Under `never` nothing is held and no display is woken, whatever runs.
    c.send({ type: "setKeepAwake", choice: "never" });
    await c.message("keepAwake", (m) => m.keepAwake.choice === "never");
    const fourth = await ask("fourth").turn;
    // A wait that measures time on purpose: the heavy command holds its turn within it, and under `never` nothing is held.
    await pause(100, "the heavy command's turn");
    fourth?.end();
    // A wait that measures time on purpose: a hold or a wake at the turn's end would have come within it.
    await pause(100, "no hold at the turn's end");
    expect(seen).toMatchObject({ held: 4, released: 4, displays: [true, false, true, false], wakes: 3 });
  });

  it("holds nothing once it closed, though its choice is `always` and a pane's process ends afterwards", async () => {
    const { daemon: d, c, seen, pane } = await held();
    await pane();
    c.send({ type: "setKeepAwake", choice: "always" });
    await c.message("keepAwake", (m) => m.keepAwake.held);
    await d.close();
    // A wait that measures time on purpose: a hold after the close, at the pane's end, would have come within it.
    await pause(300, "no hold after the close");
    expect(seen).toMatchObject({ held: 1, released: 1 });
  });
});
