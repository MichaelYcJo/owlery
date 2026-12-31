// A commit whose id sorts before or after another's, for a case whose answer
// turns on which of two commits git names first by its id. An id is as good
// as random, so a search that made each try with git had no longest run: a
// case that needed some thousands of tries ran past its limit (#2206). The
// ids are worked out here, in the case's own process, and git writes the one
// commit found, so the search starts as many gits for a rare id as for any.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { git } from "./repositories";

/** How many texts a search tries before it fails and says so, since a search holds the thread and Vitest cannot end it. About one id in as many is so near an end that a search for one past it ends here. */
const MOST_TRIES = 10_000_000;

/** The id git gives a commit of that text. */
const idOf = (text: string): string => createHash("sha1").update(`commit ${String(Buffer.byteLength(text))}\0`).update(text).digest("hex");

/**
 * Gives the newest commit of the checked-out branch an id that sorts before
 * or after `other`, and gives that id. A commit that sorts so already stays.
 * Another is replaced on the branch by one that differs in its subject alone,
 * which ends in the number of the try: its tree, its parents, its author, its
 * committer, both dates and the rest of its message stand, and so do the
 * worktree and the index.
 */
export function headSorts(repo: string, order: "before" | "after", other: string): string {
  const text = git(repo, "cat-file", "commit", "HEAD");
  // The headers end at the first blank line, and the subject is the line after it.
  const end = text.indexOf("\n", text.indexOf("\n\n") + 2);
  for (let tries = 0; tries < MOST_TRIES; tries += 1) {
    const tried = tries === 0 ? text : `${text.slice(0, end)}, try ${String(tries)}${text.slice(end)}`;
    const id = idOf(tried);
    if (order === "before" ? id >= other : id <= other) continue;
    if (tries > 0) {
      const written = execFileSync("git", ["hash-object", "-t", "commit", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: tried }).trim();
      if (written !== id) throw new Error(`git gave the commit the id ${written}, and the search worked out ${id}`);
      git(repo, "update-ref", "HEAD", id);
    }
    return id;
  }
  throw new Error(`no text of ${String(MOST_TRIES)} gives the commit an id that sorts ${order} ${other}`);
}
