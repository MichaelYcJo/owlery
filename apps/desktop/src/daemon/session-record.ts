// What a stage's session of the daemon's chain did to the records that no
// role writes at that stage (#2037, H2): which records those are
// (`stageRecords`), the text Owlery holds of each while the session runs, what
// the session left otherwise, the put-back of Owlery's text and the decision
// that tells the person (`HeldRecords`). A record is a file of the work
// item's directory, and its bytes carry no writer, so the module knows a
// session's change by what is no write of Owlery's (`record-writer.ts#onRecordWrite`)
// and came about between the session's start and its end.
//
// The daemon's chain holds the records around each session
// (`daemon-chain-stage.ts#ChainStageSubject.runStage`). The text a put-back
// takes out of the worktree is kept in the run folder
// (`taken-back-copies.ts`), which no session reaches. What the session changed
// in a commit of its own is read against the same texts, and given back by
// Owlery's next commit (`session-commits.ts`). The module runs no session and no
// git, and it makes no commit.
import { type Stats, lstatSync, readdirSync } from "node:fs";
import { join, posix, relative } from "node:path";
import type { ChainStageKind } from "../shared/protocol-chain";
import { FRAME_FILES, FRAME_FOLDER, PHASES_FOLDER, phaseFile } from "./chain/record-names";
import { type DiffersSays, listedWords, stageDiffers } from "./chain/says";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { type BlockChange, type BlockIs, recordChange } from "./decision-record-text";
import { INSPECTION_FILE } from "./inspection-records";
import { ISSUE_FILE } from "./issue-record";
import { type RecordWrite, onRecordWrite, removeRecordFile, writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
import type { CommitEdit, HeldTexts } from "./session-commits";
import type { LocalDecision } from "./stage-outcome";
import { type KeptCopy, copiedFile, keepCopy, pathSaid, removeCopy } from "./taken-back-copies";

/** The folder of a work item's directory whose every file is a record: the phases', the rounds', the merges' and the passes' records, the broad gate's runs and the refused calls. */
const TRAIL_FOLDER = "trail";

/** The records no role writes at a stage, each path as git spells it from the worktree's top. */
export interface StageRecords {
  /** The work item's directory. */
  directory: string;
  /** Each record that stands at one path. */
  files: string[];
  /** The folder whose every file is a record. */
  folder: string;
  /** What is no such record at this stage: what its role writes. */
  less: string[];
}

/**
 * The records of a work item's directory that no role writes at a stage:
 * `routing.md`, `issue.md`, `decisions.md`, `inspection.md` and each file
 * under `trail/`, less the phase's own record at a build, and the frame's
 * three files where the stage is neither a frame nor a fix pass, whose roles
 * write them. A pass on a merge of the base resolves each path in conflict,
 * `resolves`, a record among them, so none of those is one here: the worktree
 * holds git's conflict there, and no text of Owlery's.
 */
export function stageRecords(worktree: string, directory: string, kind: ChainStageKind, round: number, resolves: readonly string[] = []): StageRecords {
  const top = gitPath(relative(worktree, directory));
  const at = (...parts: string[]): string => posix.join(top, ...parts.map(gitPath));
  const frame = kind === "frame" || kind === "fix-pass" ? [] : FRAME_FILES.map((file) => at(FRAME_FOLDER, file));
  return {
    directory: top,
    files: [ROUTING_FILE, ISSUE_FILE, RECORD_FILE, INSPECTION_FILE].map((file) => at(file)).concat(frame),
    folder: at(TRAIL_FOLDER),
    less: [...(kind === "build" ? [at(PHASES_FOLDER, phaseFile(round))] : []), ...resolves],
  };
}

/** A path as git spells it. */
const gitPath = (path: string): string => path.split("\\").join("/");

/** What stands at a record's path: its text, or why Owlery reads none there, with a mark of what stands, which tells it from another. */
export type Stands = { text: string } | { unread: string; mark: string };

/** What stands at a path, a link as itself, or undefined where nothing does. */
function statOf(file: string): Stats | undefined {
  try {
    return lstatSync(file, { throwIfNoEntry: false });
  } catch (error) {
    // What stands above it is no folder, so nothing stands at the path.
    if ((error as NodeJS.ErrnoException).code === "ENOTDIR") return undefined;
    throw error;
  }
}

/** What stands at a record's path, or null where nothing does. It throws where the path cannot be asked. */
function standsAt(file: string): Stands | null {
  const stats = statOf(file);
  if (stats === undefined) return null;
  try {
    const text = repositoryFileText(file);
    return text === null ? null : { text };
  } catch (error) {
    // Git's or the system's own words can name the person's home, and the decision is committed.
    const code = (error as NodeJS.ErrnoException).code;
    return { unread: code === undefined ? (error as Error).message : `Owlery cannot read it: ${code}`, mark: [stats.mode, stats.ino, stats.size, stats.mtimeMs].join() };
  }
}

/** The path of each file, link or other thing under a path that is no folder, the path itself where a folder does not stand there, from the worktree's top. It follows no link. */
function pathsUnder(worktree: string, path: string): string[] {
  const stats = statOf(join(worktree, path));
  if (stats === undefined) return [];
  if (!stats.isDirectory()) return [path];
  return readdirSync(join(worktree, path)).flatMap((name) => pathsUnder(worktree, posix.join(path, name)));
}

/** Each record that stands, by its path. */
function recordsStanding(worktree: string, records: StageRecords): Map<string, Stands> {
  const standing = new Map<string, Stands>();
  for (const path of [...records.files, ...pathsUnder(worktree, records.folder)]) {
    if (records.less.includes(path)) continue;
    const stands = standsAt(join(worktree, path));
    if (stands !== null) standing.set(path, stands);
  }
  return standing;
}

const same = (one: Stands | undefined, other: Stands | undefined): boolean => JSON.stringify(one) === JSON.stringify(other);

/** One record a session left otherwise than Owlery holds it. */
export interface RecordEdit {
  /** Its path from the worktree's top. */
  path: string;
  held: Stands | undefined;
  stands: Stands | undefined;
}

/** What a put-back did: the edits it found in the worktree, what the session's own commits changed, which the stage's commit gives back (`session-commits.ts#committedEdits`), the copy of the text it took out of the worktree, null where none stood or none is kept, why Owlery's text does not stand again, or could not be read against what the session committed, null where neither is so, and whether nothing was put back since the worktree stood elsewhere than on the work item's branch. */
export interface PutBack {
  edits: RecordEdit[];
  commits: CommitEdit[];
  copy: KeptCopy | null;
  refused: string | null;
  elsewhere: boolean;
  /** Those of the session's commits' records that a commit made after the session had ended changed, which settles them: none where no such commit is known. */
  settled?: readonly string[];
}

/** What the look at the records after a session found in the worktree, as it stood right before Owlery wrote its text there: each edit, none where nothing differed, and the copy of what stood. */
export interface Looked {
  edits: RecordEdit[];
  copy: KeptCopy | null;
}

/** The texts of `HeldRecords` as a file keeps them (`session-texts-kept.ts`), so the next daemon goes on from them: what is held of each record, what stood at the session's start, each text Owlery held since, the records that stood otherwise as the daemon closed, null where no daemon read them then (`HeldRecords.closes`), and what the look after the session found, null until it was taken. */
export interface HeldState {
  held: [path: string, stands: Stands][];
  start: [path: string, stands: Stands][];
  since: [path: string, texts: string[]][];
  touched: string[] | null;
  looked: Looked | null;
}

/** How many times the copy is made again over a file that somebody still writes, before the put-back gives up. */
const COPY_TRIES = 5;

/**
 * The text Owlery holds of each record of a stage, from the start of the
 * stage's session (`hold`) to the put-back after it (`putBack`). Owlery's own
 * writes meanwhile, a press in the window among them, go into the held text
 * as `writeRecordFile` makes them: the text it wrote where the file stood as
 * held, and otherwise its change of the held text, so what the session wrote
 * beside it is no part of it. Where that change finds nothing of what it
 * changes in the held text, as a mark on a step the session forged, or where
 * the writer gave no change, the held text stays.
 *
 * `keeps` is given what is held at the session's start, after each of those
 * writes and with what the look after the session found, so a daemon that
 * ends leaves it to the next one, which gives it back as `kept`
 * (`cut-session-records.ts`), whose own writes are then held as before. Once a
 * look is kept, nothing that came about after it is the session's, so what is
 * put back again is each edit of it that still stands as the session left it,
 * and no other change.
 */
export class HeldRecords implements HeldTexts {
  private held: Map<string, Stands> | null = null;
  /** What stood of each record at the session's start, null where no session started, and each text Owlery held of it since, which stay once the records are held no more. */
  private start: Map<string, Stands> | null = null;
  private readonly since = new Map<string, string[]>();
  private touched: readonly string[] | null = null;
  private looked: Looked | null = null;
  private forgets: (() => void) | null = null;

  constructor(
    private readonly worktree: string,
    private readonly records: StageRecords,
    private readonly keeps: ((state: HeldState) => void) | null = null,
    kept: HeldState | null = null,
  ) {
    if (kept === null) return;
    [this.held, this.start, this.touched, this.looked] = [new Map(kept.held), new Map(kept.start), kept.touched, kept.looked];
    for (const [path, texts] of kept.since) this.since.set(path, texts);
    if (kept.looked === null) this.forgets = onRecordWrite((write) => this.writes(write));
  }

  /** Reads what stands of each record, and holds it. It throws what refused the read. */
  hold(): void {
    this.held = recordsStanding(this.worktree, this.records);
    this.start = new Map(this.held);
    this.looked = null;
    this.forgets = onRecordWrite((write) => this.writes(write));
    this.keep();
  }

  /** Hands what is held to `keeps`, and nothing where the records are held no more. */
  keep(): void {
    const { held, start, since, touched, looked } = this;
    if (held !== null && start !== null) this.keeps?.({ held: [...held], start: [...start], since: [...since], touched: touched === null ? null : [...touched], looked });
  }

  /**
   * Reads which records stand otherwise than held as the daemon closes, once
   * the session's process has ended, keeps their paths and holds the records
   * no more. A change of any other that a later look finds came about after the
   * session, so it is none of its edits. Where they cannot be read, none are
   * kept, and that look takes each change, as after a daemon that crashed.
   */
  closes(): void {
    try {
      this.touched = this.edits().map(({ path }) => path);
      this.keep();
    } catch {
      // The next daemon's look says why, where it cannot read them either.
    }
    this.release();
  }

  /** Has the look after the session kept before Owlery writes anything there. */
  private looks(looked: Looked): void {
    this.looked = looked;
    this.keep();
  }

  private holdsNow(path: string, text: string): void {
    this.held?.set(path, { text });
    this.since.set(path, [...this.wrote(path), text]);
    this.keep();
  }

  /** Holds a record as a commit made after the session had ended holds it, null for one it holds none of: that commit is none of the session's, so what it left is no edit. */
  holdsCommitted(path: string, text: string | null): void {
    if (text === null) this.held?.delete(path);
    else this.held?.set(path, { text });
  }

  /** Holds the records no more: a write of Owlery's from here on is told to nobody here. */
  release(): void {
    this.forgets?.();
    this.held = this.forgets = null;
  }

  /** Whether a session started and the records were held as it did. */
  get started(): boolean {
    return this.start !== null;
  }

  /** Whether a path is a record's, or stands in a folder put in a record's place, which is a change of that record. */
  isRecord(path: string): boolean {
    const { files, folder, less } = this.records;
    return !less.includes(path) && (files.some((file) => path === file || path.startsWith(`${file}/`)) || path.startsWith(`${folder}/`));
  }

  began(path: string): string | null | undefined {
    const stood = this.start?.get(path);
    return stood === undefined ? null : "text" in stood ? stood.text : undefined;
  }

  holds(path: string): string | null | undefined {
    return this.since.get(path)?.at(-1) ?? this.began(path);
  }

  wrote(path: string): readonly string[] {
    return this.since.get(path) ?? [];
  }

  private writes({ file, stood, text, change }: RecordWrite): void {
    const { held } = this;
    const path = gitPath(relative(this.worktree, file));
    if (held === null || !this.isRecord(path)) return;
    const own = held.get(path);
    if (own !== undefined && !("text" in own)) return;
    if ((own?.text ?? null) === stood) this.holdsNow(path, text);
    else if (change !== null) {
      try {
        this.holdsNow(path, change(own?.text ?? null));
      } catch {
        // The change finds nothing to change in the text Owlery holds, so the write was made on the session's own.
      }
    }
  }

  /** Whether a record stands otherwise than held, or cannot be asked. Where none does, that is kept, and the records are held no more. */
  differ(): boolean {
    let differs = true;
    try {
      differs = this.edits().length > 0;
    } catch {
      // The put-back reads them again and says why.
    }
    if (!differs) {
      this.looks({ edits: [], copy: null });
      this.release();
    }
    return differs;
  }

  /** Each record that stands otherwise than held, in the order of their paths, of those alone that did as the daemon before closed, where it read them (`closes`): none where nothing is held, as where no session started. */
  private edits(): RecordEdit[] {
    const { held } = this;
    if (held === null) return [];
    const standing = recordsStanding(this.worktree, this.records);
    return [...new Set([...held.keys(), ...standing.keys()])].filter((path) => this.touched?.includes(path) !== false).sort().flatMap((path) => (same(held.get(path), standing.get(path)) ? [] : [{ path, held: held.get(path), stands: standing.get(path) }]));
  }

  /**
   * Puts each record back as held and holds the records no more. What stands
   * of each such record is copied into `kept` first, the work item's folder of
   * copies (`taken-back-copies.ts#takenBackFolder`), and nothing is put back
   * where no copy can be made; with `kept` null, for a daemon with no run
   * folder, none is made. A copy that is no longer what stands is made again.
   * A record that stood before the session and could not be read has no text to
   * put back, and stays as the session left it. Nothing is put back and no copy
   * stays where `stands` says that the worktree is not on the work item's
   * branch, as after a person switched it or began a rebase: the files are then
   * another line's, and a record written among them would hold the way back. It
   * is asked after the last copy, right before the write, and the records are
   * read once more after it. What was found is kept right before the write
   * (`keeps`), and where such a look was kept, no other is taken:
   * what it found is given, and each edit of it that still stands is written
   * over, with no second copy. The caller holds the order the
   * person's word is written in (`daemon-word.ts#WordSubject.inWorktree`). It
   * throws nothing.
   */
  async putBack(kept: string | null, stands: () => Promise<boolean> = () => Promise.resolve(true)): Promise<Omit<PutBack, "commits">> {
    if (this.looked !== null) return this.putsAgain(this.looked, await stands());
    let edits: RecordEdit[] = [];
    let copy: KeptCopy | null = null;
    try {
      edits = this.edits();
      for (let tries = 1; ; tries += 1) {
        const files = kept === null ? [] : edits.filter(({ stands }) => stands !== undefined).flatMap(({ path }) => pathsUnder(this.worktree, path)).flatMap((path) => {
          const stats = statOf(join(this.worktree, path));
          return stats?.isFile() || stats?.isSymbolicLink() ? [{ path, link: stats.isSymbolicLink() }] : [];
        });
        if (kept !== null && files.length > 0) copy = await keepCopy(kept, this.worktree, { files, staged: [] });
        if (!(await stands())) {
          this.release();
          if (copy !== null) await removeCopy(copy);
          return { edits: [], copy: null, refused: null, elsewhere: true };
        }
        const now = this.edits();
        if (JSON.stringify(now) === JSON.stringify(edits)) break;
        if (tries === COPY_TRIES) throw new Error("somebody still writes there");
        if (copy !== null) await removeCopy(copy);
        [edits, copy] = [now, null];
      }
    } catch (error) {
      this.release();
      return { edits, copy: null, refused: `Owlery could not keep a copy of what stands there, so it put nothing back: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}`, elsewhere: false };
    }
    // Nothing waits from here on, so what is written over is what was copied.
    this.looks({ edits, copy });
    const refused = this.restore(edits);
    this.release();
    return { edits, copy, refused: refused.length === 0 ? null : refused.join("; "), elsewhere: false };
  }

  /** The put-back of a look that was kept, which a daemon may have ended in the middle of. */
  private putsAgain({ edits, copy }: Looked, here: boolean): Omit<PutBack, "commits"> {
    const refused: string[] = [];
    if (here) {
      for (const edit of edits) {
        try {
          if (same(standsAt(join(this.worktree, edit.path)) ?? undefined, edit.stands)) refused.push(...this.restore([edit]));
        } catch (error) {
          refused.push(error instanceof Error ? error.message : String(error));
        }
      }
    }
    this.release();
    return { edits, copy, refused: refused.length === 0 ? null : refused.join("; "), elsewhere: !here };
  }

  /** Writes Owlery's text of each edit, what stands in its way removed first, and gives why each that it could not was refused. */
  private restore(edits: readonly RecordEdit[]): string[] {
    const refused: string[] = [];
    const tries = (act: () => void): void => {
      try {
        act();
      } catch (error) {
        refused.push((error instanceof Error ? error.message : String(error)).replace(/\.+$/u, ""));
      }
    };
    const owed = edits.filter(({ held }) => held === undefined || "text" in held);
    for (const { path, held } of owed) {
      const file = join(this.worktree, path);
      if (held === undefined || statOf(file)?.isFile() === false) tries(() => removeRecordFile(this.worktree, file));
    }
    for (const { path, held } of owed) if (held !== undefined && "text" in held) tries(() => writeRecordFile(this.worktree, join(this.worktree, path), held.text));
    return refused;
  }
}

/** The most files and blocks the decision names, so a session that wrote thousands leaves a record that still reads. */
const NAMED = 20;

/** Each thing said, and how many more there are past `NAMED`. */
const saidUpTo = (said: readonly string[]): string => listedWords(said.length <= NAMED ? said : [...said.slice(0, NAMED), `${String(said.length - NAMED)} more`]);

const BLOCK_SAID: Record<BlockIs, string> = { step: "step", decision: "decision", question: "question", ask: "stage's question", batch: "the block of a batch with no question" };

const blockSaid = ({ is, id, became }: BlockChange): string => `${BLOCK_SAID[is]}${id === null ? "" : ` ${String(id)}`} ${became}`;

/** What became of one record in the worktree or in the session's commits, and what more there is to say of it: the blocks of `decisions.md`, or why it does not read. */
interface Became {
  became: "made" | "removed" | "changed";
  parts: string[];
}

/** What differs between two texts of the record of decisions: each block, and a change outside every block. */
function blocksSaid(before: string, after: string): string[] {
  const { blocks, outside } = recordChange(before, after);
  return [...blocks.map(blockSaid), ...(outside ? ["text outside every block"] : [])];
}

/** What became of one record in the worktree. */
function editBecame({ path, held, stands }: RecordEdit, directory: string): Became {
  const [before, after] = [held === undefined || "text" in held ? (held?.text ?? "") : null, stands === undefined || "text" in stands ? (stands?.text ?? "") : null];
  const parts = path === posix.join(directory, RECORD_FILE) && before !== null && after !== null ? blocksSaid(before, after) : [];
  if (stands !== undefined && "unread" in stands) parts.push(stands.unread);
  return { became: held === undefined ? "made" : stands === undefined ? "removed" : "changed", parts };
}

/** What became of one record in the session's commits. The blocks are read against the text of Owlery's that differs from the commit's in the fewest, so a word the person gave after the commit is told as no change of the session's. */
function commitBecame({ became, texts }: CommitEdit): Became {
  const [parts = []] = texts === null ? [] : texts.before.map((before) => blocksSaid(before ?? "", texts.after)).sort((one, other) => one.length - other.length);
  return { became, parts };
}

const partsSaid = (parts: readonly string[]): string => (parts.length === 0 ? "" : ` (${saidUpTo(parts)})`);

/** What became of each record a session left otherwise than Owlery holds it, by its path from the work item's directory, in the order of the paths: in the worktree, in a commit of the stage, or in both, said once where the two are one change. */
function changesSaid({ edits, commits }: Pick<PutBack, "edits" | "commits">, directory: string): string[] {
  return changedPaths({ edits, commits }).map((path) => {
    const [edit, commit] = [edits.find((each) => each.path === path), commits.find((each) => each.path === path)];
    const [left, committed] = [edit === undefined ? null : editBecame(edit, directory), commit === undefined ? null : commitBecame(commit)];
    const name = pathSaid(posix.relative(directory, path));
    if (left !== null && JSON.stringify(left) === JSON.stringify(committed)) return `${name} ${left.became} in the worktree and in a commit of the stage${partsSaid(left.parts)}`;
    const said = [...(left === null ? [] : [`${left.became} in the worktree${partsSaid(left.parts)}`]), ...(committed === null ? [] : [`${committed.became} in a commit of the stage${partsSaid(committed.parts)}`])];
    return `${name} ${said.join(" and ")}`;
  });
}

/** The path of each record a session left otherwise than Owlery holds it, in the worktree or in a commit, each once and in their order. */
export const changedPaths = ({ edits, commits }: Pick<PutBack, "edits" | "commits">): string[] => [...new Set([...edits, ...commits].map(({ path }) => path))].sort();

export const RECORDS_GROUNDS = "Owlery read these records right before the stage's session started and once it had ended, in the worktree and at the branch's head, and left out what its own code wrote between the two reads, a press in the window among it. The reads do not tell the session from a person who wrote or committed by hand meanwhile, so a person who made the change makes it again.";
export const RECORDS_HEAVY = "These records say who decided what, and a text in one that Owlery did not write would pass for a decision of Owlery's or for the person's word.";

/** Where the copy of what a session left stands, by its path from the run folder: its one file, or the folder that holds each file. */
function copySaid(copy: KeptCopy, runDir: string): string {
  const [only, ...more] = copy.paths;
  const at = gitPath(relative(runDir, more.length === 0 && only !== undefined ? copiedFile(copy, only) : copiedFile(copy, "")));
  return `what stood there is kept in Owlery's run folder, at ${pathSaid(at)}${more.length === 0 ? "" : ", each file at its path from the worktree's top"}`;
}

/** How the decision on a session's records opens, from what differs, and its grounds. */
export interface RecordsSays {
  differs: DiffersSays;
  grounds: string;
}

/** `RecordsSays` of a stage that ended, by its name. */
export const endedSays = (stage: string): RecordsSays => ({ differs: stageDiffers(stage), grounds: RECORDS_GROUNDS });

/**
 * The decision of the kind `local` that tells the person what a stage's
 * session left in the records and what Owlery did about it (H1): each record
 * with what became of it, in the worktree, in a commit of the stage or in
 * both, in `decisions.md` each block by its kind and id and a change outside
 * every block, that Owlery put it back, or that a commit made after the session
 * settled it, or, where the worktree stood elsewhere,
 * that the commit of this decision gives it back at the head unless a later
 * commit settled it first, and where the text it took out of the
 * worktree stands, by its path from the run folder. The text of a commit is
 * kept nowhere else, since the commit holds it. It quotes none of either
 * text. None where the put-back found no change.
 */
export function recordsDecision({ edits, commits, copy, elsewhere, settled = [] }: Omit<PutBack, "refused">, directory: string, runDir: string | undefined, { differs, grounds }: RecordsSays, by: string): LocalDecision | null {
  const paths = changedPaths({ edits, commits });
  if (paths.length === 0) return null;
  const them = (count: number): string => (count === 1 ? "it" : "them");
  const unheld = edits.filter(({ held }) => held !== undefined && "unread" in held).map(({ path }) => pathSaid(posix.relative(directory, path)));
  const stays = paths.filter((path) => settled.includes(path) && edits.every((edit) => edit.path !== path)).map((path) => pathSaid(posix.relative(directory, path)));
  const back = paths.length - unheld.length - stays.length;
  const loose = commits.flatMap(({ path, loose: stood }) => (stood ? [pathSaid(posix.relative(directory, path))] : []));
  const said = [differs(saidUpTo(changesSaid({ edits, commits }, directory))), `no role writes ${them(paths.length)} at that stage`];
  if (elsewhere) said.push("the worktree was not on the work item's branch by then, so Owlery put nothing back into it, and the commit that holds this decision gives the branch's head back each record that no later commit changed");
  else if (back > 0) said.push(`Owlery put ${unheld.length + stays.length === 0 ? them(back) : "each other one"} back`);
  if (stays.length > 0) said.push(`a commit made after the stage's session had ended changed ${saidUpTo(stays)}, so Owlery leaves ${them(stays.length)} as that commit does`);
  if (unheld.length > 0) said.push(`Owlery could not read ${saidUpTo(unheld)} before the stage, so it leaves ${them(unheld.length)} as the stage did`);
  if (loose.length > 0) said.push(`the change of ${saidUpTo(loose)} that stood in the worktree before the stage with no commit stands in the worktree again`);
  if (copy !== null && runDir !== undefined) said.push(copySaid(copy, runDir));
  return { kind: "local", decided: `${said.join("; ")}.`, grounds, heavy: RECORDS_HEAVY, by };
}

/** Why a stage failed whose session left records that Owlery could not put back, or null where each stands again: which records, why, and what the person does. */
export function notPutBackSays({ edits, commits, copy, refused }: Omit<PutBack, "elsewhere">, directory: string, runDir: string | undefined): string | null {
  if (refused === null) return null;
  const changes = changesSaid({ edits, commits }, directory);
  const left = changes.length === 0 ? "Owlery could not read the work item's records after the session" : `the session left ${saidUpTo(changes)}, which no role writes at that stage, and Owlery did not put every one back`;
  const kept = copy === null || runDir === undefined ? "" : `; ${copySaid(copy, runDir)}`;
  return `${left}: ${refused}${kept}. Owlery committed nothing of the stage. Put the records right before you start the chain again: it stops while one of them holds a change no commit holds, and takes what the stage committed as it stands`;
}
