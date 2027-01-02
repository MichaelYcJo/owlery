// What the daemon reads of the machine it runs on, and the caps a person set
// there. Nothing here knows the `Daemon` class, which is given the reader as
// an option, as it is given the holder of keep-awake, so that its cases read
// a machine of their own.
import { execFile, execFileSync } from "node:child_process";
import { statfsSync } from "node:fs";
import { availableParallelism, loadavg, totalmem } from "node:os";
import { dirname } from "node:path";
import { capRefusal } from "../shared/machine";
import type { Cap, MachineReading } from "../shared/protocol-machine";
import { bytesByProcess, printedOf } from "./footprint";
import { type AsideWords, type SetAside, StateFile, type Taken, asideSays, settingsSays } from "./state-file";

const FILE = "limits.json";

/** The caps in the order the file and the dialog give them, the scrollback after the panes, then the limit on heavy commands and the disk kept free, and the share of a usage limit at which runs are held last. */
export const CAPS: readonly Cap[] = ["agents", "worktrees", "panes", "scrollback", "heavyCommands", "diskKeptFree", "usageHold"];

/** The program macOS gives its own figures and marks by. It ships with macOS. */
const SYSCTL = "/usr/sbin/sysctl";

/** The key under which macOS gives the cores of its first performance level, its performance cores. */
const PERFORMANCE_CORES = "hw.perflevel0.physicalcpu";

/** The program that measures a folder. It ships with macOS. */
const DU = "/usr/bin/du";

const MEMORY_FILE = "agent-memory.json";

/** How many agents' measures the daemon keeps, the last it read. */
export const AGENTS_KEPT = 20;

/** The calls a reading is made of. Each case of the reader gives its own. */
export interface MachineProbes {
  memoryBytes(): number;
  cores(): number;
  load(): number;
  /** What `sysctl -n <key>` prints. It throws where the program exits with an error or cannot start. */
  sysctl(key: string): string;
  /** The free and total bytes of the volume that holds a folder. It throws where the folder does not stand. */
  statfs(folder: string): { freeBytes: number; totalBytes: number };
  /** What one run of `footprint` prints for the processes (`footprint.ts#printedOf`), and nothing where it could not be started, failed or did not end in its time. */
  footprint(pids: readonly number[]): Promise<string>;
  /** What `du -sk <folder>` prints: the folder's size in kilobytes, a tab and the folder. A folder that is gone prints nothing on stdout, and neither does a `du` that `ended` ended, which `du` prints only once it has read the whole folder. */
  du(folder: string, ended?: AbortSignal): Promise<string>;
}

/** What macOS gives for `key`, from a program of its own, which a sandbox refuses only where it forbids more than programs with root's rights. It throws where the program exits with an error or cannot start. */
export const sysctl = (key: string): string => execFileSync(SYSCTL, ["-n", key], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5000 });

const SYSTEM: MachineProbes = {
  memoryBytes: () => totalmem(),
  cores: () => availableParallelism(),
  load: () => loadavg()[0] ?? 0,
  sysctl,
  statfs: (folder) => {
    const read = statfsSync(folder);
    return { freeBytes: read.bavail * read.bsize, totalBytes: read.blocks * read.bsize };
  },
  // `footprint` exits 0 where one of the processes is gone, and prints the others. It exits with an error where none of them stands.
  footprint: (pids) => printedOf(pids),
  // `du` exits 1 where a file under the folder cannot be read, and prints the size of the others all the same.
  // The signal sends `du` SIGTERM, as the time limit does.
  du: (folder, ended) => new Promise((resolve) => execFile(DU, ["-sk", folder], { encoding: "utf8", timeout: 120_000, signal: ended }, (_, stdout) => resolve(stdout ?? ""))),
};

