// The keeper of ready worktrees, a subject of the daemon (#135): for each
// repository whose person turned keeping on, one worktree made ahead, as a
// creation from the form that names no base and no branch would make it,
// with the included paths copied and the command kept with the switch run
// with no pane, at the machine's last place (`ready-setup-run.ts`). git lists
// it locked with the reason `READY_REASON` (H1), and the keeper knows it by
// that reason alone, never by its folder's name. It counts among the
// worktrees that stand, and none is kept past the cap on worktrees or under
// the disk kept free (`heldBy`). It makes the ready worktree again where what
// it was made from moved (`ready-made-from.ts`), keeps none while the person
// has not approved a command of the repository's (`setup-command.ts`), and
// follows the setup the person set (`person-setup.ts`). At its start it removes
// each one its file (`ready-worktrees-file.ts`) does not name as ready. Every
// ready worktree it removes, by any path, its file lists as leaving before git
// is asked, and git removes it under its lock, so a removal git refused or a
// stop cut stays named in the file and by the lock until a later try ends it
// (`removeReady`). A creation from the form takes it where it is still what
// that creation would make (`take`). The root (`daemon.ts#Daemon`) builds it
// once, and passes it by name what it reads of other subjects (`ReadyUses`).
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { diskWords, freeWords } from "../shared/machine";
import type { PlanDisk } from "../shared/protocol-machine";
import type { ReadyWorktree } from "../shared/protocol-repository";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import type { QueueChange } from "./change-queue";
import { type MadeFrom, filesNow, madeFromNow, sameMadeFrom } from "./ready-made-from";
import { type ReadySetupEnd, type ReadyStart, runReadySetup, startInTerminal } from "./ready-setup-run";
import { type Keeping, ReadyFile } from "./ready-worktrees-file";
import type { SetAside } from "./state-file";
import type { PortClaims } from "./port-claims";
import type { RepositoryStore } from "./repositories";
import { idleKeepOuts } from "./idle-patterns";
import { type PersonSetup, type RepositorySetup, newSetup, personSetupIn, samePersonSetup } from "./person-setup";
import { keptIn, mayRun } from "./setup-command";
import type { TurnGiver } from "./turn-socket";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";
import { linkedAt, listedWorktrees, placeOf } from "./worktree-loss";
import { runAdd } from "./worktree-making";
import { MAIN_CHECKOUT } from "./worktree-repository";
import { CLONE, copyIncluded, endedSetup, readSetup, setupOf } from "./worktree-setup";
import { worktreesRoot } from "./worktrees";

/** The reason git's lock of a ready worktree gives, spelt so, which `git worktree list --porcelain` prints as `locked owlery ready worktree`. */
export const READY_REASON = "owlery ready worktree";

/** The start of a ready worktree's folder name: the dot keeps it apart from every folder a title's slug gives. */
export const READY_PREFIX = ".owlery-ready-";

/** The sentence of a repository whose main checkout holds neither setup file and whose person set no setup, for which keeping is refused. */
export function noSetupSays(repo: string): string {
  return `${basename(repo)} holds neither .worktreeinclude nor .worktreesetup at the top of its main checkout, and you set no setup of your own, so there is no setup to keep a worktree ready with. Nothing was changed.`;
}

/** The sentence of a repository whose new worktrees run another command, the repository's or the person's, than the one kept with the switch. */
export const COMMAND_CHANGED_READY = "A new worktree runs another command now than the one kept when keeping was turned on or your setup was saved, so no worktree is kept ready until you turn keeping on again.";

/** The sentence of a repository whose person has not approved the command kept with the switch, whether they approved none or another. */
export const UNAPPROVED_READY = "You have not approved the command .worktreesetup holds, so no worktree is kept ready until you approve it in the repository's settings.";

/** The sentence of a repository that lost its last setup since keeping was turned on: neither file stands, and the person set none. */
export const NO_SETUP_NOW = "The main checkout holds neither .worktreeinclude nor .worktreesetup now, and you set no setup of your own, so no worktree is kept ready.";

/** Why a ready worktree leaving was not removed where git no longer lists it as a worktree of the repository and its folder still stands. */
export function unlistedSays(repo: string): string {
  return `git no longer lists it as a worktree of ${repo}, and its folder still stands.`;
}

/** Why a ready worktree leaving was not removed where git could not list the repository's worktrees: the failure's first line. */
export function unreadSays(repo: string, failure: string): string {
  return `git could not list the worktrees of ${repo}: ${failure}`;
}

/** The first line of what an error says, as git's refusal names its cause there. */
const firstLine = (error: unknown): string => (error instanceof Error ? error.message : String(error)).split("\n")[0] ?? "";

/**
 * What a `setRepository`'s `keepReady` sets: absent leaves keeping as it is,
 * null turns it off, and `{ setupCommand }`, a text or null, turns it on with
 * that command. Anything else is refused with a sentence.
 */
export function keepReadySetting(value: unknown): { setupCommand: string | null } | null | undefined {
  if (value === undefined || value === null) return value;
  const command = (value as { setupCommand?: unknown }).setupCommand;
  if (typeof value !== "object" || !(command === null || typeof command === "string")) throw new Error("keeping a worktree ready is turned on with the setup command the window showed, a text or null, and off with null");
  return { setupCommand: command };
}

