// The reach to GitHub of the pull request stage and of the watch: the remote
// the cleared branch is pushed to with the person's git, the calls of the
// person's `gh` that list, open, edit, read and merge a pull request, and read
// the repository's default branch and the merge methods it allows, the body composed from
// the records the branch's head commit holds, which opens with the inspection
// section and the inspection sheet, followed by the section of the
// screenshots' links where the work item committed screenshots
// (`shot-links.ts`).
// This module reads no stored state and writes none: `daemon-pull-request-stage.ts#PullRequestStage.runPullRequest`
// and `daemon-pull-request.ts#PullRequestSubject.readPullRequest` store what it gives, and the daemon arranges
// when the watch reads. Owlery reads and stores no token, and calls `gh` for
// nothing else but the calls that list and read a repository's issues, which
// are `issues.ts`'s, the call that opens an issue at a person's carry of a
// reversed decision, which is `issue-opening.ts`'s, the call that reads which repository the checkout's `origin`
// names and whether it takes issues, at that carry's draft and at its press, which is `origin-repository.ts`'s, the
// call that reads a repository's releases with the
// person's permission on it, whose drafts the inbox shows, which is
// `draft-releases.ts`'s, the call that reads a repository's newest tags with
// the check suites of their commits, whose failed runs at a tag's push the
// inbox shows, which is `tag-runs.ts`'s, and the calls of the dialog of a repository's shared
// workflows, which search repositories by their mark, count a source's
// copies and read or set the mark, and which are `github-search.ts`'s, and
// the calls of a release's opening that read a repository's milestones and
// a milestone's issues, make the release's milestone or change its
// description, and set it on an issue, which are `milestones.ts`'s, and the
// calls that read what GitHub gives of a check that failed at a pull
// request's head, which are `check-output.ts`'s, the reads a merge takes
// of the rules on a branch, of the workflow runs of a head and of how a head
// compares with its base, which are `merge-method.ts`'s, `head-runs.ts`'s and
// `base-tip.ts`'s, the call that reads the message GitHub would write into a
// merge's commit, which is `merge-message.ts`'s, the call that reads what logins other than the
// person's own wrote on a pull request, which is `pull-request-comments.ts`'s,
// and the calls that read whether an issue a build waits for is done, which
// are `issue-done-reads.ts`'s: it writes no review, and it merges a pull request only where
// `chain/pull-request.ts#mergeOwed` owes Owlery's own merge, or at a person's
// press of "Merge" in a work item's view, the person's own merge, where
// `../shared/merge-offer.ts#mergeOffer` offers it at the head the daemon read
// again (`daemon-merge-pull-request.ts`), each naming the head it read so that
// GitHub refuses a head that moved (docs/aicd.md, "What holds for every
// workflow" 7).
//
// Every process starts with no shell and no terminal, as the leader of a
// process group of its own, and is ended with that group where it passes its
// time limit or its caller's signal fires, as a broad gate's command is
// (`gate.ts#startGate`).
import { spawn } from "node:child_process";
import { accessSync, constants, statSync } from "node:fs";
import { join } from "node:path";
import { isFindingStep } from "../shared/finding-step";
import { isPersonHold } from "../shared/merge-left";
import { INSPECTION_CHECK, type MergeState, type PullRequest, type PullRequestCheck } from "../shared/protocol-github";
import { type Back, type FindingLine, STAGE_COLUMNS, type StageLine, costText, modelText } from "../shared/inspection-sheet";
import { type MergeMethod, type RepositoryFacts } from "./chain/pull-request";
import type { MergeMessage } from "./merge-message";
import { METHOD_FIELDS, repositoryMethods } from "./merge-method";
import { ROUNDS_FOLDER, roundFile } from "./chain/record-names";
import { costsTaken } from "./chain/costs-told";
import { readDecisionRecord } from "./decision-record-text";
import { gfmLines } from "./markdown-walk";
import { quietText, quietTitle } from "./quiet-text";
import { newestRunOf, readGate, readInspection } from "./inspection-records";
import { GATE_KILL_AFTER_MS } from "./gate";
import { PATH_CLOSE, PATH_OPEN, withPathBelow } from "./path-section";
import { SHOTS_CLOSE, SHOTS_OPEN, shotFiles, shotsSection } from "./shot-links";
import { baseRef, remoteOf } from "./worktree-bases";
import { fileAt } from "./commit-reads";
import { commandOf } from "./bounded-git";
import { failedCheckOf, isFailedCheck } from "./check-failures";
import { repositoryOf, statusesOf } from "./check-output";
import { commentEventOf, isCommentEvent } from "./comment-events";
import { inConfigTurn } from "./config-turns";
import { HooksUnread, hookEnvironment } from "./git-hooks";
import { pastSettings } from "./git-past-settings";
import { isRecord, json } from "./json-values";
import { checksOf, inspectedIn, inspectionCheckIn, isInspectionCheck, newestRuns, readCheckEvents } from "./pull-request-checks";
import { asCode } from "../shared/code-span";
import { testRunnerBodySays } from "../shared/test-runner-says";
import type { BaseTestRunner } from "./test-runner";
import { isTestRunnerCheck, readRunnerRuns, testRunnerCheckOf } from "./test-runner-check";
import { begins } from "./under-way";
import { readUnplaced } from "./unplaced-checks";
import { attemptsRead } from "./workflow-attempts";

/** How long one call of `gh`, and the push, may run before the daemon ends it, where the options name no time. */
export const GITHUB_LIMIT_MS = 60_000;

/** How long the watch waits between two reads of an open pull request while a check of it runs, once more after a read found none for the first time (`watch-waits.ts#WatchWaits.soon`), while GitHub's head is not the commit the stage pushed, or while no read has said what became of a merge Owlery asked, where the options name no time. */
export const PR_POLL_MS = 30_000;

