// layer: logic
// What the app's client of the daemon (`src/main/daemon-client.ts`) reads
// from files and values: whether a daemon's `daemon.json` names another build
// than the script the app would start, a stop where no `daemon.json`
// stands, and whether the lists of a daemon's `ready` show it runs nothing.
// Each case writes under a temporary folder or gives the lists as values, and
// starts no process; the cases that start a stand-in daemon are
// `daemon-client.test.ts`'s.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { otherBuild, runsNothing, stopDaemon } from "../src/main/daemon-client";

const dirs: string[] = [];
function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), "owlery-daemon-client-"));
  dirs.push(dir);
  return dir;
}
/** Writes a script that stands in for the daemon's, and returns its path. */
function script(dir: string, body: string, name = "daemon.cjs"): string {
  const file = join(dir, name);
  writeFileSync(file, body);
  return file;
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("otherBuild", () => {
  // The SHA-256 of the bytes `abc`, which the script below holds.
  const ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

  it("is false where the daemon's daemon.json holds the build of the script the app would start", () => {
    const dir = scratch();
    expect(otherBuild({ port: 1, token: "t", pid: 2, build: ABC }, script(dir, "abc"))).toBe(false);
  });

  it("is false where the daemon's daemon.json holds the build of the script the app would start and names a script at another path, as a daemon started from a copy of the app's files does", () => {
    const dir = scratch();
    expect(otherBuild({ port: 1, token: "t", pid: 2, build: ABC, script: join(dir, "builds", ABC, "daemon.js") }, script(dir, "abc"))).toBe(false);
  });

  it("is true where the daemon's daemon.json holds no build, as a daemon of an earlier build leaves it, or one that differs", () => {
    const dir = scratch();
    const file = script(dir, "abc");
    expect(otherBuild({ port: 1, token: "t", pid: 2 }, file)).toBe(true);
    expect(otherBuild({ port: 1, token: "t", pid: 2, build: ABC.replace("ba", "ab") }, file)).toBe(true);
    // Neither side could read its script: nothing says the two are one build.
    expect(otherBuild({ port: 1, token: "t", pid: 2 }, join(dir, "no-such.cjs"))).toBe(true);
  });
});

describe("stopDaemon", () => {
  it("is done at once where the run folder holds no daemon.json", async () => {
    await expect(stopDaemon(scratch())).resolves.toBeUndefined();
  });
});

/** What a daemon that runs nothing lists in its `ready`: a pane that ended, which keeps its last state, headless sessions that ended, and chains that do not run. */
const IDLE = {
  sessions: [{ id: 1, alive: false, state: "working" }],
  headless: [
    { id: 1, state: "finished" },
    { id: 2, state: "failed" },
  ],
  workItems: [
    { id: 1, chain: null },
    { id: 2, chain: { state: "stopped" } },
    { id: 3, chain: { state: "parked" } },
    { id: 4, chain: { state: "rested" } },
  ],
};

/** What a daemon lists that runs one thing beside what `IDLE` lists, by the thing it runs. */
const RUNS: [string, object][] = [
  ["a live pane", { ...IDLE, sessions: [...IDLE.sessions, { id: 2, alive: true, state: null }] }],
  ["a working headless session", { ...IDLE, headless: [...IDLE.headless, { id: 3, state: "working" }] }],
  ["a queued headless session", { ...IDLE, headless: [...IDLE.headless, { id: 3, state: "queued" }] }],
  ["a running chain", { ...IDLE, workItems: [...IDLE.workItems, { id: 5, chain: { state: "running" } }] }],
];

describe("runsNothing", () => {
  it("is true of lists that hold no live pane, no headless session but one that finished or failed, and no running chain, and of empty lists", () => {
    expect(runsNothing({ type: "ready", ...IDLE })).toBe(true);
    expect(runsNothing({ type: "ready", sessions: [], headless: [], workItems: [] })).toBe(true);
  });

  it.each(RUNS)("is false of lists that hold %s", (_what, lists) => {
    expect(runsNothing({ type: "ready", ...lists })).toBe(false);
  });

  it("is true of a daemon that only waits, for the checks of a pull request and for the work a build is built after (#2049, S16)", () => {
    const waits = [
      { id: 5, chain: null, pullRequest: { state: "open", checks: "pending" } },
      { id: 6, chain: { state: "rested", waits: "prerequisites" } },
    ];
    expect(runsNothing({ type: "ready", ...IDLE, workItems: [...IDLE.workItems, ...waits] })).toBe(true);
  });

  it("is false where the daemon says that a change is under way, whatever its lists hold (#2049, S9)", () => {
    expect(runsNothing({ type: "ready", ...IDLE, changing: true })).toBe(false);
  });

  it("is false where one of the three lists is missing or no list, as a daemon of a build before the repositories sends them", () => {
    expect(runsNothing({ type: "ready" })).toBe(false);
    expect(runsNothing({ type: "ready", ...IDLE, sessions: undefined })).toBe(false);
    expect(runsNothing({ type: "ready", ...IDLE, headless: {} })).toBe(false);
    expect(runsNothing({ type: "ready", ...IDLE, workItems: "none" })).toBe(false);
  });

  it("counts an entry that is not of the shape it reads as one that runs", () => {
    for (const sessions of [[{ id: 1 }], [{ id: 1, alive: "no" }], [null]]) expect(runsNothing({ type: "ready", ...IDLE, sessions }), JSON.stringify(sessions)).toBe(false);
    for (const headless of [[{ id: 1 }], [7]]) expect(runsNothing({ type: "ready", ...IDLE, headless }), JSON.stringify(headless)).toBe(false);
    for (const workItems of [[{ id: 1 }], [{ id: 1, chain: {} }], [{ id: 1, chain: "stopped" }], ["work"]]) expect(runsNothing({ type: "ready", ...IDLE, workItems }), JSON.stringify(workItems)).toBe(false);
  });
});
