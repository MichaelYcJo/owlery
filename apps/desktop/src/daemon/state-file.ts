// What the stores that import it share of a state file, a file of the
// daemon's run folder that the daemon reads back at its start and rewrites
// whole at a change (docs/architecture.md, "State lives in three places"). A
// file the store could not read holds something a person may still want, so the first
// write must not go over it: the module judges whether the file is unread,
// keeps an unread file aside, refuses each write over one it could not move,
// and gives the sentence the status line and the daemon's log say of it.
// Which JSON a store reads, and what it takes of a file it reads in part, is
// the store's own (`Reading`), and so is what it starts with.
import { randomInt } from "node:crypto";
import { lstatSync, readdirSync, readFileSync, renameSync } from "node:fs";
import { basename, join } from "node:path";
import { writeWholeFile } from "./whole-file";

/**
 * What a reading takes of a file: the value, or null where it takes nothing,
 * and whether the file is unread. A reading that refuses the JSON gives null
 * and `unread`. One that takes a part, such as the settings it knows beside
 * one it does not, or the counts of a list it refuses, gives that part and
 * `unread`, so the file is kept aside and what was taken holds.
 */
export interface Taken<T> {
  taken: T | null;
  unread: boolean;
}

/** A store's own reading of the JSON its file holds. */
export type Reading<T> = (json: unknown) => Taken<T>;

/** What became of a file that was unread at a store's start: its path, the path it was kept at, or null where it could not be moved, and whether the store's reading took a part of it. */
export interface Refused {
  refused: string;
  keptAs: string | null;
  partly: boolean;
}

/** An unread file with the text a person reads of it. */
export interface SetAside extends Refused {
  says: string;
}

/** A store's words for `asideSays`: what could not be read, what the daemon did in place of reading it, and what is not kept where the file could not be moved. */
export interface AsideWords {
  what: string;
  did: string;
  lost: string;
}

/** The text of an unread file in a store's words: where the file was kept and what the daemon did meanwhile, or, for a file that could not be moved, where it stands and what is not kept. */
export function asideSays({ what, did, lost }: AsideWords, { refused, keptAs }: Refused): string {
  return keptAs === null
    ? `Owlery could not read ${what} at ${refused}, nor move it aside. The file stays as it is, and ${lost} is kept once the daemon stops.`
    : `Owlery could not read ${what}, so it kept the file as ${keptAs} and ${did}. Nothing in that file was changed.`;
}

/** The text of an unread file of settings, of which a store takes each value it reads: `what` with "all of" before it where a part was taken, and what the daemon started with, those it could read or none. */
export function settingsSays({ what, lost }: Pick<AsideWords, "what" | "lost">, refused: Refused): string {
  return asideSays({ what: refused.partly ? `all of ${what}` : what, did: refused.partly ? "started with those it could read" : "started with none", lost }, refused);
}

/** What `ready` says of the files that were unread at the daemon's start, and of what waits for one of them, in the order given and joined by one space, or null where there is nothing to say. What has nothing to say gives null. */
export function storeNoticeOf(asides: readonly (Pick<SetAside, "says"> | null)[]): string | null {
  const says = asides.flatMap((aside) => (aside === null ? [] : [aside.says]));
  return says.length === 0 ? null : says.join(" ");
}

/** The lowest number `drawnNextId` gives. */
const DRAWN_FROM = 2 ** 40;

/** The first id of a list that counts its ids, where the file that held the count could not be read, so the ids that file gave are not known: a whole number drawn at random from 2^40 up to 2^47. A count from 1 does not reach it, and a given id counted on from one draw is a given one counted on from another by a chance of less than one in a hundred million million. A clock is no such number: one set back, or two starts in one second, would give an id twice. */
export const drawnNextId = (): number => randomInt(DRAWN_FROM, 2 ** 47);

/**
 * The next id of a list that counts its ids, above an id that something
 * beside the list still names: one more than an id a count from 1 gave, and
 * a draw more than one as high as a drawn id. Such an id was counted on from
 * a draw, and the ids next above it may be of a file that could not be read,
 * so one more would give one of them again. An id so high that a number
 * would not hold the sum exactly is passed by one.
 */
export function idAbove(id: number): number {
  const drawn = id + drawnNextId();
  return id >= DRAWN_FROM && Number.isSafeInteger(drawn) ? drawn : id + 1;
}

/** What the name of each file kept aside from `name`, `<stem>.json`, opens with. */
const keptPrefix = (name: string): string => `${basename(name, ".json")}-unread-`;

/** The path in `folder` an unread file `name`, `<stem>.json`, is kept at, for a store started at `time`: `<stem>-unread-<YYYYMMDDTHHMMSSZ>.json`, with `-2`, `-3` and on where a file or a folder stands at the name. */
function keptPath(folder: string, name: string, time: number): string {
  const stamp = new Date(time).toISOString().replace(/\.\d{3}Z$/, "Z").replace(/[-:]/g, "");
  for (let n = 1; ; n++) {
    const path = join(folder, `${keptPrefix(name)}${stamp}${n === 1 ? "" : `-${n}`}.json`);
    if (lstatSync(path, { throwIfNoEntry: false }) === undefined) return path;
  }
}

