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
import type { PullRequest, PullRequestCheck } from "../shared/protocol-github";
import type { GhRead } from "./check-output";
import { type GitHubCli, ghCall } from "./github";
import { type RunsRead, readRuns } from "./head-runs";
import { checksRead } from "./pull-request-checks";

/** What the runs are put into: a pull request as GitHub's list alone gives it. */
type Listed = Pick<PullRequest, "state" | "head" | "checks" | "list" | "listCount">;

/** Whether only a workflow run can say that a check of the pull request is still to come or failed: it is open, and no check GitHub lists runs or failed. */
const owed = ({ state, checks }: Pick<Listed, "state" | "checks">): boolean => state === "open" && (checks === "passed" || checks === "none");

/** A pull request with the workflow runs of its head among its checks, and those of its checks that are such runs, of which GitHub gives no text of a failure (`check-failures.ts#failuresAfter`). */
export interface AmongRuns<P> {
  read: P;
  ofRuns: readonly PullRequestCheck[];
}

/** The workflow runs of one read of a pull request. They are asked for once at a head, where they are owed, and again for a merge, whose answer then stands for both. */
export class RunChecks {
  private last: { head: string; checks: PullRequestCheck[] | null } | undefined;

  constructor(private readonly ask: GhRead) {}

  /** The runs of `head` for a merge (`merge-runs.ts#runsForMerge`), asked now, whatever was read before the merge took its turn. */
  async forMerge(head: string): Promise<RunsRead> {
    const read = await readRuns(this.ask, head);
    this.last = { head, checks: read.checks };
    return read;
  }

  /**
   * The pull request with the runs of its head among its checks. It is given back as it is where the
   * runs are not owed, where none counts, and where the call failed or its
   * answer did not read: GitHub's list then stands alone, and the next read
   * asks again.
   */
  async among<P extends Listed>(read: P): Promise<AmongRuns<P>> {
    if (!owed(read)) return { read, ofRuns: [] };
    if (this.last?.head !== read.head) this.last = { head: read.head, checks: (await readRuns(this.ask, read.head)).checks };
    const ofRuns = this.last.checks ?? [];
    return ofRuns.length === 0 ? { read, ofRuns } : { read: { ...read, ...checksRead([...ofRuns, ...read.list], read.listCount + ofRuns.length) }, ofRuns };
  }
}

/** The workflow runs of one read of a pull request, asked through the person's `gh`. */
export const runChecks = (cli: GitHubCli): RunChecks => new RunChecks((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd));
