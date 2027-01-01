// The daemon's subject of releases (issue #919, `frame/design.md` H1 to H4):
// the dialog "Open a release"'s reads of a repository's milestones and of
// what an opening would take, the press that opens a release and the one
// that continues an opening that stopped, the answer again on who merges a
// release whose kept answer asks it (#1107), and the releases every client
// is sent in `ready` and `inbox`. A release opens on the repository's
// integration branch (`../shared/protocol-release.ts#INTEGRATION_BRANCH`,
// #1672's H1), and a repository holds one release on it that is not closed,
// so the plan and the press of another version are refused while one does
// (`release-opening.ts#holderOf`). An opening is a row of steps
// (`../shared/protocol-release.ts#OPENING_STEPS`), each passed over where it
// already holds: the fetch of the remote's default branch, the push of the
// release branch at the commit the fetch read, by its id and never by force,
// or the branch taken as the remote holds it; the release's milestone taken
// or made, with the opening's paragraph in its description once
// (`release-opening.ts#describedWith`); each picked issue not in it moved
// into it, one at a time in the person's order; and the hand-over of the
// issues from the release branch as one request, through the creation's own
// (`daemon-creation.ts#CreationSubject.handOverFrom`). The release is kept
// in `releases.json` (`releases.ts#ReleaseStore`) from the press, so a step
// that fails stops the opening there, keeps what was made, and a press that
// continues it runs the steps left. The press that takes issues on (#1238,
// `frame/design.md` T1 to T9) hands over issues an open release's milestone
// holds and that no work item of the release was made from: it adds each
// issue's line to the milestone's description first
// (`release-take-on.ts#describedWithTakeOn`), then hands the issues over from
// the release branch through the same hand-over, and keeps them with the
// release. No timer and no start of the daemon runs a step: each is the
// person's own act at a press, through their git and their `gh`. The presses
// of one repository run one after the other, a take-on's among them, and wait
// for none of another repository, whose hand-over can last as long as a hook
// of it does (#1981).
//
// The daemon's close ends each git and `gh` of a press under way and waits
// for it, and a press or a step whose turn comes after the close starts
// nothing.
import { join } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { WorkItemIssue } from "../shared/protocol-github";
import { INTEGRATION_BRANCH, type ListedRelease, OPENING_STEPS, type OpeningStep, type Release, isReleaseVersion, releaseMergeOf, releaseMilestoneTitle, releaseTag } from "../shared/protocol-release";
import { type Changed, ChangeQueue } from "./change-queue";
import { wholeFolder } from "./creation-checks";
import type { HandOverGiven } from "./daemon-creation";
import { workItemDirectory } from "./decision-record";
import { type GitHubCli, runProcess, whyFailed } from "./github";
import { readIssueRecord, ISSUE_FILE } from "./issue-record";
import { describeMilestone, issueMilestone, listMilestoneIssues, listMilestones, makeMilestone, milestoneTitled, readMilestone, readMilestoneIssues, setIssueMilestone } from "./milestones";
import { type MemberWorkItem, membersOf, releaseOfWorkItem } from "../shared/release-members";
import { type OpeningInput, answersOf, describedWith, heldRefusal, holderOf, inputRefusal, issuesToMove, mergeOffered, standingRefusal, stoppedRefusal, takenDescription } from "./release-opening";
import { describedWithTakeOn, outsideRefusal, takeOnRefusal } from "./release-take-on";
import { ReleaseLeft } from "./release-removal";
import { ReleaseStore } from "./releases";
import type { Held, RepositoryStore, StoredRepository } from "./repositories";
import { repositoryFileText } from "./repository-file";
import { repositoryOf } from "./worktree-repository";
import { newSetup, personSetupIn } from "./person-setup";
import { commandFrom } from "./setup-command";
import { readSetup } from "./worktree-setup";

/** What Owlery cannot do without `gh`, as the end of the sentence that says no `gh` stands on the login shell's `PATH`. */
export type ReleasesDoes = "list the milestones" | "open the release" | "hand the issues over";

/** What the person does after `gh auth login` where a take-on's call of `gh` found it not logged in. */
const TAKE_ON_AGAIN = "hand the issue over again";

/** The size of a setup pane an opening's hand-over starts: the size a pane the daemon restores with no client takes. */
export const SETUP_SIZE = { cols: 80, rows: 24 } as const;

