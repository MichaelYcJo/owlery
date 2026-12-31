// The daemon's record of the repositories inside a worktree, and who reads
// against it (#470). The record is what stood when a stage whose grant writes
// began (`planted-gitlinks.ts#repositoriesIn`). It stands until the read after
// that stage names nothing, or until a person's word to go on after the stop on
// what the read named is taken: the chain started on it, or rests on its
// request's hold. A start that is refused takes no word. While it stands, each git of the daemon's
// that can enter a repository inside the worktree first asks `whyNoGit`, or
// `plantedNow` where it says of the read in words of its own. With
// no record nothing is named: no command of a stage has written in the
// worktree since the last read, so what stands there is the person's or the
// setup's.
//
// One file for each work item in the run folder holds the record, so it
// outlives a daemon that ends while the stage's session runs, and the next
// daemon's start of the chain reads against it. The records of this process
// stand here in memory, by the worktree, since a git that asks knows no more
// than the folder it runs in. Where the read before the stage failed or the
// file does not read, the record holds no repository and why, so each one in
// the worktree is then named, once, as one Owlery does not know of.
import { mkdirSync, readFileSync, realpathSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { isRecord } from "./json-values";
import { type InnerRepositories, type InnerRepository, type Planted, noGitSays, plantedIn, plantedSays, repositoriesIn } from "./planted-gitlinks";
import type { ReadOf } from "./run-files-kept";
import { writeWholeFile } from "./whole-file";

/** The folder of the run folder that holds the records, one file for each work item. */
export const REPOSITORIES_FOLDER = "inner-repositories";

/** The number of the file's form. */
const FORM = 1;

/** A record that stands: whose it is, where its file is, null for a daemon with no run folder, what stood, why that is not known, null where it is, and the sentence the chain stopped with once the read after the stage named something, null before that. */
interface Open {
  of: ReadOf;
  file: string | null;
  stood: InnerRepositories;
  unknown: string | null;
  stopped: string | null;
}

/** The records that stand, by the worktree's real folder. */
const open = new Map<string, Open>();

/** The real folder of a worktree, or its path where nothing stands there. */
function keyOf(worktree: string): string {
  try {
    return realpathSync(worktree);
  } catch {
    return worktree;
  }
}

const fileOf = (runDir: string, workItemId: number): string => join(runDir, REPOSITORIES_FOLDER, `${String(workItemId)}.json`);
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isStood = (value: unknown): value is [string, InnerRepository] => Array.isArray(value) && value.length === 2 && isText(value[0]) && isRecord(value[1]) && isText(value[1].directory) && isText(value[1].is) && isTextOrNull(value[1].unlisted);

/** The record a work item's file holds, null where no file stands or it is another work item's under the same id, and one that holds no repository, and why, where the file does not read. */
function readIn(file: string, of: ReadOf): Open | null {
  const unread = (why: string): Open => ({ of, file, stood: new Map(), unknown: `the record it keeps of them, ${file}, does not read (${why})`, stopped: null });
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOENT" ? null : unread(wordsOf(error));
  }
  if (!isRecord(value) || value.form !== FORM || !Array.isArray(value.stood) || !value.stood.every(isStood) || !isTextOrNull(value.unknown) || !isTextOrNull(value.stopped)) return unread("it is of another form");
  return value.createdAt === of.createdAt && value.worktree === of.worktree ? { of, file, stood: new Map(value.stood), unknown: value.unknown, stopped: value.stopped } : null;
}

function writes({ of: { createdAt, worktree }, file, stood, unknown, stopped }: Open): void {
  if (file === null) return;
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  writeWholeFile(file, JSON.stringify({ form: FORM, createdAt, worktree, stood: [...stood], unknown, stopped }));
}

/** Takes the records a daemon before this one left in its run folder, for the work items given, in place of any this process holds of them. */
export function loadsStood(runDir: string | undefined, items: Iterable<ReadOf>): void {
  if (runDir === undefined) return;
  for (const { id, createdAt, worktree } of items) {
    const left = readIn(fileOf(runDir, id), { id, createdAt, worktree });
    if (left === null) open.delete(keyOf(worktree));
    else open.set(keyOf(worktree), left);
  }
}

