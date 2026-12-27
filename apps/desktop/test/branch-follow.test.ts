// layer: process
// The look for what became of a work item's branch, called on its subject with
// no daemon (`src/daemon/daemon-branch-follow.ts#BranchFollowSubject`): what
// it keeps of a branch it did not follow (`goneOf`), with why and what lets
// the name through, what drops that again, that nothing is written or
// stored meanwhile, and when the lists carry the sentence of it (`saysOf`). Git runs in a repository of each case's own; the store and
// what runs in the work item are the case's. The same on a running daemon
// stands in `daemon-branch-follow.test.ts`.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BranchFollowSubject, type BranchFollowUses } from "../src/daemon/daemon-branch-follow";
import { branchGoneSays } from "../src/daemon/renamed-branch";
import type { Held } from "../src/daemon/repositories";
import type { WhatRuns } from "../src/daemon/word-tries";
import { MARKER } from "../src/shared/protocol-repository";
import type { WordOwed } from "../src/shared/protocol-work-item";
import { git } from "./repositories";
import { cleanups, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const OLD = "owlery/first-name";
const NEW = "owlery/second-name";
const ROUTING = "agentory/threads/1-item/routing.md";
const row = (branch: string): string => `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`;

/** The subject over one work item, whose worktree stands on the branch `OLD` with a committed routing that names it, or with no records, a second one the case can put on a branch, and what the case says runs in the first. */
function standing(records = true) {
  const { repo, root } = repository();
  const worktree = join(root, "first-name");
  git(repo, "worktree", "add", "--quiet", "-b", OLD, worktree);
  if (records) {
    mkdirSync(join(worktree, "agentory", "threads", "1-item"), { recursive: true });
    writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(worktree, ROUTING), row(OLD));
    git(worktree, "add", "--all");
  }
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "chore: declare the routing");
  const tip = git(worktree, "rev-parse", "HEAD").trim();
  const item = (id: number, title: string, branch: string | null) => ({ id, title, branch, worktree: id === 1 ? worktree : join(root, "other"), createdAt: 0, baseCommit: git(repo, "rev-parse", "main").trim(), baseBranch: "main", archivedAt: null as number | null, routeChange: null as object | null, pullRequest: null as { state: string } | null });
  const items = [item(1, "First name", OLD), item(2, "Other work", null)] as const;
  const repositoryOf = { id: 1, folder: repo };
  const held = items.map((each) => ({ repository: repositoryOf, item: each })) as unknown as Held[];
  const seen = { runs: { chain: false, works: false, paneStage: null } as WhatRuns, noRun: null as string | null, closed: false, owed: null as WordOwed | null, midway: (): unknown => undefined, acts: [] as string[] };
  const uses: BranchFollowUses = {
    store: {
      workItem: (id) => held.find((each) => each.item.id === id),
      workItems: () => held,
      setWorkItem: (id, change) => {
        seen.acts.push(`stored ${String(change.branch)}`);
        Object.assign(held.find((each) => each.item.id === id)!.item, change);
        return true;
      },
    },
    isClosed: () => seen.closed,
    workItems: { whyNoRun: () => seen.noRun, whatRuns: () => seen.runs },
    word: { tryWord: () => void seen.acts.push("tried the commit"), wordOwedOf: () => seen.owed },
    // The look asks this after git gave the names and before the records are read.
    folderRemovedOf: () => (seen.midway(), null),
    broadcastInbox: () => void seen.acts.push("sent the lists"),
    queueChange: (_of, step) => step(null),
    readBranchNow: () => void seen.acts.push("read the branch"),
  };
  const follow = new BranchFollowSubject(uses);
  return { repo, worktree, items, seen, follow, look: async () => (await follow.read(held[0]!, items[0].branch ?? OLD, null), follow.goneOf(1)), says: () => follow.saysOf(held[0]!.item), written: () => seen.acts.filter((act) => act !== "sent the lists"), stands: () => follow.read(held[0]!, OLD, tip), routing: () => readFileSync(join(worktree, ROUTING), "utf8") };
}

