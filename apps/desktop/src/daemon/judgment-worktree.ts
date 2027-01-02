// The worktree the orchestrator judges for a repository in, at a release's
// proposal (`daemon-release-proposal.ts`) and at a release's number
// (`daemon-release-number.ts`). The session runs in no checkout of the
// person's: a command that Claude Code runs without asking reads each file of
// the folder the session works in, and what the session quotes in its grounds
// reaches GitHub. So each judgment gets a worktree of its own at the main
// checkout's commit, where no file stands that git ignores or does not know.
// This subject makes the worktree, begins the session in it, and removes it
// once no process of the session runs, at the daemon's close among them. At
// the daemon's start it removes those that a daemon before, ended by a kill,
// left. How git makes, removes and lists such a worktree is
// `session-worktrees.ts`'s.
import { ORCHESTRATOR } from "./chain/judgments";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import type { StoredRepository } from "./repositories";
import { type SessionWorktree, leftSessionWorktrees, makeSessionWorktree, removeSessionWorktree } from "./session-worktrees";

/** A judgment's worktree among those Owlery makes for a session of its own. A later daemon knows one that was left by both, so neither changes. */
export const JUDGMENT: SessionWorktree = { prefix: ".owlery-judgment-", reason: "owlery judgment worktree", named: "the judgment's worktree" };

/** What the judgments reach of the daemon, each by name. */
export interface JudgmentWorktreesUses {
  /** The repositories the daemon keeps, each with its main checkout's folder. */
  repositories: () => readonly Pick<StoredRepository, "folder">[];
  /** The role sessions' begin of a session of no work item. */
  roleSessions: Pick<RoleSessionsSubject, "beginForRepository">;
  /** Owlery's folder of worktrees, below which each worktree is made (`worktrees.ts#worktreesRoot`). */
  worktreesRoot: string;
}

/** One judgment as its caller asks it. */
export interface Judged {
  /** The session's prompt, given the folder it works in. */
  prompt: (checkout: string) => string;
  /** The release the judgment is for, or null for a proposal of one that does not stand yet. */
  releaseId: number | null;
  /** The environment of the git that makes the worktree, the person's, so a filter of theirs is found. */
  env: Record<string, string>;
  /** Ends the making, and keeps a session from beginning after it. */
  ended: AbortSignal;
  /** Whether the judgment is still owed, asked once the worktree stands, right before the session begins. */
  owed?: () => boolean;
  /** Told the session in the turn it begins, so whoever ends the judgment finds it. */
  begun?: (session: HeadlessSession) => void;
}

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The worktrees of the orchestrator's judgments for a repository, and their close. */
export class JudgmentWorktrees {
  private readonly closing = new AbortController();
  /** Settles as the daemon's close begins. */
  private readonly closed = new Promise<void>((resolve) => this.closing.signal.addEventListener("abort", () => resolve(), { once: true }));
  // The removal of what an earlier daemon left, by the repository's folder. A making waits for its own repository's, so that one takes no worktree of this daemon's, and a repository whose git does not answer holds up no other.
  private readonly looked = new Map<string, Promise<void>>();
  // Each judgment that is beginning, and each worktree until its removal ended, which the close waits for.
  private readonly underWay = new Set<Promise<unknown>>();

  constructor(private readonly uses: JudgmentWorktreesUses) {}

  /**
   * Removes each judgment's worktree that a daemon before this one left in a
   * repository the daemon keeps, as one that was killed leaves it, or one
   * whose removal failed. A list git refuses and a removal git refuses are
   * each named in the daemon's log, and the next start tries again. The
   * daemon calls it once, as it starts, and waits for nothing of it.
   */
  start(): void {
    for (const { folder } of this.uses.repositories()) this.looked.set(folder, this.tracked(this.look(folder)));
  }

  /**
   * Begins one session of the orchestrator at its judgment for the
   * repository, in a new worktree at the commit its main checkout's `HEAD`
   * names, and gives the session once it began, whether it runs or waits for
   * a place on the machine. It gives null, and begins none, where the
   * judgment is not owed any more once the worktree stands. It throws, and
   * begins none, where git makes no worktree, as in a checkout with no commit
   * or on a full disk, where `judged.ended` fired, and where the role
   * sessions refuse the session. Whichever way it ends, no caller removes the
   * worktree.
   */
  begin(repository: Pick<StoredRepository, "id" | "folder">, judged: Judged): Promise<HeadlessSession | null> {
    return this.tracked(this.run(repository, judged));
  }

  /** Has each worktree removed, once the run of the session in it was stopped, and resolves once each is gone or its removal failed. A judgment whose making its caller did not end is waited for too. */
  async close(): Promise<void> {
    this.closing.abort();
    while (this.underWay.size > 0) await Promise.all([...this.underWay].map((each) => each.catch(() => undefined)));
  }

  /** Removes what an earlier daemon left in one repository, as `start` states it. */
  private async look(folder: string): Promise<void> {
    try {
      for (const left of await leftSessionWorktrees(JUDGMENT, folder, this.uses.worktreesRoot)) await removeSessionWorktree(JUDGMENT, folder, left);
    } catch (error) {
      console.error(`the judgments' worktrees an earlier daemon left in ${folder} were not read: ${wordsOf(error)}`);
    }
  }

  /** The judgment as `begin` states it. */
  private async run({ id, folder: repo }: Pick<StoredRepository, "id" | "folder">, judged: Judged): Promise<HeadlessSession | null> {
    await this.looked.get(repo);
    const folder = await makeSessionWorktree(JUDGMENT, repo, this.uses.worktreesRoot, "HEAD", { env: judged.env, ended: judged.ended });
    let session: HeadlessSession | null = null;
    try {
      if (judged.ended.aborted || this.closing.signal.aborted) throw new Error("the judgment was ended before its session began");
      if (judged.owed?.() === false) return null;
      session = this.uses.roleSessions.beginForRepository(id, judged.prompt(folder), { role: ORCHESTRATOR, folder }, judged.releaseId);
      judged.begun?.(session);
      return session;
    } finally {
      void this.tracked(this.leave(repo, folder, session));
    }
  }

  /** Removes the worktree once no process of the session runs in it, and at once where none began. The daemon's close has the session's run stopped, and does not wait for an adapter that is still starting it, which then starts none that stays (`daemon-role-sessions.ts`). */
  private async leave(repo: string, folder: string, session: HeadlessSession | null): Promise<void> {
    if (session !== null) {
      await Promise.race([session.over, this.closed]);
      if (this.closing.signal.aborted) await session.run?.stop();
    }
    await removeSessionWorktree(JUDGMENT, repo, folder);
  }

  /** Keeps `work` under way until it settles, and gives it. */
  private tracked<T>(work: Promise<T>): Promise<T> {
    this.underWay.add(work);
    const done = (): void => void this.underWay.delete(work);
    work.then(done, done);
    return work;
  }
}
