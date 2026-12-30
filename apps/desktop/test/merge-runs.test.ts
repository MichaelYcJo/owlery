// layer: logic
// What a merge of Owlery's waits for of the workflow runs of a pull request's
// head (`src/daemon/merge-runs.ts`, #2128 H3), over the read of the runs
// (`src/daemon/head-runs.ts#readRuns`): an older run that still runs, a base
// changed after GitHub had started runs of the head, a reopening GitHub lists
// no run for yet, and an older run that did not pass while another pull request
// stands on the commit, with the one question of GitHub it takes. `gh` is a function here that answers and notes
// its calls, so no case starts a command. How the merges take the answer
// stands in `watch-merge-runs.test.ts`, `daemon-release-close.test.ts` and
// `daemon-release-settle.test.ts`.
import { describe, expect, it } from "vitest";
import { type HeadRuns, readRuns } from "../src/daemon/head-runs";
import type { MergeReviews } from "../src/daemon/merge-reviews";
import { othersOn, runsForMerge } from "../src/daemon/merge-runs";

const HEAD = "b".repeat(40);
const CHANGED = Date.parse("2026-12-30T12:00:00Z");
const REBASED = "The base of the pull request was changed after GitHub had started workflows on its head, and GitHub may not have started each workflow it runs for the new base, so Owlery does not merge the pull request. Close the pull request and open it again, or push a new commit to its branch, and GitHub starts them. Owlery then judges the merge again.";
const PULLS = `api repos/{owner}/{repo}/commits/${HEAD}/pulls?per_page=100`;

/** A run of the workflow `check`, created at the minute given of the hour before the base's change, passed where `more` says nothing else. */
const run = (minute: number, more: Record<string, unknown> = {}) => {
  const at = `2026-12-30T11:${String(minute).padStart(2, "0")}:00Z`;
  return { id: minute, workflow_id: 10, name: "check", event: "pull_request", status: "completed", conclusion: "success", created_at: at, run_started_at: at, ...more };
};
/** A pull request as GitHub names it for a commit. */
const pull = (number: number, state = "open", sha = HEAD) => ({ number, state, head: { sha } });
const FAILED = { conclusion: "failure" };
/** The repository's own branch, and a fork's, as a run names where its branch stands. */
const from = (id: number) => ({ repository: { id: 7 }, head_repository: { id } });
const [OWN, FORK] = [from(7), from(8)];

/** What holds the merge of the pull request #1 over the runs given, with the base last changed at `rebasedAt`, and the calls it made after the one of the runs. `pulls` answers the pull requests of the commit, or fails where it is an `Error`. `now` is the Mac's clock, the change's time where none is given. */
async function held(runs: unknown[], { rebasedAt, pulls = [], reviews, now = CHANGED }: { rebasedAt?: number; pulls?: unknown; reviews?: MergeReviews; now?: number } = {}): Promise<{ says: HeadRuns; asked: string[] }> {
  const asked: string[] = [];
  const read = await readRuns(async () => JSON.stringify({ total_count: runs.length, workflow_runs: runs }), HEAD);
  const says = await runsForMerge(
    async (group, call, args) => {
      asked.push([group, call, ...args].join(" "));
      if (pulls instanceof Error) throw pulls;
      return typeof pulls === "string" ? pulls : JSON.stringify(pulls);
    },
    read,
    reviews ?? { holds: false, why: null, ...(rebasedAt === undefined ? {} : { rebasedAt }) },
    { number: 1, head: HEAD },
    now,
  );
  return { says, asked };
}
const GOES = { says: { ended: true, why: null }, asked: [] };