/**
 * Reads the file at `path` and moves, writes and says nothing, whatever the
 * file holds: the reading for a process that is not the daemon, and for a
 * store that reads its file again after its start. No file at the path gives
 * nothing taken and is not unread. A file whose read is refused with another
 * error, and one that holds no JSON, is unread with nothing taken, and any
 * other is as `reading` says.
 */
export function readStateFile<T>(path: string, reading: Reading<T>): Taken<T> {
  let text: string;
  try {
    text = readFileSync(path, "utf8");
  } catch (error) {
    return { taken: null, unread: (error as NodeJS.ErrnoException).code !== "ENOENT" };
  }
  let json: unknown;
  try {
    json = JSON.parse(text) as unknown;
  } catch {
    return { taken: null, unread: true };
  }
  return reading(json);
}

/**
 * One state file of the daemon, `name` in `folder`, which ends in `.json`. The store that
 * holds it calls `start` once, before any write; a store that knows no file
 * stands there may write with no start. Given no folder, it reads and writes
 * nothing, and the store lives in memory alone.
 */
export class StateFile {
  private file: string | undefined;
  private aside: SetAside | null = null;

  constructor(
    private readonly folder: string | undefined,
    private readonly name: string,
  ) {
    this.file = folder === undefined ? undefined : join(folder, name);
  }

  /** The path a write goes to, or undefined where no write reaches the disk: where no folder was given, and where the file was unread and could not be moved. */
  get path(): string | undefined {
    return this.file;
  }

  /**
   * Reads the file as the store starts, and gives what `reading` took of it,
   * or null where it took nothing or no file stands. An unread file is
   * renamed inside its folder (`keptPath`), at the time `now` gives, and
   * where the rename fails it stays as it stands and no write of this
   * instance reaches the disk. The daemon's log says each unread file in the
   * text `says` gives, which `setAside` then answers, with the error where
   * the rename failed.
   */
  start<T>(reading: Reading<T>, says: (refused: Refused) => string, now: () => number): T | null {
    if (this.folder === undefined || this.file === undefined) return null;
    const { taken, unread } = readStateFile(this.file, reading);
    if (!unread) return taken;
    const refused = this.file;
    const partly = taken !== null;
    let keptAs: string | null = null;
    let why = "";
    try {
      const path = keptPath(this.folder, this.name, now());
      renameSync(refused, path);
      keptAs = path;
    } catch (error) {
      this.file = undefined;
      why = ` The move failed: ${error instanceof Error ? error.message : String(error)}`;
    }
    const held: Refused = { refused, keptAs, partly };
    this.aside = { ...held, says: says(held) };
    console.error(`${this.aside.says}${why}`);
    return taken;
  }

  /** What became of the file where it was unread at the start, or null where it was read or none stood. */
  setAside(): SetAside | null {
    return this.aside;
  }

  /**
   * Whether a file of this name that could not be read still stands, so a
   * person may bring its content back: the one this start found unread, moved
   * or not, or one an earlier start kept aside, known by its name alone. A
   * folder that stands and is not listed is answered as holding one.
   */
  keptStands(): boolean {
    if (this.aside !== null) return true;
    if (this.folder === undefined) return false;
    try {
      return readdirSync(this.folder).some((name) => name.startsWith(keptPrefix(this.name)));
    } catch (error) {
      return (error as NodeJS.ErrnoException).code !== "ENOENT";
    }
  }

  /** The path of the file `keptStands` speaks of: the one this start found unread, or else the last by name of those kept aside before, or null where none stands or the folder is not listed. */
  keptAt(): string | null {
    if (this.aside !== null) return this.aside.keptAs ?? this.aside.refused;
    if (this.folder === undefined) return null;
    try {
      const last = readdirSync(this.folder).filter((name) => name.startsWith(keptPrefix(this.name))).sort().at(-1);
      return last === undefined ? null : join(this.folder, last);
    } catch {
      return null;
    }
  }

  /**
   * Writes the new file in place of one the start moved aside, where the
   * store took a part of that file, so what was taken outlives the daemon,
   * or where `always` is given, at a start too that found no file beside one
   * kept aside before. The store calls it once it holds what it
   * starts with. A write that fails throws nothing: the kept file is whole
   * either way, and the next change writes again.
   */
  renew(text: () => string, always = false): void {
    if (!(this.aside === null ? always && this.keptStands() : always || this.aside.partly)) return;
    try {
      this.write(text());
    } catch {
      // The next change throws what refuses it, as any change does.
    }
  }

  /** Writes `text` as the whole file, or nothing where `path` is undefined. A write that fails throws what refused it. */
  write(text: string): void {
    if (this.file !== undefined) writeWholeFile(this.file, text);
  }
}
