// The settle's removal in a repository's main checkout (issue #139): the plan
// of the commit that removes each work item's directory Owlery's settle
// reader does not keep, and that commit, which the person reads first. The
// plan reads the commit the checkout stands at with `settle.ts#readCommit`,
// the reading the close of a release reads a branch with, so the close reads
// the settle's commit as settled. A directory stays where that reading keeps
// it, for a row of its `decisions.md`, a phase its `frame/plan.md` leaves open
// once one Status cell is filled (`plan-parts.ts#planKeeps`) or a reason its
// closing memo `gaps.md` gives (`closing-memo.ts#memoKeeps`), an open row
// among them, where one of the three cannot be read, and where its `routing.md` declares
// the branch the checkout stands on, which is that branch's own work; every
// other one goes, one an earlier release left among them. The commit lands on
// the checkout's branch, as the setup of the records place commits there
// (`records-place.ts#setUpRecords`): those paths alone, with the person's git
// identity and the repository's hooks, and nothing is pushed. It writes no
// rule change of a removed design into the policy documents. What the
// removal takes out at a commit, read from git's objects alone, is
// `readRemoval`'s, which the settle of a release reads at the tip of the
// release's branch too (issue #239, `release-settle-github.ts`).
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import type { SettleKept, SettlePlan, SettleRow } from "../shared/protocol-settle";
import { type CommitBounds, commitRunner, execGit, gitWith } from "./bounded-git";
import { ROUTING_FILE } from "./decision-record";
import { untilMerged, untilRead } from "./kept-row-ends";
import { git } from "./records-place";
import { declaredBranch } from "./routing-declaration";
import { memoRows, readCommit } from "./settle";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";
import { underWay } from "./worktree-stands";

/** The subject of the settle's commit. */
export const SETTLE_SUBJECT = "chore: settle the released work records";
/** The one trailer of the settle's commit: a settle is no work item. */
export const SETTLE_TRAILER = "AICD-Routing: no work item";

/** The sentence a removal whose plan changed since the person read it is refused with. */
export const SETTLE_CHANGED_SAYS = "The checkout changed since the plan was read. Read the plan again.";
/** The sentence a removal of a plan that removes no directory is refused with. */
export const NOTHING_TO_REMOVE_SAYS = "No directory is left to remove, so Owlery made no commit.";
/** Why a plan is blocked where the commit holds no records root. */
export const NO_ROOT_SAYS = "The commit this checkout stands at holds no records root, so there are no work records to settle.";
/** Why a plan is blocked where the checkout stands on no branch. */
export const NO_BRANCH_SAYS = "No branch is checked out here, so the commit has no branch to land on. Check a branch out and open this again.";

/** Why nothing can be committed in a checkout where that is under way, in the words `worktree-stands.ts#underWay` gives it. */
export function underWaySays(under: string): string {
  return `${under[0]?.toUpperCase() ?? ""}${under.slice(1)} is under way in this checkout, so nothing can be committed on its branch. Finish it or abort it, and open this again.`;
}

/** How many paths a blocked plan's sentence names before it counts the rest. */
const PATHS_NAMED = 5;

