// layer: daemon
// The listing of the order of the merges into a base, under the pull
// requests held on its tip (`src/daemon/daemon-merge-leaves.ts` and its call
// in `src/daemon/daemon-bring-up.ts`, #684's *Scope* items 2 and 3): the
// daemon runs on a repository with a bare remote, real git and a stand-in
// for `gh`, and the `held` of each pull request that waits behind the first
// ends with the order that leaves the fewest merges git cannot make alone
// (A1), which a daemon started again lists again (A13). The subject, called on a
// repository of real git with no daemon, reads which work items are
// candidates (A9), keeps the answers of git while their commits are heads
// (A8), says nothing where nothing is left to resolve (A2, A7), and lists
// nothing where git gave a test no answer (A6), with a `git` of the case's
// own first on PATH that notes each test and can give one no answer. The
// bring-up adds the sentence in each case that read the base's commit (A10).
// The listing itself stands in `merge-leaves.test.ts`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { behindSays, conflictSays, localBaseSays } from "../src/daemon/base-bring-up";
import { BringUpSubject } from "../src/daemon/daemon-bring-up";
import type { BranchReading } from "../src/daemon/daemon-work-items";
import { type LeavesItem, MergeLeavesSubject, listingSays } from "../src/daemon/daemon-merge-leaves";
import type { TakenBase } from "../src/daemon/take-base";
import { StartRefused } from "../src/daemon/chain-start-refusal";
import { BaseFetches } from "../src/daemon/worktree-bases";
import type { Inspection } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, TIP, baseMoved, broughtCleared, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { type Cleanups, head } from "./chain-work-item";
import { git, temporaryClone, temporaryRepository, traced } from "./repositories";
import { standIn } from "./stand-ins";
import { STATE_MS } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The sentence of the three work items of `THREE`, where the first conflicts with the second at `x.txt` and with the third at `y.txt`. */
const LISTED_THREE = "The order of merges into release/x that leaves the fewest merges of the base git cannot make alone is Second work, Third work, First work, which leaves 1 merge git cannot make alone: First work at `x.txt`, `y.txt`. Merged in the order they were made, they would leave 2 merges git cannot make alone.";

