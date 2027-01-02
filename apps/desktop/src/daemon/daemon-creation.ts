// The creation of a work item, a part of the work items' subject of the
// daemon: a creation from the form, from issues and by hand-over among it,
// the hand-over a release's opening asks for (`handOverFrom`), its plan, the fetch of the base it starts from, and the lists, the
// searches and the reads of the issues it picks from. The rest of the work
// items stands in `daemon-work-items.ts`. The root (`daemon.ts#Daemon`)
// builds it once, and passes it by name the state it reads that other
// subjects share and the acts of other subjects it calls (`CreationUses`).
// The checks of a creation's message, a plan's naming, a whole folder and the
// sentence of a worktree with no records place are decided in
// `creation-checks.ts`, which this subject calls where it checks.
import type { WebSocket } from "ws";
import { basename } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Release } from "../shared/protocol-release";
import type { RouteChoice } from "../shared/protocol-route";
import type { WorkItemWorkflow } from "../shared/protocol-work-item";
import { type RouteAnswer, dayOf } from "./chain/routing";
import type { CommitBounds } from "./bounded-git";
import { commitAt, makeBranch } from "./branch-making";
import { ROUTING_TRAILER } from "./chain/record-names";
import type { QueueChange } from "./change-queue";
import { checkNaming, creationAsked, noRecordsPlaceSays, wholeFolder } from "./creation-checks";
import type { MachineSubject } from "./daemon-machine";
import { type PanesSubject, shownCommand } from "./daemon-panes";
import type { RecordSubject } from "./daemon-record";
import type { RepositoriesSubject } from "./daemon-repositories";
import type { BranchReading, WorkItemsSubject } from "./daemon-work-items";
import type { GitHubCli } from "./github";
import { basePrefix } from "./hotfix-prefix";
import { workflowNamedAt } from "./inspection-state";
import { type PickedIssue, listIssues, readIssue, readPickedIssue, searchIssues } from "./issues";
import { routingSays } from "./release-opening";
import type { ReadyKeeper, ReadyTaken } from "./ready-worktree";
import type { RecordTimes } from "./record-times";
import { newSetup, personSetupIn } from "./person-setup";
import type { PortClaim, PortClaims } from "./port-claims";
import { onOwlChain, rootOf, rootlessAt } from "./records-place";
import type { Held, RepositoryStore } from "./repositories";
import { commandFrom, keptIn } from "./setup-command";
import { recordIssue } from "./stages-before-build";
import type { BaseFetches } from "./worktree-bases";
import { closed, git } from "./worktree-git";
import { removeBranch, removeWorktree } from "./worktree-loss";
import { repositoryOf } from "./worktree-repository";
import { beginSetup, readSetup, refuseMovedApproval } from "./worktree-setup";
import { type PortsOptions, noBlockSaid } from "./worktree-ports";
import { type Worktree, branchName, createWorktree, planWorktree, worktreesRoot } from "./worktrees";

/**
 * Removes what a creation from issue `number` made, once a later step of it
 * failed: the worktree, with every file the creation wrote there, and then
 * `owned`, the branch the creation made, where it made one, since git deletes
 * no branch a worktree has checked out. No hook of the repository runs for either.
 *
 * `owned` stays where it holds a commit that no other ref holds and that does
 * not carry the trailer of the issue's commit (`stages-before-build.ts#recordIssue`):
 * a hook of the repository can have made one. The undo then gives a sentence,
 * with a space before it, that names the branch and the newest such commit,
 * and logs it as well, since no window hears an answer the daemon's close cut
 * off. It gives an empty text otherwise.
 *
 * An undo that fails is logged, as is what git left of the branch's removal,
 * and the failure that called it is what the creation answers. Where git
 * cannot say what the branch holds, that is such a failure, and the branch
 * stays.
 */
async function undoCreation(place: Worktree, owned: string | null, number: number, configLimitMs?: number): Promise<string> {
  try {
    await removeWorktree(place.repo, place.worktree, true);
    if (owned !== null && (await commitAt(place.repo, owned)) !== null) {
      const [other] = (await git(place.repo, ["rev-list", "--max-count=1", "--invert-grep", `--grep=^${ROUTING_TRAILER}: `, `refs/heads/${owned}`, "--not", `--exclude=refs/heads/${owned}`, "--all"])).split("\n");
      if (other !== undefined && other !== "") {
        const left = ` The branch ${owned} was not removed: it holds the commit ${other}, which Owlery did not make.`;
        console.error(`the creation from issue #${String(number)} was undone but for its branch.${left}`);
        return left;
      }
    }
    const said = owned === null ? null : await removeBranch(place.repo, owned, configLimitMs, { hooks: "none" });
    if (said !== null) console.error(said);
  } catch (undo) {
    console.error(`the creation from issue #${String(number)} was not undone: ${undo instanceof Error ? undo.message : String(undo)}`);
  }
  return "";
}