/** How long the watch waits between two reads of any other open pull request, after a read that failed, between two reads of the open pull request of an archived work item that a resting chain waits for, whatever its checks say (`archived-pull-request.ts#ArchivedPullRequest`), and between two looks for the pull requests of a repository's work items (`pull-request-find.ts#PullRequestFind`), and how long the hold of a build on the work it is built after and each issue it asks GitHub of rest between two reads while a chain rests on it (`daemon-prerequisites.ts#PrerequisitesSubject`), where the options name no time. */
export const PR_REST_POLL_MS = 5 * 60_000;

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

/** Every marker line Owlery writes into a body, those of the screenshots' links (`shot-links.ts#SHOTS_OPEN`) and of the path (`path-section.ts#PATH_OPEN`) among them. */
const MARKERS: readonly string[] = [SECTION_OPEN, SECTION_CLOSE, BACK_OPEN, BACK_CLOSE, SHOTS_OPEN, SHOTS_CLOSE, PATH_OPEN, PATH_CLOSE];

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
export const VIEW_FIELDS = "number,url,state,isDraft,headRefOid,baseRefName,mergedAt,mergeCommit,statusCheckRollup,mergeable,mergeStateStatus,updatedAt";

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
  /** The folder `gh` runs in, where it resolves the repository: a work item's worktree for a pull request's calls, the repository's folder for the calls of its issues and of its dialog of shared workflows, and for a carry's read of an `origin` that SSH reads, a temporary repository whose one remote that is (`origin-repository.ts`). */
  cwd: string;
  limitMs: number;
  /** A signal that ends each call of `gh` under way and starts none whose turn comes after it fired (`ghCall`, `issues.ts` and `issue-opening.ts` for `gh issue`, and `github-search.ts#callGh` for the dialog of a repository's shared workflows and for `milestones.ts`). The watch's calls and a creation's read of its issue take the daemon's close (`Daemon#close`). */
  ended?: AbortSignal;
  /** What the writes of a release's close and opening (`release-removal.ts`), and the merge, the push and the opening of a work item's pull request (`write-look.ts`), have asked right before their process starts, by `ghCall`, `pushCommit` and `github-search.ts#callGh`, each through `runProcess`. It throws where the process is not to start. */
  starts?: () => void;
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
 * rejects only where `starts` throws, which it asks with nothing awaited
 * between that and the process's start, so what the caller decides by cannot
 * change in between. The calls of `gh issue` run through it too (`issues.ts`, `issue-opening.ts`), and
 * so do the calls of the dialog of a repository's shared workflows and of a
 * release's milestones (`github-search.ts#callGh`). Each stream keeps its first
 * `PRINTED_CHARS` characters, and with `keepEnd` the output stream keeps its
 * last, for a text read from its end, as a failed step's log is. With `input`
 * the process reads that text on its standard input, which then ends, as the
 * publish of a draft hands `gh` its note (`daemon-publish-draft.ts`) and the
 * opening of an issue its body (`issue-opening.ts`); without
 * it the process's standard input is closed. A git runs in a linked worktree
 * with the repository's hooks off (`git-hooks.ts`), but where `hooks` is
 * `kept`, and with the other programs the configuration names as
 * `git-programs.ts` states. Any other command is a `gh`, which starts a git of
 * its own, and is given what a git there is. Where the configuration cannot be
 * read it is given as a command that failed with git's words.
 */