/** What a look keeps of a rename to `NEW` it did not take. */
const waits = (reads: number, why: string, once: string, names: readonly string[] = [NEW]) => ({ branch: OLD, reads, found: { names, why, once } });

describe("the look for what became of a branch that is gone", () => {
  it("writes the row, then stores the name, then tries the commit, sends the lists and reads the branch, and keeps nothing", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    expect(await of.look()).toBeUndefined();
    expect([of.seen.acts, of.items[0].branch, of.routing()]).toEqual([[`stored ${NEW}`, "tried the commit", "sent the lists", "read the branch"], NEW, row(NEW)]);
  });

  it("keeps that git's log tells of no rename, counts the looks in a row that found so, and drops it where the branch stands and where it is let go", async () => {
    const of = standing();
    git(of.worktree, "switch", "--quiet", "-c", "beside");
    git(of.repo, "branch", "--quiet", "-D", OLD);
    expect([await of.look(), await of.look(), await of.look()]).toEqual([{ branch: OLD, reads: 1, found: null }, { branch: OLD, reads: 2, found: null }, { branch: OLD, reads: 2, found: null }]);
    expect([of.stands(), of.follow.goneOf(1)]).toEqual([undefined, undefined]);
    expect(await of.look()).toEqual({ branch: OLD, reads: 1, found: null });
    of.follow.drop(1);
    expect([of.follow.goneOf(1), of.written()]).toEqual([undefined, []]);
  });

  it("keeps why a name is not taken while a session works, a pane runs a stage, the broad gate stands on the worktree and a rebase is under way, and takes it once none does (S8)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    of.seen.runs = { chain: false, works: true, paneStage: null };
    expect(await of.look()).toEqual(waits(1, "a session of the work item, or an agent it started, is working", "that has ended"));
    of.seen.runs = { chain: false, works: false, paneStage: { kind: "round", round: 1, since: 1 } };
    expect(await of.look()).toEqual(waits(2, "a pane of the work item is running a stage of its chain", "that has ended"));
    of.seen.runs = { chain: false, works: false, paneStage: { kind: "gate", round: 1, since: 1 } };
    expect(await of.look()).toEqual(waits(3, "the worktree's broad gate is running or waits for its turn", "that has ended"));
    of.seen.runs = { chain: false, works: false, paneStage: null };
    const rebase = git(of.worktree, "rev-parse", "--path-format=absolute", "--git-path", "rebase-merge").trim();
    mkdirSync(rebase);
    expect(await of.look()).toEqual(waits(4, "a rebase is under way in the worktree", "that has ended"));
    expect([of.written(), of.items[0].branch, of.routing()]).toEqual([[], OLD, row(OLD)]);
    git(of.worktree, "rebase", "--quit");
    expect([await of.look(), of.items[0].branch]).toEqual([undefined, NEW]);
  });

  it("waits for the person's own change of the routing, a new name of an earlier rename that is owed beside it among them, and takes the name with a change Owlery made: a route changed in the view, or a word that is owed", async () => {
    const own = "agentory/threads/1-item/routing.md holds a change beside the branch's name that no commit holds";
    const changed = `${row(OLD)}| Merge | Owlery |\n`;
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    writeFileSync(join(of.worktree, ROUTING), changed);
    expect(await of.look()).toEqual(waits(1, own, "that change is committed"));
    of.seen.owed = { waits: "retry", why: "a hook refused it", of: "branch" };
    expect(await of.look()).toEqual(waits(2, own, "that change is committed"));
    of.seen.owed = { waits: "retry", why: "a hook refused it" };
    expect([await of.look(), of.items[0].branch, of.routing()]).toEqual([undefined, NEW, changed.replace(OLD, NEW)]);
    const route = standing();
    git(route.worktree, "branch", "-m", NEW);
    writeFileSync(join(route.worktree, ROUTING), changed);
    route.items[0].routeChange = { route: "whole" };
    expect([await route.look(), route.items[0].branch, route.routing()]).toEqual([undefined, NEW, changed.replace(OLD, NEW)]);
  });

  it("keeps nothing and does nothing while the chain runs, where nothing may start in the work item, and once the daemon closed (S5)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    of.seen.runs = { chain: true, works: false, paneStage: null };
    expect(await of.look()).toBeUndefined();
    of.seen.runs = { chain: false, works: false, paneStage: null };
    of.seen.noRun = "work item 1 is archived, restore it first";
    expect(await of.look()).toBeUndefined();
    of.seen.noRun = null;
    of.seen.closed = true;
    expect([await of.look(), of.seen.acts, of.items[0].branch, of.routing()]).toEqual([undefined, [], OLD, row(OLD)]);
  });

  it("reads what runs, the branch and who holds the name again after git answered, and writes nothing where one of them changed meanwhile", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    of.seen.midway = () => (of.seen.runs = { chain: true, works: false, paneStage: null });
    expect(await of.look()).toBeUndefined();
    of.seen.runs = { chain: false, works: false, paneStage: null };
    of.seen.midway = () => (of.seen.runs = { chain: false, works: true, paneStage: null });
    expect(await of.look()).toEqual(waits(1, "a session of the work item, or an agent it started, is working", "that has ended"));
    of.seen.runs = { chain: false, works: false, paneStage: null };
    of.seen.midway = () => (of.items[1].branch = NEW);
    expect(await of.look()).toEqual(waits(2, `the work item "Other work" already has the branch ${NEW}`, "the branch has another name"));
    of.items[1].branch = null;
    of.seen.midway = () => writeFileSync(join(of.worktree, ROUTING), row("theirs"));
    expect(await of.look()).toMatchObject({ found: { names: [NEW] } });
    expect([of.written(), of.items[0].branch, of.routing()]).toEqual([[], OLD, row("theirs")]);
  });

  it("does not take a name another work item of the repository holds, one archived among them, and says which holds it (S6)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    of.items[1].branch = NEW;
    expect(await of.look()).toEqual(waits(1, `the work item "Other work" already has the branch ${NEW}`, "the branch has another name"));
    of.items[1].archivedAt = 1;
    expect(await of.look()).toEqual(waits(2, `the archived work item "Other work" already has the branch ${NEW}`, "the branch has another name"));
    expect([of.written(), of.items[0].branch, of.routing()]).toEqual([[], OLD, row(OLD)]);
  });

  it("takes the one the worktree stands on where the logs name more than one branch, and none where it stands on none of them (S6)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    git(of.worktree, "checkout", "--quiet", "--detach");
    git(of.repo, "branch", OLD, NEW);
    git(of.repo, "branch", "-m", OLD, "third");
    const kept = await of.look();
    expect(kept).toEqual(waits(1, "the worktree stands on none of them", "the worktree stands on the one that holds the work", kept?.found?.names));
    expect([...(kept?.found?.names ?? [])].sort()).toEqual([NEW, "third"]);
    git(of.worktree, "checkout", "--quiet", "third");
    expect([await of.look(), of.items[0].branch]).toEqual([undefined, "third"]);
  });

  it.each([["", true], ["out", false]])("takes no other branch that bore the name before, with%s records, and says that git's log tells of no rename (S6)", async (_records, records) => {
    const of = standing(records);
    git(of.worktree, "checkout", "--quiet", "--detach");
    git(of.repo, "branch", "-m", OLD, "aside");
    git(of.worktree, "checkout", "--quiet", "-b", OLD);
    git(of.worktree, "commit", "--quiet", "--allow-empty", "-m", "the work");
    git(of.worktree, "switch", "--quiet", "-c", "better");
    git(of.repo, "branch", "--quiet", "-D", OLD);
    await of.look();
    expect([await of.look(), of.items[0].branch, of.written(), of.says()]).toEqual([{ branch: OLD, reads: 2, found: null }, OLD, [], branchGoneSays(OLD, null)]);
  });

  it("follows a rename made with the worktree's folder gone where a head of the branch was read before, and otherwise takes none, names it and gives the old name as the way on, a session's work beside it or not (S2, S6)", async () => {
    const gone = (read: boolean) => {
      const of = standing(false);
      if (read) of.stands();
      git(of.repo, "worktree", "remove", of.worktree);
      git(of.repo, "branch", "-m", OLD, NEW);
      return of;
    };
    const known = gone(true);
    expect([await known.look(), known.items[0].branch]).toEqual([undefined, NEW]);
    const of = gone(false);
    const untold = { names: [NEW], why: "neither a commit nor a record tells whether that branch holds this work", once: null };
    expect(await of.look()).toEqual({ branch: OLD, reads: 1, found: untold });
    of.seen.runs = { chain: false, works: true, paneStage: null };
    expect([await of.look(), of.says(), of.items[0].branch, of.written()]).toEqual([{ branch: OLD, reads: 2, found: untold }, branchGoneSays(OLD, untold), OLD, []]);
    of.seen.runs = { chain: false, works: false, paneStage: null };
    git(of.repo, "branch", OLD, NEW);
    git(of.repo, "branch", "-m", OLD, "third");
    expect((await of.look())?.found).toMatchObject({ why: "neither a commit nor a record tells which of them holds this work", once: null });
  });

  it("follows a rename no commit tells of where the branch's records name the old one, once the worktree stands there again (S2, S6)", async () => {
    const of = standing();
    git(of.repo, "worktree", "remove", of.worktree);
    git(of.repo, "branch", "-m", OLD, NEW);
    expect((await of.look())?.found?.why).toBe(`the work item's records in agentory/threads/1-item name the branch ${OLD}, and the worktree's folder ${of.worktree} is gone`);
    git(of.repo, "worktree", "add", "--quiet", of.worktree, NEW);
    expect([await of.look(), of.items[0].branch, of.routing()]).toEqual([undefined, NEW, row(NEW)]);
  });

  it("gives the head of the branch under the name a rename gave it, as the read of a merge asks for it, and null where no rename is found (S9)", async () => {
    const of = standing();
    const at = git(of.worktree, "rev-parse", "HEAD").trim();
    const asked = { repository: { folder: of.repo }, item: of.items[0] } as unknown as Held;
    expect(await of.follow.headOf(asked)).toBe(at);
    git(of.worktree, "branch", "-m", NEW);
    expect([await of.follow.headOf(asked), of.items[0].branch]).toEqual([at, NEW]);
    git(of.worktree, "checkout", "--quiet", "--detach");
    git(of.repo, "branch", "--quiet", "-D", NEW);
    expect([await of.follow.headOf(asked), of.items[0].branch]).toEqual([null, NEW]);
  });
});