/** What `git ls-remote --symref <remote> HEAD <branch> <tag>` says of a release: the branch the remote's `HEAD` names, or null where it names none, and whether the remote holds the release's branch and its tag. */
export interface RemoteRead {
  defaultBranch: string | null;
  branchStands: boolean;
  tagStands: boolean;
}

/** What `git ls-remote --symref` printed, read for the release branch `branch` and the tag `tag`. */
export function remoteReadOf(text: string, branch: string, tag: string): RemoteRead {
  let defaultBranch: string | null = null;
  const refs = new Set<string>();
  for (const line of text.split("\n")) {
    const [left = "", right = ""] = line.split("\t");
    const symref = /^ref: refs\/heads\/(.+)$/u.exec(left);
    if (symref !== null && right === "HEAD") defaultBranch = symref[1] ?? null;
    else if (right !== "") refs.add(right);
  }
  return { defaultBranch, branchStands: refs.has(`refs/heads/${branch}`), tagStands: refs.has(`refs/tags/${tag}`) || refs.has(`refs/tags/${tag}^{}`) };
}

/** The remote a release is pushed to among a clone's remotes, as `git remote` lists them: the only one, or `origin` among several. It throws a sentence where there is none, and where several stand and none is `origin`. */
export function releaseRemoteOf(names: readonly string[]): string {
  const [only] = names;
  if (names.length === 1 && only !== undefined) return only;
  if (names.includes("origin")) return "origin";
  if (names.length === 0) throw new Error("The repository has no remote, so Owlery has nowhere to push the release branch: add the remote on GitHub to the clone first");
  throw new Error(`The repository has the remotes ${names.join(", ")}, and none of them is named origin, so Owlery cannot tell which one to push the release branch to`);
}

/** The milestone's number a client's message names, which a client can send as anything. It throws a sentence where it is none. */
function milestoneNumber({ milestone }: { milestone?: unknown }): number {
  if (typeof milestone !== "number" || !Number.isSafeInteger(milestone) || milestone < 1) throw new Error(`a milestone's issues are listed by its number, and ${JSON.stringify(milestone) ?? "nothing"} is none`);
  return milestone;
}

/** The options of the daemon the releases read, each as `daemon.ts#DaemonOptions` states it. */
export interface ReleasesOptions {
  runDir?: string;
  now?: () => number;
  /** Whether the daemon runs the close of its releases, as `daemon-release-close.ts#ReleaseCloseOptions.releaseClose` states it. */
  releaseClose?: boolean;
}

/** The state of the daemon the releases read, and the acts of other subjects they call, each by name. */
export interface ReleasesUses {
  /** The repositories and their work items. */
  store: Pick<RepositoryStore, "repositories" | "repository" | "workItem" | "workItems">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client the lists, which carry the releases. */
  broadcastInbox: () => void;
  /** The environment the person's git and `gh` run with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: ReleasesDoes) => GitHubCli;
  /** The patterns of the branches the person merges in the repository of a folder (`daemon-repositories.ts#RepositoriesSubject.personMergesOf`). */
  personMergesOf: (folder: string | null) => string[];
  /** The creation's hand-over with no client's message (`daemon-creation.ts#CreationSubject.handOverFrom`). */
  handOverFrom: (socket: WebSocket, given: HandOverGiven & { starts: () => void }) => Promise<number>;
  /** What the daemon holds of a release's milestone, as the lists carry it (`daemon-release-milestones.ts#ReleaseMilestonesSubject.shown`). */
  milestoneShown: (release: Release) => Pick<ListedRelease, "milestoneIssues" | "milestoneFailure">;
  /** Whether a write for a release of a repository may start (`release-removal.ts#ReleaseRemovals.stands`, #2194). */
  stands: (repositoryId: number) => boolean;
  /** The issue of a work item whose folder an archive or a person removed, null where none is known, or undefined where its folder stands and answers (`daemon-record.ts#RecordSubject.issueWithoutFolder`). */
  issueWithoutFolder: (held: Held) => WorkItemIssue | null | undefined;
  /** Has the follow read a release's milestone at once, at the end of an opening and of a take-on (`daemon-release-milestones.ts#ReleaseMilestonesSubject.readNow`). */
  readMilestoneNow: (id: number) => void;
}

/** What one opening's steps carry from one step to the next: the clone's folder, the person's `gh` and git, and the commit the fetch read, where it read one. */
interface Opening {
  folder: string;
  cli: GitHubCli;
  git: (args: readonly string[]) => Promise<string>;
  socket: WebSocket;
  setupCommand: string | null;
  standing: boolean;
  commit: string | null;
}

