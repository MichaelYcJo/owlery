// The daemon's steps of a release's number at its close (issue #1673,
// `frame/design.md` *Scope* item 2, N1, N4, N6, N9 to N14, M1 to M5, H1, H4
// and H5):
// where a release that reads `open` owes the judgment of its number
// (`release-number.ts#numberOwed`), the close's read of the release
// (`daemon-release-close.ts#ReleaseCloseSubject`) calls `step` before it reads
// the settle, and this subject fetches the default branch, reads the
// release's own pull requests into its branch
// (`release-close-github.ts#unreleasedOf`) and the remote's tags through the
// person's git, and begins one session of the orchestrator at its judgment
// for the repository and no work item, in a worktree made for it from the main
// checkout's commit (`judgment-worktree.ts#JudgmentWorktrees.begin`), with
// the prompt of `release-number.ts#numberPrompt`. The session runs outside
// the close's read, which keeps the sentence that the orchestrator is
// proposing the number and waits. Once the session has ended, the release
// takes the number its answer gives (`release-number.ts#closeNumberOf`) or
// keeps its planned one with a sentence (`releases.ts#ReleaseStore.takeNumber`),
// every client is sent the lists, and the release's close is read again. A
// set with no change, a worktree git cannot make and a session the role
// sessions refuse to begin keep the planned number in the same read, and the
// close goes on there, as it goes on after a number that reads: to the wait
// for the person's word where the release waits for it (`protocol-release.ts#waitsForWord`, issue #1699's
// W1). Where the
// release took another number than its planned one and does not wait for the
// person's word on it (`protocol-release.ts#waitsForWord`, issue #1699), each
// read of its close, open or closing, first calls `rename`, which renames its milestone on
// GitHub to the number taken, with a line of why in its description, until
// the rename holds or finds a title a person gave, and holds nothing of the
// close where it fails. A person's word on the release's number
// (`answerReleaseNumber`, issue #1699's W3 to W7), which the table of
// handlers hands it, is checked against the release and against the
// remote's tags read through the person's git, stops a judgment under way,
// becomes the release's number, and has the close read again; a release
// whose merge the person kept waits for that word after its step
// (`daemon-release-close.ts#ReleaseCloseSubject`, W1), and one whose number
// the daemon of release 0.15.0 took does not, and takes no word, since that
// build went on from the number to the settle in the same read (issue
// #1777's H3 and A7, `protocol-release.ts#waitsForWord`).
//
// It runs one judgment at a time for a release, and keeps nothing of one the
// daemon's close or the repository's removal cut, so the next daemon judges
// the release again. It writes nothing to GitHub but the rename of a
// milestone, and nothing to the repository but what a fetch writes of the
// remote's branches, and reads no more of the remote at a word than its tag
// of the number. The root (`daemon.ts#Daemon`)
// builds it where its option turns it on (`ReleaseNumberOptions`), and the
// daemon's entry (`main.ts`) turns it on. `judgeApart` judges the number of a
// release no store holds and keeps nothing, which the run on the real path
// (`test/role-session-release-number.test.ts`, H5) calls.
import type { WebSocket } from "ws";
import type { ServerMessage } from "../shared/protocol";
import { type AnswerReleaseNumber, type Release, releaseTag } from "../shared/protocol-release";
import type { HeadlessInfo } from "../shared/protocol-sessions";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { GitHubCli } from "./github";
import type { Judged, JudgmentWorktrees } from "./judgment-worktree";
import type { CloseFacts, MergedPullRequest } from "./release-close";
import { recordRespelling, respelledOver } from "./machine-paths";
import { CLOSE_AGAIN, readMilestone, renameMilestone } from "./milestones";
import { type ReleaseGit, fetchTip, readPullRequestsInto, releaseGit, remoteTagCommit, unreleasedOf } from "./release-close-github";
import { NUMBER_SAYS, type NumberTaken, type TagsRead, closeChangesOf, closeNumberOf, numberOwed, numberPrompt, renameOwed, renamedDescription, tagsRefusal, wordRefusal } from "./release-number";
import { type Change, lastTagOf } from "./release-proposal";
import { ReleaseLeft } from "./release-removal";
import type { ReleaseStore } from "./releases";
import type { RepositoryStore } from "./repositories";

