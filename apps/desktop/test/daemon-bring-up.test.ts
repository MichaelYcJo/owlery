// layer: daemon
// The bring-up of a delegated work item's branch to its base
// (`src/daemon/daemon-bring-up.ts`, #683's *Scope* items 3 and 5): at a read
// of the watch whose merge is owed on every other condition and held on the
// base's tip, the daemon fetches the base, a remote's branch, from a bare
// remote, tests the merge of its commit into the branch's head with real git,
// and stores what that owes on the pull request, writing nothing to the
// branch where git cannot merge it and the chain hands no such merge to the
// crafter, as on the inspection's route alone (A4, #920's A6); where git can, the work item's chain
// merges the base in one commit of its own, runs the broad gate where the
// merge brought a path of its input, and pushes the merged head (A1, A2), and
// a merge that does not go through is not tried again at the same head and
// commit (A7). One work item of a base is brought up at a time, the one made
// first, and the others wait until its pull request merged, a check of its
// head failed, its gate failed (A8, A11, A12) or a read of its pull request
// cannot judge its merge, as where its worktree's folder is gone (#1894's S1
// to S4), on a world of two work items
// and a stand-in for `gh` of their own; a conflict whose merge the chain hands
// to the crafter takes the turn as a merge git can make (#920's A9), and a
// merge handed over on the route that takes review rounds stands in
// `daemon-merge-pass.test.ts`. What the subject owes, called on the
// world's clone with no daemon, stands here too: the base gained nothing the
// head lacks, gained a commit git can merge, could not be fetched, or is a
// branch of the clone, and another work item holds the base's turn; and
// which work item takes the base's turn at the end of its pull request stage
// (#1081's H2), whose cases through a daemon stand in
// `daemon-stage-turn.test.ts`; and what it owes while the work item's chain
// rests on its account's usage limit (#1738).
// Every daemon runs on the fake adapter with the suite's stand-in for `gh`
// (`chain-run.ts#ghStandIn`), so no case reaches GitHub and none starts an
// agent or a pane. What each answer of the test owes, and its sentence,
// stands in `base-bring-up.test.ts`, and the test itself in
// `merge-tree.test.ts`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { behindSays, conflictSays, fetchFailedSays, limitHoldsSays, localBaseSays } from "../src/daemon/base-bring-up";
import { ChainRuns, StartRefused, StartWaits } from "../src/daemon/chain-start-refusal";
import { unreadSays } from "../src/daemon/merge-turns";
import { NEXT_READ_SAYS, askedNoneSays } from "../src/daemon/merge-waits";
import { ROUTING_TRAILER } from "../src/daemon/chain/record-names";
import { StageStopped, chainStoppedSays } from "../src/daemon/chain/says";
import { type BringUpUses, BringUpSubject } from "../src/daemon/daemon-bring-up";
import { handsMergeAt } from "../src/daemon/daemon-merge-pass";
import { type TakenBase, mergeBase } from "../src/daemon/take-base";
import { BaseFetches } from "../src/daemon/worktree-bases";
import { PR_REST_POLL_MS } from "../src/daemon/github";
import { LAST_READ_FAILED } from "../src/shared/merge-left";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, GATE_INPUT, STORED_BASE, TIP, baseMoved, broughtCleared, routingOf, turnGh, urlOf } from "./bring-up-world";
import { repoView, viewAt } from "./chain-delegated";
import { PULL_REQUEST_URL, client, heldGit, standing } from "./chain-run";
import { type Cleanups, NOW, head, status } from "./chain-work-item";
import { onOwlChain } from "./daemon-route-commit-cases";
import { noticeStandIn } from "./notice-stand-in";
import { removeFolder } from "./remove-folder";
import { git } from "./repositories";
import { REFUSES, signsThrough } from "./signing-program";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["Brought work"];
/** The titles of the world of two work items of one base, the turn's. */
const TWO = ["Brought work", "Waiting work"];

const broughtWork = world(() => broughtCleared(TITLES));

/**
 * The world's work item on a copy, with no daemon running: the store holds an
 * open pull request #1 into `release/x` at the branch's head, last pushed
 * there, its check `inspection` passed, which the next daemon's watch reads,
 * and `stored` changes what else the store holds of the work item and its
 * repository. `gateCommand` is the broad gate's command each daemon of the
 * case runs (`chain-run.ts#standing`), `true` where none is given.
 */
async function opened(gateCommand?: string, stored: (repository: Record<string, unknown>) => void = () => undefined) {
  const stood = await standing(cleanups, TITLES, { world: broughtWork, ...(gateCommand === undefined ? {} : { gateCommand }) });
  await stood.d.close();
  const [a] = stood.workItems as [(typeof stood.workItems)[number] & { branch: string }];
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: ({ workItems: Record<string, unknown>[] } & Record<string, unknown>)[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, pullRequest }));
  stored(store.repositories[0]!);
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  return { ...stood, a, at, file };
}

/** What `gh` answers for the world's pull request while its head lacks one commit of the base: the pull request at the head given, the repository's facts, and GitHub's comparison of the head with the base. */
function lacksOne(gh: Awaited<ReturnType<typeof opened>>["gh"], at: string): void {
  gh.answer("view", viewAt(at));
  gh.answer("repo", repoView("MERGE"));
  gh.answer("compare", { out: JSON.stringify({ behind_by: 1 }) });
  gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
}

/** The parents, the subject and the body of the commit given, as `git log` prints them, a line each. */
const commitLines = (worktree: string, commit: string): string[] => git(worktree, "log", "-1", "--format=%P%n%s%n%b", commit).trim().split("\n");

/** The merge commit the bring-up owes: its parents, the head it was made at and the base's commit, and its subject and trailer as `take-base.ts#mergeBase` writes them. */
const mergeLines = (w: Awaited<ReturnType<typeof opened>>, moved: string): string[] => [`${w.at} ${moved}`, `Merge branch '${STORED_BASE}' into ${w.a.branch}`, `${ROUTING_TRAILER}: ${basename(dirname(routingOf(w.a.worktree)))}`];

/** The hold a read of the watch gave the work item's pull request, as the newest lists carry it, or undefined while no read has judged the merge. */
const judged = (c: Awaited<ReturnType<typeof client>>, workItemId: number): string | undefined => {
  const held = c.workItem(workItemId)?.pullRequest?.held ?? undefined;
  return held === NEXT_READ_SAYS ? undefined : held;
};