/**
 * Which limit holds a repository's ready worktree, as a sentence, or null
 * where none does. `stands` says whether one stands, which `disk.standing`
 * then counts. One that stands is held where the worktrees that stand pass
 * the cap, or the free disk is under what is kept free; one that does not
 * stand is held where one more would pass the cap, or where the free disk
 * less the repository's largest measured worktree, or less nothing where
 * none is measured, would fall under what is kept free. A daemon that read no
 * disk holds none.
 */
export function heldBy(disk: PlanDisk | undefined, stands: boolean): string | null {
  if (disk === undefined) return null;
  const count = stands ? disk.standing : disk.standing + 1;
  if (disk.cap !== null && count > disk.cap) return stands ? `The ${String(count)} worktrees that stand, this ready one among them, pass the cap of ${String(disk.cap)}.` : `A ready worktree would be worktree ${String(count)} of a cap of ${String(disk.cap)}.`;
  const left = stands ? disk.freeBytes : disk.freeBytes - (disk.needsBytes ?? 0);
  if (left < disk.keepFreeBytes) return `The disk would fall under the ${diskWords(disk.keepFreeBytes)} kept free: ${freeWords(disk.freeBytes)} free${disk.needsBytes === null ? "" : `, and a worktree of this repository takes ${String(Math.round(disk.needsBytes / 1e6))} MB`}.`;
  return null;
}

/** The sentence of a ready setup that failed: its own, or the command's exit code. */
export function failedSays(end: { exitCode: number | null; failure: string | null }): string {
  return end.failure ?? `The setup command exited with ${String(end.exitCode)}.`;
}

/** The sentence of a copy that failed: its own failure, or the first path that could not be copied, with how many did. */
export function copyFailedSays(copy: { failed: { path: string; why: string }[]; failure: string | null }): string | null {
  if (copy.failure !== null) return copy.failure;
  const [first] = copy.failed;
  if (first === undefined) return null;
  return `${String(copy.failed.length)} included ${copy.failed.length === 1 ? "path" : "paths"} could not be copied; ${first.path}: ${first.why}`;
}

/** The options of the daemon the keeper reads, each as `daemon.ts#DaemonOptions` states it, and the start of the setup's command and its bound, which only the keeper's cases give. */
export interface ReadyOptions {
  runDir?: string;
  worktreesRoot?: string;
  now?: () => number;
  /** What starts a ready setup's command; `ready-setup-run.ts#startInTerminal` when absent. */
  readyStart?: ReadyStart;
  /** How long one start of a ready setup's command runs at most; `ready-setup-run.ts#READY_SETUP_BOUND_MS` when absent. */
  readyBoundMs?: number;
}

/** A save of a repository's settings that turns keeping on or off beside its other fields: the person's setup as the save leaves it, and the store's write of those fields. */
export interface KeepingSave {
  own: PersonSetup;
  set: () => void;
}

/** What the keeper reads of other subjects and the acts of theirs it calls, each by name. */
export interface ReadyUses {
  /** The repositories, each with the setup command its person approved and the setup they set, and their work items, whose folders a removal at the start leaves untouched. */
  store: Pick<RepositoryStore, "repositories" | "workItems" | "listAwaited">;
  /** The choice of a ready worktree's block of ports, and the hold on the one of a ready worktree a creation took. */
  portClaims: Pick<PortClaims, "claim" | "hold">;
  /** What gives the machine's turns (`daemon-machine.ts#MachineSubject.turnGiver`). */
  turnGiver: () => TurnGiver;
  /** The room a worktree of the repository would take, read anew (`daemon-machine.ts#MachineSubject.planDisk`). */
  planDisk: (repo: string) => PlanDisk | undefined;
  /** Measures a folder after the measures asked before it and hands `keep` its size (`daemon-machine.ts#MachineSubject.measureFolder`). */
  measureFolder: (folder: string, keep: (kilobytes: number) => void) => void;
  /** Tells every client the machine, after a ready worktree came to stand or was removed. */
  worktreesCounted: () => void;
  /** The base a person chose for a repository's new work items (`daemon-repositories.ts#RepositoriesSubject.chosenBase`). */
  chosenBase: (repo: string) => string | null;
  /** Fired once the daemon's close has waited for the acts it gives time, the making of a worktree among them. */
  ending: { readonly signal: AbortSignal };
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Sends every client the lists, whose repositories carry the ready worktree. */
  broadcastInbox: () => void;
}

/** What a creation took of a ready worktree: its setup as it ended, marked taken ready, with the keep-out lines that keep nothing out at the take, its block of ports, which no other choice gives until the end of the take, and that end, which the creation calls once it has stored its work item or failed. */
export interface ReadyTaken {
  setup: WorktreeSetup;
  ports: WorkItemPorts | null;
  done: () => void;
}

/** A ready setup's run under way: its stop, the promise of its end and its number, which no later run of the repository shares. */
interface Running {
  stop: AbortController;
  ended: Promise<ReadySetupEnd>;
  number: number;
}

