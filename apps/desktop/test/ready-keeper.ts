// The keeper of ready worktrees (`src/daemon/ready-worktree.ts`) over a
// repository of its own, as the files of its cases build it: the keeper of
// turns, a start that runs no process, whose command the case ends, the
// daemon's queue of changes, which a case can hold and close, and a copy of
// the file's world for each case. A file calls `keeperCases` in its body, so
// the world is that file's own (docs/testing.md *One world per file*).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach } from "vitest";
import type { PlanDisk } from "../src/shared/protocol-machine";
import type { ReadyWorktree } from "../src/shared/protocol-repository";
import type { WorkItemPorts } from "../src/shared/protocol-work-item";
import { ChangeQueue } from "../src/daemon/change-queue";
import { MachineTurns } from "../src/daemon/machine-turns";
import type { ReadyStart } from "../src/daemon/ready-setup-run";
import { PortClaims } from "../src/daemon/port-claims";
import { ReadyKeeper, type ReadyUses } from "../src/daemon/ready-worktree";
import { type HeavyRunTaken, turnGiver } from "../src/daemon/turn-socket";
import { readKeepings } from "./ready-file";
import type { StoredPersonSetup } from "../src/daemon/person-setup";
import { git, temporaryRepository } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";
import { worktreesListed } from "./worktrees-listed";

type Cleanups = (() => Promise<void> | void)[];

export const AT = 1_795_388_700_000;
export const COMMAND = "pnpm install\n";

/** One start of the command as the fake start saw it: its words, its folder and its environment, whether the keeper ended it, and the exit the case gives it. */
export interface Started {
  args: string[];
  cwd: string;
  env: Record<string, string>;
  ended: boolean;
  exit(exitCode: number): void;
}

/** A start that runs no process: each start is listed, exits when the case says, and ends with the signal SIGKILL, 9, when the keeper ends it. */
function fakeStart(): { start: ReadyStart; started: Started[] } {
  const started: Started[] = [];
  const start: ReadyStart = (command, cwd) => {
    let resolve: (exit: { exitCode: number; signal: number }) => void = () => {};
    const exited = new Promise<{ exitCode: number; signal: number }>((settle) => (resolve = settle));
    const run: Started = { args: command.args, cwd, env: command.env, ended: false, exit: (exitCode) => resolve({ exitCode, signal: 0 }) };
    started.push(run);
    return {
      exited,
      end: async () => {
        run.ended = true;
        resolve({ exitCode: 0, signal: 9 });
        await exited;
        return true;
      },
      stopMemory: () => null,
    };
  };
  return { start, started };
}

/**
 * The cases' cleanups, run after each case, the most recent first, and the
 * keepers of a world built once for the calling file: a repository whose
 * `.gitignore` ignores `.env`, holding the ignored `.env`, and a
 * `.worktreeinclude` that names it and a `.worktreesetup` that holds
 * `COMMAND`, neither of which git tracks, with an empty run folder beside it.
 */
