// layer: logic
// Which writes of a work item's pull request and which acts that take the
// work item away exclude each other, and what an act's answer says of a push
// that had begun (`src/daemon/work-item-writes.ts`, S23 to S26 of #2218). The
// daemon's own acts and writes stand in `daemon-merge-taken-away.test.ts` and
// `daemon-open-taken-away.test.ts`.
import { describe, expect, it } from "vitest";
import { ReleaseRemovals } from "../src/daemon/release-removal";
import type { Held } from "../src/daemon/repositories";
import { WorkItemWrites, pushedSays, writingSays } from "../src/daemon/work-item-writes";

const MERGE = { is: "merge", number: 7, base: "main" } as const;
const OPEN = { is: "open" } as const;
const PUSH = { is: "push", branch: "owlery/first", remote: "origin", before: null } as const;

/** The subject on the work items 1 and 2 of repository 1 and 3 of repository 2, the one of `open` with an open pull request, and `gone`, why nothing starts in work item 1. */
function writes({ open = 0, gone = null }: { open?: number; gone?: string | null } = {}) {
  const items = new Map([1, 2, 3].map((id) => [id, { item: { id, title: `Work ${String(id)}`, pullRequest: id === open ? { state: "open" } : null }, repository: { id: id === 3 ? 2 : 1 } } as unknown as Held]));
  const removals = new ReleaseRemovals(() => true);
  return { items, removals, subject: new WorkItemWrites({ workItem: (id) => items.get(id), whyNoRun: (id) => (id === 1 ? gone : null), removals }) };
}

describe("a write of a work item's pull request beside an act that takes the work item away", () => {
  it("lets none start from the press of a delete or an archive to the answer of the last one asked, and those of another work item go on", () => {
    const { subject } = writes();
    const [first, second] = [subject.asked(1, "archive"), subject.asked(1, "delete")];
    expect([subject.begins(1, "watch", MERGE), subject.begins(2, "watch", MERGE)]).toEqual(["work item 1 is being archived", null]);
    first.ends();
    expect([subject.begins(1, "stage", PUSH), subject.held(1)]).toEqual(["work item 1 is being deleted", "work item 1 is being deleted"]);
    second.ends();
    expect(subject.begins(1, "stage", OPEN)).toBeNull();
  });

  it("lets none start from the press of a removal of its repository to its answer, and none where nothing starts in the work item", () => {
    const { subject, removals } = writes();
    const ends = removals.removal(1);
    expect([subject.begins(1, "watch", MERGE), subject.begins(3, "watch", MERGE)]).toEqual(["the repository of work item 1 is being removed", null]);
    ends();
    expect(subject.begins(1, "watch", MERGE)).toBeNull();
    expect(writes({ gone: "work item 1 is archived, restore it first" }).subject.begins(1, "watch", MERGE)).toBe("work item 1 is archived, restore it first");
  });

  it.each([
    ["merge", MERGE, 'Owlery is merging pull request #7 of "Work 1" into main right now, which cannot be taken back, so nothing was '],
    ["opening", OPEN, 'Owlery is opening the pull request of "Work 1" right now, which cannot be taken back, so nothing was '],
  ])("refuses a delete, an archive and a removal of its repository while its %s is under way, each with what to press again, and none once every write has ended", (_what, write, says) => {
    const { subject, removals } = writes();
    const acts = [() => subject.asked(1, "delete"), () => subject.asked(1, "archive"), () => removals.removal(1)];
    const LATER = "That takes seconds, or a few minutes at most where GitHub does not answer.";
    subject.begins(1, "watch", write);
    // A write takes the place of the one the same party had, so one end ends both.
    subject.begins(1, "watch", write);
    subject.begins(1, "merge press", write);
    for (const [act, done] of [["Delete", "deleted"], ["Archive", "archived"], ["Remove", "removed"]].entries()) expect(acts[act]).toThrow(`${says}${done[1]!}. ${LATER} Press "${done[0]!}" again then.`);
    // A refused act holds no write, and one of another work item or repository is not refused.
    expect(subject.held(1)).toBeNull();
    subject.asked(2, "delete").ends();
    removals.removal(2)();
    subject.over(1, "merge press");
    for (const act of acts) expect(act).toThrow(says);
    subject.over(1, "watch");
    for (const act of acts) expect(act).not.toThrow();
  });

  it("refuses no act while the push before an opening is under way, and has each name the branch, until the opening begins", () => {
    const { subject, removals } = writes();
    subject.begins(1, "stage", PUSH);
    const says = pushedSays("Work 1", PUSH);
    expect(says).toBe('Owlery had begun to push "Work 1" to the branch owlery/first on origin, so that branch can stand there now. Owlery has opened no pull request for that push. Delete the branch there if you do not want it.');
    const [deleted, archived] = [subject.asked(1, "delete"), subject.asked(1, "archive")];
    expect([deleted.pushed, archived.pushed, subject.leaves(1), subject.leaves(2)]).toEqual([says, says, [says], []]);
    expect(subject.begins(1, "stage", OPEN)).toBe("work item 1 is being deleted");
    deleted.ends();
    archived.ends();
    expect(subject.begins(1, "stage", OPEN)).toBeNull();
    expect(() => subject.asked(1, "delete")).toThrow(writingSays("Work 1", OPEN, "delete"));
    expect(() => removals.removal(1)).toThrow(writingSays("Work 1", OPEN, "removal"));
    subject.over(1, "stage");
    expect([subject.asked(1, "delete").pushed, subject.leaves(1)]).toEqual([null, []]);
  });

  it("gives an act the first push that had begun, also of a work item with an open pull request, and none once the opening began or the writes ended", () => {
    const { subject } = writes({ open: 2 });
    const later = { ...PUSH, before: "1234567" };
    subject.begins(1, "stage", PUSH);
    subject.begins(1, "open press", later);
    subject.begins(2, "stage", later);
    const asked = subject.asked(1, "delete");
    expect([asked.push, subject.pushOf(1), subject.pushOf(2), subject.pushOf(3)]).toEqual([PUSH, PUSH, later, null]);
    asked.ends();
    subject.over(1, "stage");
    subject.begins(1, "open press", OPEN);
    subject.over(2, "stage");
    expect([subject.pushOf(1), subject.pushOf(2)]).toEqual([null, null]);
  });

  it("names no branch of a push where the work item has an open pull request", () => {
    const { subject } = writes({ open: 1 });
    subject.begins(1, "stage", PUSH);
    expect([subject.asked(1, "archive").pushed, subject.leaves(1)]).toEqual([null, []]);
  });

  it("settles once the last delete, archive and removal of the repository has its answer, though the work item is gone by then, and at once where none was asked", async () => {
    const { subject, removals, items } = writes();
    await subject.settled(1);
    const order: string[] = [];
    const [archive, removal] = [subject.asked(1, "archive"), removals.removal(1)];
    const settled = subject.settled(1).then(() => order.push("settled"));
    // A turn of the event loop runs every continuation that could settle early.
    const turned = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));
    archive.ends();
    await turned();
    const late = removals.removal(1);
    removal();
    await turned();
    order.push("still removed");
    items.delete(1);
    late();
    await settled;
    expect(order).toEqual(["still removed", "settled"]);
  });
});