export async function runProcess(command: string, args: readonly string[], options: { cwd: string; env: Record<string, string>; limitMs: number; ended?: AbortSignal; starts?: () => void; keepEnd?: boolean; input?: string; hooks?: "kept" }): Promise<Ended> {
  const began = Date.now();
  let env: NodeJS.ProcessEnv = options.env;
  if (options.ended?.aborted !== true) {
    try {
      env = (await hookEnvironment(options.cwd, options.env, options, { args: command === "git" ? args : [], hooks: options.hooks })) ?? env;
    } catch (error) {
      const said = error instanceof Error ? error.message : String(error);
      const unread = { code: null, signal: null, error: null, out: "", err: "", stopped: false };
      if (!(error instanceof HooksUnread) || typeof error.code === "string" || error.by === "close") return { ...unread, error: said };
      if (error.by === "limit") return { ...unread, stopped: true };
      if (error.by === null) return { ...unread, code: error.code, err: said };
    }
  }
  if (options.ended?.aborted !== true) options.starts?.();
  return new Promise((resolve) => {
    const { ended } = options;
    if (ended?.aborted) {
      resolve({ code: null, signal: null, error: "it was ended before it started", out: "", err: "", stopped: false });
      return;
    }
    const spawned = { cwd: options.cwd, env, detached: true };
    const child = options.input === undefined ? spawn(command, args, { ...spawned, stdio: ["ignore", "pipe", "pipe"] }) : spawn(command, args, { ...spawned, stdio: ["pipe", "pipe", "pipe"] });
    if (options.input !== undefined && child.stdin !== null) {
      // A process that exits before it reads its input closes the pipe, and the write's error is no end of the run: the exit says how it ended.
      child.stdin.on("error", () => undefined);
      child.stdin.end(options.input);
    }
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
    }, options.limitMs - (Date.now() - began));
    // The end of the reads leaves the process to its limit and its signal, and the stop's bound kills it (`under-way.ts`).
    const name = command === "git" ? commandOf(args) : "gh";
    const over = begins({ name, deletes: () => name === "git worktree remove", end: null, kill: () => signal("SIGKILL") });
    ended?.addEventListener("abort", endGroup, { once: true });
    const finish = (end: Pick<Ended, "code" | "signal" | "error">): void => {
      if (settled) return;
      settled = true;
      over();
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

/** That git names no one remote a work item's branch goes to, which only a person changes (`pushTarget`). */
export class NoRemoteNamed extends Error {}

/**
 * The remote a work item's branch is pushed to, and the base its pull
 * request is opened against, as GitHub names a branch. Where the base branch
 * names a remote's branch, as a base is read (`worktree-bases.ts#baseRef`), the
 * remote is that branch's and the base is its name there. Otherwise the base
 * is the local branch's name, or null where the work item has no base
 * branch, and the remote is the clone's one remote, or `origin` among
 * several. It throws, with the second half of a sentence, a `NoRemoteNamed`
 * where none of those names a remote, and another error where git did not list
 * the remotes.
 */
export async function pushTarget(worktree: string, baseBranch: string | null): Promise<{ remote: string; base: string | null }> {
  if (baseBranch !== null && (await baseRef(worktree, baseBranch)) !== `refs/heads/${baseBranch}`) {
    const from = await remoteOf(worktree, baseBranch);
    if (from !== null) return { remote: from.remote, base: from.branch };
  }
  const listed = await gitRun(worktree, ["remote"]);
  if (listed.code !== 0) throw new Error("git did not list the clone's remotes");
  const names = listed.out.split("\n").filter((name) => name !== "").sort();
  const [only] = names;
  if (names.length === 1 && only !== undefined) return { remote: only, base: baseBranch };
  if (names.includes("origin")) return { remote: "origin", base: baseBranch };
  if (names.length === 0) throw new NoRemoteNamed("the clone has no remote to push the branch to");
  const base = baseBranch === null ? "the work item has no base branch" : `the work item's base branch ${baseBranch} is on none of them`;
  throw new NoRemoteNamed(`the clone has the remotes ${joined(names)}, none of them named origin, and ${base}, so Owlery cannot tell which to push to`);
}

/** Git's run with the arguments in a folder, given what `git-past-settings.ts` states for its command beside them, with no prompt. */
const gitRun = (cwd: string, args: readonly string[]): ReturnType<typeof runProcess> => runProcess("git", pastSettings(args), { cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } as Record<string, string>, limitMs: GITHUB_LIMIT_MS });

/** What git prints for the arguments in a folder, or the empty text where it fails. */
async function gitOut(cwd: string, args: readonly string[]): Promise<string> {
  const ended = await gitRun(cwd, args);
  return ended.code === 0 ? ended.out : "";
}

/**
 * The title a work item's pull request is opened with: the work item's
 * title, and where that is empty, the subject of the oldest commit the
 * branch holds after its base commit. GitHub writes it into a merge's
 * message, so it is quieted (`quiet-text.ts#quietTitle`): it closes no issue
 * there and notifies nobody. Its end is cut until the quieted title holds
 * no more than `TITLE_LIMIT` characters.
 */
export async function pullRequestTitle(worktree: string, title: string, baseCommit: string | null, head: string): Promise<string> {
  let chosen = title.trim();
  if (chosen === "" && baseCommit !== null) chosen = firstLine(await gitOut(worktree, ["log", "--reverse", "--format=%s", `${baseCommit}..${head}`])) ?? "";
  const characters = Array.from(chosen);
  for (let kept = TITLE_LIMIT; ; kept -= 1) {
    const quiet = quietTitle(characters.slice(0, kept).join(""));
    if (Array.from(quiet).length <= TITLE_LIMIT) return quiet;
  }
}

/**
 * Pushes the commit given to the branch `as` on the remote with the person's
 * git, from the worktree: `git push <remote> <commit>:refs/heads/<as>`, with
 * no force, with `GIT_TERMINAL_PROMPT=0` so a push that would ask for a
 * credential fails, and with the repository's own push hooks. The commit is
 * named by its id, so a commit that lands on the branch after the stage read
 * its head is not pushed. The remote's branch `as` is then written as the local
 * branch `branch`'s upstream, where the repository's `config` does not name it
 * yet (`writeUpstream`). It throws, with the second half of a sentence, where
 * the push or a write of the upstream did not end well, `cli.ended`
 * ending each as it ends a call of `gh`: for a refused push, the sentence holds
 * git's first line that is not its `To <address>` line, which names the remote and not why it refused.
 */
export async function pushBranch(cli: GitHubCli, remote: string, branch: string, commit: string, as: string): Promise<void> {
  await pushCommit(cli, remote, commit, as);
  await writeUpstream(cli, remote, branch, as);
}

/**
 * Pushes the commit given to the branch `as` on the remote with the person's
 * git, in `cli.cwd`: `git push <remote> <commit>:refs/heads/<as>`, with no
 * force, with `GIT_TERMINAL_PROMPT=0`, and with the repository's own push
 * hooks, `cli.ended` ending it as it ends a call of `gh`. It writes no
 * upstream and no local branch. It throws as `pushBranch` states.
 */
export async function pushCommit(cli: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended" | "starts">, remote: string, commit: string, as: string): Promise<void> {
  const ended = await runProcess("git", ["push", remote, `${commit}:refs/heads/${as}`], { hooks: "kept", cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended, starts: cli.starts });
  const why = whyFailed(`git push to ${remote}`, ended, cli.limitMs);
  if (why !== null) {
    const said = gfmLines(ended.err).filter((line) => !/^To /u.test(line.trim()));
    const line = ended.code === null ? null : firstLine(said.join("\n"));
    throw new Error(line === null ? why : `git push to ${remote} failed: ${line}`);
  }
}

/** The commit the branch `name` stands at on the remote now, or null where the remote holds no such branch, as `git ls-remote` gives it with the person's git, under the bounds of `pushCommit`. It throws, with the second half of a sentence, where git did not end well. */
export async function remoteBranchHead(cli: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended">, remote: string, name: string): Promise<string | null> {
  const ref = `refs/heads/${name}`;
  const ended = await runProcess("git", pastSettings(["ls-remote", remote, ref]), { cwd: cli.cwd, env: { ...cli.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: cli.limitMs, ended: cli.ended });
  const why = whyFailed(`git ls-remote ${remote}`, ended, cli.limitMs);
  if (why !== null) throw new Error(why);
  // git matches a name at its end too, so the line of the whole name is taken.
  const line = ended.out.split("\n").find((each) => each.split("\t")[1] === ref);
  return line?.split("\t")[0] ?? null;
}

/**
 * Writes the remote's branch `as` as the local branch `branch`'s upstream with
 * `git config`, which a push that names a commit does not set, in the folder
 * and under the bounds given, in the turn of the repository's config
 * (`config-turns.ts#inConfigTurn`). It reads each of the two keys first, from
 * the repository's own `config`, which is the file the write goes to, and
 * writes only a key whose one value there is not the one wanted: a read takes
 * no lock, so where both stand already a git that holds the lock, such as the
 * person's in a terminal, fails nothing. A key it could not read it writes. It
 * throws, with the second half of a sentence, where a write did not end well.
 */
export async function writeUpstream(run: Pick<GitHubCli, "cwd" | "env" | "limitMs" | "ended">, remote: string, branch: string, as: string): Promise<void> {
  const config = (args: readonly string[]): Promise<Ended> => runProcess("git", ["config", ...args], { cwd: run.cwd, env: run.env, limitMs: run.limitMs, ended: run.ended });
  await inConfigTurn(run.cwd, async () => {
    for (const [key, value] of [
      [`branch.${branch}.remote`, remote],
      [`branch.${branch}.merge`, `refs/heads/${as}`],
    ] as const) {
      const held = await config(["--local", "--get-all", key]);
      if (held.code === 0 && held.out === `${value}\n`) continue;
      const failed = whyFailed(`git config ${key}`, await config([key, value]), run.limitMs);
      if (failed !== null) throw new Error(failed);
    }
  });
}

// ---------------------------------------------------------------------------
// The calls of `gh`.

/** Runs `gh <group> <call>` with the arguments, and with `input` on its standard input where one is given, and gives what it printed, its end where `keepEnd` is true (`runProcess`). It throws, with the second half of a sentence, where the call did not end well. */
export async function ghCall(cli: GitHubCli, group: "pr" | "repo" | "api" | "run", call: string, args: readonly string[], keepEnd = false, input?: string): Promise<string> {
  const [command, ...first] = cli.gh;
  const ended = await runProcess(command, [...first, group, call, ...args], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, starts: cli.starts, keepEnd, ...(input === undefined ? {} : { input }) });
  const why = whyFailed(`gh ${group} ${call}`, ended, cli.limitMs);
  if (why !== null) throw new Error(why);
  return ended.out;
}

/** Runs `gh pr <call>` with the arguments, and gives what it printed (`ghCall`). */
function pr(cli: GitHubCli, call: "list" | "create" | "edit" | "view" | "merge", args: readonly string[]): Promise<string> {
  return ghCall(cli, "pr", call, args);
}

/** An open pull request of the branch, as `gh pr list` gives it, with whether its branch stands in another repository, as a fork's does (`isCrossRepository`). */
export interface Listed {
  number: number;
  url: string;
  head: string;
  body: string;
  fromFork: boolean;
}

/** The open pull requests whose head is the branch, through `gh pr list`, a fork's pull request of the same branch name among them, as GitHub lists it. It throws where the call fails or its answer does not read. */
export async function openPullRequests(cli: GitHubCli, branch: string): Promise<Listed[]> {
  const value = json(await pr(cli, "list", ["--head", branch, "--state", "open", "--json", "number,url,headRefOid,body,isCrossRepository"]));
  if (!Array.isArray(value)) throw new Error("gh pr list printed no list Owlery reads");
  return value.map((entry): Listed => {
    if (!isRecord(entry) || typeof entry.number !== "number" || typeof entry.url !== "string") throw new Error("gh pr list printed a pull request with no number or no address");
    return { number: entry.number, url: entry.url, head: typeof entry.headRefOid === "string" ? entry.headRefOid : "", body: typeof entry.body === "string" ? entry.body : "", fromFork: entry.isCrossRepository === true };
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
 * it (`mergeStateOf`), the verdict of the check `INSPECTION_CHECK` where
 * GitHub lists a commit status or a check run of that name
 * (`inspectionCheckIn`), the state of the check the read was asked for as the
 * one that runs the repository's suite (`test-runner-check.ts#testRunnerCheckOf`),
 * and the id of its merge commit where it reads
 * `merged` and `gh` sent one; and `inspected`, which they do not store:
 * whether that verdict, read by its name alone (`inspectedIn`) among all
 * GitHub lists on the head and not only the kept ones, passed, which
 * `chain/pull-request.ts#mergeOwed` reads, since a run that concluded
 * `NEUTRAL` or `SKIPPED`, and a status titled as a result that judged
 * nothing, such as the check's "Draft: judged when it is ready", pass the
 * line's mark and judged nothing; and a status of that name whose
 * description Owlery could not read leaves the head not inspected too.
 */
export type Viewed = Pick<PullRequest, "number" | "url" | "state" | "head" | "checks" | "list" | "listCount" | "mergeState" | "inspectionCheck" | "testRunner" | "mergeCommit"> & Required<Pick<PullRequest, "base" | "draft">> & { inspected: boolean };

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

/** Reads a pull request by its address, through `gh pr view` (`viewPullRequestUpdated`). It throws where the call fails or its answer does not read. */
export async function viewPullRequest(cli: GitHubCli, url: string, runnerAt?: (base: string) => Promise<BaseTestRunner>): Promise<Viewed> {
  return (await viewPullRequestUpdated(cli, url, runnerAt)).viewed;
}

/**
 * Reads a pull request by its address, through one `gh pr view`, with when
 * GitHub last changed it, its `updatedAt`, which the watch makes the comments
 * read due from (`daemon-pull-request-comments.ts#commentsDue`) and which no
 * store keeps: null where `gh` sent none. It throws where the call fails or
 * its answer does not read, a `statusCheckRollup` that is no list, a
 * `baseRefName` that is no text and an `isDraft` that is no boolean among it.
 * The checks, the newest run of `INSPECTION_CHECK` and `inspected` are read by
 * `pull-request-checks.ts`, with the events of the head's workflow runs that
 * `readCheckEvents` reads and the jobs no runner took that
 * `unplaced-checks.ts#readUnplaced` reads at the daemon's clock. Where the
 * rollup lists the commit status `INSPECTION_CHECK` in the state `SUCCESS`,
 * its description, which `gh` does not print, is read from the head's
 * combined statuses (`check-output.ts#statusesOf`) and set on that entry, and
 * where that read fails or lists no such status, the head is not inspected.
 * `runnerAt` says which check runs the repository's suite, asked with the base
 * the pull request merges into as this one answer gives it
 * (`test-runner.ts#baseTestRunner`), so the check's state is read from the
 * answer that gave both the base and the head. What it says is given as
 * `runner`, and where it names a check, the pull request holds the state of
 * that check at the head. A caller that stores no state of it leaves it out,
 * and `runner` is then `local`.
 */
export async function viewPullRequestUpdated(cli: GitHubCli, url: string, runnerAt?: (base: string) => Promise<BaseTestRunner>): Promise<{ viewed: Viewed; updatedAt: string | null; runner: BaseTestRunner }> {
  const value = json(await pr(cli, "view", [url, "--json", VIEW_FIELDS]));
  const state = isRecord(value) && typeof value.state === "string" ? STATES[value.state] : undefined;
  if (!isRecord(value) || typeof value.number !== "number" || typeof value.url !== "string" || typeof value.headRefOid !== "string" || typeof value.baseRefName !== "string" || typeof value.isDraft !== "boolean" || state === undefined || !Array.isArray(value.statusCheckRollup)) throw new Error("gh pr view printed no pull request Owlery reads");
  let rollup: readonly unknown[] = value.statusCheckRollup;
  // gh's rollup gives a commit status no description (`frame/design.md` G13 of #1640), and the description of the status `INSPECTION_CHECK` that reads `SUCCESS` tells a result that judged nothing from one that judged, so that one status's description is read from the head's statuses, at one call of `gh api` for each read of such a head and at none for any other head.
  let described = true;
  if (rollup.some((entry) => isRecord(entry) && entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK && entry.state === "SUCCESS")) {
    try {
      const { host, owner, name } = repositoryOf(url);
      const status = statusesOf(json(await ghCall(cli, "api", `repos/${owner}/${name}/commits/${value.headRefOid}/status?per_page=100`, ["--hostname", host])))?.find(({ context }) => context === INSPECTION_CHECK);
      if (status === undefined) described = false;
      else rollup = rollup.map((entry) => (isRecord(entry) && entry.__typename === "StatusContext" && entry.context === INSPECTION_CHECK ? { ...entry, description: status.description } : entry));
    } catch {
      described = false;
    }
  }
  const events = await readCheckEvents((args) => ghCall(cli, "api", "graphql", args), url, value.headRefOid, rollup);
  const unplaced = await readUnplaced((path, args) => ghCall(cli, "api", path, args), url, newestRuns(rollup, events).map(({ entry }) => entry), Date.now());
  // A description Owlery could not read leaves the head not inspected, since the status may hold a result that judged nothing.
  const inspected = described && inspectedIn(rollup);
  const inspectionCheck = inspectionCheckIn(rollup);
  const runner: BaseTestRunner = (await runnerAt?.(value.baseRefName)) ?? { is: "local" };
  const testRunner = runner.is === "named" ? testRunnerCheckOf(rollup, runner.name, await readRunnerRuns((args) => ghCall(cli, "api", "graphql", args), url, value.headRefOid, rollup, runner.name), unplaced) : undefined;
  const mergeState = mergeStateOf(value);
  const mergeCommit = state === "merged" && isRecord(value.mergeCommit) && typeof value.mergeCommit.oid === "string" ? value.mergeCommit.oid : undefined;
  const viewed: Viewed = { number: value.number, url: value.url, state, head: value.headRefOid, base: value.baseRefName, draft: value.isDraft, ...checksOf(rollup, events, unplaced), ...(mergeState === undefined ? {} : { mergeState }), ...(inspectionCheck === undefined ? {} : { inspectionCheck }), ...(testRunner === undefined ? {} : { testRunner }), ...(mergeCommit === undefined ? {} : { mergeCommit }), inspected };
  return { viewed, updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null, runner };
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
 * daemon read the inspection at. Where `message` is one, the call hands
 * GitHub the commit's subject and, on its standard input, its body, and where
 * it is null GitHub writes the message itself (`merge-message.ts`). It throws, with what `gh` said, where the
 * call did not end well, a merge GitHub refused among it.
 */
export async function mergePullRequest(cli: GitHubCli, url: string, method: MergeMethod, head: string, message: MergeMessage | null): Promise<void> {
  const call = [url, `--${method}`, "--match-head-commit", head];
  if (message === null) await pr(cli, "merge", call);
  else await ghCall(cli, "pr", "merge", [...call, "--subject", message.subject, "--body-file", "-"], false, message.body);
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
  /** Each decision of `decisions.md`: what was decided, its grounds and its state. The grounds of this and of a heavy decision leave out what the findings put off cost a person (`chain/costs-told.ts#costsTaken`), which may tell of a hole nobody has mended. */
  decisions: { decided: string; grounds: string; state: string }[];
  /** Each decision of `decisions.md` that stands `decided` and holds a `heavy:` line: its id, what was decided, why it is costly to undo, and its grounds. `waits` stands only where the merge is Owlery's and waits for the person's read of the decision, which the composer sets over what `bodyRecords` reads (`pull-request-send.ts#clearedBody`). */
  heavy: { id: number; decided: string; heavy: string; grounds: string; waits?: true }[];
  /** Each step of `decisions.md` that stands `left`, but for those that hold a finding (`shared/finding-step.ts#isFindingStep`): what it does, how the person takes it, and why. A finding holds no merge, and its text may tell of a defect that nobody has mended, so the body lists none of these steps. */
  steps: { does: string; how: string; grounds: string }[];
  /** The section of the screenshots' links, each file under the work item's `screenshots/` linked at the head commit (`shot-links.ts#shotsSection`), or null where the work item committed none. */
  shots: string | null;
  /** The check that the base the chain reads the branch against names in `Test runner`, or null where it names none. The base says it and no record at the head does, so the composer sets it over what `bodyRecords` reads. */
  testRunner: string | null;
  /** The section of the work item's path (`path-section.ts#pathSection`), or null where there is none to draw. The composer sets it over what `bodyRecords` reads, since the path is read against the base too. */
  path: string | null;
}

/** A path under the work item's directory, from the repository's top, with `/` between its parts. */
function under(directory: string, path: string): string {
  return `${directory.replace(/\/+$/u, "")}/${path}`;
}

/**
 * Reads what a pull request's body is composed from, at the commit given,
 * through the daemon's own readers. `directory` is the work item's directory
 * from the worktree's top. It throws where `inspection.md` holds no verdict
 * block there, and where the reader refuses a line of it. The inspection sheet is composed apart
 * (`../shared/inspection-sheet#composeBack`), since it reads the ledger too.
 */
export async function bodyRecords(worktree: string, head: string, directory: string): Promise<BodyRecords> {
  const at = (path: string): Promise<string | null> => fileAt(worktree, head, under(directory, path));
  const inspection = (await at("inspection.md")) ?? "";
  const { verdicts, refusals: [refused] } = readInspection(inspection);
  if (refused !== undefined) throw new Error(`${under(directory, "inspection.md")} holds a line Owlery cannot read at the head commit, line ${String(refused.line)}: ${refused.why}`);
  const verdict = verdicts.at(-1);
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
    decisions: (record?.decisions ?? []).map(({ decided, grounds, state }) => ({ decided, grounds: costsTaken(grounds).line, state: state.is })),
    heavy: (record?.decisions ?? []).flatMap(({ id, decided, heavy, grounds, state }) => (state.is === "decided" && heavy !== null ? [{ id, decided, heavy, grounds: costsTaken(grounds).line }] : [])),
    steps: (record?.steps ?? []).flatMap(({ does, how, grounds, by, state }) => (state === "left" && !isFindingStep({ does, by }) ? [{ does, how, grounds }] : [])),
    shots: shotsSection(directory, head, [...(await shotFiles(worktree, head, directory)).keys()]),
    testRunner: null,
    path: null,
  };
}

/**
 * The inspection section of a body: the two marker lines around a heading,
 * the sentence that names the record and says that the inspection binds the
 * commit it names, and the newest verdict block as the record holds it. The
 * sentence stays true after a later push lapses the inspection, since the
 * check `inspection` says whether it holds at the head, and no stage
 * rewrites the body until a new inspection is given. Where the base names the
 * check that runs the suite, one line after the block names it
 * (`test-runner-says.ts#testRunnerBodySays`).
 */
export function inspectionSection(records: Pick<BodyRecords, "directory" | "block" | "testRunner">): string {
  return [SECTION_OPEN, "## Inspection", "", `The newest verdict of \`${under(records.directory, "inspection.md")}\`. An inspection binds the commit it names, and the check \`inspection\` says whether it holds at this pull request's head commit:`, "", ...records.block, ...(records.testRunner === null ? [] : ["", testRunnerBodySays(records.testRunner)]), SECTION_CLOSE].join("\n");
}

/** One finding's line of a round's list: its number, its symptom as a sentence, each place in code, its severity, its close, and the earlier finding or round it names. The line is quieted whole (`quiet-text.ts#quietText`), since a backtick in the symptom pairs with one of a place. */
function findingText(line: FindingLine): string {
  const says = /[.!?]$/u.test(line.says) ? line.says : `${line.says}.`;
  const places = line.places.length === 0 ? "" : ` ${line.places.map(asCode).join(", ")}.`;
  return quietText(`- ${String(line.number)}. ${says}${places} ${line.severity}. ${line.close}.${line.names === null ? "" : ` ${line.names}`}`);
}

/** One row of a Markdown table, an empty cell written as one space. */
function tableRow(cells: readonly string[]): string {
  return `|${cells.map((cell) => (cell === "" ? " " : ` ${cell} `)).join("|")}|`;
}

/** One stage's row of the back's table, under `STAGE_COLUMNS`. */
function stageRow(line: StageLine): string {
  const { tokens } = line;
  return tableRow([line.name, modelText(line.model), line.ended ?? "", line.time ?? "", tokens === null ? "" : `${tokens.input} / ${tokens.output}`, tokens === null ? "" : `${tokens.cacheRead} / ${tokens.cacheWritten}`, costText(line.cost), line.limitUsed ?? ""]);
}

/** How many rounds of the back hold findings, which are the rounds whose list can give way at the limit. */
function listedRounds(back: Back): number {
  return back.rounds.filter((round) => round.findings.length > 0).length;
}

/**
 * The back's section of a body, as Markdown between its two marker lines:
 * `closings`, what the body says of the commits whose message closes an
 * issue (`closing-commits.ts#closingCommitsSays`), where it says anything,
 * the head's sentences, each round under its title with one line for each
 * finding, in which nothing a role wrote acts on GitHub (`findingText`), the sentence of a round with none and the lines of its record not
 * read, one table of every stage the ledger holds, the frame's, each phase's
 * build's and a ruling during the build's first, as the window's sheet
 * stands them before the rounds, then the rounds' stages and those after
 * them, and no line of a stage the records alone name, which ran outside
 * the daemon and has no cost, then the
 * sums with the sentences on a converted cost, on a cost that is a guess,
 * on a stopped stage's cost and on the limit used, the
 * sessions outside the chain, the refused calls and the lines not read. It holds no inspection
 * and no inspection's record, which the inspection section above it carries. The last `held`
 * rounds that hold findings have their list given way to one line that
 * names the round's record, and `closings` never gives way. Every line it writes opens with `#`, `-` or `|`,
 * or is a sentence of the composition's own, so none is a marker line.
 */
export function backSection(back: Back, directory: string, held = 0, closings: string | null = null): string {
  return `${[`${BACK_OPEN}\n## Inspection sheet`, ...(closings === null ? [] : [closings]), ...backBlocks(back, directory, held)].join("\n\n")}\n${BACK_CLOSE}`;
}

/** The blocks of the back's section under its heading, as `backSection` writes them, with no head where the back holds no sentence there: the part a section of the ledger's export holds too (`ledger-export.ts#ledgerDocument`). */
export function backBlocks(back: Back, directory: string, held = 0): string[] {
  const listed = back.rounds.filter((round) => round.findings.length > 0);
  const given = new Set((held > 0 ? listed.slice(-held) : []).map((round) => round.round));
  const blocks = back.head.length === 0 ? [] : [back.head.join(" ")];
  for (const round of back.rounds) {
    blocks.push(`### ${round.title}`);
    if (given.has(round.round)) blocks.push(`\`${under(directory, `${ROUNDS_FOLDER}/${roundFile(round.round)}`)}\` holds this round's findings.`);
    else if (round.findings.length > 0) blocks.push(round.findings.map(findingText).join("\n"));
    if (round.says !== null) blocks.push(round.says);
    if (round.unread !== null) blocks.push(round.unread);
  }
  const stages = [...back.before, ...back.rounds.flatMap((round) => round.stages), ...back.after].filter((line) => !line.outside);
  if (stages.length > 0) blocks.push([tableRow(STAGE_COLUMNS), `|${STAGE_COLUMNS.map(() => "---").join("|")}|`, ...stages.map(stageRow)].join("\n"));
  const sums = [...back.sums, ...(back.converted === null ? [] : [back.converted]), ...(back.guessed === null ? [] : [back.guessed]), ...(back.stopped === null ? [] : [back.stopped]), ...(back.limitUsed === null ? [] : [back.limitUsed])];
  if (sums.length > 0) blocks.push(sums.join(" "));
  if (back.outside !== null) blocks.push(back.outside);
  if (back.refused.length > 0) blocks.push(back.refused.map((line) => `- ${line}`).join("\n"));
  if (back.unread.length > 0) blocks.push(back.unread.join(" "));
  return blocks;
}

/** What the body says under a heavy decision that a merge given to Owlery waits for (`BodyRecords.heavy`, `waits`). The body stands as it was written, so the sentence holds before the read, after it, once the pull request merged, where the person takes the merge back, and where the decision is reversed or its words change. */
const READ_IN_OWLERY = "While the merge is Owlery's and this decision stands as written here, the merge waits until you have read the decision in the work item's view in Owlery. You can still merge by hand.";

/**
 * What a person reads before a merge, above a new body's inspection section
 * and outside both of Owlery's pairs of markers: each heavy decision that
 * stands decided, with why it is costly to undo, its grounds and, where the
 * merge given to Owlery waits for its read, where that is, then each
 * step left for the person that holds no finding (`BodyRecords.steps`),
 * with how they take it and why, under `## Read before merging`. Each reads
 * as its role wrote it and acts on nothing on GitHub (`quiet-text.ts#quietText`),
 * its lines quieted as one text, since they are one paragraph. Null where
 * neither stands. Every line it writes opens with `#` or `-`, is two spaces
 * and a word, or is empty, so none is a marker line.
 */
export function readFirstSection(records: Pick<BodyRecords, "heavy" | "steps">): string | null {
  if (records.heavy.length === 0 && records.steps.length === 0) return null;
  const parts = ["## Read before merging"];
  if (records.heavy.length > 0) parts.push("### Heavy decisions", records.heavy.map(({ decided, heavy, grounds, waits }) => quietText(`- ${decided}\n  Heavy: ${heavy}\n  Grounds: ${grounds}${waits === true ? `\n  Merge: ${READ_IN_OWLERY}` : ""}`)).join("\n"));
  if (records.steps.length > 0) parts.push("### Steps left for you", records.steps.map(({ does, how, grounds }) => quietText(`- ${does}\n  How: ${how}\n  Grounds: ${grounds}`)).join("\n"));
  return parts.join("\n\n");
}

/**
 * A new pull request's body: Read before merging where a heavy decision or
 * such a step stands (`readFirstSection`), the inspection section, the back's section
 * (`backSection`), the section of the screenshots' links where the work
 * item committed screenshots, then, each under its own heading and each only
 * where its record stands, the changelog whole, the newest run of the broad
 * gate and each decision made without asking, and last the section of the
 * work item's path. The changelog and each decision
 * are quieted (`quiet-text.ts#quietText`), and the length counted is that of
 * the quieted text. Where the body would pass
 * `limit` UTF-16 code units, the path's section is left out first, and no
 * other part gives way for it. Then the parts below the section of the links are
 * replaced, the last first, by a line under the part's heading that names
 * its record, and then each round's list of findings gives way, the last
 * round first, until the body fits. The back's table of the stages and its
 * sums stay, since no committed record holds a cost. A part whose text holds
 * a marker line (`markerOf`) of any of Owlery's sections is replaced so
 * whatever the body's length, since neither the replacing of a section nor
 * the check reads a fence when it counts marker lines: the body holds each
 * marker once. What `closings` says stands in the back's section, as
 * `backSection` states. Read before merging, the inspection section and the links are
 * never cut, since a body that lacks a link is refused
 * (`shot-links.ts#refuseUnlinked`).
 */
export function pullRequestBody(records: BodyRecords, back: Back, limit = BODY_LIMIT, closings: string | null = null): string {
  const held = (heading: string, path: string): string => `${heading}\n\n\`${under(records.directory, path)}\` holds this part.`;
  const parts: { whole: string; held: string }[] = [];
  if (records.changelog !== null) parts.push({ whole: `## What changed\n\n${quietText(records.changelog.trimEnd())}`, held: held("## What changed", "changelog.md") });
  if (records.gate !== null) parts.push({ whole: `## Broad gate\n\n${records.gate.join("\n")}`, held: held("## Broad gate", "trail/gate.md") });
  if (records.decisions.length > 0) {
    const listed = records.decisions.map(({ decided, grounds, state }) => quietText(`- Decided: ${decided}\n  Grounds: ${grounds}\n  State: ${state}`));
    parts.push({ whole: `## Decided without asking\n\n${listed.join("\n")}`, held: held("## Decided without asking", "decisions.md") });
  }
  const marked = (text: string): boolean => gfmLines(text).some((line) => markerOf(line) !== null);
  const texts = parts.map(({ whole, held: line }) => (marked(whole) ? line : whole));
  let given = 0;
  const first = readFirstSection(records);
  const body = (): string => `${[...(first === null ? [] : [first]), inspectionSection(records), backSection(back, records.directory, given, closings), ...(records.shots === null ? [] : [records.shots]), ...texts].join("\n\n")}\n`;
  const whole = withPathBelow(body(), records.path, limit);
  if (whole.length <= limit) return whole;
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
const PATH: Section = { open: PATH_OPEN, close: PATH_CLOSE, named: "section of the work item's path" };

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
 * body, and no line outside the section changes. `closings` is `backSection`'s.
 */
export function withBackSection(body: string, back: Back, directory: string, limit = BODY_LIMIT, closings: string | null = null): string {
  let given = 0;
  let text = withSection(body, backSection(back, directory, given, closings), BACK, [SECTION_CLOSE]);
  while (given < listedRounds(back) && text.length > limit) {
    given += 1;
    text = withSection(body, backSection(back, directory, given, closings), BACK, [SECTION_CLOSE]);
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

/**
 * An open pull request's body with each of Owlery's sections replaced by the
 * records', where it stands (`withSection`), and every other line as it was.
 * The path's section goes below the others where the body holds none, and is
 * taken out where the records give none. Where the body would pass `limit`
 * UTF-16 code units, the path's section is left out before the back's lists
 * of findings give way (`withBackSection`). The links go in before the back,
 * so those lists give way with the links counted.
 */
export function withSections(body: string, records: BodyRecords, back: Back, limit = BODY_LIMIT, closings: string | null = null): string {
  const composed = (from: string, most: number): string => withBackSection(withShotsSection(withInspectionSection(from, inspectionSection(records)), records.shots), back, records.directory, most, closings);
  const withPath = (from: string, path: string | null): string => withSection(from, path, PATH, [SHOTS_CLOSE, BACK_CLOSE, SECTION_CLOSE]);
  const whole = withPath(composed(body, Infinity), records.path);
  return whole.length <= limit ? whole : composed(withPath(body, null), limit);
}

// ---------------------------------------------------------------------------
// The pull request as the store keeps it.

function isCheck(value: unknown): value is PullRequestCheck {
  return isRecord(value) && typeof value.name === "string" && ["pending", "passed", "failed", "skipped", "neutral"].includes(value.state as string) && (value.link === null || typeof value.link === "string") && (value.startedAt === undefined || typeof value.startedAt === "string");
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
    (value.rewriteFailure === undefined || value.rewriteFailure === null || typeof value.rewriteFailure === "string") &&
    (value.base === undefined || typeof value.base === "string") &&
    (value.draft === undefined || typeof value.draft === "boolean") &&
    (value.held === undefined || value.held === null || typeof value.held === "string") &&
    (value.recordHold === undefined || (isRecord(value.recordHold) && [value.recordHold.marked, value.recordHold.reversed, value.recordHold.unanswered].every((count) => count === undefined || typeof count === "number") && (value.recordHold.apart === undefined || typeof value.recordHold.apart === "string"))) &&
    (value.changesHold === undefined || (Array.isArray(value.changesHold) && value.changesHold.every((author) => author === null || typeof author === "string"))) &&
    (value.mergeState === undefined || isMergeState(value.mergeState)) &&
    (value.failedChecks === undefined || (Array.isArray(value.failedChecks) && value.failedChecks.every(isFailedCheck))) &&
    (value.inspectionCheck === undefined || isInspectionCheck(value.inspectionCheck)) &&
    (value.testRunner === undefined || isTestRunnerCheck(value.testRunner)) &&
    (value.mergeCommit === undefined || typeof value.mergeCommit === "string") &&
    (value.comments === undefined || (Array.isArray(value.comments) && value.comments.every(isCommentEvent)))
  );
}

/** Only the fields of a pull request, each check with its start where it holds one, each failed-check event and each comment event a copy, and why the body was not rewritten, the base, the draft, why Owlery holds its merge, whose request for changes holds it, which release holds it, whether the hold is the person's, when the hour of failed reads it says began, whether only a person's act ends it, what the store keeps of a hold on the record, what GitHub says of the merge, the events, the newest run of `INSPECTION_CHECK`, the check that runs the suite, the merge commit and how often a workflow ran again only where they stand, as a store of an earlier build holds none of them. */
export function pullRequestOf(value: PullRequest): PullRequest {
  const { number, url, state, head, pushed, checks, list, listCount, readAt, failure, rewriteFailure, base, draft, held, changesHold, mergeState, releaseHold, personHold, unreadSince, heldForPerson, recordHold, marksUnsent, failedChecks, inspectionCheck, testRunner, mergeCommit, comments, attempts } = value;
  return { number, url, state, head, pushed, checks, list: list.map(({ name, state: checked, link, startedAt }) => ({ name, state: checked, link, ...(typeof startedAt === "string" ? { startedAt } : {}) })), listCount, readAt, failure, ...(typeof rewriteFailure === "string" ? { rewriteFailure } : {}), ...(base === undefined ? {} : { base }), ...(draft === undefined ? {} : { draft }), ...(typeof held === "string" ? { held } : {}), ...(changesHold === undefined || changesHold.length === 0 ? {} : { changesHold: [...changesHold] }), ...(typeof releaseHold === "string" ? { releaseHold } : {}), ...(isPersonHold(personHold) ? { personHold } : {}), ...(personHold === "unread" && typeof unreadSince === "number" ? { unreadSince } : {}), ...(heldForPerson === true ? { heldForPerson } : {}), ...(marksUnsent === true ? { marksUnsent } : {}), ...(recordHold === undefined ? {} : { recordHold: { ...recordHold } }), ...(mergeState === undefined ? {} : { mergeState: { mergeable: mergeState.mergeable, status: mergeState.status } }), ...(failedChecks === undefined ? {} : { failedChecks: failedChecks.map(failedCheckOf) }), ...(inspectionCheck === undefined ? {} : { inspectionCheck: { state: inspectionCheck.state, link: inspectionCheck.link } }), ...(testRunner === undefined ? {} : { testRunner: { name: testRunner.name, state: testRunner.state } }), ...(mergeCommit === undefined ? {} : { mergeCommit }), ...(comments === undefined ? {} : { comments: comments.map(commentEventOf) }), ...attemptsRead(attempts) };
}
