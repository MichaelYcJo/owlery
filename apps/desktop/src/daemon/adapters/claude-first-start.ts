// Claude Code's first-start mark: the key of a config folder's state file,
// its `.claude.json`, that says the person finished the CLI's first-start
// screens, the theme and the security notes. `claude auth login` leaves an
// account folder's state file without it, so the first interactive `claude`
// under the folder draws both screens before any session, and a pane the
// daemon started for a run left to itself waits there (#641). The person
// answered those screens once under their own login, so the furnishing
// carries that one answer into an account folder Owlery made, and nothing
// else of either file (docs/architecture.md, "Authentication of the Claude
// adapter"). The file stays the account's own and Claude Code's to write:
// Owlery adds the key only to a file that stands and parses, and replaces
// the file by one rename after a second look at it.
import { chmodSync, lstatSync, readFileSync, renameSync, rmSync, writeFileSync, type Stats } from "node:fs";
import { dirname, join } from "node:path";

/** The name of the file Claude Code keeps a config folder's state in: the login, the folders trusted, the notices seen and the first-start mark. */
export const STATE_FILE = ".claude.json";

/** The key of a state file that, set to true, says the first-start screens were finished (read in the executable of Claude Code 2.1.334, and probed on 2.1.330 and 2.1.334). */
export const FIRST_START_MARK = "hasCompletedOnboarding";

/** The name, in the account folder, of the file the mark is written to before the rename puts it in place. One name, so a write the daemon's end cut short leaves at most one such file, which the next write replaces. */
export const PARTIAL_NAME = `${STATE_FILE}.owlery-first-start`;

/**
 * Where the state file of the folder Claude Code reads stands:
 * `.claude.json` of the folder `CLAUDE_CONFIG_DIR` names, and of the home
 * where it names none, not of the home's `.claude` (Claude Code's page on
 * the `.claude` directory, read 2026-12-02, and probed the same day).
 */
export function stateFileOf(namedFolder: string | null, home: string): string {
  return join(namedFolder ?? home, STATE_FILE);
}

/** Why the furnishing wrote no mark, by the first condition of #641's design H1 that failed. */
export type Unwritten =
  /** The person's own config folder is not known yet. */
  | "unknown"
  /** The person's own state file is absent, unreadable, no JSON object, or holds no mark set to true. */
  | "own unmarked"
  /** The account folder holds no state file. */
  | "no state file"
  /** The account folder's state file is a link or a folder. */
  | "not a file"
  /** The account folder's state file could not be read. */
  | "unreadable"
  /** The account folder's state file is no JSON object. */
  | "no object"
  /** The account folder's state file holds the mark already. */
  | "marked"
  /** The account folder's state file changed after it was read. */
  | "changed"
  /** The account folder could not be written. */
  | "unwritable";

/** What the furnishing did with the mark. */
export type FirstStart = { written: true } | { written: false; because: Unwritten };

/** The write the mark asks for: the account's state file, how it stood when it was read, and the text that replaces it. */
export interface MarkWrite {
  file: string;
  read: Stats;
  text: string;
}

/** The JSON object `text` holds, or null where it holds none. */
function objectIn(text: string): Record<string, unknown> | null {
  try {
    const parsed: unknown = JSON.parse(text);
    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Whether a state file parses as a JSON object whose mark is true. No other key of it is read. */
function holdsMark(stateFile: string): boolean {
  let text: string;
  try {
    text = readFileSync(stateFile, "utf8");
  } catch {
    return false;
  }
  return objectIn(text)?.[FIRST_START_MARK] === true;
}

/**
 * Reads whether the account folder's state file takes the mark from the
 * person's own state file, `ownStateFile`, which is null while the person's
 * own folder is not known, and answers with the write it takes or why it
 * takes none. It writes nothing.
 */
export function planFirstStart(accountDir: string, ownStateFile: string | null): { write: MarkWrite; because?: undefined } | { write?: undefined; because: Unwritten } {
  if (ownStateFile === null) return { because: "unknown" };
  if (!holdsMark(ownStateFile)) return { because: "own unmarked" };
  const file = join(accountDir, STATE_FILE);
  let read: Stats;
  try {
    read = lstatSync(file);
  } catch {
    return { because: "no state file" };
  }
  if (!read.isFile()) return { because: "not a file" };
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return { because: "unreadable" };
  }
  const state = objectIn(text);
  if (state === null) return { because: "no object" };
  if (state[FIRST_START_MARK] === true) return { because: "marked" };
  // Every other key with the value it had, laid out as Claude Code lays the file out.
  return { write: { file, read, text: JSON.stringify({ ...state, [FIRST_START_MARK]: true }, null, 2) } };
}

/** Whether something still stands at the file's path with the size and the modification time the file was read with. The rename replaces what stands there, a link among it, and writes through nothing. */
function unchanged(file: string, read: Stats): boolean {
  try {
    const now = lstatSync(file);
    return now.size === read.size && now.mtimeMs === read.mtimeMs;
  } catch {
    return false;
  }
}

/**
 * Writes the text whole to `PARTIAL_NAME` beside the state file, with the
 * state file's mode, and puts it in place by one rename, so Claude Code never
 * reads a part of a file. Whatever stood by that name is removed first, and
 * the new file is made only where nothing stands by it, so nothing is written
 * through a link. Where the state file's size or modification time is no
 * longer what was read, it writes nothing; a write of Claude Code's that
 * lands after that look and before the rename is lost, a window the design
 * accepts. It throws nothing, and leaves no file of its own where it wrote
 * nothing.
 */
export function writeFirstStart(write: MarkWrite): FirstStart {
  const { file, read, text } = write;
  const partial = join(dirname(file), PARTIAL_NAME);
  const mode = read.mode & 0o7777;
  const drop = (): void => {
    try {
      rmSync(partial, { force: true });
    } catch {
      // A file that cannot be removed is the one the next write removes first.
    }
  };
  try {
    rmSync(partial, { force: true });
    writeFileSync(partial, text, { flag: "wx", mode });
    // The mode as the state file has it, which the system's mask may have narrowed at the write.
    chmodSync(partial, mode);
    if (!unchanged(file, read)) {
      drop();
      return { written: false, because: "changed" };
    }
    renameSync(partial, file);
    return { written: true };
  } catch {
    drop();
    return { written: false, because: "unwritable" };
  }
}

/**
 * Sets the mark in the state file of `accountDir`, a folder Owlery made,
 * where the person's own state file holds it and the account's stands as a
 * file, parses as a JSON object and lacks it (#641's design H1). It reads no
 * key of the person's file but the mark, writes nothing outside the folder,
 * makes no state file, and throws nothing: where it writes nothing, the
 * next furnishing reads again.
 */
export function carryFirstStart(accountDir: string, ownStateFile: string | null): FirstStart {
  const plan = planFirstStart(accountDir, ownStateFile);
  return plan.write === undefined ? { written: false, because: plan.because } : writeFirstStart(plan.write);
}
