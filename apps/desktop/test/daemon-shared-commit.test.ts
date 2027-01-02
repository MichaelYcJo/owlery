// layer: daemon
// Two delegated work items of one base whose branches hold one commit
// (#1907): the daemon merges the first, whose branch brings the common commit
// into the base, and then the second, which had taken the base before that, so
// it shares two commits with the base and neither holds the other. The
// second's inspection stays cleared, and the order owes it no review round,
// whichever of the two is the newer. A work item whose inspected branch had
// taken back another's work is read as lapsed once its base gains that work,
// though its branch did not move (#1948). The daemon runs on the fake adapter and
// real repositories, with the stand-in `turnGh` for the person's `gh`, so no
// case reaches GitHub and none starts an agent. What the pull request check
// and the daemon's reading say of such a history stands in
// `pr-check-shared-commits.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PullRequest } from "../src/shared/protocol-github";
import { BASE, STORED_BASE, baseMoved, broughtCleared, routingOf, turnGh, urlOf } from "./bring-up-world";
import { client, standing } from "./chain-run";
import { type Cleanups, NOW, head } from "./chain-work-item";
import { dated } from "./dated-commits";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TWO = ["First work", "Second work"];

/** Commits in the worktree a file of the name and the text given. */
function commitFile(worktree: string, name: string, text: string): void {
  writeFileSync(join(worktree, name), text);
  git(worktree, "add", "--", name);
  git(worktree, "commit", "--quiet", "-m", `feat: write ${name}`);
}

/** The two work items, each cleared on the whole Owl Chain. The second's branch holds a commit of its own, dated the 3rd of January, on which the first's branch stands, and every other commit is dated the 1st before it and the 5th after it. */
const sharing = world(() =>
  dated("2026-01-01T00:00:00Z", () =>
    broughtCleared(TWO, [], [], (worktrees) => {
      const [first, second] = worktrees as [string, string];
      dated("2026-01-03T00:00:00Z", () => commitFile(second, "common.txt", "The common commit\n"));
      git(first, "reset", "--quiet", "--hard", head(second));
      process.env.GIT_AUTHOR_DATE = process.env.GIT_COMMITTER_DATE = "2026-01-05T00:00:00Z";
      commitFile(first, "first.txt", "The first work\n");
      commitFile(second, "second.txt", "The second work\n");
    }),
  ),
);

/** The commits the branch of the worktree shares with the base as the clone last fetched it, neither of which holds the other. */
const sharedWithBase = (worktree: string): string[] => git(worktree, "merge-base", "--all", "HEAD", STORED_BASE).trim().split("\n");