describe("the sentence of a branch that is gone and was not followed", () => {
  /** A work item whose branch git deleted while its worktree stands on another, with no rename in any log. */
  const deleted = () => {
    const of = standing();
    git(of.worktree, "switch", "--quiet", "-c", "beside");
    git(of.repo, "branch", "--quiet", "-D", OLD);
    return of;
  };
  /** How often the lists were sent since the last ask. */
  const sent = ({ seen }: ReturnType<typeof standing>): number => seen.acts.splice(0).filter((act) => act === "sent the lists").length;

  it("stands from the second look in a row that found the branch gone, is sent once, and goes where the branch stands again (S10)", async () => {
    const of = deleted();
    await of.look();
    expect([of.says(), sent(of)]).toEqual([null, 0]);
    await of.look();
    expect([of.says(), sent(of)]).toEqual([branchGoneSays(OLD, null), 1]);
    await of.look();
    expect([of.says(), sent(of)]).toEqual([branchGoneSays(OLD, null), 0]);
    of.stands();
    expect([of.says(), sent(of)]).toEqual([null, 1]);
    of.stands();
    expect([of.says(), sent(of)]).toEqual([null, 0]);
  });

  it("names the rename that waits with its reason, is sent anew where the reason is another, and goes where the look finds the branch back and where the rename is followed (S11)", async () => {
    const of = standing();
    git(of.worktree, "branch", "-m", NEW);
    of.seen.runs = { chain: false, works: true, paneStage: null };
    await of.look();
    expect([of.says(), sent(of)]).toEqual([null, 0]);
    await of.look();
    expect([of.says(), sent(of)]).toEqual([branchGoneSays(OLD, { names: [NEW], why: "a session of the work item, or an agent it started, is working", once: "that has ended" }), 1]);
    of.seen.runs = { chain: false, works: false, paneStage: { kind: "gate", round: 1, since: 1 } };
    await of.look();
    expect([of.says(), sent(of)]).toEqual([branchGoneSays(OLD, { names: [NEW], why: "the worktree's broad gate is running or waits for its turn", once: "that has ended" }), 1]);
    of.seen.runs = { chain: false, works: false, paneStage: null };
    // The branch has its old name back before the look, and has another again before the next.
    git(of.worktree, "branch", "-m", OLD);
    await of.look();
    expect([of.says(), sent(of)]).toEqual([null, 1]);
    git(of.worktree, "branch", "-m", NEW);
    of.items[1].branch = NEW;
    await of.look();
    await of.look();
    expect(of.says()).toContain('the work item "Other work" already has the branch');
    of.items[1].branch = null;
    await of.look();
    expect([of.says(), of.items[0].branch]).toEqual([null, NEW]);
  });

  it("does not stand for an archived work item, for one whose pull request merged, while the chain runs, under another name of the work item, and once a look could not read git, whose looks in a row begin again (S12)", async () => {
    const of = deleted();
    await of.look();
    await of.look();
    const says = branchGoneSays(OLD, null);
    const [item] = of.items;
    /** What it says while the change stands, and after it was taken back. */
    const under = (change: () => void, back: () => void): (string | null)[] => {
      change();
      const during = of.says();
      back();
      return [during, of.says()];
    };
    expect(under(() => (item.archivedAt = 1), () => (item.archivedAt = null))).toEqual([null, says]);
    expect(under(() => (item.pullRequest = { state: "merged" }), () => (item.pullRequest = { state: "closed" }))).toEqual([null, says]);
    expect(under(() => (of.seen.runs = { chain: true, works: false, paneStage: null }), () => (of.seen.runs = { chain: false, works: false, paneStage: null }))).toEqual([null, says]);
    expect(under(() => (item.branch = "renamed/in-the-window"), () => (item.branch = OLD))).toEqual([null, says]);
    // The look for the other name begins a row of its own.
    item.branch = "renamed/in-the-window";
    await of.look();
    expect([of.says(), of.follow.goneOf(1)]).toEqual([null, { branch: "renamed/in-the-window", reads: 1, found: null }]);
    item.branch = OLD;
    of.stands();
    git(of.worktree, "branch", "-m", "waits");
    git(of.repo, "branch", OLD, "waits");
    git(of.repo, "branch", "-m", OLD, NEW);
    of.items[1].branch = NEW;
    await of.look();
    await of.look();
    expect([of.says() === null, sent(of) > 0]).toEqual([false, true]);
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => said.mockRestore());
    renameSync(join(of.repo, ".git"), join(of.repo, "moved"));
    await of.look();
    expect([of.says(), of.follow.goneOf(1), sent(of), said.mock.calls.length]).toEqual([null, undefined, 1, 1]);
    renameSync(join(of.repo, "moved"), join(of.repo, ".git"));
    await of.look();
    expect([of.says(), of.follow.goneOf(1)?.reads]).toEqual([null, 1]);
  });

  it("does not stand where git's log tells of no rename and the worktree's folder is gone, and stands there for a rename that waits for the folder", async () => {
    const of = deleted();
    await of.look();
    await of.look();
    expect(of.says()).toBe(branchGoneSays(OLD, null));
    rmSync(of.worktree, { recursive: true });
    expect(of.says()).toBeNull();
    const waiting = standing();
    git(waiting.worktree, "branch", "-m", NEW);
    rmSync(waiting.worktree, { recursive: true });
    await waiting.look();
    await waiting.look();
    expect(waiting.says()).toContain(`The work item can go on once the worktree stands there again.`);
  });
});
