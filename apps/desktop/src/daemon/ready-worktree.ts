// The keeper of ready worktrees, a subject of the daemon (#135): for each
// repository whose person turned keeping on, one worktree made ahead, as a
// creation from the form that names no base and no branch would make it,
// with the included paths copied and the command kept with the switch run
// with no pane, at the machine's last place (`ready-setup-run.ts`). git lists
// it locked with the reason `READY_REASON` (H1), and the keeper knows it by
// that reason alone, never by its folder's name. It counts among the
// worktrees that stand, and none is kept past the cap on worktrees or under
// the disk kept free (`heldBy`). It makes the ready worktree again where what
// it was made from moved (`ready-made-from.ts`), and at its start removes
// each one its file (`ready-worktrees-file.ts`) does not name as ready. A
// creation from the form takes it where it is still what that creation
// would make (`take`). The root (`daemon.ts#Daemon`) builds it once, and
// passes it by name what it reads of other subjects (`ReadyUses`).
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import type { PlanDisk } from "../shared/protocol-machine";
import type { ReadyWorktree } from "../shared/protocol-repository";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import { type MadeFrom, filesNow, madeFromNow, sameMadeFrom } from "./ready-made-from";
import { type ReadySetupEnd, type ReadyStart, runReadySetup } from "./ready-setup-run";
import { type Keeping, readKeepings, writeKeepings } from "./ready-worktrees-file";
import type { RepositoryStore } from "./repositories";
import type { TurnGiver } from "./turn-socket";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";
import { listedWorktrees, placeOf, removeWorktree } from "./worktree-loss";
import { type PortsOptions, chooseBlock } from "./worktree-ports";
import { MAIN_CHECKOUT } from "./worktree-repository";
import { copyIncluded, endedSetup, readSetup, setupOf } from "./worktree-setup";
import { worktreesRoot } from "./worktrees";

/** The reason git's lock of a ready worktree gives, spelt so, which `git worktree list --porcelain` prints as `locked owlery ready worktree`. */
export const READY_REASON = "owlery ready worktree";

/** The start of a ready worktree's folder name: the dot keeps it apart from every folder a title's slug gives. */
export const READY_PREFIX = ".owlery-ready-";

/** The sentence of a repository whose main checkout holds neither setup file, for which keeping is refused. */
export function noSetupSays(repo: string): string {
  return `${basename(repo)} holds neither .worktreeinclude nor .worktreesetup at the top of its main checkout, so there is no setup to keep a worktree ready with. Nothing was changed.`;
}

/** The sentence of a repository whose `.worktreesetup` holds another command than the one kept with the switch. */
export const COMMAND_CHANGED_READY = ".worktreesetup holds another command than the one shown when keeping was turned on, so no worktree is kept ready until you turn keeping on with the command it holds now.";

/** The sentence of a repository whose setup files were both removed since keeping was turned on. */
export const NO_SETUP_NOW = "The main checkout holds neither .worktreeinclude nor .worktreesetup now, so no worktree is kept ready.";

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

/** Decimal gigabytes to one place, as the Finder names a disk's bytes. */
const gigabytes = (bytes: number): string => `${String(Math.round(bytes / 1e8) / 10)} GB`;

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
  if (left < disk.keepFreeBytes) return `The disk would fall under the ${gigabytes(disk.keepFreeBytes)} kept free: ${gigabytes(disk.freeBytes)} free${disk.needsBytes === null ? "" : `, and a worktree of this repository takes ${String(Math.round(disk.needsBytes / 1e6))} MB`}.`;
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
  ports?: PortsOptions;
  now?: () => number;
  /** What starts a ready setup's command; `ready-setup-run.ts#startInTerminal` when absent. */
  readyStart?: ReadyStart;
  /** How long one start of a ready setup's command runs at most; `ready-setup-run.ts#READY_SETUP_BOUND_MS` when absent. */
  readyBoundMs?: number;
}