/** The options of the daemon the number reads, each as `daemon.ts#DaemonOptions` states it. */
export interface ReleaseNumberOptions {
  /** Whether the daemon has the orchestrator judge a release's number at its close (#1673's H4). A daemon given none takes no release's number, and its releases close on their planned numbers. The daemon's entry (`main.ts`) turns it on. */
  releaseNumber?: boolean;
  /** The clock the time a release took its number is read from, as `daemon.ts#DaemonOptions.now` states it. */
  now?: () => number;
}

/** The state of the daemon the number reads, and the acts of other subjects it calls, each by name. */
export interface ReleaseNumberUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repositories">;
  /** The releases, which the opening's subject holds (`daemon-releases.ts#ReleasesSubject.releases`). */
  releases: Pick<ReleaseStore, "releases" | "release" | "takeNumber" | "keepMilestone" | "giveWord">;
  /** The environment the person's git and `gh` run with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: "close the release" | "take the word on the release's number") => GitHubCli;
  /** The begin of the orchestrator's session in a worktree of its own. */
  judgments: Pick<JudgmentWorktrees, "begin">;
  /** The role sessions' stop of a headless session. */
  roleSessions: Pick<RoleSessionsSubject, "stopHeadless">;
  /** Sends every client the lists, which carry the releases. */
  broadcastInbox: () => void;
  /** Sends one client a message: the refusal of a person's word on a release's number. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Reads the release's close again, once its judgment has ended however it ended (`daemon-release-close.ts#ReleaseCloseSubject.reread`). */
  reread: (releaseId: number) => void;
}

/** What the close's read of a release reaches: the repository's main checkout, the person's `gh` there and the person's git there. */
export interface NumberReach {
  folder: string;
  cli: GitHubCli;
  git: ReleaseGit;
}

/** What the close's read of a release found, which the number reads: the release's work items and the pull requests open into its branch, both without what the release's hold keeps back (`release-hold.ts#heldBack`, #1739's H2), which say whether the number is owed, the pull requests merged into its branch in the order they merged, and its branch's tip as the close's fetch read it. */
export type NumberFacts = Pick<CloseFacts, "workItems" | "openPullRequests"> & { merged: readonly MergedPullRequest[]; tip: string };

/** The release as the number reads it. */
export type NumberRelease = Pick<Release, "id" | "repositoryId" | "version" | "branch" | "remote" | "defaultBranch">;

/** What a judgment is given: the set of changes, the last release's tag or null, the versions of the repository's other releases the daemon holds that are not closed, and the prompt, given the folder the session works in. */
interface Given {
  changes: Change[];
  lastTag: string | null;
  held: string[];
  prompt: (checkout: string) => string;
}

/** What a judgment gave: the number and its grounds, or the sentence of a release that keeps its planned number. */
type Outcome = { taken: NumberTaken } | { says: string };

/** What `judgeApart` gives: the count of changes the set held, the last release's tag or null, what the judgment gave, and its session's last state, or null where none began. */
export interface NumberJudged {
  changes: number;
  lastTag: string | null;
  taken: NumberTaken | null;
  says: string | null;
  session: HeadlessInfo | null;
}

/** One judgment under way: its repository, its session, and whether the repository's removal cut it. */
interface Judgment {
  repositoryId: number;
  session: HeadlessSession;
  cut: boolean;
}

/** Why a person's word stops the judgment of the release's number under way (W5). */
export const WORD_STOPS = "the person gave the release's number while the orchestrator judged it";

/** A promise that settles once the signal has fired. */
const firedOf = (signal: AbortSignal): Promise<void> => (signal.aborted ? Promise.resolve() : new Promise((resolve) => signal.addEventListener("abort", () => resolve(), { once: true })));

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The judgments of the releases' numbers at their close, and their close. */
export class ReleaseNumberSubject {
  private readonly closing = new AbortController();
  // The judgment under way of each release, by the release's id.
  private readonly judging = new Map<number, Judgment>();
  // What every judgment and every word under way settles as, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The last word of each release under way or waiting for its turn, by the release's id: the reads of the remote's tags end in no set order, so the words of one release are read one after another, in the order they came (W7).
  private readonly words = new Map<number, Promise<void>>();

