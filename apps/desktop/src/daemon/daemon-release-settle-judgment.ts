// The daemon's steps of a release's settle judgment (issue #1633,
// `frame/design.md` *Scope* item 5, A1, A3, A6 to A9, A11 and A13): where the
// settle of a release owes a settler's judgment of the tip
// (`release-settle-judgment.ts#judgmentOwed`), the settle
// (`daemon-release-settle.ts#startSettle`) begins one here, and this subject
// first removes the settle's worktrees an earlier daemon left in the clone,
// once for each clone while it lives, makes the settle's worktree at the tip
// (`release-settle-worktree.ts`), begins one session of the settler there for
// the repository and no work item
// (`daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository`), with the
// prompt of `release-settle-judgment.ts#judgmentPrompt`, waits for its end,
// makes the judgment's commit of what it changed, reads the memos it was to
// rewrite at that commit, removes the worktree, and has the release's close
// read again, whose settle then pushes the settle's branch on that commit and
// opens its pull request, or keeps the sentence of a judgment that stopped.
// It runs one judgment at a time for a release, and keeps, in memory alone,
// the last judgment of each release, at the tip it judged, whatever it gave,
// so a judgment that did not end well is not begun again at each read (A7).
// The removal of the repository stops the session of its judgment, and the
// daemon takes nothing of what it wrote (`dropped`, #2194).
// The release close's subject (`daemon-release-close.ts`) builds it once,
// forgets a release's ended judgment where the repository's setting is off,
// and closes it with its own close, which leaves a session's worktree
// standing.
import { SETTLER } from "../shared/protocol-roles";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { SettleReach } from "./release-settle-github";
import { type JudgmentTip, judgmentPrompt, judgmentSays, memosLeftUnread } from "./release-settle-judgment";
import { readJudgmentTip } from "./release-settle-judgment-git";
import { judgmentCommit, leftSettleWorktrees, makeSettleWorktree, removeSettleWorktree } from "./release-settle-worktree";

/** What a judgment that ended well gave: the judgment's commit, or null where the session changed no path the commit takes (A11), `signed`, that commit as the settle last made it again with the person's signature to push it (#2065's `frame/design.md` H2), or absent where it made none, the paths the session changed that the commit left out (A9), and the settler's account, its session's whole answer (H5). */
export interface JudgmentMadeEnd {
  commit: string | null;
  signed?: string;
  leaves: string[];
  account: string;
}

/** What a judgment that ended gave: what it made, or `stopped`, the sentence of a judgment that ended with nothing to push, a memo it left unread (A6) or a session or a step of git that did not finish (A8). */
export type JudgmentEnd = JudgmentMadeEnd | { stopped: string };

/** A judgment of a release as the settle reads it: the tip it judges, and its end, or null while it runs. */
export interface SettleJudgment {
  tip: string;
  end: JudgmentEnd | null;
}

/** What the judgment made, or null where it runs or stopped. */
export function madeOf(judgment: SettleJudgment | undefined): JudgmentMadeEnd | null {
  const end = judgment?.end ?? null;
  return end === null || "stopped" in end ? null : end;
}

/** The release a judgment is for, as the settle reads it. */
export interface JudgedRelease {
  id: number;
  repositoryId: number;
  version: string;
  branch: string;
}

/** What the judgments reach of the daemon, each by name. */
export interface SettleJudgmentUses {
  /** The role sessions' begin of a session of no work item, and their stop of one. */
  roleSessions: Pick<RoleSessionsSubject, "beginForRepository" | "stopHeadless">;
  /** Owlery's folder of worktrees, under which each settle's worktree is made (`worktrees.ts#worktreesRoot`). */
  worktreesRoot: string;
  /** Reads the release's close again, once a judgment of it has ended however it ended. */
  reread: (releaseId: number) => void;
}

/** A promise that settles once the signal has fired. */
const firedOf = (signal: AbortSignal): Promise<void> => (signal.aborted ? Promise.resolve() : new Promise((resolve) => signal.addEventListener("abort", () => resolve(), { once: true })));

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The judgments of the releases' settles, and their close. */
export class SettleJudgments {
  private readonly closing = new AbortController();
  // The last judgment of each release, by the release's id, while it runs and once it ended.
  private readonly judgments = new Map<number, SettleJudgment>();
  // The judgments under way, each with its repository, its session once one began, and whether the repository's removal cut it.
  private readonly running = new Map<SettleJudgment, { repositoryId: number; session?: HeadlessSession; cut?: true }>();
  // What every judgment under way settles as, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The removal of the settle's worktrees an earlier daemon left, by the clone's folder, which each judgment of that clone waits for.
  private readonly cleared = new Map<string, Promise<void>>();

  constructor(private readonly uses: SettleJudgmentUses) {}

  /** The release's last judgment: one that runs, or one that ended, at the tip it judged; undefined where none was begun since the daemon started or the release's was forgotten. */
  of(releaseId: number): SettleJudgment | undefined {
    return this.judgments.get(releaseId);
  }

  /** Forgets the release's last judgment where it has ended, as where the repository's setting was turned off, so a read after the setting is on again judges its tip again (A7). A judgment that runs is kept, so no second begins beside it. */
  forget(releaseId: number): void {
    if (this.judgments.get(releaseId)?.end !== null) this.judgments.delete(releaseId);
  }

