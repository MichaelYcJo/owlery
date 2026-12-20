// The daemon's steps of a release's settle judgment (issue #1633,
// `frame/design.md` *Scope* item 5, A1, A3, A9 and A11): where the settle of
// a release owes a settler's judgment of the tip
// (`release-settle-judgment.ts#judgmentOwed`), the settle
// (`daemon-release-settle.ts#startSettle`) begins one here, and this subject
// makes the settle's worktree at the tip (`release-settle-worktree.ts`),
// begins one session of the settler there for the repository and no work
// item (`daemon-role-sessions.ts#RoleSessionsSubject.beginForRepository`),
// with the prompt of `release-settle-judgment.ts#judgmentPrompt`, waits for
// its end, makes the judgment's commit of what it changed, removes the
// worktree, and has the release's close read again, whose settle then pushes
// the settle's branch on that commit and opens its pull request. It runs one
// judgment at a time for a release, and keeps, in memory alone, the end of
// the last judgment of each release that ended well, at the tip it judged. A
// judgment that did not end well keeps nothing, so the close's next timed
// read begins another. The release close's subject (`daemon-release-close.ts`)
// builds it once and closes it with its own close, which leaves a session's
// worktree standing.
import { SETTLER } from "../shared/protocol-roles";
import type { RoleSessionsSubject } from "./daemon-role-sessions";
import type { SettleReach } from "./release-settle-github";
import { type JudgmentTip, judgmentPrompt } from "./release-settle-judgment";
import { judgmentCommit, makeSettleWorktree, removeSettleWorktree } from "./release-settle-worktree";

/** What a judgment that ended well gave: the judgment's commit, or null where the session changed no path the commit takes (A11), the paths the session changed that the commit left out (A9), and the settler's account, its session's whole answer (H5). */
export interface JudgmentEnd {
  commit: string | null;
  leaves: string[];
  account: string;
}

/** A judgment of a release as the settle reads it: the tip it judges, and its end, or null while it runs. */
export interface SettleJudgment {
  tip: string;
  end: JudgmentEnd | null;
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
  /** The role sessions' begin of a session of no work item. */
  roleSessions: Pick<RoleSessionsSubject, "beginForRepository">;
  /** Owlery's folder of worktrees, under which each settle's worktree is made (`worktrees.ts#worktreesRoot`). */
  worktreesRoot: string;
  /** Reads the release's close again, once a judgment of it has ended however it ended. */
  reread: (releaseId: number) => void;
}

/** A promise that settles once the signal has fired. */
const firedOf = (signal: AbortSignal): Promise<void> => (signal.aborted ? Promise.resolve() : new Promise((resolve) => signal.addEventListener("abort", () => resolve(), { once: true })));

/** The judgments of the releases' settles, and their close. */
export class SettleJudgments {
  private readonly closing = new AbortController();
  // The last judgment of each release, by the release's id, while it runs and once it ended well.
  private readonly judgments = new Map<number, SettleJudgment>();
  // What every judgment under way settles as, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();

  constructor(private readonly uses: SettleJudgmentUses) {}

  /** The release's last judgment: one that runs, or one that ended well, at the tip it judged; undefined where none runs and none ended well since the daemon started. */
  of(releaseId: number): SettleJudgment | undefined {
    return this.judgments.get(releaseId);
  }

  /**
   * Begins the judgment of the release's tip `tip`, as `readJudgmentTip` read
   * it, with the person's git of `reach`, where the subject has not closed,
   * in place of the release's last judgment (its one caller,
   * `daemon-release-settle.ts#judgeSettle`, begins none while one runs):
   * the settle's worktree at the tip; one session of the settler in it,
   * given the prompt that names the worktree
   * (`judgmentPrompt`); and, once the session finished, the judgment's commit
   * (`release-settle-worktree.ts#judgmentCommit`), whose end the release keeps
   * (`of`), and the release's close is then read again where the subject is
   * open. Its worktree is removed once the session and the commit ended,
   * however they ended, but where the subject closed. A session that did not
   * finish, one that could not begin, a worktree git did not make and a
   * commit git did not make each leave the release with no judgment, which
   * the close's next timed read begins again, and the daemon's log names the
   * last three.
   */
  begin(release: JudgedRelease, reach: SettleReach, tip: JudgmentTip): void {
    if (this.closing.signal.aborted) return;
    const judgment: SettleJudgment = { tip: tip.commit, end: null };
    this.judgments.set(release.id, judgment);
    const running = this.run(release, reach, tip, judgment)
      .catch((error: unknown) => console.error(`the settle's judgment of release ${release.version} did not end: ${error instanceof Error ? error.message : String(error)}`))
      .finally(() => {
        this.underWay.delete(running);
        if (judgment.end === null) {
          if (this.judgments.get(release.id) === judgment) this.judgments.delete(release.id);
        } else if (!this.closing.signal.aborted) this.uses.reread(release.id);
      });
    this.underWay.add(running);
  }

  /** Ends the wait of each judgment under way for its session, begins none afterwards, and resolves once each has settled. The daemon's close stops the sessions, and each worktree stays where it stands. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /** Runs one judgment, as `begin` states it. */
  private async run(release: JudgedRelease, reach: SettleReach, tip: JudgmentTip, judgment: SettleJudgment): Promise<void> {
    const worktree = await makeSettleWorktree(reach, this.uses.worktreesRoot, tip.commit);
    try {
      const prompt = judgmentPrompt({ version: release.version, branch: release.branch, worktree, tip });
      const session = this.uses.roleSessions.beginForRepository(release.repositoryId, prompt, { role: SETTLER, folder: worktree });
      // The daemon's close leaves the session working, so the wait ends at the subject's close too.
      await Promise.race([session.ended, firedOf(this.closing.signal)]);
      if (session.info.state !== "finished") return;
      const made = await judgmentCommit(reach, { worktree, tip: tip.commit, version: release.version, policyRoot: tip.policyRoot, directories: tip.directories });
      judgment.end = { commit: made.commit, leaves: made.leaves, account: session.info.answer };
    } finally {
      if (!this.closing.signal.aborted) await removeSettleWorktree(reach, worktree);
    }
  }
}