  constructor(
    private readonly options: ReleaseNumberOptions,
    private readonly uses: ReleaseNumberUses,
  ) {}

  /**
   * The step of the release's number in a read of its close, before the
   * settle is read (N1): the sentence the close keeps while the release's
   * judgment runs, or null where the close goes on. Where a judgment of the
   * release runs, it gives the sentence of N1 and begins none (N4). Where the
   * release as the store holds it owes none (`release-number.ts#numberOwed`,
   * N2, N3, N13), it gives null. Otherwise it reads what the judgment is
   * given (`given`), which throws the call's sentence where a read fails, so
   * the close keeps its sentence of a read that failed and the next read
   * tries again (N10); gives null where the release took a person's word
   * while those reads ran or the session's worktree was made (issue #1699's
   * W4); keeps the planned number with its sentence where the set holds no
   * change, git makes no worktree or the role sessions refuse to begin the
   * session, and gives null so the close goes on in the same read (N9); and
   * otherwise begins the session, which runs outside the read (`follow`),
   * and gives the sentence of N1.
   */
  async step(releaseId: number, reach: NumberReach, facts: NumberFacts): Promise<string | null> {
    const release = this.uses.releases.release(releaseId);
    if (release === undefined) return null;
    if (this.judging.has(releaseId)) return NUMBER_SAYS.proposing(release.version);
    if (!numberOwed(release, release.numberTaken !== null, facts)) return null;
    // The reads go through the close's `gh` and git, which the daemon's close ends, so a read the close cut throws and begins no session.
    const given = await this.given(release, reach, facts);
    // A person's word taken while those reads ran is the number the release takes, so no session begins for it (issue #1699's W4).
    if (this.uses.releases.release(releaseId)?.numberTaken !== null) return null;
    // The judgment is kept from the turn its session begins in, so a word or the repository's removal finds the session it stops.
    const begun = await this.begin(release, reach, given, {
      owed: () => this.uses.releases.release(releaseId)?.numberTaken === null,
      begun: (session) => this.judging.set(release.id, { repositoryId: release.repositoryId, session, cut: false }),
    });
    if (begun !== null && "says" in begun) this.take(release.id, begun);
    const judgment = this.judging.get(release.id);
    if (judgment === undefined) return null;
    const running = this.follow(release, judgment, given).finally(() => {
      this.underWay.delete(running);
      if (this.judging.get(release.id) === judgment) this.judging.delete(release.id);
      if (!this.closing.signal.aborted) this.uses.reread(release.id);
    });
    this.underWay.add(running);
    return NUMBER_SAYS.proposing(release.version);
  }

