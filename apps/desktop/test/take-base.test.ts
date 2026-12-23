// layer: process
// The base a work item's branch takes once the work it is built after has
// merged (`src/daemon/take-base.ts`, #917 Scope item 7): the fetch that brings
// a remote's base up before the hold reads it, and the merge of the base into
// the branch in one commit of its own, which a conflict takes back (scenarios
// P4, P14, P15 and P16), as does a hook that refuses it, with a copy of what
// was written in it named (#1875's A9), or leaves under way for the crafter's pass on it,
// which a later start reads as Owlery's and takes back (#920's A1, A8). Each case runs git in a temporary clone whose remote
// is a folder of the machine, with the clone's own folder on a branch of the
// work in place of a work item's worktree.
import { existsSync, readFileSync, renameSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { baseHoldsRead, fetchForHold, handedBackSays, handedUnderWay, mergeBase, takeBackHanded } from "../src/daemon/take-base";
import { BaseFetches } from "../src/daemon/worktree-bases";
import { commitFile, git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, clone, commitOf } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const TRAILER = "IADD-Routing: 1795388700-second-work";

/** A clone on the branch `feat/second`, cut from `origin/main` with one commit of its own, and the commit it was cut from. */
function working(): ReturnType<typeof clone> & { cut: string } {
  const made = clone();
  const cut = commitOf(made.repo, "refs/remotes/origin/main");
  git(made.repo, "checkout", "--quiet", "-b", "feat/second", "origin/main");
  commitFile(made.repo, "second.txt");
  return { ...made, cut };
}

/** Moves the remote's `main` by a commit that adds the file given, fetches it into the clone, and gives the commit. */
function landed(made: { origin: string; repo: string }, file: string, text = `${file}\n`): string {
  writeFileSync(join(made.origin, file), text);
  git(made.origin, "add", file);
  git(made.origin, "commit", "--quiet", "-m", `feat: add ${file} (#1)`);
  git(made.repo, "fetch", "--quiet", "origin");
  return commitOf(made.repo, "refs/remotes/origin/main");
}

describe("the fetch of the base before the hold reads it", () => {
  it("asks the remote for a remote's base whatever an earlier fetch gave, and gives null once the clone's ref holds what the remote holds", async () => {
    const { origin, repo } = working();
    const fetches = new BaseFetches();
    cleanups.push(() => void fetches.close());
    await fetches.fetch(repo, "origin/main", { reuse: true });
    const moved = commitFile(origin, "first.txt");
    expect(await fetchForHold(fetches, repo, "origin/main", "refs/remotes/origin/main")).toBeNull();
    expect(commitOf(repo, "refs/remotes/origin/main")).toBe(moved);
  });

  it("gives git's reason where the fetch fails, with the clone's ref as it was, and the keeper's refusal where it fetches no more (P14)", async () => {
    const { origin, repo, cut } = working();
    commitFile(origin, "first.txt");
    renameSync(origin, `${origin}-gone`);
    const fetches = new BaseFetches();
    const failed = await fetchForHold(fetches, repo, "origin/main", "refs/remotes/origin/main");
    expect([failed?.includes("does not appear to be a git repository"), commitOf(repo, "refs/remotes/origin/main")]).toEqual([true, cut]);
    await fetches.close();
    expect(await fetchForHold(fetches, repo, "origin/main", "refs/remotes/origin/main")).toBe("the daemon closed, so origin/main is not fetched");
  });

  it("asks nothing for a local base, which Owlery does not move (P16)", async () => {
    const { repo } = working();
    expect(await fetchForHold({ fetch: () => Promise.reject(new Error("a local base was fetched")) }, repo, "main", "refs/heads/main")).toBeNull();
  });

  it("answers a commit the base holds with no fetch, fetches once in a read for every commit it does not hold, asks each again after that fetch, and gives the fetch's failure", async () => {
    const { origin, repo, cut } = working();
    const asked: string[] = [];
    const fetches = new BaseFetches();
    cleanups.push(() => void fetches.close());
    const counted = { fetch: (...args: Parameters<BaseFetches["fetch"]>) => (asked.push(args[1]), fetches.fetch(...args)) };
    const read = baseHoldsRead(counted, repo, "origin/main", "refs/remotes/origin/main");
    expect([await read.holds(cut), asked, await read.fetchFailed()]).toEqual([true, [], null]);
    const one = commitFile(origin, "first.txt");
    const other = commitFile(origin, "other.txt");
    expect([await Promise.all([read.holds(one), read.holds(other)]), asked]).toEqual([[true, true], ["origin/main"]]);
    renameSync(origin, `${origin}-gone`);
    const failing = baseHoldsRead(counted, repo, "origin/main", "refs/remotes/origin/main");
    expect([await failing.holds("0".repeat(40)), (await failing.fetchFailed())?.includes("does not appear to be a git repository")]).toEqual([false, true]);
  });
});

describe("the merge of the base into the work item's branch", () => {
  it("merges the base at the commit the hold read into the branch in one commit of its own, with its subject and trailers, and pushes nothing (P4)", async () => {
    const made = working();
    const before = commitOf(made.repo, "HEAD");
    const read = landed(made, "first.txt");
    // The base moves on after the hold read it, and the merge takes the commit the hold read.
    landed(made, "later.txt");
    await mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER]);
    expect(git(made.repo, "log", "-1", "--format=%P%n%s%n%b").trim().split("\n")).toEqual([`${before} ${read}`, "Merge branch 'origin/main' into feat/second", TRAILER]);
    expect([existsSync(join(made.repo, "first.txt")), existsSync(join(made.repo, "later.txt")), git(made.repo, "status", "--porcelain")]).toEqual([true, false, ""]);
    expect(git(made.origin, "branch", "--list", "feat/second")).toBe("");
  });

  it("takes back a merge that stops in conflict, leaving the branch, the index and the files as they stood, and stops the chain with the base and the paths in conflict (P15)", async () => {
    const made = working();
    writeFileSync(join(made.repo, "README.md"), "the branch's own\n");
    git(made.repo, "commit", "--quiet", "-am", "feat: change the readme");
    const before = commitOf(made.repo, "HEAD");
    const read = landed(made, "README.md", "the base's own\n");
    const merging = mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER]);
    await expect(merging).rejects.toThrow(ChainStop);
    await expect(merging).rejects.toThrow("Owlery took back its merge of `origin/main` into the branch, which stopped in conflict at `README.md`, so the branch stands as it did before; a start of the chain tries the merge again");
    expect([commitOf(made.repo, "HEAD"), git(made.repo, "status", "--porcelain"), existsSync(join(made.repo, ".git", "MERGE_HEAD"))]).toEqual([before, "", false]);
  });

  it("leaves a merge that stops in conflict under way where it is asked to, with each path as git marked it, gives the head before it, and a later read knows that merge as its own by its message, and takes it back (#920's A1, A8)", async () => {
    const made = working();
    writeFileSync(join(made.repo, "README.md"), "the branch's own\n");
    git(made.repo, "commit", "--quiet", "-am", "feat: change the readme");
    const before = commitOf(made.repo, "HEAD");
    landed(made, "first.txt");
    const read = landed(made, "README.md", "the base's own\n");
    expect(await takeBackHanded(made.repo, "feat/second", "origin/main", [TRAILER], null)).toBeNull();
    expect(await mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER], {}, "leaves")).toBe(before);
    expect([commitOf(made.repo, "HEAD"), git(made.repo, "diff", "--name-only", "--diff-filter=U").trim(), commitOf(made.repo, "MERGE_HEAD")]).toEqual([before, "README.md", read]);
    // A merge of another base, or with other trailers, is no merge Owlery left.
    expect([await handedUnderWay(made.repo, "feat/second", "origin/main", [TRAILER]), await handedUnderWay(made.repo, "feat/second", "origin/other", [TRAILER]), await handedUnderWay(made.repo, "feat/second", "origin/main", ["IADD-Routing: 1795388700-other-work"])]).toEqual([true, false, false]);
    const message = readFileSync(join(made.repo, ".git", "MERGE_MSG"), "utf8");
    // A file git merged by itself, written again with its own content, holds no edit that keeps git from taking the merge back.
    utimesSync(join(made.repo, "first.txt"), new Date(0), new Date(0));
    expect(await takeBackHanded(made.repo, "feat/second", "origin/main", [TRAILER], null)).toEqual({ failed: null, copies: [] });
    expect([commitOf(made.repo, "HEAD"), git(made.repo, "status", "--porcelain"), existsSync(join(made.repo, ".git", "MERGE_HEAD")), await handedUnderWay(made.repo, "feat/second", "origin/main", [TRAILER])]).toEqual([before, "", false, false]);
    // A message left with no merge under way is no merge to take back.
    writeFileSync(join(made.repo, ".git", "MERGE_MSG"), message);
    expect([await handedUnderWay(made.repo, "feat/second", "origin/main", [TRAILER]), await takeBackHanded(made.repo, "feat/second", "origin/main", [TRAILER], null)]).toEqual([false, null]);
  });

  it("gives a merge as made where its commit stands once the bounds ended git, as in a hook that runs after the merge, and leaves no merge noted as under way beside it", async () => {
    const made = working();
    const read = landed(made, "first.txt");
    const hooked = join(made.base, "hooked");
    standIn(join(made.repo, ".git", "hooks", "post-merge"), `touch '${hooked}'; sleep 30`);
    await mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER], { limitMs: 2000 });
    expect(existsSync(hooked)).toBe(true);
    expect([git(made.repo, "log", "-1", "--format=%P").trim().split(" ")[1], existsSync(join(made.repo, ".git", "MERGE_HEAD")), git(made.repo, "status", "--porcelain")]).toEqual([read, false, ""]);
  });

  it("takes back a merge a hook refused, with a copy of what the hook wrote in it that the stop names after the hook's words, and says why where it cannot (#1875's A9)", async () => {
    const made = working();
    const before = commitOf(made.repo, "HEAD");
    const base = { name: "origin/main", commit: landed(made, "first.txt") };
    const kept = join(made.base, "taken-back");
    const hook = join(made.repo, ".git", "hooks", "pre-merge-commit");
    const merging = (folder: string | null) => mergeBase(made.repo, "feat/second", base, [TRAILER], {}, "takes back", folder).then(String, (error: unknown) => (error instanceof ChainStop ? error.message : String(error)));
    const state = () => [commitOf(made.repo, "HEAD"), git(made.repo, "status", "--porcelain"), existsSync(join(made.repo, ".git", "MERGE_HEAD"))];
    const failed = "Owlery's merge of `origin/main` into the branch failed: the hook refuses\nNot committing merge; use 'git commit' to complete the merge.";
    standIn(hook, "echo 'the hook refuses' >&2; exit 1");
    expect([await merging(kept), existsSync(kept), state()]).toEqual([failed, false, [before, "", false]]);
    rmSync(hook);
    standIn(hook, "echo 'the hook wrote' >> first.txt; echo 'the hook refuses' >&2; exit 1");
    expect([await merging(kept), state()]).toEqual([`${failed}; Owlery took it back and keeps for the person a copy of what was written in it, at \`first.txt\`, in \`${join(kept, "1")}\``, [before, "", false]]);
    expect(readFileSync(join(kept, "1", "files", "first.txt"), "utf8")).toBe("first.txt\nthe hook wrote\n");
    expect([await merging(null), existsSync(join(made.repo, ".git", "MERGE_HEAD"))]).toEqual([`${failed}; Owlery could not take it back: no copy of what was written in it could be kept, so nothing was changed: the daemon keeps no run folder`, true]);
    const back = await takeBackHanded(made.repo, "feat/second", "origin/main", [TRAILER], null);
    expect(back === null ? null : handedBackSays("origin/main", back)).toBe("Owlery could not take back its merge of `origin/main` left under way in the worktree: no copy of what was written in it could be kept, so nothing was changed: the daemon keeps no run folder");
  });

  it("names the copy where something was written in a merge in conflict, and never says that the merge was taken back where it was not (#1875's A9)", async () => {
    const made = working();
    writeFileSync(join(made.repo, "README.md"), "the branch's own\n");
    git(made.repo, "commit", "--quiet", "-am", "feat: change the readme");
    landed(made, "first.txt");
    const read = landed(made, "README.md", "the base's own\n");
    // A filter that runs as git writes first.txt, after the path in conflict, and writes in that one, as a tool of the repository can.
    git(made.repo, "config", "filter.writes.smudge", "echo written >> README.md; cat");
    writeFileSync(join(made.repo, ".git", "info", "attributes"), "first.txt filter=writes\n");
    const kept = join(made.base, "taken-back");
    const merging = (folder: string | null) => mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER], {}, "takes back", folder).then(String, (error: unknown) => (error instanceof ChainStop ? error.message : String(error)));
    const stopped = "Owlery's merge of `origin/main` into the branch stopped in conflict at `README.md`, and Owlery ";
    expect([await merging(kept), git(made.repo, "status", "--porcelain")]).toEqual([`${stopped}took it back and keeps for the person a copy of what was written in it, at \`README.md\`, in \`${join(kept, "1")}\`; a start of the chain tries the merge again`, ""]);
    expect([await merging(null), existsSync(join(made.repo, ".git", "MERGE_HEAD"))]).toEqual([`${stopped}could not take it back: no copy of what was written in it could be kept, so nothing was changed: the daemon keeps no run folder`, true]);
  });

  it("merges nothing where the worktree is not on the work item's branch, and says why", async () => {
    const made = working();
    const read = landed(made, "first.txt");
    git(made.repo, "checkout", "--quiet", "--detach");
    const before = commitOf(made.repo, "HEAD");
    await expect(mergeBase(made.repo, "feat/second", { name: "origin/main", commit: read }, [TRAILER])).rejects.toThrow("the worktree is not on the branch feat/second");
    expect(commitOf(made.repo, "HEAD")).toBe(before);
  });
});