export class ReleasesSubject {
  readonly releases: ReleaseStore;
  private readonly closing = new AbortController();
  // Every request under way, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The presses that open or continue a release or take issues on, in an order of each repository's as the changes of its folders have one, and apart from those, which a press's hand-over waits among. A press after the close is run here too, since it is refused and not passed over (`inTurn`).
  private readonly presses = new ChangeQueue({ store: () => this.uses.store, repositoryOf, isClosed: () => false });

  constructor(
    private readonly options: ReleasesOptions,
    private readonly uses: ReleasesUses,
  ) {
    this.releases = new ReleaseStore(options.runDir, options.now ?? Date.now);
  }

  /** Every release the daemon keeps, each with its repository's folder, or null where the daemon keeps no such repository, and what the daemon holds of its milestone. */
  listed(): ListedRelease[] {
    const folders = new Map(this.uses.store.repositories().map((repository) => [repository.id, repository.folder]));
    return this.releases.releases().map((release) => ({ ...release, repo: folders.get(release.repositoryId) ?? null, ...this.uses.milestoneShown(release) }));
  }

  /**
   * The release a work item of the repository `repositoryId` belongs to
   * (`../shared/release-members.ts#releaseOfWorkItem`, #1672's H3), as the frame
   * stage's prompt reads it (#919's H6, #1250), or null where it belongs to
   * none or to one that reads `closed`. On a branch releases share, a work
   * item made after a release closed and before the next one opens is that
   * release's by H3, and that release's order, issues and version's move are
   * a released milestone's, which no framer builds from.
   */
  releaseOf(repositoryId: number, item: MemberWorkItem): Release | null {
    const release = releaseOfWorkItem(this.releases.releases(), repositoryId, item);
    return release === null || release.state === "closed" ? null : release;
  }

  /** What `ready` says of a `releases.json` the store could not read at the daemon's start (`releases.ts#ReleaseStore.setAside`), and nothing where it read its file or found none. */
  notice(): { releasesNotice?: string } {
    const aside = this.releases.setAside();
    return aside === null ? {} : { releasesNotice: aside.says };
  }

  /** Answers a client's `listMilestones` with the open milestones of the repository. What the person does again after a `gh auth login` is where they asked: on the board, or in the dialog. */
  listMilestones(socket: WebSocket, message: Extract<ClientMessage, { type: "listMilestones" }>): void {
    this.answer(socket, message.requestId, async () => {
      const listed = await listMilestones(await this.cli(await this.checkout(message.repo), "list the milestones"), message.for === "board" ? "open the board again" : undefined);
      this.uses.send(socket, { type: "milestones", requestId: message.requestId, ...listed });
    });
  }

  /** Answers a client's `listMilestoneIssues` with the open issues of the milestone it names by number. */
  listMilestoneIssues(socket: WebSocket, message: Extract<ClientMessage, { type: "listMilestoneIssues" }>): void {
    this.answer(socket, message.requestId, async () => {
      const milestone = milestoneNumber(message);
      const listed = await listMilestoneIssues(await this.cli(await this.checkout(message.repo), "list the milestones"), milestone);
      this.uses.send(socket, { type: "milestoneIssues", requestId: message.requestId, milestone, ...listed });
    });
  }

  /** Answers a client's `readMilestone` with the issues of the milestone it names by number, open and closed, as the board draws them (#1004). Nothing of the answer is kept. */
  readMilestone(socket: WebSocket, message: Extract<ClientMessage, { type: "readMilestone" }>): void {
    this.answer(socket, message.requestId, async () => {
      const milestone = milestoneNumber(message);
      const read = await readMilestoneIssues(await this.cli(await this.checkout(message.repo), "list the milestones"), milestone, "the milestone");
      this.uses.send(socket, { type: "milestoneRead", requestId: message.requestId, milestone, issues: { ...read, readAt: (this.options.now ?? Date.now)() } });
    });
  }

