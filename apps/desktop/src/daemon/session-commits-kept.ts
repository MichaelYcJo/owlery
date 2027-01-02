// Whether the chain waits for the person over a commit that put a folder of
// their machine into a record (#2163, S44). The rule of a crafter's git
// (`session-commits.ts#recordFilterFor`) is passed by where a command asks no
// filter, or where the repository gives such a file a filter of its own. Once
// such a commit is pushed, no later one takes the folder out of the history, so
// the chain stops after the stage, before its next one and before any push of
// Owlery's, and the person's word to go on takes the commits as they stand.
//
// One file for each work item in the run folder holds the head the stage's
// session started on, from that start until the commits after it are read, and
// then, where the read named one, the sentence the chain stopped with, until
// the person's word is taken. So a daemon that ends meanwhile leaves the next
// one what to read, or the stop.
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { listedWords } from "./chain/says";
import { branchHead } from "./branch-since-base";
import { worktreeHead } from "./commit-reads";
import { isRecord } from "./json-values";
import type { ReadOf } from "./run-files-kept";
import { type FoldersIn, diskAsCommitted, foldersCommitted } from "./session-commits";
import { pathSaid } from "./taken-back-copies";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the files, one for each work item. */
export const HEADS_FOLDER = "session-heads";

/** The number of the file's form. */
const FORM = 1;

/** How many commits, and how many files of each, the sentence names before it counts the rest. */
const NAMED = 5;

/** What is kept of a work item: the head its stage's session started on, and the sentence the chain stopped with, null before the commits after that head are read. */
interface Kept {
  from: string;
  stopped: string | null;
}

/** The work item whose commits are read: whose file it is, with its branch and the branch it is made from. */
export interface CommitsOf extends ReadOf {
  branch: string;
  baseBranch: string | null;
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, HEADS_FOLDER, `${String(workItemId)}.json`);
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** What is kept of the work item, or null where nothing is, where the file is another work item's under the same id, and where it does not read, which the log then says. */
function keptOf(runDir: string | undefined, { id, createdAt, worktree }: ReadOf): Kept | null {
  if (runDir === undefined) return null;
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(fileOf(runDir, id), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the head a stage's session started on in ${worktree} does not read, so its commits are not looked at: ${wordsOf(error)}`);
    return null;
  }
  if (!isRecord(value) || value.form !== FORM || value.createdAt !== createdAt || value.worktree !== worktree) return null;
  const { from, stopped } = value;
  return typeof from === "string" && (stopped === null || typeof stopped === "string") ? { from, stopped } : null;
}

/** Keeps it. Where the run folder refuses the file, the log says so and the stage goes on: its end reads the commits all the same, and only a daemon that ends first leaves them unread. */
function keeps(runDir: string | undefined, { id, createdAt, worktree }: ReadOf, kept: Kept): void {
  if (runDir === undefined) return;
  try {
    const file = fileOf(runDir, id);
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, ...kept }));
  } catch (error) {
    console.error(`the head a stage's session started on in ${worktree} was not kept: ${wordsOf(error)}`);
  }
}

/** Keeps the head a stage's session starts on, in place of what was kept of the work item, and nothing where git named none. */
export function keepsHead(runDir: string | undefined, of: ReadOf, from: string | null): void {
  if (from === null) dropsHead(runDir, of.id);
  else keeps(runDir, of, { from, stopped: null });
}

/** Lets go of what is kept of a work item. A file that is not removed is logged. */
export function dropsHead(runDir: string | undefined, workItemId: number): void {
  if (runDir === undefined) return;
  try {
    rmSync(fileOf(runDir, workItemId), { force: true });
  } catch (error) {
    console.error(`the head a stage's session of work item ${String(workItemId)} started on was not removed: ${wordsOf(error)}`);
  }
}

/** Whether anything is kept of the work item, so that its commits may still have to be read or the chain waits over them. */
export const holdsHead = (runDir: string | undefined, workItemId: number): boolean => runDir !== undefined && existsSync(fileOf(runDir, workItemId));

