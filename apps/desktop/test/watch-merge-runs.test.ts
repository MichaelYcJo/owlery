// layer: daemon
// The merge the person gave Owlery, held by the workflow runs of its head that
// can still judge it (#2128 H3, A24 to A27): an older run that still runs, one
// that did not pass while another pull request stands on the commit, and a base
// changed after GitHub had started runs of the head; what the lists then say,
// and the read at which the merge goes in. The daemon runs over real clones
// with the stand-in for `gh` of `watch-merge-cases.ts`, so nothing reaches
// GitHub. Each arm of the judgment, from values alone, stands in
// `merge-runs.test.ts`.
import { describe, expect, it } from "vitest";
import { NEXT_READ_SAYS } from "../src/daemon/merge-waits";
import { READS_AGAIN } from "../src/daemon/pull-request-watch";
import { head } from "./chain-work-item";
import { baseEvent, reviewsPage } from "./reviews-answer";
import { mergeWaits, NO_EXIT, NO_READ, staying, stored } from "./stay-merges";
import { pause, until } from "./waits";
import { watching } from "./watch-merge-cases";

type World = Awaited<ReturnType<typeof watching>>;
/** An answer to `readLists` then waits until the reads it asked for have ended, however long a loaded machine takes. */
const WHOLE = { listsWaitMs: 60_000 };

/** The runs of the workflow `check` on a head: the newer passed, and the older, which began five minutes before it, as given. */
const twoRuns = (status: string, conclusion: string | null): string => {
  const run = (id: number, minute: number, of: Record<string, unknown>) => ({ id, workflow_id: 3, name: "check", event: "pull_request", created_at: `2026-12-27T10:0${String(minute)}:00Z`, run_started_at: `2026-12-27T10:0${String(minute)}:00Z`, ...of });
  return JSON.stringify({ total_count: 2, workflow_runs: [run(2, 6, { status: "completed", conclusion: "success" }), run(1, 1, { status, conclusion })] });
};
/** The pull requests GitHub names for the first work item's head: its own and #12, in the state given. */
const pulls = (w: World, state: "open" | "closed"): string => JSON.stringify([[w.first.id, "open"], [12, state]].map(([number, is]) => ({ number, state: is, head: { sha: head(w.first.worktree) } })));
/** The first work item's pull request and state, as the newest lists carry them. */
const line = ({ c, first }: Pick<World, "c" | "first">) => {
  const item = c.workItem(first.id)!;
  const { held, personHold, heldForPerson, checks } = item.pullRequest!;
  return { held, personHold, heldForPerson, checks, why: item.state?.why };
};
/** Has the daemon read each pull request again, and gives what the lists hold once that turn ended. */
async function readAgain(w: World, requestId: number): Promise<ReturnType<typeof line>> {
  w.c.send({ type: "readLists", requestId });
  await w.c.message("done", (m) => m.requestId === requestId);
  return line(w);
}
const merged = (w: World) => w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
/** Waits until a read of the first work item's pull request judged its merge. */
const firstRead = (w: World) => w.c.until(() => ([undefined, NEXT_READ_SAYS].includes(w.c.workItem(w.first.id)?.pullRequest?.held ?? undefined) ? undefined : true));
/** How often the first work item asked GitHub for its merge, and for the pull requests of its head. */
const asked = (w: World): [merges: number, pulls: number] => [w.callsIn(w.first).filter((call) => call.startsWith("pr merge")).length, w.callsIn(w.first).filter((call) => /\/commits\/\w+\/pulls\?/u.test(call)).length];
/** A daemon whose first pull request's merge is owed but for the runs `runs` and what `sets` writes. The second's check runs, so its merge moves no base. */
const world = (runs: string, sets: (gh: World["gh"]) => void = () => undefined, more: Parameters<typeof watching>[4] = WHOLE) => watching((gh) => (gh.set("runs", runs), gh.set("running-2"), gh.set("behind", "0"), sets(gh)), {}, null, true, more);

const PERSONS = { personHold: "check", heldForPerson: true, why: "merge" };

