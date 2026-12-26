// The person's word on a chain that waits, one subject of the daemon: a
// person's `startBuildWithout`, which takes issues out of the `build-after:`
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
import { ROUTING_TRAILER, START_WITHOUT_SUBJECT } from "./chain/record-names";
import { dayOf } from "./chain/routing";
import { uncommittedPaths } from "./commit-reads";
import type { PrerequisitesSubject } from "./daemon-prerequisites";
import type { ReadsSubject } from "./daemon-reads";
import type { WordSubject } from "./daemon-word";
import type { WorkItemsSubject } from "./daemon-work-items";
import { workItemDirectory } from "./decision-record";
import { writeRecordFile } from "./record-writer";
import type { RepositoryStore } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { takenBack } from "./route-change";
import { type StartWithout, type WordFiles, commitRefusedSays, looseSays, noCommitForWord, startWithoutAsked, startWithoutTurn, wordPaths, wordWritten } from "./wait-word";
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
  chains: ReadonlyMap<number, unknown>;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: WorkItemsSubject["whyNoRun"];
  /** What runs in a work item: its chain, a working session of it, and a pane's stage or its worktree's gate. */
  whatRuns: WorkItemsSubject["whatRuns"];
  /** Runs an act in the worktree's turn, which a chain's start takes too, so no start begins between the word's last read and its commit. */
  inWorktree: WordSubject["inWorktree"];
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

  /** Writes and commits the word in its worktree's turn (`committed`), then has the wait read again and the branch, or gives why it was refused, with nothing written. */
  private async written(word: StartWithout): Promise<Refused | null> {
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
   * the word leaves both files again: the plan where it holds what the word
   * wrote, and the routing as `route-change.ts#takenBack` gives it, so a name
   * a rename of the branch wrote there meanwhile stays, and a file edited
   * otherwise meanwhile is left as it stands.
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
      if (textOrNone(plan) === texts.plan) writeRecordFile(worktree, plan, files.plan.text);
      const back = takenBack(files.routing.text, texts.routing, textOrNone(routing));
      if (back !== null) writeRecordFile(worktree, routing, back);
      return { refused: commitRefusedSays(error instanceof Error ? error.message : String(error)) };
    }
    return null;
  }
}