/** The commit the bare remote holds for the work item's branch, or null where it holds none. */
const pushedHead = (w: Awaited<ReturnType<typeof opened>>): string | null => {
  const listed = git(w.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${w.a.branch}`).trim();
  return listed === "" ? null : listed;
};

describe("what the bring-up reads of the clone for a merge held on the base's tip", () => {
  /**
   * A bring-up on the world's clone, through a keeper of fetches of its own,
   * whose starts of a chain are noted in `started` and answered with the
   * refusal `refuses` gives for the work item, where it gives one, a
   * sentence alone being one that only the person ends, and which reads each work item a turn's
   * holder names from `stored`, by its id: one whose chain runs, whose pull
   * request is open and whose merge the person chose, as `holding` gives it.
   * Whether a work item's chain hands a merge git cannot make to its crafter
   * is what `hands` gives for its id, and each ask of it is noted in `asked`.
   * Its listing of the merges into a base says nothing, which
   * `daemon-merge-leaves.test.ts` holds.
   */
  const subject = (refuses: (workItemId: number) => string | Error | null = () => null, hands: (workItemId: number) => boolean = () => false) => {
    const started: [number, TakenBase][] = [];
    const asked: [number, string][] = [];
    const stored = new Map<number, Stored>();
    const bringUp = new BringUpSubject({
      storeHeld: () => undefined,
      hands: (workItemId, at) => {
        asked.push([workItemId, at]);
        return Promise.resolve(hands(workItemId));
      },
      fetches: new BaseFetches(),
      start: (workItemId, base) => {
        const refusal = refuses(workItemId);
        if (refusal !== null) return Promise.reject(typeof refusal === "string" ? new StartRefused({ says: refusal, ends: "person" }) : refusal);
        started.push([workItemId, base]);
        stored.set(workItemId, holding(workItemId));
        return Promise.resolve();
      },
      refused: () => Promise.resolve(null),
      workItem: (workItemId) => stored.get(workItemId),
      listing: () => Promise.resolve(null),
    });
    /** What the bring-up owes for the work item of the copy at the head given, the branch's head at the copy's start where none is given, under the id given, the copy's work item's where none is: a second id stands for a second work item of the base on the same branch. */
    const onTip = (w: Awaited<ReturnType<typeof opened>>, baseBranch: string | null = STORED_BASE, at = w.at, id = w.a.id) => bringUp.onTip({ repository: { folder: w.made.repo }, item: { id, baseBranch, worktree: w.a.worktree } }, at, BASE, TIP);
    return { bringUp, started, asked, stored, onTip };
  };
  /** What the store holds of a work item, as the bring-up reads it for a base's turn. */
  type Stored = NonNullable<ReturnType<BringUpUses["workItem"]>>;
  /** What the store holds of the work item of the id given once its chain for the merge of the base started: its title, its chain running, its pull request open and the merge chosen. */
  const holding = (id: number): Stored => ({ title: `Work ${String(id)}`, archivedAt: null, chain: { state: "running", says: "", stages: [], since: NOW }, pullRequest: { state: "open" } as PullRequest, route: { route: "inspection", destination: "merge", answeredAt: NOW } });

  it("starts the chain of one work item of a base at a time: another that git can merge into waits with the sentence that names the one ahead, until the store shows the holder's pull request merged, and a holder that lacks the tip again is brought up again (A11, A12, H2's sixth case)", async () => {
    const w = await opened();
    const { started, stored, onTip } = subject();
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w, STORED_BASE, w.at, 2)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, `Work ${String(w.a.id)}`)}` });
    // The holder lacks the tip again at a head the merge moved, and keeps the turn.
    const again = baseMoved(w.made, w.remote, { "later.txt": "Later work\n" });
    writeFileSync(join(w.a.worktree, "more.txt"), "More work\n");
    git(w.a.worktree, "add", "more.txt");
    git(w.a.worktree, "commit", "--quiet", "-m", "feat: more work");
    const moreAt = head(w.a.worktree);
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w, STORED_BASE, moreAt, 2)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, `Work ${String(w.a.id)}`)}` });
    stored.set(w.a.id, { ...holding(w.a.id), pullRequest: { state: "merged" } as PullRequest });
    expect(await onTip(w, STORED_BASE, moreAt, 2)).toEqual({ merges: true, held: TIP });
    expect(started).toEqual([[w.a.id, { name: STORED_BASE, commit: moved }], [w.a.id, { name: STORED_BASE, commit: again }], [2, { name: STORED_BASE, commit: again }]]);
  });

  it("frees the turn at a read of the watch that finds the holder's check failed, and that of a holder for which nothing starts, its start refused among it (A12)", async () => {
    const w = await opened();
    let refusing = false;
    const { bringUp, started, onTip } = subject((id) => (refusing && id === w.a.id ? "refused" : null));
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect((await onTip(w)).merges).toBe(true);
    bringUp.onRead(w.a.id, { given: true, cleared: true, checks: "pending" });
    expect((await onTip(w, STORED_BASE, w.at, 2)).merges).toBe(false);
    bringUp.onRead(w.a.id, { given: true, cleared: true, checks: "failed" });
    expect((await onTip(w, STORED_BASE, w.at, 2)).merges).toBe(true);
    // Work item 2 holds the turn; at the same head and commit it starts nothing again, and frees the turn, which the first then takes once a person started its chain.
    expect(await onTip(w, STORED_BASE, w.at, 2)).toEqual({ merges: false, held: TIP, heldForPerson: true });
    bringUp.forgetsStart(w.a.id);
    expect((await onTip(w)).merges).toBe(true);
    expect(started.map(([id]) => id)).toEqual([w.a.id, 2, w.a.id]);
    // The first holds the turn, the base moves, and its start is refused: the turn is free for the second.
    baseMoved(w.made, w.remote, { "later.txt": "Later work\n" });
    refusing = true;
    expect(await onTip(w)).toEqual({ merges: false, held: `${TIP} refused`, heldForPerson: true });
    expect(await onTip(w, STORED_BASE, w.at, 2)).toEqual({ merges: true, held: TIP });
  });

  it("frees the turn of a holder the store shows archived, deleted or with its chain stopped, whose merge the person no longer chose, or into which git cannot merge the base where its chain hands no such merge over, and gives each turn to the next that waits (A12)", async () => {
    const w = await opened();
    const { stored, started, onTip } = subject((id) => (id === 7 ? "refused" : null));
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    const ahead = (id: number) => ({ merges: false, held: `${TIP} ${behindSays(BASE, `Work ${String(id)}`)}` });
    expect((await onTip(w, STORED_BASE, w.at, 1)).merges).toBe(true);
    expect(await onTip(w, STORED_BASE, w.at, 2)).toEqual(ahead(1));
    stored.set(1, { ...holding(1), archivedAt: NOW });
    expect((await onTip(w, STORED_BASE, w.at, 2)).merges).toBe(true);
    stored.set(2, { ...holding(2), chain: { state: "stopped", says: "", stages: [], since: NOW } });
    expect((await onTip(w, STORED_BASE, w.at, 3)).merges).toBe(true);
    stored.set(3, { ...holding(3), route: { route: "inspection", destination: "pull-request", answeredAt: NOW } });
    expect((await onTip(w, STORED_BASE, w.at, 4)).merges).toBe(true);
    stored.delete(4);
    expect((await onTip(w, STORED_BASE, w.at, 5)).merges).toBe(true);
    // The holder's branch then meets a base it conflicts with, and the next, at a head that does not, takes the turn.
    baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    expect((await onTip(w, STORED_BASE, w.at, 5)).merges).toBe(false);
    const main = git(w.a.worktree, "rev-parse", "main").trim();
    expect((await onTip(w, STORED_BASE, main, 6)).merges).toBe(true);
    // A turn found freed stays free, though no start followed and its holder stands again.
    stored.set(6, { ...holding(6), archivedAt: NOW });
    expect(await onTip(w, STORED_BASE, main, 7)).toEqual({ merges: false, held: `${TIP} refused`, heldForPerson: true });
    stored.set(6, holding(6));
    expect((await onTip(w, STORED_BASE, main, 8)).merges).toBe(true);
    expect(started.map(([id]) => id)).toEqual([1, 2, 3, 4, 5, 6, 8]);
  });

  it("owes no merge, with the tip's sentence alone, where the fetched base holds no commit the head lacks, and once the base gained a commit git can merge starts the chain for its merge under the stored base's name, with the tip's sentence (A6, H2's eighth case)", async () => {
    const w = await opened();
    const { started, onTip } = subject();
    expect(await onTip(w)).toEqual({ merges: false, held: TIP });
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(git(w.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    expect(started).toEqual([[w.a.id, { name: STORED_BASE, commit: moved }]]);
    // A work item that stores no base has nothing to merge, though the watch holds its merge before the tip.
    expect(await subject().onTip(w, null)).toEqual({ merges: false, held: TIP });
  });

  it("starts no second chain at the head and the commit of the base a start was made at, which a merge that went through would have moved, until a person starts the chain (A7, H2's seventh case)", async () => {
    const w = await opened();
    const { bringUp, started, onTip } = subject();
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w)).toEqual({ merges: false, held: TIP, heldForPerson: true });
    expect(started).toHaveLength(1);
    bringUp.forgetsStart(w.a.id);
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    // A base that moved again is tried again with no person's start.
    const again = baseMoved(w.made, w.remote, { "later.txt": "Later work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    // So is a branch whose head moved.
    writeFileSync(join(w.a.worktree, "more.txt"), "More work\n");
    git(w.a.worktree, "add", "more.txt");
    git(w.a.worktree, "commit", "--quiet", "-m", "feat: more work");
    expect(await onTip(w, STORED_BASE, head(w.a.worktree))).toEqual({ merges: true, held: TIP });
    expect(started.map(([, { commit }]) => commit)).toEqual([moved, moved, again, again]);
  });

  it("merges nothing, and carries the tip's sentence and then the start's, each once, where the chain's start refuses the work item, and tries again at the next read (H2's first case)", async () => {
    const w = await opened();
    const refusal = "A session of work item 1 is working, and a round reads a tree nothing is changing. Its chain can start once the session has finished.";
    const { onTip } = subject(() => new StartRefused({ says: refusal, ends: "itself" }));
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    for (let read = 0; read < 2; read += 1) expect(await onTip(w)).toEqual({ merges: false, held: `${TIP} ${refusal}` });
  });

  it("calls the person where only they end the refusal: from the first read at least the watch's rest wait after the one that found it so, over another reason and one that ends by itself between them, and not at a read before it, and once a start went through or the merge is not held on the tip counts anew (#2016, H1's start)", async () => {
    const w = await opened();
    let refusal: string | Error | null = "A loose file.";
    const { bringUp, onTip } = subject(() => refusal);
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    let clock = NOW;
    const now = vi.spyOn(Date, "now").mockImplementation(() => clock);
    cleanups.push(() => now.mockRestore());
    const owed = (says: string, calls: boolean) => ({ merges: false, held: `${TIP} ${says}`, heldForPerson: true, ...(calls ? { personHold: "start" } : {}) });
    expect(await onTip(w)).toEqual(owed("A loose file.", false));
    clock += PR_REST_POLL_MS - 1;
    expect(await onTip(w)).toEqual(owed("A loose file.", false));
    refusal = new StartRefused({ says: "A session works.", ends: "itself" });
    expect(await onTip(w)).toEqual({ merges: false, held: `${TIP} A session works.` });
    clock += 1;
    refusal = "A rebase is under way.";
    expect(await onTip(w)).toEqual(owed("A rebase is under way.", true));
    // A read that finds the merge not held on the tip, and a start that goes through, each end the count.
    await bringUp.onRead(w.a.id, { given: true, cleared: true, checks: "passed" }, { head: w.at, unended: () => Promise.resolve(false) });
    expect(await onTip(w)).toEqual(owed("A rebase is under way.", false));
    clock += PR_REST_POLL_MS;
    refusal = null;
    expect((await onTip(w)).merges).toBe(true);
    bringUp.forgetsStart(w.a.id);
    refusal = "A loose file.";
    expect(await onTip(w)).toEqual(owed("A loose file.", false));
    // A clock set back counts from where it stands.
    clock -= PR_REST_POLL_MS;
    expect(await onTip(w)).toEqual(owed("A loose file.", false));
    clock += PR_REST_POLL_MS;
    expect(await onTip(w)).toEqual(owed("A loose file.", true));
  });

  it("calls the person at the first read of a daemon that starts again on that hold, and never while the chain stands stopped, which its own row tells of (#2016, H1's start)", async () => {
    const w = await opened();
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    const called = async (more: Partial<Stored>): Promise<string | undefined> => {
      const { stored, onTip } = subject(() => "A loose file.");
      stored.set(w.a.id, { ...holding(w.a.id), chain: null, pullRequest: { state: "open", personHold: "start" } as PullRequest, ...more });
      return (await onTip(w)).personHold;
    };
    expect(await called({})).toBe("start");
    expect(await called({ pullRequest: { state: "open" } as PullRequest })).toBeUndefined();
    expect(await called({ chain: { state: "stopped", says: "", stages: [], since: NOW } })).toBeUndefined();
  });

  it("marks a refusal that ends with a run or with answers with nothing, and an error of git or a file as a read that failed, whose count towards the hour the watch keeps (#2016, H1's start)", async () => {
    const w = await opened();
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    const marks = async (error: Error) => (({ merges: _, held: __, ...rest }) => rest)(await subject(() => error).onTip(w));
    expect([await marks(new ChainRuns("It runs.")), await marks(new StartWaits({ waits: "questions", says: "Answers." })), await marks(new Error("fatal: the disk is gone"))]).toEqual([{}, {}, { readFailed: true }]);
  });

  it("starts the chain of a work item into which git cannot merge the base where its chain hands the merge to the crafter, asking that only of a conflict, takes the base's turn so another waits behind it, and at the same head and commit starts nothing again and carries the conflict's sentence (#920's A1, A7, A9)", async () => {
    const w = await opened();
    const { asked, started, onTip } = subject(() => null, (id) => id === w.a.id);
    const moved = baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    expect(asked).toEqual([]);
    const main = git(w.a.worktree, "rev-parse", "main").trim();
    const conflicted = baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    // The work item's head lacks the commits since `moved` and conflicts with them at a head of its own, which the first start did not try.
    writeFileSync(join(w.a.worktree, "more.txt"), "More work\n");
    git(w.a.worktree, "add", "more.txt");
    git(w.a.worktree, "commit", "--quiet", "-m", "feat: more work");
    const moreAt = head(w.a.worktree);
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: true, held: TIP });
    expect(asked).toEqual([[w.a.id, moreAt]]);
    // A second work item of the base, at a head git can merge the base into, waits behind the first.
    expect(await onTip(w, STORED_BASE, main, 2)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, `Work ${String(w.a.id)}`)}` });
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: false, held: conflictSays(BASE, ["feature.txt"]), personHold: "base" });
    expect(started).toEqual([[w.a.id, { name: STORED_BASE, commit: moved }], [w.a.id, { name: STORED_BASE, commit: conflicted }]]);
  });

  it("leaves no merge git cannot make to the person while the read of whether the chain hands it over fails, and does once a read says that it does not (#1641)", async () => {
    const w = await opened();
    let fails = true;
    const { started, onTip } = subject(() => null, () => {
      if (fails) throw new Error("fatal: unable to read the head");
      return false;
    });
    baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    const unread = await onTip(w);
    expect([unread.merges, unread.personHold, unread.held.includes("asks again at a later read: fatal: unable to read the head.")]).toEqual([false, undefined, true]);
    fails = false;
    expect(await onTip(w)).toEqual({ merges: false, held: conflictSays(BASE, ["feature.txt"]), personHold: "base" });
    expect(started).toEqual([]);
  });

  it("reads whether the chain hands a merge over from the routing at the head: no where the head holds none or the workflow is refused, and no answer, with git's words, where git cannot read the head or the workflow (#1641)", async () => {
    const w = await opened();
    const item = { worktree: w.a.worktree, branch: w.a.branch };
    const holds = () => Promise.resolve("rounds-then-inspection" as const);
    const main = git(w.a.worktree, "rev-parse", "main").trim();
    expect(await handsMergeAt(item, main, holds)).toBe(false);
    await expect(handsMergeAt(item, "9".repeat(40), holds)).rejects.toThrow("not a tree object");
    const file = join(w.a.worktree, routingOf(w.a.worktree));
    writeFileSync(file, readFileSync(file, "utf8").replace("| straight to the PR |", "| through the review chain |"));
    git(w.a.worktree, "commit", "--quiet", "-am", "docs: a route with review rounds");
    const rounds = head(w.a.worktree);
    expect(await handsMergeAt(item, w.at, holds)).toBe(false);
    expect(await handsMergeAt(item, rounds, holds)).toBe(true);
    expect(await handsMergeAt(item, rounds, () => Promise.reject(new StageStopped("The workflow is refused.")))).toBe(false);
    await expect(handsMergeAt(item, rounds, () => Promise.reject(new Error("fatal: bad object")))).rejects.toThrow("fatal: bad object");
  });

  it("hands no merge git cannot make over while the work item's chain rests on its usage limit: names the paths of the newest conflict before any other work item's turn, holds no turn, still starts the chain for a base git can merge alone, and once its start is forgotten hands the merge over at the same head and commit (#1738's A1, A4)", async () => {
    const w = await opened();
    const { bringUp, started, stored, onTip } = subject(() => null, (id) => id === w.a.id);
    const rests = () => stored.set(w.a.id, { ...holding(w.a.id), chain: { state: "rested", waits: "usage", says: "", stages: [], since: NOW } });
    const main = git(w.a.worktree, "rev-parse", "main").trim();
    const first = baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    expect(await onTip(w)).toEqual({ merges: true, held: TIP });
    rests();
    expect(await onTip(w)).toEqual({ merges: false, held: limitHoldsSays(BASE, ["feature.txt"]) });
    // The turn is free: another work item of the base takes it, and the resting one says its own sentence, and not that it waits behind.
    expect(await onTip(w, STORED_BASE, main, 2)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w)).toEqual({ merges: false, held: limitHoldsSays(BASE, ["feature.txt"]) });
    // The base gains a second conflict during the rest.
    writeFileSync(join(w.a.worktree, "more.txt"), "More work\n");
    git(w.a.worktree, "add", "more.txt");
    git(w.a.worktree, "commit", "--quiet", "-m", "feat: more work");
    const moreAt = head(w.a.worktree);
    const second = baseMoved(w.made, w.remote, { "more.txt": "Other work\n" });
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: false, held: limitHoldsSays(BASE, ["feature.txt", "more.txt"]) });
    expect(started.map(([id, { commit }]) => [id, commit])).toEqual([[w.a.id, first], [2, first]]);
    // At a head git can merge the base into, no session is needed, so the chain starts during the rest.
    stored.set(2, { ...holding(2), archivedAt: NOW });
    expect(await onTip(w, STORED_BASE, main)).toEqual({ merges: true, held: TIP });
    // The merge pass at `moreAt` is held in its turn, and the start after the rest forgets the attempt.
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: true, held: TIP });
    rests();
    expect((await onTip(w, STORED_BASE, moreAt)).merges).toBe(false);
    bringUp.forgetsStart(w.a.id);
    stored.set(w.a.id, { ...holding(w.a.id), chain: { state: "rested", says: "", stages: [], since: NOW } });
    expect(await onTip(w, STORED_BASE, moreAt)).toEqual({ merges: true, held: TIP });
    expect(started.slice(2).map(([id, { commit }]) => [id, commit])).toEqual([[w.a.id, second], [w.a.id, second], [w.a.id, second]]);
  });

  it("says, after the tip's sentence, that the fetch of the base failed with git's reason, and that a base of the clone is not moved, and tests nothing (A6)", async () => {
    const w = await opened();
    const { started, onTip } = subject();
    baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    git(w.made.repo, "remote", "set-url", "origin", join(w.made.base, "gone.git"));
    const failed = await onTip(w);
    expect([failed.merges, failed.held.startsWith(`${TIP} Owlery merges nothing into the branch, since its fetch of ${BASE} failed: fatal: `)]).toEqual([false, true]);
    git(w.made.repo, "branch", "local-base", "main");
    expect(await onTip(w, "local-base")).toEqual({ merges: false, held: `${TIP} ${localBaseSays(BASE)}`, personHold: "local", heldForPerson: true });
    // A failed fetch is tried again at the next read, and a base the clone holds no branch of is fetched by nobody (#2017, round 2).
    expect([failed.heldForPerson, await onTip(w, "origin/nowhere")]).toEqual([undefined, { merges: false, held: `${TIP} ${fetchFailedSays(BASE, "the clone has no branch origin/nowhere")}`, personHold: "local", heldForPerson: true }]);
    expect(started).toEqual([]);
  });

  it("takes the turn at the end of a pull request stage that left the pull request open for a work item whose merge Owlery owes and whose stored base is a remote's branch, and holds none where the routing or the person's choice does not give Owlery the merge, the stored base is none or the clone's, the stored pull request is not open, or another holds the turn; a holder's own stage keeps it (#1081 H2, A1, A5, A7, A14)", async () => {
    const w = await opened();
    const { bringUp, stored, onTip } = subject();
    baseMoved(w.made, w.remote, { "other.txt": "Other work\n" });
    git(w.made.repo, "branch", "local-base", "main");
    /** The store holds the work item of the id given resting with its pull request open into `release/x`, as after its stage, and `more` changes it. */
    const rests = (id: number, more: Partial<Stored> = {}): void => void stored.set(id, { ...holding(id), chain: { state: "rested", says: "", stages: [], since: NOW }, pullRequest: { state: "open", base: BASE } as PullRequest, ...more });
    /** The end of the stage of the work item of the id given, with its stored base and its routing's `Merge` row as given. */
    const staged = (id: number, baseBranch: string | null = STORED_BASE, merge = "Owlery") => bringUp.onStage({ repository: { folder: w.made.repo }, item: { id, baseBranch } }, { merge, destination: "open the pull request" });
    rests(1);
    await staged(1, STORED_BASE, "the person");
    rests(2, { route: { route: "inspection", destination: "pull-request", answeredAt: NOW } });
    await staged(2);
    rests(3);
    await staged(3, "local-base");
    rests(4);
    await staged(4, null);
    rests(5, { pullRequest: { state: "merged", base: BASE } as PullRequest });
    await staged(5);
    rests(6, { pullRequest: null });
    await staged(6);
    // None of them holds the turn, so a work item that waits on the tip is brought up.
    expect((await onTip(w, STORED_BASE, w.at, 9)).merges).toBe(true);
    stored.delete(9);
    rests(7);
    await staged(7);
    // The holder's own stage again, and another's stage while it holds the turn.
    await staged(7);
    rests(8);
    await staged(8);
    expect(await onTip(w, STORED_BASE, w.at, 10)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, "Work 7")}` });
  });

  it("holds the turn a work item took at its stage through the bring-up that hands its merge git cannot make to the crafter, and frees it where the pass made no merge, so the next that waits is brought up (#1081 H2, #920's A1 and A9)", async () => {
    const w = await opened();
    const { bringUp, stored, started, onTip } = subject(() => null, (id) => id === 7);
    const conflicted = baseMoved(w.made, w.remote, { "feature.txt": "Another greeting\n" });
    const main = git(w.a.worktree, "rev-parse", "main").trim();
    stored.set(7, { ...holding(7), chain: { state: "rested", says: "", stages: [], since: NOW }, pullRequest: { state: "open", base: BASE } as PullRequest });
    await bringUp.onStage({ repository: { folder: w.made.repo }, item: { id: 7, baseBranch: STORED_BASE } }, { merge: "Owlery", destination: "open the pull request" });
    // While its checks run, another that git can merge the base into waits behind it.
    expect(await onTip(w, STORED_BASE, main, 10)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, "Work 7")}` });
    // Its checks passed, and its head conflicts with the base: the read frees the turn and the bring-up takes it back for the crafter's pass.
    bringUp.onRead(7, { given: true, cleared: true, checks: "passed" });
    expect(await onTip(w, STORED_BASE, w.at, 7)).toEqual({ merges: true, held: TIP });
    expect(await onTip(w, STORED_BASE, main, 10)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, "Work 7")}` });
    // The pass made no merge, so the head and the base's commit stand: the read carries the conflict's sentence and frees the turn.
    expect(await onTip(w, STORED_BASE, w.at, 7)).toEqual({ merges: false, held: conflictSays(BASE, ["feature.txt"]), personHold: "base" });
    expect(await onTip(w, STORED_BASE, main, 10)).toEqual({ merges: true, held: TIP });
    expect(started).toEqual([[7, { name: STORED_BASE, commit: conflicted }], [10, { name: STORED_BASE, commit: conflicted }]]);
  });
});

describe("the bring-up of a delegated work item's branch to its base", () => {
  it("fetches the base, names the base and each path in conflict where git cannot merge it into the branch alone and the work item's route takes no review round, so its chain hands no merge to the crafter, and merges nothing: the branch, its worktree and the pull request on GitHub stand as they did, no chain starts and no merge is asked of GitHub (A4, #920's A6)", async () => {
    const stood = await opened();
    const { a, at } = stood;
    const before = status(a.worktree);
    const moved = baseMoved(stood.made, stood.remote, { "feature.txt": "Another greeting\n" });
    lacksOne(stood.gh, at);
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const held = await c.until(() => judged(c, a.id));
    expect(held).toBe(conflictSays(BASE, ["feature.txt"]));
    // That merge is the person's, so the daemon's lists have the line wait for it (#1641's M9).
    expect([c.workItem(a.id)?.pullRequest?.personHold, c.workItem(a.id)?.state]).toEqual(["base", { is: "waiting", why: "merge", since: null }]);
    expect(git(stood.made.repo, "rev-parse", `refs/remotes/${STORED_BASE}`).trim()).toBe(moved);
    expect([head(a.worktree), status(a.worktree), existsSync(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim())), c.workItem(a.id)?.chain ?? null]).toEqual([at, before, false, null]);
    expect(stood.gh.calls().filter(([group, call]) => group === "pr" && call === "merge")).toEqual([]);
  });

  it("merges a base git can merge into the branch in one commit of its own, runs no gate where the merge brought no path of the gate's input, pushes the merged head and rewrites the pull request's body for it with no act of a person, and asks GitHub for the merge at the merged head at the read after the push (A1, A2)", async () => {
    // Any run of the gate fails, so a gate this merge does not owe stops the chain before the push.
    const stood = await opened("false");
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    // The stage's rewrite of the body waits, so the case reads the merged head before the stage reads the pull request back.
    gh.answer("edit", { held: true });
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const edit = await c.until(() => {
      const number = gh.calls().findIndex(([group, call]) => group === "pr" && call === "edit") + 1;
      return number > 0 && gh.waits(number) ? number : undefined;
    });
    const merged = head(a.worktree);
    expect(commitLines(a.worktree, merged)).toEqual(mergeLines(stood, moved));
    expect([pushedHead(stood), status(a.worktree)]).toEqual([merged, []]);
    expect(gh.calls()[edit - 1]?.slice(0, 3)).toEqual(["pr", "edit", PULL_REQUEST_URL]);
    gh.answer("view", viewAt(merged));
    gh.answer("compare", { out: JSON.stringify({ behind_by: 0 }) });
    gh.release("edit");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["pull-request finished"]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ head: merged, pushed: merged });
    c.send({ type: "readLists", requestId: 7 });
    const asked = await c.until(() => gh.calls().find(([group, call]) => group === "pr" && call === "merge"));
    expect(asked.slice(-2)).toEqual(["--match-head-commit", merged]);
  });

  it("merges nothing into the branch where the person took the merge back while the bring-up tested the base's merge (#2037)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    onOwlChain(stood.made, []);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    const tests = heldGit(cleanups, stood.made.base, '[ "$1" = merge-tree ]');
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    await c.until(() => (tests.waiting() ? true : undefined));
    expect(await c.asked({ type: "changeRoute", requestId: 5, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "I merge it myself." })).toEqual({ type: "done", requestId: 5 });
    await c.until(() => (head(a.worktree) !== at && c.workItem(a.id)?.routeOwed === null ? true : undefined));
    const changed = head(a.worktree);
    tests.release();
    expect(await c.asked({ type: "readLists", requestId: 6 })).toEqual({ type: "done", requestId: 6 });
    expect([head(a.worktree), status(a.worktree), c.workItem(a.id)?.chain ?? null]).toEqual([changed, [], null]);
  });

  it("starts no chain for the merge of the base while a change of the route waits for its commit, so none stops over it, and stores why in words that stand past that commit (#2037, #2180)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    onOwlChain(stood.made, []);
    git(stood.made.repo, "update-ref", "refs/remotes/origin/main", "main");
    git(stood.made.repo, "symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/main");
    const tests = heldGit(cleanups, stood.made.base, '[ "$1" = merge-tree ]');
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000, wordPassMs: 60_000 }), cleanups);
    await c.message("ready");
    await c.until(() => (tests.waiting() ? true : undefined));
    signsThrough(stood.made.repo, REFUSES);
    expect(await c.asked({ type: "changeRoute", requestId: 5, workItemId: a.id, route: { route: "whole", destination: "merge" }, grounds: "Let it be reviewed." })).toEqual({ type: "done", requestId: 5 });
    await c.until(() => (c.workItem(a.id)?.routeOwed?.waits === "retry" ? true : undefined));
    tests.release();
    expect(await c.asked({ type: "readLists", requestId: 6 })).toEqual({ type: "done", requestId: 6 });
    expect([head(a.worktree), status(a.worktree), c.workItem(a.id)?.chain ?? null]).toEqual([at, [], null]);
    const store = JSON.parse(readFileSync(stood.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] };
    expect(store.repositories[0]!.workItems.find(({ id }) => id === a.id)?.pullRequest.held?.endsWith(` ${askedNoneSays("route")}`)).toBe(true);
  });

  it("runs the broad gate at the merged head where the merge brought a path of its input, commits its run, and pushes the head that holds it, with no round and no inspection (A2)", async () => {
    // The gate passes only on a tree that holds what the base brought, so its pass says it ran at the merged head.
    const stood = await opened(`test -f ${GATE_INPUT}input.txt`);
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { [`${GATE_INPUT}input.txt`]: "Input of the gate\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const chain = await c.chain(a.id, "rested");
    const pushed = head(a.worktree);
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["gate finished", "pull-request finished"]);
    expect(git(a.worktree, "log", "-1", "--format=%s", pushed).trim()).toBe("chore: record the broad gate's run");
    expect(commitLines(a.worktree, `${pushed}~1`)).toEqual(mergeLines(stood, moved));
    expect([pushedHead(stood), status(a.worktree)]).toEqual([pushed, []]);
  });

  it("takes back a merge whose commit the program that signs it refuses, stops the chain with the merge's sentence, leaves the branch as it stood, and tries no merge again at the same head and commit of the base until a person starts the chain (A7)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    const signsNoMore = signsThrough(stood.made.repo, REFUSES);
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const stopped = await c.chain(a.id, "stopped");
    expect(stopped.says.startsWith(chainStoppedSays(`Owlery's merge of \`${STORED_BASE}\` into the branch failed: `).replace(/\.$/u, ""))).toBe(true);
    expect([head(a.worktree), status(a.worktree), existsSync(resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim())), pushedHead(stood)]).toEqual([at, [], false, null]);
    // With the signing off, a merge tried again would go through: the read at the same head and commit merges nothing, and carries the tip's sentence. GitHub's word on the merge, which decides nothing here since the check passed, tells that read from the ones before that, and a read that started a chain would store nothing.
    signsNoMore();
    gh.answer("view", viewAt(at, { mergeable: "MERGEABLE", mergeStateStatus: "BEHIND" }));
    c.send({ type: "readLists", requestId: 7 });
    const after = await c.until(() => {
      const read = c.workItem(a.id)?.pullRequest;
      return read?.mergeState === undefined ? undefined : read;
    });
    expect([after.mergeState, after.held]).toEqual([{ mergeable: "MERGEABLE", status: "BEHIND" }, TIP]);
    expect([head(a.worktree), c.workItem(a.id)?.chain?.says]).toEqual([at, stopped.says]);
    // A person's start of the chain lets the next read try the merge again.
    expect(await c.startChain(a.id)).toBe("done");
    await c.chain(a.id, "rested");
    c.send({ type: "readLists", requestId: 8 });
    await c.until(() => (head(a.worktree) !== at && pushedHead(stood) === head(a.worktree) ? true : undefined));
  });

  it("waits for the person where a file no commit holds refuses the chain's start at a read after the first, tells them of it once with no window connected, and once they removed the file merges the base, pushes and asks GitHub for the merge with no press (#2016, H1's start)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    // What the daemon finds with no window before its first whole read ended is told to nobody, so its check runs until then and the read meets no refusal.
    gh.answer("view", viewAt(at, { statusCheckRollup: [{ __typename: "CheckRun", name: "inspection", status: "IN_PROGRESS", conclusion: null, detailsUrl: null }] }));
    gh.answer("edit", { held: true });
    const loose = join(a.worktree, "loose.txt");
    writeFileSync(loose, "a note of the person's\n");
    const folder = mkdtempSync(join(tmpdir(), "owlery-refused-start-"));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const program = noticeStandIn(folder);
    /** The notices of the refused start, beside which the end of the checks has one of its own. */
    const calls = () => program.said().flat().filter(({ body }) => body === "Bringing the branch up to its base waits for you");
    const started = await stood.start({ gh: gh.gh, listsWaitMs: 60_000, prPollMs: 100, prRestPollMs: 100, noticeGatherMs: 100, noticeApartMs: 0, notifier: program.notifier });
    const first = await client(started, cleanups);
    first.send({ type: "readLists", requestId: 1 });
    await first.message("done", (m) => m.requestId === 1);
    const left = new Promise<void>((leaves) => first.socket.once("close", () => leaves()));
    first.socket.close();
    await left;
    gh.answer("view", viewAt(at));
    await until(() => (calls().length > 0 ? true : undefined), "the notice of the refused start");
    const c = await client(started, cleanups);
    await c.message("ready");
    const { pullRequest, state, chain } = c.workItem(a.id)!;
    expect([pullRequest?.held, pullRequest?.personHold, state, chain ?? null]).toEqual([`${TIP} The worktree holds a change no commit holds, at loose.txt. A round reads a committed tree: commit the change or remove it first.`, "start", { is: "waiting", why: "merge", since: null }, null]);
    rmSync(loose);
    // The stage's rewrite of the body waits, so GitHub's answers name the merged head before the stage reads the pull request back.
    await c.until(() => (gh.calls().some(([group, call], index) => group === "pr" && call === "edit" && gh.waits(index + 1)) ? true : undefined));
    const merged = head(a.worktree);
    // The lists leave every hold out while a chain runs, so the store says that the start ended this one.
    const kept = (JSON.parse(readFileSync(stood.file, "utf8")) as { repositories: { workItems: { pullRequest: PullRequest }[] }[] }).repositories[0]!.workItems[0]!.pullRequest;
    expect([pushedHead(stood), kept.personHold]).toEqual([merged, undefined]);
    gh.answer("view", viewAt(merged));
    gh.answer("compare", { out: JSON.stringify({ behind_by: 0 }) });
    gh.release("edit");
    const asked = await c.until(() => gh.calls().find(([group, call]) => group === "pr" && call === "merge"));
    expect(asked.slice(-2)).toEqual(["--match-head-commit", merged]);
    expect(calls().map(({ title }) => title)).toEqual(TITLES);
  });

  it("keeps the wait for the person over a refused start while GitHub does not answer, and ends it once they removed the file, though no read says so and no chain starts yet (#2016, H7)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    const loose = join(a.worktree, "loose.txt");
    writeFileSync(loose, "a note of the person's\n");
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 100, prRestPollMs: 100 }), cleanups);
    const now = () => c.workItem(a.id)?.pullRequest;
    await c.until(() => (now()?.personHold === "start" ? true : undefined));
    gh.answer("compare", { exit: 1, err: "HTTP 502" });
    await c.until(() => (now()?.held?.includes(LAST_READ_FAILED) === true ? true : undefined));
    expect(now()?.personHold).toBe("start");
    rmSync(loose);
    await c.until(() => (now()?.personHold === undefined ? true : undefined));
    expect([head(a.worktree), c.workItem(a.id)?.chain ?? null]).toEqual([at, null]);
  });

  it("merges nothing while a pane of the work item runs a stage, and says so on the pull request (A10)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    // The watch's first read waits until the pane's broad gate holds its place in the machine's turns.
    gh.answer("view", { ...viewAt(at), held: true });
    const started = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
    const gate = await started.d.turnGiver().ask({ folder: a.worktree, name: "a pane's broad gate", place: "gate", alone: false }).turn;
    cleanups.push(() => gate?.end());
    gh.answer("view", viewAt(at));
    gh.release("view");
    const c = await client(started, cleanups);
    await c.message("ready");
    expect(await c.until(() => judged(c, a.id))).toBe(`${TIP} A pane of work item ${String(a.id)} runs a stage, so Owlery merges nothing into its branch until the stage ends.`);
    // The stage ends by itself, so nothing of it is the person's.
    expect(c.workItem(a.id)?.pullRequest?.heldForPerson).toBeUndefined();
    expect([head(a.worktree), c.workItem(a.id)?.chain ?? null, pushedHead(stood)]).toEqual([at, null, null]);
  });

  it("merges no base into the branch of a work item whose merge the person keeps, whatever the base gained (A15)", async () => {
    const stood = await opened(undefined, (repository) => {
      repository.personMerges = ["release/*"];
    });
    const { a, at, gh } = stood;
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    expect(await c.until(() => judged(c, a.id))).toBe(`Owlery never merges into ${BASE}, which matches release/* of the branches you merge, so that merge is left to you.`);
    expect([head(a.worktree), c.workItem(a.id)?.chain ?? null, pushedHead(stood)]).toEqual([at, null, null]);
  });

  it("pushes, at the next daemon's start, the merge of the base that a daemon which ended before its push left on the branch, from the records alone (A9)", async () => {
    const stood = await opened();
    const { a, at, gh } = stood;
    const moved = baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    git(stood.made.repo, "fetch", "--quiet", "origin");
    await mergeBase(a.worktree, a.branch, { name: STORED_BASE, commit: moved }, [`${ROUTING_TRAILER}: ${basename(dirname(routingOf(a.worktree)))}`]);
    const merged = head(a.worktree);
    expect(commitLines(a.worktree, merged)).toEqual(mergeLines(stood, moved));
    // The store holds the chain running, as a daemon that ended during its run leaves it.
    const store = JSON.parse(readFileSync(stood.file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }));
    writeFileSync(stood.file, JSON.stringify(store), { mode: 0o600 });
    lacksOne(gh, at);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    const chain = await c.chain(a.id, "rested");
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["pull-request finished"]);
    expect([head(a.worktree), pushedHead(stood)]).toEqual([merged, merged]);
  });
});

