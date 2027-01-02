// layer: logic
// How the steps of a reading are taken together
// (`src/daemon/read-steps.ts#together`, #2086). The steps here are the case's
// own, each of which ends when the case says so. What the readings ask is the
// cases' of each that takes them, as `git-hooks.test.ts`.
import { expect, it } from "vitest";
import { type Step, together } from "../src/daemon/read-steps";

it("takes so many steps together and no more, begins the next as one ends, and gives what each gave in their order", async () => {
  const under: number[] = [];
  const ends = new Map<number, () => void>();
  const steps = [0, 1, 2, 3].map((at): Step<string> => ({
    wait: () =>
      new Promise((done) => {
        under.push(at);
        ends.set(at, () => done(`step ${String(at)}`));
      }),
    now: () => `now ${String(at)}`,
  }));
  const given = together(steps, 2).wait(new AbortController().signal);
  /** Ends a step and lets what waits for it go on. */
  const end = async (at: number): Promise<void> => {
    ends.get(at)?.();
    await new Promise((turn) => setImmediate(turn));
  };
  expect(under).toEqual([0, 1]);
  await end(1);
  expect(under).toEqual([0, 1, 2]);
  await end(2);
  expect(under).toEqual([0, 1, 2, 3]);
  await end(3);
  await end(0);
  expect(await given).toEqual(["step 0", "step 1", "step 2", "step 3"]);
  expect(together(steps, 2).now()).toEqual(["now 0", "now 1", "now 2", "now 3"]);
});
