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
// (`taken-back-copies.ts`), which no session reaches. The module runs no
// session and no git, and it makes no commit.
import { type Stats, lstatSync, readdirSync } from "node:fs";
import { join, posix, relative } from "node:path";
import type { ChainStageKind } from "../shared/protocol-chain";
import { FRAME_FILES, FRAME_FOLDER, PHASES_FOLDER, phaseFile } from "./chain/record-names";
import { listedWords, stageDiffers } from "./chain/says";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { type BlockChange, type BlockIs, recordChange } from "./decision-record-text";
import { INSPECTION_FILE } from "./inspection-records";
import { ISSUE_FILE } from "./issue-record";
import { type RecordWrite, onRecordWrite, removeRecordFile, writeRecordFile } from "./record-writer";
import { repositoryFileText } from "./repository-file";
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
type Stands = { text: string } | { unread: string; mark: string };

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

/** What a put-back did: the edits it found, the copy of the text it took out of the worktree, null where none stood or none is kept, and why Owlery's text does not stand again, null where it does. */
export interface PutBack {
  edits: RecordEdit[];
  copy: KeptCopy | null;
  refused: string | null;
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
 */
export class HeldRecords {
  private held: Map<string, Stands> | null = null;
  private forgets: (() => void) | null = null;

  constructor(
    private readonly worktree: string,
    private readonly records: StageRecords,
  ) {}

  /** Reads what stands of each record, and holds it. It throws what refused the read. */
  hold(): void {
    this.held = recordsStanding(this.worktree, this.records);
    this.forgets = onRecordWrite((write) => this.wrote(write));
  }

  /** Holds the records no more: a write of Owlery's from here on is told to nobody here. */
  release(): void {
    this.forgets?.();
    this.held = this.forgets = null;
  }

  private wrote({ file, stood, text, change }: RecordWrite): void {
    const { held, records } = this;
    const path = gitPath(relative(this.worktree, file));
    if (held === null || records.less.includes(path) || !(records.files.includes(path) || path.startsWith(`${records.folder}/`))) return;
    const own = held.get(path);
    if (own !== undefined && !("text" in own)) return;
    if ((own?.text ?? null) === stood) held.set(path, { text });
    else if (change !== null) {
      try {
        held.set(path, { text: change(own?.text ?? null) });
      } catch {
        // The change finds nothing to change in the text Owlery holds, so the write was made on the session's own.
      }
    }
  }

  /** Whether a record stands otherwise than held, or cannot be asked. Where none does, the records are held no more. */
  differ(): boolean {
    let differs = true;
    try {
      differs = this.edits().length > 0;
    } catch {
      // The put-back reads them again and says why.
    }
    if (!differs) this.release();
    return differs;
  }

  /** Each record that stands otherwise than held, in the order of their paths: none where nothing is held, as where no session started. */
  private edits(): RecordEdit[] {
    const { held } = this;
    if (held === null) return [];
    const standing = recordsStanding(this.worktree, this.records);
    return [...new Set([...held.keys(), ...standing.keys()])].sort().flatMap((path) => (same(held.get(path), standing.get(path)) ? [] : [{ path, held: held.get(path), stands: standing.get(path) }]));
  }