/** What a creation that failed answers: its failure, and after it what its undo left (`undoCreation`), where it left something. */
const refusedWith = (error: unknown, left: string): unknown => (left === "" ? error : new Error(`${closed(error instanceof Error ? error.message : String(error))}${left}`));

/** The workflow a new worktree with no branch chooses at the commit it was checked out at (`inspection-state.ts#workflowNamedAt`), and null where git could not say, which the log then says. */
async function workflowOfNew(id: number, place: Worktree): Promise<WorkItemWorkflow | null> {
  try {
    return await workflowNamedAt(place.worktree, null, place.baseCommit);
  } catch (error) {
    console.error(`the workflow of work item ${String(id)} was not read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

/** What a hand-over is given: the repository's folder, the base its work items start from, as `createWorkItem` names one, the issues' numbers in order, the route, the setup command as the person was shown it, the setup command the person approved with it (`CreationSubject.approvedBy`) or null for none, which a release's opening and its take-on give, the size of each setup pane, and the release the hand-over is made for, or null for a hand-over from the form. */
export interface HandOverGiven {
  repo: string;
  base: string | undefined;
  numbers: readonly number[];
  route: RouteChoice | null;
  setupCommand: string | null;
  approves: string | null;
  cols: number;
  rows: number;
  release: Release | null;
}

/** The options of the daemon a creation reads, each as `daemon.ts#DaemonOptions` states it. */
export interface CreationOptions {
  worktreesRoot?: string;
  random?: () => number;
  now?: () => number;
  ports?: PortsOptions;
  configLimitMs?: number;
}

/** The state of the daemon a creation reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface CreationUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** When the daemon first read each block of each work item's record. */
  times: RecordTimes;
  /** The new commits last read for each work item, by its id. */
  commitCounts: Map<number, number | null>;
  /** How far each work item's branch was last read to be from its base branch, by the work item's id. */
  aheadCounts: Map<number, { ahead: number; behind: number } | null>;
  /** What was last read of each work item's branch, by the work item's id. */
  branches: Map<number, BranchReading>;
  /** The fetches of the bases work items start from. */
  fetches: BaseFetches;
  /** Fired once the daemon's close has waited for the acts it gives time, the making of a worktree among them. */
  ending: { readonly signal: AbortSignal };
  /** Settled as the daemon's close begins. */
  closes: Promise<void>;
  /** The acts of other subjects a creation calls, by the name the root holds each subject under. */
  machine: Pick<MachineSubject, "measureWorktree" | "planDisk">;
  panes: Pick<PanesSubject, "startSetup" | "startFirst">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  /** The choice of a block of ports, each held until its work item is stored or its making failed. */
  portClaims: Pick<PortClaims, "claim">;
  /** The keeper of ready worktrees: its refresh after a plan and after an approval of the setup command, and the take of a creation from the form. A creation's fetch of its base refreshes it through the listener of `worktree-bases.ts#BaseFetches`. */
  ready: Pick<ReadyKeeper, "refresh" | "take">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a work item. */
  broadcastInbox: () => void;
  /** Queues a step behind every change of its repository's folders and branches, and gives the promise of its end. */
  queueChange: QueueChange;
  /** Reads one work item's branch, and says whether anything the lists carry changed. */
  readBranch: (held: Held) => Promise<boolean>;
  /** Removes what the daemon keeps of a work item in its run folder: what its broad gate printed, the texts of its failed checks, and the commit of a stage's record it keeps until that stands (`stage-commit-kept.ts`). The copies kept of texts of an earlier work item of the id are a person's, so they are set aside (`taken-back-copies.ts#setCopiesAside`). */
  dropKept: (workItemId: number) => void;
  /** Takes out the pane records of the work items given (`daemon-resume.ts#ResumeSubject.dropWorkItems`). */
  dropPaneRecords: (ids: ReadonlySet<number>) => void;
  /** The environment the person's `gh` runs with. */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, run with the environment given. */
  githubCli: (env: Record<string, string>, worktree: string, does: "list the issues" | "search the issues" | "read the issue") => GitHubCli;
  /** The bounds of every commit the daemon makes. */
  commitBounds: () => CommitBounds;
  /** Whether a store keeps the folder's path for the restore of the work item whose folder an archive removed (`daemon-archive.ts#ArchiveSubject.holdsPath`), so no creation takes it. */
  takenPath: (folder: string) => boolean;
  /** Whether an archive removed the work item's folder (`daemon-archive.ts#ArchiveSubject.folderRemovedOf`): such a work item holds no block until its restore takes one. */
  folderRemoved: (workItemId: number) => boolean;
  /** Starts the judgment of the route a creation from an issue left to the orchestrator. */
  judgeRoute: (workItemId: number) => void;
  /** Starts the chain of a work item a hand-over made. */
  startHandedOver: (workItemId: number) => void;
  /** The acts of the repositories a creation calls. */
  chosenBase: RepositoriesSubject["chosenBase"];
  mergeBase: RepositoriesSubject["mergeBase"];
  personMergesOf: RepositoriesSubject["personMergesOf"];
  readRecords: RepositoriesSubject["readRecords"];
  /** The acts of the work items a creation calls. */
  workItemOf: WorkItemsSubject["workItemOf"];
}

export class CreationSubject {
  // Fired as the daemon's close begins: it ends the read of a creation's issue at once, before the wait the close gives the making of a worktree.
  private readonly closing = new AbortController();
  private readonly store: CreationUses["store"];
  private readonly times: CreationUses["times"];
  private readonly commitCounts: CreationUses["commitCounts"];
  private readonly aheadCounts: CreationUses["aheadCounts"];
  private readonly branches: CreationUses["branches"];
  private readonly fetches: CreationUses["fetches"];
  private readonly ending: CreationUses["ending"];
  private readonly machine: CreationUses["machine"];
  private readonly panes: CreationUses["panes"];
  private readonly record: CreationUses["record"];
  private readonly portClaims: CreationUses["portClaims"];
  private readonly ready: CreationUses["ready"];
  private readonly send: CreationUses["send"];
  private readonly broadcastInbox: CreationUses["broadcastInbox"];
  private readonly queueChange: CreationUses["queueChange"];
  private readonly readBranch: CreationUses["readBranch"];
  private readonly dropKept: CreationUses["dropKept"];
  private readonly dropPaneRecords: CreationUses["dropPaneRecords"];
  private readonly commandEnvironment: CreationUses["commandEnvironment"];
  private readonly githubCli: CreationUses["githubCli"];
  private readonly commitBounds: CreationUses["commitBounds"];
  private readonly takenPath: CreationUses["takenPath"];
  private readonly folderRemoved: CreationUses["folderRemoved"];
  private readonly judgeRoute: CreationUses["judgeRoute"];
  private readonly startHandedOver: CreationUses["startHandedOver"];
  private readonly chosenBase: CreationUses["chosenBase"];
  private readonly mergeBase: CreationUses["mergeBase"];
  private readonly personMergesOf: CreationUses["personMergesOf"];
  private readonly readRecords: CreationUses["readRecords"];
  private readonly workItemOf: CreationUses["workItemOf"];

  constructor(private readonly options: CreationOptions, uses: CreationUses) {
    this.store = uses.store;
    this.times = uses.times;
    this.commitCounts = uses.commitCounts;
    this.aheadCounts = uses.aheadCounts;
    this.branches = uses.branches;
    this.fetches = uses.fetches;
    this.ending = uses.ending;
    void uses.closes.then(() => this.closing.abort());
    this.machine = uses.machine;
    this.panes = uses.panes;
    this.record = uses.record;
    this.portClaims = uses.portClaims;
    this.ready = uses.ready;
    this.send = uses.send;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueChange = uses.queueChange;
    this.readBranch = uses.readBranch;
    this.dropKept = uses.dropKept;
    this.dropPaneRecords = uses.dropPaneRecords;
    this.commandEnvironment = uses.commandEnvironment;
    this.githubCli = uses.githubCli;
    this.commitBounds = uses.commitBounds;
    this.takenPath = uses.takenPath;
    this.folderRemoved = uses.folderRemoved;
    this.judgeRoute = uses.judgeRoute;
    this.startHandedOver = uses.startHandedOver;
    this.chosenBase = uses.chosenBase;
    this.mergeBase = uses.mergeBase;
    this.personMergesOf = uses.personMergesOf;
    this.readRecords = uses.readRecords;
    this.workItemOf = uses.workItemOf;
  }

  /** Creates a work item, from issues or by hand-over among it, at a client's `createWorkItem`, and answers it. */
  createWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "createWorkItem" }>): void {
    const create = async (unread: Error | null): Promise<void> => {
      // What the creation took of the repository's ready worktree, where it took it.
      const took: { taken: ReadyTaken | null } = { taken: null };
      // The hold on the block the creation chose, which each of its ways out lets go.
      let claim: PortClaim | null = null;
      try {
        // The message is checked first, inside the creation's turn of the queue: a hand-over's work items take their names and branches from their issues, so its title, name, branch and kind of pane are not read. A base and a branch that are texts reach git only as refs the repository holds.
        const { numbers, handing, route } = creationAsked(message);
        // A creation in a folder whose repository could not be read waits in no repository's order, so it makes nothing and answers with why.
        if (unread !== null) throw unread;
        const approves = await this.approvedBy(message);
        // A route is read before anything is made, and so is the base a merge would go into.
        if (route?.destination === "merge") await this.mergeBase(message.repo, message.base, handing ? { title: "" } : message);
        if (handing) {
          await this.handOver(socket, message, numbers, route, approves);
          return;
        }
        const [number] = numbers;
        // The issue is read again, so its record holds it as it stood when the person pressed Create, and nothing is made where gh cannot read it.
        const picked = number === undefined ? null : await this.pickedIssue(message.repo, number);
        // The block is chosen before anything is made, and no other choice gives it until the creation has stored its work item or failed.
        claim = await this.portClaims.claim();
        // A creation that names no branch takes the ready worktree where it is still what this creation would make, with the command this creation was shown.
        const take = async (repo: string, commit: string, folder: string): Promise<boolean> => (took.taken = await this.ready.take(repo, commit, folder, shownCommand(message))) !== null;
        const made = await createWorktree({ folder: message.repo, title: message.title, name: message.name, base: message.base, branch: message.branch, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, taken: this.takenPath, chosenBase: this.chosenBase, fetches: this.fetches, configLimitMs: this.options.configLimitMs, ended: this.ending.signal, take });
        // A taken worktree keeps the block its setup ran with, where it holds one, and the block chosen is free again once the creation ends.
        const ports = took.taken?.ports ?? claim.ports;
        // The issue's record is committed before the setup copies a path or runs a command, so nothing of the setup stands in the worktree an undo removes.
        const place = picked === null ? made : await this.recordPicked(made, message.title.trim() || basename(made.worktree), picked, route);
        this.keepApproval(place.repo, approves);
        // The included paths are copied before the work item is listed, so no pane of it starts before they stand. The command runs only as the form showed it, and a repository's command only as the person approved it. A taken worktree's setup ran ahead, and no pane starts for it.
        const setup = took.taken?.setup ?? (await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => keptIn(this.store, place.repo)));
        // A work item nobody named is called what its folder is, the number it got among it. The store adds the repository first where it does not keep it, and shows it again where it was hidden. A work item made from an issue is handed over, in a request of its own, whose batch the daemon holds it to.
        const stored = this.store.addWorkItem({ title: message.title.trim() || basename(place.worktree), ...place }, route, picked === null ? null : this.store.newRequest(), ports);
        if (ports === null) console.error(noBlockSaid(stored.item.id, this.options.ports?.pool));
        // The times of the records are keyed by a work item's id, which `repositories.json` gives. Where that file was lost, with none kept aside, its ids begin again, so what the store holds under the id given now was an earlier work item's. It is dropped here, as the id is given, and not at the daemon's start. After a file the daemon could not read, the next id is a drawn one (`repositories.ts#RepositoryStore`).
        this.times.drop([stored.item.id]);
        this.record.flushTimes();
        // What an earlier work item's broad gate printed, the texts of its failed checks and the records of its panes are kept under its id too, and are none of this one's: a record left would list another work item's pane in this one at the daemon's next start.
        this.dropKept(stored.item.id);
        this.dropPaneRecords(new Set([stored.item.id]));
        // A creation is also how a repository is added, so the inbox below says what it holds of the records place.
        this.readRecords(stored.repository);
        // The issue's record was committed a moment ago, so the answer carries the issue.
        if (picked !== null) this.record.readRecord(stored);
        if (place.branch === null) {
          // The worktree was checked out at its base commit a moment ago, so it holds nothing new, and git is asked only for the base's hotfix prefix, for the workflow the commit chooses and for its records root: a branch the worktree takes up at that commit is read under them, and no read asks again while the head and the base stand and the worktree holds no directory that names such a branch.
          this.commitCounts.set(stored.item.id, 0);
          if (place.baseBranch !== null) this.aheadCounts.set(stored.item.id, { ahead: 0, behind: 0 });
          const [prefix, workflow, rootless] = await Promise.all([basePrefix(place.worktree, place.baseBranch), workflowOfNew(stored.item.id, place), rootlessAt(place.worktree, place.baseCommit)]);
          this.branches.set(stored.item.id, { head: place.baseCommit, commits: [], changes: { files: 0, added: 0, removed: 0, list: [] }, inspection: null, verdict: null, marks: [], cameBack: null, route: null, reviewed: null, rootless, roles: null, skeleton: null, workflow, took: null, buildCommits: 0, buildTaken: false, built: false, framed: false, buildOwed: false, buildAfter: [], sinceMerge: null, prefix, directory: null });
        } else {
          // A branch the person picked holds whatever commits it holds, so git is asked, for its inspection too.
          await this.readBranch(stored);
        }
        // The setup pane starts first, and the answer carries the pane the creation named, or none where it named no kind of pane. A worktree whose setup runs no pane is measured now, and one whose setup runs at that pane's exit.
        if (this.panes.startSetup(socket, message, stored.item.id, place.worktree, setup)?.state !== "running") this.machine.measureWorktree(stored.item.id);
        const workItem = this.workItemOf(stored);
        // A creation that names no kind of pane opens none.
        const session = message.kind === undefined ? null : this.panes.startFirst(socket, { kind: message.kind, cols: message.cols, rows: message.rows }, workItem.worktree, workItem.id);
        this.send(socket, { type: "workItemCreated", requestId: message.requestId, workItem, session });
        this.broadcastInbox();
        // The route the person left to the orchestrator is judged from the issue once its records stand (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`).
        if (picked !== null && route?.route === "left") this.judgeRoute(stored.item.id);
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      } finally {
        claim?.done();
        took.taken?.done();
      }
    };
    void this.queueChange({ folder: message.repo }, create);
  }

  /** Answers a client's `listIssues` with the open issues of a repository. */
  listIssues(socket: WebSocket, message: Extract<ClientMessage, { type: "listIssues" }>): void {
    const list = async (): Promise<void> => {
      try {
        const repo = await this.issuesRepository(message.repo);
        const listed = await listIssues(this.githubCli(await this.commandEnvironment(), repo, "list the issues"));
        this.send(socket, { type: "issues", requestId: message.requestId, ...listed });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A list is a read of GitHub, so it waits behind no creation.
    void list();
  }

  /** Answers a client's `readIssue` with one issue of a repository. */
  readIssue(socket: WebSocket, message: Extract<ClientMessage, { type: "readIssue" }>): void {
    const view = async (): Promise<void> => {
      try {
        const { number } = message as { number: unknown };
        if (typeof number !== "number" || !Number.isSafeInteger(number) || number < 1) throw new Error(`an issue is read by its number, and ${JSON.stringify(number)} is none`);
        const repo = await this.issuesRepository(message.repo);
        const issue = await readIssue(this.githubCli(await this.commandEnvironment(), repo, "read the issue"), number);
        this.send(socket, { type: "issue", requestId: message.requestId, issue });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void view();
  }

  /** Answers a client's `searchIssues` with the issues of a repository its words find. */
  searchIssues(socket: WebSocket, message: Extract<ClientMessage, { type: "searchIssues" }>): void {
    const search = async (): Promise<void> => {
      try {
        const { words } = message as { words: unknown };
        if (typeof words !== "string" || words.trim() === "") throw new Error(`issues are searched by words, and ${JSON.stringify(words)} holds none`);
        const repo = await this.issuesRepository(message.repo);
        const found = await searchIssues(this.githubCli(await this.commandEnvironment(), repo, "search the issues"), words);
        this.send(socket, { type: "foundIssues", requestId: message.requestId, words, ...found });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A search is a read of GitHub, as a list is, so it waits behind no creation.
    void search();
  }

  /** Answers a client's `planWorkItem` with what a creation of the work item would make. */
  planWorkItem(socket: WebSocket, message: Extract<ClientMessage, { type: "planWorkItem" }>): void {
    const plan = async (): Promise<void> => {
      try {
        checkNaming(message);
        const planned = await planWorktree({ folder: message.repo, title: message.title, name: message.name, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, taken: this.takenPath, chosenBase: this.chosenBase });
        // The files are read from the main checkout, as a creation reads them. One that cannot be read names nothing here, and a creation says why. The setup is the one a new worktree gets, what the person set among it, and the two files' texts go beside it for the settings.
        const repo = await repositoryOf(message.repo).catch(() => null);
        const files = repo === null ? { include: false, patterns: null, command: null, unread: null } : await readSetup(repo);
        const named = newSetup(files, repo === null ? { command: null, patterns: null } : personSetupIn(this.store, repo));
        const disk = this.machine.planDisk(repo);
        // Whether the form offers a route is read from the main checkout, as a repository's chain is (`daemon-repositories.ts#RepositoriesSubject.readRecords`).
        this.send(socket, { type: "workItemPlan", requestId: message.requestId, ...planned, setupCommand: named.command, ...(repo === null ? {} : commandFrom(this.store, repo, named.command)), includes: named.includes, repositorySetup: { command: files.command, patterns: files.patterns }, ...(disk === undefined ? {} : { disk }), owl: repo !== null && onOwlChain(repo), personMerges: this.personMergesOf(repo) });
        // A plan is the moment a person is about to create, so the ready worktree is read against the repository as it stands now.
        if (repo !== null) void this.ready.refresh(repo);
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A plan is a read, so it is answered while a creation is under way and can name what that creation is about to take.
    void plan();
  }

  /** Fetches a remote's branch a creation would start from at a client's `fetchBase`, and answers it. */
  fetchBase(socket: WebSocket, message: Extract<ClientMessage, { type: "fetchBase" }>): void {
    const fetch = async (): Promise<void> => {
      try {
        // A folder that is not absolute would have git answer for the folder the daemon itself runs in, and a base that is no string never reaches git.
        wholeFolder(message.repo);
        if (typeof message.base !== "string") throw new Error(`a fetch names a branch, and ${JSON.stringify(message.base)} is none`);
        const fetched = await this.fetches.fetch(await repositoryOf(message.repo), message.base, { reuse: false });
        this.send(socket, { type: "baseFetched", requestId: message.requestId, ...fetched });
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // A fetch takes no branch and no folder, so it waits behind no creation, and a creation of the same base joins it.
    void fetch();
  }

  /**
   * Gives each work item of the store that holds no ports a block
   * (`port-claims.ts#PortClaims.claim`), in the store's order, as at the
   * daemon's start, where a work item an earlier build stored holds none and
   * one made while no block was free holds none. A block a work item holds is
   * kept and not probed. A work item whose folder an archive removed is given
   * none: its restore takes one, so the daemon's root calls this once it has
   * read the archives' stores. Where no block is free, the work item keeps none and
   * the daemon's log says so for it and for each after it, which are not
   * probed. A block the store cannot write is held in memory, and the log
   * says so.
   */
  async portsAtStart(): Promise<void> {
    let free = true;
    for (const { item } of this.store.workItems()) {
      if (item.ports !== null || this.folderRemoved(item.id)) continue;
      const claim = free ? await this.portClaims.claim() : null;
      if (claim === null || claim.ports === null) {
        claim?.done();
        free = false;
        console.error(noBlockSaid(item.id, this.options.ports?.pool));
        continue;
      }
      try {
        this.store.setWorkItem(item.id, { ports: claim.ports });
      } catch (error) {
        console.error(`the ports of work item ${String(item.id)} were not written: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        claim.done();
      }
    }
  }

  /** The main checkout of the repository a folder of a list, a search or a read of issues is inside, where `gh` resolves the repository. A folder that is not absolute, the empty one among them, would have git answer for the folder the daemon itself runs in (`creation-checks.ts#wholeFolder`). */
  private async issuesRepository(folder: unknown): Promise<string> {
    return repositoryOf(wholeFolder(folder));
  }

  /** The setup command a creation's message approves: the one its form showed, whole, where the message says that the person approved it (`approvesSetup`), and null otherwise. A text the repository's `.worktreesetup` does not hold now refuses the creation before anything is made (`worktree-setup.ts#refuseMovedApproval`), and the form then shows the text it holds, if any. */
  private async approvedBy(message: Extract<ClientMessage, { type: "createWorkItem" }>): Promise<string | null> {
    const shown = shownCommand(message);
    if (message.approvesSetup !== true || shown === null) return null;
    await refuseMovedApproval(await repositoryOf(message.repo), shown);
    return shown;
  }

  /** Keeps the setup command the person approved with a creation, where it approved one, with its repository, which is added first where the store does not hold it, and writes the store before any setup of the creation begins. The keeper of ready worktrees then reads the approval. */
  private keepApproval(repo: string, approves: string | null): void {
    if (approves === null) return;
    const { repository } = this.store.addRepository(repo);
    if (this.store.setRepository(repository.id, { setupApproved: approves }) === true) void this.ready.refresh(repo);
  }

  /**
   * The issue a creation names, read again with its body and its comments through the person's `gh` in the repository's main
   * checkout (`issues.ts#readPickedIssue`). The daemon's close ends the read, which comes before the creation makes anything,
   * so a creation the close ended leaves nothing made (`daemon.ts#Daemon.close`).
   */
  private async pickedIssue(folder: string, number: number): Promise<PickedIssue> {
    return readPickedIssue({ ...this.githubCli(await this.commandEnvironment(), await this.issuesRepository(folder), "read the issue"), ended: this.closing.signal }, number);
  }

  /**
   * The steps a creation from an issue takes once its worktree stands, before
   * anything else of the work item: it makes the work item's branch where
   * none was picked, named by `worktrees.ts#branchName` from the title and
   * made by `branch-making.ts#makeBranch`, which the daemon's close ends, so
   * the work item owns it, and a making git did not end well fails the
   * creation though the branch stands; it refuses
   * a worktree that holds no records root, with a sentence that names the
   * base or the picked branch (`creation-checks.ts#noRecordsPlaceSays`); and it writes and commits the issue's record
   * (`stages-before-build.ts#recordIssue`) under the daemon's bounds of a
   * commit, with the routing of the route the person chose in the form where
   * `route` gives one, answered on the day of the creation, and with the
   * framer and the crafter in its rows where `handedOver` says a hand-over
   * made it, and with the sentences of the release `release` names where a
   * release's opening made it (`chain/routing.ts#routingText`).
   * It gives the worktree as the work item is stored, with its branch. Where
   * a step fails, it removes the worktree, with every file the creation wrote
   * there, and the branch the creation made, a local branch made to track a
   * remote's among them, and throws what failed: no work item is kept. A
   * branch the person picked that was theirs stays, and so does one the
   * failed making of the branch left, since it is not the creation's. A
   * branch that holds a commit `undoCreation` reads as another's stays too,
   * and what is thrown names it. What the undo could not remove, the log says.
   */
  private async recordPicked(place: Worktree, title: string, issue: PickedIssue, route: RouteChoice | null, handedOver = false, release: Release | null = null): Promise<Worktree> {
    let made: string | null = null;
    try {
      let { branch } = place;
      if (branch === null) {
        branch = await branchName(place.repo, title, place.worktree);
        // A making that throws took back what was its own to remove (`branch-making.ts#makeBranch`), so only a branch it gave is the creation's to undo.
        const unfinished = await makeBranch(place.worktree, branch, this.ending.signal);
        made = branch;
        if (unfinished !== null) throw new Error(unfinished);
      }
      if (rootOf(place.worktree) === null) throw new Error(noRecordsPlaceSays(place));
      const now = (this.options.now ?? Date.now)();
      // The direct route is refused before a creation from an issue reaches here, so a route stands with its destination.
      const answer: RouteAnswer | null = route === null || route.route === "direct" || route.destination === null ? null : { route: route.route, destination: route.destination, answered: dayOf(now) };
      await recordIssue(place.worktree, branch, issue, now, this.commitBounds(), answer, handedOver, release === null ? null : routingSays(release, issue.number));
      return { ...place, branch, ownsBranch: place.ownsBranch || made !== null };
    } catch (error) {
      throw refusedWith(error, await undoCreation(place, made ?? (place.ownsBranch ? place.branch : null), issue.number, this.options.configLimitMs));
    }
  }

  /**
   * A creation that hands over its issues in one request: two or more
   * (`createWorkItem`'s `issues`), or one where the creation says so
   * (`createWorkItem`'s `handOver`). It reads every issue first, then makes
   * each work item as a creation from one issue does, named by its issue's
   * title, on a branch made from that title, from the base the creation
   * names: every worktree and its records' commit (`recordPicked`) before
   * any setup copies a path or runs a command. Where a step fails before the
   * first setup, it removes every worktree and every branch the creation
   * made, except a branch `undoCreation` leaves and names and what it could not remove, which the log says, keeps no work item, and throws a sentence that names the issue it
   * failed at. Each routing names the framer and the crafter. Each work
   * item is then stored under one request, its setup runs as one creation's
   * does, and no pane of the creation's kind starts: the work is handed
   * over, and nobody drives it from a pane. It answers `done` after the
   * lists that hold the work items, and then starts each work item's chain
   * (`daemon-chain-start.ts#ChainStartSubject.startHandedOver`).
   */
  private async handOver(socket: WebSocket, message: Extract<ClientMessage, { type: "createWorkItem" }>, numbers: readonly number[], route: RouteChoice | null, approves: string | null): Promise<void> {
    const stored = await this.handIssuesOver(socket, { repo: message.repo, base: message.base, numbers, route, setupCommand: shownCommand(message), approves, cols: message.cols, rows: message.rows, release: null });
    this.send(socket, { type: "done", requestId: message.requestId });
    // Nobody drives the work from a pane, so the daemon starts each chain, a judgment of a route left to the orchestrator among its stages.
    for (const held of stored) this.startHandedOver(held.item.id);
  }

  /**
   * A hand-over another subject of the daemon asks for, with no client's
   * message: a release's opening hands its picked issues over from the
   * release branch (`daemon-releases.ts#ReleasesSubject`). It runs in the
   * queue of changes as a creation does, hands the issues over as `handOver`
   * does, each routing with the sentences of the release `given` names, the setup pane of each work item sized as `given` names it, starts
   * each chain, and gives the request the work items share. Once its turn has
   * come it asks `given.starts`, which throws where the repository was removed
   * meanwhile, since the hand-over would add it to the lists again (#2194). No
   * removal runs beside it from then on. It throws the
   * sentence of the issue it failed at, and keeps no work item then.
   */
  async handOverFrom(socket: WebSocket, given: HandOverGiven & { starts: () => void }): Promise<number> {
    let request: number | null = null;
    let failure: unknown = null;
    await this.queueChange({ folder: given.repo }, async (unread) => {
      try {
        if (unread !== null) throw unread;
        given.starts();
        const stored = await this.handIssuesOver(socket, given);
        request = stored[0]?.item.request ?? null;
        for (const held of stored) this.startHandedOver(held.item.id);
      } catch (error) {
        failure = error;
      }
    });
    if (failure !== null) throw failure;
    if (request === null) throw new Error("the hand-over made no work item");
    return request;
  }

  /** The hand-over of `handOver` and `handOverFrom` (`handedOver`), which lets every block it chose go once it has stored its work items or failed. */
  private async handIssuesOver(socket: WebSocket, given: HandOverGiven): Promise<Held[]> {
    const claims: PortClaim[] = [];
    try {
      return await this.handedOver(socket, given, claims);
    } finally {
      for (const claim of claims) claim.done();
    }
  }

  /** The steps of a hand-over: it reads the issues, makes and stores the work items, runs their setups and sends every client the lists, and gives the work items it stored. It adds each block it chooses to `claims`, whose holds are the caller's to let go. */
  private async handedOver(socket: WebSocket, given: HandOverGiven, claims: PortClaim[]): Promise<Held[]> {
    const { numbers, route } = given;
    const message = { repo: given.repo, base: given.base, setupCommand: given.setupCommand, cols: given.cols, rows: given.rows };
    const failedAt = async <T>(number: number, step: () => Promise<T>): Promise<T> => {
      try {
        return await step();
      } catch (error) {
        throw new Error(`Issue #${String(number)} could not be handed over, so no work item was created: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    const picked: PickedIssue[] = [];
    for (const number of numbers) picked.push(await failedAt(number, () => this.pickedIssue(message.repo, number)));
    const places: { place: Worktree; title: string; number: number; claim: PortClaim }[] = [];
    try {
      for (const issue of picked) {
        // Each block is chosen before its worktree is made, apart from the blocks this request chose already, which it holds.
        const claim = await this.portClaims.claim();
        claims.push(claim);
        const made = await failedAt(issue.number, () => createWorktree({ folder: message.repo, title: issue.title, base: message.base, root: this.options.worktreesRoot ?? worktreesRoot(process.env), random: this.options.random, taken: this.takenPath, chosenBase: this.chosenBase, fetches: this.fetches, configLimitMs: this.options.configLimitMs, ended: this.ending.signal }));
        const title = issue.title.trim() || basename(made.worktree);
        places.push({ place: await failedAt(issue.number, () => this.recordPicked(made, title, issue, route, true, given.release)), title, number: issue.number, claim });
      }
    } catch (error) {
      // The last made goes first, so each undo meets the repository as its creation left it.
      let left = "";
      for (const { place, number } of places.reverse()) left += await undoCreation(place, place.ownsBranch ? place.branch : null, number, this.options.configLimitMs);
      throw refusedWith(error, left);
    }
    const request = this.store.newRequest();
    const stored: Held[] = [];
    const [first] = places;
    if (first !== undefined) this.keepApproval(first.place.repo, given.approves);
    for (const { place, title, claim: { ports } } of places) {
      // The included paths are copied, and the command runs only as for one creation: each work item's setup reads the files, the approval and the person's own setup as they stand when it begins.
      const setup = await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => keptIn(this.store, place.repo));
      const held = this.store.addWorkItem({ title, ...place }, route, request, ports);
      if (ports === null) console.error(noBlockSaid(held.item.id, this.options.ports?.pool));
      this.times.drop([held.item.id]);
      this.dropKept(held.item.id);
      this.dropPaneRecords(new Set([held.item.id]));
      stored.push(held);
      this.readRecords(held.repository);
      this.record.readRecord(held);
      await this.readBranch(held);
      if (this.panes.startSetup(socket, message, held.item.id, place.worktree, setup)?.state !== "running") this.machine.measureWorktree(held.item.id);
    }
    this.record.flushTimes();
    this.broadcastInbox();
    return stored;
  }
}
