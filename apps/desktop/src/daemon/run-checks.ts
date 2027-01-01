// The workflow runs of a pull request's head among its checks (`frame/design.md`
// H2 of #2128), which each place that stores an open pull request puts there:
// the watch's read and its adoption, the stage and the press that open one or
// carry a head to it, and the press of "Merge". Where the checks GitHub lists
// all passed, or it lists none, a workflow run of the head can still list a
// job, or could not start, so the runs are read too, and each one
// `head-runs.ts#runChecksOf` gives stands in the list as a check that runs or
// one that failed. The line, the notifications, the failed checks' events, a
// base's turn and the daemon's stay read that list. Owlery's merges read
// GitHub's own list and judge the runs themselves (`merge-runs.ts#runsForMerge`).
// The same answers say how often GitHub ran a workflow again, which each of
// those reads gives with the pull request (`frame/design.md` H6 of #724). For
// that alone a read asks once more where it finds the pull request merged, and
// where a check GitHub lists failed and none runs.
import type { PullRequest, PullRequestCheck, WorkflowAttempts } from "../shared/protocol-github";
import type { GhRead } from "./check-output";
import { type GitHubCli, ghCall } from "./github";
import { type RunsRead, readRuns } from "./head-runs";
import { checksRead } from "./pull-request-checks";

/** What the runs are put into: a pull request as GitHub's list alone gives it. */
type Listed = Pick<PullRequest, "state" | "head" | "checks" | "list" | "listCount">;

/** Whether only a workflow run can say that a check of the pull request is still to come or failed: it is open, and no check GitHub lists runs or failed. */
const owed = ({ state, checks }: Pick<Listed, "state" | "checks">): boolean => state === "open" && (checks === "passed" || checks === "none");

/** Whether the checks of an open pull request came to rest with one that failed, where the runs say how often GitHub ran it. */
const restsFailed = ({ state, checks, list }: Pick<Listed, "state" | "checks" | "list">): boolean => state === "open" && checks === "failed" && !list.some((check) => check.state === "pending");

/** A pull request as a read gives it, with how often GitHub ran the workflows again at its head, by an answer that came in this read, and none where none came or nothing ran again (`workflow-attempts.ts#withAttempts`). */
export type Counted<P> = P & Pick<PullRequest, "attempts">;

/** A pull request with the workflow runs of its head among its checks, and those of its checks that are such runs, of which GitHub gives no text of a failure (`check-failures.ts#failuresAfter`). */
export interface AmongRuns<P> {
  read: Counted<P>;
  ofRuns: readonly PullRequestCheck[];
}

/** The runs an answer of GitHub counts among a pull request's checks (`head-runs.ts#runChecksOf`), at the head it was asked for. */
interface Answered {
  head: string;
  checks: readonly PullRequestCheck[];
}

/**
 * The runs GitHub last gave of each work item's head, in memory: one answer for
 * a work item, that of its newest head, so a read whose call for the runs fails
 * goes on from what GitHub said of that commit, and a failed run's event stands
 * while a read lists no run (`check-failures.ts#failuresAfter`). It says
 * what the checks are and never lets a merge in, which judges a fresh answer
 * alone (`RunChecks.forMerge`).
 */
export class RunsKept {
  private readonly answers = new Map<number, Answered>();

  /** The workflow runs of one read of the work item's pull request, asked through the person's `gh`. */
  reader(cli: GitHubCli, workItemId: number): RunChecks {
    return new RunChecks((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd), this, workItemId);
  }

  /** What the last answer gave of the work item's pull request at `head`, or null where none came. */
  at(workItemId: number, head: string): readonly PullRequestCheck[] | null {
    const kept = this.answers.get(workItemId);
    return kept?.head === head ? kept.checks : null;
  }

  note(workItemId: number, answered: Answered): void {
    this.answers.set(workItemId, answered);
  }