describe("the workflow runs a merge of Owlery's waits for (#2128 H3)", () => {
  it("lets the ordinary merge go and asks GitHub nothing more: one run of each workflow, one replaced by a newer where both passed, and no run at all", async () => {
    for (const runs of [[run(1)], [run(2), run(1, { conclusion: "skipped" })], []]) expect(await held(runs)).toEqual(GOES);
  });

  it("waits by itself for an older run that still runs beside a newer that passed, naming the workflow and how to end one that hangs, and asks nothing while it runs (A24)", async () => {
    const why = "An earlier run of the workflow check is still in_progress on the pull request's head beside a newer one that passed, and it can be this pull request's own, so Owlery judges the merge again once it has ended. Where it hangs, cancel it on GitHub.";
    // An older one that failed beside it, and a base changed since, wait for its end too.
    expect(await held([run(3), run(2, { status: "in_progress", conclusion: null }), run(1, FAILED)], { rebasedAt: CHANGED, pulls: [pull(2)] })).toEqual({ says: { ended: false, reason: "running", why }, asked: [] });
    expect(await held([run(3), run(2)])).toEqual(GOES);
  });

  it("holds for the person an older run that did not pass where another open pull request stands on the commit, naming the workflow, what it concluded, the other and both ways on (A25)", async () => {
    const says = (concluded: string, others: string, which: string, named: string) => `An earlier run of the workflow check concluded ${concluded} on the pull request's head. A newer one passed, but the pull ${others} open on the same commit, and Owlery cannot tell which of ${which} the earlier run judged, so it does not merge the pull request. Have GitHub run again each run of check there that did not pass, or close ${named}, and Owlery judges the merge again.`;
    for (const [conclusion, said] of [["failure", "failure"], ["cancelled", "cancelled"], [null, "with none"]] as const) {
      expect(await held([run(2), run(1, { conclusion })], { pulls: [pull(1), pull(12)] })).toEqual({ says: { ended: false, reason: "failed", why: says(said, "request #12 is", "the two", "#12") }, asked: [PULLS] });
    }
    expect((await held([run(2), run(1, FAILED)], { pulls: [pull(12), pull(1), pull(14)] })).says.why).toBe(says("failure", "requests #12 and #14 are", "them", "#12 and #14"));
  });

  it("lets the merge go where the failed run passed when it was run again, where the other was closed, merged or moved on, and where no other stands on the commit (A25)", async () => {
    // Run again, it is the newest, and the one that passed before it is the older.
    expect(await held([run(2), run(1, { run_started_at: "2026-12-30T11:30:00Z" })], { pulls: [pull(1), pull(12)] })).toEqual(GOES);
    for (const pulls of [[pull(1), pull(12, "closed")], [pull(1), pull(12, "open", "c".repeat(40))], [pull(1)], []]) expect(await held([run(2), run(1, FAILED)], { pulls }), JSON.stringify(pulls)).toEqual({ ...GOES, asked: [PULLS] });
  });

  it("asks for the pull requests of the commit only where nothing of the runs or the base holds the merge, whichever workflow or event the failed run is of", async () => {
    expect(await held([run(2, FAILED), run(1, FAILED)], { pulls: [pull(12)] })).toMatchObject({ says: { reason: "failed", why: expect.stringContaining("until that workflow passes there") as string }, asked: [] });
    expect(await held([run(2), run(1, FAILED)], { pulls: [pull(12)], rebasedAt: CHANGED })).toEqual({ says: { ended: false, reason: "base", why: REBASED }, asked: [] });
    expect((await held([run(9), run(4, { workflow_id: 11, name: "docs", event: "push" }), run(3, { workflow_id: 11, name: "docs", event: "push", ...FAILED })], { pulls: [pull(12)] })).says.why).toContain("An earlier run of the workflow docs concluded failure");
  });

  it("judges nothing where that question fails or does not read, or fills a page that names no other, and says so as a read that failed (A26)", async () => {
    const full = Array.from({ length: 100 }, (_, at) => pull(at + 20, "closed"));
    for (const [pulls, why] of [[new Error("gh api exited with code 1: HTTP 502."), "gh api exited with code 1: HTTP 502"], ...["<html>", {}, [null], [{ ...pull(12), head: null }], [{ ...pull(12), number: "12" }], full].map((given) => [given, "gh api printed no whole list of pull requests Owlery reads"] as const)] as const) {
      expect(await held([run(2), run(1, FAILED)], { pulls }), JSON.stringify(pulls).slice(0, 60)).toEqual({ says: { ended: false, reason: "unread", why: `Owlery could not read which pull requests stand on the pull request's head, where an earlier run of the workflow check did not pass, so it does not merge it: ${why}.` }, asked: [PULLS] });
    }
    // A full page that names one says enough.
    expect(othersOn([...full.slice(1), pull(12)], HEAD, 1)).toEqual([12]);
  });

  it("holds an older run that waits for an approval the same way, and asks for that approval", async () => {
    for (const waiting of [{ conclusion: "action_required" }, { status: "action_required", conclusion: null }]) {
      const { says, asked } = await held([run(2), run(1, waiting)], { pulls: [pull(12)] });
      expect([says, asked]).toEqual([{ ended: false, reason: "failed", why: "An earlier run of the workflow check waits for a person's approval on the pull request's head. A newer one passed, but the pull request #12 is open on the same commit, and Owlery cannot tell which of the two the earlier run judged, so it does not merge the pull request. Approve that run on GitHub and have it pass, or close #12, and Owlery judges the merge again." }, [PULLS]]);
      expect(await held([run(2), run(1, waiting)], { pulls: [pull(1)] })).toEqual({ ...GOES, asked: [PULLS] });
    }
  });

  it("holds the repository's own failed run where the newer that passed is of a fork's branch, whose pull request GitHub does not name, and takes a fork's own older failure as no such run", async () => {
    const says = "An earlier run of the workflow check concluded failure on the pull request's head. The newer one, which passed, is of another repository's branch, so Owlery does not merge the pull request. Have GitHub run again each run of check there that did not pass, or push a new commit to the pull request's branch, and Owlery judges the merge again.";
    // A fork that was deleted since is named by none.
    for (const newer of [FORK, { ...OWN, head_repository: null }]) expect(await held([run(2, newer), run(1, { ...OWN, ...FAILED })])).toEqual({ says: { ended: false, reason: "failed", why: says }, asked: [] });
    for (const [newer, older] of [[OWN, FORK], [OWN, OWN], [FORK, FORK]] as const) expect(await held([run(2, newer), run(1, { ...older, ...FAILED })])).toEqual({ ...GOES, asked: [PULLS] });
  });

  it("holds for the person a base changed after GitHub created a run of the head that a pull request's event started, saying what starts the new base's workflows (A27)", async () => {
    for (const event of ["pull_request", "pull_request_target"]) expect(await held([run(1, { event }), run(59, { workflow_id: 11, event: "push" })], { rebasedAt: CHANGED })).toEqual({ says: { ended: false, reason: "base", why: REBASED }, asked: [] });
    // A run started again after the change was created before it, for the base that stood then.
    expect((await held([run(1, { run_started_at: "2026-12-30T12:30:00Z" })], { rebasedAt: CHANGED })).says).toMatchObject({ reason: "base" });
  });

  it("holds a base's change for the workflow that did not start again at it, where another did, as this repository's inspection does and its check does not (A27)", async () => {
    const since = { workflow_id: 11, name: "inspection", created_at: "2026-12-30T12:00:03Z", run_started_at: "2026-12-30T12:00:03Z" };
    expect(await held([run(2, since), run(1)], { rebasedAt: CHANGED })).toEqual({ says: { ended: false, reason: "base", why: REBASED }, asked: [] });
  });

  it("waits by itself for the first run GitHub creates after a reopening, for a minute at most, and before it asks for the pull requests of the commit (round 6's finding 1 of #2128)", async () => {
    const [reviews, at] = [{ holds: false, why: null, reopenedAt: CHANGED } as const, (seconds: number) => CHANGED + seconds * 1000];
    const waits = { says: { ended: false, reason: "running", why: "The pull request was opened again less than a minute ago, and GitHub lists no workflow run it started on the head since, so Owlery judges the merge again at a later read." }, asked: [] };
    // A clock behind GitHub's by less than the wait reads a reopening still to come.
    for (const now of [at(2), at(59.999), at(-59.999)]) expect(await held([run(1)], { reviews, now })).toEqual(waits);
    // A run GitHub gives no time of is none it says it created since.
    for (const runs of [[run(1, { created_at: null })], [run(2), run(1, FAILED)]]) expect(await held(runs, { reviews, now: at(2), pulls: [pull(12)] })).toEqual(waits);
  });

  it("goes in after a reopening once GitHub lists a run created since, once a minute passed, where the clock stands that far from GitHub's, and where no pull request's event started a run of the head (round 6's finding 1 of #2128)", async () => {
    const [reviews, at] = [{ holds: false, why: null, reopenedAt: CHANGED } as const, (seconds: number) => CHANGED + seconds * 1000];
    for (const [runs, now] of [[[run(1)], at(60)], [[run(1)], at(-60)], [[run(1), run(2, { created_at: "2026-12-30T12:00:00Z" })], at(20)], [[run(1, { event: "push" })], at(2)], [[], at(2)]] as const) expect(await held([...runs], { reviews, now }), JSON.stringify([runs, now])).toEqual(GOES);
  });

  it("lets the merge go where the base was never changed or the pull request was opened again since, where each such run was created after the change, and where the head has none (A27)", async () => {
    const later = { created_at: "2026-12-30T12:00:02Z", run_started_at: "2026-12-30T12:00:02Z" };
    expect(await held([run(1)])).toEqual(GOES);
    expect(await held([run(1, later), run(2, { ...later, workflow_id: 11 })], { rebasedAt: CHANGED })).toEqual(GOES);
    expect(await held([], { rebasedAt: CHANGED })).toEqual(GOES);
    expect(await held([run(1, { event: "push" })], { rebasedAt: CHANGED })).toEqual(GOES);
  });

  it("judges nothing where the base was changed and GitHub gives no time of a run, and leaves that where the base never was", async () => {
    const timeless = run(1, { created_at: null });
    expect(await held([timeless], { rebasedAt: CHANGED })).toMatchObject({ says: { ended: false, reason: "unread", why: expect.stringContaining("Owlery could not read when GitHub started the workflow runs") as string }, asked: [] });
    expect((await held([timeless, run(2, { workflow_id: 11 })], { rebasedAt: CHANGED })).says).toMatchObject({ reason: "base" });
    expect(await held([timeless])).toEqual(GOES);
  });

  it("gives the runs' own answer where the runs or the reviews were not read", async () => {
    expect(await held(["no run"], { rebasedAt: CHANGED })).toMatchObject({ says: { reason: "unread", why: expect.stringContaining("could not read the workflow runs") as string }, asked: [] });
    expect(await held([run(1)], { reviews: { holds: true, changes: [], why: "unread" } })).toEqual(GOES);
  });
});
