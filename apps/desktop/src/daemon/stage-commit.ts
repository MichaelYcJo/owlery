// The commit of a stage's records of a work item, and the checks of the
// worktree that stand before it. Each stage of the daemon's chain
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) and of the chain command (`chain-command.ts`) commits
// its record through `commitRecords`, so a record is committed under one set
// of checks whoever ran the stage (docs/architecture.md, "Records are
// committed to the repository"). The stages themselves are
// `stages-before-build.ts`'s, `build-stages.ts`'s and `stage-records.ts`'s.
//
// The module runs no session and no command, keeps no stage and no ledger,
// and reads no stored work item: it is given a worktree, the work item's
// directory and what to commit. Each refusal is thrown as a `ChainStop`, with
// nothing written, unless the function says otherwise.
import { existsSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { FRAME_FOLDER, ROUTING_TRAILER, REFUSALS_FILE } from "./chain/record-names";
import { ChainStop, commitAgainSays } from "./chain/says";
import { type StageRefusals, refusalsText } from "./chain/answers";
import { reversalsSaid } from "./chain/reversal-answers";
import { inFolder } from "./chain/step";
import type { CommitBounds } from "./bounded-git";
import { branchHead } from "./branch-since-base";
import { RECORD_FILE, changedRecord } from "./decision-record";
import { addedBlocks } from "./decision-record-text";
import { writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import { SHOTS_FOLDER } from "./shot-links";
import { QUESTIONS_FILE, writeFrameAnswers } from "./frame-answers";
import { CLOSING_MEMO_FILE, memoUnreadWhy, readClosingMemo } from "./closing-memo";
import { fileAt, lineSubjects, uncommittedPaths, worktreeHead } from "./commit-reads";
import { withClosed } from "./plan-record";
import { type GivenBack, stillOwed } from "./given-back";
import { recordRespelling, respelledOver } from "./machine-paths";
import { type MemoStop, stageRowsStop } from "./memo-hold";
import type { CommitKeeper } from "./stage-commit-kept";
import { respellNamed, respelledHead } from "./respelled-records";
import { insideSays } from "./submodule-loose";
import { commitPaths, standsAt } from "./worktree-stands";

/** Where a work item's records are written: its worktree, the branch the worktree is on, and the work item's directory, a folder of the worktree; and the bounds of each commit made there (`worktree-stands.ts#commitPaths`), the default limit and no signal where none are given. */
export interface Place {
  worktree: string;
  branch: string;
  directory: string;
  bounds?: CommitBounds;
  /** A change of the work item's record of decisions that the stage's commit carries: the steps its answer left for the person, those that keep what it met outside the work item among them, the questions it asked, the marks of each `.env` file and each file another program runs that differs after it, and the one of its unsigned commits (`daemon-chain-stage.ts#ChainStageSubject.runStage`). */
  left?: LeftChange | null;
  /** The records a commit of the stage's own session changed, with what the head is given back of each, which the next commit made at the place holds (`given-back.ts`), as they stand when it is made. The daemon's chain gives them (`daemon-chain-stage.ts#ChainStageSubject.placeOf`), and the chain command, which runs no session of a role, gives none. */
  back?: () => readonly GivenBack[];
  /** Whether the worktree stood elsewhere than on the branch when the stage's session ended, so nothing of the session was put back there and no commit of the stage is made now, though the worktree is back on the branch by then (`daemon-chain-stage.ts#ChainStageSubject.putsBack`). */
  away?: () => boolean;
  /** What keeps the stage's commit until it stands (`stage-commit-kept.ts`): the daemon's chain gives one for a stage whose commit its next run can finish, and the chain command gives none. */
  keep?: CommitKeeper;
  /**
   * The commit a crafter's stage started from, where the head its order was
   * read at is not that commit: the chain command reads the order after the
   * pass, at the head the pass left (`chain-command-stages.ts#passPlaceOf`).
   */
  started?: string;
}

/** The commits a crafter stage's record commit reads the closing memo at: those the branch held it at where the worktree holds none (`held`), and the one the stage started from, whose closed rows are not held (`started`). */
export interface MemoReads {
  held: readonly string[];
  started: string;
}

/** A change of the text of a work item's record of decisions. */
export type RecordChange = (text: string) => string;

/** What a stage's answer and its run leave in the record of decisions, as a change of its text. `owed` says that the stage stays owed once the commit stands (`StageRecords.owed`), and each step then says so (`stage-outcome.ts#stageChange`). */
export type LeftChange = (text: string, owed: boolean) => string;

/**
 * Runs what writes or commits in a worktree in its turn. The daemon gives its
 * queue of the worktree's commits, so a record's commit follows every commit
 * of a person's word that was asked for there. The chain command gives none,
 * and the act then runs at once: nothing else of its process commits.
 */
export type InTurn = <T>(act: () => Promise<T>) => Promise<T>;

export const AT_ONCE: InTurn = (act) => act();

/** What a stage's commit writes and names beside its files. */
export interface StageRecords {
  /** Writes what the commit holds. A stage whose commit is kept gives `texts` and `change` in its place, which the kept commit is made from before anything is written. */
  write?: () => void;
  /** Each file whose whole text Owlery gives, with that text. */
  texts?: readonly (readonly [file: string, text: string])[];
  /** The plan whose Status cell of the phase given is written with the head the commit is made on (`plan-record.ts#withClosed`), read in the worktree's turn: a build's. */
  cell?: { plan: string; phase: number };
  /** The change of the record of decisions the stage itself makes, before the place's `left`. */
  change?: RecordChange;
  /** Whether the stage stays owed once the commit stands: a build that asked and wrote no phase record, and a fix pass that left a finding open. */
  owed?: boolean;
  /** Runs once the texts and the record are written, before the commit. */
  written?: () => void;
  /** The sentence the stage fails or the chain stops with once the commit stands, which the kept commit names, or null or none where the chain goes on. */
  stops?: string | null;
  refused?: StageRefusals;
  trailers?: readonly string[];
  corrected?: true;
  memo?: MemoReads;
  /** Set where the stage's session may write: the commit then takes the folders of the person's machine out of each record of the directory the head holds (`commitSwept`). */
  swept?: true;
}

/** The stop of a stage whose commit was refused, or cut by the daemon's close, and stays kept for the chain's next start (`stage-commit-kept.ts`), so what Owlery wrote stays in the worktree and nothing of it is put back. */
export class CommitKept extends ChainStop {}

/** The first line of what an error says. */
export function firstWords(error: unknown): string {
  return (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";
}

/**
 * Keeps a stage's commit before its first write (`stage-commit-kept.ts`), and gives whether it did,
 * from the worktree as it stands: the branch's head, each text with the one that
 * stands, every path the commit names, the blocks the change adds to the
 * record of decisions and what it says became of each reversal, the subject,
 * the trailers and what follows. Where one of these cannot be read, or the run folder refuses
 * the file, nothing is kept, the log says why, and the stage commits as it
 * would with no keeper.
 */
async function keepCommit(place: Place, keep: CommitKeeper, commit: { files: readonly string[]; texts: () => (readonly [file: string, text: string])[]; cell?: StageRecords["cell"]; change: RecordChange | null; subject: string; trailers: string[]; stops: string | null; back: GivenBack[] }): Promise<boolean> {
  const { worktree, branch, directory } = place;
  const path = (file: string): string => relative(worktree, file).split("\\").join("/");
  try {
    const head = (await branchHead(worktree, branch)) ?? (await worktreeHead(worktree));
    const record = join(directory, RECORD_FILE);
    const texts = commit.texts().map(([file, after]) => ({ path: path(file), before: repositoryFileText(file), after }));
    const changed = commit.change === null ? { before: null, after: "" } : changedRecord(directory, commit.change);
    const named = [...commit.files, ...(commit.change !== null || existsSync(record) ? [record] : [])].map(path);
    keep.keep({
      directory: path(directory),
      head,
      texts,
      paths: [...new Set([...named, ...texts.map((text) => text.path)])],
      cell: commit.cell === undefined ? null : { path: path(commit.cell.plan), phase: commit.cell.phase },
      blocks: addedBlocks(changed.before ?? "", changed.after),
      reversals: reversalsSaid(changed.before ?? "", changed.after),
      subject: commit.subject,
      trailers: commit.trailers,
      refused: null,
      then: { asks: null, stops: commit.stops },
      ...(commit.back.length === 0 ? {} : { back: commit.back }),
    });
    return true;
  } catch (error) {
    console.error(`the commit "${commit.subject}" in ${worktree} is not kept until it stands, so an end of the daemon meanwhile runs its stage again: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

/**
 * Makes one commit of a chain in a work item's worktree: it runs `write` and
 * writes each of `texts` and the plan's Status cell `cell` names,
 * applies the stage's `change` and the place's `left` to the record of decisions, written into the
 * file only where they change it, runs `written`, appends one row to `trail/refusals.md` for each call the stage's role's
 * rule refused (`chain/answers.ts#refusalsText`), then commits the files given,
 * each a file of the work item's directory, with the work item's record of
 * decisions and its refusals where each stands, and, where the stage gives
 * `corrected`, each record the crafter's definition gives a pass to write
 * that no commit holds, `gaps.md`, `changelog.md`, the files of `frame/` and
 * the files of `screenshots/` (`shot-links.ts#SHOTS_FOLDER`), the records and
 * the shots a crafter's pass corrected or took again and left, together and nothing else
 * (`worktree-stands.ts#commitPaths`, and `commitSwept` where the stage gives
 * `swept`) under the place's bounds, with the subject given, the trailer
 * `AICD-Routing:` that names the directory, and below it each trailer the
 * stage gives. What it writes names no folder of the person's machine
 * (`machine-paths.ts`), and what is kept of it neither. Where the record it carries owes the row of an answer of the
 * person's to a framer's question of the batch, the commit first writes the
 * row and carries the frame's `questions.md` too (`frame-answers.ts#writeFrameAnswers`). Each
 * record a commit of the stage's session changed, and that the head still
 * holds as that commit left it, is given back in the same commit
 * (`Place.back`). Where the stage gives
 * `memo`, the commits `memoStops` reads the memo at, it first reads the
 * work item's closing memo, and where the memo or a row of it stops the
 * commit it throws a `ChainStop` with that sentence and writes nothing. It
 * throws a `ChainStop` with what a write refused, or with
 * git's first words where the commit failed, a signing program's refusal among them:
 * the files then stand written and not committed. Where the place gives a
 * keeper, the commit is kept before the first write (`keepCommit`) and let
 * go once it stands, so the chain's next run finishes one the daemon's end
 * cut (`cut-commit.ts#finishCut`). A kept commit that a write or git
 * refused, or that the daemon's close cut, stays kept, marked with the
 * refusal where it was one, and the throw is a `CommitKept`, whose sentence
 * says that the chain's next start makes the commit again. So does one kept
 * while the bounds hold every git off the worktree (`CommitBounds.holds`), with
 * no file written and no mark, since nothing refused the commit itself. The
 * same holds while the worktree stands on another branch or on none, as in the
 * middle of a rebase, and where it did as the stage's session ended
 * (`Place.away`): a record written there would hold back the person's own way
 * to the branch. With no keeper the throw is then a `ChainStop` that says that
 * nothing was written.
 */
export function commitRecords(place: Place, files: readonly [string, ...string[]], subject: string, stage: StageRecords = {}, inTurn: InTurn = AT_ONCE): Promise<void> {
  const { worktree, branch, directory, bounds, keep, left } = place;
  return inTurn(async () => {
    const record = join(directory, RECORD_FILE);
    const refusals = join(directory, REFUSALS_FILE);
    if (stage.memo !== undefined) {
      const stops = await memoStops(worktree, directory, stage.memo);
      if (stops !== null) throw new ChainStop(`${stops.why}. ${holdsUntil(stops.until)}`);
    }
    // The records the crafter's definition gives a pass to write (`role-bundle/agents/crafter.md` *Job*): `gaps.md`, `changelog.md`, the frame's three files and its keep files, and the shots of the work item's `screenshots/` folder that the pass took again. Any other path of the directory stays uncommitted, a draft the next crafter stage is handed.
    const inside = relative(worktree, directory).split("\\").join("/");
    const passWrites = (path: string): boolean => [`${inside}/${CLOSING_MEMO_FILE}`, `${inside}/changelog.md`].includes(path) || inFolder(path, `${inside}/${FRAME_FOLDER}`) || inFolder(path, `${inside}/${SHOTS_FOLDER}`);
    const corrected = stage.corrected === true ? (await uncommittedPaths(worktree)).filter(passWrites).map((path) => join(worktree, path)) : [];
    const trailers: [string, ...string[]] = [`${ROUTING_TRAILER}: ${basename(directory)}`, ...(stage.trailers ?? [])];
    const { change: changes, refused } = stage;
    // Each text in the spelling its commit gives it (`worktree-stands.ts#commitPaths`), so what is kept of the commit is what the head then holds.
    const respell = recordRespelling(worktree);
    const overHead = async (file: string, text: string): Promise<string | null> => (stage.swept === true || respell(text) === text ? null : fileAt(worktree, "HEAD", relative(worktree, file).split("\\").join("/")));
    const recordHeld = await overHead(record, textOrNone(record));
    const change: RecordChange | null = changes === undefined && !left ? null : (text) => {
      const changed = changes?.(text) ?? text;
      return respelledOver(left?.(changed, stage.owed === true) ?? changed, recordHeld, respell);
    };
    const given = [...(stage.texts ?? []), ...(stage.cell === undefined ? [] : [closedPlan(stage.cell, await worktreeHead(worktree))])];
    const whole = await Promise.all(given.map(async ([file, text]) => [file, respelledOver(text, await overHead(file, text), respell)] as const));
    const texts = (): (readonly [file: string, text: string])[] => [...whole, ...(refused === undefined || refused.calls.length === 0 ? [] : [[refusals, respell(refusalsText(repositoryFileText(refusals), basename(directory), refused))] as const])];
    const gives = place.back?.() ?? [];
    // A branch git does not name, as one renamed meanwhile, owes them all: the commit reads them again.
    const back = await stillOwed(worktree, gives, `refs/heads/${branch}`).catch(() => [...gives]);
    const kept = keep !== undefined && (await keepCommit(place, keep, { files: [...files, ...(existsSync(refusals) ? [refusals] : []), ...corrected], texts, cell: stage.cell, change, subject, trailers, stops: stage.stops ?? null, back }));
    const refuses = (says: string, why: string): never => {
      if (!kept) throw new ChainStop(says);
      keep.refused(why);
      throw new CommitKept(commitAgainSays(says));
    };
    // The commit's `git add` can enter a repository the stage planted, so the commit waits until the person starts the chain again.
    const held = kept ? ((await bounds?.holds?.(worktree)) ?? null) : null;
    if (held !== null) throw new CommitKept(commitAgainSays(`${relative(worktree, files[0])} is not committed while a repository Owlery has no record of stands in the worktree`));
    // Asked after every other wait, right before the first write.
    const stands = await standsAt(worktree);
    if (place.away?.() === true || (stands !== null && stands.full !== `refs/heads/${branch}`)) {
      const says = `${relative(worktree, files[0])} was not written, since the worktree was not on the branch ${branch}`;
      throw kept ? new CommitKept(commitAgainSays(says)) : new ChainStop(says);
    }
    let framed: string[] = [];
    try {
      stage.write?.();
      for (const [file, text] of whole) writeRecordFile(worktree, file, text);
      if (change !== null) {
        const changed = changedRecord(directory, change);
        if (changed.after !== changed.before) writeRecordFile(worktree, record, changed.after);
      }
      stage.written?.();
      for (const [file, text] of texts().slice(whole.length)) writeRecordFile(worktree, file, text);
      // An answer of the person's to a framer's question that the record carries owes its row of the frame's `questions.md`, which the commit then carries too (`frame-answers.ts#writeFrameAnswers`), as the commit of the person's words does.
      if (await writeFrameAnswers(worktree, directory, Date.now())) framed = [join(directory, FRAME_FOLDER, QUESTIONS_FILE)];
    } catch (error) {
      refuses(error instanceof Error ? error.message : String(error), firstWords(error));
    }
    const [first, ...others] = [...new Set([...files, ...[record, refusals].filter((file) => existsSync(file)), ...framed, ...corrected])].map((file) => relative(worktree, file));
    try {
      if (stage.swept === true) await commitSwept(place, [first ?? "", ...others], subject, trailers, back);
      else await commitPaths(worktree, branch, [first ?? "", ...others], subject, trailers, bounds, back);
      keep?.drop();
    } catch (error) {
      const said = firstWords(error);
      refuses(`${relative(worktree, files[0])} was written and not committed: ${said}`, said);
    }
  });
}

/** The text of a record, or the empty text where none stands or none can be read, which the write then says. */
function textOrNone(file: string): string {
  try {
    return repositoryFileText(file) ?? "";
  } catch {
    return "";
  }
}

/**
 * Commits as `worktree-stands.ts#commitPaths` does, after a stage whose
 * session may write, so that no text file of the work item's directory names
 * a folder of the person's machine at the head (#2163): each path given is
 * first written whole by the rule, and the commit gives the head each other
 * file it holds there, one the session committed itself among them, with its
 * text by the rule (`respelled-records.ts#respelledHead`). The worktree's own
 * text of such a file is written once the commit stands, so a commit that is
 * refused leaves no change there that a later stage would take for a draft.
 */
export async function commitSwept({ worktree, branch, directory, bounds = {} }: Place, named: readonly string[], subject: string, trailers: readonly [string, ...string[]], back: readonly GivenBack[] = []): Promise<void> {
  await respellNamed(worktree, named, null);
  const gives = await respelledHead(worktree, relative(worktree, directory).split("\\").join("/"), back);
  await commitPaths(worktree, branch, named, subject, trailers, bounds, gives);
  await respellNamed(worktree, gives.map(({ path }) => path), null).catch((error: unknown) => {
    console.error(`a record of ${worktree} still names a folder of the machine beside its commit: ${firstWords(error)}`);
  });
}

/** The plan's file with its text, the Status cell of the phase closed by the head given. It throws a `ChainStop` with the reader's words where the plan does not take it. */
function closedPlan({ plan, phase }: NonNullable<StageRecords["cell"]>, head: string): readonly [file: string, text: string] {
  try {
    return [plan, withClosed(repositoryFileText(plan) ?? "", phase, head)];
  } catch (error) {
    throw new ChainStop(error instanceof Error ? error.message : String(error));
  }
}

/** What ends the stop over a memo that does not read or was removed (`memo-hold.ts#MemoStop`). */
const READS = "the memo reads";

/** What a stop over the closing memo says after the memo's sentence (`commitRecords`), from what ends the stop. */
export const holdsUntil = (until: string): string => `Owlery commits the stage's record only once ${until}`;

/** `holdsUntil` of a memo that does not read or was removed. */
export const MEMO_HOLDS = holdsUntil(READS);

/**
 * Why the work item's closing memo stops the record commit of a stage a
 * crafter ran, as a sentence that names the memo's path from the worktree's
 * top and what ends the stop, or null where it does not (docs/architecture.md, "Records are
 * committed to the repository"). The memo is `gaps.md` of the directory as
 * the worktree holds it, read once (`repository-file.ts#repositoryFileText`)
 * with the settle's reader (`closing-memo.ts#readClosingMemo`). It stops the
 * commit where it cannot be read as a plain file, with why; where it reads as
 * the form before this one, as a memo that does not read or as one with no
 * block, with why (`closing-memo.ts#memoUnreadWhy`); and where the
 * worktree holds none and the branch held it, as a memo removed. The branch
 * held it where one of the commits in `held` holds it, the commit the head
 * last shared with the chain's base, for a build, or the round's target, the batch's head or the failure's head for
 * a pass, and the head the stage started from, or where a commit on the line from one of them to the
 * worktree's head holds it (`commit-reads.ts#lineSubjects`), so a memo a
 * commit of an earlier stage of the same phase or pass removed is read as
 * removed, whatever head the next stage starts from. Each commit of `held`
 * is read before its line, the line newest first, and a commit the
 * repository does not hold holds no memo and no line. A memo of rows stops
 * the commit where one of them is held at the worktree's head
 * (`memo-hold.ts#stageRowsStop`): an open row that says no kind, a row
 * closed since the commit `started` that does not say what closed it, and
 * either with a coordinate that does not resolve. A memo whose rows are
 * none of these, one of `unverified: none`, and no memo where none of those
 * commits holds one, stop nothing. It writes nothing.
 */
export async function memoStops(worktree: string, directory: string, { held, started }: MemoReads): Promise<MemoStop | null> {
  const file = join(directory, CLOSING_MEMO_FILE);
  const path = relative(worktree, file).split("\\").join("/");
  let text: string | null;
  try {
    text = repositoryFileText(file);
  } catch (error) {
    return { why: `the closing memo ${path} cannot be read: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`, until: READS };
  }
  if (text === null) {
    const read = new Set<string>();
    for (const from of new Set(held)) {
      const line = await lineSubjects(worktree, from, "HEAD").catch(() => []);
      for (const commit of [from, ...line.map(({ commit }) => commit)]) {
        if (read.has(commit)) continue;
        read.add(commit);
        if ((await fileAt(worktree, commit, path)) !== null) return { why: `the closing memo ${path} was removed: the branch held it at ${commit.slice(0, 7)}, and the worktree holds none; a row of the memo is closed by its \`state:\` line, never by removing the memo`, until: READS };
      }
    }
    return null;
  }
  const reading = readClosingMemo(text);
  if (reading.is === "rows") return stageRowsStop({ worktree, directory, head: await worktreeHead(worktree) }, reading.rows, started);
  const why = memoUnreadWhy(reading);
  return why === null ? null : { why: `the closing memo ${path} does not read: ${why}`, until: READS };
}

/** Why a stage's commit refuses the worktree over the changes no commit holds at `loose`, at least one, which stand outside `where`: the first of them, how many more there are, and what ends it where the first stands inside a submodule (`submodule-loose.ts#insideSays`), with no full stop at its end, as a `ChainStop` has none. */
export async function outsideSays(worktree: string, where: string, loose: readonly string[]): Promise<string> {
  const [first = "", ...more] = loose;
  const ends = (await insideSays(worktree, first)).replace(/\.$/u, "");
  return `the worktree holds a change no commit holds outside ${where}, at ${first}${more.length > 0 ? ` and ${String(more.length)} more` : ""}${ends === "" ? "" : `.${ends}`}`;
}

/** Throws a `ChainStop` where the worktree holds a change no commit holds, or an untracked file, outside the work item's directory (`outsideSays`). */
export async function noChangeOutside(worktree: string, directory: string): Promise<void> {
  const inside = relative(worktree, directory);
  const loose = (await uncommittedPaths(worktree)).filter((path) => !inFolder(path, inside));
  if (loose.length > 0) throw new ChainStop(await outsideSays(worktree, "the work item's directory", loose));
}

/** Why a broad gate cannot run on the worktree as the head's tree, as the second half of a sentence, or null where it can: the worktree holds a change no commit holds, or an untracked file, outside the work item's directory. */
export async function looseOutside(worktree: string, directory: string): Promise<string | null> {
  try {
    await noChangeOutside(worktree, directory);
    return null;
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return error.message;
  }
}