/** The first of a list, each as `says` gives it, with how many more there are. */
const firstOf = <T>(all: readonly T[], says: (each: T) => string): string => listedWords([...all.slice(0, NAMED).map(says), ...(all.length > NAMED ? [`${String(all.length - NAMED)} more`] : [])]);

/** What the chain's stop says of such commits, `since` naming the stage they were made in or after: of one that a remote holds already, as after a push the person made meanwhile, that it does. */
export function foldersSays(since: string, found: readonly FoldersIn[]): string {
  const one = found.length === 1;
  const pushed = found.filter((each) => each.pushed);
  const all = pushed.length === found.length;
  const out = all ? `${one ? "It is" : "They are"} on the remote already, and no later commit takes that out of the history.` : `Once ${one ? "it is" : "they are"} pushed, no later commit takes that out of the history${pushed.length === 0 ? "" : `, and ${firstOf(pushed, ({ commit }) => commit.slice(0, 7))} ${pushed.length === 1 ? "is" : "are"} on the remote already`}.`;
  return `${one ? "A commit" : `${String(found.length)} commits`} made since ${since} began ${one ? "names" : "name"} a folder of this Mac in the work records: ${firstOf(found, ({ commit, paths }) => `${commit.slice(0, 7)} in ${firstOf(paths, pathSaid)}`)}. ${out} Continue the chain to take ${one ? "the commit as it stands" : "the commits as they stand"}, or first rewrite ${one ? "it" : "them"} yourself${pushed.length === 0 ? "" : ", on the remote too"}.`;
}

/** What it says where git could not read the commits. */
const unreadSays = (since: string, why: string): string => `Owlery could not read whether a commit made since ${since} began names a folder of this Mac in the work records: ${why.replace(/[\s.]+$/u, "")}. Once such a commit is pushed, no later one takes that out of the history. Look at the commits yourself, and then continue the chain.`;

/**
 * Reads what the commits after `from` did, in the worktree's turn, once the
 * stage's session has ended: it writes the records on the disk as the head
 * holds them where the worktree stands on it (`session-commits.ts#diskAsCommitted`),
 * lets go of what was kept, and gives null; or, where one of the commits put a
 * folder of the machine into a record or git could not say, it keeps the
 * sentence the chain stops with and gives it. A daemon that closes ends its
 * reads, so what one that is `closed` could not read stays kept for the next.
 */
export async function endsCommits(runDir: string | undefined, of: CommitsOf, since: string, from: string, closed: () => boolean = () => false): Promise<string | null> {
  let says: string | null;
  try {
    const at = await worktreeHead(of.worktree);
    const to = (await branchHead(of.worktree, of.branch)) ?? at;
    const found = from === to ? [] : await foldersCommitted(of.worktree, from, to, of.baseBranch);
    if (from !== to && at === to) {
      await diskAsCommitted(of.worktree, from, to).catch((error: unknown) => {
        console.error(`a record of ${of.worktree} still names a folder of the machine beside its commit: ${wordsOf(error)}`);
      });
    }
    says = found.length === 0 ? null : foldersSays(since, found);
  } catch (error) {
    if (closed()) return null;
    says = unreadSays(since, wordsOf(error));
  }
  if (says === null) dropsHead(runDir, of.id);
  else keeps(runDir, of, { from, stopped: says });
  return says;
}

/**
 * Why the chain of a work item does not start and why Owlery pushes nothing of
 * its branch, or null where nothing holds them. A stop that is kept is left by
 * the person's word alone, which lets go of it where it is taken
 * (`daemon-chain-start.ts#ChainStartSubject.beginChain`). A head with no stop
 * beside it is one that the daemon's end left during a stage, whose commits are
 * read here as the stage's end would have read them.
 */
export async function whyCommitsHold(runDir: string | undefined, of: CommitsOf, byPerson: boolean): Promise<string | null> {
  const kept = keptOf(runDir, of);
  if (kept === null) return null;
  if (kept.stopped === null) return endsCommits(runDir, of, "the stage that Owlery's end cut", kept.from);
  return byPerson ? null : kept.stopped;
}
