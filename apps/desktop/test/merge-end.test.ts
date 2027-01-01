// layer: logic
// What became of a merge a person gave Owlery (`src/daemon/merge-end.ts`,
// #1641's M1 to M4 and M7), from how the call ended and what the read after
// it gave: the pull request merged, closed or still open, the hold of one
// still open, the required checks the reads show missing, and that Owlery does
// not know where the read failed. The watch's merge that takes it stands in
// `watch-merge-end.test.ts`, and a release's in `release-merge.test.ts`.
import { describe, expect, it } from "vitest";
import type { Viewed } from "../src/daemon/github";
import { ASKED_OPEN_SAYS, CLOSE_ASKS_AGAIN, LET_GO_SAYS, type MergeCall, MergeCalls, TOOK_SAYS, WATCH_ASKS_AGAIN, askedBefore, failedLine, mergeBecame, openAfter } from "../src/daemon/merge-end";
import { unreadHourSays } from "../src/daemon/pull-request-watch";
import type { PullRequestCheck } from "../src/shared/protocol-github";

const HEAD = "a".repeat(40);
const REFUSED = "gh pr merge exited with code 1: GraphQL: 2 of 2 required status checks are expected";
const call = (more: Partial<MergeCall> = {}): MergeCall => ({ head: HEAD, base: "main", required: [], failed: REFUSED, ...more });
const checks = (...given: [string, PullRequestCheck["state"]][]): PullRequestCheck[] => given.map(([name, state]) => ({ name, state, link: null }));
const view = (more: Partial<Viewed> = {}): Viewed => {
  const list = more.list ?? checks(["inspection", "passed"]);
  return { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: HEAD, base: "main", draft: false, checks: "passed", list, listCount: list.length, inspected: true, ...more };
};
/** The hold of a refused call after its first sentence, with nothing on when it is asked again. */
const rest = (given: Partial<MergeCall>, after: Partial<Viewed> = {}): string => openAfter(call(given), view(after), "Again.").held.slice(`Owlery's merge did not go through: ${REFUSED}.`.length, -" Again.".length);

