// layer: process
// What the bring-up keeps of the reads of the work item that holds a base's
// turn, and of one the turn passed over (`src/daemon/daemon-bring-up.ts#BringUpSubject`,
// #1903's H1 to H3), on a clone whose base is a remote's branch, with the
// reads the watch would make given as values: two work items take and ask for
// the turn at the end of their pull request stages. The rule from values
// stands in `base-bring-up.test.ts`, and the watch's own reads through a
// daemon in `daemon-stage-turn.test.ts`.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type PassedWhy, passedOverSays } from "../src/daemon/base-bring-up";
import { BringUpSubject, type BringUpUses } from "../src/daemon/daemon-bring-up";
import { BaseFetches } from "../src/daemon/worktree-bases";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, STORED_BASE, urlOf } from "./bring-up-world";
import { NOW } from "./chain-work-item";
import { commitFile, git, temporaryClone } from "./repositories";

const removals: (() => void)[] = [];
afterEach(() => {
  for (const remove of removals.splice(0)) remove();
});

type Stored = NonNullable<ReturnType<BringUpUses["workItem"]>>;
const HOLDER = 1;
const OTHER = 2;
const ROUTING = { merge: "Owlery", destination: "open the pull request" };
const none = { given: true, cleared: true, checks: "none" } as const;
const ended = { head: "a", unended: () => Promise.resolve(false) };

/** Two work items of the clone's base, each with an open pull request and the merge given to Owlery, and a bring-up whose holder took the turn at its stage. */
async function held(checksLimitMs?: number) {
  const made = temporaryClone(BASE);
  removals.push(made.remove);
  const pullRequest = (number: number): PullRequest => ({ number, url: urlOf(number), state: "open", head: "a", pushed: "a", checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: BASE, held: "Held." });
  const stored = new Map<number, Stored>([HOLDER, OTHER].map((id) => [id, { title: `Work ${String(id)}`, archivedAt: null, chain: null, pullRequest: pullRequest(id), route: { route: "inspection", destination: "merge", answeredAt: NOW } }]));
  /** The holds stored through the bring-up's own act. */
  const stores: (string | null | undefined)[] = [];
  const storeHeld = (id: number, read: PullRequest): void => {
    stores.push(read.held);
    stored.set(id, { ...stored.get(id)!, pullRequest: read });
  };
  const bringUp = new BringUpSubject({ fetches: new BaseFetches(), start: () => Promise.reject(new Error("no chain starts")), refused: () => Promise.resolve(null), workItem: (id) => stored.get(id), hands: () => Promise.resolve(false), listing: () => Promise.resolve(null), storeHeld, checksLimitMs });
  /** The end of the work item's pull request stage: it takes the turn where it is free, and asks for it otherwise. */
  const stage = (id: number, merge = "Owlery"): Promise<void> => bringUp.onStage({ repository: { folder: made.repo }, item: { id, baseBranch: STORED_BASE } }, { ...ROUTING, merge });
  /** The hold the holder's pull request carries after a read whose own hold is "Held.". */
  const says = (more: Partial<PullRequest> = {}): string | null | undefined => bringUp.heldAfter(HOLDER, { ...pullRequest(HOLDER), ...more }).held;
  await stage(HOLDER);
  return { made, bringUp, stored, stores, stage, says, pullRequest };
}

/** The two work items of `held`, the other's worktree on a head that lacks a commit of the base the remote holds and git can merge, and the hold the bring-up gives it: the sentence of the refused start where it goes on to start its chain. */
async function turned() {
  const all = await held();
  const { made } = all;
  const worktree = join(made.root, "other");
  git(made.repo, "worktree", "add", "--quiet", "-b", "feat/other", worktree, STORED_BASE);
  commitFile(made.origin, "more.txt");
  const over = async (unread: string | null = null): Promise<string> => (await all.bringUp.onTip({ repository: { folder: made.repo }, item: { id: OTHER, baseBranch: STORED_BASE, worktree } }, git(worktree, "rev-parse", "HEAD").trim(), BASE, "Tip.", unread)).held;
  return { ...all, folder: made.repo, over };
}

const passed = (why: PassedWhy): string => `Held. ${passedOverSays(BASE, why)}`;

describe("the reads of the work item that holds a base's turn (#1903)", () => {
  it("do not count a read whose merge the bring-up follows, though the read before gave nothing and another work item asked since; the same read with no such merge passes the holder over (H1)", async () => {
    const { bringUp, stage, says } = await held();
    await bringUp.onRead(HOLDER, none, ended);
    await stage(OTHER);
    await bringUp.onRead(HOLDER, none);
    expect(says()).toBe("Held.");
    await bringUp.onRead(HOLDER, none, ended);
    expect(says()).toBe(passed("none"));
  });

  it("count no ask of a work item whose routing keeps the merge with the person, and none where only the holder's own stage ended again, which starts them from none (H1)", async () => {
    const { bringUp, stage, says } = await held();
    await bringUp.onRead(HOLDER, none, ended);
    await stage(OTHER, "the person");
    await bringUp.onRead(HOLDER, none, ended);
    expect(says()).toBe("Held.");
    await stage(OTHER);
    await stage(HOLDER);
    await bringUp.onRead(HOLDER, none, ended);
    expect(says()).toBe("Held.");
  });

  it("count a read GitHub did not answer beside one that found no check (H1)", async () => {
    const { bringUp, stage, says } = await held();
    await bringUp.onRead(HOLDER, none, ended);
    await stage(OTHER);
    bringUp.onUnanswered(HOLDER);
    expect(says()).toBe(passed("unanswered"));
  });

  it("ask for the head's runs only where the holder lists no check, and take a run that has not ended as checks that run (S5, H2)", async () => {
    const { bringUp, says } = await held(0);
    let asked = 0;
    const running = { head: "a", unended: () => Promise.resolve((asked += 1) > 0) };
    await bringUp.onRead(HOLDER, { ...none, checks: "pending" }, running);
    await bringUp.onRead(OTHER, none, running);
    expect([asked, says()]).toEqual([0, "Held."]);
    await bringUp.onRead(HOLDER, none, running);
    expect([asked, says()]).toEqual([1, passed("running")]);
  });
});

