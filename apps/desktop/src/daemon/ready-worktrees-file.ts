// The keeper of ready worktrees' file, `ready-worktrees.json` in the daemon's
// run folder (H5 of #135): for each repository whose person turned keeping
// on, by its main checkout's folder, the command kept with the switch, the
// state the window shows, what the last ready worktree was made from, the
// ready worktree that stands with its folder, its ports and its setup as it
// ended, its measured size, and the folders of a take under way. Apart from
// those, it lists as leaving, by its folder with its repository's main
// checkout's folder, each ready worktree the keeper is about to remove, by any
// path and whatever the store keeps, from before git is asked until git lists
// no worktree at the folder and no folder stands there, so a start visits
// that repository with keeping as it stands and tries the worktree again,
// locked or not, where git refused or the daemon stopped first. A daemon of
// release 0.8.0 reads the same list, and removes each worktree it names. It
// is written whole, readable by the user alone, and read
// once, at the daemon's start. A file that is absent or does not read is
// keeping off everywhere, and an entry that does not read is keeping off for
// its repository; the keeper then removes at its start each ready worktree no
// entry names (`ready-worktree.ts#ReadyKeeper.start`). A file that stands and
// does not read, or holds such an entry, is kept aside
// (`state-file.ts#StateFile`).
import type { ReadyState } from "../shared/protocol-repository";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import { type MadeFrom, isMadeFrom } from "./ready-made-from";
import { type SetAside, StateFile, type Taken, settingsSays } from "./state-file";
import { isPorts } from "./worktree-ports";
import { isWorktreeSetup, setupOf } from "./worktree-setup";

/** The file's name in the run folder. */
export const READY_FILE = "ready-worktrees.json";

/** A ready worktree that stands: its folder, its block of ports, or null where none was free, and its setup as it ended, or null until it has. */
export interface ReadyStanding {
  folder: string;
  ports: WorkItemPorts | null;
  setup: WorktreeSetup | null;
}

/** What the keeper keeps for one repository whose keeping is on. */
export interface Keeping {
  /** The command kept with the person's switch, whole, or null where the window showed none. */
  command: string | null;
  state: ReadyState;
  why: string | null;
  since: number;
  /** What the last ready worktree was made from, which a refresh compares, kept after a failure so the keeper makes no new one until it changes. */
  made: MadeFrom | null;
  /** The ready worktree that stands, or null where none does. */
  worktree: ReadyStanding | null;
  /** The last measured size of the repository's ready worktree, in kilobytes, or null where none was measured. */
  kilobytes: number | null;
  /** A take under way: the ready worktree's folder and the folder a creation moves it to, which the next daemon's start removes where the daemon stopped before the creation stored its work item (`ready-worktree.ts#ReadyKeeper.start`); null where none is. */
  taking: { from: string; to: string } | null;
}

const STATES: readonly ReadyState[] = ["waiting", "setting up", "ready", "failed", "held"];

const isTextOrNull = (value: unknown): value is string | null => value === null || typeof value === "string";

/** Whether a value read from the file is a ready worktree that stands. */
function isStanding(value: unknown): value is ReadyStanding {
  if (typeof value !== "object" || value === null) return false;
  const { folder, ports, setup } = value as Record<string, unknown>;
  return typeof folder === "string" && (ports === null || isPorts(ports)) && (setup === null || isWorktreeSetup(setup));
}

/** Whether a value read from the file is a keeping, each of its fields as the keeper writes it. */
export function isKeeping(value: unknown): value is Keeping {
  if (typeof value !== "object" || value === null) return false;
  const { command, state, why, since, made, worktree, kilobytes, taking } = value as Record<string, unknown>;
  const isTaking = (folders: unknown): boolean => typeof folders === "object" && folders !== null && typeof (folders as { from?: unknown }).from === "string" && typeof (folders as { to?: unknown }).to === "string";
  return isTextOrNull(command) && STATES.includes(state as ReadyState) && isTextOrNull(why) && typeof since === "number" && (made === null || isMadeFrom(made)) && (worktree === null || isStanding(worktree)) && (kilobytes === null || typeof kilobytes === "number") && (taking === null || isTaking(taking));
}

/** What the file holds: the keepings, by the main checkout's folder, and the ready worktrees leaving, by their folder, each with its repository's main checkout's folder, which are those the keeper listed before it asked git to remove them and that no try has ended. */
export interface ReadyKept {
  keepings: Map<string, Keeping>;
  leaving: Map<string, string>;
}

/** The entries of one of the file's two lists that `reads` takes, and whether the list holds one it does not take or is itself no object. An absent list, as the list of the ready worktrees leaving is in a file an earlier build of this work wrote, holds none and reads. */
function entriesRead<T>(list: unknown, reads: (value: unknown) => value is T): Taken<Map<string, T>> {
  if (list === undefined) return { taken: new Map(), unread: false };
  if (typeof list !== "object" || list === null || Array.isArray(list)) return { taken: new Map(), unread: true };
  const entries = Object.entries(list);
  const taken = new Map(entries.filter((entry): entry is [string, T] => reads(entry[1])));
  return { taken, unread: taken.size < entries.length };
}

/** The reading of the file: the entries of its two lists that read, and the file as unread where it is no object, or where a list or an entry of one does not read. */
export function keptRead(json: unknown): Taken<ReadyKept> {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { taken: null, unread: true };
  const { repositories, leaving } = json as { repositories?: unknown; leaving?: unknown };
  const keepings = entriesRead(repositories, isKeeping);
  const going = entriesRead(leaving, (value): value is string => typeof value === "string");
  return { taken: { keepings: keepings.taken ?? new Map(), leaving: going.taken ?? new Map() }, unread: keepings.unread || going.unread };
}

/** A copy of a keeping with only the file's fields. */
function keepingOf({ command, state, why, since, made, worktree, kilobytes, taking }: Keeping): Keeping {
  return { command, state, why, since, made, worktree: worktree === null ? null : { folder: worktree.folder, ports: worktree.ports, setup: worktree.setup === null ? null : setupOf(worktree.setup) }, kilobytes, taking: taking === null ? null : { from: taking.from, to: taking.to } };
}

/** The keepings and the ready worktrees leaving as the file holds them. */
export function keptText({ keepings, leaving }: ReadyKept): string {
  return JSON.stringify({ repositories: Object.fromEntries([...keepings].map(([repo, keeping]) => [repo, keepingOf(keeping)])), leaving: Object.fromEntries(leaving) });
}

/**
 * The keeper's file and what it holds, which the keeper changes in place and
 * then has written. Both lists are empty where no run folder is given, and
 * where the file is absent or does not read. A file that does not read whole
 * is kept aside as this is built or, where it cannot be moved, never written
 * over (`state-file.ts#StateFile`), and `setAside()` answers what became of
 * it.
 */
export class ReadyFile implements ReadyKept {
  readonly keepings: Map<string, Keeping>;
  readonly leaving: Map<string, string>;
  private readonly file: StateFile;

  constructor(runDir: string | undefined, now: () => number = Date.now) {
    this.file = new StateFile(runDir, READY_FILE);
    const read = this.file.start(keptRead, (refused) => settingsSays({ what: "its list of the repositories that keep a worktree ready", lost: "no change to that list" }, refused), now);
    this.keepings = read?.keepings ?? new Map<string, Keeping>();
    this.leaving = read?.leaving ?? new Map<string, string>();
    this.file.renew(() => keptText(this));
  }

  /** What became of a file that could not be read whole as this was built, or null where it was read or none stood. */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** Writes both lists whole. A write that fails throws what refused it. */
  write(): void {
    this.file.write(keptText(this));
  }
}