  /**
   * Answers a client's `planRelease` with what an opening of the version
   * would take and make: the integration branch, or the branch a release of
   * the version whose opening stopped keeps, which its continue takes
   * (#1672's O6). Where another release of the repository holds the
   * integration branch (`release-opening.ts#holderOf`), it answers with an
   * `error` that carries the press's refusal (O5). Nothing is made.
   */
  planRelease(socket: WebSocket, message: Extract<ClientMessage, { type: "planRelease" }>): void {
    this.answer(socket, message.requestId, async () => {
      const { version } = message as { version?: unknown };
      // The refusal of the version is the opening's own, read first of its input.
      if (typeof version !== "string" || !isReleaseVersion(version)) throw new Error(inputRefusal(message as unknown as OpeningInput, [], null) ?? "no version");
      const folder = await this.checkout(message.repo);
      const repository = this.uses.store.repositories().find((kept) => kept.folder === folder);
      const held = repository === undefined ? undefined : this.heldOf(repository.id, version);
      const holder = repository === undefined ? null : holderOf(this.releases.releases(), repository.id);
      if (holder !== null && held === undefined) throw new Error(heldRefusal(holder));
      const branch = held?.state === "opening" ? held.branch : INTEGRATION_BRANCH;
      const remote = releaseRemoteOf(await this.remotes(folder));
      const cli = await this.cli(folder, "list the milestones");
      const read = remoteReadOf(await this.gitOf(folder, cli)(["ls-remote", "--symref", remote, "HEAD", `refs/heads/${branch}`, `refs/tags/${releaseTag(version)}`]), branch, releaseTag(version));
      const milestone = await milestoneTitled(cli, releaseMilestoneTitle(version));
      const setup = newSetup(await readSetup(folder), personSetupIn(this.uses.store, folder));
      this.uses.send(socket, {
        type: "releasePlan",
        requestId: message.requestId,
        version,
        branch,
        milestoneTitle: releaseMilestoneTitle(version),
        remote,
        defaultBranch: read.defaultBranch,
        mergeOffered: mergeOffered(branch, this.uses.personMergesOf(folder), read.defaultBranch),
        branchStands: read.branchStands,
        milestoneStands: milestone?.state === "open",
        setupCommand: setup.command,
        ...commandFrom(this.uses.store, folder, setup.command),
        includes: setup.includes,
      });
    });
  }

  /**
   * Opens a release at a client's `openRelease`, after the presses of its
   * repository before it. It refuses, before anything is pushed, written or kept, what
   * `release-opening.ts#inputRefusal` refuses, a folder of no repository the
   * daemon keeps, a repository with no remote to push to, a `gh` that is
   * missing or not logged in, a remote whose default branch cannot be read,
   * and what `release-opening.ts#standingRefusal` refuses. A press for a
   * version whose opening the daemon holds stopped continues that opening on
   * the branch it keeps, where it names the issues, the issue that moves the
   * version, the order, the route and who merges the release as that opening
   * holds them, and is refused with a sentence otherwise
   * (`release-opening.ts#stoppedRefusal`); its proposal is not compared, and
   * the opening keeps the proposal of its first press (issue #1677, A11).
   * Any other press is refused while a release of the repository holds the
   * integration branch (`release-opening.ts#heldRefusal`, #1672's O4).
   * Otherwise it keeps the release `opening` on the integration branch, with
   * the proposal its press carried (issue #1677, H2), and runs its steps
   * (`run`).
   */
  openRelease(socket: WebSocket, message: Extract<ClientMessage, { type: "openRelease" }>): void {
    this.inTurn(socket, message.requestId, { folder: message.repo }, async () => {
      const folder = await this.checkout(message.repo);
      const repository = this.repositoryAt(folder);
      const { version } = message as { version?: unknown };
      if (typeof version !== "string" || !isReleaseVersion(version)) throw new Error(inputRefusal(message, [], null) ?? "no version");
      const held = this.heldOf(repository.id, version);
      if (held?.state === "open") throw new Error(standingRefusal(version, { tagStands: false, milestoneClosed: false, heldOpen: true }) ?? "");
      if (held !== undefined) {
        // A press that names other issues or answers than the stopped opening holds would be dropped by a continue, which runs the steps on what the release holds, so it is refused and says so.
        const route = message.route as { route?: unknown; destination?: unknown } | undefined;
        const asked = JSON.stringify([message.issues, message.versionMove, message.order, route?.route, route?.destination, message.releaseMerge]);
        const kept = JSON.stringify([held.issues, held.versionMove, held.order, held.answers.route.route, held.answers.route.destination, held.answers.releaseMerge.by]);
        if (asked !== kept) throw new Error(stoppedRefusal(held));
        return this.run(socket, held.id, message);
      }
      const holder = holderOf(this.releases.releases(), repository.id);
      if (holder !== null) throw new Error(heldRefusal(holder));
      const remote = releaseRemoteOf(await this.remotes(folder));
      const cli = await this.cli(folder, "open the release");
      const read = remoteReadOf(await this.gitOf(folder, cli)(["ls-remote", "--symref", remote, "HEAD", `refs/heads/${INTEGRATION_BRANCH}`, `refs/tags/${releaseTag(version)}`]), INTEGRATION_BRANCH, releaseTag(version));
      if (read.defaultBranch === null) throw new Error(`The default branch of ${remote} cannot be read, so Owlery cannot tell where to cut the release branch from`);
      const refused = inputRefusal(message, this.uses.personMergesOf(folder), read.defaultBranch);
      if (refused !== null) throw new Error(refused);
      const milestone = await milestoneTitled(cli, releaseMilestoneTitle(version));
      const standing = standingRefusal(version, { tagStands: read.tagStands, milestoneClosed: milestone?.state === "closed", heldOpen: false });
      if (standing !== null) throw new Error(standing);
      this.starts(repository.id, `release ${version} was not opened`)();
      const now = (this.options.now ?? Date.now)();
      const release = this.releases.add({ repositoryId: repository.id, version, remote, defaultBranch: read.defaultBranch, issues: message.issues, versionMove: message.versionMove, order: message.order, answers: answersOf(message, now), proposal: message.proposal ?? null });
      this.uses.broadcastInbox();
      return this.run(socket, release.id, message);
    });
  }