/** How the daemon reads the machine: the reading, with the load and the disk of `folder`, the worktrees' folder, read at this call, the memory of each of the processes named that `footprint` read, without what it started, in kilobytes of 1,024 bytes and with what macOS compressed, and the size of a folder in kilobytes, or null where none was measured, a measure that `ended` ended among them. */
export interface MachineReader {
  read(folder: string): MachineReading;
  memoryOf(pids: readonly number[]): Promise<Map<number, number>>;
  sizeOf(folder: string, ended?: AbortSignal): Promise<number | null>;
}

/**
 * What the turn keeper is given of the machine: the cores, read once, and
 * the load average of the last minute, read again at each call, from the
 * reader's reading of the worktrees' folder. Under `OWLERY_MACHINE` both are
 * the reading that variable holds.
 */
export function turnReading(reader: MachineReader, folder: string): { cores: number; load: () => number } {
  return { cores: reader.read(folder).cores, load: () => reader.read(folder).load };
}

/**
 * The reader of the machine the daemon runs on. Where `OWLERY_MACHINE` is set
 * it holds the reading, the text of a JSON object with `memoryBytes`, `cores`,
 * `performanceCores`, `freeBytes` and `totalBytes`, and `load` where it is
 * given, 0 where not; the reader then asks the machine nothing, and reads
 * no process's memory and no folder's size, so a case reads the same proposals on every machine. A value that is no such object
 * throws the sentence that says so. Otherwise the memory, the cores and the
 * performance cores are read here, once, the load and the disk at each
 * read, the memory of the processes named with one `footprint` at each
 * `memoryOf`, and a folder with one `du` at each `sizeOf`.
 */
export function readMachine(env: NodeJS.ProcessEnv, given: Partial<MachineProbes> = {}): MachineReader {
  const text = env.OWLERY_MACHINE;
  if (text !== undefined && text !== "") {
    const reading = givenReading(text);
    return { read: () => reading, memoryOf: () => Promise.resolve(new Map()), sizeOf: () => Promise.resolve(null) };
  }
  const probes: MachineProbes = {
    memoryBytes: given.memoryBytes ?? SYSTEM.memoryBytes,
    cores: given.cores ?? SYSTEM.cores,
    load: given.load ?? SYSTEM.load,
    sysctl: given.sysctl ?? SYSTEM.sysctl,
    statfs: given.statfs ?? SYSTEM.statfs,
    footprint: given.footprint ?? SYSTEM.footprint,
    du: given.du ?? SYSTEM.du,
  };
  const memoryBytes = probes.memoryBytes();
  const cores = probes.cores();
  const performanceCores = performanceCoresOf(probes.sysctl, cores);
  return {
    read: (folder) => ({ memoryBytes, cores, performanceCores, load: probes.load(), disk: diskOf(folder, probes.statfs) }),
    memoryOf: async (pids) => (pids.length === 0 ? new Map() : kilobytesOf(pids, await probes.footprint(pids))),
    sizeOf: async (folder, ended) => sizeIn(await probes.du(folder, ended)),
  };
}

/** The kilobytes a `du -sk` printed, or null where it printed no size. */
function sizeIn(printed: string): number | null {
  const [, kilobytes] = /^(\d+)\s/u.exec(printed) ?? [];
  return kilobytes === undefined ? null : Number(kilobytes);
}

/** The performance cores `sysctl` gives, or all the cores where it gives no whole number above 0, exits with an error or cannot start, as on an Intel Mac and off macOS. */
function performanceCoresOf(sysctl: MachineProbes["sysctl"], cores: number): number {
  let printed: string;
  try {
    printed = sysctl(PERFORMANCE_CORES).trim();
  } catch {
    return cores;
  }
  const count = /^\d+$/.test(printed) ? Number(printed) : 0;
  return count > 0 ? count : cores;
}

/** The memory of each process of `pids` that `footprint` gave bytes of, in kilobytes, rounded up. What it printed of any other process is left out. */
function kilobytesOf(pids: readonly number[], printed: string): Map<number, number> {
  const read = bytesByProcess(printed);
  return new Map(pids.flatMap((pid) => ((read.get(pid) ?? 0) > 0 ? [[pid, Math.ceil(read.get(pid)! / 1024)] as const] : [])));
}