/** A shown setup of a ready worktree before its command runs: what the copy gave. */
type Copied = Pick<WorktreeSetup, "copied" | "copiedCount" | "failedCopies" | "failure">;

export class ReadyKeeper {
  private readonly file: ReadyFile;
  private readonly keepings: Map<string, Keeping>;
  private readonly runs = new Map<string, Running>();
  /** The last step of each repository, which the next waits for, so the steps of one repository run one after another. */
  private readonly steps = new Map<string, Promise<void>>();
  /** The ready worktrees leaving, by their folder, each with its repository's main checkout's folder: every ready worktree the keeper is about to remove, by any path, whatever the store keeps and whether keeping is on, until a try of its removal ends with git listing no worktree at the folder and no folder standing there (`attempt`). The file lists them apart from the keepings, so a start visits each one's repository with keeping off, whether or not the store keeps the repository again by then, and tries the worktree again whether or not git still lists it locked. */
  private readonly leaving: Map<string, string>;
  /** Why each ready worktree leaving was not removed, by its folder, where its folder still stood after the keeper's last try of it in this run of the daemon (`leftWorktrees`). */
  private readonly left = new Map<string, string>();
  private runCount = 0;
  private closed = false;

  constructor(private readonly options: ReadyOptions, private readonly uses: ReadyUses) {
    this.file = new ReadyFile(options.runDir, options.now);
    this.keepings = this.file.keepings;
    this.leaving = this.file.leaving;
  }

  /** What became of a `ready-worktrees.json` the keeper could not read whole as it was built (`ready-worktrees-file.ts#ReadyFile.setAside`). */
  setAside(): SetAside | null {
    return this.file.setAside();
  }

  /** The repository's ready worktree as a client is sent it, or null where keeping is off. */
  shown(repo: string): ReadyWorktree | null {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return null;
    return { command: keeping.command, state: keeping.state, commit: keeping.worktree === null ? null : (keeping.made?.commit ?? null), why: keeping.why, since: keeping.since };
  }

  /** The blocks of ports the ready worktrees that stand hold, which no work item's block takes. */
  readyPorts(): (WorkItemPorts | null)[] {
    return [...this.keepings.values()].flatMap((keeping) => (keeping.worktree === null ? [] : [keeping.worktree.ports]));
  }

  /** Each repository's ready worktree as the machine counts it: whether one stands, and its last measured size in kilobytes. */
  readyWorktrees(): { repo: string; stands: boolean; kilobytes: number | null }[] {
    return [...this.keepings].map(([repo, keeping]) => ({ repo, stands: keeping.worktree !== null, kilobytes: keeping.kilobytes }));
  }

  /** Each ready worktree leaving whose folder still stood after the keeper's last try of it in this run of the daemon, in the order of the file's list, with why it was not removed. */
  leftWorktrees(): { folder: string; why: string }[] {
    return [...this.leaving.keys()].flatMap((folder) => {
      const why = this.left.get(folder);
      return why === undefined ? [] : [{ folder, why }];
    });
  }

  /**
   * Turns keeping on for the repository whose main checkout is `repo`, with
   * the command the window showed, or off with null, and resolves once the
   * switch is kept; the keeper then makes or removes the ready worktree in a
   * step of its own. A repository that holds neither setup file and whose
   * person set no setup is refused
   * with `noSetupSays`, and nothing is kept. A turn-on with no command, whose
   * ready worktree holds only the included paths, is refused with a sentence
   * where a new worktree copies none or the main checkout could not be read,
   * and nothing is changed. A turn-on with the command kept already leaves a
   * ready worktree as it stands, and one whose setup failed is made again.
   * Where the settings save more than the switch, `save` gives the rest: the
   * turn-on is judged against the person's setup as the save leaves it, keeps
   * the command a new worktree then runs where the save changes the person's,
   * and `save.set` writes the store once nothing is refused and before the
   * switch is kept.
   */
  async setKeeping(repo: string, value: { setupCommand: string | null } | null, save?: KeepingSave): Promise<void> {
    if (value === null) {
      save?.set();
      await this.step(repo, () => this.turnedOff(repo));
      return;
    }
    const before = personSetupIn(this.uses.store, repo);
    const own = save?.own ?? before;
    const named = newSetup(await readSetup(repo), own);
    const command = own.command !== before.command && named.unread === null ? named.command : value.setupCommand;
    if (named.unread === null && !named.includes && named.command === null) throw new Error(noSetupSays(repo));
    // A window whose plan could not read `.worktreesetup` shows no command, and a ready worktree kept with none would be held as one whose command changed once the file reads again.
    if (command === null && !named.includes) {
      throw new Error(named.unread !== null ? `The main checkout of ${basename(repo)} could not be read, so no worktree is kept ready with no setup command. Nothing was changed.` : `A new worktree of ${basename(repo)} runs a setup command and copies no files, so a worktree kept ready with no setup command would hold no setup. Nothing was changed.`);
    }
    save?.set();
    // In a step of the repository, so a turn-off asked before it has ended first.
    await this.step(repo, async () => {
      const before = this.keepings.get(repo);
      const now = (this.options.now ?? Date.now)();
      const keeping: Keeping = before ?? { command, state: "waiting", why: null, since: now, made: null, worktree: null, kilobytes: null, taking: null };
      if (before !== undefined && (before.command !== command || before.state === "failed" || before.state === "held")) Object.assign(keeping, { command, state: "waiting", why: null, since: now });
      this.keepings.set(repo, keeping);
      this.changed();
    });
    void this.refresh(repo);
  }

