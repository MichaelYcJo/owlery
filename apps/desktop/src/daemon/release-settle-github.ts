// The reach of a release's settle to git and to GitHub (issue #239,
// `frame/design.md` *Scope* items 5, 6 and 8, H2, H3 and H4), through the
// person's git and `gh` in the repository's folder: the settle's commit made
// from git's objects with an index of its own and signed where the person's
// git signs commits (`signed-tree-commit.ts`, #2065), its push to the release's
// remote as the settle's branch, never by force, on the tip or on the commit
// a settler's judgment made (#1633's `frame/design.md` H3), a branch of that
// name taken where it already holds a settle of the tip (#1633's H4), the
// settle's pull request found or
// opened, and whether that pull request's head is the settle's commit of the
// tip, which Owlery's merge of it reads (#1107's `frame/design.md` H2). The
// settle's tree also holds the text of each version file the settle moves
// (#1698's `frame/design.md` H4), so a head or a branch reads as the settle
// only where it holds that move too. It touches no checkout, no index of the repository's own and no
// local branch. Each call ends where the signal of the `gh` it is given fires,
// and each throws a sentence with the call's own words where it did not end
// well. Nothing here decides whether a settle is owed: the names and the
// words are `release-settle.ts`'s, what the commit removes is
// `settle-removal.ts#readRemoval`'s, and what it moves is
// `version-files.ts#versionOwed`'s.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type GitHubCli, ghCall, pushCommit } from "./github";
import { isRecord, json } from "./json-values";
import { type ReleaseGit, type ReleasePullRequest, fetchTip, openReleasePullRequest, releaseGit } from "./release-close-github";
import type { SigningStep } from "./release-signature-tries";
import { SETTLE_SUBJECT, SETTLE_TRAILER } from "./settle-removal";
import { signedAgain, treeCommit } from "./signed-tree-commit";
import type { VersionMove } from "./version-files";

/** How many paths one `git update-index` is handed, so no call passes the system's bound on a command's arguments. */
const PATHS_A_CALL = 500;

/** Where the settle reaches git and `gh`: the repository's folder, and the person's `gh` with its environment and its bounds. */
export interface SettleReach {
  folder: string;
  cli: GitHubCli;
  /** The same `gh` for what changes the remote or GitHub, the push of the settle's branch and the opening of its pull request, which asks before each whether it is still to start (`GitHubCli.starts`); `cli` where none is given. */
  writes?: GitHubCli;
}

/** What the settle's commit changes of the commit it stands on: the directories the removal takes out (`settle-removal.ts#readRemoval`), and each version file it writes the release's number into (`version-files.ts#VersionMove`, #1698's `frame/design.md` H4). */
export interface SettleChanges {
  removes: readonly string[];
  moves: readonly VersionMove[];
}

/**
 * The tree of the commit `tip` without the directories of `removes` and with
 * the text of each file of `moves` at its path and its mode, written into the
 * repository's objects and given by its id (H3, #1698's `frame/design.md`
 * H4). Git reads the tip's tree into an index file of its own, in a folder of
 * the system's temporary folder that it removes, takes each file under those
 * directories out of that index, writes each moved text as a blob with no
 * filter of the repository's attributes or of its line ends, as
 * `core.autocrlf` asks, so the blob is the text H2 gives, puts it into that
 * index at the path the tip holds, and writes
 * the tree. The checkout's files, its own index, its refs and its branch stay
 * as they were, and no ref holds the tree.
 */
export async function settleTree({ folder, cli }: SettleReach, tip: string, removes: readonly string[], moves: readonly VersionMove[] = []): Promise<string> {
  const made = mkdtempSync(join(tmpdir(), "owlery-release-settle-"));
  try {
    const git = releaseGit(folder, { ...cli, env: { ...cli.env, GIT_INDEX_FILE: join(made, "index") } });
    await git(["read-tree", tip]);
    // Each directory is handed to git as itself and no pattern, so a name that holds `*`, `?` or `[` takes no other directory with it.
    const paths = removes.length === 0 ? [] : (await git(["ls-files", "-z", "--", ...removes.map((directory) => `:(literal)${directory}`)])).split("\0").filter((path) => path !== "");
    for (let at = 0; at < paths.length; at += PATHS_A_CALL) await git(["update-index", "--force-remove", "--", ...paths.slice(at, at + PATHS_A_CALL)]);
    const blob = join(made, "blob");
    for (const { path, mode, text } of moves) {
      writeFileSync(blob, text);
      const hash = (await git(["hash-object", "-w", "--no-filters", blob])).trim();
      await git(["update-index", "--cacheinfo", mode, hash, path]);
    }
    return (await git(["write-tree"])).trim();
  } finally {
    rmSync(made, { recursive: true, force: true });
  }
}