  /** Continues, at a client's `continueRelease`, the opening of the release it names, after the presses of its repository before it: it runs the steps that do not hold yet (`run`). A release that is open, one a later build kept in another state, and an id the daemon keeps none under are refused. */
  continueRelease(socket: WebSocket, message: Extract<ClientMessage, { type: "continueRelease" }>): void {
    this.inTurn(socket, message.requestId, { repository: this.releases.release((message as { release?: unknown }).release as number)?.repositoryId }, async () => {
      const { release: id } = message as { release?: unknown };
      const release = typeof id === "number" ? this.releases.release(id) : undefined;
      if (release === undefined) throw new Error(`Owlery keeps no release ${JSON.stringify(id) ?? "of no id"}`);
      if (release.state === "open") throw new Error(`Release ${release.version} is open already, so it has nothing left to continue`);
      if (release.state !== "opening") throw new Error(`Release ${release.version} was kept by a later build of Owlery as ${release.state}, which this build does not continue`);
      return this.run(socket, release.id, message);
    });
  }

  /**
   * Keeps, at a client's `answerReleaseMerge`, the person's answer again on
   * who merges the release it names into the default branch and tags it, with
   * the words the dialog showed and the daemon's clock, and sends every client
   * the lists, from which its close reads the answer at its next read. Only a
   * release that reads `open` or `closing` and whose answer asks it again
   * (`protocol-release.ts#releaseMergeOf`) takes one: any other is refused with
   * a sentence, and nothing is changed.
   */
  answerReleaseMerge(socket: WebSocket, message: Extract<ClientMessage, { type: "answerReleaseMerge" }>): void {
    const { release: id, releaseMerge: by, words } = message as Partial<Record<"release" | "releaseMerge" | "words", unknown>>;
    const release = typeof id === "number" ? this.releases.release(id) : undefined;
    const refused = (says: string): void => this.uses.send(socket, { type: "error", requestId: message.requestId, message: says });
    if (release === undefined) return refused(`Owlery keeps no release ${JSON.stringify(id) ?? "of no id"}`);
    if ((release.state !== "open" && release.state !== "closing") || releaseMergeOf(release) !== "asked") return refused(`Release ${release.version} asks no answer on who merges it and tags it`);
    if ((by !== "person" && by !== "owlery") || typeof words !== "string") return refused("Say who merges the release into the default branch and tags it");
    this.releases.answerReleaseMerge(release.id, { by, words, at: (this.options.now ?? Date.now)() });
    this.uses.broadcastInbox();
  }

