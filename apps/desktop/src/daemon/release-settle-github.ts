// The reach of a release's settle to git and to GitHub (issue #239,
// `frame/design.md` *Scope* items 5, 6 and 8, H2, H3 and H4), through the
// person's git and `gh` in the repository's folder: the settle's commit made
// from git's objects with an index of its own, its push to the release's
// remote as the settle's branch, never by force, a branch of that name taken
// where it already holds the settle, the settle's pull request found or
// opened, and whether that pull request's head is the settle's commit of the
// tip, which Owlery's merge of it reads (#1107's `frame/design.md` H2). It touches no checkout, no index of the repository's own and no
// local branch. Each call ends where the signal of the `gh` it is given fires,
// and each throws a sentence with the call's own words where it did not end
// well. Nothing here decides whether a settle is owed: the names and the
// words are `release-settle.ts`'s, and what the commit removes is
// `settle-removal.ts#readRemoval`'s.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type GitHubCli, ghCall, pushCommit } from "./github";
import { isRecord, json } from "./json-values";
import { type ReleaseGit, type ReleasePullRequest, fetchTip, openReleasePullRequest, releaseGit } from "./release-close-github";
import { SETTLE_SUBJECT, SETTLE_TRAILER } from "./settle-removal";

/** How many paths one `git update-index` is handed, so no call passes the system's bound on a command's arguments. */
const PATHS_A_CALL = 500;

/** Where the settle reaches git and `gh`: the repository's folder, and the person's `gh` with its environment and its bounds. */
export interface SettleReach {
  folder: string;
  cli: GitHubCli;
}

/**
 * The tree of the commit `tip` without the directories of `removes`, written
 * into the repository's objects and given by its id (H3). Git reads the tip's
 * tree into an index file of its own, in a folder of the system's temporary
 * folder that it removes, takes each file under those directories out of
 * that index, and writes the tree. The checkout's files, its own index, its
 * refs and its branch stay as they were, and no ref holds the tree.
 */
export async function settleTree({ folder, cli }: SettleReach, tip: string, removes: readonly string[]): Promise<string> {
  const made = mkdtempSync(join(tmpdir(), "owlery-release-settle-"));
  try {
    const git = releaseGit(folder, { ...cli, env: { ...cli.env, GIT_INDEX_FILE: join(made, "index") } });
    await git(["read-tree", tip]);
    // Each directory is handed to git as itself and no pattern, so a name that holds `*`, `?` or `[` takes no other directory with it.
    const paths = removes.length === 0 ? [] : (await git(["ls-files", "-z", "--", ...removes.map((directory) => `:(literal)${directory}`)])).split("\0").filter((path) => path !== "");
    for (let at = 0; at < paths.length; at += PATHS_A_CALL) await git(["update-index", "--force-remove", "--", ...paths.slice(at, at + PATHS_A_CALL)]);
    return (await git(["write-tree"])).trim();
  } finally {
    rmSync(made, { recursive: true, force: true });
  }
}