describe("the merge given to Owlery, held by the workflow runs of its head (#2128 H3)", () => {
  it("waits for an older run that still runs beside a newer that passed, calls nobody, and goes in at the read that finds it passed (A24)", async () => {
    const w = await world(twoRuns("in_progress", null));
    await firstRead(w);
    expect(line(w)).toMatchObject({ held: expect.stringContaining("An earlier run of the workflow check is still in_progress on the pull request's head") as string, personHold: undefined, heldForPerson: undefined, checks: "pending" });
    expect(asked(w)).toEqual([0, 0]);
    w.gh.set("runs", twoRuns("completed", "success"));
    w.c.send({ type: "readLists", requestId: 1 });
    await merged(w);
    expect(asked(w)).toEqual([1, 0]);
  });

  it.each([
    ["that one is closed", (w: World) => w.gh.set("pulls", pulls(w, "closed"))],
    ["the run passed when it was run again", (w: World) => w.gh.set("runs", twoRuns("completed", "success"))],
  ] as const)("is the person's while a pull request of another branch is open on the commit an older run failed on, and goes in once %s (A25)", async (_, ends) => {
    const w = await world(twoRuns("in_progress", null));
    await firstRead(w);
    w.gh.set("pulls", pulls(w, "open"));
    w.gh.set("runs", twoRuns("completed", "failure"));
    const held = await readAgain(w, 1);
    expect(held).toMatchObject({ ...PERSONS, checks: "passed", held: expect.stringMatching(/^An earlier run of the workflow check concluded failure .* the pull request #12 is open on the same commit/u) as string });
    expect(await readAgain(w, 2)).toEqual(held);
    expect(asked(w)[0]).toBe(0);
    ends(w);
    w.c.send({ type: "readLists", requestId: 3 });
    await merged(w);
  });

  it("goes in at its first read, with one call more, where an older run failed and no other pull request is open on the commit (A25)", async () => {
    const w = await world(twoRuns("completed", "failure"), (gh) => gh.set("pulls", "[]"));
    await merged(w);
    expect(asked(w)).toEqual([1, 1]);
  });

  it("goes in nowhere while GitHub does not say which pull requests stand on that commit, keeps a daemon with no client for it, asks again at each read, and goes in once GitHub answers (A26)", async () => {
    const { exits, options } = staying({ prPollMs: NO_READ });
    // A read that failed is made again at the rest wait, 50 ms here.
    const w = await world(twoRuns("completed", "failure"), () => undefined, { ...WHOLE, ...options });
    const says = `Owlery could not read which pull requests stand on the pull request's head, where an earlier run of the workflow check did not pass, so it does not merge it: gh api repos/{owner}/{repo}/commits/${head(w.first.worktree)}/pulls?per_page=100 exited with code 1: HTTP 502.`;
    await w.c.until(() => (line(w).held === `${says} ${READS_AGAIN}` ? true : undefined));
    expect(line(w)).toMatchObject({ personHold: undefined, heldForPerson: undefined });
    w.gh.set("draft-2");
    w.gh.unset("running-2");
    w.c.send({ type: "readLists", requestId: 1 });
    const unread = JSON.stringify([{ is: "merge", workItemId: w.first.id, unsettled: true }]);
    await until(() => (JSON.stringify(mergeWaits(w)) === unread ? true : undefined), "the wait for the merge no read has judged", { read: () => mergeWaits(w) });
    w.c.socket.close();
    await until(() => (w.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
    const before = asked(w)[1];
    await until(() => (asked(w)[1] >= before + 2 ? true : undefined), "two more reads that asked for the pull requests of the commit");
    await pause(NO_EXIT, "the exit of a daemon that waited for no merge");
    expect([exits, asked(w)[0]]).toEqual([[], 0]);
    w.gh.set("pulls", "[]");
    await until(() => (stored(w)[0] === "merged" ? true : undefined), "the merge in the store");
  });

  it("is the person's where the base was changed after a run of the head was created, by a person or by GitHub, waits by itself once the pull request was opened again until GitHub lists a run created since, and then goes in (A27)", async () => {
    const rebased = (event: Parameters<typeof baseEvent>[0], at = "2026-12-27T10:30:00Z") => JSON.stringify(reviewsPage([], { event: baseEvent(event, at) }));
    const w = await world(twoRuns("completed", "success"), (gh) => gh.set("reviews", rebased("BaseRefChangedEvent")));
    await firstRead(w);
    const held = { ...PERSONS, checks: "passed", held: "The base of the pull request was changed after GitHub had started workflows on its head, and GitHub may not have started each workflow it runs for the new base, so Owlery does not merge the pull request. Close the pull request and open it again, or push a new commit to its branch, and GitHub starts them. Owlery then judges the merge again." };
    expect(line(w)).toEqual(held);
    w.gh.set("reviews", rebased("AutomaticBaseChangeSucceededEvent"));
    expect(await readAgain(w, 1)).toEqual(held);
    expect(asked(w)).toEqual([0, 0]);
    // The wait is a minute either side of the reopening, so one 50 s ahead of the clock leaves the read on a loaded machine 110 s.
    const at = new Date(Date.now() + 50_000).toISOString();
    w.gh.set("reviews", rebased("ReopenedEvent", at));
    expect(await readAgain(w, 2)).toMatchObject({ held: expect.stringMatching(/^The pull request was opened again less than a minute ago/u) as string, personHold: undefined, heldForPerson: undefined });
    expect(asked(w)).toEqual([0, 0]);
    w.gh.set("runs", JSON.stringify({ total_count: 1, workflow_runs: [{ id: 3, workflow_id: 3, name: "check", event: "pull_request", status: "completed", conclusion: "success", created_at: at, run_started_at: at }] }));
    w.c.send({ type: "readLists", requestId: 3 });
    await merged(w);
    expect(asked(w)).toEqual([1, 0]);
  });
});