  /**
   * Hands over, at a client's `takeOnIssues`, issues of the milestone of the
   * open release it names (#1238, `frame/design.md` T1 to T9), after the
   * presses of its repository before it. Before anything is written it refuses what
   * `release-take-on.ts#takeOnRefusal` refuses, the release's work items read
   * as the opening's hand-over reads them (`workItemsOf`),
   * and then, with each issue's milestone read from GitHub in the press's
   * order, what `release-take-on.ts#outsideRefusal` refuses. It reads the
   * milestone's description and changes it where it lacks an issue's line
   * (`release-take-on.ts#describedWithTakeOn`), before the hand-over, so a
   * hand-over that fails leaves the lines and the same press again adds none
   * (A10). It hands the issues over from the release branch on the release's
   * route as one request, as an opening hands its issues over, keeps them
   * with the release (`releases.ts#ReleaseStore.takeOn`), sends every client
   * the lists and answers `done`. Whether it handed over, failed or was
   * refused, the milestone of a release that reads `open` is read at once
   * (S5).
   */
  takeOnIssues(socket: WebSocket, message: Extract<ClientMessage, { type: "takeOnIssues" }>): void {
    this.inTurn(
      socket,
      message.requestId,
      { repository: this.releases.release((message as { release?: unknown }).release as number)?.repositoryId },
      async () => {
        const { release: id, issues } = message as { release?: unknown; issues?: unknown };
        const release = typeof id === "number" ? this.releases.release(id) : undefined;
        try {
          const repository = release === undefined ? undefined : this.uses.store.repositories().find((kept) => kept.id === release.repositoryId);
          const refused = takeOnRefusal({ release: id, issues }, { release, repositoryKept: repository !== undefined, made: new Set(release === undefined ? [] : this.workItemsOf(release).keys()), closes: this.options.releaseClose === true });
          if (refused !== null) throw new Error(refused);
          // The refusal holds each of these: the release, its repository and a list of whole numbers.
          const [taking, folder, numbers] = [release as Release, (repository as StoredRepository).folder, issues as number[]];
          const starts = this.starts(taking.repositoryId, "the issues were not handed over");
          const cli = { ...(await this.cli(folder, "hand the issues over")), starts };
          for (const number of numbers) {
            const outside = outsideRefusal(number, await issueMilestone(cli, number, TAKE_ON_AGAIN), taking);
            if (outside !== null) throw new Error(outside);
          }
          // The milestone holds each issue, so the release holds a milestone.
          const milestone = taking.milestone as NonNullable<Release["milestone"]>;
          const read = await readMilestone(cli, milestone.number, TAKE_ON_AGAIN);
          const description = describedWithTakeOn(read.description, numbers, taking.branch, (this.options.now ?? Date.now)());
          if (description !== read.description) await describeMilestone(cli, milestone.number, description, TAKE_ON_AGAIN);
          await this.uses.handOverFrom(socket, { repo: folder, base: `${taking.remote}/${taking.branch}`, numbers, route: taking.answers.route, setupCommand: typeof message.setupCommand === "string" ? message.setupCommand : null, approves: null, ...SETUP_SIZE, release: taking, starts });
          this.releases.takeOn(taking.id, numbers);
          this.uses.broadcastInbox();
          this.uses.send(socket, { type: "done", requestId: message.requestId });
        } finally {
          // The milestone is read again whatever the press's end, since a refusal can come from lists that were behind GitHub.
          if (release?.state === "open") this.uses.readMilestoneNow(release.id);
        }
      },
      "the issues were not handed over",
    );
  }

  /** Ends each git and `gh` of a press under way, starts none afterwards, and resolves once every request asked before has ended. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /**
   * Runs each step of the release's opening that does not hold, in the order
   * of `OPENING_STEPS`, each marked in the store while it runs
   * (`releases.ts#ReleaseStore.stepping`). A step that fails stops the
   * opening there, with the step and its sentence, sends every client the
   * lists, and throws its sentence, and so does a step whose next git, `gh`
   * or hand-over did not start, since the person removed the repository or
   * is removing it (`starts`, #2194). Once every step holds, the release is
   * `open`, its milestone is read at once, and the client is answered with
   * `releaseOpened` after the lists.
   */
  private async run(socket: WebSocket, id: number, message: { requestId: number; setupCommand?: unknown }): Promise<void> {
    const first = this.releases.release(id) as Release;
    const folder = this.folderOf(first);
    const starts = this.starts(first.repositoryId, `the opening of release ${first.version} stopped, and what it has made so far stays`);
    const cli = { ...(await this.cli(folder, "open the release")), starts };
    const opening: Opening = { folder, cli, git: this.gitOf(folder, cli), socket, setupCommand: typeof message.setupCommand === "string" ? message.setupCommand : null, standing: false, commit: null };
    this.releases.set(id, { stopped: null });
    this.uses.broadcastInbox();
    for (const step of OPENING_STEPS) {
      if (this.closing.signal.aborted) throw new Error("The daemon is closing, so the opening stopped before its next step");
      this.releases.stepping(id, step);
      try {
        await this.step(step, this.releases.release(id) as Release, opening);
      } catch (error) {
        const says = error instanceof Error ? error.message : String(error);
        // A step the close ended keeps the stop the store wrote for it before it ran, that the daemon ended (`releases.ts#DAEMON_ENDED`), which the next daemon lists.
        if (this.closing.signal.aborted) throw new Error(says);
        this.releases.set(id, { stopped: { step, says } });
        this.uses.broadcastInbox();
        throw new Error(says);
      }
    }
    this.releases.set(id, { state: "open", stopped: null });
    this.uses.broadcastInbox();
    // An open release's milestone is read at once, so its row names the issues without waiting for the timer.
    this.uses.readMilestoneNow(id);
    this.uses.send(socket, { type: "releaseOpened", requestId: message.requestId, release: id });
  }