  /**
   * Puts each record back as held and holds the records no more. What stands
   * of each such record is copied into `kept` first, the work item's folder of
   * copies (`taken-back-copies.ts#takenBackFolder`), and nothing is put back
   * where no copy can be made; with `kept` null, for a daemon with no run
   * folder, none is made. A copy that is no longer what stands is made again.
   * A record that stood before the session and could not be read has no text to
   * put back, and stays as the session left it. The caller holds the order the
   * person's word is written in (`daemon-word.ts#WordSubject.inWorktree`). It
   * throws nothing.
   */
  async putBack(kept: string | null): Promise<PutBack> {
    let edits: RecordEdit[] = [];
    let copy: KeptCopy | null = null;
    try {
      edits = this.edits();
      for (let tries = 1; kept !== null; tries += 1) {
        const files = edits.filter(({ stands }) => stands !== undefined).flatMap(({ path }) => pathsUnder(this.worktree, path)).flatMap((path) => {
          const stats = statOf(join(this.worktree, path));
          return stats?.isFile() || stats?.isSymbolicLink() ? [{ path, link: stats.isSymbolicLink() }] : [];
        });
        if (files.length === 0) break;
        copy = await keepCopy(kept, this.worktree, { files, staged: [] });
        const now = this.edits();
        if (JSON.stringify(now) === JSON.stringify(edits)) break;
        if (tries === COPY_TRIES) throw new Error("somebody still writes there");
        await removeCopy(copy);
        [edits, copy] = [now, null];
      }
    } catch (error) {
      this.release();
      return { edits, copy: null, refused: `Owlery could not keep a copy of what stands there, so it put nothing back: ${(error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "")}` };
    }
    // Nothing waits from here on, so what is written over is what was copied.
    const refused = this.restore(edits);
    this.release();
    return { edits, copy, refused: refused.length === 0 ? null : refused.join("; ") };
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

/** What became of one record in the worktree, by its path from the work item's directory. */
function editSaid({ path, held, stands }: RecordEdit, directory: string): string {
  const became = held === undefined ? "made" : stands === undefined ? "removed" : "changed";
  const [before, after] = [held === undefined || "text" in held ? (held?.text ?? "") : null, stands === undefined || "text" in stands ? (stands?.text ?? "") : null];
  const parts: string[] = [];
  if (path === posix.join(directory, RECORD_FILE) && before !== null && after !== null) {
    const { blocks, outside } = recordChange(before, after);
    parts.push(...blocks.map(blockSaid), ...(outside ? ["text outside every block"] : []));
  }
  if (stands !== undefined && "unread" in stands) parts.push(stands.unread);
  return `${pathSaid(posix.relative(directory, path))} ${became} in the worktree${parts.length === 0 ? "" : ` (${saidUpTo(parts)})`}`;
}

export const RECORDS_GROUNDS = "Owlery read these records right before the stage's session started and once it had ended, and left out what its own code wrote between the two reads, a press in the window among it. The reads do not tell the session from a person who wrote by hand meanwhile, so a person who made the change makes it again.";
export const RECORDS_HEAVY = "These records say who decided what, and a text in one that Owlery did not write would pass for a decision of Owlery's or for the person's word.";

/** Where the copy of what a session left stands, by its path from the run folder: its one file, or the folder that holds each file. */
function copySaid(copy: KeptCopy, runDir: string): string {
  const [only, ...more] = copy.paths;
  const at = gitPath(relative(runDir, more.length === 0 && only !== undefined ? copiedFile(copy, only) : copiedFile(copy, "")));
  return `what stood there is kept in Owlery's run folder, at ${pathSaid(at)}${more.length === 0 ? "" : ", each file at its path from the worktree's top"}`;
}

/**
 * The decision of the kind `local` that tells the person what a stage's
 * session left in the records and what Owlery did about it (H1): each record
 * with what became of it, in `decisions.md` each block by its kind and id and
 * a change outside every block, that Owlery put it back, and where the text
 * it took out stands, by its path from the run folder. It quotes none of that
 * text. None where the put-back found no edit.
 */
export function recordsDecision({ edits, copy }: Omit<PutBack, "refused">, directory: string, runDir: string | undefined, stage: string, by: string): LocalDecision | null {
  if (edits.length === 0) return null;
  const them = (count: number): string => (count === 1 ? "it" : "them");
  const unheld = edits.filter(({ held }) => held !== undefined && "unread" in held).map(({ path }) => pathSaid(posix.relative(directory, path)));
  const back = edits.length - unheld.length;
  const said = [stageDiffers(stage)(saidUpTo(edits.map((edit) => editSaid(edit, directory)))), `no role writes ${them(edits.length)} at that stage`];
  if (back > 0) said.push(`Owlery put ${unheld.length === 0 ? them(back) : "each other one"} back`);
  if (unheld.length > 0) said.push(`Owlery could not read ${saidUpTo(unheld)} before the stage, so it leaves ${them(unheld.length)} as the stage did`);
  if (copy !== null && runDir !== undefined) said.push(copySaid(copy, runDir));
  return { kind: "local", decided: `${said.join("; ")}.`, grounds: RECORDS_GROUNDS, heavy: RECORDS_HEAVY, by };
}

/** Why a stage failed whose session left records that Owlery could not put back, or null where each stands again: which records, why, and what the person does. */
export function notPutBackSays({ edits, copy, refused }: PutBack, directory: string, runDir: string | undefined): string | null {
  if (refused === null) return null;
  const left = edits.length === 0 ? "Owlery could not read the work item's records after the session" : `the session left ${saidUpTo(edits.map((edit) => editSaid(edit, directory)))}, which no role writes at that stage, and Owlery did not put every one back`;
  const kept = copy === null || runDir === undefined ? "" : `; ${copySaid(copy, runDir)}`;
  return `${left}: ${refused}${kept}. Owlery committed nothing of the stage. Put the records right before you start the chain again, since the chain then takes them as they stand`;
}