/** The names in a sentence: one, two with "and", or more with commas and "and". */
function named(names: readonly string[]): string {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** The paths in a sentence, the first `PATHS_NAMED` by name and the rest counted. */
function pathsNamed(paths: readonly string[]): string {
  if (paths.length <= PATHS_NAMED) return named(paths);
  const rest = paths.length - PATHS_NAMED;
  return named([...paths.slice(0, PATHS_NAMED), `${String(rest)} other path${rest === 1 ? "" : "s"}`]);
}

/** The branch whose own work item's directory the removal keeps: the branch a checkout stands on, or a release's branch. */
export interface OwnBranch {
  name: string;
  of: "checkout" | "release";
}

/** The row that keeps the directory of the branch's own work item. */
export function ownWork({ name, of }: OwnBranch): SettleRow {
  return { line: null, why: `its ${ROUTING_FILE} declares the branch ${name}, ${of === "checkout" ? "which this checkout stands on" : "the release's branch"}, so it is that branch's own work` };
}

/** Text order of two paths, as the plan lists its directories. */
const byPath = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The modes git gives a file: one it cannot run, and one it can. */
const FILE_MODES = ["100644", "100755"];

/** The branch each directory's `routing.md` declares at the commit, by the directory, for those whose `routing.md` is a file of the commit and declares one, which the removal and the settle's judgment (`release-settle-judgment-git.ts`) read. Every `routing.md` is read by one `git cat-file --batch` that it awaits, as `settle.ts#readCommit` reads the records; it throws, naming the object, where git cannot read one. */
export async function declaredAt(folder: string, commit: string, threads: string): Promise<Map<string, string>> {
  const listed = await git(folder, ["ls-tree", "-r", "-z", commit, "--", `${threads}/`]);
  if (listed.code !== 0) throw new Error(listed.stderr.trim() || "git could not list the commit's records");
  const routings: { directory: string; object: string }[] = [];
  for (const entry of listed.stdout.split("\0")) {
    const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t(.*)$/su.exec(entry);
    if (match === null) continue;
    const [, mode, object, path] = match as unknown as [string, string, string, string];
    const parts = path.slice(threads.length + 1).split("/");
    if (parts.length !== 2 || parts[1] !== ROUTING_FILE || !FILE_MODES.includes(mode)) continue;
    routings.push({ directory: `${threads}/${parts[0] ?? ""}`, object });
  }
  // One git prints every file, as "<object> blob <size>\n<bytes>\n" for each object on its input in their order, and "<object> missing\n" for one the store lacks or whose head it cannot read; each object is a file's, so git holds it as a blob. Git ends the whole batch at an object whose bytes it cannot read, as a truncated loose object, and the plan is then refused with git's words.
  const objects = [...new Set(routings.map(({ object }) => object))];
  const printed =
    objects.length === 0
      ? Buffer.alloc(0)
      : await new Promise<Buffer>((resolve, reject) => {
          execGit(["cat-file", "--batch"], { cwd: folder, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, input: `${objects.join("\n")}\n` }, (error, stdout, stderr) => {
            if (error) reject(new Error(stderr.toString("utf8").trim() || "git could not read the commit's routing files"));
            else resolve(stdout);
          });
        });
  const texts = new Map<string, string>();
  let at = 0;
  for (const object of objects) {
    const end = printed.indexOf(10, at);
    const [, , size = ""] = printed.subarray(at, end).toString("utf8").split(" ");
    at = end + 1;
    if (!/^\d+$/u.test(size)) continue;
    texts.set(object, printed.subarray(at, at + Number(size)).toString("utf8"));
    at += Number(size) + 1;
  }
  const declared = new Map<string, string>();
  for (const { directory, object } of routings) {
    const text = texts.get(object);
    if (text === undefined) throw new Error(`git could not read ${directory}/${ROUTING_FILE}: it cannot read its object ${object}`);
    const branch = declaredBranch(text);
    if (branch !== null) declared.set(directory, branch);
  }
  return declared;
}

/** What the settle removes and keeps at a commit, as `readRemoval` reads it. */
export interface SettleRemoval {
  /** The commit's full id. */
  commit: string;
  /** The records root's name, or null where the commit holds none, and then the removal removes and keeps nothing. */
  root: string | null;
  /** Each directory the removal takes out, in the order of their paths. */
  removes: string[];
  /** Each directory it keeps, with the rows that keep it, in the order of their paths. */
  keeps: SettleKept[];
}

/**
 * What the settle removes at a commit, read from git's objects alone, as the
 * window's settle reads the commit its checkout stands at and as the settle
 * of a release reads the tip of the release's branch (issue #239,
 * `frame/design.md` *Scope* item 4). It reads no working tree, no index and
 * no state of a checkout, and writes nothing.
 *
 * Each directory under the records root's `threads/` at the commit is kept
 * where its `routing.md` declares the branch `own` names, with the row that
 * says so first,
 * where `settle.ts#readCommit` cannot read it,
 * with the reader's reason, where its record holds a row that keeps it,
 * with each such row at its line in the words Owlery's settle command gives
 * it, where its plan names a part of the work item still to merge, with the
 * row that names each open phase, and where its `gaps.md` keeps it as `closing-memo.ts#memoKeeps` reads
 * it, with each reason in its words: each open row with its id, line, item
 * and answerer, and a memo that does not read, is of the form before this
 * one or holds no block, with why. A row that no press of the dialog ends
 * says what does, for a record that does not read and for that branch's own
 * work (`kept-row-ends.ts`), and no row of that branch's own work holds a
 * press but the carry of a decision, since the work still runs. Every other
 * directory is removed, one the newest release tag holds among them. An entry there that is a file is neither. With `own` null, no directory is kept for the branch it declares.
 * It throws with git's words where git cannot read the commit.
 */
export async function readRemoval(folder: string, revision: string, own: OwnBranch | null): Promise<SettleRemoval> {
  const reading = await readCommit(folder, revision);
  if (reading.root === null) return { commit: reading.commit, root: null, removes: [], keeps: [] };
  const declared = await declaredAt(folder, reading.commit, `${reading.root}/threads`);
  const removes: string[] = [];
  const keeps: SettleKept[] = [];
  for (const { directory, unread, rows, memo } of [...reading.directories].sort((a, b) => byPath(a.directory, b.directory))) {
    const owns = own !== null && declared.get(directory) === own.name ? own : null;
    const keeping: SettleRow[] = [
      ...(owns === null ? [] : [{ line: null, why: untilMerged(ownWork(owns).why, owns.name) }]),
      ...(unread === null ? [] : [{ line: null, why: untilRead(unread) }]),
      ...[...rows, ...(memo === null ? [] : memoRows(memo))].map(({ ends, ...row }) => (owns === null && ends !== undefined ? { ...row, ends } : row)),
    ];
    if (keeping.length > 0) keeps.push({ directory, rows: keeping });
    else removes.push(directory);
  }
  return { commit: reading.commit, root: reading.root, removes, keeps };
}

/** The commit the checkout stands at and its branch, each null where there is none. */
async function standsAt(folder: string): Promise<{ commit: string | null; branch: string | null }> {
  const [atHead, onBranch] = await Promise.all([git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"]), git(folder, ["symbolic-ref", "--quiet", "--short", "HEAD"])]);
  return { commit: atHead.code === 0 ? atHead.stdout.trim() : null, branch: onBranch.code === 0 ? onBranch.stdout.trim() : null };
}

/**
 * The plan of the settle's commit in a repository's main checkout, read at
 * the commit the checkout stands at. Nothing is written. What it removes and
 * keeps is `readRemoval`'s, read with the branch the checkout stands on.
 *
 * The plan is blocked by the first of these that holds, with one sentence:
 * the commit holds no records root, and then the plan removes and keeps
 * nothing; the checkout stands on no branch; a rebase, a merge, a
 * cherry-pick or a revert is under way there; git's status lists a path
 * under `<root>/threads/` as staged, changed or not tracked, each path named.
 * A checkout on a branch with no commit yet holds no records root. It throws
 * where the folder is gone, where it is no checkout, and with git's words
 * where git cannot read the commit.
 */
export async function planSettle(folder: string): Promise<SettlePlan> {
  if (!existsSync(folder)) throw new Error(`The repository's folder is gone: ${folder}`);
  const inside = await git(folder, ["rev-parse", "--is-inside-work-tree"]);
  if (inside.code !== 0 || inside.stdout.trim() !== "true") throw new Error(inside.stderr.trim() || `${folder} is no checkout of a repository`);
  const { commit: head, branch } = await standsAt(folder);
  const plan = (commit: string, removes: string[], keeps: SettleKept[], blocked: string | null): SettlePlan => ({
    branch,
    commit,
    subject: SETTLE_SUBJECT,
    removes,
    keeps,
    blocked,
    stamp: createHash("sha256").update(JSON.stringify([branch, commit, removes, keeps, blocked])).digest("hex"),
  });
  // A branch with no commit yet holds nothing.
  if (head === null) return plan("", [], [], NO_ROOT_SAYS);
  const { commit, root, removes, keeps } = await readRemoval(folder, head, branch === null ? null : { name: branch, of: "checkout" });
  if (root === null) return plan(commit, [], [], NO_ROOT_SAYS);
  const threads = `${root}/threads`;
  if (branch === null) return plan(commit, removes, keeps, NO_BRANCH_SAYS);
  const under = await underWay(folder);
  if (under !== null) return plan(commit, removes, keeps, underWaySays(under));
  const status = await git(folder, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--untracked-files=all", "--", threads]);
  if (status.code !== 0) throw new Error(status.stderr.trim() || "git could not say how the checkout differs from its commit");
  const differing = [...new Set(status.stdout.split("\0").filter((entry) => entry.length > 3).map((entry) => entry.slice(3)))].sort(byPath);
  if (differing.length > 0) return plan(commit, removes, keeps, `Git lists ${pathsNamed(differing)} under ${threads}/ as staged, changed or not tracked, and Owlery settles the records as the commit holds them. Commit each path or put it back as the commit has it, and open this again.`);
  return plan(commit, removes, keeps, null);
}

/**
 * The settle's commit, after the person read its plan: the plan is made
 * again, and the commit is refused with a sentence, nothing written, where
 * its stamp is not `stamp` (`SETTLE_CHANGED_SAYS`), where it is blocked, with
 * its sentence, where it removes no directory (`NOTHING_TO_REMOVE_SAYS`),
 * and where the checkout left the plan's commit or branch while the plan was
 * read (`SETTLE_CHANGED_SAYS`), so a row a commit just added is not removed.
 * Each directory the plan removes leaves the index and the working tree, and
 * a file git ignores there stays; then those paths alone are committed on the
 * checkout's branch, with `SETTLE_SUBJECT` and `SETTLE_TRAILER`, the person's
 * git identity and the repository's hooks, under `bounds` as
 * `bounded-git.ts#commitRunner` states, and nothing is pushed. Where the
 * removal or the commit fails or is ended, each path is taken back into the
 * index, and each file that is gone into the working tree, as the checkout's
 * commit holds it; a file that stands stays as it is, with what the person
 * wrote into it after the plan was read. The error holds git's words, a
 * hook's output among them. A commit ended in a hook
 * that runs after it, such as `post-commit`, was made, and stands.
 */
export async function settleRecords(folder: string, stamp: string, bounds: CommitBounds = {}): Promise<void> {
  const plan = await planSettle(folder);
  if (plan.stamp !== stamp) throw new Error(SETTLE_CHANGED_SAYS);
  if (plan.blocked !== null) throw new Error(plan.blocked);
  const [first, ...rest] = plan.removes;
  if (first === undefined) throw new Error(NOTHING_TO_REMOVE_SAYS);
  // Each path is handed to git as itself and no pattern, so a directory whose name holds `*`, `?` or `[` takes no other directory with it, as `hand-save.ts` commits a file.
  const paths = [first, ...rest].map((path) => `:(literal)${path}`);
  const bounded = commitRunner(bounds);
  // The person can commit or switch while the plan's gits run, and `git rm` takes what stands then.
  const now = await standsAt(folder);
  if (now.commit !== plan.commit || now.branch !== plan.branch) throw new Error(SETTLE_CHANGED_SAYS);
  try {
    const removal = await git(folder, ["rm", "-r", "--quiet", "--", ...paths]);
    if (removal.code !== 0) throw new Error(removal.stderr.trim() || "git rm failed");
    const committed = await bounded(folder, ["commit", "-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER, "--", ...paths]);
    if (committed.ended !== null) {
      // A commit ended in a hook that runs after it was made: the index then holds each path as the new commit does.
      if ((await git(folder, ["diff", "--cached", "--quiet", "--", ...paths])).code !== 0) throw new Error(committed.ended);
    } else if (committed.code !== 0) throw new Error(committed.said || "git commit failed");
  } catch (error) {
    // The index holds each path again first, since git names a file as gone, and writes it, by the index alone.
    await git(folder, ["reset", "--quiet", "--", ...paths]).catch(() => undefined);
    const gone = await git(folder, ["ls-files", "--deleted", "-z", "--", ...paths]).then(({ stdout }) => stdout, () => "");
    // Without `--force` git writes over no file that stands, so what the person wrote since the plan was read stays.
    await gitWith(folder, ["checkout-index", "--quiet", "--index", "-z", "--stdin"], gone);
    throw error;
  }
}