  /** One step of an opening, passed over where it holds already. */
  private async step(step: OpeningStep, release: Release, opening: Opening): Promise<void> {
    const { cli, git } = opening;
    const title = releaseMilestoneTitle(release.version);
    switch (step) {
      case "fetch": {
        if (release.cutFrom !== null) return;
        const read = remoteReadOf(await git(["ls-remote", "--symref", release.remote, "HEAD", `refs/heads/${release.branch}`]), release.branch, releaseTag(release.version));
        // A branch of the name the remote holds is taken as it stands, so nothing is cut and nothing is fetched for a cut.
        opening.standing = read.branchStands;
        if (opening.standing) return;
        const tracking = `refs/remotes/${release.remote}/${release.defaultBranch}`;
        await git(["fetch", "--no-tags", "--no-recurse-submodules", release.remote, `+refs/heads/${release.defaultBranch}:${tracking}`]);
        opening.commit = (await git(["rev-parse", "--verify", `${tracking}^{commit}`])).trim();
        return;
      }
      case "push": {
        if (release.cutFrom !== null || opening.standing || opening.commit === null) return;
        await git(["push", release.remote, `${opening.commit}:refs/heads/${release.branch}`]);
        this.releases.set(release.id, { cutFrom: opening.commit });
        return;
      }
      case "milestone": {
        if (release.milestone !== null) return;
        const found = await milestoneTitled(cli, title);
        if (found?.state === "closed") throw new Error(standingRefusal(release.version, { tagStands: false, milestoneClosed: true, heldOpen: false }) ?? "");
        if (found === null) {
          const made = await makeMilestone(cli, title, describedWith(release.order, release));
          this.releases.set(release.id, { milestone: { number: made.number, title: made.title, url: made.url, made: true, description: null } });
          return;
        }
        const description = describedWith(found.description, release);
        if (description !== found.description) await describeMilestone(cli, found.number, description);
        // The description a person wrote on the taken milestone is kept for each work item's frame stage, which reads no GitHub (`release-opening.ts#releaseOrderSays`).
        this.releases.set(release.id, { milestone: { number: found.number, title: found.title, url: found.url, made: false, description: takenDescription(found.description, release.version) } });
        return;
      }
      case "issues": {
        const milestone = release.milestone;
        if (milestone === null) throw new Error("the release holds no milestone to move its issues into");
        const standing: number[] = [];
        for (const number of release.issues) if ((await issueMilestone(cli, number)) === milestone.number) standing.push(number);
        for (const number of issuesToMove(release.issues, standing)) await setIssueMilestone(cli, number, milestone.title);
        return;
      }
      case "hand-over": {
        // An issue that has a work item of the release already, from a hand-over a failure or the daemon's end cut short, is not handed over again.
        const made = this.workItemsOf(release);
        const left = release.issues.filter((number) => !made.has(number));
        const request = left.length === 0 ? (made.values().next().value ?? null) : await this.uses.handOverFrom(opening.socket, { repo: opening.folder, base: `${release.remote}/${release.branch}`, numbers: left, route: release.answers.route, setupCommand: opening.setupCommand, approves: null, ...SETUP_SIZE, release, starts: () => cli.starts?.() });
        this.releases.set(release.id, { request });
        return;
      }
    }
  }

  /**
   * The issues that have a work item of the release
   * (`../shared/release-members.ts#membersOf`, #1672's H3), by the issue the
   * `issue.md` in its worktree names, or, while a store of an archive that
   * removed its folder stands, the issue that store gives, or, where the
   * folder is gone by hand, the issue it last named, with the request
   * it was handed over in. A work item an earlier
   * release on the same branch holds is not this release's, so its issue is
   * handed over again.
   */
  private workItemsOf(release: Release): Map<number, number | null> {
    const made = new Map<number, number | null>();
    for (const held of membersOf(release, this.releases.releases(), this.uses.store.workItems())) {
      const { item } = held;
      const kept = this.uses.issueWithoutFolder(held);
      const directory = kept === undefined ? workItemDirectory(item.worktree, item.branch) : null;
      const text = directory === null ? null : repositoryFileText(join(directory, ISSUE_FILE));
      const issue = kept ?? (text === null ? null : readIssueRecord(text));
      if (issue !== null) made.set(issue.number, item.request);
    }
    return made;
  }

