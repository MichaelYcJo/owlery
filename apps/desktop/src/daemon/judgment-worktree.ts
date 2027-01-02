// The folder the orchestrator judges for a repository in, at a release's
// proposal (`daemon-release-proposal.ts`) and at a release's number
// (`daemon-release-number.ts`). The session runs in no checkout of the
// person's: a command that Claude Code runs without asking reads each file of
// the folder the session works in and, through git, each object of its store,
// and what the session quotes in its grounds reaches GitHub. So each judgment
// gets a git repository of its own, which holds the main checkout's one commit
// and its files, and nothing of the clone beside it
// (`commit-repository.ts`). The folder is that repository's main worktree, and
// no linked worktree of the clone. This subject has it made, begins the
// session in it, and removes it once no process of the session runs, at the
// daemon's close among them. It holds the folder until then (`held-folder.ts`),
// since the person's other daemons keep the same folder of worktrees. At the
// daemon's start it removes those that no daemon holds, as one that was killed
// leaves them.
import { randomBytes } from "node:crypto";
import { readdir } from "node:fs/promises";
import { mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { ORCHESTRATOR } from "./chain/judgments";
import { makeCommitRepository, removeCommitRepository } from "./commit-repository";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import { type FolderHold, holdLeft, makeHeld } from "./held-folder";
import type { StoredRepository } from "./repositories";

/** The start of the name of a judgment's folder, whose dot keeps it apart from every folder a title's slug gives. Eight hexadecimal digits follow it. A later daemon knows a folder of a judgment by its name alone, and removes it where no daemon holds it, so the name does not change. */
export const JUDGMENT_PREFIX = ".owlery-judgment-";

/** Whether a name is a judgment's folder's. */
const isJudgment = (name: string): boolean => name.startsWith(JUDGMENT_PREFIX) && /^[0-9a-f]{8}$/u.test(name.slice(JUDGMENT_PREFIX.length));

/** What the judgments reach of the daemon, each by name. */
export interface JudgmentWorktreesUses {
  /** The role sessions' begin of a session of no work item. */
  roleSessions: Pick<RoleSessionsSubject, "beginForRepository">;
  /** Owlery's folder of worktrees, below which each judgment's folder is made, in the folder of its repository's name (`worktrees.ts#worktreesRoot`). */
  worktreesRoot: string;
}

/** One judgment as its caller asks it. */
export interface Judged {
  /** The session's prompt, given the folder it works in. */
  prompt: (checkout: string) => string;
  /** The release the judgment is for, or null for a proposal of one that does not stand yet. */
  releaseId: number | null;
  /** The environment of the git that makes the repository, the person's, whose login a clone that leaves out objects fetches them with. */
  env: Record<string, string>;
  /** Ends the making, and keeps a session from beginning after it. */
  ended: AbortSignal;
  /** Whether the judgment is still owed, asked once the repository stands, right before the session begins. */
  owed?: () => boolean;
  /** Told the session in the turn it begins, so whoever ends the judgment finds it. */
  begun?: (session: HeadlessSession) => void;
}

/** The words of what was thrown. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Whether a read of a folder failed because no folder stands there. */
const isNone = (error: unknown): boolean => ["ENOENT", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? "");

/** Removes a judgment's folder. A removal that fails is named in the daemon's log, and the next daemon's start tries again. */
const removed = (folder: string): Promise<void> => removeCommitRepository(folder).catch((error: unknown) => console.error(`the judgment's repository ${folder} was not removed: ${wordsOf(error)}`));

/** The folders of the orchestrator's judgments for a repository, and their close. */
export class JudgmentWorktrees {
  private readonly closing = new AbortController();
  /** Settles as the daemon's close begins. */
  private readonly closed = new Promise<void>((resolve) => this.closing.signal.addEventListener("abort", () => resolve(), { once: true }));
  // Each judgment that is beginning, each folder until its removal ended, and the start's look, which the close waits for.
  private readonly underWay = new Set<Promise<unknown>>();

  constructor(private readonly uses: JudgmentWorktreesUses) {}

  /**
   * Removes each judgment's folder that was left below Owlery's folder of
   * worktrees, as a daemon that was killed leaves it, or one whose removal
   * failed, whether or not the daemon still keeps the repository. A folder is
   * known by its name, and was left where no daemon holds it
   * (`held-folder.ts`), so one that a daemon works in beside this one stays,
   * and so does this one's own. A link of that name is left. A folder that
   * cannot be read, one of which the system does not say whether it is held,
   * and a removal that fails are each named in the daemon's log, and the next
   * start tries again. The daemon calls it once, as it starts, and waits for
   * nothing of it.
   */
  start(): void {
    void this.tracked(this.look());
  }

  /**
   * Begins one session of the orchestrator at its judgment for the
   * repository, in a new repository that holds the commit its main checkout's
   * `HEAD` names, and gives the session once it began, whether it runs or
   * waits for a place on the machine. It gives null, and begins none, where
   * the judgment is not owed any more once the repository stands. It throws,
   * and begins none, where the repository cannot be made, as from a checkout
   * with no commit or on a full disk, where `judged.ended` fired, and where
   * the role sessions refuse the session. Whichever way it ends, no caller
   * removes the folder.
   */
  begin(repository: Pick<StoredRepository, "id" | "folder">, judged: Judged): Promise<HeadlessSession | null> {
    return this.tracked(this.run(repository, judged));
  }

  /** Has each folder removed, once the run of the session in it was stopped, and resolves once each is gone or its removal failed. A judgment whose making its caller did not end is waited for too. */
  async close(): Promise<void> {
    this.closing.abort();
    while (this.underWay.size > 0) await Promise.all([...this.underWay].map((each) => each.catch(() => undefined)));
  }

  /** Removes what was left, as `start` states it. */
  private async look(): Promise<void> {
    const root = this.uses.worktreesRoot;
    /** The folders in one, none where it is none or cannot be read. */
    const within = (folder: string) =>
      readdir(folder, { withFileTypes: true }).catch((error: unknown) => {
        if (!isNone(error)) console.error(`the judgments' repositories an earlier daemon left in ${folder} were not read: ${wordsOf(error)}`);
        return [];
      });
    for (const { name: repository } of await within(root))
      for (const entry of await within(join(root, repository))) if (entry.isDirectory() && isJudgment(entry.name)) await this.taken(join(root, repository, entry.name));
  }

  /** Removes a judgment's folder where no daemon holds it, and holds it meanwhile, so no two daemons remove one. */
  private async taken(folder: string): Promise<void> {
    let hold: FolderHold | null;
    try {
      hold = holdLeft(folder);
    } catch (error) {
      return console.error(`the judgment's repository ${folder} was not removed: ${wordsOf(error)}`);
    }
    if (hold === null) return;
    await removed(folder);
    hold.release();
  }

  /** The judgment as `begin` states it. */
  private async run({ id, folder: main }: Pick<StoredRepository, "id" | "folder">, judged: Judged): Promise<HeadlessSession | null> {
    const place = join(this.uses.worktreesRoot, basename(main));
    mkdirSync(place, { recursive: true });
    const { folder, hold } = makeHeld(() => join(place, `${JUDGMENT_PREFIX}${randomBytes(4).toString("hex")}`));
    try {
      await makeCommitRepository(main, folder, { env: judged.env, ended: judged.ended });
    } catch (error) {
      await removed(folder);
      hold.release();
      throw error;
    }
    let session: HeadlessSession | null = null;
    try {
      if (judged.ended.aborted || this.closing.signal.aborted) throw new Error("the judgment was ended before its session began");
      if (judged.owed?.() === false) return null;
      session = this.uses.roleSessions.beginForRepository(id, judged.prompt(folder), { role: ORCHESTRATOR, folder }, judged.releaseId);
      judged.begun?.(session);
      return session;
    } finally {
      void this.tracked(this.leave(folder, session).finally(hold.release));
    }
  }

  /** Removes the folder once no process of the session runs in it, and at once where none began. The daemon's close has the session's run stopped, and does not wait for an adapter that is still starting it, which then starts none that stays (`daemon-role-sessions.ts`). */
  private async leave(folder: string, session: HeadlessSession | null): Promise<void> {
    if (session !== null) {
      await Promise.race([session.over, this.closed]);
      if (this.closing.signal.aborted) await session.run?.stop();
    }
    await removed(folder);
  }

  /** Keeps `work` under way until it settles, and gives it. */
  private tracked<T>(work: Promise<T>): Promise<T> {
    this.underWay.add(work);
    const done = (): void => void this.underWay.delete(work);
    work.then(done, done);
    return work;
  }
}
