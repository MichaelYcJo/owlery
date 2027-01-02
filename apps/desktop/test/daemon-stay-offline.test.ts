// layer: daemon
// How a running daemon with no client stays for a merge a person gave Owlery
// that no read of it has judged, since GitHub answers none from its start, as
// where Owlery is opened with no network and quit again (#2049 S5), over real
// git and a stand-in for `gh`. The merges a read has judged are in
// `daemon-stay-merge.test.ts`, and what each stored hold does to such a wait,
// from values, in `stay.test.ts`.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { STAY_LIMIT_MS, STOPPED_WAITING } from "../src/daemon/stay";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { noticeStandIn } from "./notice-stand-in";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { exit, NO_EXIT, NO_READ, type Run, stored, staying, waits } from "./stay-merges";
import { pause, until } from "./waits";
import { cleanups, delegated } from "./watch-merge-cases";

type StoredItem = { worktree: string; route: { destination: string }; pullRequest: Record<string, unknown> };

/** A daemon that GitHub answers no read of either pull request from its start, on the store as `change` left it, once it has read both branches and tried both pull requests, and its only client has left. No read is timed but where `more` times them, since the count of failed reads that makes the hour of `read-failures.ts` would pass in a case's milliseconds, and an hour of them ends a stored hold with no name. */
async function offline(change: (items: [StoredItem, StoredItem]) => void = () => undefined, more: Partial<DaemonOptions> = {}) {
  const { exits, clock, options } = staying({ prPollMs: NO_READ, prRestPollMs: NO_READ, ...more });
  const w = await delegated(({ set }) => ["view-fails-1", "view-fails-2", "behind"].forEach((name) => set(name, "0")));
  const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: [{ workItems: [StoredItem, StoredItem] }] };
  change(store.repositories[0].workItems);
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  const started = await w.start({ gh: w.gh.gh, ...options });
  const c = await client(started, cleanups);
  await c.message("ready");
  const run: Run = { d: started.d, c, runDir: w.runDir };
  await c.until(() => ([1, 2].every((id) => c.workItem(id)?.branchHead !== undefined && c.workItem(id)?.pullRequest?.failure != null) ? true : undefined));
  const before = waits(run);
  c.socket.close();
  await until(() => (run.d["clients"].size === 0 ? true : undefined), "the daemon's end of the connection");
  /** The inspection the daemon read at each branch's head. */
  const inspected = [1, 2].map((id) => c.workItem(id)?.inspection?.state);
  return { ...w, run, exits, clock, before, inspected };
}
const BOTH = [1, 2].map((workItemId) => ({ is: "merge", workItemId, unsettled: true }));

describe("a daemon with no client that GitHub has answered no read since its start (#2049)", () => {
  it("stays for the merges given to Owlery, and makes them once GitHub answers (S5)", async () => {
    const w = await offline(undefined, { prPollMs: 50, prRestPollMs: 50 });
    // A wait that measures time on purpose: an exit of a daemon that nothing keeps would have come within it.
    await pause(NO_EXIT, "no exit while GitHub does not answer");
    expect([w.before, waits(w.run), w.exits]).toEqual([BOTH, BOTH, []]);
    for (const id of [1, 2]) w.gh.unset(`view-fails-${String(id)}`);
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["merged", "merged"]]);
  });

  it("tells the person of each at the limit, where GitHub has answered no read by then (S5, S10)", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-stay-offline-"));
    cleanups.push(() => removeFolder(folder));
    const program = noticeStandIn(folder);
    const w = await offline(undefined, { notifier: program.notifier });
    w.clock.now += STAY_LIMIT_MS;
    await exit(w.run, w.exits);
    expect([w.exits, program.said(), stored(w.run)]).toEqual([["wait limit"], [w.workItems.map(({ title }) => ({ title, body: STOPPED_WAITING.merge }))], ["open", "open"]]);
  });

  it.each<[string, string, Parameters<typeof offline>[0]]>([
    [
      "whose choice keeps the first with the person",
      "whose second head no inspection has cleared",
      ([first, second]) => {
        first.route.destination = "pull-request";
        writeFileSync(join(second.worktree, "by-hand.ts"), "export const byHand = 1;\n");
        git(second.worktree, "add", "by-hand.ts");
        git(second.worktree, "commit", "--quiet", "-m", "fix: by hand");
        Object.assign(second.pullRequest, { head: head(second.worktree) });
      },
    ],
    ["whose first is a draft as the store holds it", "whose second waits for the person by a hold with no name", ([first, second]) => {
      Object.assign(first.pullRequest, { draft: true, held: "It is a draft.", heldForPerson: true, personHold: "draft" });
      Object.assign(second.pullRequest, { held: "A commit elsewhere.", heldForPerson: true });
    }],
  ])("ends with nothing to wait for beside two merges %s and %s (S4)", async (_first, second, change) => {
    const w = await offline(change);
    await exit(w.run, w.exits);
    expect([w.before, w.exits, stored(w.run)]).toEqual([[], ["idle"], ["open", "open"]]);
    // Of each merge the title says what ends its wait, so an inspection is cleared at the head but where it says otherwise.
    expect(w.inspected).toEqual(["cleared", second.includes("no inspection has cleared") ? "lapsed" : "cleared"]);
  });

  it("stays for no merge whose branch's head is past the one stored, though its inspection is still cleared there, nor for one whose routing keeps the merge with the person (S4)", async () => {
    const w = await offline(([first]) => void git(first.worktree, "commit", "--quiet", "--allow-empty", "-m", "docs: nothing"));
    expect([w.before, w.inspected]).toEqual([[BOTH[1]], ["cleared", "cleared"]]);
    // A commit that changes the routing lapses the inspection, so the reading of the head is given the routing here.
    const reading = w.run.d["parts"].pullRequest["branches"].get(2)!;
    reading.route = { ...reading.route!, destination: "pull-request" };
    await exit(w.run, w.exits);
    expect([w.exits, stored(w.run)]).toEqual([["idle"], ["open", "open"]]);
  });
});