/** The settle's commit of `tree` (H3): its one parent `tip`, the subject `SETTLE_SUBJECT` and the one trailer `SETTLE_TRAILER`, with the person's git identity in the repository's folder and no hook. It writes no ref. */
export async function settleCommit({ folder, cli }: SettleReach, tip: string, tree: string): Promise<string> {
  return (await releaseGit(folder, cli)(["commit-tree", tree, "-p", tip, "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER])).trim();
}

/** Whether the commit `commit`, which the clone holds, is the settle of `tip` whose tree is `tree` (`settleTree`): its one parent is `tip` and its tree is `tree`. */
async function holdsSettle(git: ReleaseGit, commit: string, tip: string, tree: string): Promise<boolean> {
  const [, ...parents] = (await git(["rev-list", "--parents", "-n", "1", commit])).trim().split(" ");
  return parents.length === 1 && parents[0] === tip && (await git(["rev-parse", `${commit}^{tree}`])).trim() === tree;
}

/**
 * Whether `head`, the head GitHub names for the settle's pull request, is the
 * settle's commit of `tip` (#1107's `frame/design.md` H2), which Owlery's
 * merge of that pull request asks: after a fetch of the settle's branch
 * `branch` from `remote`, its one parent is `tip`, the release branch's tip
 * as the read's fetch gave it, and its tree is the tree of `tip` without the
 * directories of `removes`, the removal's at that tip (`settleTree`). A head
 * with another parent, more parents or another tree is not, and neither is
 * one that is no commit's full id or whose objects the clone does not hold
 * after the fetch. A fetch that fails throws its words.
 */
export async function readSettleHead(reach: SettleReach, given: { remote: string; branch: string; tip: string; removes: readonly string[]; head: string }): Promise<boolean> {
  const { remote, branch, tip, head } = given;
  const git = releaseGit(reach.folder, reach.cli);
  await fetchTip(git, remote, branch);
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/u.test(head)) return false;
  const held = await git(["cat-file", "-e", `${head}^{commit}`]).then(
    () => true,
    () => false,
  );
  return held && holdsSettle(git, head, tip, await settleTree(reach, tip, given.removes));
}

/** How the settle's branch stands on the remote after `pushSettle`:pushed at the settle's commit, taken as a branch that already holds the settle of the tip, or holding another commit, which nothing pushes over. `commit` is the commit the branch holds. */
export type SettleBranchEnd = { stands: "pushed" | "taken" | "other"; commit: string };

/**
 * The settle's branch `branch` on `remote` (H2, A4, A10, A15). Where the
 * remote holds a branch of that name, it is fetched into its remote-tracking
 * branch and taken where its commit's one parent is `tip` and its tree is the
 * tree of `tip` without the directories of `removes` (`settleTree`), and
 * otherwise read as another commit; nothing is pushed. Where the remote holds
 * none, the settle's commit is made (`settleCommit`) and pushed to the branch
 * by its id, never by force, writing no upstream and no local branch
 * (`github.ts#pushCommit`). Where that push fails and the remote then holds a
 * branch of the name, as where another daemon pushed it first, that branch is
 * read as above; otherwise it throws the push's words.
 */
export async function pushSettle(reach: SettleReach, given: { remote: string; branch: string; tip: string; removes: readonly string[] }): Promise<SettleBranchEnd> {
  const { remote, branch, tip } = given;
  const git = releaseGit(reach.folder, reach.cli);
  const tree = await settleTree(reach, tip, given.removes);
  const standing = async (): Promise<SettleBranchEnd | null> => {
    const ref = `refs/heads/${branch}`;
    const listed = (await git(["ls-remote", remote, ref])).split("\n").some((line) => line.split("\t")[1] === ref);
    if (!listed) return null;
    const commit = await fetchTip(git, remote, branch);
    return { stands: (await holdsSettle(git, commit, tip, tree)) ? "taken" : "other", commit };
  };
  const before = await standing();
  if (before !== null) return before;
  const commit = await settleCommit(reach, tip, tree);
  try {
    await pushCommit({ ...reach.cli, cwd: reach.folder }, remote, commit, branch);
  } catch (error) {
    const after = await standing();
    if (after !== null) return after;
    throw error;
  }
  return { stands: "pushed", commit };
}

/** The settle's pull request of a tip, with whether it is open, merged or closed without a merge. */
export interface SettlePullRequest extends ReleasePullRequest {
  state: "open" | "merged" | "closed";
}

/** The states `gh pr list` gives a pull request, as the settle names them. */
const STATES: Record<string, SettlePullRequest["state"]> = { OPEN: "open", MERGED: "merged", CLOSED: "closed" };

/**
 * The settle's pull request among those from the settle's branch into the
 * release's branch, as `gh pr list --json number,url,state,isCrossRepository`
 * printed them (H4): the open one, the lowest number first, else the one that
 * merged, the highest number first, else the one closed without a merge, the
 * highest number first, or null where none is listed. It leaves out each whose
 * branch stands in another repository's fork (`isCrossRepository`), as the
 * release's pull request does (`release-close-github.ts#releasePullRequestsOf`).
 * It throws a sentence where the text is no list of such.
 */
export function settlePullRequestOf(text: string): SettlePullRequest | null {
  const value = json(text);
  if (!Array.isArray(value) || !value.every((entry) => isRecord(entry) && Number.isSafeInteger(entry.number) && typeof entry.url === "string" && typeof entry.state === "string" && Object.hasOwn(STATES, entry.state))) throw new Error("gh pr list printed no list of pull requests Owlery reads");
  const listed = (value as { number: number; url: string; state: string; isCrossRepository?: unknown }[]).filter(({ isCrossRepository }) => isCrossRepository !== true).map(({ number, url, state }) => ({ number, url, state: STATES[state] as SettlePullRequest["state"] }));
  const first = (state: SettlePullRequest["state"], lowest: boolean): SettlePullRequest | undefined => listed.filter((each) => each.state === state).sort((a, b) => (lowest ? a.number - b.number : b.number - a.number))[0];
  return first("open", true) ?? first("merged", false) ?? first("closed", false) ?? null;
}

/** Finds the settle's pull request from this repository's `branch` into `base` through the person's `gh` (`settlePullRequestOf`). */
export async function findSettlePullRequest(cli: GitHubCli, branch: string, base: string): Promise<SettlePullRequest | null> {
  return settlePullRequestOf(await ghCall(cli, "pr", "list", ["--head", branch, "--base", base, "--state", "all", "--json", "number,url,state,isCrossRepository", "--limit", "100"]));
}

/**
 * Opens the settle's pull request from `branch` into `base`, ready and no
 * draft, with the title and the body given (H4,
 * `release-close-github.ts#openReleasePullRequest`). Where `gh pr create`
 * fails and a pull request of that head into that base then reads open, as
 * where another daemon opened it first (A15), that one is taken; otherwise,
 * a find that failed among them, it throws the opening's words.
 */
export async function openSettlePullRequest(cli: GitHubCli, given: { branch: string; base: string; title: string; body: string }): Promise<ReleasePullRequest> {
  try {
    return await openReleasePullRequest(cli, given);
  } catch (error) {
    // A find that fails too leaves the opening's own words as the sentence.
    const found = await findSettlePullRequest(cli, given.branch, given.base).catch(() => null);
    if (found?.state === "open") return { number: found.number, url: found.url };
    throw error;
  }
}
