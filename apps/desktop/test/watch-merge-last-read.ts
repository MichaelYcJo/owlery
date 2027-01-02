// A daemon whose watch has read the first work item's pull request up to the
// last read of GitHub before its merge, for the cases in which a person's act
// arrives there: the cases of #2218 in `daemon-merge-taken-away.test.ts` and
// `daemon-merge-taken-away-pane.test.ts`, on the world of
// `watch-merge-cases.ts`.
import { expect } from "vitest";
import { answerTo } from "./taken-away";
import { CASE_MS } from "./waits";
import { baseAgain, watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;

/** The daemon whose watch reads the first work item's pull request up to the last read of GitHub before its merge, which is held; the second's check runs, so it never merges. */
export async function atLastRead(more: Parameters<typeof watching>[4] = {}): Promise<World> {
  const w = await watching((gh) => ["behind", "base-again-held", "running-2"].forEach((flag) => gh.set(flag, "0")), {}, null, true, { listsWaitMs: CASE_MS, ...more });
  await w.c.until(() => (w.callsIn(w.first).includes(baseAgain(1)) ? true : undefined));
  return w;
}

/** The merges asked of GitHub. */
export const merges = (w: World): string[] => w.gh.calls().filter((call) => call.includes(" pr merge "));

/** Lets the held read go and waits until the watch has read every pull request, the read under way first. */
export async function readsOn(w: World): Promise<void> {
  w.gh.set("base-again-released");
  expect(await answerTo(w.c, { type: "readLists" })).toMatchObject({ type: "done" });
}