  /** Runs a press in the turn of its repository's presses, and answers the request with an `error` where it throws. A press waits for none where it names no release the daemon keeps, which its own reads refuse, and where its folder's repository could not be read, which is why it is refused. The close waits for it, and a press whose turn comes after the close is answered with the sentence that the daemon is closing, so `stopped`. */
  private inTurn(socket: WebSocket, requestId: number, changed: Changed, work: () => Promise<void>, stopped = "the release was not opened"): void {
    const press = async (unread: Error | null): Promise<void> => {
      if (this.closing.signal.aborted) throw new Error(`The daemon is closing, so ${stopped}`);
      if (unread !== null) throw unread;
      return work();
    };
    // A press that arrives after the close reads nothing to find its place.
    this.watch(socket, requestId, this.closing.signal.aborted ? press(null) : this.presses.queue(changed, press));
  }

  /** Runs `work`, and answers the request with an `error` where it throws. The close waits for it. */
  private answer(socket: WebSocket, requestId: number, work: () => Promise<void>): void {
    this.watch(socket, requestId, work());
  }

  private watch(socket: WebSocket, requestId: number, work: Promise<void>): void {
    const running = work.catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
    this.underWay.add(running);
    void running.then(() => this.underWay.delete(running));
  }

  /** The release of the repository `repositoryId` of the version that is open, or whose opening runs or stopped, on whichever branch it keeps, or none. */
  private heldOf(repositoryId: number, version: string): Release | undefined {
    return this.releases.releases().find((release) => release.repositoryId === repositoryId && release.version === version && (release.state === "open" || release.state === "opening"));
  }

  /** The main checkout of the repository a client's folder is inside. */
  private async checkout(folder: unknown): Promise<string> {
    return repositoryOf(wholeFolder(folder));
  }

  /** The repository the daemon keeps at a main checkout. */
  private repositoryAt(folder: string): StoredRepository {
    const found = this.uses.store.repositories().find((repository) => repository.folder === folder);
    if (found === undefined) throw new Error(`Owlery keeps no repository at ${folder}: add it first, then open the release`);
    return found;
  }

  /** What throws, with `stopped`, where no write for a release of the repository may start: the person removed the repository or is removing it. A press asks it right before each git and each `gh` of its steps and the start of its hand-over, with nothing awaited between the two. */
  private starts(repositoryId: number, stopped: string): () => void {
    return () => {
      if (!this.uses.stands(repositoryId)) throw new ReleaseLeft(`The repository was removed from Owlery, or is being removed, so ${stopped}`);
    };
  }

  /** The folder of a release's repository. */
  private folderOf(release: Release): string {
    const found = this.uses.store.repositories().find((repository) => repository.id === release.repositoryId);
    if (found === undefined) throw new Error(`Owlery keeps no repository of release ${release.version} any more, so it cannot continue it`);
    return found.folder;
  }

  /** The person's `gh` in the folder, whose calls the close ends. */
  private async cli(folder: string, does: ReleasesDoes): Promise<GitHubCli> {
    return { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, does), ended: this.closing.signal };
  }

  /** The person's git in the folder, run with `gh`'s environment and no prompt, ended at the close: it gives what git printed, and throws a sentence where git did not end well. */
  private gitOf(folder: string, cli: GitHubCli): (args: readonly string[]) => Promise<string> {
    return async (args) => {
      const ended = await runProcess("git", args, { cwd: folder, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: this.closing.signal, starts: cli.starts });
      const why = whyFailed(`git ${args[0] ?? ""}`, ended, cli.limitMs);
      if (why !== null) throw new Error(why);
      return ended.out;
    };
  }

  /** The clone's remotes, as `git remote` lists them. */
  private async remotes(folder: string): Promise<string[]> {
    const ended = await runProcess("git", ["remote"], { cwd: folder, env: { ...(await this.uses.commandEnvironment()), GIT_TERMINAL_PROMPT: "0" }, limitMs: 60_000, ended: this.closing.signal });
    const why = whyFailed("git remote", ended, 60_000);
    if (why !== null) throw new Error(why);
    return ended.out.split("\n").filter((name) => name !== "");
  }
}