  /**
   * Follows a save that set, changed or cleared the person's command, where
   * keeping is on: the command kept with the switch becomes the one a new
   * worktree runs now, in a step of the repository, and a refresh then makes
   * the ready worktree again or holds it. Where `.worktreesetup` cannot be
   * read, the command stays, and the refresh holds the ready worktree.
   */
  followPerson(repo: string): void {
    void this.step(repo, async () => {
      const files = await readSetup(repo);
      const keeping = this.keepings.get(repo);
      const named = newSetup(files, personSetupIn(this.uses.store, repo));
      if (keeping === undefined || named.unread !== null || named.command === keeping.command) return;
      keeping.command = named.command;
      this.changed();
    });
    void this.refresh(repo);
  }

  /** Turns keeping off for a repository the daemon no longer keeps, in a step of its own: the ready worktree's setup is ended and the worktree removed. */
  turnOff(repo: string): void {
    void this.step(repo, () => this.turnedOff(repo));
  }

  /**
   * Reads, in a step of its own, whether the repository's ready worktree is
   * still what a creation would make now, and makes it again where it is not
   * (`settle`), and gives the promise of that step's end, which no caller in
   * the daemon waits for. Nothing is read for a repository whose keeping is
   * off. The daemon calls it at a plan of a work item and after each fetch
   * of a base, a creation's and a hand-over's among them, and where the
   * person approves a setup command of the repository, takes the approval
   * back or saves a setup of their own, the switch calls it at its turn-on, and the keeper at its start.
   */
  refresh(repo: string): Promise<void> {
    if (!this.keepings.has(repo)) return Promise.resolve();
    return this.step(repo, () => this.settle(repo));
  }