  /** Forgets each work item but those that are not archived and hold an open pull request, of the ones given, since no read asks for the runs of the others again. */
  keepOpen(held: readonly { item: { id: number; archivedAt: number | null; pullRequest: Pick<PullRequest, "state"> | null } }[]): void {
    const open = new Set(held.flatMap(({ item }) => (item.archivedAt === null && item.pullRequest?.state === "open" ? [item.id] : [])));
    for (const id of this.answers.keys()) if (!open.has(id)) this.answers.delete(id);
  }
}

/** The workflow runs of one read of a pull request. They are asked for once at a head, where they are owed, a listed check failed and none runs, a kept one failed or the read finds the pull request merged, and again for a merge, whose answer then stands for all of these. */
export class RunChecks {
  private last: { head: string; checks: readonly PullRequestCheck[] | null; attempts: readonly WorkflowAttempts[] } | undefined;

  constructor(
    private readonly ask: GhRead,
    private readonly kept: Pick<RunsKept, "at" | "note">,
    private readonly workItemId: number,
  ) {}

  /** One read of the runs of `head`, whose answer is kept, and the last one kept of that head stands for the checks where GitHub gave none. */
  private async asked(head: string): Promise<RunsRead> {
    const read = await readRuns(this.ask, head);
    if (read.checks !== null) this.kept.note(this.workItemId, { head, checks: read.checks });
    this.last = { head, checks: read.checks ?? this.kept.at(this.workItemId, head), attempts: read.attempts };
    return read;
  }

  /** The runs of `head` for a merge (`merge-runs.ts#runsForMerge`), asked now, whatever was read before the merge took its turn. Where GitHub gives none it says so, whatever is kept. */
  forMerge(head: string): Promise<RunsRead> {
    return this.asked(head);
  }

  /** The pull request with how often the workflows ran again at its head, by this read's own answer. */
  private counted<P extends Listed>(read: P): Counted<P> {
    return this.last?.head === read.head && this.last.attempts.length > 0 ? { ...read, attempts: [...this.last.attempts] } : read;
  }

  /**
   * A pull request a read found merged, with how often the workflows ran again
   * at its head. One may have run again since the last read, so they are asked
   * for here where this read has not asked yet, as it has where it made the
   * merge itself. Where the call fails the read gives no count. Any other pull request is given back as it is, with nothing asked.
   */
  async atMerge<P extends Listed>(read: P): Promise<Counted<P>> {
    if (read.state !== "merged") return read;
    if (this.last?.head !== read.head) await this.asked(read.head);
    return this.counted(read);
  }

  /**
   * The pull request with the runs of its head among its checks, and with how
   * often the workflows ran again there where GitHub gave the runs. Its checks
   * stay as they are where no run counts and where the runs are not owed. Those
   * are asked for only of one found merged (`atMerge`), where a listed check
   * failed and none runs (`restsFailed`), and where the last answer kept of that
   * head holds a run that failed, and what is kept is then the new answer. Where the call failed or its answer did not read, the runs
   * GitHub last gave of that head stand (`RunsKept`), or its list alone where
   * it gave none, and the next read asks again.
   */
  async among<P extends Listed>(read: P): Promise<AmongRuns<P>> {
    if (read.state === "merged") return { read: await this.atMerge(read), ofRuns: [] };
    if (!owed(read)) {
      // A run that failed by the last answer may have passed since, run again, which no list of checks says.
      if (read.state === "open" && this.last?.head !== read.head && (restsFailed(read) || this.kept.at(this.workItemId, read.head)?.some(({ state }) => state === "failed") === true)) await this.asked(read.head);
      return { read: this.counted(read), ofRuns: [] };
    }
    if (this.last?.head !== read.head) await this.asked(read.head);
    const ofRuns = this.last?.checks ?? [];
    return ofRuns.length === 0 ? { read: this.counted(read), ofRuns } : { read: { ...this.counted(read), ...checksRead([...ofRuns, ...read.list], read.listCount + ofRuns.length) }, ofRuns };
  }
}