/** The disk of the folder, or of the nearest folder above it that stands, or null where none answers. */
function diskOf(folder: string, statfs: MachineProbes["statfs"]): MachineReading["disk"] {
  for (let at = folder; ; at = dirname(at)) {
    try {
      return statfs(at);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if ((code !== "ENOENT" && code !== "ENOTDIR") || dirname(at) === at) return null;
    }
  }
}

/** The reading `OWLERY_MACHINE` holds, or the sentence that says it holds none. */
function givenReading(text: string): MachineReading {
  const refused = new Error("OWLERY_MACHINE is not a JSON object with memoryBytes, cores, performanceCores, freeBytes and totalBytes, each a number of 0 or more and the cores whole numbers from 1");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw refused;
  }
  // A value that is no object holds none of the fields, and is refused by the first.
  const fields = Object(value) as Record<string, unknown>;
  const amount = (name: string, absent?: number): number => {
    const field = fields[name] ?? absent;
    if (typeof field !== "number" || !Number.isFinite(field) || field < 0) throw refused;
    return field;
  };
  const whole = (name: string): number => {
    const field = amount(name);
    if (!Number.isInteger(field) || field < 1) throw refused;
    return field;
  };
  return { memoryBytes: amount("memoryBytes"), cores: whole("cores"), performanceCores: whole("performanceCores"), load: amount("load", 0), disk: { freeBytes: amount("freeBytes"), totalBytes: amount("totalBytes") } };
}

/** The reading of `limits.json`: each cap whose value `setCaps` would take, and the file as unread where it is no object, or where a cap's key holds a value it would refuse (`shared/machine.ts#capRefusal`). */
function capsRead(json: unknown): Taken<Partial<Record<Cap, number>>> {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { taken: null, unread: true };
  const taken: Partial<Record<Cap, number>> = {};
  let unread = false;
  for (const cap of CAPS) {
    const set = (json as Record<string, unknown>)[cap];
    if (capRefusal(cap, set) === null) taken[cap] = set as number;
    else if (set !== undefined) unread = true;
  }
  return { taken, unread };
}

/**
 * The caps a person set. Like the choice of keep-awake they are the daemon's
 * state: they live in `limits.json` in the run directory, one key for each
 * cap a person set, as in `{"agents":3}`, the limit on heavy commands
 * under `heavyCommands`, the scrollback under `scrollback`, the disk kept free,
 * in whole gigabytes, under `diskKeptFree` and the share of a usage limit at
 * which runs are held under `usageHold`, readable by the user alone, and are
 * read at start, so they outlive the daemon. A key that is absent, or holds a
 * value `setCaps` would refuse, is a cap that follows its proposal. A file
 * that holds such a value, and one that holds no object, is kept aside at the
 * store's start or, where it cannot be moved, never written over
 * (`state-file.ts#StateFile`), and `setAside()` answers what became of it.
 * Given no run directory, the caps are kept in memory alone.
 */
export class LimitsStore {
  private readonly caps: Record<Cap, number | null> = { agents: null, worktrees: null, panes: null, heavyCommands: null, scrollback: null, diskKeptFree: null, usageHold: null };
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, FILE);
    Object.assign(this.caps, this.file.start(capsRead, (refused) => settingsSays({ what: "the limits you set for this machine", lost: "no change to the limits" }, refused), now));
    this.file.renew(() => this.text());
  }

  /** What became of a file the store could not read whole at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  get(): Record<Cap, number | null> {
    return { ...this.caps };
  }

  /** Sets the caps named, null returning one to its proposal. They are held before they are written, so a write that throws leaves the daemon with them in memory. */
  set(changes: Partial<Record<Cap, number | null>>): void {
    for (const cap of CAPS) if (changes[cap] !== undefined) this.caps[cap] = changes[cap];
    this.file.write(this.text());
  }

  /** The caps as the file holds them, each that is set. */
  private text(): string {
    return JSON.stringify(Object.fromEntries(CAPS.flatMap((cap) => (this.caps[cap] === null ? [] : [[cap, this.caps[cap]]]))));
  }
}