describe("the turn of a base among the delegated work items that wait on its tip", () => {
  const twoWork = world(() => broughtCleared(TWO));
  /**
   * The world's two work items on a copy, each branch pushed to the remote
   * and each storing an open pull request into `release/x` numbered by its
   * id, at the branch's head, last pushed there, its check `inspection`
   * passed; the remote's `release/x` moved by a commit that writes the files
   * given; and a daemon started on them with the stand-in `turnGh`, whose
   * broad gate's command is the one given, whose watch reads each pull request
   * at its start and again only after a minute, or at a `readLists`; and a
   * client of that daemon. `stored`, where given, changes the clone and the
   * work items the store holds before that daemon starts. Where `takes` is the
   * second, that daemon finds the first's pushed branch holding the moved base
   * already and its check failed, so its first read gives the turn to the
   * second, with no bring-up of the first before it.
   */
  async function waiting(gateCommand: string, files: Record<string, string>, stored: (made: { repo: string }, remote: string, items: { baseBranch: string }[]) => void = () => undefined, takes: "first" | "second" = "first") {
    const stood = await standing(cleanups, TWO, { world: twoWork, gateCommand });
    await stood.d.close();
    const [first, second] = stood.workItems as [(typeof stood.workItems)[number] & { branch: string }, (typeof stood.workItems)[number] & { branch: string }];
    const gh = turnGh(cleanups, stood.made.base);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string; baseBranch: string; pullRequest: PullRequest | null }[] }[] };
    for (const item of store.repositories[0]!.workItems) {
      const at = head(item.worktree);
      git(item.worktree, "push", "--quiet", "origin", "HEAD");
      writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(item.worktree)}`), String(item.id));
      item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
    }
    stored(stood.made, stood.remote, store.repositories[0]!.workItems);
    const moved = baseMoved(stood.made, stood.remote, files);
    if (takes === "second") {
      git(first.worktree, "fetch", "--quiet", "origin");
      git(first.worktree, "merge", "--quiet", "-m", `Merge branch '${STORED_BASE}' into ${first.branch}\n\n${ROUTING_TRAILER}: ${basename(dirname(routingOf(first.worktree)))}`, moved);
      git(first.worktree, "push", "--quiet", "origin", "HEAD");
      const { pullRequest } = store.repositories[0]!.workItems.find(({ id }) => id === first.id)!;
      Object.assign(pullRequest!, { head: head(first.worktree), pushed: head(first.worktree), checks: "failed" });
      gh.set("failing-1");
    }
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const at = { first: head(first.worktree), second: head(second.worktree) };
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    /** The commit the remote holds for the branch of the work item given. */
    const pushed = (item: { branch: string }): string => git(stood.remote, "rev-parse", `refs/heads/${item.branch}`).trim();
    /** The parents of the commit the worktree of the work item given stands at, where it is a merge, and undefined otherwise, to wait on. */
    const merged = (item: { worktree: string }): string[] | undefined => {
      const parents = git(item.worktree, "log", "-1", "--format=%P", "HEAD").trim().split(" ");
      return parents.length === 2 ? parents : undefined;
    };
    return { ...stood, c, gh, first, second, at, moved, pushed, merged };
  }

  /** The hold of the second work item while the first holds the turn: the tip's sentence for a head that lacks one commit, and the one that names the first. */
  const BEHIND = `${TIP} ${behindSays(BASE, TWO[0]!)}`;

  it("merges the base into the work item made first alone, holds the other with the sentence that names it, and merges the base, which then holds the first's merge, into the other once the first's pull request has merged (A11)", async () => {
    // Any run of the gate fails, and neither merge owes one.
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    const brought = head(w.first.worktree);
    expect([w.merged(w.first), w.pushed(w.first), head(w.second.worktree)]).toEqual([[w.at.first, w.moved], brought, w.at.second]);
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.chain(w.second.id, "rested");
    expect([w.merged(w.second), w.pushed(w.second)]).toEqual([[w.at.second, brought], head(w.second.worktree)]);
    expect(w.gh.calls().filter((call) => call.startsWith("merged "))).toEqual(["merged 1"]);
  });

  it("brings no other work item up to the base while no read says what became of the holder's merge, though its checks passed: the other says that it waits for the one ahead, and is brought up once a read finds the first merged (#1641, M6)", async () => {
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    w.gh.set("lost-1");
    for (const requestId of [7, 8]) {
      w.c.send({ type: "readLists", requestId });
      await w.c.message("done", (m) => m.requestId === requestId);
    }
    expect(w.c.workItem(w.first.id)?.pullRequest).toMatchObject({ state: "open", held: expect.stringMatching(/^Owlery does not know whether GitHub merged the pull request/u) as string });
    expect([w.c.workItem(w.second.id)?.pullRequest?.held, head(w.second.worktree)]).toEqual([expect.stringContaining(behindSays(BASE, TWO[0]!)), w.at.second]);
    w.gh.unset("lost-1");
    w.gh.unset("view-fails-1");
    w.c.send({ type: "readLists", requestId: 9 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.state === "merged" ? true : undefined));
    await w.c.chain(w.second.id, "rested");
    expect([w.merged(w.second), w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual([[w.at.second, head(w.first.worktree)], ["merged 1"]]);
  });

  it("starts no second bring-up of the work item that holds the base's turn itself while no read says what became of the merge of another, says why on its pull request, and brings it up once a read has answered (#1641, *Scope* item 3)", async () => {
    // The first's failed check leaves the turn to the second, which takes it with its bring-up and keeps it while its own check runs.
    const w = await waiting("false", { "other.txt": "Other work\n" }, undefined, "second");
    await w.c.until(() => w.merged(w.second));
    w.gh.set("pending-2");
    await w.c.chain(w.second.id, "rested");
    const brought = head(w.second.worktree);
    w.c.send({ type: "readLists", requestId: 8 });
    await w.c.message("done", (m) => m.requestId === 8);
    // Then the first merges with no read to say so, and the second's check has passed at a head that lacks what that merge brought.
    w.gh.set("lost-1");
    w.gh.unset("failing-1");
    w.gh.unset("pending-2");
    for (const requestId of [9, 10]) {
      w.c.send({ type: "readLists", requestId });
      await w.c.message("done", (m) => m.requestId === requestId);
    }
    expect([w.c.workItem(w.second.id)?.pullRequest?.held?.endsWith(` ${unreadSays(BASE, { url: urlOf(w.first.id), of: `the work item "${TWO[0]!}"`, stands: () => true })}`), head(w.second.worktree)]).toEqual([true, brought]);
    w.gh.unset("lost-1");
    w.gh.unset("view-fails-1");
    w.c.send({ type: "readLists", requestId: 11 });
    await w.c.until(() => (head(w.second.worktree) === brought ? undefined : true));
    expect(w.merged(w.second)).toEqual([brought, head(w.first.worktree)]);
  });

  it("frees the turn at the read that finds a check of the holder's merged head failed, and merges the base into the other at that read (A12)", async () => {
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    w.gh.set("failing-1");
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => w.merged(w.second));
    expect(w.merged(w.second)).toEqual([w.at.second, w.moved]);
    expect([w.c.workItem(w.first.id)?.pullRequest?.state, w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual(["open", []]);
  });

  it("keeps the turn while every check listed of the holder's merged head passed and a workflow run of that head goes on, which counts as a check that runs, and frees it once the run ended and the holder merged (#2128 A12, A14)", async () => {
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    w.gh.set("running-1");
    const running = "The workflow check is in_progress on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.";
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => (w.c.workItem(w.first.id)?.pullRequest?.held === running ? true : undefined));
    for (const requestId of [8, 9]) {
      w.c.send({ type: "readLists", requestId });
      await w.c.message("done", (m) => m.requestId === requestId);
      expect([w.first, w.second].map(({ id }) => w.c.workItem(id)?.pullRequest?.held)).toEqual([running, BEHIND]);
    }
    expect([w.c.workItem(w.first.id)?.pullRequest?.checks, w.merged(w.second)]).toEqual(["pending", undefined]);
    w.gh.unset("running-1");
    w.c.send({ type: "readLists", requestId: 10 });
    await w.c.until(() => w.merged(w.second));
    expect([w.merged(w.second)?.[0], w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual([w.at.second, ["merged 1"]]);
  });

  it("frees the turn at the read that finds the holder's routing no longer delegating the merge, and merges the base into the other at that read (A12)", async () => {
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    const routing = join(w.first.worktree, routingOf(w.first.worktree));
    writeFileSync(routing, readFileSync(routing, "utf8").replace("| Merge | Owlery |", "| Merge | the person |"));
    git(w.first.worktree, "commit", "--quiet", "-am", "docs: keep the merge");
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => w.merged(w.second));
    expect(w.merged(w.second)).toEqual([w.at.second, w.moved]);
  });

  it.each<[string, (w: Awaited<ReturnType<typeof waiting>>) => void, string]>([
    ["the folder of the holder's worktree gone, whose pull request says so (S1)", (w) => rmSync(w.first.worktree, { recursive: true }), "The folder of the work item's worktree is gone, where Owlery reads the work item's records, so Owlery does not merge the pull request. Merging it on GitHub is left to you."],
    ["the holder's branch deleted, whose pull request says so (S2)", (w) => git(w.made.repo, "update-ref", "-d", `refs/heads/${w.first.branch}`), "The clone holds no branch owlery/brought-work, where Owlery reads the work it merges"],
    ["no directory of the holder's records, whose pull request says so (S3)", (w) => rmSync(dirname(join(w.first.worktree, routingOf(w.first.worktree))), { recursive: true }), "Owlery holds the merge, since it cannot tell which decisions are this work item's."],
  ])("frees the turn at the read that finds %s, merges the base into the other at that read, and does not merge the holder", async (_, breaks, held) => {
    const w = await waiting("false", { "other.txt": "Other work\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    breaks(w);
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => w.merged(w.second));
    expect(w.merged(w.second)).toEqual([w.at.second, w.moved]);
    const first = w.c.workItem(w.first.id)?.pullRequest;
    expect([first?.state, first?.held?.slice(0, held.length), w.gh.calls().filter((call) => call.startsWith("merged "))]).toEqual(["open", held, []]);
  });

  it.each([
    [
      "that finds no name on GitHub for the holder's base, as where the clone lost its remote and no other is named origin, which is a hold of the person's and no error (#2016, H1)",
      (w: Awaited<ReturnType<typeof waiting>>) => {
        git(w.made.repo, "remote", "remove", "origin");
        // The stand-in for `gh` reads the bare remote under the name `origin`, which git then takes for an address and no remote.
        git(w.made.repo, "config", `url.${w.remote}.insteadOf`, "origin");
      },
      `as the clone has the remotes fork and upstream, none of them named origin, and the work item's base branch ${STORED_BASE} is on none of them`,
      () => [],
    ],
    [
      "an error ends while it judges the holder's merge, as where git reads nothing in the holder's worktree, which the log says",
      (w: Awaited<ReturnType<typeof waiting>>) => writeFileSync(join(w.first.worktree, ".git"), "gitdir: nowhere\n"),
      null,
      (id: number) => [`the merge of work item ${String(id)} was not read: git's words`],
    ],
  ])("frees the turn at the read %s, and merges the base into the other, whose base another remote holds, at that read (S4)", async (_, lose, holds, logged) => {
    const w = await waiting("false", { "other.txt": "Other work\n" }, (made, remote, items) => {
      for (const name of ["fork", "upstream"]) git(made.repo, "remote", "add", name, remote);
      git(made.repo, "fetch", "--quiet", "upstream");
      items[1]!.baseBranch = `upstream/${BASE}`;
    });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    await w.c.chain(w.first.id, "rested");
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => log.mockRestore());
    lose(w);
    // Git's words for the broken link differ between git's versions, so the case reads them from the same git.
    const words = spawnSync("git", ["rev-parse", "HEAD"], { cwd: w.first.worktree, encoding: "utf8" }).stderr.trim();
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => w.merged(w.second));
    expect(w.merged(w.second)).toEqual([w.at.second, w.moved]);
    // The lost remote took the base's branch with it, so the inspection the merge of the base passed over reads as cleared no more, and the hold stands with no wait of the line.
    if (holds !== null) {
      // The hold comes from the read of the pull request and the state from the read of the branch, which run beside each other.
      const lapsed = () => {
        const item = w.c.workItem(w.first.id);
        return item?.pullRequest?.held?.includes(holds) === true && item.inspection?.state === "lapsed" ? item : undefined;
      };
      const read = await w.c.until(lapsed);
      expect([read.pullRequest?.heldForPerson, read.pullRequest?.personHold]).toEqual([true, undefined]);
    }
    // The inspection and the clone's remotes are read beside each other there, and the log says the one of the two that failed first.
    const says = log.mock.calls.map(([line]) => String(line)).map((line) => {
      const ending = ["git did not list the clone's remotes", words].find((said) => said !== "" && line.endsWith(said));
      return ending === undefined ? line : `${line.slice(0, -ending.length)}git's words`;
    });
    expect([...new Set(says.filter((line) => line.startsWith(`the merge of work item ${String(w.first.id)} was not read: `)))]).toEqual(logged(w.first.id));
    expect(w.gh.calls().filter((call) => call.startsWith("merged "))).toEqual([]);
  });

  it("stops the chain where the broad gate fails at the merged head, pushes nothing, leaves the pull request at the head it had, and frees the turn for the other (A8)", async () => {
    // The first's stopped chain frees the turn, so its gate fails only once the case has read the second's hold, which could otherwise come too late to be said (#1772). The gate also ends once its folder is gone, which this case's cleanup removes.
    const gate = realpathSync(mkdtempSync(join(tmpdir(), "owlery-held-gate-")));
    cleanups.push(() => removeFolder(gate));
    const w = await waiting(`while [ -d '${gate}' ] && [ ! -e '${gate}/released' ]; do sleep 0.05; done; exit 1`, { [`${GATE_INPUT}input.txt`]: "Input of the gate\n" });
    await w.c.until(() => (w.c.workItem(w.second.id)?.pullRequest?.held === BEHIND ? true : undefined));
    writeFileSync(join(gate, "released"), "");
    const stopped = await w.c.chain(w.first.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["gate failed"]);
    expect([w.merged(w.first), w.pushed(w.first), w.c.workItem(w.first.id)?.pullRequest?.head]).toEqual([[w.at.first, w.moved], w.at.first, w.at.first]);
    w.c.send({ type: "readLists", requestId: 7 });
    await w.c.until(() => w.merged(w.second));
    expect(w.merged(w.second)).toEqual([w.at.second, w.moved]);
  });
});