/** What the keeper reads of other subjects and the acts of theirs it calls, each by name. */
export interface ReadyUses {
  /** The repositories and their work items, whose blocks of ports a ready worktree's block stands apart from. */
  store: Pick<RepositoryStore, "repositories" | "workItems">;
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
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Sends every client the lists, whose repositories carry the ready worktree. */
  broadcastInbox: () => void;
}

/** What a creation took of a ready worktree: its setup as it ended, marked taken ready, its block of ports, and the end of the take, which the creation calls once it has stored its work item or failed. */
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
  private readonly keepings: Map<string, Keeping>;
  private readonly runs = new Map<string, Running>();
  /** The last step of each repository, which the next waits for, so the steps of one repository run one after another. */
  private readonly steps = new Map<string, Promise<void>>();
  /** The ready worktrees leaving, by their folder, each with its repository's main checkout's folder: a turn-off of a repository the store no longer keeps ended its keeping while the worktree stood, and git has not yet removed the worktree. The file lists them apart from the keepings, so a start visits each one's repository with keeping off, whether or not the store keeps the repository again by then, and removes the worktree whether or not git still lists it locked. */
  private readonly leaving: Map<string, string>;
  private runCount = 0;
  private closed = false;

  constructor(private readonly options: ReadyOptions, private readonly uses: ReadyUses) {
    const file = readKeepings(options.runDir);
    this.keepings = file.keepings;
    this.leaving = file.leaving;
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

  /**
   * Turns keeping on for the repository whose main checkout is `repo`, with
   * the command the window showed, or off with null, and resolves once the
   * switch is kept; the keeper then makes or removes the ready worktree in a
   * step of its own. A repository that holds neither setup file is refused
   * with `noSetupSays`, and nothing is kept. A turn-on with no command, whose
   * ready worktree holds only the included paths, is refused with a sentence
   * where the main checkout names no `.worktreeinclude` or could not be read,
   * and nothing is changed. A turn-on with the command kept already leaves a
   * ready worktree as it stands, and one whose setup failed is made again.
   */
  async setKeeping(repo: string, value: { setupCommand: string | null } | null): Promise<void> {
    if (value === null) {
      await this.step(repo, () => this.turnedOff(repo, true));
      return;
    }
    const named = await readSetup(repo).catch(() => null);
    if (named !== null && !named.include && named.command === null) throw new Error(noSetupSays(repo));
    // A window whose plan could not read `.worktreesetup` shows no command, and a ready worktree kept with none would be held as one whose command changed once the file reads again.
    if (value.setupCommand === null && named?.include !== true) {
      throw new Error(named === null ? `The main checkout of ${basename(repo)} could not be read, so no worktree is kept ready with no setup command. Nothing was changed.` : `${basename(repo)} holds a .worktreesetup and no .worktreeinclude at the top of its main checkout, so a worktree kept ready with no setup command would hold no setup. Nothing was changed.`);
    }
    // In a step of the repository, so a turn-off asked before it has ended first.
    await this.step(repo, async () => {
      const before = this.keepings.get(repo);
      const now = (this.options.now ?? Date.now)();
      const keeping: Keeping = before ?? { command: value.setupCommand, state: "waiting", why: null, since: now, made: null, worktree: null, kilobytes: null, taking: null };
      if (before !== undefined && (before.command !== value.setupCommand || before.state === "failed" || before.state === "held")) Object.assign(keeping, { command: value.setupCommand, state: "waiting", why: null, since: now });
      this.keepings.set(repo, keeping);
      this.changed();
    });
    void this.refresh(repo);
  }

  /** Turns keeping off for a repository the daemon no longer keeps, in a step of its own: the ready worktree's setup is ended and the worktree removed. */
  turnOff(repo: string): void {
    void this.step(repo, () => this.turnedOff(repo, false));
  }

  /**
   * Reads, in a step of its own, whether the repository's ready worktree is
   * still what a creation would make now, and makes it again where it is not
   * (`settle`), and gives the promise of that step's end, which no caller in
   * the daemon waits for. Nothing is read for a repository whose keeping is
   * off. The daemon calls it at a plan of a work item and after each fetch
   * of a base, a creation's and a hand-over's among them, the switch calls it
   * at its turn-on, and the keeper at its start.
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
   * setup succeeded, `commit` is the commit it was made at, `shown` is the command its setup ran, and both setup files
   * and the included paths still read as they did when it was made
   * (`ready-made-from.ts#filesNow`). A creation calls it inside the daemon's
   * queue of changes, which every step of the keeper's that adds or removes
   * a worktree waits for, so it reads the keeper's state at once and waits
   * for no step of the keeper's. Once the ready worktree is claimed, the
   * file names the take until the creation calls `done`, which also begins
   * a new ready worktree. A take git refuses removes the ready worktree,
   * begins a new one and gives null, and the creation makes its worktree as
   * before.
   */
  async take(repo: string, commit: string, folder: string, shown: string | null): Promise<ReadyTaken | null> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return null;
    // The files are read first, and every check after them at once, so no step of the keeper's acts between the checks and the claim: a step that removes the ready worktree empties `worktree`, and the one it makes next holds no setup until its command has run.
    const now = await filesNow(repo).catch(() => null);
    const standing = keeping.worktree;
    const setup = standing?.setup ?? null;
    const made = keeping.made;
    if (this.closed || now === null || standing === null || setup?.state !== "succeeded" || made === null || !sameMadeFrom(made, { commit, ...now }) || keeping.command !== shown) return null;
    keeping.worktree = null;
    keeping.taking = { from: standing.folder, to: folder };
    this.enter(keeping, "waiting");
    const done = (): void => {
      keeping.taking = null;
      this.changed();
      void this.refresh(repo);
    };
    try {
      await git(repo, ["worktree", "unlock", standing.folder]);
      await git(repo, ["worktree", "move", standing.folder, folder]);
    } catch (error) {
      console.error(`the ready worktree ${standing.folder} was not taken: ${error instanceof Error ? error.message : String(error)}`);
      // Removed here, inside the queue the creation holds, which `removeReady` would wait for.
      await removeWorktree(repo, standing.folder, true).catch((removal: unknown) => console.error(`the ready worktree ${standing.folder} was not removed: ${removal instanceof Error ? removal.message : String(removal)}`));
      done();
      return null;
    }
    return { setup: { ...setupOf(setup), takenReady: true }, ports: standing.ports, done };
  }

  /**
   * Finds the keeper's own ready worktrees again at the daemon's start. For
   * each repository the store keeps or the file names, it lists git's
   * worktrees, and unlocks and removes each one locked with `READY_REASON`
   * that the file does not name as the repository's ready one, whose setup
   * succeeded: one of a repository whose keeping is off, one the file does
   * not name, as after the file was lost, and one the daemon before stopped
   * while it was made or set up. It removes each ready worktree the file
   * lists as leaving, locked or not, and lists it until git has removed it.
   * Where the file names a take under way, it removes the ready worktree's
   * folder and the folder it was moved to, each where no work item holds it.
   * A repository the store no longer keeps has its keeping turned off. Each
   * repository whose keeping is on is then refreshed, so one whose ready
   * worktree was removed has a new one made, and the promise settles once
   * each refresh has ended, a setup it started running on. A worktree locked
   * with any other reason, or with none, is never touched.
   */
  async start(): Promise<void> {
    const kept = new Set(this.uses.store.repositories().map(({ folder }) => folder));
    // The file is written, and the clients told, only where the start changed what it holds.
    let altered = false;
    for (const repo of new Set([...kept, ...this.keepings.keys(), ...this.leaving.values()])) {
      await this.step(repo, async () => {
        if (!kept.has(repo)) altered = this.keepings.delete(repo) || altered;
        const keeping = this.keepings.get(repo);
        const own = keeping?.state === "ready" && keeping.worktree !== null ? placeOf(keeping.worktree.folder) : null;
        let listed: string;
        try {
          listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
        } catch {
          return;
        }
        for (const { folder } of listedWorktrees(listed).slice(1).filter(({ lockReason }) => lockReason === READY_REASON)) {
          if (placeOf(folder) !== own) await this.removeReady(repo, folder);
        }
        for (const [folder, of] of [...this.leaving]) {
          // A stop during git's removal may have left the worktree unlocked, which the loop above does not remove.
          if (of === repo && (await this.removeReady(repo, folder))) {
            this.leaving.delete(folder);
            altered = true;
          }
        }
        if (keeping?.worktree !== null && keeping !== undefined && own === null) {
          // A ready worktree the daemon before stopped at, unlocked by hand, is removed too: the file still names it.
          await this.removeReady(repo, keeping.worktree.folder);
          keeping.worktree = null;
          altered = true;
        }
        if (keeping?.taking !== null && keeping !== undefined) {
          // A take the daemon before stopped in: the ready worktree it unlocked and did not move goes, and so does the folder it moved it to where no work item holds that folder.
          const held = new Set(this.uses.store.workItems().map(({ item }) => placeOf(item.worktree)));
          for (const folder of [keeping.taking.from, keeping.taking.to]) if (!held.has(placeOf(folder))) await this.removeReady(repo, folder);
          // The refresh below writes the file, whose state the take left `waiting`.
          keeping.taking = null;
        }
      });
    }
    if (altered) this.changed();
    await Promise.all([...this.keepings.keys()].map((repo) => this.refresh(repo)));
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
    try {
      writeKeepings(this.options.runDir, this.keepings, this.leaving);
    } catch (error) {
      console.error(`the ready worktrees were not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.uses.broadcastInbox();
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

  /**
   * Decides, for a repository whose keeping is on, whether its ready worktree
   * stays: none is kept where `.worktreesetup` holds another command than
   * the one kept, where the main checkout holds neither setup file, where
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
    let named: Awaited<ReturnType<typeof readSetup>>;
    try {
      named = await readSetup(repo);
    } catch (error) {
      return unread(error);
    }
    if (!named.include && named.command === null) return this.hold(repo, keeping, NO_SETUP_NOW);
    if (named.command !== keeping.command) return this.hold(repo, keeping, COMMAND_CHANGED_READY);
    let now: MadeFrom;
    let stands: boolean;
    try {
      now = await madeFromNow(repo, this.uses.chosenBase);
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

  /** Turns keeping off: forgets the repository, telling it in the send that says no ready worktree stands, and removes the ready worktree where one stood. `kept` says whether the store still keeps the repository; where it does not, the file lists the ready worktree as leaving until that removal has ended (`drop`). */
  private async turnedOff(repo: string, kept: boolean): Promise<void> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return;
    await this.drop(repo, keeping, null, kept);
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
   * which frees its block of ports. Nothing is sent where no worktree stood
   * and the state does not change. Where `kept` says the store no longer
   * keeps a repository forgotten while its ready worktree stands, that
   * worktree is leaving: the file lists it until git has removed it, and a
   * second send then writes the file without it.
   */
  private async drop(repo: string, keeping: Keeping, next: { state: Keeping["state"]; why?: string } | null, kept = true): Promise<void> {
    const run = this.runs.get(repo);
    if (run !== undefined) {
      this.runs.delete(repo);
      run.stop.abort();
      await run.ended.catch(() => undefined);
    }
    const standing = keeping.worktree;
    keeping.worktree = null;
    // A start visits each repository the store keeps and removes the ready worktree the file does not name, so a turn-off of a repository the store keeps lists no worktree as leaving. One the store no longer keeps a start visits only where the file names it, and the file lists its worktree apart from the keepings, so the start finds keeping off even where the store keeps the repository again by then.
    const leaving = !kept && standing !== null ? standing.folder : null;
    if (next === null) {
      this.keepings.delete(repo);
      if (leaving !== null) this.leaving.set(leaving, repo);
      this.changed();
    } else if (!this.enter(keeping, next.state, next.why) && standing !== null) this.changed();
    if (standing === null) return;
    const removed = await this.removeReady(repo, standing.folder);
    this.uses.worktreesCounted();
    if (leaving !== null && removed) {
      this.leaving.delete(leaving);
      this.changed();
    }
  }

  /** Unlocks and removes a ready worktree with git, in the daemon's queue of changes, and gives whether the removal ran to its end. A removal that fails is logged; the next start finds the worktree by its lock where it still holds one, and by the file's list where a turn-off listed it as leaving. A removal whose turn in the queue comes after the daemon's close does not run. */
  private async removeReady(repo: string, folder: string): Promise<boolean> {
    let removed = false;
    await this.uses.queueChange(async () => {
      try {
        await git(repo, ["worktree", "unlock", folder]).catch(() => "");
        await removeWorktree(repo, folder, true);
        removed = true;
      } catch (error) {
        console.error(`the ready worktree ${folder} was not removed: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
    return removed;
  }

  /** A folder for a new ready worktree of the repository: `<worktrees root>/<repository's folder name>/.owlery-ready-<six hexadecimal digits>`, one that does not stand. */
  private folderFor(repo: string): string {
    const parent = join(this.options.worktreesRoot ?? worktreesRoot(process.env), basename(repo));
    for (;;) {
      const folder = join(parent, `${READY_PREFIX}${randomBytes(3).toString("hex")}`);
      if (!existsSync(folder)) return folder;
    }
  }

  /**
   * Makes the repository's ready worktree from `from`, in the daemon's queue
   * of changes: chooses a block of ports apart from every work item's and
   * every other ready worktree's, and adds the worktree detached at
   * `from.commit` and locked with `READY_REASON`. Then it copies the
   * included paths, and starts the command kept with the switch
   * (`runSetup`). A repository whose keeping keeps no command is ready once
   * the copy is whole. A worktree git refuses, and a copy that fails, leave
   * the state failed with why, and the worktree is removed.
   */
  private async make(repo: string, keeping: Keeping, from: MadeFrom): Promise<void> {
    keeping.made = from;
    this.enter(keeping, "waiting");
    const folder = this.folderFor(repo);
    let refused: string | null = null;
    await this.uses.queueChange(async () => {
      // The block is chosen in the queue, as a creation's is, so a creation that took the ready worktree has stored its work item with that block before this choice reads the store.
      const ports = await chooseBlock([...this.uses.store.workItems().map(({ item }) => item.ports), ...this.readyPorts()], this.options.ports);
      try {
        mkdirSync(dirname(folder), { recursive: true });
        await git(repo, ["worktree", "add", "--quiet", "--detach", "--lock", "--reason", READY_REASON, folder, from.commit]);
        keeping.worktree = { folder, ports, setup: null };
      } catch (error) {
        refused = error instanceof Error ? error.message : String(error);
      }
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
    const copy = from.include === null ? { copied: [], copiedCount: 0, failed: [], failure: null } : await copyIncluded(repo, folder);
    const copied: Copied = { copied: copy.copied, copiedCount: copy.copiedCount, failedCopies: copy.failed, failure: copy.failure };
    const copyFailed = copyFailedSays(copy);
    if (copyFailed !== null) return this.ended(repo, keeping, { state: "failed", exitCode: null, failure: copyFailed, startedAt, endedAt: (this.options.now ?? Date.now)() }, copied);
    if (keeping.command === null) return this.ended(repo, keeping, { state: "succeeded", exitCode: null, failure: null, startedAt, endedAt: (this.options.now ?? Date.now)() }, copied);
    this.runSetup(repo, keeping, folder, ports, copied);
  }

  /** Starts the ready setup's command, and keeps its run until it ends, which a step of the repository then takes (`ended`). The run tells the state it waits in and when its command starts. */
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
    const ended = runReadySetup({ repo, folder, command, ports }, { giver: this.uses.turnGiver(), start: this.options.readyStart, boundMs: this.options.readyBoundMs, now: this.options.now, told, stop: stop.signal });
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