/** What an entry of `agent-memory.json` holds: the highest reading of one agent, in kilobytes, under a name that says what was counted. */
interface StoredMeasure {
  footprintKilobytes: number;
}

/** What the store says of an `agent-memory.json` it could not read (`state-file.ts#asideSays`). */
const MEMORY_WORDS: AsideWords = { what: "its measurements of the agents' memory", did: "started with none", lost: "no measurement" };

/** The reading of `agent-memory.json`: of its list the last `AGENTS_KEPT` entries of this build's form, with a whole number above 0, or the file as unread where it holds no list. An entry of another form is left out, as is the bare number of an earlier build, which counted resident memory and so nothing of what macOS compressed. */
function measuresRead(json: unknown): Taken<number[]> {
  if (!Array.isArray(json)) return { taken: null, unread: true };
  const kilobytes = json.map((entry) => (Object(entry) as Partial<Record<keyof StoredMeasure, unknown>>).footprintKilobytes);
  return { taken: kilobytes.filter((each): each is number => typeof each === "number" && Number.isInteger(each) && each > 0).slice(-AGENTS_KEPT), unread: false };
}

/**
 * What the daemon measured of its agents: for each of the last
 * `AGENTS_KEPT` agents it read at least once, the highest memory it read of
 * the agent's own process, in kilobytes as the reader's `memoryOf` gives it,
 * in the order it first read them. They live in `agent-memory.json` in the
 * run directory, as a list of one `StoredMeasure` for each, readable by the
 * user alone, and are read at start, so they outlive the daemon. An entry
 * that is no such measure, a bare number of an earlier build among them, is
 * left out. An earlier build leaves these entries out in turn. A file that holds no list is kept aside at the store's start or, where
 * it cannot be moved, never written over (`state-file.ts#StateFile`), and
 * `setAside()` answers what became of it. Given no run directory, they are
 * kept in memory alone. The agents
 * that live are known by a name the daemon gives them. At each reading the
 * daemon tells the store which agents live, and the store forgets the
 * others: one it forgot is a new agent where its name comes again.
 */
export class AgentMemoryStore {
  private kept: { kilobytes: number }[];
  private readonly living = new Map<string, { kilobytes: number }>();
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, MEMORY_FILE);
    this.kept = (this.file.start(measuresRead, (refused) => asideSays(MEMORY_WORDS, refused), now) ?? []).map((kilobytes) => ({ kilobytes }));
  }

  /** What became of a file the store could not read at its start, or null where it read its file or found none. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The measures kept, the agent read first first. */
  kilobytes(): number[] {
    return this.kept.map(({ kilobytes }) => kilobytes);
  }

  /** Notes a reading of an agent, and says whether the measures kept changed: a new agent's first, or a reading above its highest. The measures are held before they are written, so a write that throws leaves them in memory. */
  note(agent: string, kilobytes: number): boolean {
    const known = this.living.get(agent);
    if (known !== undefined && known.kilobytes >= kilobytes) return false;
    if (known !== undefined) known.kilobytes = kilobytes;
    else {
      const measured = { kilobytes };
      this.living.set(agent, measured);
      this.kept = [...this.kept, measured].slice(-AGENTS_KEPT);
    }
    this.file.write(JSON.stringify(this.kept.map(({ kilobytes }): StoredMeasure => ({ footprintKilobytes: kilobytes }))));
    return true;
  }

  /** Forgets every agent not among `names`, the agents that live now: their measures stay kept, and a reading under one of their names is a new agent's. */
  keepLiving(names: ReadonlySet<string>): void {
    for (const agent of [...this.living.keys()]) if (!names.has(agent)) this.living.delete(agent);
  }
}
