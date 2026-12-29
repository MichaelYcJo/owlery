// layer: logic
// How long the reads that judge a merge have failed (`src/daemon/read-failures.ts`,
// H7 of #2016): which failed reads count, when they make the hour, and what
// begins the count anew, from times alone. What a work item's pull request
// stores of that hour stands in `pull-request-watch.test.ts`, and a daemon
// whose reads fail in `watch-merge-unread.test.ts`.
import { describe, expect, it } from "vitest";
import { READS_FAILED, ReadFailures } from "../src/daemon/read-failures";

const REST = 5 * 60_000;
const START = 1_000_000;

/** Counts a failed read at each time given, in minutes after the start, and gives what each answered. */
const failing = (failures: ReadFailures, ...minutes: number[]) => minutes.map((minute) => failures.failed(7, START + minute * 60_000, REST));

describe("the hour of failed reads (H7, S21)", () => {
  it("has passed at the thirteenth failed read, each a rest wait after the last, and stands at each later one with the time of the first", () => {
    const failures = new ReadFailures();
    expect(failing(failures, ...Array.from({ length: 12 }, (_, at) => at * 5))).toEqual(Array.from({ length: 12 }, () => null));
    expect(failing(failures, 60, 61, 65, 300)).toEqual([START, START, START, START]);
    expect(READS_FAILED).toBe(13);
  });

  it("counts reads closer than the rest wait once, from the last one counted", () => {
    const failures = new ReadFailures();
    // A read each minute for an hour counts at the minutes 0, 5, 10 and so on, so the hour has passed at the minute 60 and not before.
    const answers = failing(failures, ...Array.from({ length: 61 }, (_, at) => at));
    expect(answers.indexOf(START)).toBe(60);
  });

  it("counts one failed read for a Mac that slept through the hour", () => {
    const failures = new ReadFailures();
    expect(failing(failures, 0, 480, 481)).toEqual([null, null, null]);
    expect(failing(failures, ...Array.from({ length: 10 }, (_, at) => 485 + at * 5))).toEqual(Array.from({ length: 10 }, () => null));
    expect(failing(failures, 535)).toEqual([START]);
  });

  it("counts from nothing after a read that judged the merge, with a time of its own, and keeps the reads of each merge apart", () => {
    const failures = new ReadFailures();
    failing(failures, ...Array.from({ length: 12 }, (_, at) => at * 5));
    failures.ended(7);
    expect(failures.failed(8, START, REST)).toBe(null);
    expect(failing(failures, 60)).toEqual([null]);
    expect(failing(failures, ...Array.from({ length: 12 }, (_, at) => 65 + at * 5)).at(-1)).toBe(START + 60 * 60_000);
  });

  it("goes on counting where the clock was set back, from the time it then reads", () => {
    const failures = new ReadFailures();
    failing(failures, 0, 5);
    expect(failing(failures, -600, ...Array.from({ length: 10 }, (_, at) => -595 + at * 5)).at(-1)).toBe(null);
    expect(failing(failures, -545)).toEqual([START]);
  });
});
