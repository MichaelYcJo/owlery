// layer: logic
import { appendFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LINE_BYTES, SessionLogWatch } from "../src/daemon/session-log";
import { CASE_MS, pause, until } from "./waits";

// A case refuses `fs.watch` and the read's open, as a full table of watches would. Every other case watches and reads as the system does.
const refuse = vi.hoisted(() => ({ on: false }));
vi.mock("node:fs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("node:fs")>();
  const refused = (call: string) => Object.assign(new Error(`EMFILE: too many open files, ${call}`), { code: "EMFILE" });
  return {
    ...actual,
    watch: ((...args: Parameters<typeof actual.watch>) => {
      if (refuse.on) throw refused("watch");
      return actual.watch(...args);
    }) as typeof actual.watch,
    openSync: ((...args: Parameters<typeof actual.openSync>) => {
      if (refuse.on) throw refused("open");
      return actual.openSync(...args);
    }) as typeof actual.openSync,
  };
});

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A log in a folder of the case's own, and a watch of it that keeps each line it hands on and each failure. */
function watched(before: string | null): { log: string; lines: string[]; failures: Error[]; watch: () => SessionLogWatch } {
  const folder = mkdtempSync(join(tmpdir(), "owlery-session-log-"));
  const log = join(folder, "session.jsonl");
  if (before !== null) writeFileSync(log, before);
  const lines: string[] = [];
  const failures: Error[] = [];
  const watch = () => {
    const made = new SessionLogWatch(log, (line) => lines.push(line), (error) => failures.push(error), 300);
    cleanups.push(() => made.end());
    return made;
  };
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  return { log, lines, failures, watch };
}

// The cases wait for a state under the one bound, which is past the limit of the layer `logic`, so a wait that runs out names what it read before Vitest ends its case.
describe("SessionLogWatch", { timeout: CASE_MS }, () => {
  it("hands on each line appended after it began once and whole, a line written in two parts among them, and skips a line longer than its bound to its end", async () => {
    const { log, lines, failures, watch } = watched('{"before":1}\n');
    watch();
    // A wait that measures time on purpose: each write waits for the read of the one before, so a line spans reads: the watch is armed at the next turn of the loop.
    for (const part of ['{"one":', `1}\n{"two":2}\n{"long":"`, "x".repeat(LINE_BYTES), "x".repeat(10), `"}\n{"three":3}\n${"y".repeat(LINE_BYTES)}\n${"z".repeat(LINE_BYTES + 1)}\n{"four":4}\n`]) {
      await pause(60, "the read of the write before");
      appendFileSync(log, part);
    }
    await until(() => (lines.length >= 5 ? true : undefined), "the five lines handed on", { read: () => lines });
    expect(lines).toEqual(['{"one":1}', '{"two":2}', '{"three":3}', "y".repeat(LINE_BYTES), '{"four":4}']);
    expect(failures).toEqual([]);
  });

  it("reads a log that stands only after it began from its first byte, and hands nothing on once it ended, though the read that ended it holds more lines", async () => {
    const { log, lines, failures, watch } = watched(null);
    const made = watch();
    writeFileSync(log, '{"one":1}\n');
    await until(() => (lines.length > 0 ? true : undefined), "the line of the log that came to stand");
    made.end();
    appendFileSync(log, '{"two":2}\n');
    // A wait that measures time on purpose: a watch that read on after its end would have handed the line on within it.
    await pause(60, "a read after the end");
    expect([lines, failures, made.open]).toEqual([['{"one":1}'], [], false]);
    const ending = watched("");
    const ends = new SessionLogWatch(
      ending.log,
      (line) => {
        ending.lines.push(line);
        ends.end();
      },
      (error) => ending.failures.push(error),
    );
    cleanups.push(() => ends.end());
    // A wait that measures time on purpose: the watch is armed at the next turn of the loop.
    await pause(30, "the watch armed");
    appendFileSync(ending.log, '{"one":1}\n{"two":2}\n');
    // The read that ended the watch holds both lines, so the second would come with the first.
    await until(() => (ending.lines.length > 0 ? true : undefined), "the first line of the read that ends the watch");
    expect([ending.lines, ending.failures]).toEqual([['{"one":1}'], []]);
    // A watch ended while it waits for its log neither fails when the wait would have run out nor reads the log once it stands.
    const unborn = watched(null);
    unborn.watch().end();
    // A wait that measures time on purpose: the watch's wait of 300 ms for its log runs out within it.
    await pause(450, "past the watch's wait for its log");
    writeFileSync(unborn.log, '{"one":1}\n');
    // A wait that measures time on purpose: a watch that read the log once it stood would have handed its line on within it.
    await pause(250, "a read of the log once it stood");
    expect([unborn.lines, unborn.failures]).toEqual([[], []]);
  });

  it("fails once and stops where the log does not stand within its wait", async () => {
    const { lines, failures, watch } = watched(null);
    const made = watch();
    await until(() => (failures.length > 0 ? true : undefined), "the failure of the wait for the log");
    // A wait that measures time on purpose: a watch that went on waiting would fail again within it.
    await pause(200, "a second failure");
    expect([lines, failures.map(({ message }) => message.replace(/^.*\//, "")), made.open]).toEqual([[], ["session.jsonl did not stand within 300 ms"], false]);
  });

  it("fails once where a log that stood only after it began can be neither watched nor read", async () => {
    const { log, lines, failures, watch } = watched(null);
    const made = watch();
    writeFileSync(log, '{"one":1}\n');
    refuse.on = true;
    cleanups.push(() => {
      refuse.on = false;
    });
    await until(() => (failures.length > 0 ? true : undefined), "the failure of the refused watch");
    // A wait that measures time on purpose: a watch that went on trying would fail again within it.
    await pause(200, "a second failure");
    expect([lines, failures.map(({ message }) => message), made.open]).toEqual([[], ["EMFILE: too many open files, watch"], false]);
  });
});
