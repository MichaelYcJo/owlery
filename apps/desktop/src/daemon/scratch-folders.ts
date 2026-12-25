// The scratch folders of the headless sessions whose commands write in one
// (docs/architecture.md, "Agent adapters"): the making of a session's folder,
// its removal once the session's process has ended, and the look for the
// folders a daemon before this one left, as one that was killed or crashed
// leaves the folder of each session that ran, and for one whose removal
// failed. A folder goes by a look only where nothing is left to doubt, since
// a session at work loses its files with it: it stands directly in the
// `scratch/` of this daemon's own run folder, it is a folder of the person's
// own that no one else may read, as `make` makes one, and no link, its
// whole name is one that `make` gives, no session of this daemon was given
// it, every daemon before this one has ended
// (`run-folder-hold.ts#earlierEnded`), and no process of the machine names it
// in its command line, as a session that outlived its daemon does. Every
// other entry stays.
import { mkdirSync, mkdtempSync, realpathSync } from "node:fs";
import { lstat, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { type ReadProcesses, readProcesses } from "./gate-leftovers";

/** The folder of the run folder that holds a scratch folder for each headless session whose commands write in one, named by the session's id. */
const SCRATCH_FOLDER = "scratch";

/** The whole name of a scratch folder: the session's id, a hyphen and the six characters `mkdtemp` ends a name with. */
const SCRATCH_NAME = /^[1-9][0-9]*-[A-Za-z0-9]{6}$/u;

/** What the scratch folders read of the daemon. */
export interface ScratchOptions {
  /** The daemon's run folder. A daemon given none makes its scratch folders under the system's temporary folder and looks for none. */
  runDir?: string;
  /** Whether every daemon that ran on this run folder before this one has ended, asked at each look that found a folder. A daemon given none looks for no folder an earlier one left. */
  earlierEnded?: () => boolean;
  /** How the machine's processes are read; `gate-leftovers.ts#readProcesses`, which runs `/bin/ps`, when absent. */
  readProcesses?: ReadProcesses;
}

/** What an error says. */
const why = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export class ScratchFolders {
  /** The names of the folders this daemon's sessions were given, each until its removal ended, which no look touches. */
  private readonly given = new Set<string>();
  /** The names of the folders whose failed removal the log named, so a folder that cannot be removed is named once in the daemon's life. */
  private readonly named = new Set<string>();
  /** The look under way, and whether another was asked for meanwhile. */
  private looking: Promise<void> | null = null;
  private again = false;

  constructor(
    private readonly options: ScratchOptions,
    private readonly isClosed: () => boolean,
    private readonly log: (line: string) => void = console.error,
  ) {}

  /**
   * Makes a new, empty scratch folder for the headless session `id`,
   * readable by the person alone, and gives its real path: a folder of
   * `scratch/` of the run folder whose name opens with the id, or one under
   * the system's temporary folder where the daemon has no run folder. Its
   * name ends with characters of its own, because the ids count from 1 in
   * each daemon process, and a folder an earlier one left stays while a
   * session that outlived it still runs.
   */
  make(id: number): string {
    const { runDir } = this.options;
    if (runDir === undefined) return realpathSync.native(mkdtempSync(join(tmpdir(), "owlery-scratch-")));
    mkdirSync(join(runDir, SCRATCH_FOLDER), { recursive: true, mode: 0o700 });
    const made = realpathSync.native(mkdtempSync(join(runDir, SCRATCH_FOLDER, `${String(id)}-`)));
    this.given.add(basename(made));
    return made;
  }

  /** Removes a session's scratch folder, whose session's process has ended or never started. A folder that cannot be removed is named in the daemon's log, and a later look takes it. It never rejects. */
  async drop(folder: string): Promise<void> {
    await this.remove(folder);
    this.given.delete(basename(folder));
  }

  /**
   * Looks for left scratch folders and removes each, one after the other,
   * off the event loop: the daemon asks it at its start, after each headless
   * session's end, and at each read of the disk while it holds a session
   * back. Only one look runs at a time, and one asked for meanwhile runs
   * after it. A look that finds only this daemon's folders
   * reads no process. Where the processes cannot be read, no folder goes and
   * the log says so. A daemon that closed looks no further. It never rejects.
   */
  look(): Promise<void> {
    if (this.looking !== null) this.again = true;
    else this.looking = this.looks();
    return this.looking;
  }

  private async looks(): Promise<void> {
    do {
      this.again = false;
      await this.lookOnce();
    } while (this.again);
    this.looking = null;
  }

  private async lookOnce(): Promise<void> {
    const { runDir, earlierEnded } = this.options;
    if (runDir === undefined || earlierEnded === undefined || this.isClosed()) return;
    const parent = join(runDir, SCRATCH_FOLDER);
    // The folders are read before the processes, so a session that names one of them had it before the processes were read.
    const left = await this.leftIn(parent);
    if (left.length === 0 || !earlierEnded()) return;
    const read = await (this.options.readProcesses ?? readProcesses)();
    if ("unread" in read) {
      this.log(`the scratch folders an earlier daemon left in ${parent} were not removed, since the processes were not read: ${read.unread}`);
      return;
    }
    for (const name of left) {
      if (this.isClosed()) return;
      // The name alone is looked for, since a command line may write the path before it in more than one way.
      if (read.processes.some(({ command }) => command.includes(name))) continue;
      if (await this.remove(join(parent, name))) this.log(`the scratch folder ${join(parent, name)}, which no session has any more, was removed`);
    }
  }

  /** The names in `parent` that a look may take, as far as the entries themselves say. A `parent` that is a link or cannot be read holds none, since what a link leads to may be another daemon's. */
  private async leftIn(parent: string): Promise<string[]> {
    try {
      if (!(await lstat(parent)).isDirectory()) return [];
      const names = (await readdir(parent)).filter((name) => SCRATCH_NAME.test(name) && !this.given.has(name));
      const made = await Promise.all(names.map((name) => lstat(join(parent, name)).then((entry) => entry.isDirectory() && entry.uid === process.getuid?.() && (entry.mode & 0o777) === 0o700, () => false)));
      return names.filter((_name, index) => made[index]);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") this.log(`the scratch folders in ${parent} were not read: ${why(error)}`);
      return [];
    }
  }

  /** Removes a folder with all it holds, following no link in it, and gives whether it is gone. The first failure of a folder is named in the log. */
  private async remove(folder: string): Promise<boolean> {
    try {
      await rm(folder, { recursive: true, force: true });
      return true;
    } catch (error) {
      if (!this.named.has(folder)) this.log(`the scratch folder ${folder} was not removed: ${why(error)}`);
      this.named.add(folder);
      return false;
    }
  }
}
