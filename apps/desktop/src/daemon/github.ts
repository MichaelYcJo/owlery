// The reach to GitHub of the pull request stage and of the watch: the remote
// the cleared branch is pushed to with the person's git, the calls of the
// person's `gh` that list, open, edit, read and merge a pull request, the
// read of the events of its head's workflow runs among them, and read
// the repository's default branch and the merge methods it allows, the body composed from
// the records the branch's head commit holds, which opens with the inspection
// section and the inspection sheet, followed by the section of the
// screenshots' links where the work item committed screenshots
// (`shot-links.ts`), and the pull request's checks read into three states.
// This module reads no stored state and writes none: `daemon-pull-request.ts#PullRequestSubject.runPullRequest`
// and `daemon-pull-request.ts#PullRequestSubject.readPullRequest` store what it gives, and the daemon arranges
// when the watch reads. Owlery reads and stores no token, and calls `gh` for
// nothing else but the calls that list and read a repository's issues, which
// are `issues.ts`'s, the call that reads a repository's releases with the
// person's permission on it, whose drafts the inbox shows, which is
// `draft-releases.ts`'s, and the calls of the dialog of a repository's shared
// workflows, which search repositories by their mark, count a source's
// copies and read or set the mark, and which are `github-search.ts`'s, and
// the calls of a release's opening that read a repository's milestones and
// a milestone's issues, make the release's milestone or change its
// description, and set it on an issue, which are `milestones.ts`'s, and the
// calls that read what GitHub gives of a check that failed at a pull
// request's head, which are `check-output.ts`'s, and the reads a merge takes
// of the rules on a branch, of the workflow runs of a head and of how a head
// compares with its base, which are `merge-method.ts`'s, `head-runs.ts`'s and
// `base-tip.ts`'s: it writes no review, and it merges a pull request only where
// `chain/pull-request.ts#mergeOwed` owes Owlery's own merge, or at a person's
// press of "Merge" in a work item's view, the person's own merge, where
// `../shared/merge-offer.ts#mergeOffer` offers it at the head the daemon read
// again (`daemon-merge-pull-request.ts`), each naming the head it read so that
// GitHub refuses a head that moved (docs/iadd.md, "What holds for every
// workflow" 7).
//
// Every process starts with no shell and no terminal, as the leader of a
// process group of its own, and is ended with that group where it passes its
// time limit or its caller's signal fires, as a broad gate's command is
// (`gate.ts#startGate`).
import { spawn } from "node:child_process";
import { accessSync, constants, statSync } from "node:fs";
import { join } from "node:path";
import type { MergeState, PullRequest, PullRequestCheck } from "../shared/protocol-github";
import { type Back, type FindingLine, STAGE_COLUMNS, type StageLine, costText, modelText } from "../shared/inspection-sheet";
import { INSPECTION_CHECK, type MergeMethod, type RepositoryFacts } from "./chain/pull-request";
import { METHOD_FIELDS, repositoryMethods } from "./merge-method";
import { ROUNDS_FOLDER, roundFile } from "./chain/record-names";
import { readDecisionRecord } from "./decision-record-text";
import { gfmLines } from "./markdown-walk";
import { newestRunOf, readGate, readInspection } from "./inspection-records";
import { GATE_KILL_AFTER_MS } from "./gate";
import { SHOTS_CLOSE, SHOTS_OPEN, shotFiles, shotsSection } from "./shot-links";
import { baseRef, remoteOf } from "./worktree-bases";
import { fileAt } from "./commit-reads";
import { failedCheckOf, isFailedCheck } from "./check-failures";
import { repositoryOf } from "./check-output";

/** How long one call of `gh`, and the push, may run before the daemon ends it, where the options name no time. */
export const GITHUB_LIMIT_MS = 60_000;

/** How long the watch waits between two reads of an open pull request while its checks run, or while GitHub's head is not the commit the stage pushed, where the options name no time. */
export const PR_POLL_MS = 30_000;

/** How long the watch waits between two reads of any other open pull request, after a read that failed, and between two looks for the pull requests of a repository's work items (`pull-request-find.ts#PullRequestFind`), where the options name no time. */
export const PR_REST_POLL_MS = 5 * 60_000;

/** How many of a pull request's checks the daemon keeps and sends. */
export const CHECKS_KEPT = 50;

/** How long a pull request's body may be, in UTF-16 code units, as GitHub counts a body's characters. */
export const BODY_LIMIT = 65_536;

/** How many characters of a title a pull request is opened with. */
export const TITLE_LIMIT = 256;

/** The line that opens a body's inspection section, alone on its line, as `pr-check/skills/code-review/scripts/chain_check.py#SECTION_OPEN` reads it. */
export const SECTION_OPEN = "<!-- owlery:inspection -->";

/** The line that closes a body's inspection section, as `chain_check.py#SECTION_CLOSE` reads it. */
export const SECTION_CLOSE = "<!-- /owlery:inspection -->";

/** The line that opens the body's section of the inspection sheet, below the inspection section. No check reads it. */
export const BACK_OPEN = "<!-- owlery:back -->";

/** The line that closes the body's section of the inspection sheet. */
export const BACK_CLOSE = "<!-- /owlery:back -->";

/** Every marker line Owlery writes into a body, the two of the screenshots' links (`shot-links.ts#SHOTS_OPEN`) among them. */
const MARKERS: readonly string[] = [SECTION_OPEN, SECTION_CLOSE, BACK_OPEN, BACK_CLOSE, SHOTS_OPEN, SHOTS_CLOSE];

/**
 * Which marker a line is, or null: a line is a marker line where it is one
 * of `MARKERS` once the spaces and tabs at its ends are taken off, and no
 * other character is taken off. The daemon and the check
 * (`chain_check.py#marker_of`, which knows the inspection's two markers alone)
 * hold this one rule, since the white space JavaScript's `trim` and Python's
 * `str.strip` take off differ. A line is asked after a text is split at
 * GFM's line endings.
 */
export function markerOf(line: string): string | null {
  const bare = line.replace(/^[ \t]+|[ \t]+$/gu, "");
  return MARKERS.includes(bare) ? bare : null;
}

/** The fields a read of a pull request asks `gh pr view` for. */
export const VIEW_FIELDS = "number,url,state,isDraft,headRefOid,baseRefName,mergedAt,mergeCommit,statusCheckRollup,mergeable,mergeStateStatus";

/** How much of what one process prints on each stream is kept: its first characters, or its last for a stream read from its end (`runProcess`'s `keepEnd`). A list of open pull requests carries their bodies. */
export const PRINTED_CHARS = 16 * 1024 * 1024;

/** How long after a process's exit its end waits for its streams to close, which a process it started can hold open. */
const STREAMS_GRACE_MS = 300;

