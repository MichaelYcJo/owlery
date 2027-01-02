// layer: logic
// What a run of the launcher tells the gate it runs in of its wait for the
// machine's slots (`scripts/suite-gate-wait.mjs`), over a wait and a clock of
// the case's own. The launcher's own run inside a gate stands in
// `suite-turn.test.ts`, and a whole gate around one in
// `chain-command-gate-waits.test.ts`.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EVERY_MS, GATE_WAITS, takeGateWaits, tellsGate } from "../scripts/suite-gate-wait.mjs";
import { GATE_WAITS_VARIABLE } from "../src/daemon/gate-folder";
import { waitedMs } from "../src/daemon/gate-limit";
import { removeFolder } from "./remove-folder";

const cleanups: (() => void)[] = [];
afterEach(() => {
  vi.useRealTimers();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder of the case's. */
function folder(): string {
  const made = mkdtempSync(join(tmpdir(), "owlery-gate-wait-"));
  cleanups.push(() => removeFolder(made));
  return made;
}

describe("the launcher's wait inside a gate", () => {
  it("takes the variable Owlery gives a gate's command out of the environment and gives the file it names, and none outside a gate (S16 of #2224)", () => {
    const env: NodeJS.ProcessEnv = { [GATE_WAITS_VARIABLE]: "/run/waits", OTHER: "kept" };
    expect([GATE_WAITS, takeGateWaits(env), env, takeGateWaits(env), takeGateWaits({ [GATE_WAITS]: "" })]).toEqual([GATE_WAITS_VARIABLE, "/run/waits", { OTHER: "kept" }, null, null]);
  });

  it("adds a line while it waits, each from where the one before ended, and one as the wait ends, and the gate reads the whole wait from them (S16 of #2224)", async () => {
    vi.useFakeTimers();
    const file = join(folder(), "waits");
    const from = Date.now();
    const told = tellsGate(file, () => new Promise((resolve) => setTimeout(() => resolve("the slots"), 2 * EVERY_MS + 500)));
    vi.advanceTimersByTime(EVERY_MS);
    expect(readFileSync(file, "utf8")).toBe(`${from} ${from + EVERY_MS}\n`);
    await vi.advanceTimersByTimeAsync(10 * EVERY_MS);
    expect(await told).toBe("the slots");
    const text = readFileSync(file, "utf8");
    expect(text).toBe(`${from} ${from + EVERY_MS}\n${from + EVERY_MS} ${from + 2 * EVERY_MS}\n${from + 2 * EVERY_MS} ${from + 2 * EVERY_MS + 500}\n`);
    expect(waitedMs(text, from, Date.now())).toBe(2 * EVERY_MS + 500);
  });

  it("goes on with what the wait gives where the file cannot be written, and where no gate named one (S16 of #2224)", async () => {
    const wait = (): Promise<string> => Promise.resolve("the slots");
    expect([await tellsGate(join(folder(), "gone", "waits"), wait), await tellsGate(null, wait)]).toEqual(["the slots", "the slots"]);
  });
});
