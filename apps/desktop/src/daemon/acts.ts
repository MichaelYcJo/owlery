// The acts under way in the daemon, a subject of its own (#2049): what a
// person began and what Owlery changes, which a daemon with no client
// finishes before it ends by itself (`daemon-clients.ts#ClientsSubject.idled`)
// and which the app of another build does not cut
// (`../main/daemon-client.ts#runsNothing`). An act added later is marked by
// the place it runs in, and names itself nowhere:
//
// - a person's press is an act from its message until the daemon sends the
//   answer that carries the message's `requestId`, so a new kind of message
//   is one unless `ANSWERS_THE_WINDOW` lists it;
// - a change of a folder, a branch or a checkout, a commit of Owlery's and a
//   merge run in the queue of the repositories' changes (`change-queue.ts`)
//   or in the turn of a worktree (`daemon.ts#Daemon.wordCommits`), and each of
//   the two says itself what is under way there;
// - what runs in neither is a member of `ActsUses`.
//
// An act ends by the limit of the git, the `gh` or the hook it runs
// (`bounded-git.ts`, `github.ts#GITHUB_LIMIT_MS`), and one that has no end
// keeps the daemon for as long as any wait does (`stay.ts#STAY_LIMIT_MS`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { MessageKind } from "./daemon-handlers";

/** What settles once what is under way at a place now has ended, or nothing where nothing is. It never rejects. */
type UnderWay = Promise<unknown> | undefined;

/** The kinds of message whose work serves the window that asked and nothing else, so nobody misses it once that window is gone. Every other kind that carries a `requestId` is a person's press. */
const ANSWERS_THE_WINDOW: ReadonlySet<MessageKind> = new Set<MessageKind>([
  "composeReleaseNote",
  "conversations",
  "countUsers",
  "draftCarry",
  "exportLedger",
  "fetchBase",
  "listIssues",
  "listMilestoneIssues",
  "listMilestones",
  "listSource",
  "planAdoption",
  "planArchive",
  "planRecords",
  "planRelease",
  "planRename",
  "planRestore",
  "planSettle",
  "planWorkItem",
  "proposeRelease",
  "readAdoptions",
  "readBackRecords",
  "readBoardPath",
  "readCheckOutput",
  "readDiffFile",
  "readDiffFiles",
  "readFileAt",
  "readFolder",
  "readGateOutput",
  "readIssue",
  "readLedger",
  "readLineComments",
  "readLists",
  "readLoss",
  "readMark",
  "readMilestone",
  "readPath",
  "readPullRequestComments",
  "readRecordFile",
  "readSignIn",
  "readUnsavedEdit",
  "readWorkflowDraft",
  "readWorktreeFile",
  "refreshUsage",
  "searchIssues",
  "searchShared",
  "withdrawProposal",
]);

/** The presses the daemon answers with the lists alone where it takes them, so no answer says that they ended: the answer on who merges a release, which is stored before its handler returns, and the word on a release's number, which `ActsUses.numberWords` holds. */
const ANSWERED_BY_THE_LISTS: ReadonlySet<MessageKind> = new Set<MessageKind>(["answerReleaseMerge", "answerReleaseNumber"]);

/** Where an act runs besides a person's press, each asked for what is under way there now. */
export interface ActsUses {
  /** The changes of the repositories: a creation, a hand-over, a rename, an archive, a restore, a delete, a chain's start, a settle's commit and its carries and marks, the follow of a renamed branch, the making and the removal of a ready worktree. */
  changes: () => UnderWay;
  /** The turns of the worktrees: the daemon's commits there, a save and the person's own git acts, the press that opens a pull request, a merge with its last look, a rename of the work item's branch, a delete, and an archive that removes the folder. */
  worktrees: () => UnderWay;
  /** The words on the numbers of the releases. */
  numberWords: () => UnderWay;
  /** The turn of the watch of the pull requests, with the reads its reads owe. */
  watch: () => UnderWay;
  /** The reads of the releases' closes, under way or queued. */
  releaseCloses: () => UnderWay;
}

/** The last act asked for at each place, by the place, whose acts run one after another: what follows takes the place of what stands there. It knows which of all it was given have not ended, though the map holds the last alone. */
export class Turns extends Map<string, Promise<void>> {
  private readonly live = new Set<Promise<void>>();

  override set(place: string, end: Promise<void>): this {
    this.live.add(end);
    const ended = (): void => void this.live.delete(end);
    void end.then(ended, ended);
    return super.set(place, end);
  }

  /** What settles once every act asked for so far has ended, or nothing where each has. */
  underWay(): UnderWay {
    return this.live.size === 0 ? undefined : Promise.allSettled(this.live);
  }
}

/** One press under way: the promise of its end, and what ends it. */
interface Press {
  ended: Promise<void>;
  end: () => void;
}

export class Acts {
  // The presses under way, by the client that asked and the request's id, a client that left among them.
  private readonly presses = new Map<WebSocket, Map<number, Press>>();

  constructor(private readonly uses: ActsUses) {}

  /** Takes a client's message before its handler does: a person's press is under way from here on. */
  pressed(socket: WebSocket, message: ClientMessage): void {
    const { type, requestId } = message as { type: MessageKind; requestId?: unknown };
    if (typeof requestId !== "number" || ANSWERS_THE_WINDOW.has(type) || ANSWERED_BY_THE_LISTS.has(type)) return;
    let end = (): void => undefined;
    const ended = new Promise<void>((resolve) => (end = resolve));
    const own = this.presses.get(socket) ?? new Map<number, Press>();
    this.presses.set(socket, own.set(requestId, { ended, end }));
  }

  /** Takes a message the daemon sends one client, whether or not that client still stands: the answer to a press ends it. */
  answered(socket: WebSocket, message: ServerMessage): void {
    const { requestId } = message as { requestId?: number };
    const own = this.presses.get(socket);
    const press = requestId === undefined ? undefined : own?.get(requestId);
    if (own === undefined || requestId === undefined || press === undefined) return;
    own.delete(requestId);
    if (own.size === 0) this.presses.delete(socket);
    press.end();
  }

  /** What settles once each change under way now has ended: a person's press, a change of a repository, an act in a worktree's turn and a word on a release's number; nothing where none is. A daemon stopped meanwhile leaves it undone or half done. */
  changing(): UnderWay {
    const presses = [...this.presses.values()].flatMap((own) => [...own.values()].map(({ ended }) => ended));
    return together([...presses, this.uses.changes(), this.uses.worktrees(), this.uses.numberWords()]);
  }

  /** What settles once each read of GitHub that can lead to a change has ended: a turn of the watch and a read of a release's close; nothing where none is. No limit of the stay counts one: each ends by itself, and the daemon lets it end before its own exit. The next daemon makes one that was cut again from its start. */
  reading(): UnderWay {
    return together([this.uses.watch(), this.uses.releaseCloses()]);
  }
}

/** What settles once each that is under way has ended, or nothing where none is. */
function together(each: readonly UnderWay[]): UnderWay {
  const under = each.filter((one) => one !== undefined);
  return under.length === 0 ? undefined : Promise.allSettled(under);
}