/** The parents of the commit `commit`, which the clone holds, in their order. */
async function parentsOf(git: ReleaseGit, commit: string): Promise<string[]> {
  return (await git(["rev-list", "--parents", "-n", "1", commit])).trim().split(" ").slice(1);
}

/** Whether the commit `commit`, which the clone holds, is the settle of `tip` whose tree is `tree` (`settleTree`): its one parent is `tip` and its tree is `tree`. */
async function holdsSettle(git: ReleaseGit, commit: string, tip: string, tree: string): Promise<boolean> {
  const parents = await parentsOf(git, commit);
  return parents.length === 1 && parents[0] === tip && (await git(["rev-parse", `${commit}^{tree}`])).trim() === tree;
}

/**
 * What a settle's judgment makes of the tip that a reading of the settle's
 * branch reads (#1633's `frame/design.md` H3, H4): `takes`, whether each of
 * the paths a commit on the tip changed is one the judgment's commit takes
 * (`release-settle-judgment.ts#judgmentPaths`), and `changesAt`, what the
 * settle's commit changes at a commit, the tip and a judgment's commit on it
 * among them: the directories the removal removes there
 * (`settle-removal.ts#readRemoval`) and the version files it moves there, or
 * null where the version files do not read there or a file names a version
 * that is not older, so no settle's tree stands on that commit (#1698's
 * `frame/design.md` H4).
 */
export interface JudgmentShape {
  takes: (paths: readonly string[]) => boolean;
  changesAt: (commit: string) => Promise<SettleChanges | null>;
}

/** The tree of the settle on `commit` by `shape` (`settleTree` of what `JudgmentShape.changesAt` gives there), or null where no settle's tree stands on it. */
async function settleTreeAt(reach: SettleReach, commit: string, shape: JudgmentShape): Promise<string | null> {
  const changes = await shape.changesAt(commit);
  return changes === null ? null : settleTree(reach, commit, changes.removes, changes.moves);
}

/**
 * Whether `commit`, which the clone holds, reads as a settle of `tip` (#1633's
 * `frame/design.md` H4), and the judgment's commit it holds: the settle's
 * commit on the tip, whose one parent is the tip and whose tree is the tip's
 * without the directories the removal removes there and with each version
 * file moved there (`settleTree`, #1698's H4), holds none; a judgment's
 * commit on the tip, whose one parent is the tip and whose diff from it holds
 * at least one path and only paths the judgment's commit takes, holds itself;
 * and the settle's commit on such a commit, whose one parent is that commit
 * and whose tree is that commit's settled the same way, holds that one. Null
 * where it reads as none of them, a commit on which no settle's tree stands
 * among them. The diff is read with no detection of renames, so both sides of
 * a moved file are read.
 */
async function settleOf(reach: SettleReach, git: ReleaseGit, commit: string, tip: string, shape: JudgmentShape): Promise<{ judged: string | null } | null> {
  const judgment = async (candidate: string): Promise<boolean> => {
    const paths = (await git(["diff", "--name-only", "-z", tip, candidate])).split("\0").filter((path) => path !== "");
    return paths.length > 0 && shape.takes(paths);
  };
  const parents = await parentsOf(git, commit);
  if (parents.length !== 1) return null;
  const parent = parents[0] as string;
  const tree = (await git(["rev-parse", `${commit}^{tree}`])).trim();
  if (parent === tip) {
    if (tree === (await settleTreeAt(reach, tip, shape))) return { judged: null };
    return (await judgment(commit)) ? { judged: commit } : null;
  }
  const grand = await parentsOf(git, parent);
  if (grand.length !== 1 || grand[0] !== tip || !(await judgment(parent))) return null;
  return tree === (await settleTreeAt(reach, parent, shape)) ? { judged: parent } : null;
}

/**
 * Whether `head`, the head GitHub names for the settle's pull request, is the
 * settle's commit of `tip` (#1107's `frame/design.md` H2), which Owlery's
 * merge of that pull request asks: after a fetch of the settle's branch
 * `branch` from `remote`, its one parent is `tip`, the release branch's tip
 * as the read's fetch gave it, and its tree is the tree of `tip` without the
 * directories of `removes`, the removal's at that tip, and with each version
 * file of `moves` moved, those owed at that tip (`settleTree`, #1698's
 * `frame/design.md` H4), so a head that removes and does not move where a
 * move is owed is not. A head
 * with another parent, more parents or another tree is not, and neither is
 * one that is no commit's full id or whose objects the clone does not hold
 * after the fetch. A fetch that fails throws its words.
 */
export async function readSettleHead(reach: SettleReach, given: { remote: string; branch: string; tip: string; removes: readonly string[]; moves?: readonly VersionMove[]; head: string }): Promise<boolean> {
  const { remote, branch, tip, head } = given;
  const git = releaseGit(reach.folder, reach.cli);
  await fetchTip(git, remote, branch);
  if (!/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/u.test(head)) return false;
  const held = await git(["cat-file", "-e", `${head}^{commit}`]).then(
    () => true,
    () => false,
  );
  return held && holdsSettle(git, head, tip, await settleTree(reach, tip, given.removes, given.moves ?? []));
}