/** Where the person's `gh` is reached, and how long each call may run. */
export interface GitHubCli {
  /** The command and the first arguments `gh` is started with. */
  gh: readonly [string, ...string[]];
  /** The environment `gh` and the push run with. */
  env: Record<string, string>;
  /** The folder `gh` runs in, where it resolves the repository: a work item's worktree for a pull request's calls, and the repository's folder for the calls of its issues and of its dialog of shared workflows. */
  cwd: string;
  limitMs: number;
  /** A signal that ends each call of `gh` under way and starts none whose turn comes after it fired (`ghCall`, `issues.ts` for `gh issue`, and `github-search.ts#callGh` for the dialog of a repository's shared workflows and for `milestones.ts`). The watch's calls and a creation's read of its issue take the daemon's close (`Daemon#close`). */
  ended?: AbortSignal;
}

/** How a process ended: its code, the signal that ended it, why it did not start, what it printed on each stream, and whether its time limit ended it. */
export interface Ended {
  code: number | null;
  signal: string | null;
  error: string | null;
  out: string;
  err: string;
  stopped: boolean;
}

/**
 * Runs one command with its arguments, with no shell and no terminal, and
 * ends its process group where it passes `limitMs` or `ended` fires: SIGTERM
 * first, and SIGKILL `GATE_KILL_AFTER_MS` later. A command whose turn comes
 * after `ended` fired is not started, and its end says so in `error`. It
 * never rejects. The calls of `gh issue` run through it too (`issues.ts`), and
 * so do the calls of the dialog of a repository's shared workflows and of a
 * release's milestones (`github-search.ts#callGh`). Each stream keeps its first
 * `PRINTED_CHARS` characters, and with `keepEnd` the output stream keeps its
 * last, for a text read from its end, as a failed step's log is.
 */
export function runProcess(command: string, args: readonly string[], options: { cwd: string; env: Record<string, string>; limitMs: number; ended?: AbortSignal; keepEnd?: boolean }): Promise<Ended> {
  return new Promise((resolve) => {
    const { ended } = options;
    if (ended?.aborted) {
      resolve({ code: null, signal: null, error: "it was ended before it started", out: "", err: "", stopped: false });
      return;
    }
    const child = spawn(command, args, { cwd: options.cwd, env: options.env, stdio: ["ignore", "pipe", "pipe"], detached: true });
    const printed = { out: "", err: "" };
    // The output's last pieces, where it keeps its end: a piece leaves once the pieces after it hold the bound, so no more than the bound and one piece is held.
    const tail: string[] = [];
    let tailLength = 0;
    for (const [stream, key] of [
      [child.stdout, "out"],
      [child.stderr, "err"],
    ] as const) {
      stream.setEncoding("utf8");
      stream.on("data", (text: string) => {
        if (key === "out" && options.keepEnd === true) {
          tail.push(text);
          tailLength += text.length;
          while (tailLength - (tail[0]?.length ?? 0) >= PRINTED_CHARS) tailLength -= tail.shift()?.length ?? 0;
        } else if (printed[key].length < PRINTED_CHARS) printed[key] += text;
      });
    }
    let exited = false;
    let settled = false;
    let stopped = false;
    let grace: NodeJS.Timeout | undefined;
    let kill: NodeJS.Timeout | undefined;
    const signal = (name: NodeJS.Signals): void => {
      if (exited || child.pid === undefined) return;
      try {
        // The negative id names the group the process leads.
        process.kill(-child.pid, name);
      } catch {
        // The group is gone already.
      }
    };
    // The limit and the signal end the group the same way, once.
    const endGroup = (): void => {
      if (kill !== undefined) return;
      signal("SIGTERM");
      kill = setTimeout(() => signal("SIGKILL"), GATE_KILL_AFTER_MS);
    };
    const limit = setTimeout(() => {
      stopped = true;
      endGroup();
    }, options.limitMs);
    ended?.addEventListener("abort", endGroup, { once: true });
    const finish = (end: Pick<Ended, "code" | "signal" | "error">): void => {
      if (settled) return;
      settled = true;
      ended?.removeEventListener("abort", endGroup);
      clearTimeout(limit);
      clearTimeout(kill);
      clearTimeout(grace);
      child.stdout.destroy();
      child.stderr.destroy();
      if (options.keepEnd === true) printed.out = tail.join("").slice(-PRINTED_CHARS);
      resolve({ ...end, ...printed, stopped });
    };
    child.once("error", (error) => {
      exited = true;
      finish({ code: null, signal: null, error: error.message });
    });
    child.once("exit", (code, name) => {
      exited = true;
      grace = setTimeout(() => finish({ code, signal: name, error: null }), STREAMS_GRACE_MS);
    });
    child.once("close", (code, name) => finish({ code, signal: name, error: null }));
  });
}

/** The first line of a text that is not empty, with the white space at its ends taken off, or null where it holds none. */
function firstLine(text: string): string | null {
  return gfmLines(text).map((line) => line.trim()).find((line) => line !== "") ?? null;
}

/** Why a process did not end well, as the second half of a sentence that names it as `name`, or null where it exited with 0. */
export function whyFailed(name: string, ended: Ended, limitMs: number): string | null {
  if (ended.stopped) return `${name} did not end within ${String(limitMs / 1000)} seconds and was stopped`;
  if (ended.error !== null) return `${name} did not start: ${ended.error}`;
  if (ended.signal !== null) return `the signal ${ended.signal} ended ${name}`;
  if (ended.code === 0) return null;
  const line = firstLine(ended.err) ?? firstLine(ended.out);
  return `${name} exited with code ${String(ended.code)}${line === null ? "" : `: ${line}`}`;
}

