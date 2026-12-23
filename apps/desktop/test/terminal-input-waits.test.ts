// layer: logic
// When the queue of what a pane's terminal is given
// (`src/daemon/terminal-input.ts`) tries its terminal again, on a write that
// stands in for the terminal and under fake timers, so no case reads a clock.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TerminalInput } from "../src/daemon/terminal-input";

/** What the terminal does with each write in turn: a count of bytes it takes, or its refusal as full, which it also gives once the list is empty. */
const answers: (number | "full")[] = [];
const wrote = vi.hoisted(() => vi.fn<(fd: number, bytes: Uint8Array) => number>());
vi.mock("node:fs", async (original) => ({ ...(await original<typeof import("node:fs")>()), writeSync: wrote }));

beforeEach(() => {
  vi.useFakeTimers();
  wrote.mockReset();
  wrote.mockImplementation(() => {
    const answer = answers.shift() ?? "full";
    if (answer === "full") throw Object.assign(new Error("full"), { code: "EAGAIN" });
    return answer;
  });
});
afterEach(() => void vi.useRealTimers());

it("waits longer at each refusal in a row, up to 50 ms, and 1 ms again once the terminal has taken something", () => {
  answers.splice(0, answers.length, ...Array<"full">(8).fill("full"), 1, "full", "full");
  new TerminalInput({ fd: 99, closed: () => false }).write("abc");
  for (const wait of [1, 2, 4, 8, 16, 32, 50, 50]) {
    const before = wrote.mock.calls.length;
    vi.advanceTimersByTime(wait - 1);
    expect(wrote).toHaveBeenCalledTimes(before);
    vi.advanceTimersByTime(1);
    expect(wrote).toHaveBeenCalledTimes(before + 1);
  }
  // The last of those tries was taken, so the next stands at the loop's next turn. It is refused.
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(10);
  vi.advanceTimersByTime(1);
  expect(wrote).toHaveBeenCalledTimes(11);
});

it("makes one write in a turn of the event loop where the terminal took part of what waits", () => {
  answers.splice(0, answers.length, 1, 1, 1);
  new TerminalInput({ fd: 99, closed: () => false }).write("abc");
  expect(wrote).toHaveBeenCalledTimes(1);
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(2);
  vi.advanceTimersToNextTimer();
  expect(wrote).toHaveBeenCalledTimes(3);
  expect(vi.getTimerCount()).toBe(0);
});
