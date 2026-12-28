// The reads of a commit of a release's branch that the settle's judgment needs
// (issue #1633, `frame/design.md` *Scope* item 3, H2 and A16), from git's
// objects alone, with no working tree: the release's directories at the
// commit in the order their work merged, whether each holds a
// `frame/design.md`, how each `gaps.md` reads, and the policy root. What the
// judgment decides from them stands in `release-settle-judgment.ts`.
import { ROUTING_FILE } from "./decision-record";
import { git } from "./records-place";
import { DESIGN_FILE, type JudgmentTip } from "./release-settle-judgment";
import { readCommit } from "./settle";
import { declaredAt } from "./settle-removal";

/** The key of the records root's `config.json` that names the policy root. */
export const POLICY_KEY = "Policy root";
/** The policy root where `config.json` names none. */
export const POLICY_DEFAULT = "docs";

/** What git prints for those arguments in the folder; throws with git's words where it exits other than 0. */
async function gitOut(folder: string, args: string[]): Promise<string> {
  const ran = await git(folder, args);
  if (ran.code !== 0) throw new Error(ran.stderr.trim() || `git ${args.join(" ")} failed`);
  return ran.stdout;
}

/**
 * The policy root a records root's `config.json` names, as the pull request
 * check reads it (`pr-check/lib/config.py#policy_root`): the value of
 * `Policy root` without a leading `./` or a trailing `/`, and `docs` where the
 * text is null, is no JSON object, holds no such key, or holds one that is no
 * string, is empty, is absolute, or holds a part `..` or `.`, which name no
 * directory under the repository's top.
 */
export function policyRootOf(config: string | null): string {
  let value: unknown = null;
  try {
    const parsed: unknown = config === null ? null : JSON.parse(config);
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) value = (parsed as Record<string, unknown>)[POLICY_KEY];
  } catch {
    return POLICY_DEFAULT;
  }
  if (typeof value !== "string") return POLICY_DEFAULT;
  let path = value.trim().replace(/\\/gu, "/");
  while (path.startsWith("./")) path = path.slice(2);
  path = path.replace(/\/+$/u, "");
  const parts = path.split("/");
  if (path === "" || path.startsWith("/") || parts.includes("..") || parts.includes(".")) return POLICY_DEFAULT;
  return path;
}

/** The entry git's tree holds at that path of the commit: its mode and its object, or null where none stands. */
async function entryAt(folder: string, commit: string, path: string): Promise<{ mode: string; object: string } | null> {
  const match = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t/u.exec((await gitOut(folder, ["ls-tree", "-z", commit, "--", path])).split("\0")[0] ?? "");
  return match === null ? null : { mode: match[1] as string, object: match[2] as string };
}

/** The policy root at the commit (`policyRootOf` of the records root's `config.json` there), or null where the commit holds no directory at its path. A `config.json` that is no file of the commit reads as none. */
async function policyRootAt(folder: string, commit: string, root: string): Promise<string | null> {
  const config = await entryAt(folder, commit, `${root}/config.json`);
  const text = config === null || !["100644", "100755"].includes(config.mode) ? null : await gitOut(folder, ["cat-file", "blob", config.object]);
  const path = policyRootOf(text);
  return (await entryAt(folder, commit, path))?.mode === "040000" ? path : null;
}

/** Each directory under `threads` at the commit that holds a file `frame/design.md`. */
async function designsAt(folder: string, commit: string, threads: string): Promise<Set<string>> {
  const designs = new Set<string>();
  for (const entry of (await gitOut(folder, ["ls-tree", "-r", "-z", commit, "--", `${threads}/`])).split("\0")) {
    const match = /^(100644|100755) [a-z]+ [0-9a-f]+\t(.*)$/su.exec(entry);
    if (match === null) continue;
    const parts = (match[2] as string).slice(threads.length + 1).split("/");
    if (parts.length === 3 && `${parts[1] ?? ""}/${parts[2] ?? ""}` === DESIGN_FILE) designs.add(`${threads}/${parts[0] ?? ""}`);
  }
  return designs;
}