/** A list's names as a sentence joins them: `a`, `a and b`, `a, b and c`. */
function joined(names: readonly string[]): string {
  return names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** The file of a command's name in the first folder of a `PATH` that holds it as a file the user may run, or null where none does. */
export function findOnPath(name: string, path: string | undefined): string | null {
  for (const folder of (path ?? "").split(":")) {
    if (folder === "") continue;
    const file = join(folder, name);
    try {
      accessSync(file, constants.X_OK);
      if (statSync(file).isFile()) return file;
    } catch {
      // Not here.
    }
  }
  return null;
}

/** The environment `gh` runs with: the one given, with no prompt and no colour. */
export function ghEnvironment(env: Record<string, string>): Record<string, string> {
  return { ...env, GH_PROMPT_DISABLED: "1", NO_COLOR: "1" };
}

// ---------------------------------------------------------------------------
// Where the branch goes.

/**
 * The remote a work item's branch is pushed to, and the base its pull
 * request is opened against, as GitHub names a branch. Where the base branch
 * names a remote's branch, as a base is read (`worktree-bases.ts#baseRef`), the
 * remote is that branch's and the base is its name there. Otherwise the base
 * is the local branch's name, or null where the work item has no base
 * branch, and the remote is the clone's one remote, or `origin` among
 * several. It throws, with the second half of a sentence, where none of
 * those names a remote.
 */
export async function pushTarget(worktree: string, baseBranch: string | null): Promise<{ remote: string; base: string | null }> {
  if (baseBranch !== null && (await baseRef(worktree, baseBranch)) !== `refs/heads/${baseBranch}`) {
    const from = await remoteOf(worktree, baseBranch);
    if (from !== null) return { remote: from.remote, base: from.branch };
  }
  const names = (await gitOut(worktree, ["remote"])).split("\n").filter((name) => name !== "").sort();
  const [only] = names;
  if (names.length === 1 && only !== undefined) return { remote: only, base: baseBranch };
  if (names.includes("origin")) return { remote: "origin", base: baseBranch };
  if (names.length === 0) throw new Error("the clone has no remote to push the branch to");
  const base = baseBranch === null ? "the work item has no base branch" : `the work item's base branch ${baseBranch} is on none of them`;
  throw new Error(`the clone has the remotes ${joined(names)}, none of them named origin, and ${base}, so Owlery cannot tell which to push to`);
}

/** What git prints for the arguments in a folder, or the empty text where it fails. */
async function gitOut(cwd: string, args: readonly string[]): Promise<string> {
  const ended = await runProcess("git", args, { cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } as Record<string, string>, limitMs: GITHUB_LIMIT_MS });
  return ended.code === 0 ? ended.out : "";
}

/**
 * The title a work item's pull request is opened with: the work item's
 * title, and where that is empty, the subject of the oldest commit the
 * branch holds after its base commit, cut at `TITLE_LIMIT` characters.
 */
export async function pullRequestTitle(worktree: string, title: string, baseCommit: string | null, head: string): Promise<string> {
  let chosen = title.trim();
  if (chosen === "" && baseCommit !== null) chosen = firstLine(await gitOut(worktree, ["log", "--reverse", "--format=%s", `${baseCommit}..${head}`])) ?? "";
  return Array.from(chosen).slice(0, TITLE_LIMIT).join("");
}

/**
 * Pushes the commit given to the branch on the remote with the person's git,
 * from the worktree: `git push <remote> <commit>:refs/heads/<branch>`, with
 * no force, with `GIT_TERMINAL_PROMPT=0` so a push that would ask for a
 * credential fails, and with the repository's own push hooks. The commit is
 * named by its id, so a commit that lands on the branch after the stage read
 * its head is not pushed. The remote's branch is then written as the local
 * branch's upstream with `git config`, which a push that names a commit does
 * not set. It throws, with the second half of a sentence, where the push or
 * a `git config` did not end well, `cli.ended` ending each as it ends a call
 * of `gh`: for a refused push, the sentence holds
 * git's first line that is not its `To <address>` line, which names the
 * remote and not why it refused.
 */