  /**
   * Judges the number of a release no store holds, through the person's git
   * and `gh` in the repository's main checkout, and keeps nothing (H5): it
   * reads the pull requests into the release's branch, fetches its tip, reads
   * what the judgment is given as `step` does, begins the session where the
   * set holds a change, and gives what it found once the session has ended.
   * A read that fails throws its sentence. The daemon's close ends the wait,
   * and the judgment then gives the session as it stood.
   */
  async judgeApart(release: NumberRelease): Promise<NumberJudged> {
    const repository = this.uses.store.repositories().find(({ id }) => id === release.repositoryId);
    if (repository === undefined) throw new Error(`no repository ${String(release.repositoryId)}`);
    const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), repository.folder, "close the release"), ended: this.closing.signal };
    const reach: NumberReach = { folder: repository.folder, cli, git: releaseGit(repository.folder, cli) };
    const pulls = await readPullRequestsInto(cli, release.branch);
    const tip = await fetchTip(reach.git, release.remote, release.branch);
    const given = await this.given(release, reach, { merged: pulls.merged, tip });
    const counted = { changes: given.changes.length, lastTag: given.lastTag };
    const begun = await this.begin(release, reach, given);
    if (begun === null || "says" in begun) return { ...counted, taken: null, says: begun?.says ?? null, session: null };
    await Promise.race([begun.session.ended, firedOf(this.closing.signal)]);
    const outcome = await this.outcome(release.version, begun.session, given);
    return { ...counted, taken: "taken" in outcome ? outcome.taken : null, says: "says" in outcome ? outcome.says : null, session: begun.session.info };
  }

  /**
   * The rename of the release's milestone in a read of its close, where the
   * release took another number than its planned one and keeps its
   * milestone under the planned number's title
   * (`release-number.ts#renameOwed`, M1 to M5): it reads the milestone by its
   * number through the close's `gh`, and where GitHub holds it under that
   * title, renames it `release: <version>` and gives its description the line
   * of M2, in one call (`milestones.ts#renameMilestone`), and the release
   * keeps the title GitHub answered with and no sentence of the milestone's;
   * where GitHub holds
   * another title, it changes nothing on GitHub and the release keeps that
   * title (M4). A read or a change that fails, or that GitHub refuses, leaves
   * the title as the release keeps it with the sentence of M5, so the next
   * read tries again, and the close goes on in the same read. A call the
   * daemon's close ended keeps nothing. Every client is sent the lists where
   * the release changed.
   */
  async rename(releaseId: number, cli: GitHubCli): Promise<void> {
    const release = this.uses.releases.release(releaseId);
    if (release === undefined) return;
    const owed = renameOwed(release);
    if (owed === null) return;
    let title: string = owed.from;
    let says: string | null = null;
    try {
      const read = await readMilestone(cli, owed.milestone, CLOSE_AGAIN);
      // The line added holds the orchestrator's grounds, which name no folder of the person's machine on GitHub; what stood in the description is the person's.
      const described = respelledOver(renamedDescription(read.description, owed, (this.options.now ?? Date.now)()), read.description, recordRespelling(cli.cwd));
      title = read.title === owed.from ? (await renameMilestone(cli, owed.milestone, owed.to, described)).title : read.title;
    } catch (error) {
      // The daemon's close ends the close's `gh` and this subject in one step, so a call it ended keeps nothing. Neither does one that was not started since the repository is being removed.
      if (this.closing.signal.aborted || error instanceof ReleaseLeft) return;
      says = NUMBER_SAYS.milestoneKept(owed, wordsOf(error));
    }
    const before = release.numberTaken?.milestoneSays ?? null;
    if (this.uses.releases.keepMilestone(releaseId, title, says) && (title !== owed.from || says !== before)) this.uses.broadcastInbox();
  }

  /**
   * Takes, at a client's `answerReleaseNumber`, the person's word on the
   * release's number (issue #1699, `frame/design.md` W3 to W7 and W9), once
   * each word on the same release that came before it was read, so of two
   * words at once the first is taken and the second refused as one after a
   * word (W7). It refuses what `release-number.ts#wordRefusal` refuses; reads
   * whether the release's remote holds the tag `v<number>` through the
   * person's git in the repository's main checkout, and refuses where it
   * does or where the read fails (`release-number.ts#tagsRefusal`); and after
   * that read judges the release as the store then holds it again, so a step
   * that took the number meanwhile is judged too. A word taken stops the judgment of the release
   * under way as a request stops one and takes none of its answer (W5), is
   * kept (`releases.ts#ReleaseStore.giveWord`), every client is sent the
   * lists, and the release's close is read again with no wait for the
   * interval. A refusal is answered with an `error` of the message's
   * `requestId` that holds its sentence, and changes nothing. A word whose
   * read the daemon's close ended is neither kept nor answered (W9).
   */
  answerReleaseNumber(socket: WebSocket, message: AnswerReleaseNumber): void {
    const { release: id, version } = message as Partial<Record<"release" | "version", unknown>>;
    const releaseId = typeof id === "number" ? id : Number.NaN;
    const word = typeof version === "string" ? version.trim() : "";
    const turn: Promise<void> = (this.words.get(releaseId) ?? Promise.resolve())
      .then(() => this.word(releaseId, word))
      .then((refused) => {
        if (refused !== null && !this.closing.signal.aborted) this.uses.send(socket, { type: "error", requestId: message.requestId, message: refused });
      })
      .catch((error: unknown) => console.error(`the word on the number of release ${String(id)} was not read: ${wordsOf(error)}`))
      .finally(() => {
        this.underWay.delete(turn);
        if (this.words.get(releaseId) === turn) this.words.delete(releaseId);
      });
    this.words.set(releaseId, turn);
    this.underWay.add(turn);
  }

  /** What settles once each word of a person's asked for so far was kept or refused, or nothing where each was (`acts.ts`). */
  wording(): Promise<unknown> | undefined {
    return this.words.size === 0 ? undefined : Promise.all(this.words.values());
  }

  /** Stops the session of each judgment of the repository under way, at its removal, as a request stops one, and keeps nothing of it (N12). */
  dropped(repositoryId: number): void {
    for (const judgment of this.judging.values()) {
      if (judgment.repositoryId !== repositoryId || judgment.cut) continue;
      judgment.cut = true;
      const { session } = judgment;
      if (session.info.state === "working" || session.info.state === "queued") void this.uses.roleSessions.stopHeadless(session, "the repository was removed while the orchestrator judged a release's number", "request");
    }
  }

  /** Ends the wait of each judgment under way for its session, begins none afterwards, keeps nothing of any, and resolves once each has settled. The daemon's close stops the sessions (N11). */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /**
   * What the judgment of the release is given (H3, N5): the default branch
   * fetched, the release's own of the pull requests merged into its branch,
   * whose merge commit the branch's tip holds and the default branch's tip
   * does not (`release-close-github.ts#unreleasedOf`, #1672's H4), as the
   * set of a close (`release-number.ts#closeChangesOf`), the last release's
   * tag of the remote (`release-proposal.ts#lastTagOf`), the versions of the
   * repository's other releases the daemon holds that are not closed, and
   * the prompt. A call of git that fails throws its sentence.
   */
  private async given(release: NumberRelease, reach: NumberReach, facts: Pick<NumberFacts, "merged" | "tip">): Promise<Given> {
    const base = await fetchTip(reach.git, release.remote, release.defaultBranch);
    const own = await unreleasedOf(reach.git, { base, tip: facts.tip }, facts.merged);
    const lastTag = lastTagOf(await reach.git(["ls-remote", "--tags", release.remote]));
    const held = this.heldBeside(release);
    const changes = closeChangesOf(own);
    return { changes, lastTag, held, prompt: (checkout) => numberPrompt({ checkout, changes, lastTag, planned: release.version, held }).shown };
  }

  /** The versions of the repository's other releases the daemon holds that are not closed, the release itself left out. */
  private heldBeside(release: Pick<Release, "id" | "repositoryId">): string[] {
    return this.uses
      .releases.releases()
      .filter((each) => each.repositoryId === release.repositoryId && each.id !== release.id && each.state !== "closed")
      .map(({ version }) => version);
  }

  /**
   * Reads and keeps one word (`answerReleaseNumber`): the sentence of its
   * refusal, or null where the word was kept.
   */
  private async word(releaseId: number, word: string): Promise<string | null> {
    const refusal = (): string | null => {
      const release = this.uses.releases.release(releaseId);
      return wordRefusal({ release, option: true, word, held: release === undefined ? [] : this.heldBeside(release) });
    };
    const first = refusal();
    const release = this.uses.releases.release(releaseId);
    if (first !== null || release === undefined) return first;
    // A read the daemon's close ended fails, so its word is refused, and the refusal is sent to no client.
    const read = await this.tagsOf(release, word);
    const refused = refusal() ?? tagsRefusal(word, read);
    if (refused !== null) return refused;
    // The word is the number the release takes, so the store takes none of the judgment's answer (`releases.ts#ReleaseStore.takeNumber`), and its session is stopped as a request stops one (W5).
    const session = this.judging.get(releaseId)?.session;
    if (session !== undefined && (session.info.state === "working" || session.info.state === "queued")) void this.uses.roleSessions.stopHeadless(session, WORD_STOPS, "request");
    // The store and the checks above are read in one turn of the loop, so nothing changed the release between them.
    this.uses.releases.giveWord(releaseId, word, (this.options.now ?? Date.now)());
    this.uses.broadcastInbox();
    this.uses.reread(releaseId);
    return null;
  }

  /** What a read of whether the release's remote holds the tag of the word gave, through the person's git in the repository's main checkout, ended at the subject's close (W6). */
  private async tagsOf(release: Pick<Release, "repositoryId" | "remote">, word: string): Promise<TagsRead> {
    try {
      const repository = this.uses.store.repositories().find(({ id }) => id === release.repositoryId);
      if (repository === undefined) throw new Error("Owlery keeps no repository of the release");
      const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), repository.folder, "take the word on the release's number"), ended: this.closing.signal };
      const name = releaseTag(word);
      return { tags: (await remoteTagCommit(releaseGit(repository.folder, cli), release.remote, name)) === null ? [] : [name] };
    } catch (error) {
      return { why: wordsOf(error) };
    }
  }

  /** The session of the judgment begun; the sentence of a release that keeps its planned number: where the set holds no change, no session begins (N9), and where git makes no worktree or the role sessions refuse the session, the words of that are kept; or null where the number is not owed any more once the worktree stands. Where the daemon's close ended the making, it throws, as a read the close cut does. */
  private async begin(release: NumberRelease, reach: NumberReach, given: Given, as: Pick<Judged, "owed" | "begun"> = {}): Promise<{ session: HeadlessSession } | { says: string } | null> {
    if (given.changes.length === 0) return { says: NUMBER_SAYS.noChange(release.version) };
    try {
      const session = await this.uses.judgments.begin({ id: release.repositoryId, folder: reach.folder }, { ...as, prompt: given.prompt, releaseId: release.id, env: reach.cli.env, ended: this.closing.signal });
      return session === null ? null : { session };
    } catch (error) {
      if (this.closing.signal.aborted) throw error;
      return { says: NUMBER_SAYS.sessionEnded({ error: wordsOf(error), stopped: null }, false, release.version) };
    }
  }

  /** Waits for the judgment's session to end, and where neither the daemon's close nor the repository's removal cut it, keeps what it gave (N6, N7, N9, N14). */
  private async follow(release: NumberRelease, judgment: Judgment, given: Given): Promise<void> {
    // The daemon's close leaves the session working, so the wait ends at the subject's close too.
    await Promise.race([judgment.session.ended, firedOf(this.closing.signal)]);
    const outcome = await this.outcome(release.version, judgment.session, given);
    // A judgment the daemon's close or the repository's removal cut, before its end or while its start was read, keeps nothing.
    if (this.closing.signal.aborted || judgment.cut) return;
    this.take(release.id, outcome);
  }

  /** What an ended session gave: the number of its answer (`release-number.ts#closeNumberOf`), or the sentence of an answer that does not read (N7) or of a session that did not finish (N9). */
  private async outcome(planned: string, session: HeadlessSession, given: Given): Promise<Outcome> {
    if (session.info.state !== "finished") return { says: NUMBER_SAYS.sessionEnded(session.info, (await session.started) !== undefined, planned) };
    const read = closeNumberOf(session.info.answer, { lastTag: given.lastTag, held: given.held });
    return "why" in read ? { says: NUMBER_SAYS.unread(planned, read.why) } : { taken: read.read };
  }

  /** Keeps the outcome with the release (H1): the number with its grounds, or its planned number with the sentence, and sends every client the lists where the store kept it. */
  private take(releaseId: number, outcome: Outcome): void {
    const release = this.uses.releases.release(releaseId);
    if (release === undefined) return;
    const at = (this.options.now ?? Date.now)();
    const kept = "taken" in outcome ? this.uses.releases.takeNumber(releaseId, outcome.taken.version, { grounds: outcome.taken.grounds, says: null, at }) : this.uses.releases.takeNumber(releaseId, release.version, { grounds: null, says: outcome.says, at });
    if (kept) this.uses.broadcastInbox();
  }
}