describe("two delegated work items whose branches hold one commit", () => {
  it.each([
    ["older", "2026-01-02T00:00:00Z"],
    ["newer", "2026-01-04T00:00:00Z"],
  ])("merges the second after the first, on a base that moved again, with its inspection still cleared and no review round, where the base's own commit is %s than the common one (S3, S4)", async (_, date) => {
    const stood = await standing(cleanups, TWO, { world: sharing, gateCommand: "true" });
    await stood.d.close();
    type Made = (typeof stood.workItems)[number] & { branch: string };
    const [first, second] = stood.workItems as [Made, Made];
    const gh = turnGh(cleanups, stood.made.base);
    // The base gains a merge of its own whose resolution a party wrote, which owes a review round where it reads as the branch's, and the second work item takes it after its inspection.
    const own = dated(date, () => {
      baseMoved(stood.made, stood.remote, { "base.txt": "The base's own commit\n" });
      const mover = join(stood.made.base, "mover-1");
      git(mover, "checkout", "--quiet", "-b", "side", "HEAD~1");
      commitFile(mover, "side.txt", "A side\n");
      git(mover, "checkout", "--quiet", BASE);
      git(mover, "merge", "--quiet", "--no-ff", "--no-commit", "side");
      commitFile(mover, "side.txt", "A side, edited in the merge\n");
      git(mover, "push", "--quiet", "origin", BASE);
      return head(mover);
    });
    git(second.worktree, "fetch", "--quiet", "origin");
    git(second.worktree, "merge", "--quiet", "--no-edit", STORED_BASE);
    const at = head(second.worktree);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: ({ id: number; worktree: string; pullRequest: PullRequest | null } & Record<string, unknown>)[] }[] };
    for (const item of store.repositories[0]!.workItems) {
      const stands = head(item.worktree);
      git(item.worktree, "push", "--quiet", "origin", "HEAD");
      writeFileSync(join(stood.made.base, "turn-gh", `pr-${basename(item.worktree)}`), String(item.id));
      item.pullRequest = { number: item.id, url: urlOf(item.id), state: "open", head: stands, pushed: stands, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
      expect(item.route).toEqual({ route: "whole", destination: "merge", answeredAt: NOW });
    }
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    // The second's checks run until the first has merged and the base has moved again.
    gh.set(`pending-${String(second.id)}`);
    const c = await client(await stood.start({ gh: gh.gh, prPollMs: 200, prRestPollMs: 200 }), cleanups);
    await c.message("ready");
    const state = (item: Made) => c.workItem(item.id)?.pullRequest?.state;
    await c.until(() => (state(first) === "merged" ? true : undefined));
    git(second.worktree, "fetch", "--quiet", "origin");
    expect([sharedWithBase(second.worktree).length, sharedWithBase(second.worktree).includes(own), head(second.worktree)]).toEqual([2, true, at]);
    const moved = baseMoved(stood.made, stood.remote, { "later.txt": "The base moved again\n" });
    gh.unset(`pending-${String(second.id)}`);
    await c.until(() => (state(second) === "merged" ? true : undefined));

    const merged = head(second.worktree);
    expect(git(second.worktree, "log", "-1", "--format=%P").trim().split(" ")).toEqual([at, moved]);
    expect(git(stood.remote, "rev-parse", `refs/heads/${BASE}`).trim()).toBe(merged);
    expect(gh.calls().filter((call) => call.startsWith("merged "))).toEqual([`merged ${String(first.id)}`, `merged ${String(second.id)}`]);
    // The chain that merged the base ran the pull request stage alone, and the records hold the one round and the one verdict that cleared the work.
    expect(c.workItem(second.id)?.chain?.stages.map(({ kind }) => kind)).toEqual(["pull-request"]);
    expect(c.workItem(second.id)?.inspection?.state).toBe("cleared");
    const records = dirname(routingOf(second.worktree));
    expect(git(second.worktree, "ls-tree", "--name-only", `HEAD:${records}/trail/rounds`).trim()).toBe("round-1.md");
    expect(git(second.worktree, "show", `HEAD:${records}/inspection.md`).match(/^Verdict: .*$/gmu)).toEqual(["Verdict: cleared"]);
  }, 60_000);
});

describe("a delegated work item whose inspected branch had taken back another's work", () => {
  /** The work item, cleared on the whole Owl Chain. Its branch holds the commit of the remote's branch `other`, which adds `taken.txt`, and a commit that removes the file. */
  const takenBack = world(() =>
    broughtCleared(["First work"], [], [], ([worktree = ""]) => {
      commitFile(worktree, "taken.txt", "The other work\n");
      git(worktree, "push", "--quiet", "origin", "HEAD:refs/heads/other");
      git(worktree, "rm", "--quiet", "taken.txt");
      git(worktree, "commit", "--quiet", "-m", "feat: do without the other work");
    }),
  );

  it("reads its inspection as lapsed at that path once its base gains the work, though the branch did not move, and as standing at any other move of the base (S9)", async () => {
    const stood = await standing(cleanups, ["First work"], { world: takenBack });
    const [{ id, worktree } = { id: 0, worktree: "" }] = stood.workItems;
    const at = head(worktree);
    const inspection = () => stood.c.workItem(id)?.inspection;
    const cleared = await stood.c.until(() => (inspection()?.state === "cleared" ? inspection()?.commit : undefined));
    baseMoved(stood.made, stood.remote, { "later.txt": "The base moved\n" });
    git(worktree, "fetch", "--quiet", "origin");
    await stood.c.until(() => (stood.c.workItem(id)?.behindBase === 1 ? true : undefined));
    expect(inspection()?.state).toBe("cleared");

    const mover = join(stood.made.base, "mover-1");
    git(mover, "merge", "--quiet", "--no-edit", "origin/other");
    git(mover, "push", "--quiet", "origin", BASE);
    git(worktree, "fetch", "--quiet", "origin");
    await stood.c.until(() => (inspection()?.state === "lapsed" ? true : undefined));
    expect(inspection()).toMatchObject({ commit: cleared, why: expect.stringContaining("`taken.txt`") as string });
    expect(head(worktree)).toBe(at);
  }, 60_000);
});