/**
 * Each directory under `threads`, by where the commit that merged it stands
 * on the commit's first-parent line, oldest first: the first commit that
 * added its `routing.md`, or, for one of `continued`, which an earlier
 * release shipped and none shipped whole, the last that changed the
 * directory, as the merge of its last part does. A
 * work item squashed into the release's branch is placed by its squash, and
 * one merged by a merge commit by that merge, since a merge's change is read
 * against its first parent. A commit that removes one `routing.md` and adds
 * a like one adds it, read with no detection of renames. `earlier`, the
 * commits `settle.ts#CommitReading` names for the earlier releases, bounds
 * the read to the commits they do not hold, so a directory added again since
 * is placed by that add. A release squashed or rebased into the default
 * branch holds none of the branch's commits it shipped, so one removed and
 * added again across it is placed by its first add.
 */
async function mergeOrder(folder: string, commit: string, threads: string, earlier: readonly string[], continued: ReadonlySet<string>): Promise<Map<string, number>> {
  // Each commit prints its id, and then each path it changed after the change's letter, all of them ended by a NUL.
  const printed = await gitOut(folder, ["log", "--reverse", "--first-parent", "--diff-merges=first-parent", "--no-renames", "--name-status", "--format=%H", "-z", commit, ...earlier.map((held) => `^${held}`), "--", `${threads}/`]);
  const order = new Map<string, number>();
  let place = -1;
  let change = "";
  for (const [, token = ""] of printed.matchAll(/\n?([^\0]+)/gu)) {
    if (/^[0-9a-f]{40,}$/u.test(token)) place += 1;
    else if (/^[A-Z]$/u.test(token)) change = token;
    else {
      const parts = token.slice(threads.length + 1).split("/");
      const directory = `${threads}/${parts[0] ?? ""}`;
      if (continued.has(directory) || (change === "A" && parts.length === 2 && parts[1] === ROUTING_FILE && !order.has(directory))) order.set(directory, place);
    }
  }
  return order;
}

/**
 * What the commit `revision` of the release's branch `branch` holds that the
 * settle's judgment reads, from git's objects alone (`frame/design.md`
 * *User scenarios & acceptance*, the paragraph above the table): the
 * commit's full id; the policy root, where the commit holds it as a
 * directory; and the release's directories there, the directories under the
 * records root's `threads/` that no earlier release of the commit shipped
 * whole (`settle.ts#readCommit`), whose records name no part of the work item
 * still to merge, since the release that finishes a work item judges it
 * (`frame/design.md` H4 of #2010), and whose `routing.md` does not declare
 * `branch`, each with whether it holds a `frame/design.md`, how its `gaps.md` reads
 * and why the settle's reader cannot read it (`settle.ts#readCommit`), in the
 * order their work merged (`mergeOrder`), a directory that order does not
 * hold last, in text order. With `unfinished` true, a directory whose records
 * name such a part is read too, but for one whose plan and memo stand as an
 * earlier release shipped them, as the read of the judgment's own commit
 * needs it: a settler may have rewritten a memo into one that names a part. Where the commit holds no
 * records root, it holds no policy root and no directory. Throws with git's
 * words where git cannot read the commit. It writes nothing.
 */
export async function readJudgmentTip(folder: string, revision: string, branch: string, unfinished = false): Promise<JudgmentTip> {
  const reading = await readCommit(folder, revision, false);
  if (reading.root === null) return { commit: reading.commit, policyRoot: null, directories: [] };
  const threads = `${reading.root}/threads`;
  const [declared, designs, order, policyRoot] = await Promise.all([declaredAt(folder, reading.commit, threads), designsAt(folder, reading.commit, threads), mergeOrder(folder, reading.commit, threads, reading.earlier, reading.continued), policyRootAt(folder, reading.commit, reading.root)]);
  const placed = (directory: string): number => order.get(directory) ?? Number.MAX_SAFE_INTEGER;
  const directories = reading.directories
    .filter((each) => declared.get(each.directory) !== branch && (unfinished || !each.unfinished))
    .map(({ directory, memo, unread }) => ({ directory, design: designs.has(directory), memo, unread }))
    .sort((a, b) => placed(a.directory) - placed(b.directory) || (a.directory < b.directory ? -1 : a.directory > b.directory ? 1 : 0));
  return { commit: reading.commit, policyRoot, directories };
}
