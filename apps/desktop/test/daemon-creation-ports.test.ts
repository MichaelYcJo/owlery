// layer: pty
// The ports of a work item at its creation and at the daemon's start
// (`src/daemon/daemon-creation.ts`, `src/daemon/worktree-ports.ts`): the
// block a creation gives, the one a start gives a work item that holds none,
// what a pane of the work item is started with, and a work item made where
// no block is free. Every daemon runs on the fake adapter, on a temporary
// repository, with a probe that refuses no port (`daemon-run.ts#PORTS_FREE`),
// and no case starts an agent. The block a delete frees stands in
// `daemon-work-items-archive.test.ts`, and a creation from issues in
// `daemon-creation-issues.test.ts`.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { PaneStart } from "../src/daemon/daemon-panes";
import { noBlockSaid } from "../src/daemon/worktree-ports";
import { FIRST_BLOCK, PORTS_FREE, SECOND_BLOCK, cleanups, client, daemon } from "./daemon-run";
import { temporaryRepository, writeStore } from "./repositories";
import { createWorktree } from "../src/daemon/worktrees";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the ports of a work item", () => {
  /** A temporary repository with a run folder beside it. */
  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    return { ...made, runDir };
  }

  /** A pane's command that records the start it was made from and stays alive. */
  function recording() {
    const starts: PaneStart[] = [];
    const commandFor = (_kind: string, _id: number, start: PaneStart) => {
      starts.push(start);
      return { command: "/bin/sh", args: ["-c", "sleep 30"], env: {} };
    };
    return { starts, commandFor };
  }

  /** The ports `repositories.json` holds for each work item, in the file's order. */
  const storedPorts = (runDir: string): unknown[] => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { ports?: unknown }[] }[] }).repositories.flatMap((r) => r.workItems.map((w) => w.ports));

  it("gives a work item the pool's first block at its creation, a second work item the next block, keeps both in repositories.json, sends each with its work item, and starts each pane of a work item with its block (S1, S2, S5)", async () => {
    const { repo, root, runDir } = repository();
    const { starts, commandFor } = recording();
    const { url } = await daemon({ runDir, worktreesRoot: root, commandFor });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "First", kind: "shell", cols: 80, rows: 24 });
    const first = await c.message("workItemCreated", (m) => m.requestId === 1);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Second", kind: "claude", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect([first.workItem.ports, second.workItem.ports]).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
    expect(storedPorts(runDir)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
    expect(starts.map(({ ports }) => ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems.map((w) => w.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
  });

  it("gives each work item of a repositories.json an earlier build wrote a block at the daemon's start, before any client reads the lists, none the same, and keeps a block a work item holds without probing it again (S7)", async () => {
    const { repo, root, runDir } = repository();
    const places = [];
    for (const title of ["One", "Two", "Three"]) {
      const { repo: _repo, ...place } = await createWorktree({ folder: repo, title, root });
      places.push({ id: places.length + 1, title, createdAt: 1, ...place });
    }
    writeStore(runDir, repo, places);
    const asked: number[] = [];
    const { url, daemon: d } = await daemon({ runDir, worktreesRoot: root, ports: { refused: async (port) => (asked.push(port), false) } });
    const ready = await (await client(url)).message("ready");
    expect(ready.workItems.map((w) => w.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK, { first: 41020, count: 10 }]);
    expect(storedPorts(runDir)).toEqual([FIRST_BLOCK, SECOND_BLOCK, { first: 41020, count: 10 }]);
    await d.close();
    // A held block is kept at the next start, whatever the probe answers of its ports, and none is probed.
    asked.length = 0;
    const again = await daemon({ runDir, worktreesRoot: root, ports: { refused: async (port) => (asked.push(port), true) } });
    expect((await (await client(again.url)).message("ready")).workItems.map((w) => w.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK, { first: 41020, count: 10 }]);
    expect(asked).toEqual([]);
  });

  it("makes a work item where every block is held or in use, holding no ports, starts its panes with none, says why in the daemon's log, and gives it a block at the next start where one is free (S9)", async () => {
    const { repo, root, runDir } = repository();
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { starts, commandFor } = recording();
    const pool = { first: 41000, last: 41000 };
    const { url, daemon: d } = await daemon({ runDir, worktreesRoot: root, commandFor, ports: { ...PORTS_FREE, pool } });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "First", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 1)).workItem.ports).toEqual(FIRST_BLOCK);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Second", kind: "shell", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.ports).toBeNull();
    expect(starts.map(({ ports }) => ports)).toEqual([FIRST_BLOCK, null]);
    expect(storedPorts(runDir)).toEqual([FIRST_BLOCK, null]);
    expect(logged.mock.calls.map((call) => call[0])).toContain(noBlockSaid(second.workItem.id, pool));
    await d.close();
    const again = await daemon({ runDir, worktreesRoot: root, ports: { ...PORTS_FREE, pool: { first: 41000, last: 41010 } } });
    expect((await (await client(again.url)).message("ready")).workItems.map((w) => w.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK]);
  });

  it("gives no work item a block at the daemon's start where every block has a port in use, says so in the log for each, and probes the pool once and not again for each work item after the first (S9)", async () => {
    const { repo, root, runDir } = repository();
    const places = [];
    for (const title of ["One", "Two", "Three"]) {
      const { repo: _repo, ...place } = await createWorktree({ folder: repo, title, root });
      places.push({ id: places.length + 1, title, createdAt: 1, ...place });
    }
    writeStore(runDir, repo, places);
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const asked: number[] = [];
    const pool = { first: 41000, last: 41010 };
    const { url } = await daemon({ runDir, worktreesRoot: root, ports: { pool, refused: async (port) => (asked.push(port), true) } });
    expect((await (await client(url)).message("ready")).workItems.map((w) => w.ports)).toEqual([null, null, null]);
    expect(asked.sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, n) => 41000 + n));
    expect(logged.mock.calls.map((call) => call[0])).toEqual(expect.arrayContaining([1, 2, 3].map((id) => noBlockSaid(id, pool))));
  });
});
