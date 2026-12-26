// The person's word on a chain that waits, one subject of the daemon. A
// person's `stopWaiting` stores a chain that rests on its request's hold or
// on the work its build is built after as `stopped`, and writes no file of
// the worktree. A person's `startBuildWithout` takes issues out of the `build-after:`
// block of a work item's plan, writes the word into its `routing.md`, commits
// both files alone and has the wait read again. It starts no chain: the
// hold's turn (`daemon-prerequisites.ts#PrerequisitesSubject`) is the one
// place that starts a chain resting on that wait, so a merge that ends the
// wait beside the word starts it once, and a daemon that ends after the
// commit leaves the read to the next one's start. What the word decides from
// what is read stands in `wait-word.ts`. The root (`daemon.ts#Daemon`) builds
// the subject once, and passes it by name the state it reads that other
// subjects share and the acts of other subjects it calls (`WaitWordUses`). It
// keeps no state of its own.
import { basename, join, relative } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { CommitBounds } from "./bounded-git";
import type { QueueChange } from "./change-queue";
import { ROUTING_TRAILER, START_WITHOUT_SUBJECT } from "./chain/record-names";
import { dayOf } from "./chain/routing";
import { uncommittedPaths } from "./commit-reads";
import type { ChainStartSubject } from "./daemon-chain-start";
import type { PrerequisitesSubject } from "./daemon-prerequisites";
import type { ReadsSubject } from "./daemon-reads";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import { workItemDirectory } from "./decision-record";
import { writeRecordFile } from "./record-writer";
import type { RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { takenBack } from "./route-change";
import { type StartWithout, type WordFiles, commitRefusedSays, looseSays, noCommitForWord, startWithoutAsked, startWithoutTurn, waitStopped, wordPaths, wordWritten } from "./wait-word";
import type { Refused } from "./word-taken";
import { commitPaths, whyNoCommit } from "./worktree-stands";

/** The options of the daemon the word reads, each as `daemon.ts#DaemonOptions` states it. */
export interface WaitWordOptions {
  now?: () => number;
}

/** The state of the daemon the word reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface WaitWordUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "workItem">;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, Promise<void>>;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: WorkItemsSubject["whyNoRun"];
  /** What runs in a work item: its chain, a working session of it, and a pane's stage or its worktree's gate. */
  whatRuns: WorkItemsSubject["whatRuns"];
  /** Runs an act in the worktree's turn, which a chain's start takes too, so no start begins between the word's last read and its commit. */
  inWorktree: WordSubject["inWorktree"];
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. The turn of each hold starts its chains in such a step. */
  queueChange: QueueChange;
  /** Stores a work item's chain and sends every client the lists that carry it. */
  chainSet: ChainStartSubject["chainSet"];
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** Has the hold of a repository's resting chains read again. */
  readAgain: PrerequisitesSubject["readAgain"];
  /** Reads one work item's branch again, and sends every client the lists once the read has ended. */
  readBranchNow: ReadsSubject["readBranchNow"];
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

/** The text of a file of a worktree, or null where none stands or it cannot be read. */
function textOrNone(file: string): string | null {
  try {
    return repositoryFileText(file);
  } catch {
    return null;
  }
}

export class WaitWordSubject {
  constructor(
    private readonly options: WaitWordOptions,
    private readonly uses: WaitWordUses,
  ) {}

  /**
   * Waits for the run that stored a chain's rest on a wait to end, where it has
   * not yet: a chain that just came to rest is shown at its wait, and a press
   * in that moment is of the wait and not of a run. A chain that runs is not
   * waited for. How the run ended is its own to say.
   */
  private async restSettled(workItemId: unknown): Promise<void> {
    if (typeof workItemId !== "number") return;
    const chain = this.uses.store.workItem(workItemId)?.item.chain;
    if (chain?.state === "rested") await this.uses.chains.get(workItemId)?.catch(() => undefined);
  }

  /** Takes a person's word that a build starts without work it waits for, at a client's `startBuildWithout` (`written`), and answers it: `done` once its commit is made and the read of the wait is asked for, or an `error` with the sentence that refused it. */
  startWithout(socket: WebSocket, message: Extract<ClientMessage, { type: "startBuildWithout" }>): void {
    const { requestId } = message;
    const take = async (): Promise<void> => {
      const asked = startWithoutAsked(message);
      const refused = "refused" in asked ? asked : await this.written(asked);
      this.uses.send(socket, refused === null ? { type: "done", requestId } : { type: "error", requestId, message: refused.refused });
    };
    take().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  /**
   * Stops a chain that rests on its request's hold or on the work its build
   * is built after, at a client's `stopWaiting`, and answers it: `done` once
   * the chain is stored `stopped` as `wait-word.ts#waitStopped` gives it, or
   * an `error` with the sentence that refused it. The chain is judged and
   * stored in one step of the queue of the repository's changes, where each
   * hold's turn finds a chain at rest and starts it, and in the worktree's
   * turn, which a chain's start takes also where the watch starts it outside
   * that queue. A stop in the worktree's turn alone could fall between the
   * hold's turn and the start it asks for, which first waits for a word being
   * written in the worktree. So a stop finds the chain at rest and no start
   * follows it, or finds it running and is refused. Where the run that
   * stored the rest has not ended yet, the stop waits for that end first
   * (`restSettled`), outside the queue, which the run's end may take. A press whose turn comes
   * after the daemon's close is answered with nothing.
   */
  stopWaiting(socket: WebSocket, message: Extract<ClientMessage, { type: "stopWaiting" }>): void {
    const { requestId, workItemId } = message as { requestId: number; workItemId: unknown };
    const take = async (): Promise<void> => {
      await this.restSettled(workItemId);
      await this.uses.queueChange({ workItem: workItemId }, async () => {
        const asked = typeof workItemId === "number" ? this.uses.store.workItem(workItemId) : undefined;
        if (asked === undefined) throw new Error(`no work item ${String(workItemId)}`);
        const { id, worktree } = asked.item;
        const refused = await this.uses.inWorktree(worktree, async () => {
          const now = (this.options.now ?? Date.now)();
          const stopped = waitStopped(this.uses.store.workItem(id)?.item, this.uses.chains.has(id), now, dayOf(now));
          if ("refused" in stopped) return stopped;
          this.uses.chainSet(id, stopped);
          return null;
        });
        if (refused !== null) throw new Error(refused.refused);
        this.uses.send(socket, { type: "done", requestId });
      });
    };
    take().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  /** Writes and commits the word in its worktree's turn (`committed`), then has the wait read again and the branch, or gives why it was refused, with nothing written. */
  private async written(word: StartWithout): Promise<Refused | null> {
    await this.restSettled(word.workItemId);
    const asked = this.uses.store.workItem(word.workItemId);
    if (asked === undefined) return { refused: `no work item ${String(word.workItemId)}` };
    const refused = await this.uses.inWorktree(asked.item.worktree, () => this.committed(word));
    if (refused !== null) return refused;
    this.uses.readAgain(asked.repository.id);
    this.uses.readBranchNow(word.workItemId);
    return null;
  }

  /**
   * The word's act in its worktree's turn. It asks whether the word is taken
   * (`wait-word.ts#startWithoutTurn`) before git reads anything and again once
   * git has answered, reads git for why the worktree takes no commit and for
   * the paths no commit holds, and refuses a word whose plan or routing is
   * among those, or was edited while git answered. It then writes both files
   * (`wait-word.ts#wordWritten`) and commits those two alone, with the trailer
   * that names the work item's directory. Where a write or the commit fails,
   * the word leaves both files again. Each is put back as
   * `route-change.ts#takenBack` gives it, so a name a rename of the branch
   * wrote there meanwhile stays, and so does no white space a hook changed.
   * Where the file holds other words by then, a hook's or a person's, the
   * word's own words alone go, found whatever white space stands between
   * them: the line of the routing, and the block's line of the plan, which
   * gives its place to the line before. The refusal names that file. It also
   * names one the word's words are not in, or not once, which is left as it
   * stands, since nothing then tells them from what another wrote.
   */
  private async committed(word: StartWithout): Promise<Refused | null> {
    const turn = () => startWithoutTurn({ whyNoRun: () => this.uses.whyNoRun(word.workItemId), workItem: () => this.uses.store.workItem(word.workItemId), chainRuns: () => this.uses.chains.has(word.workItemId), whatRuns: (item) => this.uses.whatRuns(item) });
    const opened = turn();
    if ("refused" in opened) return opened;
    const { worktree } = opened.held.item;
    const directory = workItemDirectory(worktree, opened.branch);
    if (directory === null) return { refused: `Nothing was written: no one directory of the worktree's records names the branch ${opened.branch}.` };
    const paths = wordPaths(relative(worktree, directory));
    const read = (): WordFiles | null => {
      const [plan, routing] = [textOrNone(join(worktree, paths.plan)), textOrNone(join(worktree, paths.routing))];
      return plan === null || routing === null ? null : { plan: { path: paths.plan, text: plan }, routing: { path: paths.routing, text: routing } };
    };
    const before = read();
    const why = noCommitForWord(await whyNoCommit(worktree, opened.branch));
    if (why !== null) return { refused: why };
    const uncommitted = await uncommittedPaths(worktree);
    const loose = [paths.plan, paths.routing].filter((path) => uncommitted.includes(path));
    if (loose.length > 0) return { refused: looseSays(loose) };
    // Git answered in later turns of the daemon's thread, so what it was asked under is read again, and nothing is waited for between these reads and the writes.
    const again = turn();
    if ("refused" in again) return again;
    const files = read();
    if (before === null || files === null) return { refused: `Nothing was written: ${paths.plan} or ${paths.routing} cannot be read in the worktree.` };
    const edited = (["plan", "routing"] as const).filter((each) => before[each].text !== files[each].text).map((each) => paths[each]);
    if (edited.length > 0) return { refused: looseSays(edited) };
    const texts = wordWritten(word, files, again.chain.waitsFor, dayOf((this.options.now ?? Date.now)()));
    if ("refused" in texts) return texts;
    const [plan, routing] = [join(worktree, paths.plan), join(worktree, paths.routing)];
    try {
      writeRecordFile(worktree, plan, texts.plan);
      writeRecordFile(worktree, routing, texts.routing);
      await commitPaths(worktree, again.branch, [paths.plan, paths.routing], START_WITHOUT_SUBJECT, [`${ROUTING_TRAILER}: ${basename(directory)}`], this.uses.commitBounds());
    } catch (error) {
      const [changed, unsure]: [string[], string[]] = [[], []];
      for (const each of ["plan", "routing"] as const) {
        const [file, before, written] = [join(worktree, paths[each]), files[each].text, texts[each]];
        const now = textOrNone(file);
        // Nothing was written yet, or a hook put the file back itself.
        if (now === before) continue;
        const back = takenBack(before, written, now);
        if (back !== null) {
          writeRecordFile(worktree, file, back);
          continue;
        }
        const [had, has] = [before.split(/\r?\n/u), written.split(/\r?\n/u)];
        const [gone = "", own = ""] = [had.find((line) => !has.includes(line)), has.find((line) => !had.includes(line))];
        const words = own.trim().split(/\s+/u).map((word) => word.replace(/[\\^$.*+?()[\]{}|]/gu, "\\$&")).join("\\s+");
        const found = own === "" || now === null ? [] : [...now.matchAll(new RegExp(`${gone === "" ? "\\s*" : ""}(?<!\\S)${words}(?!\\S)`, "gu"))];
        const [one] = found;
        if (now === null || one === undefined || found.length > 1) unsure.push(paths[each]);
        else {
          writeRecordFile(worktree, file, `${now.slice(0, one.index)}${gone}${now.slice(one.index + one[0].length)}`);
          changed.push(paths[each]);
        }
      }
      return { refused: commitRefusedSays(error instanceof Error ? error.message : String(error), changed, unsure) };
    }
    return null;
  }
}