  /**
   * Begins the judgment of the release's tip `tip`, as `readJudgmentTip` read
   * it, with the person's git of `reach`, where the subject has not closed,
   * in place of the release's last judgment (its one caller,
   * `daemon-release-settle.ts#judgeSettle`, begins none while one runs).
   * The release keeps it (`of`) from now on. It runs as `run` states, and
   * once it has ended, the release's close is read again where the subject
   * is open. A judgment the subject's close ended keeps no end.
   */
  begin(release: JudgedRelease, reach: SettleReach, tip: JudgmentTip): void {
    if (this.closing.signal.aborted) return;
    const judgment: SettleJudgment = { tip: tip.commit, end: null };
    this.judgments.set(release.id, judgment);
    this.running.set(judgment, { repositoryId: release.repositoryId });
    const running = this.run(release, reach, tip, judgment).finally(() => {
      this.underWay.delete(running);
      this.running.delete(judgment);
      if (!this.closing.signal.aborted) this.uses.reread(release.id);
    });
    this.underWay.add(running);
  }

  /** Cuts each judgment of the repository under way, at its removal: its session is stopped as a request stops one, or never begins, and nothing it wrote is taken. */
  dropped(repositoryId: number): void {
    for (const running of this.running.values()) {
      if (running.repositoryId !== repositoryId || running.cut === true) continue;
      running.cut = true;
      const { session } = running;
      if (session !== undefined && (session.info.state === "working" || session.info.state === "queued")) void this.uses.roleSessions.stopHeadless(session, "the repository was removed while the settler worked on a release's settle", "request");
    }
  }

  /** Ends the wait of each judgment under way for its session, begins none afterwards, and resolves once each has settled. The daemon's close stops the sessions, and each worktree stays where it stands, for the next daemon to remove (A13). */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /**
   * Removes, once for each clone while the subject lives, each settle's
   * worktree of the clone that git's list holds under Owlery's folder of
   * worktrees (`release-settle-worktree.ts#leftSettleWorktrees`): this
   * daemon's judgments remove their own, so each listed before this
   * daemon's first judgment of the clone was left by a daemon that ended
   * while a session ran in it (A13). A read git refuses is named in the
   * daemon's log, and the judgment goes on.
   */
  private clear(reach: SettleReach): Promise<void> {
    let clearing = this.cleared.get(reach.folder);
    if (clearing === undefined) {
      clearing = leftSettleWorktrees(reach, this.uses.worktreesRoot).then(
        async (left) => {
          for (const worktree of left) await removeSettleWorktree(reach, worktree);
        },
        (error: unknown) => console.error(`the settle's worktrees an earlier daemon left in ${reach.folder} were not read: ${wordsOf(error)}`),
      );
      this.cleared.set(reach.folder, clearing);
    }
    return clearing;
  }

  /**
   * Runs one judgment: the removal of the worktrees an earlier daemon left
   * (`clear`); the settle's worktree at the tip; one session of the settler
   * in it, given the prompt that names the worktree (`judgmentPrompt`); and,
   * once the session finished, the judgment's commit
   * (`release-settle-worktree.ts#judgmentCommit`) and the read of the
   * release's directories at that commit, one whose memo the settler wrote a
   * part still to merge into among them, or at the tip where it made none
   * (`readJudgmentTip`). Its end is what the commit made, or, where a memo
   * the settler was to rewrite reads neither `rows` nor `none` there
   * (`release-settle-judgment.ts#memosLeftUnread`), the sentence of A6. A
   * session that failed or was stopped, one that could not begin, as where
   * the stage's budget or the adapter refused it, and a step of git that
   * failed each end it with the sentence that the judgment did not finish,
   * with their words (A8). The worktree is removed once the session and the
   * commit ended, however they ended, but where the subject closed. A
   * judgment that the repository's removal cut begins no session, takes
   * nothing of one, and removes its worktree too.
   */
  private async run(release: JudgedRelease, reach: SettleReach, tip: JudgmentTip, judgment: SettleJudgment): Promise<void> {
    const unfinished = (words: string): void => {
      judgment.end = { stopped: judgmentSays.unfinished(release.version, tip.commit, words) };
    };
    const running = this.running.get(judgment);
    const cut = (): boolean => this.closing.signal.aborted || running?.cut === true;
    let worktree: string | null = null;
    try {
      await this.clear(reach);
      if (cut()) return;
      worktree = await makeSettleWorktree(reach, this.uses.worktreesRoot, tip.commit);
      if (cut()) return;
      const prompt = judgmentPrompt({ version: release.version, branch: release.branch, worktree, tip });
      const session = this.uses.roleSessions.beginForRepository(release.repositoryId, prompt, { role: SETTLER, folder: worktree }, release.id);
      if (running !== undefined) running.session = session;
      // The daemon's close leaves the session working, so the wait ends at the subject's close too.
      await Promise.race([session.ended, firedOf(this.closing.signal)]);
      if (cut()) return;
      if (session.info.state !== "finished") {
        unfinished(session.info.error ?? "the settler's session failed");
        return;
      }
      const made = await judgmentCommit(reach, { worktree, tip: tip.commit, version: release.version, policyRoot: tip.policyRoot, directories: tip.directories });
      const after = made.commit === null ? tip : await readJudgmentTip(reach.folder, made.commit, release.branch, true);
      const unread = memosLeftUnread(tip.directories, after.directories);
      judgment.end = unread.length > 0 ? { stopped: judgmentSays.unread(unread, tip.commit) } : { commit: made.commit, leaves: made.leaves, account: session.info.answer };
    } catch (error) {
      if (!this.closing.signal.aborted) unfinished(wordsOf(error));
    } finally {
      if (worktree !== null && !this.closing.signal.aborted) await removeSettleWorktree(reach, worktree);
    }
  }
}