  /**
   * Takes the repository's ready worktree for a creation that starts from
   * `commit` and was shown the command `shown`, by moving it to `folder`, the
   * folder the creation named, and gives what the creation took; null where
   * it takes none. It takes one only where a ready worktree stands whose
   * setup succeeded, `commit` is the commit it was made at, `shown` is the command its setup ran and a new worktree may run it now (`setup-command.ts#mayRun`), and both setup files,
   * the setup the person set and the included paths still read as they did when it was made
   * (`ready-made-from.ts#filesNow`). A creation calls it inside the queue of
   * its repository's changes, which every step of the keeper's that adds or
   * removes a worktree of that repository waits for, so it reads the keeper's state at once and waits
   * for no step of the keeper's. Once the ready worktree is claimed, the
   * file names the take until the creation calls `done`, which also begins
   * a new ready worktree. The setup it gives names the keep-out lines of the
   * person's patterns that keep nothing out at the take, whatever they did as
   * the ready worktree was made. A take git refuses locks the ready worktree again,
   * lists it as leaving and tries its removal, begins a new one and gives
   * null, and the creation makes its worktree as before.
   */
  async take(repo: string, commit: string, folder: string, shown: string | null): Promise<ReadyTaken | null> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return null;
    // The files are read first, and every check after them at once, so no step of the keeper's acts between the checks and the claim: a step that removes the ready worktree empties `worktree`, and the one it makes next holds no setup until its command has run.
    const own = personSetupIn(this.uses.store, repo);
    const now = await filesNow(repo, own).catch(() => null);
    const standing = keeping.worktree;
    const setup = standing?.setup ?? null;
    const made = keeping.made;
    if (this.closed || now === null || !samePersonSetup(own, personSetupIn(this.uses.store, repo)) || standing === null || setup?.state !== "succeeded" || made === null || !sameMadeFrom(made, { commit, ...now.files }) || keeping.command !== shown || !this.mayRun(repo, keeping.command)) return null;
    keeping.worktree = null;
    keeping.taking = { from: standing.folder, to: folder };
    this.enter(keeping, "waiting");
    // The keeping lists the block no more, and the work item that takes it is not stored yet, so it is held until the take ends.
    const claim = this.uses.portClaims.hold(standing.ports);
    const done = (): void => {
      claim.done();
      keeping.taking = null;
      this.changed();
      void this.refresh(repo);
    };
    try {
      await git(repo, ["worktree", "unlock", standing.folder]);
      await git(repo, ["worktree", "move", standing.folder, folder]);
    } catch (error) {
      console.error(`the ready worktree ${standing.folder} was not taken: ${error instanceof Error ? error.message : String(error)}`);
      // Locked again, so git's lock names it until git removes it, and tried here, inside the queue the creation holds, which `removeReady` would wait for.
      try {
        await git(repo, ["worktree", "lock", "--reason", READY_REASON, standing.folder]).catch(() => "");
        this.leave(repo, [standing.folder]);
        await this.attempt(repo, standing.folder);
      } finally {
        done();
      }
      return null;
    }
    // Read at the take, since a file a line keeps out can come to stand, or go, with the ready worktree left as it is.
    const idle = now.included === null ? {} : await idleKeepOuts(repo, own.patterns, now.included);
    return { setup: { ...setupOf(setup), takenReady: true, ...idle }, ports: standing.ports, done };
  }

  /**
   * Finds the keeper's own ready worktrees again at the daemon's start. For
   * each repository the store keeps or the file names, it lists as leaving,
   * before it removes any of them: each worktree git lists locked with
   * `READY_REASON` that the file does not name as the repository's ready one,
   * whose setup succeeded, as one of a repository whose keeping is off or
   * that the file does not name, as after the file was lost; the ready
   * worktree the file names that the daemon before stopped at while it was
   * made or set up, or whose repository the store no longer keeps; and, where
   * the file names a take under way, the ready worktree's folder and the
   * folder it was moved to, each where no work item holds it. The keeping's
   * worktree and the take's folders are listed where git cannot list the
   * repository's worktrees too. It then tries each ready worktree the file
   * lists as leaving for that repository, locked or not, and lists it until a
   * try ends it (`attempt`); one whose folder a work item holds leaves the
   * list untouched. A repository the store no longer keeps has its keeping
   * turned off, and no keeping is turned on for a worktree listed. Where an
   * unread list of repositories stands in the run folder
   * (`repositories.ts#RepositoryStore.listAwaited`), a repository the store
   * does not keep may come back with it: its keeping and a ready worktree
   * whose setup succeeded stay as they are and are not refreshed. The
   * folder a take under way moved its ready worktree to, and those an
   * earlier run listed as leaving, then stay too, whichever repository they
   * are of, since a work item of that list may hold one. The folder the take
   * moved it from stays only where git no longer lists it locked with
   * `READY_REASON`. Each
   * repository the store keeps whose keeping is on is then refreshed, so one whose ready
   * worktree was removed has a new one made, and the promise settles once
   * each refresh has ended, a setup it started running on. A worktree locked
   * with any other reason, or with none, that the file does not list is never
   * touched.
   */
  async start(): Promise<void> {
    const kept = new Set(this.uses.store.repositories().map(({ folder }) => folder));
    const awaited = this.uses.store.listAwaited();
    // The folders an earlier run listed as leaving, one of which a work item of the list that is not read may hold now.
    const listedBefore = new Set(this.leaving.keys());
    // Each repository's step and its refresh wait for that repository's changes alone, so they run beside the others'.
    const each = async (repo: string): Promise<void> => {
      // The file is written, and the clients told, only where the start changed what it holds of the repository.
      let altered = false;
      await this.step(repo, async () => {
        const keeping = this.keepings.get(repo);
        const stays = kept.has(repo) || awaited;
        if (!stays) altered = this.keepings.delete(repo) || altered;
        const own = stays && keeping?.state === "ready" && keeping.worktree !== null ? placeOf(keeping.worktree.folder) : null;
        const held = new Set(this.uses.store.workItems().map(({ item }) => placeOf(item.worktree)));
        const going: string[] = [];
        if (keeping !== undefined && keeping.worktree !== null && own === null) {
          // A ready worktree the daemon before stopped at, unlocked by hand, goes too: the file still names it.
          going.push(keeping.worktree.folder);
          keeping.worktree = null;
          altered = true;
        }
        if (keeping !== undefined && keeping.taking !== null && !awaited) {
          // A take the daemon before stopped in: the ready worktree it unlocked and did not move goes, and so does the folder it moved it to where no work item holds that folder.
          going.push(...[keeping.taking.from, keeping.taking.to].filter((folder) => !held.has(placeOf(folder))));
          // The refresh below writes the file, whose state the take left `waiting`.
          keeping.taking = null;
        }
        const listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES).catch(() => null);
        if (listed !== null) going.push(...listedWorktrees(listed).slice(1).flatMap(({ folder, lockReason }) => (lockReason === READY_REASON && placeOf(folder) !== own ? [folder] : [])));
        this.leave(repo, going);
        for (const [folder, of] of [...this.leaving]) {
          if (of !== repo || (awaited && listedBefore.has(folder))) continue;
          if (held.has(placeOf(folder))) {
            // A work item's worktree is never removed, as where a person removed a cut take's folder by hand and a creation made one there.
            this.leaving.delete(folder);
            this.left.delete(folder);
            altered = true;
            continue;
          }
          await this.uses.queueChange({ checkout: repo }, async () => void (await this.attempt(repo, folder)));
        }
      });
      if (altered) this.changed();
      if (kept.has(repo)) await this.refresh(repo);
    };
    await Promise.all([...new Set([...kept, ...this.keepings.keys(), ...this.leaving.values()])].map(each));
  }

  /** Ends each ready setup under way and waits for its process, and for each step under way; a step after the close does nothing. The file keeps each state as it stood, so the next daemon removes a ready worktree whose setup the close ended. */
  async close(): Promise<void> {
    this.closed = true;
    for (const run of this.runs.values()) run.stop.abort();
    await Promise.all([...[...this.runs.values()].map((run) => run.ended.catch(() => undefined)), ...this.steps.values()]);
  }

  /** Runs `work` after the repository's last step, and gives the promise of its end. A step that throws logs why, and holds back nothing after it. */
  private step(repo: string, work: () => Promise<void>): Promise<void> {
    const next = (this.steps.get(repo) ?? Promise.resolve())
      .then(() => (this.closed ? undefined : work()))
      .catch((error: unknown) => console.error(`the ready worktree of ${repo} was not kept: ${error instanceof Error ? error.message : String(error)}`));
    this.steps.set(repo, next);
    return next;
  }

  /** Writes the file, which holds each repository whose keeping is on and lists each ready worktree leaving, and sends every client the lists. A write that fails is logged, and the keeper holds its state in memory. */
  private changed(): void {
    this.written();
    this.uses.broadcastInbox();
  }

  /** Writes the file, and tells no client: what changed is no part of the lists. A write that fails is logged, and the keeper holds its state in memory. */
  private written(): void {
    try {
      this.file.write();
    } catch (error) {
      console.error(`the ready worktrees were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Sets a keeping's state, its sentence and when it began, tells it, and
   * gives whether it told. The sentence ends with a full stop where the text
   * it was built from, such as an error's message, ends without one, since
   * the window shows a sentence after it. A keeping already in the state with
   * that sentence keeps when it began, and is not told again.
   */
  private enter(keeping: Keeping, state: Keeping["state"], why: string | null = null): boolean {
    const said = why === null || /[.!?]$/u.test(why) ? why : `${why}.`;
    if (keeping.state === state && keeping.why === said) return false;
    Object.assign(keeping, { state, why: said, since: (this.options.now ?? Date.now)() });
    this.changed();
    return true;
  }

  /** Whether the command kept with the repository's switch may run or have run, as the store stands now (`setup-command.ts#mayRun`). */
  private mayRun(repo: string, command: string | null): boolean {
    return mayRun(command, keptIn(this.uses.store, repo));
  }

  /**
   * Decides, for a repository whose keeping is on, whether its ready worktree
   * stays: none is kept where a new worktree runs another command than
   * the one kept, where that command is the repository's and the person has
   * not approved it, where a new worktree gets no setup, where
   * the main checkout could not be read, or where a limit holds it
   * (`heldBy`), and the state then says why. One that stands
   * and was made from what a creation would make now stays, as does a
   * failed setup's state where nothing it was made from changed. Otherwise
   * the ready worktree is removed and made again.
   */
  private async settle(repo: string): Promise<void> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return;
    // A read that throws would leave the state waiting for a turn that never comes, so it holds the ready worktree with the error's sentence, and the next refresh reads again.
    const unread = (error: unknown): Promise<void> => this.hold(repo, keeping, `The main checkout could not be read for the ready worktree: ${error instanceof Error ? error.message : String(error)}`);
    const files: RepositorySetup = await readSetup(repo);
    const own = personSetupIn(this.uses.store, repo);
    const named = newSetup(files, own);
    if (named.unread !== null) return unread(named.unread);
    if (!named.includes && named.command === null) return this.hold(repo, keeping, NO_SETUP_NOW);
    if (named.command !== keeping.command) return this.hold(repo, keeping, COMMAND_CHANGED_READY);
    if (!this.mayRun(repo, keeping.command)) return this.hold(repo, keeping, UNAPPROVED_READY);
    let now: MadeFrom;
    let stands: boolean;
    try {
      now = await madeFromNow(repo, this.uses.chosenBase, own);
      stands = keeping.worktree !== null && (await this.listed(repo, keeping.worktree.folder));
    } catch (error) {
      return unread(error);
    }
    const limit = heldBy(this.uses.planDisk(repo), stands);
    if (limit !== null) return this.hold(repo, keeping, limit);
    const same = keeping.made !== null && sameMadeFrom(keeping.made, now);
    if (same && (stands || keeping.state === "failed")) return;
    await this.drop(repo, keeping, { state: "waiting" });
    await this.make(repo, keeping, now);
  }

  /** Removes the repository's ready worktree, where one stands, and holds it with `why`, telling both in one send. */
  private async hold(repo: string, keeping: Keeping, why: string): Promise<void> {
    await this.drop(repo, keeping, { state: "held", why });
  }

  /** Turns keeping off: forgets the repository, telling it in the send that says no ready worktree stands, and removes the ready worktree where one stood (`drop`). */
  private async turnedOff(repo: string): Promise<void> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return;
    await this.drop(repo, keeping, null);
  }

  /** Whether git lists a linked worktree of the repository at the folder. */
  private async listed(repo: string, folder: string): Promise<boolean> {
    const place = placeOf(folder);
    return listedWorktrees(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES))
      .slice(1)
      .some((known) => placeOf(known.folder) === place);
  }

  /**
   * Ends the repository's ready setup where one runs, and waits for its
   * process; then enters `next`, the state the caller leaves the keeping in,
   * or forgets the repository where `next` is null, in the one send that says
   * no ready worktree stands, so no list reads the state before it, such as
   * ready, beside no commit; then removes the ready worktree where one stood,
   * which frees its block of ports. That send's write of the file lists the
   * ready worktree as leaving, so the file names it before git is asked to
   * remove it, whatever the store keeps, and a start visits its repository
   * and finds keeping as the drop left it, even where the store keeps the
   * repository again by then. Nothing is sent where no worktree stood and
   * the state does not change.
   */
  private async drop(repo: string, keeping: Keeping, next: { state: Keeping["state"]; why?: string } | null): Promise<void> {
    const run = this.runs.get(repo);
    if (run !== undefined) {
      this.runs.delete(repo);
      run.stop.abort();
      await run.ended.catch(() => undefined);
    }
    const standing = keeping.worktree;
    keeping.worktree = null;
    if (standing !== null) this.leaving.set(standing.folder, repo);
    if (next === null) {
      this.keepings.delete(repo);
      this.changed();
    } else if (!this.enter(keeping, next.state, next.why) && standing !== null) this.changed();
    if (standing === null) return;
    await this.removeReady(repo, standing.folder);
    this.uses.worktreesCounted();
  }

  /** Lists each folder as a ready worktree of the repository leaving, and writes the file where that added one, before git is asked anything for its removal. */
  private leave(repo: string, folders: string[]): void {
    let added = false;
    for (const folder of folders) {
      if (this.leaving.get(folder) === repo) continue;
      this.leaving.set(folder, repo);
      added = true;
    }
    if (added) this.written();
  }

  /** Lists a ready worktree as leaving and tries its removal in the queue of its repository's changes (`attempt`), and gives whether the try ended it. A try whose turn in the queue comes after the daemon's close does not run, and the next start tries the worktree the file lists. */
  private async removeReady(repo: string, folder: string): Promise<boolean> {
    this.leave(repo, [folder]);
    let removed = false;
    await this.uses.queueChange({ checkout: repo }, async () => {
      removed = await this.attempt(repo, folder);
    });
    return removed;
  }

  /**
   * One try of a listed ready worktree's removal, where the caller holds the
   * queue of the repository's changes. Where git lists a linked worktree at the
   * folder, it runs `git worktree remove --force --force`, which removes it
   * locked or not, and unlocks nothing first, so git's lock names it until git
   * has removed it. Where git refuses, it runs `git worktree repair` of the
   * folder, which writes a gone or wrong `.git` file back, and the removal
   * once more, whose result is the try's, whatever the repair exits with. The
   * worktree leaves the list, and the file is written, once git lists no
   * worktree at the folder and no folder stands there; otherwise it stays
   * listed, and why it was not removed is kept for `leftWorktrees` while its
   * folder stands, which `ReadyUses.worktreesCounted` is told of where that
   * changes. Gives whether the try ended it.
   */
  private async attempt(repo: string, folder: string): Promise<boolean> {
    const before = JSON.stringify(this.leftWorktrees());
    let why: string | null = null;
    let listed: string | null = null;
    try {
      listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
    } catch (error) {
      why = unreadSays(repo, firstLine(error));
    }
    const own = listed === null ? undefined : linkedAt(listed, folder);
    if (own !== undefined) {
      const remove = (): Promise<string> => git(repo, ["worktree", "remove", "--force", "--force", own.folder]);
      try {
        await remove().catch(async () => {
          await git(repo, ["worktree", "repair", own.folder]).catch(() => "");
          return remove();
        });
      } catch (error) {
        why = firstLine(error);
      }
    }
    const stands = existsSync(folder);
    if (why === null && stands) why = unlistedSays(repo);
    if (why === null) {
      this.leaving.delete(folder);
      this.left.delete(folder);
      this.written();
    } else {
      console.error(`the ready worktree ${folder} was not removed: ${why}`);
      if (stands) this.left.set(folder, why);
      else this.left.delete(folder);
    }
    if (JSON.stringify(this.leftWorktrees()) !== before) this.uses.worktreesCounted();
    return why === null;
  }

  /** A folder for a new ready worktree of the repository: `<worktrees root>/<repository's folder name>/.owlery-ready-<six hexadecimal digits>`, one that does not stand and that the file does not list as leaving. */
  private folderFor(repo: string): string {
    const parent = join(this.options.worktreesRoot ?? worktreesRoot(process.env), basename(repo));
    for (;;) {
      const folder = join(parent, `${READY_PREFIX}${randomBytes(3).toString("hex")}`);
      if (!existsSync(folder) && !this.leaving.has(folder)) return folder;
    }
  }

  /**
   * Makes the repository's ready worktree from `from`, in the queue of
   * its changes: chooses a block of ports apart from every work item's and
   * every other ready worktree's, and adds the worktree detached at
   * `from.commit` and locked with `READY_REASON`. Then it copies the
   * included paths, and starts the command kept with the switch
   * (`runSetup`). A repository whose keeping keeps no command is ready once
   * the copy is whole. A worktree git refuses or did not finish making
   * (`worktree-making.ts#runAdd`), and a copy that fails, leave the state
   * failed with why, and the worktree is removed. Where the daemon's close
   * ended git, the worktree is removed in the same step of the queue, since
   * no later one runs, and the state stays as it was, so the next start makes
   * the ready worktree again.
   */
  private async make(repo: string, keeping: Keeping, from: MadeFrom): Promise<void> {
    keeping.made = from;
    this.enter(keeping, "waiting");
    const folder = this.folderFor(repo);
    let refused: string | null = null;
    await this.uses.queueChange({ checkout: repo }, async () => {
      // The block is held until the keeping lists it with the worktree, or the making failed or was ended.
      const claim = await this.uses.portClaims.claim();
      try {
        mkdirSync(dirname(folder), { recursive: true });
        refused = await runAdd(repo, folder, ["--detach", "--lock", "--reason", READY_REASON], from.commit, this.uses.ending.signal);
        if (refused === null) keeping.worktree = { folder, ports: claim.ports, setup: null };
      } catch (error) {
        refused = error instanceof Error ? error.message : String(error);
      } finally {
        claim.done();
      }
      if (refused === null || !this.closed) return;
      this.leave(repo, [folder]);
      await this.attempt(repo, folder);
    });
    if (this.closed) return;
    if (refused !== null) {
      // The worktree may stand where git failed after it made it.
      await this.removeReady(repo, folder);
      this.enter(keeping, "failed", `git did not make the ready worktree: ${String(refused)}`);
      return;
    }
    const ports = keeping.worktree?.ports ?? null;
    this.enter(keeping, "setting up");
    this.uses.worktreesCounted();
    const startedAt = (this.options.now ?? Date.now)();
    const own = from.own?.patterns ?? null;
    const copy = from.include === null && own === null ? { copied: [], copiedCount: 0, failed: [], failure: null } : await copyIncluded(repo, folder, CLONE, own);
    const copied: Copied = { copied: copy.copied, copiedCount: copy.copiedCount, failedCopies: copy.failed, failure: copy.failure };
    const copyFailed = copyFailedSays(copy);
    if (copyFailed !== null) return this.ended(repo, keeping, { state: "failed", exitCode: null, failure: copyFailed, startedAt, endedAt: (this.options.now ?? Date.now)() }, copied);
    if (keeping.command === null) return this.ended(repo, keeping, { state: "succeeded", exitCode: null, failure: null, startedAt, endedAt: (this.options.now ?? Date.now)() }, copied);
    this.runSetup(repo, keeping, folder, ports, copied);
  }

  /** Starts the ready setup's command, and keeps its run until it ends, which a step of the repository then takes (`ended`). The run tells the state it waits in and when its command starts. Whether the command may run is asked again at each start, since the run can wait long for its turn: an approval taken back or a command of the person's saved or cleared meanwhile starts nothing, and the refresh after it settles the ready worktree. */
  private runSetup(repo: string, keeping: Keeping, folder: string, ports: WorkItemPorts | null, copied: Copied): void {
    const command = keeping.command;
    if (command === null) return;
    const stop = new AbortController();
    const number = ++this.runCount;
    const told = (state: "waiting" | "setting up"): void => {
      if (this.runs.get(repo)?.number === number && keeping.state !== state) this.enter(keeping, state);
    };
    // The run is kept before it starts, since it tells its first state as it asks.
    const run: Running = { stop, number, ended: Promise.resolve({ state: "stopped" }) };
    this.runs.set(repo, run);
    const start: ReadyStart = (launch, cwd, base) => {
      if (!this.mayRun(repo, command)) throw new Error("its command is not one you approved or set.");
      return (this.options.readyStart ?? startInTerminal)(launch, cwd, base);
    };
    const ended = runReadySetup({ repo, folder, command, ports }, { giver: this.uses.turnGiver(), start, boundMs: this.options.readyBoundMs, now: this.options.now, told, stop: stop.signal });
    run.ended = ended;
    void ended.then(
      (end) =>
        this.step(repo, async () => {
          // A run a later step ended or replaced is that step's to settle.
          if (this.runs.get(repo)?.number !== number) return;
          this.runs.delete(repo);
          if (end.state !== "stopped") await this.ended(repo, keeping, end, copied);
        }),
      (error: unknown) => console.error(`the ready setup of ${repo} ended with an error: ${error instanceof Error ? error.message : String(error)}`),
    );
  }

  /**
   * Takes the end of a ready setup: one that succeeded leaves the worktree
   * ready, with its setup kept, and measures it; one that failed leaves the
   * state failed with why, and removes the worktree.
   */
  private async ended(repo: string, keeping: Keeping, end: Exclude<ReadySetupEnd, { state: "stopped" }>, copied: Copied): Promise<void> {
    const standing = keeping.worktree;
    if (standing === null) return;
    const begun: WorktreeSetup = { ...copied, command: keeping.command, paneId: null, state: "running", exitCode: null, failure: copied.failure, startedAt: end.startedAt, endedAt: null };
    const setup = endedSetup(begun, { exitCode: end.exitCode, failure: end.state === "failed" ? failedSays(end) : null }, end.endedAt);
    standing.setup = setup;
    if (setup.state === "failed") {
      // The state that says failed is told with the worktree gone, so it names no commit.
      await this.drop(repo, keeping, { state: "failed", why: setup.failure ?? failedSays(setup) });
      return;
    }
    this.enter(keeping, "ready");
    this.uses.measureFolder(standing.folder, (kilobytes) => {
      keeping.kilobytes = kilobytes;
      this.changed();
    });
  }
}
