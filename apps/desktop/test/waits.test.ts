// layer: process
// The waits of the suite, `waits.ts` (issue #977). The first groups read the
// wait for a state and the wait that measures time on purpose in this case's
// own process, with the waits of the daemon's client (`daemon-run.ts`); a
// case that reads a bound moves `Date` alone, so the bound is read without
// waiting it out. The last group runs fixture files under the
// configuration's own projects in a vitest of their own
// (`fixture-projects.ts`): a case of each layer reads its own limit, and a
// case that Vitest ends at its limit while a wait
// of the module still polls is followed by a case that counts the polls.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { WebSocketServer } from "ws";
import { client as daemonClient } from "./daemon-run";
import { runUnderProjects, type FixtureRun } from "./fixture-projects";
import { CASE_LIMIT_RATIO, CASE_MS, pause, POLL_MS, STATE_MS, until, within } from "./waits";

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** Real time in which a wait reads its clock many times over. */
const SEEN_MS = 300;

/** Starts the wait with `Date` held, and says whether it still waited 1 ms before `ms` had passed, and the message it ended with 1 ms after. */
async function boundOf(wait: () => Promise<unknown>, ms: number): Promise<{ before: boolean; after: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  try {
    const called = Date.now();
    let ended: string | undefined;
    const waiting = wait().then(
      () => (ended = "passed"),
      (error: Error) => (ended = error.message),
    );
    vi.setSystemTime(called + ms - 1);
    // A wait that measures time on purpose: the wait under test reads its clock many times in this span, and its fact is that it does not end in it.
    await pause(SEEN_MS, "many reads of the clock 1 ms short of the bound");
    const before = ended === undefined;
    vi.setSystemTime(called + ms + 1);
    await waiting;
    return { before, after: ended ?? "" };
  } finally {
    vi.useRealTimers();
  }
}

describe("the wait for a state (A5)", () => {
  it("gives the find's value once it gives one, an async find's among them, reading it again every `POLL_MS` or the interval the caller names until then", async () => {
    let reads = 0;
    expect([await until(() => ((reads += 1) >= 3 ? "ready" : undefined), "the third read"), reads]).toEqual(["ready", 3]);
    expect(await until(async () => 0, "a value that is not undefined")).toBe(0);
    expect(POLL_MS).toBe(20);
    // A find that never gives a value, read for 300 ms: about 15 times at `POLL_MS`, and about 3 times at an interval of 100 ms.
    for (const [poll, most] of [[undefined, 300 / POLL_MS + 1], [100, 4]] as const) {
      let count = 0;
      await expect(until(() => void (count += 1), "nothing", { ms: 300, poll })).rejects.toThrow("timed out after 300 ms waiting for nothing");
      expect(count, `reads at ${String(poll)}`).toBeGreaterThanOrEqual(2);
      expect(count, `reads at ${String(poll)}`).toBeLessThanOrEqual(most);
    }
  });

  it("fails after 30 s where the case names no bound, and after the longer bound it names, with a message that names what it waited for and the last value it read", async () => {
    expect(STATE_MS).toBe(30_000);
    const queued = { chain: "queued" };
    expect(await boundOf(() => until(() => undefined, "the chain running", { read: () => queued }), STATE_MS)).toEqual({ before: true, after: 'timed out after 30000 ms waiting for the chain running; the last value read was {"chain":"queued"}' });
    expect(await boundOf(() => until(() => undefined, "the chain running", { ms: 45_000 }), 45_000)).toEqual({ before: true, after: "timed out after 45000 ms waiting for the chain running; the last value read was undefined" });
  });

  it("words the whole message where the caller gives one, from the find's last value", async () => {
    await expect(until(() => undefined, "nothing", { ms: 0, fails: (last) => `the window never showed nothing, last ${String(last)}` })).rejects.toThrow(/^the window never showed nothing, last undefined$/u);
  });

  it("gives undefined in place of failing where the value has not come within the bound, `STATE_MS` where none is named, and the value where it came, for a wait whose running out is a result", async () => {
    let reads = 0;
    expect([await within(() => ((reads += 1) >= 3 ? "ready" : undefined)), reads]).toEqual(["ready", 3]);
    expect(await within(() => undefined, { ms: 100 })).toBeUndefined();
    expect(await boundOf(() => within(() => undefined), STATE_MS)).toEqual({ before: true, after: "passed" });
  });
});

