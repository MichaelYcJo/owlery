// layer: daemon
// The merge of a work item's pull request beside a person's act that takes
// the work item away: the removal of its repository, its delete and its
// archive (`src/daemon/work-item-writes.ts`, `frame/design.md` S23 and S24 of
// #2218). From the press on, also while the act waits for its turn or for a
// session to end, neither the watch nor a press of "Merge" starts a merge, and
// an act pressed while one is under way is refused and carried out once it is
// over. The watch's cases run on the world of `watch-merge-cases.ts`, the
// press's on that of `merge-pull-request-cases.ts`, with their stand-ins for
// `gh`, so no case reaches GitHub. The removal that comes once the last look
// let the merge stands in `daemon-merge-taken-away-pane.test.ts`, and the
// opening of a pull request beside such an act in
// `daemon-open-taken-away.test.ts`. Which of a write and an act excludes the
// other is `work-item-writes.test.ts`'s.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { askedNoneSays } from "../src/daemon/merge-waits";
import { pressing } from "./merge-pull-request-cases";
import { ARCHIVE, ARCHIVE_REMOVING, DELETE, REMOVAL, answerTo, heldChanges, pressedBehind, refusedWhile } from "./taken-away";
import { BASE, urlOf, watching } from "./watch-merge-cases";
import { atLastRead, merges, readsOn } from "./watch-merge-last-read";

describe("the watch's merge beside an act that takes the work item away", () => {
  it.each([REMOVAL, DELETE, ARCHIVE_REMOVING])("asks no merge from the press on, while the act still waits for its turn, and the lists say why: $act (S23)", async (act) => {
    const w = await atLastRead();
    const goes = heldChanges(w.d);
    const { answer } = await pressedBehind(w.c, act, w.first.id, [w.second.id]);
    await readsOn(w);
    expect(merges(w)).toEqual([]);
    expect(w.c.workItem(w.first.id)?.pullRequest?.held).toBe(askedNoneSays({ nothingStarts: act.holds(w.first.id) }));
    goes();
    expect(await answer).toMatchObject({ type: "done" });
    expect(merges(w)).toEqual([]);
  });

  it("refuses each act while the call of the merge is under way, with nothing changed, and carries it out once the merge is stored (S24)", async () => {
    const w = await watching((gh) => ["behind", "merge-held", "running-2"].forEach((flag) => gh.set(flag, "0")));
    await w.c.until(() => (merges(w).length === 1 ? true : undefined));
    const does = `merging pull request #1 of "${w.first.title}" into ${BASE}`;
    for (const act of [REMOVAL, DELETE, ARCHIVE, ARCHIVE_REMOVING]) expect(await answerTo(w.c, await act.message(w.c, w.first.id, [w.second.id])), act.act).toMatchObject({ type: "error", message: refusedWhile(does, act) });
    expect([w.c.workItem(w.first.id)?.archivedAt, existsSync(w.first.worktree)]).toEqual([null, true]);
    w.gh.set("merge-released");
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect(w.gh.calls()).toContain("merged 1");
    expect(await answerTo(w.c, await DELETE.message(w.c, w.first.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
    expect(await answerTo(w.c, await REMOVAL.message(w.c, w.second.id))).toMatchObject({ type: "done" });
  });
});

describe("a press of Merge beside an act that takes the work item away", () => {
  const merged = (p: Awaited<ReturnType<typeof pressing>>): string[][] => p.gh.calls().filter(([group, call]) => group === "pr" && call === "merge");
  const viewed = (at: string, more: Record<string, unknown> = {}) => ({ out: JSON.stringify({ number: 1, url: urlOf(1), state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [], ...more }) });

  it.each([REMOVAL, DELETE, ARCHIVE_REMOVING])("is refused with why, and merges nothing, where the act was pressed while GitHub answered the press, though the act still waits for its turn: $act (S23)", async (act) => {
    const p = await pressing();
    p.gh.answer("message", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (p.gh.calls().some((call) => call[1] === "graphql") ? true : undefined));
    const goes = heldChanges(p.d);
    const behind = await pressedBehind(p.c, act, p.a.id);
    p.gh.release("message");
    expect(await answer).toEqual({ type: "error", requestId: 1, message: `Owlery does not merge the pull request: ${act.holds(p.a.id)}.` });
    goes();
    expect(await behind.answer).toMatchObject({ type: "done" });
    expect(merged(p)).toEqual([]);
  });

  it("has each act refused while its merge is under way, with nothing changed, and the archive carried out once the press was answered (S24)", async () => {
    const p = await pressing();
    p.gh.answer("merge", { held: true });
    const answer = p.press(1);
    await p.c.until(() => (merged(p).length === 1 ? true : undefined));
    for (const act of [REMOVAL, DELETE, ARCHIVE, ARCHIVE_REMOVING]) expect(await answerTo(p.c, await act.message(p.c, p.a.id)), act.act).toMatchObject({ type: "error", message: refusedWhile('merging pull request #1 of "Cleared work" into main', act) });
    p.gh.answer("view", viewed(p.at, { state: "MERGED", mergedAt: "2026-12-06T10:00:00Z" }));
    p.gh.release("merge");
    expect(await answer).toMatchObject({ type: "pullRequestMerged", requestId: 1 });
    expect(await answerTo(p.c, await ARCHIVE.message(p.c, p.a.id))).toEqual({ type: "done", requestId: expect.any(Number) as number });
  });
});