export function keeperCases() {
  const cleanups: Cleanups = [];
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });
  const project = world(() => {
    const made = temporaryRepository();
    writeFileSync(join(made.repo, ".gitignore"), ".env\n");
    git(made.repo, "add", ".gitignore");
    git(made.repo, "commit", "--quiet", "-m", "ignore");
    writeFileSync(join(made.repo, ".env"), "KEY=main\n");
    writeFileSync(join(made.repo, ".worktreeinclude"), ".env\n");
    writeFileSync(join(made.repo, ".worktreesetup"), COMMAND);
    mkdirSync(join(made.base, "run"));
    return { base: made.base, repo: made.repo, root: made.root, runDir: join(made.base, "run") };
  });

  /** A keeper of the repository, with what it was given and what it told: the starts of its command, the lines of its runs, the folders it measured, what each send of the lists carried of the repository's ready worktree and what the file held at that send, how many times it told the machine its worktrees changed, and the room each refresh reads, which a case sets. `queueChange` queues a step of the repository's. `held` are the blocks the store's work items hold, `holders` the folders of the store's work items, which a case adds to, and `list` whether an unread list of repositories stands. */
  async function keeperOf(held: WorkItemPorts[] = []) {
    const made = await project.copy(cleanups);
    const turns = new MachineTurns({ limit: 1, now: () => AT, load: () => null });
    const kept: HeavyRunTaken[] = [];
    const giver = turnGiver(turns, { cores: 4, now: () => AT, kept: (run) => kept.push(run) });
    const { start, started } = fakeStart();
    const room: { disk: PlanDisk | undefined } = { disk: undefined };
    const measured: string[] = [];
    // The repositories the store keeps, which a case empties to read a repository the daemon no longer keeps.
    const repos = [made.repo];
    // The setup command the person approved, which a case changes.
    const approved: { command: string | undefined } = { command: COMMAND };
    // The setup the person set for the repository, which a case changes.
    const own: { now: StoredPersonSetup | undefined } = { now: undefined };
    const holders: string[] = [];
    // Whether a list of repositories the daemon could not read stands, which a case sets.
    const list = { awaited: false };
    // The daemon's queue of changes, an order for each repository, with the count of the steps queued, which a case reads where it holds the queue; a step whose turn comes once a case has closed it starts nothing, as after the daemon's close.
    const queue = { steps: 0, closed: false };
    const changes = new ChangeQueue({ store: () => ({ repositories: () => [], repository: () => undefined, workItem: () => undefined }), repositoryOf: () => Promise.reject(new Error("the keeper names the main checkout")), isClosed: () => queue.closed });
    const counted = { times: 0 };
    // What the daemon's close ends the making of a worktree with.
    const ending = new AbortController();
    const store = { repositories: () => repos.map((folder) => ({ folder, setupApproved: approved.command, setupOwn: own.now })), workItems: () => [...held.map((ports) => ({ item: { ports, worktree: "/work/held" } })), ...holders.map((worktree) => ({ item: { ports: null, worktree } }))], listAwaited: () => list.awaited } as unknown as ReadyUses["store"];
    // What each send of the lists carried of the repository's ready worktree, from the keeper made last, and what the file held as it was sent.
    const lists: (ReadyWorktree | null)[] = [];
    const files: ReturnType<typeof readKeepings>[] = [];
    let latest: ReadyKeeper | undefined;
    // The choice of every block, as the daemon holds it beside the keeper, whose probe refuses no port.
    const portClaims = new PortClaims({ ports: { refused: () => Promise.resolve(false) } }, { stored: () => [...held, ...(latest?.readyPorts() ?? [])] });
    const uses: ReadyUses = {
      store,
      portClaims,
      turnGiver: () => giver,
      planDisk: () => room.disk,
      measureFolder: (folder, keep) => {
        measured.push(folder);
        keep(1_024);
      },
      worktreesCounted: () => {
        counted.times += 1;
      },
      chosenBase: () => null,
      ending,
      queueChange: (changed, step) => {
        queue.steps += 1;
        return changes.queue(changed, step);
      },
      broadcastInbox: () => {
        lists.push(latest?.shown(made.repo) ?? null);
        files.push(readKeepings(made.runDir));
      },
    };
    const options = { runDir: made.runDir, worktreesRoot: made.root, now: () => AT, readyStart: start };
    /** A keeper on the run folder, as a daemon's, which the case's end closes. */
    const keeperNow = (): ReadyKeeper => {
      const keeper = new ReadyKeeper(options, uses);
      latest = keeper;
      cleanups.push(() => keeper.close());
      return keeper;
    };
    return { ...made, turns, kept, started, room, measured, repos, approved, own, held, holders, list, queue, ending, counted, lists, files, portClaims, queueChange: (step: () => Promise<void>) => uses.queueChange({ checkout: made.repo }, step), keeper: keeperNow(), again: keeperNow };
  }

  /** A ready worktree of the repository, made with keeping turned on and its command exited with 0. */
  async function readyOne(held: WorkItemPorts[] = []) {
    const k = await keeperOf(held);
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    (await startOf(k.started, 0)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    return k;
  }

  return { cleanups, keeperOf, readyOne };
}

/** One linked worktree as git lists it: its folder, its `HEAD`, whether it stands detached and the reason of its lock. */
type Linked = { folder: string; head: string; detached: boolean; lock: string | null };

/** The linked worktrees git lists. */
export const linked = (repo: string): Linked[] => linkedIn(git(repo, "worktree", "list", "--porcelain"));

/** The linked worktrees git lists, for a poll that reads them while the keeper's git makes or removes one: nothing where that git changed the list as it was read (`worktrees-listed.ts`), so the poll reads again. */
export function linkedMeanwhile(repo: string): Linked[] | undefined {
  const listed = worktreesListed(repo);
  return listed === undefined ? undefined : linkedIn(listed);
}

/** The linked worktrees of what `git worktree list --porcelain` printed. */
function linkedIn(listed: string): Linked[] {
  return listed
    .trim()
    .split("\n\n")
    .slice(1)
    .map((block) => {
      const lines = block.split("\n");
      const value = (key: string): string | null => lines.find((line) => line.startsWith(`${key} `))?.slice(key.length + 1) ?? null;
      return { folder: value("worktree") ?? "", head: value("HEAD") ?? "", detached: lines.includes("detached"), lock: value("locked") };
    });
}

/** What the keeper shows for the repository, once its state is `state`. */
export const reaches = (keeper: ReadyKeeper, repo: string, state: string) => until(() => (keeper.shown(repo)?.state === state ? keeper.shown(repo)! : undefined), `the ready worktree ${state}`);

/** The `n`th start of the command, once it has started. */
export const startOf = (started: Started[], n: number) => until(() => started[n], `start ${String(n + 1)} of the ready setup's command`);
