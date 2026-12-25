// layer: daemon
// The ports a daemon's start gives the work items of a repositories.json
// that hold none (`src/daemon/worktree-ports.ts`): a block for each, none the
// same, a held block kept unprobed, and none where every block has a port in
// use. Every daemon runs on the fake adapter, on a temporary repository, and
// no case starts an agent or a pane. The block a creation gives stands in
// `daemon-creation-ports.test.ts`.
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { noBlockSaid } from "../src/daemon/worktree-ports";
import { FIRST_BLOCK, SECOND_BLOCK, cleanups, client, daemon } from "./daemon-run";
import { temporaryRepository, writeStore } from "./repositories";
import { createWorktree } from "../src/daemon/worktrees";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("the ports of a work item at the daemon's start", () => {
  /** A temporary repository with a run folder beside it. */
  function repository() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    return { ...made, runDir };
  }

  /** The ports `repositories.json` holds for each work item, in the file's order. */
  const storedPorts = (runDir: string): unknown[] => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { ports?: unknown }[] }[] }).repositories.flatMap((r) => r.workItems.map((w) => w.ports));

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
    // The start holds no block a work item holds no more, so a choice after the first is deleted gives its block (#1981, P3).
    d["parts"].store.setWorkItem(1, { ports: null });
    const claim = await d["parts"].portClaims.claim();
    expect(claim.ports).toEqual(FIRST_BLOCK);
    d["parts"].store.setWorkItem(1, { ports: claim.ports });
    claim.done();
    await d.close();
    // A held block is kept at the next start, whatever the probe answers of its ports, and none is probed.
    asked.length = 0;
    const again = await daemon({ runDir, worktreesRoot: root, ports: { refused: async (port) => (asked.push(port), true) } });
    expect((await (await client(again.url)).message("ready")).workItems.map((w) => w.ports)).toEqual([FIRST_BLOCK, SECOND_BLOCK, { first: 41020, count: 10 }]);
    expect(asked).toEqual([]);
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