/** How the settle's branch stands on the remote after `pushSettle`:pushed at the settle's commit, taken as a branch that already holds the settle of the tip, or holding another commit, which nothing pushes over. `commit` is the commit the branch holds, and `judged` the judgment's commit the branch holds where it is pushed or taken, or null where it holds none and where it holds another commit. */
export type SettleBranchEnd = { stands: "pushed" | "taken" | "other"; commit: string; judged: string | null };

/**
 * The settle's branch `branch` on `remote` as it stands, or null where the
 * remote holds no branch of that name: where it holds one, it is fetched into
 * its remote-tracking branch and taken where its commit reads as a settle of
 * `tip` by `shape` (`settleOf`, #1633's `frame/design.md` H4), and otherwise
 * read as another commit. It pushes nothing.
 */
export async function readSettleBranch(reach: SettleReach, given: { remote: string; branch: string; tip: string; shape: JudgmentShape }): Promise<SettleBranchEnd | null> {
  const { remote, branch } = given;
  const git = releaseGit(reach.folder, reach.cli);
  const ref = `refs/heads/${branch}`;
  const listed = (await git(["ls-remote", remote, ref])).split("\n").some((line) => line.split("\t")[1] === ref);
  if (!listed) return null;
  const commit = await fetchTip(git, remote, branch);
  const settle = await settleOf(reach, git, commit, given.tip, given.shape);
  return settle === null ? { stands: "other", commit, judged: null } : { stands: "taken", commit, judged: settle.judged };
}

/**
 * The settle's branch `branch` on `remote` (H2, A4, A10, A15), where the
 * removal removes the directories of `removes` and the version files of
 * `moves` move (#1698's `frame/design.md` H4) at `judged`, the judgment's
 * commit on `tip` (#1633's `frame/design.md` H3), or at `tip` where `judged`
 * is absent. Where the remote holds a branch of that name, it is read as
 * `readSettleBranch` reads it by `judgment`, and nothing is pushed; without
 * `judgment`, only the settle's commit on the tip of those changes reads as
 * the settle. Where the remote holds none, the settle's commit is made
 * (`signed-tree-commit.ts#treeCommit`) on `judged`, or on `tip`, with
 * `subject`, `SETTLE_SUBJECT` where none is given, and the one trailer
 * `SETTLE_TRAILER`, and pushed to the branch by its id, never by force, writing no upstream and no local
 * branch (`github.ts#pushCommit`); where it neither removes nor moves
 * anything at `judged`, the branch is pushed at `judged` itself (#1633's H4).
 * What is made and pushed runs as the step `signing`
 * (`release-signature-tries.ts#SignatureTries.step`, #2065), which throws
 * where the person's git is to sign and could not or its next try is not due
 * yet: where it signs, `judged` is made again with a signature first
 * (`signedAgain`), `onSigned` is told that commit, and the settle's commit is
 * made on it and signed too.
 * Where that push fails and the remote then holds a branch of the name, as
 * where another daemon pushed it first, that branch is read as above;
 * otherwise it throws the push's words.
 */
export async function pushSettle(reach: SettleReach, given: { remote: string; branch: string; tip: string; removes: readonly string[]; moves?: readonly VersionMove[]; subject?: string; judged?: string; judgment?: JudgmentShape; signing: SigningStep; onSigned?: (commit: string) => void }): Promise<SettleBranchEnd> {
  const { remote, branch, tip } = given;
  const moves = given.moves ?? [];
  const git = releaseGit(reach.folder, reach.cli);
  const shape = given.judgment ?? { takes: () => false, changesAt: () => Promise.resolve({ removes: given.removes, moves }) };
  const standing = (): Promise<SettleBranchEnd | null> => readSettleBranch(reach, { remote, branch, tip, shape });
  const before = await standing();
  if (before !== null) return before;
  return given.signing(async (sign) => {
    const judged = given.judged === undefined || sign === null ? given.judged : await signedAgain(git, sign, given.judged);
    const on = judged ?? tip;
    const alone = judged !== undefined && given.removes.length === 0 && moves.length === 0;
    const commit = alone ? judged : await treeCommit(git, sign, { tree: await settleTree(reach, on, given.removes, moves), parent: on, message: `${given.subject ?? SETTLE_SUBJECT}\n\n${SETTLE_TRAILER}` });
    if (judged !== undefined && sign !== null) given.onSigned?.(judged);
    try {
      await pushCommit({ ...(reach.writes ?? reach.cli), cwd: reach.folder }, remote, commit, branch);
    } catch (error) {
      const after = await standing();
      if (after !== null) return after;
      throw error;
    }
    return { stands: "pushed", commit, judged: judged ?? null };
  });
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
