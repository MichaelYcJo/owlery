// The builder of the Changes tab: the diffs, the line comments and the
// person's own git acts; of the unsaved edits the Files tab hands over; and of
// the readings of a workflow file's or an inspector module's draft it asks for.
// The root (`daemon.ts#Daemon`) calls it at the place its parts take in the
// order of construction.
import type { Wiring } from "./daemon-parts";
import type { Held } from "./repositories";
import { DiffsSubject } from "./daemon-diffs";
import { LineCommentsSubject } from "./daemon-line-comments";
import { HandGitSubject } from "./daemon-hand-git";
import { UnsavedEditsSubject } from "./daemon-unsaved-edits";
import { WorkflowDraftsSubject } from "./daemon-workflow-drafts";
import { UnsavedEditStore } from "./unsaved-edits";

/** Builds the parts of the Changes tab, then the unsaved edits and the readings of a draft, in the order the root built them. */
export function wireChanges(root: Wiring): void {
  const { options, parts } = root;
  // Has the lists tell every client that a work item's folder is gone, where one was told otherwise, and answers whether they say so: not where the folder was back as the lists were composed. A daemon that closed tells nobody (`diff-reads.ts#whileStanding`, #1225).
  const tellGone = (held: Held): boolean => {
    if (root.isClosed() || parts.heldTold.saysGone(held)) return true;
    parts.clientsSubject.broadcastInbox();
    return parts.heldTold.saysGone(held);
  };
  parts.diffs = new DiffsSubject({ store: parts.store, turns: parts.turns, isClosed: root.isClosed, send: (socket, message) => parts.clientsSubject.send(socket, message), tellGone });
  parts.lineComments = new LineCommentsSubject({ store: parts.store, comments: parts.comments, chains: root.chains, diffs: parts.diffs, workflowOf: root.workflowOf, now: options.now ?? Date.now, isClosed: root.isClosed, send: (socket, message) => parts.clientsSubject.send(socket, message), broadcastInbox: () => parts.clientsSubject.broadcastInbox(), broadcast: (message) => parts.clientsSubject.broadcast(message), whyNoRun: (id) => parts.workItems.whyNoRun(id), works: (id) => parts.workItems.works(id), paneStageOf: (item) => parts.workItems.paneStageOf(item), inWorktree: (worktree, act) => parts.word.inWorktree(worktree, act), startChain: (id, byPerson) => parts.chainStart.startChain(id, byPerson), readBranchNow: (id) => parts.reads.readBranchNow(id), commitBounds: root.commitBounds, commentText: (id, event) => parts.pullRequest.commentText(id, event) });
  parts.handGit = new HandGitSubject({
    store: parts.store,
    turns: root.wordCommits,
    whyNoRun: (workItemId) => parts.workItems.whyNoRun(workItemId),
    whatRuns: (item) => parts.workItems.whatRuns(item),
    commitBounds: root.commitBounds,
    commandEnvironment: () => parts.pullRequest.commandEnvironment(),
    githubCli: (env, worktree, does) => parts.pullRequest.githubCli(env, worktree, does),
    isClosed: root.isClosed,
    send: (socket, message) => parts.clientsSubject.send(socket, message),
  });
  parts.unsavedEdits = new UnsavedEditsSubject({ store: parts.store, edits: new UnsavedEditStore(options.runDir, options.now, (id) => parts.store.workItem(id)?.item.title), isClosed: root.isClosed, send: (socket, message) => parts.clientsSubject.send(socket, message), broadcastInbox: () => parts.clientsSubject.broadcastInbox() });
  parts.workflowDrafts = new WorkflowDraftsSubject(options, { store: parts.store, isClosed: root.isClosed, send: (socket, message) => parts.clientsSubject.send(socket, message), tellGone });
}