describe("the waits of the daemon's client", () => {
  it("wait `STATE_MS` for a message where the case names no bound, and name every message the client held", async () => {
    const server = new WebSocketServer({ host: "127.0.0.1", port: 0 });
    await new Promise<void>((resolve) => server.once("listening", () => resolve()));
    cleanups.push(() => server.close());
    server.on("connection", (socket) => socket.send(JSON.stringify({ type: "pong" })));
    const c = await daemonClient(`ws://127.0.0.1:${String((server.address() as { port: number }).port)}`, null);
    await until(() => c.messages[0], "the server's one message");
    expect(await boundOf(() => c.message("ready"), STATE_MS)).toEqual({ before: true, after: 'timed out after 30000 ms waiting for a message `ready` that `() => true` takes; the last value read was [{"type":"pong"}]' });
    expect(await boundOf(() => c.until(() => undefined, 45_000), 45_000)).toEqual({ before: true, after: 'timed out after 45000 ms waiting for `() => undefined`; the last value read was [{"type":"pong"}]' });
  });
});

describe("the wait that measures time on purpose", () => {
  it("lets the span pass, and refuses a span that names no reason", async () => {
    const from = performance.now();
    await pause(200, "a timer of 200 ms the case asserts has passed");
    expect(performance.now() - from).toBeGreaterThanOrEqual(195);
    expect(() => pause(10, " ")).toThrow("a wait of 10 ms that measures time on purpose names no reason");
  });
});

describe("the waits in a run of the configuration's projects (A5, A6)", () => {
  let run: FixtureRun;
  /** What the fixture's cases wrote, by name. */
  const wrote = (name: string): string => {
    try {
      return readFileSync(join(run.out, name), "utf8");
    } catch {
      return `nothing; the run printed:\n${run.printed}`;
    }
  };

  beforeAll(() => {
    const waits = JSON.stringify(join(__dirname, "waits.ts"));
    const limit = (layer: string): string => [`// layer: ${layer}`, 'import { writeFileSync } from "node:fs";', 'import { join } from "node:path";', 'import { it } from "vitest";', `it("reads its limit", (context) => writeFileSync(join(process.env.FIXTURE_OUT ?? "", "${layer}-limit"), String(context.task.timeout)));`, ""].join("\n");
    run = runUnderProjects(
      {
        "limit.test.ts": limit("pty"),
        "app-limit.test.ts": limit("app"),
        "logic-limit.test.ts": limit("logic"),
        "ended.test.ts": [
          "// layer: process",
          'import { appendFileSync, readFileSync, writeFileSync } from "node:fs";',
          'import { join } from "node:path";',
          'import { it } from "vitest";',
          limit("process").split("\n").slice(4).join("\n"),
          'const reads = join(process.env.FIXTURE_OUT ?? "", "reads");',
          'const count = (): number => readFileSync(reads, "utf8").split("\\n").length - 1;',
          "// Each case loads the module of waits within its body, so the mark its wait reads is the setup file's.",
          'it("is ended at its limit while its wait polls", { timeout: 300 }, async () => {',
          `  const { until } = await import(${waits});`,
          '  await until(() => { appendFileSync(reads, "read\\n"); return undefined; }, "a state that never comes", { ms: 10_000 });',
          "});",
          'it("counts the ended case\'s polls", async () => {',
          `  const { pause } = await import(${waits});`,
          "  const before = count();",
          '  await pause(1_000, "the span in which the ended case\'s wait would poll fifty times");',
          '  writeFileSync(join(process.env.FIXTURE_OUT ?? "", "counted"), `${before} ${count()}`);',
          "});",
          "",
        ].join("\n"),
      },
      cleanups,
    );
  }, 90_000);

  it("gives a case of every layer twice the bound as its limit", () => {
    expect(CASE_MS).toBe(STATE_MS * CASE_LIMIT_RATIO);
    expect(CASE_LIMIT_RATIO).toBe(2);
    expect([wrote("logic-limit"), wrote("process-limit"), wrote("pty-limit"), wrote("app-limit")]).toEqual([String(CASE_MS), String(CASE_MS), String(CASE_MS), String(CASE_MS)]);
  });

  it("reads nothing more once Vitest has ended the case that made the wait, under the cases after it", () => {
    expect(run.printed).toContain("Test timed out in 300ms");
    const [before, after] = wrote("counted").split(" ").map(Number);
    // The wait polled while its case ran, every `POLL_MS` at most, and not once after Vitest ended it.
    expect(before, run.printed).toBeGreaterThan(0);
    expect(before, run.printed).toBeLessThanOrEqual(300 / POLL_MS + 1);
    expect(after, run.printed).toBe(before);
  });
});
