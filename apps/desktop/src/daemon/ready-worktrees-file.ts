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
// entry names (`ready-worktree.ts#ReadyKeeper.start`).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReadyState } from "../shared/protocol-repository";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import { type MadeFrom, isMadeFrom } from "./ready-made-from";
import { writeWholeFile } from "./whole-file";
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

/** What the file in `runDir` holds: the keepings, by the main checkout's folder, and the ready worktrees leaving, by their folder, each with its repository's main checkout's folder, which are those the keeper listed before it asked git to remove them and that no try has ended. Both are empty where no run folder is given, or the file is absent or does not read, and an entry that does not read is left out. A file that holds no list of the ready worktrees leaving, as an earlier build of this work wrote, lists none. */
export function readKeepings(runDir: string | undefined): { keepings: Map<string, Keeping>; leaving: Map<string, string> } {
  const read = { keepings: new Map<string, Keeping>(), leaving: new Map<string, string>() };
  if (runDir === undefined) return read;
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(join(runDir, READY_FILE), "utf8"));
  } catch {
    return read;
  }
  const file = value as { repositories?: unknown; leaving?: unknown } | null;
  const repositories = file?.repositories;
  const leaving = file?.leaving;
  if (typeof repositories === "object" && repositories !== null && !Array.isArray(repositories)) for (const [repo, keeping] of Object.entries(repositories)) if (isKeeping(keeping)) read.keepings.set(repo, keeping);
  if (typeof leaving === "object" && leaving !== null && !Array.isArray(leaving)) for (const [folder, repo] of Object.entries(leaving)) if (typeof repo === "string") read.leaving.set(folder, repo);
  return read;
}

/** A copy of a keeping with only the file's fields. */
function keepingOf({ command, state, why, since, made, worktree, kilobytes, taking }: Keeping): Keeping {
  return { command, state, why, since, made, worktree: worktree === null ? null : { folder: worktree.folder, ports: worktree.ports, setup: worktree.setup === null ? null : setupOf(worktree.setup) }, kilobytes, taking: taking === null ? null : { from: taking.from, to: taking.to } };
}

/** Writes the keepings and the ready worktrees leaving, each by its folder with its repository's main checkout's folder, whole to the file in `runDir`, and nothing where no run folder is given. A write that fails throws what refused it. */
export function writeKeepings(runDir: string | undefined, keepings: ReadonlyMap<string, Keeping>, leaving: ReadonlyMap<string, string>): void {
  if (runDir === undefined) return;
  const repositories = Object.fromEntries([...keepings].map(([repo, keeping]) => [repo, keepingOf(keeping)]));
  writeWholeFile(join(runDir, READY_FILE), JSON.stringify({ repositories, leaving: Object.fromEntries(leaving) }));
}
