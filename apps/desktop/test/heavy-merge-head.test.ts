// layer: daemon
// A merge the person delegated takes the branch's head, and the person reads
// the worktree. These cases hold a heavy decision in the head's `decisions.md`
// and change the worktree's own, before the first judgment of the merge and
// while GitHub answers the read before the call (#548, round 1). They run on
// the world of `watch-merge-cases.ts` with its stand-in for `gh`. What is
// counted of the two records stands in `pull-request-watch.test.ts`.
import { cpSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { headUnreadSays, recordUnplacedSays } from "../src/daemon/chain/says";
import { headUnplacedSays } from "../src/daemon/merge-waits";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { type At, type World, DECISION, GOOD, STATES, UNREAD_1, beside, committed, spelt, unplaced, walked } from "./heavy-merge-cases";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { baseAgain } from "./watch-merge-cases";

/** The hold where the worktree's records root is not read, `lost` being what of it is brought back. */
const rootless = (lost: string) => ({ branch, at }: World): string => recordUnplacedSays({ branch, directory: dirname(at.path), lost, others: [] });

describe("a delegated merge whose head holds a heavy decision nobody read (#548, round 1)", () => {
  it.each(STATES)("is judged by both records again right before the call, where the person read the head's decision and the worktree's record %s while GitHub answered", async (what, change, says) => {
    const w = await committed(["running-2", "base-again-held"]);
    const c = await w.window();
    w.read(c);
    await c.until(() => (w.gh.calls().some((call) => call.endsWith(` ${baseAgain(w.first.id)}`)) ? true : undefined));
    change(w.at);
    w.gh.set("base-again-released");
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    // What the person read of the head stays read, so a file that is only missing or emptied leaves nothing unread.
    if (what === "is missing" || what === "is emptied" || what === "holds it no longer as heavy") return expect(w.merges()).toHaveLength(1);
    expect([spelt(w.hold(c)), w.merges()]).toEqual([{ personHold: says.personHold, held: says.held(w).replace(/ Owlery holds the merge, since the branch's last commit.*$/u, "") }, []]);
  });

  it("goes out at once where a second folder is taken away and no heavy decision ever stood, with no press and no wait for the watch's next read", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, withDecision("", { ...DECISION, heavy: undefined })));
    cpSync(w.at.folder, `${w.at.folder}-again`, { recursive: true });
    const c = await w.window();
    // The reads of the start and of the connection are over, so no other read of GitHub is due.
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect(w.hold(c).held).toBe(unplaced(w, null, true));
    removeFolder(`${w.at.folder}-again`);
    await c.until(() => (w.merges().length === 1 ? true : undefined));
  });

  it("is held where the record at the head holds more than Owlery reads of a file, whatever the worktree's own holds (round 2)", async () => {
    const w = await committed(["running-2"], (record) => writeFileSync(record, `${GOOD}${"x".repeat(REPOSITORY_FILE_BYTES)}\n`));
    rmSync(w.at.record);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    expect([w.hold(c), w.merges()]).toEqual([{ personHold: "record", held: headUnreadSays(beside(w, "gone"), `${RECORD_FILE} holds more than the ${String(REPOSITORY_FILE_BYTES)} bytes Owlery reads of such a file`) }, []]);
  });

  // A hold on the record speaks only where nothing `mergeOwed` asks before it keeps the merge back, so the person is not called to a record while the work is not ready (round 2).
  const noFolder = ({ folder }: At, worktree: string): void => {
    git(worktree, "rm", "--quiet", "-r", "--", folder);
    git(worktree, "commit", "--quiet", "-m", "docs: no records yet");
  };
  it.each<[string, string[], (at: At, worktree: string) => void, string, "draft"?]>([
    ["a draft whose head holds no folder of the work item's records yet", ["draft-1"], noFolder, "The pull request is a draft, and Owlery merges none until it is marked ready for review."],
    ["a draft whose worktree lost the folder", ["draft-1"], ({ folder }) => rmSync(folder, { recursive: true }), "The pull request is a draft, and Owlery merges none until it is marked ready for review.", "draft"],
    ["a running check beside a folder the worktree lost", ["running-1"], ({ folder }) => rmSync(folder, { recursive: true }), "A check on the pull request's head still runs"],
    ["a draft with the decision unread", ["draft-1"], () => undefined, "The pull request is a draft, and Owlery merges none until it is marked ready for review.", "draft"],
  ])("says of %s what keeps the merge back first, and calls the person to no record", async (_what, flags, change, says, waits) => {
    const w = await committed(["running-2", ...flags]);
    change(w.at, w.first.worktree);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    const pull = c.workItem(w.first.id)!.pullRequest!;
    expect([pull.held?.slice(0, says.length), pull.personHold, pull.recordHold, w.merges()]).toEqual([says, waits, undefined, []]);
  });

  it.each<[string, (at: At, worktree: string) => void, number]>([
    ["no folder of the work item's records", noFolder, 0],
    ["two folders that name the branch", ({ folder }, worktree) => (cpSync(folder, `${folder}-again`, { recursive: true }), git(worktree, "add", "--all"), git(worktree, "commit", "--quiet", "-m", "docs: twice")), 2],
  ])("calls the person to the record of a head that holds %s, since Owlery sent the pull request with a cleared inspection before (#2016, S8)", async (_what, change, count) => {
    const w = await committed(["running-2"]);
    change(w.at, w.first.worktree);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    const naming = count === 0 ? [] : [dirname(w.at.path), `${dirname(w.at.path)}-again`];
    expect([w.hold(c), w.merges()]).toEqual([{ personHold: "record", held: headUnplacedSays(w.branch, naming) }, []]);
  });

  // The rows of S31's table where the worktree lost the records root, walked by the hold's own words (round 3).
  walked([
    { head: "the decision", state: "is gone with the records root", change: ({ folder }) => rmSync(join(folder, "../.."), { recursive: true }), holds: [rootless("agentory"), () => UNREAD_1], ends: "merged" },
    { head: "the decision", state: "is there, and the root's README is gone", change: ({ folder }) => rmSync(join(folder, "../../README.md")), holds: [rootless("agentory/README.md"), () => UNREAD_1], ends: "merged" },
    { head: "the decision", state: "is there, and the root's README opens with another line", change: ({ folder }) => writeFileSync(join(folder, "../../README.md"), "# Notes\n"), holds: [rootless("agentory/README.md"), () => UNREAD_1], ends: "merged" },
  ]);
});
