// One call of the person's `gh`, for the dialog of a repository's shared
// workflows and inspector modules (docs/aicd.md, *Where a workflow is stored,
// and how one is shared*): the search of repositories by their mark
// (`shared-search.ts`), the count of a source's copies (`shared-users.ts`),
// and the read and the setting of the mark (`publish-mark.ts`); and for the
// dialog "Open a release" and its opening, the calls of a repository's
// milestones (`milestones.ts`). Each runs as
// the pull request's calls run (`github.ts#runProcess`), with no prompt and
// no colour, as a process group ended at its time limit and at the signal
// its caller gives, which the daemon's close fires for the dialog of shared
// workflows (`daemon-shared-github.ts#SharedGitHubSubject.close`).
//
// A failure is one sentence the person can act on, told apart by an exit code
// or an exact output and never by `gh`'s words, as `issues.ts` tells one
// apart: `gh` exits 4 where it is not logged in. A search refused at GitHub's
// limit exits 1 like other failures, so after a search that exits other than
// 0 and 4 the call reads `gh api rate_limit`, and where the bucket of that
// search has no search remaining it says so with the time GitHub gives for
// its reset. Every other failure, and one whose read of the rate limit fails
// or reads no such bucket, says `gh`'s first line.
//
// This module reads no stored state and writes none.
import { type Ended, type GitHubCli, runProcess, whyFailed } from "./github";
import { NOT_LOGGED_IN } from "./issues";

/** The buckets of `gh api rate_limit` a call is counted in: the search of repositories, and the search of code. */
export type SearchBucket = "search" | "code_search";

/** What `gh api rate_limit` gives of one bucket: how many searches a minute GitHub allows, how many remain, and when the bucket is full again, in seconds since the epoch. */
export interface BucketLimit {
  limit: number;
  remaining: number;
  reset: number;
}

/** What a call asks, for the sentence of its failure: what Owlery cannot do without it, as the end of a sentence, what the person does again after logging in, and the bucket its refusal at the limit is read from, or null for a call no limit of searches counts. */
export interface GhAsk {
  does: string;
  again: string;
  bucket: SearchBucket | null;
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is a whole number from 0. */
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

/** The bucket `gh api rate_limit` printed under `resources`, or null where the text holds no such bucket with a whole `limit`, `remaining` and `reset`. */
export function bucketOf(text: string, bucket: SearchBucket): BucketLimit | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  const resources = isRecord(value) ? value.resources : undefined;
  const read = isRecord(resources) ? resources[bucket] : undefined;
  if (!isRecord(read) || !isCount(read.limit) || !isCount(read.remaining) || !isCount(read.reset)) return null;
  return { limit: read.limit, remaining: read.remaining, reset: read.reset };
}

/** A time of the clock where the daemon runs, `HH:MM:SS`, for seconds since the epoch: the daemon runs on the person's machine, in its time zone. */
export function clockOf(seconds: number): string {
  const at = new Date(seconds * 1000);
  return [at.getHours(), at.getMinutes(), at.getSeconds()].map((part) => String(part).padStart(2, "0")).join(":");
}

/** The sentence of a search GitHub refused at its limit: how many such searches it allows a minute, and when it allows the next, after which the person does `again`. */
export function limitSays(bucket: SearchBucket, limit: BucketLimit, again: string): string {
  const searches = bucket === "search" ? "searches of repositories" : "searches of code";
  return `GitHub allows ${String(limit.limit)} ${searches} a minute, and they are spent until ${clockOf(limit.reset)}: ${again} after that`;
}

/** The name of a call in a sentence: `gh` and its first two arguments, as `gh search repos`. */
const callName = (args: readonly string[]): string => ["gh", ...args.slice(0, 2)].join(" ");

/** The bucket as `gh api rate_limit` gives it in the same folder where it has no search remaining, or null where it has one, where the read fails, and where the text holds no such bucket. */
async function spent(cli: GitHubCli, bucket: SearchBucket): Promise<BucketLimit | null> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, "api", "rate_limit"], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended });
  if (ended.code !== 0 || ended.stopped) return null;
  const read = bucketOf(ended.out, bucket);
  return read !== null && read.remaining === 0 ? read : null;
}

/** The sentence a call that did not end well is answered with, as the module's opening states, or null where it exited with 0. */
async function failureOf(cli: GitHubCli, args: readonly string[], ended: Ended, ask: GhAsk): Promise<string | null> {
  const why = whyFailed(callName(args), ended, cli.limitMs);
  if (why === null) return null;
  if (ended.stopped || ended.code === null) return why;
  if (ended.code === NOT_LOGGED_IN) return `gh is not logged in to GitHub, so Owlery cannot ${ask.does}: run \`gh auth login\` in a terminal, then ${ask.again}`;
  if (ask.bucket === null) return why;
  const limit = await spent(cli, ask.bucket);
  return limit === null ? why : limitSays(ask.bucket, limit, ask.again);
}

/** Runs `gh` with the arguments in the folder of `cli`, and gives what it printed. `cli.ended` ends a call under way and starts none once it has fired. It throws the sentence `failureOf` gives where the call did not end well. */
export async function callGh(cli: GitHubCli, args: readonly string[], ask: GhAsk): Promise<string> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, starts: cli.starts });
  const failure = await failureOf(cli, args, ended, ask);
  if (failure !== null) throw new Error(failure);
  return ended.out;
}