/** What stands inside a worktree before a stage's session, or git's words where the read failed, which the log says too. */
export async function standsBefore(worktree: string): Promise<InnerRepositories | string> {
  return repositoriesIn(worktree).catch((error: unknown) => {
    console.error(`the repositories inside ${worktree} were not read before the stage, so each one is named after it: ${wordsOf(error)}`);
    return wordsOf(error);
  });
}

/** Keeps the record of a stage about to start, from what `standsBefore` gave. It throws what refused the file, with nothing kept, since a daemon that ended during the stage would leave no record to read against. */
export function keepsStood(runDir: string | undefined, of: ReadOf, before: InnerRepositories | string): void {
  const [stood, unknown] = typeof before === "string" ? [new Map<string, InnerRepository>(), `its read before the stage failed (${before})`] : [before, null];
  const kept: Open = { of, file: runDir === undefined ? null : fileOf(runDir, of.id), stood, unknown, stopped: null };
  writes(kept);
  open.set(keyOf(of.worktree), kept);
}

/** Lets go of the record of a work item, where one stands. A file that is not removed is logged, and the next daemon reads against it. */
export function dropsStood(runDir: string | undefined, workItemId: number): void {
  const kept = runDir === undefined ? null : fileOf(runDir, workItemId);
  for (const [key, { of, file }] of open) if (of.id === workItemId && file === kept) open.delete(key);
  if (kept === null) return;
  try {
    rmSync(kept, { force: true });
  } catch (error) {
    console.error(`the record of the repositories inside the worktree of work item ${String(workItemId)} was not removed: ${wordsOf(error)}`);
  }
}

/** What the read of a worktree against its record names, or null where it names nothing or no record stands. */
export async function plantedNow(worktree: string): Promise<Planted | null> {
  const kept = open.get(keyOf(worktree));
  if (kept === undefined) return null;
  try {
    const named = await plantedIn(worktree, kept.stood);
    return named.length === 0 ? null : { named, unknown: kept.unknown };
  } catch (error) {
    return { unread: wordsOf(error) };
  }
}

/** Why Owlery runs no git in the worktree that can enter a repository inside it, or null where it may. Every start of such a git asks it at that moment. */
export async function whyNoGit(worktree: string): Promise<string | null> {
  const planted = await plantedNow(worktree);
  return planted === null ? null : noGitSays(planted);
}

/** Ends what the read after a stage came to: it lets go of the record where the read named nothing, and otherwise keeps with it the sentence the chain stops with, which it gives. */
export function endsStage(runDir: string | undefined, of: ReadOf, stage: string, planted: Planted | null): string | null {
  if (planted === null) {
    dropsStood(runDir, of.id);
    return null;
  }
  const kept = open.get(keyOf(of.worktree));
  const says = plantedSays(stage, planted);
  if (kept === undefined) return says;
  kept.stopped = says;
  try {
    writes(kept);
  } catch (error) {
    console.error(`the stop on what stands inside ${of.worktree} was not kept, so a daemon that starts reads the worktree again: ${wordsOf(error)}`);
  }
  return says;
}

/**
 * Why the chain of a work item does not start, or null where it may, read
 * before the start runs any git that writes. A chain that stopped on what a
 * read named starts by a person's word alone, and
 * this lets go of nothing: the record goes where that word is taken
 * (`daemon-chain-start.ts#ChainStartSubject.beginChain`, `#startInspection`),
 * so a start refused for another reason leaves each git held as before. A
 * record with no such stop is one that the daemon's end left during a stage,
 * so the worktree is read against it as the stage's end would have read it.
 */
export async function whyStartStops(runDir: string | undefined, of: ReadOf, byPerson: boolean): Promise<string | null> {
  const kept = open.get(keyOf(of.worktree));
  if (kept === undefined) return null;
  if (kept.stopped === null) return endsStage(runDir, of, "The stage that Owlery's end cut", await plantedNow(of.worktree));
  return byPerson ? null : kept.stopped;
}