describe("a work item whose merge's end no read has said (#1641 M6)", () => {
  const passes = { ...none, checks: "passed" } as const;

  it("holds its base's turn though its read found its checks passed, through every read GitHub does not answer, and frees it at the first read that answers", async () => {
    const { bringUp, folder, says, over } = await turned();
    await bringUp.onRead(HOLDER, passes, ended);
    bringUp.onUnread(folder, BASE, HOLDER);
    for (let read = 0; read < 3; read += 1) {
      expect(await over()).toContain("after the work item ahead of it, Work 1.");
      bringUp.onUnanswered(HOLDER);
    }
    expect(says()).toBe("Held.");
    await bringUp.onRead(HOLDER, passes, ended);
    expect(await over()).toBe("Tip. no chain starts");
  });

  it("takes no turn another work item holds, and has the bring-up of a third start nothing while the end is not read, whoever holds the turn", async () => {
    const { bringUp, folder, stage, over } = await turned();
    bringUp.onUnread(folder, BASE, OTHER);
    expect(await over()).toContain("after the work item ahead of it, Work 1.");
    await bringUp.onRead(HOLDER, passes, ended);
    expect(await over("Not read.")).toBe("Tip. Not read.");
    expect(await over()).toBe("Tip. no chain starts");
    await stage(HOLDER);
  });
});

describe("a work item its base's turn passed over (#1903)", () => {
  it("is said to hold the turn no longer, and nothing of others that wait, where it is the one work item of its base and its checks run for as long as the limit says (S8, S10, H2)", async () => {
    const { bringUp, stored, says } = await held(0);
    stored.delete(OTHER);
    for (let read = 0; read < 2; read += 1) await bringUp.onRead(HOLDER, { ...none, checks: "pending" }, ended);
    expect(says()).toBe(`Held. Owlery brings one work item of ${BASE} up to its tip at a time, and this one no longer holds that turn, because Owlery waited six hours for the checks of this pull request and had not read them as ended. Owlery goes on reading this pull request.`);
  });

  /** The holder passed over with no check listed. */
  const over = async () => {
    const all = await held();
    await all.bringUp.onRead(HOLDER, none, ended);
    await all.stage(OTHER);
    await all.bringUp.onRead(HOLDER, none, ended);
    expect(all.says()).toBe(passed("none"));
    return all;
  };

  it("is said so no more once a read finds its checks passed or failed, its merge no longer Owlery's, or the store shows its chain stopped (S11)", async () => {
    for (const read of [{ ...none, checks: "passed" }, { ...none, checks: "failed" }, { given: false }] as const) {
      const { bringUp, says } = await over();
      await bringUp.onRead(HOLDER, read);
      expect(says(), JSON.stringify(read)).toBe("Held.");
    }
    const { stored, says } = await over();
    stored.set(HOLDER, { ...stored.get(HOLDER)!, chain: { state: "stopped", says: "", stages: [], since: NOW } });
    expect(says()).toBe("Held.");
  });

  it("is still said so while its checks run, and no more once its stage takes the free turn again (S11)", async () => {
    const { bringUp, stage, says } = await over();
    await bringUp.onRead(HOLDER, { ...none, checks: "pending" }, ended);
    expect(says()).toBe(passed("none"));
    await stage(HOLDER);
    expect(says()).toBe("Held.");
  });

  it("has the sentence taken off the pull request it stores as it takes the turn again, once, and nothing is stored as a holder whose pull request says no such thing is read or takes the turn (S11)", async () => {
    const { bringUp, stored, stores, stage, pullRequest } = await over();
    expect(stores).toEqual([]);
    stored.set(HOLDER, { ...stored.get(HOLDER)!, pullRequest: { ...pullRequest(HOLDER), held: passed("none") } });
    await stage(HOLDER);
    expect([stores, stored.get(HOLDER)?.pullRequest?.held]).toEqual([["Held."], "Held."]);
    for (let read = 0; read < 3; read += 1) await bringUp.onRead(HOLDER, { ...none, checks: "pending" }, ended);
    await stage(HOLDER);
    expect(stores).toEqual(["Held."]);
  });

  it("is said so on no other pull request, nor on one that is no longer open", async () => {
    for (const more of [{ url: urlOf(9) }, { state: "merged" } as const]) {
      const { says } = await over();
      expect(says(more), JSON.stringify(more)).toBe("Held.");
    }
  });
});
