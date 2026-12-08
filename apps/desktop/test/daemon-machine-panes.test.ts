// layer: pty
// The caps on the machine that a pane's own process reads
// (`src/daemon/daemon-machine.ts`): the scrollback each pane's buffer keeps,
// which the case reads from what the pane printed, and the count of the
// agents that run as a pane of a kind that reports its state opens and its
// process ends. Each case starts a pane and reads its output or its exit, so
// it needs this layer; the caps a case reads with no pane stand in
// `daemon-machine.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import type { Machine } from "../src/shared/protocol-machine";
import { daemon, client } from "./daemon-run";
import { START, reader, machined } from "./daemon-machine-cases";

describe("the caps on the machine, as a pane reads them", () => {
  const told = (c: { messages: ServerMessage[] }): Machine[] => c.messages.flatMap((m) => (m.type === "machine" ? [m.machine] : []));

  /** A pane's process that prints, at each number it reads, as many `x` and then a `!`, with no line break, so the output a pane's buffer keeps is cut at its count of characters. */
  const PRINTS = { command: "/bin/sh", args: ["-c", "stty -echo; while read n; do head -c \"$n\" /dev/zero | tr '\\0' x; printf '!'; done"], env: {} };
  /** Has the pane print `count` characters and a `!`, and waits until the client has its `!` number `printed`. */
  const print = async (c: Awaited<ReturnType<typeof client>>, id: number, count: number, printed: number): Promise<void> => {
    c.send({ type: "input", id, data: `${String(count)}\r` });
    await c.until(() => (c.messages.reduce((marks, m) => marks + (m.type === "output" && m.id === id ? m.data.split("!").length - 1 : 0), 0) >= printed ? true : undefined));
  };
  /** What the daemon replays of a pane to a client that attaches it now. */
  const replayOf = async (c: Awaited<ReturnType<typeof client>>, id: number): Promise<string> => {
    const replays = () => c.messages.filter((m): m is Extract<ServerMessage, { type: "replay" }> => m.type === "replay" && m.id === id);
    const before = replays().length;
    c.send({ type: "attach", id });
    return (await c.until(() => replays()[before])).data;
  };

  it("keeps 256 characters of each pane's output for each line of the scrollback, 1,280,000 at its default of 5,000 lines (scenario B1)", async () => {
    const { c } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_500_000, 1);
    const replay = await replayOf(c, id);
    expect(replay.length).toBe(1_280_000);
    expect(replay.endsWith("x!")).toBe(true);
  });

  it("moves the limit of every live pane's buffer when a person sets the scrollback, drops the older output at once where it is smaller, gives a pane started later the same, and keeps the value for the daemon started next (scenario B2)", async () => {
    const { daemon: d, runDir, c, bystander } = await machined({ commandFor: () => PRINTS });
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const { id } = (await c.message("started", (m) => m.requestId === 1)).session;
    await print(c, id, 1_000_000, 1);
    // A smaller scrollback drops what its 256 characters a line do not hold, with nothing printed since.
    c.send({ type: "setCaps", requestId: 2, scrollback: 1000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 1000);
    expect((await replayOf(c, id)).length).toBe(256_000);
    // A larger one keeps more of what is printed afterwards.
    c.send({ type: "setCaps", requestId: 3, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000);
    expect(readFileSync(join(runDir, "limits.json"), "utf8")).toBe('{"scrollback":20000}');
    await print(c, id, 2_000_000, 2);
    expect((await replayOf(c, id)).length).toBe(256_000 + 2_000_001);
    // "Use the default" returns it to 5,000 lines, and the buffer that held more drops its older output.
    c.send({ type: "setCaps", requestId: 4, scrollback: null });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === null && told(bystander).length === 3);
    expect((await replayOf(c, id)).length).toBe(1_280_000);
    c.send({ type: "setCaps", requestId: 5, scrollback: 20_000 });
    await bystander.message("machine", (m) => m.machine.scrollback?.set === 20_000 && told(bystander).length === 4);
    await d.close();

    // The daemon started next on the run folder reads it, and a pane it starts keeps 5,120,000 characters.
    const { url } = await daemon({ runDir, machine: reader().machine, commandFor: () => PRINTS });
    const again = await client(url);
    expect((await again.message("ready")).machine?.scrollback).toEqual({ proposed: 5000, set: 20_000 });
    again.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    const pane = (await again.message("started", (m) => m.requestId === 1)).session.id;
    await print(again, pane, 5_500_000, 1);
    expect((await replayOf(again, pane)).length).toBe(5_120_000);
  });

  it("tells every client the count of the agents that run when a pane of a kind that reports its state opens and when its process ends, and nothing when a shell opens", async () => {
    const { c, both } = await machined();
    c.send({ ...START, kind: "shell", requestId: 1, workItemId: 1 });
    await c.message("started", (m) => m.requestId === 1);
    c.send({ ...START, kind: "claude", requestId: 2, workItemId: 1 });
    const pane = (await c.message("started", (m) => m.requestId === 2)).session;
    for (const each of both) expect((await each.message("machine")).machine.agents.running).toBe(1);
    c.send({ type: "input", id: pane.id, data: "\n" });
    for (const each of both) await each.message("machine", (m) => m.machine.agents.running === 0);
    for (const each of both) expect(told(each).map((m) => m.agents.running)).toEqual([1, 0]);
  });
});