export async function pushBranch(cli: GitHubCli, remote: string, branch: string, commit: string): Promise<void> {
  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${branch}`], { cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended });
  const why = whyFailed(`git push to ${remote}`, ended, cli.limitMs);
  if (why !== null) {
    const said = gfmLines(ended.err).filter((line) => !/^To /u.test(line.trim()));
    const line = ended.code === null ? null : firstLine(said.join("\n"));
    throw new Error(line === null ? why : `git push to ${remote} failed: ${line}`);
  }
  for (const [key, value] of [
    [`branch.${branch}.remote`, remote],
    [`branch.${branch}.merge`, `refs/heads/${branch}`],
  ] as const) {
    const failed = whyFailed(`git config ${key}`, await runProcess("git", ["config", key, value], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended }), cli.limitMs);
    if (failed !== null) throw new Error(failed);
  }
}

// ---------------------------------------------------------------------------
// The calls of `gh`.

/** Runs `gh <group> <call>` with the arguments, and gives what it printed, its end where `keepEnd` is true (`runProcess`). It throws, with the second half of a sentence, where the call did not end well. */
export async function ghCall(cli: GitHubCli, group: "pr" | "repo" | "api" | "run", call: string, args: readonly string[], keepEnd = false): Promise<string> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, group, call, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, keepEnd });
  const why = whyFailed(`gh ${group} ${call}`, ended, cli.limitMs);
  if (why !== null) throw new Error(why);
  return ended.out;
}

/** Runs `gh pr <call>` with the arguments, and gives what it printed (`ghCall`). */
function pr(cli: GitHubCli, call: "list" | "create" | "edit" | "view" | "merge", args: readonly string[]): Promise<string> {
  return ghCall(cli, "pr", call, args);
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A value of JSON, or undefined where the text is none. */
function json(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** An open pull request of the branch, as `gh pr list` gives it. */
export interface Listed {
  number: number;
  url: string;
  head: string;
  body: string;
}

/** The open pull requests whose head is the branch, through `gh pr list`. It throws where the call fails or its answer does not read. */
export async function openPullRequests(cli: GitHubCli, branch: string): Promise<Listed[]> {
  const value = json(await pr(cli, "list", ["--head", branch, "--state", "open", "--json", "number,url,headRefOid,body"]));
  if (!Array.isArray(value)) throw new Error("gh pr list printed no list Owlery reads");
  return value.map((entry): Listed => {
    if (!isRecord(entry) || typeof entry.number !== "number" || typeof entry.url !== "string") throw new Error("gh pr list printed a pull request with no number or no address");
    return { number: entry.number, url: entry.url, head: typeof entry.headRefOid === "string" ? entry.headRefOid : "", body: typeof entry.body === "string" ? entry.body : "" };
  });
}

/** Opens a pull request of the branch, ready and not a draft, with the title, the body's file and the base where one is given, through `gh pr create`, and gives the address `gh` printed. */
export async function createPullRequest(cli: GitHubCli, given: { branch: string; base: string | null; title: string; bodyFile: string }): Promise<string> {
  const printed = await pr(cli, "create", ["--head", given.branch, "--title", given.title, "--body-file", given.bodyFile, ...(given.base === null ? [] : ["--base", given.base])]);
  const address = [...printed.matchAll(/https?:\/\/\S+/gu)].at(-1)?.[0];
  if (address === undefined) throw new Error("gh pr create printed no address of a pull request");
  return address;
}

/** Sends a pull request the body in the file, through `gh pr edit`. Its title and everything else stay as they are. */
export async function editPullRequest(cli: GitHubCli, url: string, bodyFile: string): Promise<void> {
  await pr(cli, "edit", [url, "--body-file", bodyFile]);
}

/**
 * What `gh pr view` gives of a pull request: what the stage and the watch
 * store, its number, its address, its state, its head, its base, whether it
 * is a draft, its checks, what GitHub says of its merge where `gh` sent
 * it (`mergeStateOf`), and the id of its merge commit where it reads
 * `merged` and `gh` sent one; and `inspected`, which they do not store:
 * whether the newest run of the check `INSPECTION_CHECK` that GitHub lists on
 * the head, read by its name alone (`inspectedIn`), among all it lists and
 * not only the kept ones, concluded `SUCCESS`, which
 * `chain/pull-request.ts#mergeOwed` reads, since a `NEUTRAL` or a `SKIPPED`
 * one, such as the check's "Draft: judged when it is ready", passes the line's
 * mark and judged nothing.
 */
export type Viewed = Pick<PullRequest, "number" | "url" | "state" | "head" | "checks" | "list" | "listCount" | "mergeState" | "mergeCommit"> & Required<Pick<PullRequest, "base" | "draft">> & { inspected: boolean };

const STATES: Record<string, PullRequest["state"]> = { OPEN: "open", MERGED: "merged", CLOSED: "closed" };

const MERGEABLE: readonly MergeState["mergeable"][] = ["MERGEABLE", "CONFLICTING", "UNKNOWN"];
const MERGE_STATUSES: readonly MergeState["status"][] = ["DIRTY", "UNKNOWN", "BLOCKED", "BEHIND", "UNSTABLE", "HAS_HOOKS", "CLEAN"];

/** One of the values given, or `UNKNOWN` for any other. */
const oneOf = <T extends string>(values: readonly T[], value: unknown): T | "UNKNOWN" => (values.includes(value as T) ? (value as T) : "UNKNOWN");

/** What GitHub says of a pull request's merge, from `gh pr view`'s `mergeable` and `mergeStateStatus`: undefined where `gh` did not send either field, and each value that is none GitHub's types name read as `UNKNOWN`. */
export function mergeStateOf(value: { mergeable?: unknown; mergeStateStatus?: unknown }): MergeState | undefined {
  if (value.mergeable === undefined || value.mergeStateStatus === undefined) return undefined;
  return { mergeable: oneOf(MERGEABLE, value.mergeable), status: oneOf(MERGE_STATUSES, value.mergeStateStatus) };
}

/** Whether a value is what GitHub says of a merge, as the store writes it. */
const isMergeState = (value: unknown): value is MergeState => isRecord(value) && MERGEABLE.includes(value.mergeable as MergeState["mergeable"]) && MERGE_STATUSES.includes(value.status as MergeState["status"]);

/**
 * Whether the newest run of the check `INSPECTION_CHECK` in a
 * `statusCheckRollup`, read by its name alone, completed as `SUCCESS`, or a
 * status context of that name is `SUCCESS`. Owlery's check posts `inspection`
 * itself, and GitHub files the posted run under the check suite of one of the
 * head's workflow runs, so two posts at one head can stand under two workflow
 * names and two events, and where `viewPullRequest` reads no event
 * `newestRuns` keeps every run of a check. The newest post is the verdict,
 * whichever of those GitHub files it under: the run that began last, the one
 * listed later where two began together, a run that has not begun being newer
 * than every run that has (`startedAt`). A run that concluded `NEUTRAL`,
 * `SKIPPED` or `FAILURE` after an earlier one concluded `SUCCESS` leaves the
 * head not inspected (`frame/design.md` H2 of #918).
 */
export function inspectedIn(rollup: readonly unknown[]): boolean {
  const newest = rollup.reduce<Record<string, unknown> | undefined>((kept, entry) => (isRecord(entry) && entry.__typename === "CheckRun" && entry.name === INSPECTION_CHECK && (kept === undefined || startedAt(entry) >= startedAt(kept)) ? entry : kept), undefined);
  return (newest?.status === "COMPLETED" && newest.conclusion === "SUCCESS") || rollup.some((entry) => isRecord(entry) && entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK && entry.state === "SUCCESS");
}

/**
 * Reads a pull request by its address, through `gh pr view`. It throws where
 * the call fails or its answer does not read, a `statusCheckRollup` that is
 * no list, a `baseRefName` that is no text and an `isDraft` that is no
 * boolean among it. Where two check runs of the `statusCheckRollup` share a
 * name, the one place an event decides which run counts (`newestRuns`), it
 * also reads the event of the workflow run of each check run of the head,
 * by the check run's id, through one `gh api graphql` of the head's check
 * suites in the pull request's repository; a call that fails, or an answer
 * that does not read, gives no event, and no run of such a check is dropped.
 */
export async function viewPullRequest(cli: GitHubCli, url: string): Promise<Viewed> {
  const value = json(await pr(cli, "view", [url, "--json", VIEW_FIELDS]));
  const state = isRecord(value) && typeof value.state === "string" ? STATES[value.state] : undefined;
  if (!isRecord(value) || typeof value.number !== "number" || typeof value.url !== "string" || typeof value.headRefOid !== "string" || typeof value.baseRefName !== "string" || typeof value.isDraft !== "boolean" || state === undefined || !Array.isArray(value.statusCheckRollup)) throw new Error("gh pr view printed no pull request Owlery reads");
  const rollup: readonly unknown[] = value.statusCheckRollup;
  const events = new Map<string, string>();
  const names = rollup.flatMap((entry) => (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" ? [entry.name] : []));
  if (new Set(names).size < names.length) {
    /** The value at the path of keys, or undefined where a step of it is no record. */
    const at = (from: unknown, ...path: string[]): unknown => path.reduce<unknown>((step, key) => (isRecord(step) ? step[key] : undefined), from);
    try {
      const { host, owner, name } = repositoryOf(url);
      const query = "query($owner:String!,$name:String!,$oid:GitObjectID!){repository(owner:$owner,name:$name){object(oid:$oid){...on Commit{checkSuites(first:100){nodes{workflowRun{event} checkRuns(first:100){nodes{databaseId}}}}}}}}";
      const suites = at(json(await ghCall(cli, "api", "graphql", ["--hostname", host, "-f", `owner=${owner}`, "-f", `name=${name}`, "-f", `oid=${value.headRefOid}`, "-f", `query=${query}`])), "data", "repository", "object", "checkSuites", "nodes");
      for (const suite of Array.isArray(suites) ? suites : []) {
        const event = at(suite, "workflowRun", "event");
        const runs = at(suite, "checkRuns", "nodes");
        if (typeof event !== "string" || !Array.isArray(runs)) continue;
        for (const id of runs.map((run) => at(run, "databaseId"))) if (typeof id === "number") events.set(String(id), event);
      }
    } catch {
      // No event is read, and `newestRuns` drops no run of a check whose event it lacks.
    }
  }
  const inspected = inspectedIn(rollup);
  const mergeState = mergeStateOf(value);
  const mergeCommit = state === "merged" && isRecord(value.mergeCommit) && typeof value.mergeCommit.oid === "string" ? value.mergeCommit.oid : undefined;
  return { number: value.number, url: value.url, state, head: value.headRefOid, base: value.baseRefName, draft: value.isDraft, ...checksOf(rollup, events), ...(mergeState === undefined ? {} : { mergeState }), ...(mergeCommit === undefined ? {} : { mergeCommit }), inspected };
}

/** Reads the repository's default branch on GitHub, the merge methods it allows and the person's default method, through one `gh repo view` in the worktree (`merge-method.ts#repositoryMethods`). It throws where the call fails or its answer does not read. */
export async function repositoryFacts(cli: GitHubCli): Promise<RepositoryFacts> {
  const value = json(await ghCall(cli, "repo", "view", ["--json", `defaultBranchRef,${METHOD_FIELDS}`]));
  const branch = isRecord(value) && isRecord(value.defaultBranchRef) ? value.defaultBranchRef.name : undefined;
  const methods = repositoryMethods(value);
  if (typeof branch !== "string" || branch === "" || methods === null) throw new Error("gh repo view printed no default branch and merge methods Owlery reads");
  return { defaultBranch: branch, methods };
}

/**
 * Merges a pull request by its address with the method given, through `gh
 * pr merge <url> --<method> --match-head-commit <head>`: GitHub refuses the
 * merge where the pull request's head is no longer `head`, the commit the
 * daemon read the inspection at. It throws, with what `gh` said, where the
 * call did not end well, a merge GitHub refused among it.
 */
export async function mergePullRequest(cli: GitHubCli, url: string, method: MergeMethod, head: string): Promise<void> {
  await pr(cli, "merge", [url, `--${method}`, "--match-head-commit", head]);
}

/** The conclusions of a completed check run that pass it. */
const PASSING_CONCLUSIONS: ReadonlySet<unknown> = new Set(["SUCCESS", "NEUTRAL", "SKIPPED"]);

/** The states of a status context that is still pending. */
const PENDING_CONTEXTS: ReadonlySet<unknown> = new Set(["PENDING", "EXPECTED"]);

/** A text value, or null where the value is none. */
const textOr = (value: unknown): string | null => (typeof value === "string" ? value : null);

/**
 * One entry of a `statusCheckRollup` as a check, `place` being its place in
 * the list from 1. A `CheckRun` is named by its `name` and links to its
 * `detailsUrl`; it is pending until its `status` is `COMPLETED`, then passed
 * for the conclusions `SUCCESS`, `NEUTRAL` and `SKIPPED`, and failed for
 * every other. A `StatusContext` is named by its `context` and links to its
 * `targetUrl`; it is pending for the state `PENDING` or `EXPECTED`, passed
 * for `SUCCESS`, and failed for every other. An entry that is neither, or
 * lacks its name or its status or state, is a failed check named by its
 * place, with no link.
 */
function checkOf(entry: unknown, place: number): PullRequestCheck {
  if (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" && typeof entry.status === "string") {
    return { name: entry.name, state: entry.status !== "COMPLETED" ? "pending" : PASSING_CONCLUSIONS.has(entry.conclusion) ? "passed" : "failed", link: textOr(entry.detailsUrl) };
  }
  if (isRecord(entry) && entry.__typename === "StatusContext" && typeof entry.context === "string" && typeof entry.state === "string") {
    return { name: entry.context, state: PENDING_CONTEXTS.has(entry.state) ? "pending" : entry.state === "SUCCESS" ? "passed" : "failed", link: textOr(entry.targetUrl) };
  }
  return { name: `Check ${String(place)}`, state: "failed", link: null };
}

/**
 * When a check run began, as milliseconds, or `Infinity` where it has not
 * begun: `gh` prints no `startedAt`, or the zero date of a run that waits for
 * a runner, until the run starts, and such a run is newer than every run
 * that began.
 */
function startedAt(entry: Record<string, unknown>): number {
  const at = typeof entry.startedAt === "string" ? Date.parse(entry.startedAt) : Number.NaN;
  return Number.isNaN(at) || at < Date.parse("2000-01-01T00:00:00Z") ? Number.POSITIVE_INFINITY : at;
}

/**
 * The entries of a `statusCheckRollup` that count, each with its place in the
 * list from 1: of the `CheckRun` entries that hold one `name`, one
 * `workflowName` and one event of their workflow run, an empty or absent
 * `workflowName` counting as one value, only the run that began last, the
 * one listed later where two began together (`frame/design.md` H2 of #918).
 * A rerun of a check by a later run of its workflow for the same event
 * replaces the run it reran, and the list of a head holds both; a run of
 * that workflow for another event, as a `push` run beside a `pull_request`
 * run, replaces none. An entry's event is the one `events` gives for the id
 * of the check run its `detailsUrl` ends in, an Actions job's address or the
 * check run's own, as `viewPullRequest` reads them. Where `events` gives no
 * event for one run of a check, no run of that check is dropped. Every other
 * entry stays, in the order GitHub lists them.
 */
export function newestRuns(rollup: readonly unknown[], events: ReadonlyMap<string, string>): { entry: unknown; place: number }[] {
  /** The check a `CheckRun` entry is a run of, by its name and its workflow's, or null for an entry that is none. */
  const checkOfRun = (entry: unknown): string | null => (isRecord(entry) && entry.__typename === "CheckRun" && typeof entry.name === "string" ? JSON.stringify([entry.name, typeof entry.workflowName === "string" ? entry.workflowName : ""]) : null);
  /** The event of the workflow run of a `CheckRun` entry, by the id its address ends in, or undefined where `events` gives none. */
  const eventOf = (entry: unknown): string | undefined => {
    const url = isRecord(entry) ? entry.detailsUrl : undefined;
    const id = typeof url === "string" ? /\/(?:actions\/runs\/\d+\/job|runs)\/(\d+)(?:[/?#]|$)/u.exec(url)?.[1] : undefined;
    return id === undefined ? undefined : events.get(id);
  };
  const unread = new Set(rollup.flatMap((entry) => (eventOf(entry) === undefined ? [checkOfRun(entry)] : [])));
  /** The key of the runs of one check for one event, or null for an entry that stays whatever stands beside it. */
  const keyOf = (entry: unknown): string | null => {
    const check = checkOfRun(entry);
    return check === null || unread.has(check) ? null : JSON.stringify([check, eventOf(entry)]);
  };
  const newest = new Map<string, number>();
  rollup.forEach((entry, index) => {
    const key = keyOf(entry);
    if (key === null) return;
    const kept = newest.get(key);
    if (kept === undefined || startedAt(entry as Record<string, unknown>) >= startedAt(rollup[kept] as Record<string, unknown>)) newest.set(key, index);
  });
  return rollup.flatMap((entry, index) => {
    const key = keyOf(entry);
    return key === null || newest.get(key) === index ? [{ entry, place: index + 1 }] : [];
  });
}

/** The order the kept checks are listed in: the failed ones first, so the first the line names is among the kept, then the pending ones. */
const LISTED_FIRST: Record<PullRequestCheck["state"], number> = { failed: 0, pending: 1, passed: 2 };

/**
 * A pull request's checks, as `gh pr view` gives them in its
 * `statusCheckRollup`, with the events of their workflow runs `events` gives
 * (`newestRuns`): each entry `newestRuns` keeps read by `checkOf`, the
 * result `none` where the list is empty, `failed` where one check failed, `pending` where
 * none failed and one is pending, and `passed` otherwise. `CHECKS_KEPT` of
 * them are kept, the failed ones first and the pending ones next, each kind
 * in the order GitHub lists them, with the count of them all.
 */
export function checksOf(rollup: readonly unknown[], events: ReadonlyMap<string, string>): Pick<PullRequest, "checks" | "list" | "listCount"> {
  const all = newestRuns(rollup, events).map(({ entry, place }) => checkOf(entry, place));
  const has = (state: PullRequestCheck["state"]): boolean => all.some((check) => check.state === state);
  const checks = all.length === 0 ? "none" : has("failed") ? "failed" : has("pending") ? "pending" : "passed";
  const list = all.map((check, index) => ({ check, index })).sort((a, b) => LISTED_FIRST[a.check.state] - LISTED_FIRST[b.check.state] || a.index - b.index);
  return { checks, list: list.slice(0, CHECKS_KEPT).map(({ check }) => check), listCount: all.length };
}

// ---------------------------------------------------------------------------
// The body.

/** What a pull request's body is composed from, read at the branch's head: each part null or empty where its record does not stand. */
export interface BodyRecords {
  /** The work item's directory, from the repository's top. */
  directory: string;
  /** The newest verdict block of `inspection.md`, from its opening fence to its closing fence, as the record holds it. */
  block: string[];
  changelog: string | null;
  /** The newest run block of `trail/gate.md`, from fence to fence. */
  gate: string[] | null;
  /** Each decision of `decisions.md`: what was decided, its grounds and its state. */
  decisions: { decided: string; grounds: string; state: string }[];
  /** Each decision of `decisions.md` that stands `decided` and holds a `heavy:` line: what was decided, why it is costly to undo, and its grounds. */
  heavy: { decided: string; heavy: string; grounds: string }[];
  /** Each step of `decisions.md` that stands `left`: what it does, how the person takes it, and why. */
  steps: { does: string; how: string; grounds: string }[];
  /** The section of the screenshots' links, each file under the work item's `screenshots/` linked at the head commit (`shot-links.ts#shotsSection`), or null where the work item committed none. */
  shots: string | null;
}

/** A path under the work item's directory, from the repository's top, with `/` between its parts. */
function under(directory: string, path: string): string {
  return `${directory.replace(/\/+$/u, "")}/${path}`;
}

/**
 * Reads what a pull request's body is composed from, at the commit given,
 * through the daemon's own readers. `directory` is the work item's directory
 * from the worktree's top. It throws where `inspection.md` holds no verdict
 * block there. The inspection sheet is composed apart
 * (`../shared/inspection-sheet#composeBack`), since it reads the ledger too.
 */
export async function bodyRecords(worktree: string, head: string, directory: string): Promise<BodyRecords> {
  const at = (path: string): Promise<string | null> => fileAt(worktree, head, under(directory, path));
  const inspection = (await at("inspection.md")) ?? "";
  const verdict = readInspection(inspection).verdicts.at(-1);
  if (verdict === undefined) throw new Error(`${under(directory, "inspection.md")} holds no verdict block at the head commit`);
  const gateText = (await at("trail/gate.md")) ?? "";
  // The body carries the broad gate's newest run, the newest block with no `check:` line, whichever check ran last.
  const run = newestRunOf(readGate(gateText).runs, null);
  const decisionText = await at("decisions.md");
  const record = decisionText === null ? null : readDecisionRecord(decisionText);
  return {
    directory,
    block: gfmLines(inspection).slice(verdict.line - 1, verdict.end),
    changelog: await at("changelog.md"),
    gate: run === undefined ? null : gfmLines(gateText).slice(run.line - 1, run.end),
    decisions: (record?.decisions ?? []).map(({ decided, grounds, state }) => ({ decided, grounds, state: state.is })),
    heavy: (record?.decisions ?? []).flatMap(({ decided, heavy, grounds, state }) => (state.is === "decided" && heavy !== null ? [{ decided, heavy, grounds }] : [])),
    steps: (record?.steps ?? []).flatMap(({ does, how, grounds, state }) => (state === "left" ? [{ does, how, grounds }] : [])),
    shots: shotsSection(directory, head, [...(await shotFiles(worktree, head, directory)).keys()]),
  };
}

/**
 * The inspection section of a body: the two marker lines around a heading,
 * the sentence that names the record and says that the inspection binds the
 * commit it names, and the newest verdict block as the record holds it. The
 * sentence stays true after a later push lapses the inspection, since the
 * check `inspection` says whether it holds at the head, and no stage
 * rewrites the body until a new inspection is given.
 */
export function inspectionSection(records: Pick<BodyRecords, "directory" | "block">): string {
  return [SECTION_OPEN, "## Inspection", "", `The newest verdict of \`${under(records.directory, "inspection.md")}\`. An inspection binds the commit it names, and the check \`inspection\` says whether it holds at this pull request's head commit:`, "", ...records.block, SECTION_CLOSE].join("\n");
}

/** One finding's line of a round's list: its number, its symptom as a sentence, each place in code, its severity, its close, and the earlier finding or round it names. */
function findingText(line: FindingLine): string {
  const says = /[.!?]$/u.test(line.says) ? line.says : `${line.says}.`;
  const places = line.places.length === 0 ? "" : ` ${line.places.map((place) => `\`${place}\``).join(", ")}.`;
  return `- ${String(line.number)}. ${says}${places} ${line.severity}. ${line.close}.${line.names === null ? "" : ` ${line.names}`}`;
}

/** One row of a Markdown table, an empty cell written as one space. */
function tableRow(cells: readonly string[]): string {
  return `|${cells.map((cell) => (cell === "" ? " " : ` ${cell} `)).join("|")}|`;
}

/** One stage's row of the back's table, under `STAGE_COLUMNS`. */
function stageRow(line: StageLine): string {
  const { tokens } = line;
  return tableRow([line.name, modelText(line.model), line.ended ?? "", line.time ?? "", tokens === null ? "" : `${tokens.input} / ${tokens.output}`, tokens === null ? "" : `${tokens.cacheRead} / ${tokens.cacheWritten}`, costText(line.cost)]);
}

/** How many rounds of the back hold findings, which are the rounds whose list can give way at the limit. */
function listedRounds(back: Back): number {
  return back.rounds.filter((round) => round.findings.length > 0).length;
}

/**
 * The back's section of a body, as Markdown between its two marker lines:
 * the head's sentences, each round under its title with one line for each
 * finding, the sentence of a round with none and the lines of its record not
 * read, one table of every stage the ledger holds, the frame's, each phase's
 * build's and a ruling during the build's first, as the window's sheet
 * stands them before the rounds, then the rounds' stages and those after
 * them, and no line of a stage the records alone name, which ran outside
 * the daemon and has no cost, then the
 * sums with the sentence on a converted cost, the sessions outside the
 * chain, the refused calls and the lines not read. It holds no inspection
 * and no inspection's record, which the inspection section above it carries. The last `held`
 * rounds that hold findings have their list given way to one line that
 * names the round's record. Every line it writes opens with `#`, `-` or `|`,
 * or is a sentence of the composition's own, so none is a marker line.
 */
export function backSection(back: Back, directory: string, held = 0): string {
  const listed = back.rounds.filter((round) => round.findings.length > 0);
  const given = new Set((held > 0 ? listed.slice(-held) : []).map((round) => round.round));
  const blocks = [`${BACK_OPEN}\n## Inspection sheet`, back.head.join(" ")];
  for (const round of back.rounds) {
    blocks.push(`### ${round.title}`);
    if (given.has(round.round)) blocks.push(`\`${under(directory, `${ROUNDS_FOLDER}/${roundFile(round.round)}`)}\` holds this round's findings.`);
    else if (round.findings.length > 0) blocks.push(round.findings.map(findingText).join("\n"));
    if (round.says !== null) blocks.push(round.says);
    if (round.unread !== null) blocks.push(round.unread);
  }
  const stages = [...back.before, ...back.rounds.flatMap((round) => round.stages), ...back.after].filter((line) => !line.outside);
  if (stages.length > 0) blocks.push([tableRow(STAGE_COLUMNS), `|${STAGE_COLUMNS.map(() => "---").join("|")}|`, ...stages.map(stageRow)].join("\n"));
  const sums = [...back.sums, ...(back.converted === null ? [] : [back.converted])];
  if (sums.length > 0) blocks.push(sums.join(" "));
  if (back.outside !== null) blocks.push(back.outside);
  if (back.refused.length > 0) blocks.push(back.refused.map((line) => `- ${line}`).join("\n"));
  if (back.unread.length > 0) blocks.push(back.unread.join(" "));
  return `${blocks.join("\n\n")}\n${BACK_CLOSE}`;
}

/**
 * What a person reads before a merge, above a new body's inspection section
 * and outside both of Owlery's pairs of markers: each heavy decision that
 * stands decided, with why it is costly to undo and its grounds, then each
 * step left for the person, with how they take it and why, under
 * `## Read before merging`. Null where neither stands. Every line it writes
 * opens with `#` or `-`, is two spaces and a word, or is empty, so none is a
 * marker line.
 */
export function readFirstSection(records: Pick<BodyRecords, "heavy" | "steps">): string | null {
  if (records.heavy.length === 0 && records.steps.length === 0) return null;
  const parts = ["## Read before merging"];
  if (records.heavy.length > 0) parts.push("### Heavy decisions", records.heavy.map(({ decided, heavy, grounds }) => `- ${decided}\n  Heavy: ${heavy}\n  Grounds: ${grounds}`).join("\n"));
  if (records.steps.length > 0) parts.push("### Steps left for you", records.steps.map(({ does, how, grounds }) => `- ${does}\n  How: ${how}\n  Grounds: ${grounds}`).join("\n"));
  return parts.join("\n\n");
}

/**
 * A new pull request's body: Read before merging where a heavy decision or
 * a step stands (`readFirstSection`), the inspection section, the back's section
 * (`backSection`), the section of the screenshots' links where the work
 * item committed screenshots, then, each under its own heading and each only
 * where its record stands, the changelog whole, the newest run of the broad
 * gate and each decision made without asking. Where the body would pass
 * `limit` UTF-16 code units, the parts below the section of the links are
 * replaced, the last first, by a line under the part's heading that names
 * its record, and then each round's list of findings gives way, the last
 * round first, until the body fits. The back's table of the stages and its
 * sums stay, since no committed record holds a cost. A part whose text holds
 * a marker line (`markerOf`) of any of Owlery's sections is replaced so
 * whatever the body's length, since neither the replacing of a section nor
 * the check reads a fence when it counts marker lines: the body holds each
 * marker once. Read before merging, the inspection section and the links are
 * never cut, since a body that lacks a link is refused
 * (`shot-links.ts#refuseUnlinked`).
 */
export function pullRequestBody(records: BodyRecords, back: Back, limit = BODY_LIMIT): string {
  const held = (heading: string, path: string): string => `${heading}\n\n\`${under(records.directory, path)}\` holds this part.`;
  const parts: { whole: string; held: string }[] = [];
  if (records.changelog !== null) parts.push({ whole: `## What changed\n\n${records.changelog.trimEnd()}`, held: held("## What changed", "changelog.md") });
  if (records.gate !== null) parts.push({ whole: `## Broad gate\n\n${records.gate.join("\n")}`, held: held("## Broad gate", "trail/gate.md") });
  if (records.decisions.length > 0) {
    const listed = records.decisions.map(({ decided, grounds, state }) => `- Decided: ${decided}\n  Grounds: ${grounds}\n  State: ${state}`);
    parts.push({ whole: `## Decided without asking\n\n${listed.join("\n")}`, held: held("## Decided without asking", "decisions.md") });
  }
  const marked = (text: string): boolean => gfmLines(text).some((line) => markerOf(line) !== null);
  const texts = parts.map(({ whole, held: line }) => (marked(whole) ? line : whole));
  let given = 0;
  const first = readFirstSection(records);
  const body = (): string => `${[...(first === null ? [] : [first]), inspectionSection(records), backSection(back, records.directory, given), ...(records.shots === null ? [] : [records.shots]), ...texts].join("\n\n")}\n`;
  for (let index = parts.length - 1; index >= 0 && body().length > limit; index -= 1) texts[index] = parts[index]?.held ?? "";
  while (given < listedRounds(back) && body().length > limit) given += 1;
  return body();
}

/** A section Owlery writes into a body: its two marker lines, and how a refusal names it. */
interface Section {
  open: string;
  close: string;
  named: string;
}

const INSPECTION: Section = { open: SECTION_OPEN, close: SECTION_CLOSE, named: "inspection section" };
const BACK: Section = { open: BACK_OPEN, close: BACK_CLOSE, named: "section of the inspection sheet" };
const SHOTS: Section = { open: SHOTS_OPEN, close: SHOTS_CLOSE, named: "section of the screenshots' links" };

/**
 * A body with one of its sections replaced: the lines from the section's
 * opening marker to its closing marker, each read as `markerOf` reads a line,
 * give way to the section, and no other line changes. The section's lines end
 * as the body's first line does. Where the body holds neither marker, the
 * section is put after the line of the first marker of `after` that the
 * body holds, with a blank line on each side, or before the body's first
 * line where it holds none of them. A null section takes the lines out, with
 * the blank line after them where the body's start or a blank line stands
 * before them, or the blank line before them where they end the body, and
 * leaves a body that holds neither marker as it is. It throws, with the
 * second half of a sentence, where the body holds more than one opening or
 * closing marker of the section, or no closing marker after its opening one.
 */
function withSection(body: string, section: string | null, which: Section, after: readonly string[]): string {
  const pieces = body.match(/[^\r\n]*(?:\r\n|\r|\n)|[^\r\n]+$/gu) ?? [];
  const ending = (piece: string): string => /(?:\r\n|\r|\n)$/u.exec(piece)?.[0] ?? "";
  const eol = pieces.map(ending).find((end) => end !== "") ?? "\n";
  const text = section?.split("\n").join(eol) ?? null;
  const markers = pieces.map((piece) => markerOf(piece.replace(/(?:\r\n|\r|\n)$/u, "")));
  const opens = markers.flatMap((marker, index) => (marker === which.open ? [index] : []));
  const closes = markers.flatMap((marker, index) => (marker === which.close ? [index] : []));
  if (opens.length === 0 && closes.length === 0) {
    if (text === null) return body;
    const found = after.find((marker) => markers.includes(marker));
    const at = found === undefined ? -1 : markers.indexOf(found);
    if (at === -1) return body === "" ? `${text}${eol}` : `${text}${eol}${eol}${body}`;
    const before = `${pieces.slice(0, at + 1).join("")}${ending(pieces[at] ?? "") === "" ? eol : ""}`;
    const rest = pieces.slice(at + 1).join("");
    const blank = rest === "" || pieces[at + 1] === ending(pieces[at + 1] ?? "");
    return `${before}${eol}${text}${eol}${blank ? "" : eol}${rest}`;
  }
  for (const [marker, found] of [
    [which.open, opens],
    [which.close, closes],
  ] as const) {
    if (found.length > 1) throw new Error(`the body holds ${String(found.length)} \`${marker}\` lines, and Owlery replaces one ${which.named}`);
  }
  const [open] = opens;
  const [close] = closes;
  if (open === undefined || close === undefined || close < open) throw new Error(`the body holds no \`${which.close}\` line after its \`${which.open}\` line, so Owlery cannot tell where its ${which.named} ends`);
  if (text !== null) return [...pieces.slice(0, open), `${text}${ending(pieces[close] ?? "")}`, ...pieces.slice(close + 1)].join("");
  // The blank line that set the section apart goes with it: the one after it, or the one before it where it ends the body.
  const blank = (index: number): boolean => pieces[index] !== undefined && pieces[index] === ending(pieces[index]);
  let from = open;
  let to = close + 1;
  if (blank(to) && (from === 0 || blank(from - 1))) to += 1;
  else if (to >= pieces.length && blank(from - 1)) from -= 1;
  return [...pieces.slice(0, from), ...pieces.slice(to)].join("");
}

/**
 * A body with its inspection section replaced (`withSection`). Where the body
 * holds no marker line of the inspection, the section is put before its first
 * line.
 */
export function withInspectionSection(body: string, section: string): string {
  return withSection(body, section, INSPECTION, []);
}

/**
 * A body with its back's section replaced by the back given
 * (`withSection`), as the daemon rewrites it at each inspection sent to an open
 * pull request. Where the body holds no marker line of the back, the section
 * is put after the inspection section, or before the body's first line where
 * it holds no inspection section. Where the body would pass `limit` UTF-16 code units,
 * each round's list of findings gives way, the last round first, as in a new
 * body, and no line outside the section changes.
 */
export function withBackSection(body: string, back: Back, directory: string, limit = BODY_LIMIT): string {
  let given = 0;
  let text = withSection(body, backSection(back, directory, given), BACK, [SECTION_CLOSE]);
  while (given < listedRounds(back) && text.length > limit) {
    given += 1;
    text = withSection(body, backSection(back, directory, given), BACK, [SECTION_CLOSE]);
  }
  return text;
}

/**
 * A body with its section of the screenshots' links replaced by the section
 * given (`withSection`), or taken out where the section is null because the
 * work item's `screenshots/` holds no file any longer. Where the body holds
 * no marker line of the links, the section is put after the back's section,
 * or after the inspection section where the body holds no back's, or before
 * the body's first line where it holds neither. No other line changes, and
 * no link gives way to the body's limit.
 */
export function withShotsSection(body: string, section: string | null): string {
  return withSection(body, section, SHOTS, [BACK_CLOSE, SECTION_CLOSE]);
}

// ---------------------------------------------------------------------------
// The pull request as the store keeps it.

function isCheck(value: unknown): value is PullRequestCheck {
  return isRecord(value) && typeof value.name === "string" && ["pending", "passed", "failed"].includes(value.state as string) && (value.link === null || typeof value.link === "string");
}

/** Whether a value is a pull request as the store writes one. */
export function isPullRequest(value: unknown): value is PullRequest {
  return (
    isRecord(value) &&
    typeof value.number === "number" &&
    typeof value.url === "string" &&
    ["open", "merged", "closed"].includes(value.state as string) &&
    typeof value.head === "string" &&
    typeof value.pushed === "string" &&
    ["none", "pending", "passed", "failed"].includes(value.checks as string) &&
    Array.isArray(value.list) &&
    value.list.every(isCheck) &&
    typeof value.listCount === "number" &&
    typeof value.readAt === "number" &&
    (value.failure === null || typeof value.failure === "string") &&
    (value.base === undefined || typeof value.base === "string") &&
    (value.draft === undefined || typeof value.draft === "boolean") &&
    (value.held === undefined || value.held === null || typeof value.held === "string") &&
    (value.mergeState === undefined || isMergeState(value.mergeState)) &&
    (value.failedChecks === undefined || (Array.isArray(value.failedChecks) && value.failedChecks.every(isFailedCheck))) &&
    (value.mergeCommit === undefined || typeof value.mergeCommit === "string")
  );
}

/** Only the fields of a pull request, each check and each failed-check event a copy, and the base, the draft, why Owlery holds its merge, what GitHub says of the merge, the events and the merge commit only where they stand, as a store of an earlier build holds none of them. */
export function pullRequestOf(value: PullRequest): PullRequest {
  const { number, url, state, head, pushed, checks, list, listCount, readAt, failure, base, draft, held, mergeState, failedChecks, mergeCommit } = value;
  return { number, url, state, head, pushed, checks, list: list.map(({ name, state: checked, link }) => ({ name, state: checked, link })), listCount, readAt, failure, ...(base === undefined ? {} : { base }), ...(draft === undefined ? {} : { draft }), ...(typeof held === "string" ? { held } : {}), ...(mergeState === undefined ? {} : { mergeState: { mergeable: mergeState.mergeable, status: mergeState.status } }), ...(failedChecks === undefined ? {} : { failedChecks: failedChecks.map(failedCheckOf) }), ...(mergeCommit === undefined ? {} : { mergeCommit }) };
}