describe("the order of the merges into a base, under the pull requests held on its tip", () => {
  const THREE = ["First work", "Second work", "Third work"];
  // The world's build starts a daemon and waits for its ready message, and for each work item for its chain's start and its stop, each wait under the bound for a state, so its hook's limit stands past the sum of those bounds. On the owner's Mac on 2026-12-21 the build took 4.8 s, and 10.5 s slowed with `OWLERY_TEST_SLOW=1`, past Vitest's own limit of 10 s a hook.
  const threeWork = world(() => broughtCleared(THREE, [{ "x.txt": "first\n", "y.txt": "first\n" }, { "x.txt": "second\n" }, { "y.txt": "third\n" }]), (1 + 2 * THREE.length) * STATE_MS);

  it("ends the hold of each pull request that waits behind the first with the order that leaves the fewest merges git cannot make alone, which a daemon started again lists again, asking git anew (A1, A13)", async () => {
    const stood = await standing(cleanups, THREE, { world: threeWork, gateCommand: "false" });
    await stood.d.close();
    const [first, second, third] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number], (typeof stood.workItems)[number]];
    const gh = turnGh(cleanups, stood.made.base);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string; pullRequest: PullRequest | null }[] }[] };
    for (const item of store.repositories[0]!.workItems) {
      const at = head(item.worktree);
      git(item.worktree, "push", "--quiet", "origin", "HEAD");
      writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(item.worktree)}`), String(item.id));
      item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
    }
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const at = { second: head(second.worktree), third: head(third.worktree) };
    baseMoved(stood.made, stood.remote, { "other.txt": "Other work\n" });
    const started = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
    const c = await client(started, cleanups);
    await c.message("ready");
    const behindFirst = `${TIP} ${behindSays(BASE, "First work")} ${LISTED_THREE}`;
    await c.until(() => (c.workItem(second.id)?.pullRequest?.held === behindFirst && c.workItem(third.id)?.pullRequest?.held === behindFirst ? true : undefined));
    // The first's check fails from here, so the next daemon merges no pull request and gives the base's turn to the second.
    await c.chain(first.id, "rested");
    gh.set("failing-1");
    await started.d.close();
    const behindSecond = `${TIP} ${behindSays(BASE, "Second work")} ${LISTED_THREE}`;
    const runs = await traced(async () => {
      const again = await stood.start({ gh: gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 });
      const d = await client(again, cleanups);
      await d.message("ready");
      await d.until(() => (d.workItem(third.id)?.pullRequest?.held === behindSecond ? true : undefined));
      await again.d.close();
    });
    expect(runs).toContainEqual(["merge-tree", "--write-tree", "--name-only", "-z", "--no-messages", at.second, at.third]);
  });
});

/** A branch named `branch` cut from `from` in the repository, with a commit that writes the files given, each with its text; gives the commit. */
function branchWith(repo: string, branch: string, from: string, files: Record<string, string>): string {
  git(repo, "checkout", "--quiet", "-B", branch, from);
  for (const [path, text] of Object.entries(files)) writeFileSync(join(repo, path), text);
  git(repo, "add", "--", ...Object.keys(files));
  git(repo, "commit", "--quiet", "-m", branch);
  return git(repo, "rev-parse", "HEAD").trim();
}

/**
 * A repository whose `start` holds `x.txt`, `y.txt` and `z.txt`, with three
 * branches cut from it: `a` changes `x.txt` and `y.txt`, `b` changes `x.txt`
 * and `c` changes `y.txt`; and `tip`, the base's commit, which adds a file of
 * its own, so git can merge it into each.
 */
function leavesWorld() {
  const made = temporaryRepository();
  const { repo } = made;
  const start = branchWith(repo, "start", "main", { "x.txt": "x\n", "y.txt": "y\n", "z.txt": "z\n" });
  const a = branchWith(repo, "a", start, { "x.txt": "a\n", "y.txt": "a\n" });
  const b = branchWith(repo, "b", start, { "x.txt": "b\n" });
  const c = branchWith(repo, "c", start, { "y.txt": "c\n" });
  const tip = branchWith(repo, "tip", start, { "tip.txt": "tip\n" });
  return { base: made.base, repo, start, a, b, c, tip };
}

const leaving = world(leavesWorld);

/** A cleared inspection at the head given. */
const cleared = (at: string): Inspection => ({ state: "cleared", commit: at, why: null });

/** A work item of the base `release/x` on the branch given: its pull request open into that base, the merge chosen, not archived; `fields` change it. */
const candidateItem = (id: number, branch: string | null, fields: Partial<LeavesItem> = {}): LeavesItem => ({
  id,
  title: `Work ${String(id)}`,
  archivedAt: null,
  branch,
  pullRequest: { state: "open", base: BASE } as PullRequest,
  route: { route: "inspection", destination: "merge", answeredAt: 1 },
  ...fields,
});

/**
 * A `git` of the case's own first on PATH, in the case's copy, which notes
 * each test of the listing it is given, `merge-base --is-ancestor` and
 * `merge-tree`, by the commits it names, and runs the suite's git, except
 * that the test of a merge of the two commits `fails` names, in that order,
 * prints `fatal: the stand-in gives no answer` and exits 128. `tests` gives
 * the notes taken since its last call.
 */
function notingGit(base: string, fails: [string, string] | null = null): { tests: () => string[] } {
  const folder = join(base, "noting-git");
  mkdirSync(folder);
  const log = join(folder, "tests");
  const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  const failing = fails === null ? "" : `  "merge-tree --write-tree --name-only -z --no-messages ${fails[0]} ${fails[1]}") echo 'fatal: the stand-in gives no answer' >&2; exit 128 ;;\n`;
  standIn(
    join(folder, "git"),
    [
      'case "$1 $2" in',
      `  "merge-base --is-ancestor") printf 'holds %s %s\\n' "$4" "$3" >> '${log}' ;;`,
      `  "merge-tree --write-tree") printf 'merges %s %s\\n' "$6" "$7" >> '${log}' ;;`,
      "esac",
      'case "$*" in',
      `${failing}esac`,
      `exec '${real}' "$@"`,
    ].join("\n"),
  );
  const path = process.env.PATH;
  process.env.PATH = `${folder}:${path ?? ""}`;
  cleanups.push(() => {
    process.env.PATH = path;
  });
  let read = 0;
  return {
    tests: () => {
      let lines: string[] = [];
      try {
        lines = readFileSync(log, "utf8").split("\n").filter((line) => line !== "");
      } catch {
        // No test was noted yet.
      }
      const since = lines.slice(read);
      read = lines.length;
      return since;
    },
  };
}

/** The listing's subject over the items given, all of the repository whose folder is `folder` but where an item's `elsewhere` says otherwise, with the readings and inspections given by id, a cleared inspection at the head read where none is given. */
function leavesOf(folder: string, items: (LeavesItem & { elsewhere?: true })[], readings: Record<number, Pick<BranchReading, "head" | "inspection" | "route">> = {}, inspections: Record<number, Inspection | null> = {}) {
  return new MergeLeavesSubject<LeavesItem>({
    workItems: () => items.map((item) => ({ repository: { folder: item.elsewhere === true ? join(folder, "elsewhere") : folder }, item })),
    reading: (id) => readings[id],
    inspectionOf: (item, at) => Promise.resolve(item.id in inspections ? (inspections[item.id] ?? null) : cleared(at)),
  });
}

describe("the listing's subject on a repository of real git", () => {
  it("lists the work items of the base that are cleared at their branch's head and whose merge Owlery is given, and no other (A9, A3)", async () => {
    const w = await leaving.copy(cleanups);
    const lapsed: Inspection = { state: "lapsed", commit: w.start, why: "Lapsed." };
    // Each work item from the third on stands on the branch `c`, which conflicts with `a`, so it would be named where it were listed.
    const items = [
      candidateItem(1, "a"),
      candidateItem(2, "b", { route: null }),
      { ...candidateItem(3, "c"), elsewhere: true as const },
      candidateItem(4, "c", { archivedAt: 1 }),
      candidateItem(5, "c", { pullRequest: { state: "merged", base: BASE } as PullRequest }),
      candidateItem(6, "c", { pullRequest: null }),
      candidateItem(7, "c", { pullRequest: { state: "open", base: "main" } as PullRequest }),
      candidateItem(8, "c", { route: { route: "inspection", destination: "pull-request", answeredAt: 1 } }),
      candidateItem(9, null),
      candidateItem(10, "gone"),
      candidateItem(11, "c"),
      candidateItem(12, "c"),
      candidateItem(13, "c"),
    ];
    // The second owes Owlery its merge by the routing the daemon last read, and is cleared at its head only by that reading; the thirteenth's reading is cleared at another head.
    const readings: Record<number, Pick<BranchReading, "head" | "inspection" | "route">> = { 2: { head: w.b, inspection: cleared(w.b), route: { route: "inspection", destination: "merge" } }, 13: { head: w.start, inspection: cleared(w.start), route: null } };
    const subject = leavesOf(w.repo, items, readings, { 2: null, 11: lapsed, 12: null, 13: null });
    expect(await subject.says(w.repo, BASE, w.tip)).toBe("The order of merges into release/x that leaves the fewest merges of the base git cannot make alone is Work 1, Work 2, which leaves 1 merge git cannot make alone: Work 2 at `x.txt`.");
  });

  it("asks git each test of two commits once while both are heads or the base's commit of its newest listing, and asks again once a head moved (A8)", async () => {
    const w = await leaving.copy(cleanups);
    const noted = notingGit(w.base);
    const subject = leavesOf(w.repo, [candidateItem(1, "a"), candidateItem(2, "b")]);
    const said = "The order of merges into release/x that leaves the fewest merges of the base git cannot make alone is Work 1, Work 2, which leaves 1 merge git cannot make alone: Work 2 at `x.txt`.";
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests()).toEqual([`holds ${w.a} ${w.tip}`, `merges ${w.a} ${w.tip}`, `holds ${w.b} ${w.tip}`, `merges ${w.b} ${w.tip}`, `merges ${w.a} ${w.b}`]);
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests()).toEqual([]);
    const moved = branchWith(w.repo, "b", w.b, { "z.txt": "b\n" });
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests()).toEqual([`holds ${moved} ${w.tip}`, `merges ${moved} ${w.tip}`, `merges ${w.a} ${moved}`]);
    // The answers of the head it left were let go at the listing that read the move.
    git(w.repo, "checkout", "--quiet", "-B", "b", w.b);
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests()).toEqual([`holds ${w.b} ${w.tip}`, `merges ${w.b} ${w.tip}`, `merges ${w.a} ${w.b}`]);
  });

  it("says nothing and asks git no test for one candidate (A7), and says nothing for candidates of which no two conflict (A2)", async () => {
    const w = await leaving.copy(cleanups);
    const noted = notingGit(w.base);
    expect(await leavesOf(w.repo, [candidateItem(1, "a")]).says(w.repo, BASE, w.tip)).toBeNull();
    expect(noted.tests()).toEqual([]);
    expect(await leavesOf(w.repo, [candidateItem(1, "b"), candidateItem(2, "c")]).says(w.repo, BASE, w.tip)).toBeNull();
    expect(noted.tests()).toContainEqual(`merges ${w.b} ${w.c}`);
  });

  it("lists no order where git gives a test no answer, says so with git's line, asks no test after it, and asks it again at the next read, which keeps it from no answer (A6)", async () => {
    const w = await leaving.copy(cleanups);
    const noted = notingGit(w.base, [w.a, w.b]);
    const subject = leavesOf(w.repo, [candidateItem(1, "a"), candidateItem(2, "b"), candidateItem(3, "c")]);
    const said = "Owlery could not list the order of merges into release/x, as git gave a test no answer: fatal: the stand-in gives no answer.";
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests().slice(-1)).toEqual([`merges ${w.a} ${w.b}`]);
    expect(await subject.says(w.repo, BASE, w.tip)).toBe(said);
    expect(noted.tests()).toEqual([`merges ${w.a} ${w.b}`]);
  });
});

describe("the listing's sentence", () => {
  it("names a work item git named no path for by its title alone", () => {
    const one = { id: 1, title: "One", head: "1" };
    const other = { id: 2, title: "Other", head: "2" };
    expect(listingSays(BASE, { order: [one, other], leaves: 1, byHand: [{ candidate: other, paths: [] }], madeOrderLeaves: 1 })).toBe("The order of merges into release/x that leaves the fewest merges of the base git cannot make alone is One, Other, which leaves 1 merge git cannot make alone: Other.");
  });
});

describe("where the bring-up adds the listing's sentence", () => {
  /**
   * A clone whose remote `origin` holds `release/x`, and in the clone the
   * branch `work`, which adds `work.txt`, and `clash`, which adds `other.txt`;
   * the remote's `release/x` then moved by a commit that adds `other.txt` of
   * its own, which the clone has not fetched.
   */
  const cloned = world(() => {
    const made = temporaryClone(BASE);
    const work = branchWith(made.repo, "work", BASE, { "work.txt": "work\n" });
    const clash = branchWith(made.repo, "clash", BASE, { "other.txt": "clash\n" });
    writeFileSync(join(made.origin, "other.txt"), "other\n");
    git(made.origin, "add", "other.txt");
    git(made.origin, "commit", "--quiet", "-m", "other");
    const moved = git(made.origin, "rev-parse", "HEAD").trim();
    return { base: made.base, origin: made.origin, repo: made.repo, work, clash, moved };
  });

  it("adds it after the sentence the bring-up gives in each case that read the base's commit, a conflict whose merge the chain hands to the crafter among them (#920), and in none where the base is the clone's or its fetch failed (A10)", async () => {
    const w = await cloned.copy(cleanups);
    const LISTED = "The order is listed.";
    const listed: [string, string, string][] = [];
    const started: [number, TakenBase][] = [];
    const refused = new Set([3]);
    const handing = new Set([8]);
    const titles = new Map<number, string>();
    const bringUp = new BringUpSubject({
      storeHeld: () => undefined,
      fetches: new BaseFetches(),
      hands: (workItemId) => Promise.resolve(handing.has(workItemId)),
      start: (workItemId, base) => {
        if (refused.has(workItemId)) return Promise.reject(new StartRefused({ says: "The start is refused.", ends: "person" }));
        started.push([workItemId, base]);
        titles.set(workItemId, `Work ${String(workItemId)}`);
        return Promise.resolve();
      },
      refused: () => Promise.resolve(null),
      workItem: (workItemId) => (titles.has(workItemId) ? { title: titles.get(workItemId)!, archivedAt: null, chain: { state: "running", says: "", stages: [], since: 1 }, pullRequest: { state: "open" } as PullRequest, route: { route: "inspection", destination: "merge", answeredAt: 1 } } : undefined),
      listing: (folder, base, commit) => {
        listed.push([folder, base, commit]);
        return Promise.resolve(LISTED);
      },
    });
    const onTip = (id: number, at: string, baseBranch = `origin/${BASE}`) => bringUp.onTip({ repository: { folder: w.repo }, item: { id, baseBranch, worktree: w.repo } }, at, BASE, TIP);
    expect(await onTip(3, w.work)).toEqual({ merges: false, held: `${TIP} The start is refused. ${LISTED}`, heldForPerson: true });
    expect(await onTip(4, w.clash)).toEqual({ merges: false, held: `${conflictSays(BASE, ["other.txt"])} ${LISTED}`, personHold: "base" });
    expect(await onTip(5, w.moved)).toEqual({ merges: false, held: `${TIP} ${LISTED}` });
    expect(await onTip(1, w.work)).toEqual({ merges: true, held: `${TIP} ${LISTED}` });
    expect(await onTip(2, w.work)).toEqual({ merges: false, held: `${TIP} ${behindSays(BASE, "Work 1")} ${LISTED}` });
    expect(await onTip(1, w.work)).toEqual({ merges: false, held: `${TIP} ${LISTED}`, heldForPerson: true });
    // A conflict whose merge the chain hands to the crafter starts the chain, and once that start made no merge, carries the conflict's sentence.
    expect(await onTip(8, w.clash)).toEqual({ merges: true, held: `${TIP} ${LISTED}` });
    expect(await onTip(8, w.clash)).toEqual({ merges: false, held: `${conflictSays(BASE, ["other.txt"])} ${LISTED}`, personHold: "base" });
    expect(listed).toEqual(Array.from({ length: 8 }, () => [w.repo, BASE, w.moved]));
    expect(await onTip(6, w.work, BASE)).toEqual({ merges: false, held: `${TIP} ${localBaseSays(BASE)}`, personHold: "local", heldForPerson: true });
    git(w.repo, "remote", "set-url", "origin", join(w.base, "gone"));
    const failed = await onTip(7, w.work);
    expect([failed.merges, failed.held.startsWith(`${TIP} Owlery merges nothing into the branch, since its fetch of ${BASE} failed: `), failed.held.endsWith(LISTED)]).toEqual([false, true, false]);
    expect([listed.length, started]).toEqual([8, [[1, { name: `origin/${BASE}`, commit: w.moved }], [8, { name: `origin/${BASE}`, commit: w.moved }]]]);
  });
});