describe("what became of a merge Owlery asked for (#1641)", () => {
  it("is what the read after the call says, whatever the call answered: merged, or closed, as that read gave it (M1)", async () => {
    for (const failed of [REFUSED, null]) {
      for (const state of ["merged", "closed"] as const) expect(await mergeBecame(() => Promise.resolve(view({ state })), call({ failed }), WATCH_ASKS_AGAIN), `${state} ${String(failed)}`).toEqual({ is: state, after: view({ state }) });
    }
  });

  it("is a merge GitHub did not make where the call failed and the pull request is open: the hold gives gh's line and when Owlery asks again, and is the person's (M2)", async () => {
    expect(WATCH_ASKS_AGAIN).toBe(`Owlery asks again once the head or the checks change, and "Merge" in the work item's view asks at once.`);
    expect(await mergeBecame(() => Promise.resolve(view()), call(), WATCH_ASKS_AGAIN)).toEqual({ is: "open", held: `Owlery's merge did not go through: ${REFUSED}. ${WATCH_ASKS_AGAIN}`, personHold: "call" });
    expect([failedLine(new Error("the merge timed out...")), failedLine("no remote")]).toEqual(["the merge timed out", "no remote"]);
  });

  it("names each required check of which the head holds no passed, skipped or neutral run, and none that holds one (M3)", () => {
    const required = ["check", "records", "lint", "docs", "app"].map((context) => ({ context, app: null }));
    expect(rest({ required }, { list: checks(["check", "failed"], ["check", "passed"], ["records", "pending"], ["lint", "skipped"], ["docs", "neutral"]) })).toBe(" The rules on main require `records`, `app`, of which GitHub lists no passed run at the head.");
  });

  it("names the app's checks where each required check holds a run and a rule counts it from one app, and says nothing where no rule does (M3)", () => {
    const list = checks(["check", "passed"], ["records", "passed"]);
    expect(rest({ required: [{ context: "check", app: 15368 }, { context: "records", app: null }] }, { list })).toBe(" The rules on main count `check` from one GitHub App alone, and Owlery's read does not say which app a run came from, so that may be a reason.");
    expect(rest({ required: [{ context: "check", app: null }] }, { list })).toBe("");
  });

  it("names no check the reads do not show missing: where GitHub counts more checks than the read lists (M3)", () => {
    const required = [{ context: "check", app: 1 }];
    expect(rest({ required }, { listCount: 51 })).toBe("");
  });

  it("is a wait a read ends where the read after finds another head than the call named: it names no check, says Owlery judges the new head at its next read, and is not the person's (M2)", () => {
    const required = [{ context: "check", app: null }];
    expect(openAfter(call({ required }), view({ head: "b".repeat(40) }), WATCH_ASKS_AGAIN)).toEqual({ held: `Owlery's merge did not go through: ${REFUSED}. The pull request's head is no longer the one Owlery asked to merge, and Owlery judges the one it has now at its next read.` });
  });

  it("ends the hold of a release's merge with when the close asks again (M8)", () => {
    expect(CLOSE_ASKS_AGAIN).toBe("Owlery asks again at each read of the release's close.");
    expect(openAfter(call(), view(), CLOSE_ASKS_AGAIN).held).toBe(`Owlery's merge did not go through: ${REFUSED}. Owlery asks again at each read of the release's close.`);
  });

  it("is taken by GitHub where the call ended with 0 and the pull request is open, with a hold that is not the person's (M7)", () => {
    expect(openAfter(call({ failed: null, required: [{ context: "check", app: null }] }), view(), WATCH_ASKS_AGAIN)).toEqual({ held: "GitHub took Owlery's merge and holds the pull request open, as where a merge queue merges it later, so Owlery asks no second merge at this head and these checks.", took: true });
  });

  it("keeps of a release's merge whether GitHub let it go, through a read of the queue that failed, and forgets it with the call (#2016, S10, S11)", () => {
    const calls = new MergeCalls();
    const url = view().url;
    const took = { asks: "at", took: true, unread: null };
    expect(calls.letGo(url, "let-go")).toBe(false);
    calls.keep(url, took);
    expect((["unread", "let-go", "unread", "holds", "unread"] as const).map((read) => calls.letGo(url, read))).toEqual([false, true, true, false, false]);
    calls.letGo(url, "let-go");
    calls.keep(url, { asks: "at another", took: true, unread: null });
    expect(calls.letGo(url, "unread")).toBe(false);
  });

  it("may have merged a pull request, or merge it yet, where no read answered since the call or GitHub took the call, and not once GitHub refused it or let it go, nor where none was asked (#2194's H1)", () => {
    const calls = new MergeCalls();
    const url = view().url;
    const said = [calls.mayMerge(url)];
    calls.keep(url, { asks: "at", took: false, unread: "Owlery does not know." });
    said.push(calls.mayMerge(url));
    calls.answered(url);
    said.push(calls.mayMerge(url));
    calls.keep(url, { asks: "at", took: true, unread: null });
    said.push(calls.mayMerge(url));
    calls.letGo(url, "let-go");
    said.push(calls.mayMerge(url));
    expect(said).toEqual([false, true, false, true, false]);
  });

  it("tells the holds that follow a merge Owlery asked for, one GitHub took and one whose end no read gave, over a later failure and the hour, from every other (#2016, H7)", async () => {
    const unread = await mergeBecame(() => Promise.reject(new Error("HTTP 502")), call(), WATCH_ASKS_AGAIN);
    if (unread.is !== "unread") throw new Error("The read after the call failed.");
    expect([TOOK_SAYS, `${TOOK_SAYS} It gave its turn away.`, unread.held, unreadHourSays(0, 3_600_000, null, true), unreadHourSays(0, 3_600_000, "GitHub did not answer.", true)].map(askedBefore)).toEqual([true, true, true, true, true]);
    expect(ASKED_OPEN_SAYS).toBe("Owlery asked GitHub to merge the pull request, which its last read found still open");
    expect([LET_GO_SAYS, openAfter(call(), view(), WATCH_ASKS_AGAIN).held, "", unreadHourSays(0, 3_600_000, null, false)].map(askedBefore)).toEqual([false, false, false, false]);
  });

  it("is not known where the read after the call fails, with that read's line, whether or not the call failed, and the hold is not the person's (M4)", async () => {
    for (const failed of [REFUSED, null]) expect(await mergeBecame(() => Promise.reject(new Error("gh pr view exited with code 1: HTTP 502.")), call({ failed }), WATCH_ASKS_AGAIN)).toEqual({ is: "unread", held: "Owlery does not know whether GitHub merged the pull request, since its read after the merge failed, and reads it again: gh pr view exited with code 1: HTTP 502." });
  });
});
