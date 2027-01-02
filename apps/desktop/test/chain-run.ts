// What the cases of a work item's chain run on: a daemon on a temporary
// repository with the records root, a client, the stand-in for `gh`, and the
// worlds a case starts from. The work item and what a case writes in a
// worktree stand in `chain-work-item.ts`, and what the fake roles answer with
// and the records a case commits itself in `chain-roles.ts`. No case
// starts an agent: every stage of the daemon this file starts runs on the
// fake adapter. The repository's broad gate is a stand-in command the
// case names, in the world it builds or to the daemon it starts on a copy,
// `true` where it names none, and it runs with the suite's own `PATH`, so
// no case runs a repository's check or asks a login shell. The
// repository's remote is a bare repository in the case's temporary folder,
// and `gh` is a stand-in the case makes (`test/stand-ins.ts`), so no case
// reaches GitHub.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import WebSocket from "ws";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { DRAFTS_ARGS } from "../src/daemon/draft-releases";
import { ISSUE_DONE_QUERY } from "../src/daemon/issue-done";
import { COMMENTS_QUERY } from "../src/daemon/pull-request-comments";
import { MESSAGE_QUERY } from "../src/daemon/merge-message";
import { REVIEWS_QUERY } from "../src/daemon/merge-reviews";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { MARKER } from "../src/shared/protocol-repository";
import { createWorktree } from "../src/daemon/worktrees";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import { NOW, TODAY, VERSION, WORLD_BOUND, type Cleanups, write, commitAll, smallChangeKey } from "./chain-work-item";
import { clean, roles } from "./chain-roles";
import { messageAnswer } from "./merge-message-answer";
import { removeFolder } from "./remove-folder";
import { reviewsPage } from "./reviews-answer";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { NOT_TOLD, nothingUntold, standIn } from "./stand-ins";
import { listWaits } from "./chain-stages";
import { described } from "./waits";

/** The token the cases' daemons take. */
export const TOKEN = "t".repeat(64);

/** A client that keeps every message it receives. `at` is the daemon's address, or the address with the daemon itself, which a case that starts a chain through the client gives. */
export async function client(at: string | { url: string; d: Daemon }, cleanups: Cleanups, isWindow = true) {
  const { url, d } = typeof at === "string" ? { url: at, d: undefined } : at;
  const socket = new WebSocket(url);
  const messages: ServerMessage[] = [];
  socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
  await new Promise<void>((resolve, reject) => {
    socket.once("open", () => resolve());
    socket.once("error", reject);
  });
  socket.send(JSON.stringify({ type: "hello", token: TOKEN, ...(isWindow ? {} : { window: false }) }));
  cleanups.push(() => socket.close());
  // Each wait of the client is one over the steps of a chain (`chain-stages.ts#listWaits`), whose message names the messages the client held but the sessions' `headless` ones.
  const { workItem, waited } = listWaits(messages, () => messages.filter((m) => m.type !== "headless"));
  return {
    socket,
    messages,
    send: (message: object) => socket.send(JSON.stringify(message)),
    /** Waits until the find gives something, and names the find's source where it never does. */
    until: <T>(find: () => T | undefined, ms?: number): Promise<T> => waited(find, described(find), ms),
    workItem,
    message: <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true, ms?: number) =>
      waited(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\` that ${described(where)} takes`, ms),
    /** The work item's chain once it is in the state, as the newest lists carry it. A case that names no bound can wait once for the end of a chain of several stages: each step has the bound, and the whole has the case's limit alone. */
    chain: (id: number, state: Chain["state"], ms?: number) =>
      waited(
        () => {
          const chain = workItem(id)?.chain;
          return chain?.state === state ? chain : undefined;
        },
        `work item ${id}'s chain ${state}`,
        ms,
        id,
      ),
    /** The first message that answers a request: the one the daemon sends with the request's id. */
    asked: async (message: Extract<ClientMessage, { requestId: number }>, ms?: number): Promise<Extract<ServerMessage, { requestId: number }>> => {
      socket.send(JSON.stringify(message));
      return waited(() => messages.find((m): m is Extract<ServerMessage, { requestId: number }> => "requestId" in m && m.requestId === message.requestId), `the answer to the request ${message.requestId}, a \`${message.type}\``, ms);
    },
    /** Starts the work item's chain at the daemon, as a person's word does (`Daemon#startChain`): `done` once it has started and this client holds the lists the start sent, which carry the chain as running, or the sentence the daemon refused the start with. The case holds the daemon and starts the chain with no press, as the daemon's own pass over the chains does: the press of the control that starts the chain, `startInspection`, and the press of "Retry pull request", `startPullRequestStage`, start only a chain the work item offers (`shared/new-inspection.ts`, `shared/pull-request-retry.ts`). The call returns in the case's own process before the socket delivers those lists, and a list sent before the start may still arrive after it, so the client waits for the start's own. */
    startChain: async (id: number, ms?: number): Promise<string> => {
      if (d === undefined) throw new Error("this client was given no daemon to start a chain at");
      const from = messages.length;
      try {
        await d.startChain(id, true);
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
      await waited(() => (messages.slice(Math.min(from, messages.length)).some((m) => m.type === "inbox" && [...m.workItems, ...m.archived].find((item) => item.id === id)?.chain?.state === "running") ? true : undefined), `the lists the start sent, with work item ${id}'s chain running`, ms);
      return "done";
    },
  };
}

/**
 * Puts a `git` before the real one on the path the daemon runs git from: a
 * command `when` holds for, a test of the shell over git's arguments, waits
 * until `release`, and every other runs at once. The case's own git goes
 * through it too, until `release`. `waiting` says whether a held command has
 * arrived.
 */
export function heldGit(cleanups: Cleanups, base: string, when: string): { release: () => void; waiting: () => boolean } {
  const bin = join(base, `held-bin-${String(cleanups.length)}`);
  const released = join(bin, "released");
  const arrived = join(bin, "arrived");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  // A held command also ends its wait once this stand-in is gone, with the temporary folder of a case that failed before its release.
  standIn(join(bin, "git"), `if ${when}; then touch '${arrived}'; while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done; fi\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  const release = (): void => {
    writeFileSync(released, "");
    process.env.PATH = path;
  };
  cleanups.push(release);
  return { release, waiting: () => existsSync(arrived) };
}

/**
 * What the stand-in for `gh` answers one kind of call with: what it prints on
 * each stream and its exit code, after `seconds` where given, or that it
 * never exits, and with `stubborn` that it also ignores the signal to end.
 * A call takes the answer that stands when the count names it, so an answer
 * the case sets once `GhStandIn#calls` lists the call is for the calls after
 * it. With `held`, the next call of the kind notes its call and its process id
 * (`GhStandIn#heldBy`), then notes that it waits (`GhStandIn#waits`) and
 * waits until the case's `release` of that kind,
 * and then answers as the kind's answer says at that moment, the one
 * exception to the order above. A release lets one held call go.
 */
export interface GhAnswer {
  out?: string;
  err?: string;
  seconds?: number;
  exit?: number;
  hangs?: boolean;
  stubborn?: boolean;
  held?: boolean;
}

/** How long the stand-in's call that `hangs` sleeps, which a case's bound reads: a close or a stop that waited for the call's own end would take this long from before the call started. */
export const HANG_MS = 30_000;

/** The calls Owlery makes of `gh`, each named as the stand-in keys its answer: a `pr` subcommand, `merged` for the `gh pr list` of merged pull requests (`src/daemon/merged-of-branch.ts#mergedOfBranch`), which a case answers apart from every other list, `repo` for `gh repo view`, the reads of a failed check's output (`src/daemon/check-output.ts#readCheckOutput`): `checks` for the `gh api` of a commit's check runs, `annotations` for that of a check run's annotations, `status` for that of a commit's statuses, and `log` for `gh run view`, and the reads a merge takes: `rules` for the `gh api` of the rules on a branch (`src/daemon/merge-method.ts`), `runs` for that of a commit's workflow runs (`src/daemon/head-runs.ts`), `compare` for that of a commit's comparison with a branch (`src/daemon/base-tip.ts`) and, each a `gh api graphql`, `reviews` for a pull request's reviews, whose query is `REVIEWS_QUERY` (`src/daemon/merge-reviews.ts`, `isReviewsRead`), and `message` for the message GitHub would write into the merge's commit, whose query is `MESSAGE_QUERY` (`src/daemon/merge-message.ts`, `isMessageRead`). */
export const GH_CALLS = ["list", "merged", "create", "edit", "view", "merge", "repo", "checks", "annotations", "status", "log", "rules", "runs", "compare", "reviews", "message"] as const;

/** The kind of the comments read of a pull request (`src/daemon/pull-request-comments.ts#readComments`), the one call of `gh api graphql` whose query is `COMMENTS_QUERY`, which the stand-in keys apart from `GH_CALLS` and its `calls` leaves out, so a case whose fact it is not holds as before the read. */
export const COMMENTS_CALL = "comments";

/** The kind of the read of an issue a build waits for (`src/daemon/issue-done-reads.ts#IssueDoneReads`), the `gh api graphql` whose query is `ISSUE_DONE_QUERY`, which the stand-in keys apart from `GH_CALLS` and its `calls` leaves out as it does the comments read. */
export const ISSUE_CALL = "issue";

/** A kind a case gives an answer for: one of `GH_CALLS`, the comments read (`COMMENTS_CALL`), or the read of an issue a build waits for (`ISSUE_CALL`). */
export type GhKind = (typeof GH_CALLS)[number] | typeof COMMENTS_CALL | typeof ISSUE_CALL;

/** Whether a call's arguments are the read of an issue a build waits for: `gh api graphql` with one argument `query=` that holds `ISSUE_DONE_QUERY`. */
export function isIssueRead(args: readonly string[]): boolean {
  return args[0] === "api" && args[1] === "graphql" && args.filter((arg) => arg.startsWith("query=")).length === 1 && args.includes(`query=${ISSUE_DONE_QUERY}`);
}

/** What the stand-in answers the read of an issue a build waits for with where the case set no answer: an open issue that no pull request mentions. */
export const OPEN_ISSUE = JSON.stringify({ data: { repository: { nameWithOwner: "owner/project", issue: { state: "OPEN", closed: { nodes: [] }, reopened: { nodes: [] }, mentions: { totalCount: 0, pageInfo: { hasPreviousPage: false, startCursor: null }, nodes: [] } } } } });

/** Whether a call's arguments are the comments read's: `gh api graphql` with one argument `query=` that holds `COMMENTS_QUERY` and no other query. */
export function isCommentsRead(args: readonly string[]): boolean {
  return args[0] === "api" && args[1] === "graphql" && args.filter((arg) => arg.startsWith("query=")).length === 1 && args.includes(`query=${COMMENTS_QUERY}`);
}

/** Whether a call's arguments are the reviews read of a merge's: `gh api graphql` with one argument `query=` that holds `REVIEWS_QUERY`. */
export function isReviewsRead(args: readonly string[]): boolean {
  return args[0] === "api" && args[1] === "graphql" && args.filter((arg) => arg.startsWith("query=")).length === 1 && args.includes(`query=${REVIEWS_QUERY}`);
}

/** Whether a call's arguments are the read of a merge's message: `gh api graphql` with one argument `query=` that holds `MESSAGE_QUERY`. */
export function isMessageRead(args: readonly string[]): boolean {
  return args[0] === "api" && args[1] === "graphql" && args.filter((arg) => arg.startsWith("query=")).length === 1 && args.includes(`query=${MESSAGE_QUERY}`);
}

/** What the stand-in answers the reviews read with where the case set no answer: a pull request on which no review stands, on one page. */
export const NO_REVIEWS = JSON.stringify(reviewsPage([]));

/** What the stand-in answers the comments read with where the case set no answer: the viewer `person` and a pull request on which nothing was written. */
export const NO_WRITING = JSON.stringify({ data: { viewer: { login: "person" }, repository: { pullRequest: { updatedAt: "2026-12-16T09:00:00Z", comments: { nodes: [] }, reviews: { nodes: [] }, reviewThreads: { nodes: [] } } } } });

/** The kind a call of `gh` is keyed by (`GH_CALLS`), or null for a call that is none of them: a `gh api graphql` that is no reviews read (`isReviewsRead`) and no read of a merge's message (`isMessageRead`), the read of the draft releases, the comments read and the read of an issue a build waits for among them. */
export function callKind(args: readonly string[]): (typeof GH_CALLS)[number] | null {
  const [group = "", call = ""] = args;
  if (group === "repo") return call === "view" ? "repo" : null;
  if (group === "run") return call === "view" ? "log" : null;
  if (group === "api" && call === "graphql") return isReviewsRead(args) ? "reviews" : isMessageRead(args) ? "message" : null;
  if (group === "api") return /\/annotations(\?|$)/u.test(call) ? "annotations" : /\/check-runs(\?|$)/u.test(call) ? "checks" : /\/status(\?|$)/u.test(call) ? "status" : /\/rules\/branches\//u.test(call) ? "rules" : /\/actions\/runs\?/u.test(call) ? "runs" : /\/compare\//u.test(call) ? "compare" : null;
  if (group === "pr" && call === "list" && args.some((arg, index) => arg === "--state" && args[index + 1] === "merged")) return "merged";
  return group === "pr" && (["list", "create", "edit", "view", "merge"] as readonly string[]).includes(call) ? (call as (typeof GH_CALLS)[number]) : null;
}

/** A stand-in for the person's `gh`, as `ghStandIn` makes one. */
export interface GhStandIn {
  /** The command a daemon's `gh` option names. */
  gh: [string];
  /** Each call's arguments, in the order the calls came, the read of the draft releases (the call of `DRAFTS_ARGS` alone), the comments reads (`isCommentsRead`), the reads of an issue a build waits for (`isIssueRead`) and the reads of a commit's workflow runs (`runReads`) left out, since the daemon makes the last at each read of an open pull request whose listed checks all passed or that lists none (`src/daemon/run-checks.ts`), so a case whose fact they are not holds as before them. It throws where a call was none of the kinds of `GH_CALLS` (`callKind`) and those reads. */
  calls: () => string[][];
  /** Each comments read's arguments, in the order the reads came. */
  commentReads: () => string[][];
  /** Each read of an issue a build waits for, by its arguments, in the order the reads came. */
  issueReads: () => string[][];
  /** Each read of a commit's workflow runs, by its arguments, in the order the reads came. */
  runReads: () => string[][];
  /** Each call by its arguments, whichever kind it is, in the order the calls came. */
  everyCall: () => string[][];
  /** The text of the file each call's `--body-file` named, or of its standard input where it named `-`, read when the call came, and null for a call that named none. */
  bodies: () => (string | null)[];
  /** The values of `GH_PROMPT_DISABLED` and `NO_COLOR` each call ran with, joined by a space. */
  environments: () => string[];
  /** Has each call of the kind that the count names after this, and a held call at its release, answer so, with all the parts of this answer and none of another's. */
  answer: (call: GhKind, answer: GhAnswer) => void;
  /** Has `pr view` of the pull request of this number answer with this worktree's head. A call says only which pull request it reads, so a case with more than one work item tells the stand-in whose each is, where the stand-in's own `pr create` did not open the one it reads. A number nobody told is taken for the work item's that is the only one at its first read, which the stand-in cannot know to be right: a case tells it of a pull request that is none of a work item's, as a release's own. A read whose head the stand-in cannot tell fails, and `calls` throws. */
  pullRequestOf: (number: number, worktree: string) => void;
  /** Lets the call of the kind that a `held` answer holds go on, or the next one to be held where none is held yet. */
  release: (call: GhKind) => void;
  /** The process id of the call of this number, counted from 1 as `calls` lists them, where a `held` answer held it, and null where none held it or `calls` lists no call of that number yet. */
  heldBy: (call: number) => number | null;
  /** Whether the call of this number, counted from 1 as `calls` lists them, waits for its release, held, with no trap of the stand-in's left: a signal that reaches it from then on ends it by the signal's own action, where between its count and that wait the stand-in turns the signal into exit 143. */
  waits: (call: number) => boolean;
}

/** What the stand-in for `gh` answers of a commit's workflow runs where a case has GitHub have run the workflow `check` there twice (`GhStandIn.answer`, kind `runs`). */
export const ranTwice: GhAnswer = { out: JSON.stringify({ total_count: 1, workflow_runs: [{ id: 9, workflow_id: 3, event: "pull_request", name: "check", status: "completed", conclusion: "success", run_attempt: 2, run_started_at: "2026-12-31T10:00:00Z" }] }) };

/** What the address of each pull request of the stand-in for `gh` begins with, before its number. */
const PULL_REQUESTS = "https://github.com/owner/project/pull/";

/** The address of the pull request of this number, as the stand-in for `gh` names it. */
export const pullRequestUrl = (number: number): string => `${PULL_REQUESTS}${String(number)}`;

/** The address the stand-in for `gh` gives the first pull request it opens, where the case set no answer. */
export const PULL_REQUEST_URL = pullRequestUrl(1);

/** Has the stand-in for `gh` in the folder answer `pr view` of the pull request of this number with this worktree's head, as `GhStandIn#pullRequestOf` does, for a world whose stand-in no case has taken yet. */
export function tellsPullRequestOf(gh: string, number: number, worktree: string): void {
  const file = join(gh, `of-${String(number)}`);
  const opened = join(gh, "opened");
  const told = existsSync(file) ? readFileSync(file, "utf8").trim() : existsSync(opened) ? readFileSync(opened, "utf8").split("\n")[number - 1] || worktree : worktree;
  if (told !== worktree) throw new Error(`pull request #${String(number)} is ${told}'s already, and is told to be ${worktree}'s: give each work item's its own number`);
  writeFileSync(file, `${worktree}\n`);
}

/**
 * A stand-in for the person's `gh`, in a folder under `base`: a stand-in
 * (`test/stand-ins.ts`) that notes each call's arguments and the text of the
 * file its `--body-file` names, and answers from the answer `answer` set when
 * the count named the call, a call that a `held` answer holds from the answer
 * that stands once the case releases it. Where the
 * case set no answer, `pr list` lists no pull request, open or merged, `pr create`
 * prints the address of the next pull request, `PULL_REQUEST_URL` first, and
 * the same one again for the same branch, `pr edit` prints that first
 * address, `pr view` answers the pull request it names open into `main`, no draft, with no check and with the head of the
 * work item it is of (`GhStandIn#pullRequestOf`), `pr merge` prints nothing and exits with 0, `repo view`
 * names `main` as the default branch, every merge method as allowed and
 * squash as the person's default, the reads a merge takes answer that no rule
 * holds the branch, that no workflow run stands on the commit, that the
 * commit holds the branch's tip, that no review stands (`NO_REVIEWS`) and that
 * the merge's message closes no issue (`merge-message-answer.ts#messageAnswer`), the
 * reads of a failed check's output answer that the commit holds no check run,
 * no status and the check run no annotation, `run view` prints nothing, and
 * the comments read, told from the read of the draft releases by its query's
 * text, answers that nothing was written (`NO_WRITING`), and the read of an
 * issue a build waits for, told by its query's name, answers an open issue
 * that nothing closes (`OPEN_ISSUE`).
 * Owlery
 * merges a pull request only where `chain/pull-request.ts#mergeOwed` owes it,
 * or at a press of "Merge" in a work item's view
 * (`daemon-merge-pull-request.ts`), so a case that delegates no merge and
 * presses no "Merge" sees no `pr merge`. The daemon's read of a
 * repository's draft releases, the call of `DRAFTS_ARGS`, is answered with a repository
 * the person cannot push to and no release, and `calls` leaves it out. A
 * call that is none of the kinds of `GH_CALLS` and none of that is answered
 * with exit 97 and noted, and the case's cleanup then fails: Owlery writes no
 * review.
 */
export function ghStandIn(cleanups: Cleanups, base: string): GhStandIn {
  const folder = join(base, `gh-${String(cleanups.length)}`);
  writeGhStandIn(folder);
  return ghStandInAt(folder, cleanups);
}

/** What `awk` prints of `git worktree list --porcelain`: the folder of the only linked worktree that stands on a branch, and nothing where none or more than one does. A worktree that stands on no branch is one Owlery makes for a step of its own, and the main checkout is no work item's. */
const ONLY_WORKTREE = '/^worktree /{n++; w=substr($0, 10)} /^branch /{if (n>1) {b++; o=w}} END{if (b==1) print o}';

/** Writes the stand-in for `gh` (`ghStandIn`) in a new folder, which no call has reached yet. */
function writeGhStandIn(folder: string): void {
  mkdirSync(folder);
  // What a call takes as its answer where the case set none: a folder of no part.
  mkdirSync(join(folder, "none"));
  const script = join(folder, "gh");
  const view = `{"number":%s,"url":"%s","state":"OPEN","isDraft":false,"headRefOid":"%s","baseRefName":"main","mergedAt":null,"statusCheckRollup":[]}`;
  standIn(
    script,
    [
      `d='${folder}'`,
      NOT_TOLD,
      // A call's answer is keyed by its `pr` subcommand, the list of merged pull requests by `merged`, `gh repo view`'s by `repo`, and the reads of a failed check's output by their kind (`GH_CALLS`).
      'k=$2; if [ "$1" = repo ]; then k=repo; elif [ "$1" = run ]; then k=log; elif [ "$1 $2" = "pr list" ]; then case "$*" in *"--state merged"*) k=merged ;; esac; fi',
      'if [ "$1" = api ]; then case "$2" in */annotations\\?*|*/annotations) k=annotations ;; */check-runs\\?*|*/check-runs) k=checks ;; */status\\?*|*/status) k=status ;; */rules/branches/*) k=rules ;; */actions/runs\\?*) k=runs ;; */compare/*) k=compare ;; esac; fi',
      // The comments read is told from the read of the draft releases by its query's text, which alone reads review threads.
      // The reviews read of a merge, the read of its message and the read of an issue a build waits for are each told by its query's name, which no other query holds.
      `if [ "$1 $2" = "api graphql" ]; then case "$*" in *reviewThreads*) k=${COMMENTS_CALL} ;; *"query MergeReviews("*) k=reviews ;; *"query MergeMessage("*) k=message ;; *"query IssueDone("*) k=${ISSUE_CALL} ;; esac; fi`,
      // `answer` makes a kind's answer stand as a folder of its parts, which nothing writes into again, and moves the link `answer-<kind>` to it in one step, so a call reads the link once and takes one whole answer.
      'a="$d/answer-$k"',
      // The watch calls gh for several pull requests at once, so a call takes its number under a lock, and the count, renamed into place whole, names it once its arguments, its body and its answer are noted. A call fails once this stand-in is gone, with the folder of a case that ended while the call waited.
      // A daemon's close ends the calls under way, the comments read it starts after a read among them, with SIGTERM to each call's process group, and each step's trap does only what holds at that step. Before the call holds the lock, its trap only notes the end, since a trap that let the lock go would remove the lock of the call that holds it. The `mkdir` runs with the signal ignored, so no signal ends it once it runs: a subshell the signal ends before its `mkdir` ran made no lock, and the noted end then ends the call with 143, holding nothing.
      'ended=""; trap ended=1 TERM',
      'until (trap "" TERM; exec mkdir "$d/lock" 2>/dev/null); do [ -z "$ended" ] || exit 143; [ -e "$0" ] || exit 1; sleep 0.01; done',
      // Until its count, a call holds the lock and is counted by no one, so an ended call takes back its body, its held process id and the held mark it took, which the next call of the same number would take, and lets the lock go, or every later call would wait for it. A call ended between its `mkdir` and this trap holds nothing else, and lets the lock go.
      'n=""; taken=""',
      'trap \'rm -f "$d/body-$n" "$d/held-$n" ${taken:+"$taken"}; rmdir "$d/lock"; exit 143\' TERM',
      '[ -z "$ended" ] || { rmdir "$d/lock"; exit 143; }',
      // The shell reads the count itself. The close's signal would end a `cat` of it too, and the number would then be 1, a counted call's, so the trap reads an `n` that is empty or the call's own.
      'c=0; if [ -e "$d/count" ]; then read -r c < "$d/count"; fi',
      'n=$((c + 1))',
      'printf \'%s\\n\' "$@" > "$d/call-$n"',
      'printf \'%s %s\' "$GH_PROMPT_DISABLED" "$NO_COLOR" > "$d/env-$n"',
      // A call takes its body and its answer before the count lets the case see the call, so an answer the case sets once the count lists the call is for the calls after it. One call takes a held answer, and notes its process id.
      'prev=""',
      'for arg in "$@"; do if [ "$prev" = "--body-file" ]; then cat "$arg" > "$d/body-$n"; fi; prev=$arg; done',
      'r="$d/$(readlink "$a" 2>/dev/null || echo none)"',
      'if [ -e "$r/held" ] && [ ! -e "$r/held-taken" ]; then taken="$r/held-taken"; touch "$taken"; echo $$ > "$d/held-$n"; fi',
      // The case reads the count without the lock (`GhStandIn#calls`), so the call writes its number to a file of its own and the rename publishes it whole: a write over the count would leave it empty between its truncation and its number, and the case would read no call (#1574). A call ended before the rename leaves the file of its own to the next call's write, and no count names it.
      'echo "$n" > "$d/count.new"',
      // From the count's rename on, the call's notes are a counted call's and stay, and once its `rmdir` has let the lock go another call may hold the lock, so the trap only notes the end, and the call ends with 143 once it has let the lock go. The `mv` and the `rmdir` each ignore the signal, so the signal cannot end either once it runs: a subshell the signal ends, with a code past 128, ended before its command ran, and the call renames the count, or lets the lock go, again.
      'trap ended=1 TERM',
      'while (trap "" TERM; exec mv -f "$d/count.new" "$d/count"); [ $? -gt 128 ]; do :; done',
      'while (trap "" TERM; exec rmdir "$d/lock"); [ $? -gt 128 ]; do :; done',
      "trap - TERM",
      '[ -z "$ended" ] || exit 143',
      'case "$1 $2" in "pr list"|"pr create"|"pr edit"|"pr view"|"pr merge"|"repo view"|"api graphql"|"run view") ;; "api "*) case "$k" in checks|annotations|status|rules|runs|compare) ;; *) exit 97 ;; esac ;; *) exit 97 ;; esac',
      // A held call takes the release, and also ends its wait once this stand-in is gone, with the temporary folder of a case that failed before its release. It then takes the answer as it stands at its release.
      // Before its wait it notes that it waits (`GhStandIn#waits`): the trap above is gone, so a signal that reaches the call from here on ends it by the signal's own action and no exit code, as it ends a gh that sets no trap.
      'if [ -e "$d/held-$n" ]; then : > "$d/waits-$n"; while [ ! -e "$d/released-$k" ] && [ -e "$0" ]; do sleep 0.02; done; rm -f "$d/released-$k"; r="$d/$(readlink "$a" 2>/dev/null || echo none)"; fi',
      'if [ -e "$r/stubborn" ]; then trap "" TERM; exec sleep 30; fi',
      `if [ -e "$r/hangs" ]; then exec sleep ${String(HANG_MS / 1000)}; fi`,
      'if [ -e "$r/seconds" ]; then sleep "$(cat "$r/seconds")"; fi',
      'if [ -e "$r/err" ]; then cat "$r/err" >&2; fi',
      'if [ -e "$r/out" ]; then cat "$r/out"',
      'elif [ "$k" = graphql ]; then echo \'{"data":{"repository":{"viewerPermission":"READ","releases":{"nodes":[]}}}}\'',
      `elif [ "$k" = ${COMMENTS_CALL} ]; then echo '${NO_WRITING}'`,
      `elif [ "$k" = reviews ]; then echo '${NO_REVIEWS}'`,
      `elif [ "$k" = message ]; then echo '${messageAnswer()}'`,
      `elif [ "$k" = ${ISSUE_CALL} ]; then echo '${OPEN_ISSUE}'`,
      'elif [ "$k" = list ] || [ "$k" = merged ] || [ "$k" = annotations ]; then echo "[]"',
      `elif [ "$k" = checks ]; then echo '{"total_count":0,"check_runs":[]}'`,
      `elif [ "$k" = status ]; then echo '{"state":"pending","statuses":[]}'`,
      `elif [ "$k" = rules ]; then echo "[]"`,
      `elif [ "$k" = runs ]; then echo '{"total_count":0,"workflow_runs":[]}'`,
      `elif [ "$k" = compare ]; then echo '{"behind_by":0}'`,
      'elif [ "$k" = log ]; then :',
      // Whose head a read of a pull request answers: the branch's that `pr create` opened it of, or the worktree's that the case told, or that was the only work item's at the first read of a number nobody told, which is its from then on; and once that is gone the head it last had, as GitHub keeps it.
      'elif [ "$k" = view ]; then number=${3##*/}; w=""; b=""; h=""; if [ -e "$d/of-$number" ]; then read -r w < "$d/of-$number"; elif [ -e "$d/opened" ]; then b=$(sed -n "${number}p" "$d/opened"); fi',
      `  if [ -z "$w$b" ]; then w=$(git worktree list --porcelain | awk '${ONLY_WORKTREE}'); [ -z "$w" ] || echo "$w" > "$d/of-$number"; fi`,
      '  if [ -d "$w" ]; then h=$(git -C "$w" rev-parse HEAD); elif [ -n "$b" ]; then h=$(git rev-parse --verify --quiet "refs/heads/$b"); fi',
      '  if [ -n "$h" ]; then echo "$h" > "$d/head-$number"; elif [ -e "$d/head-$number" ]; then read -r h < "$d/head-$number"; fi',
      '  [ -n "$h" ] || [ -e "$r/exit" ] || not_told "$3"',
      `  printf '${view}\\n' "$number" "$3" "$h"`,
      'elif [ "$k" = merge ]; then :',
      `elif [ "$k" = repo ]; then echo '{"defaultBranchRef":{"name":"main"},"squashMergeAllowed":true,"mergeCommitAllowed":true,"rebaseMergeAllowed":true,"viewerDefaultMergeMethod":"SQUASH"}'`,
      // The pull requests it opens are numbered from 1 in the order of their branches, each on a line of `opened`, which stays empty for a number that is a told pull request's.
      'elif [ "$k" = create ]; then number=1; prev=""; for arg in "$@"; do if [ "$prev" = "--head" ]; then grep -qxF -e "$arg" "$d/opened" 2>/dev/null || { while [ -e "$d/of-$(($(cat "$d/opened" 2>/dev/null | wc -l) + 1))" ]; do echo >> "$d/opened"; done; echo "$arg" >> "$d/opened"; }; number=$(grep -nxF -e "$arg" "$d/opened" | cut -d: -f1); fi; prev=$arg; done',
      `  echo "${PULL_REQUESTS}$number"`,
      `else echo '${PULL_REQUEST_URL}'`,
      "fi",
      'exit "$(cat "$r/exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
}

/** How many answers `GhStandIn#answer` has made in this process, which names the folder of each. */
let answers = 0;

/** The stand-in for `gh` that `writeGhStandIn` made in the folder, whose calls the case's cleanup checks. */
function ghStandInAt(folder: string, cleanups: Cleanups): GhStandIn {
  const script = join(folder, "gh");
  const count = (): number => (existsSync(join(folder, "count")) ? Number(readFileSync(join(folder, "count"), "utf8").trim()) : 0);
  // The built app's daemon reads each repository's draft releases through the call of `DRAFTS_ARGS` (`src/daemon/draft-releases.ts`), which no case of the calls below asks of it, so the calls the cases read leave it out; the stand-in answers it with a repository that holds no release.
  const raw = (): string[][] => Array.from({ length: count() }, (_, index) => readFileSync(join(folder, `call-${String(index + 1)}`), "utf8").replace(/\n$/u, "").split("\n"));
  // Each call that `calls` leaves in with its number, counted from 1, from one reading of the folder: `environments` and `bodies` list the calls `calls` lists, in its order.
  // Of the read of the draft releases only the one call is left out: any other call of `gh api graphql`, a mutation among them, is a call the case's guard reads.
  const isDraftsRead = (args: readonly string[]): boolean => args.length === DRAFTS_ARGS.length && args.every((arg, index) => arg === DRAFTS_ARGS[index]);
  const listed = (): { args: string[]; number: number }[] => raw().flatMap((args, index) => (isDraftsRead(args) || isCommentsRead(args) || isIssueRead(args) || callKind(args) === "runs" ? [] : [{ args, number: index + 1 }]));
  const asked = (): number[] => listed().map(({ number }) => number);
  const noted = (): string[][] => listed().map(({ args }) => args);
  const calls = (): string[][] => {
    const all = noted();
    nothingUntold(folder);
    const other = all.find((args) => callKind(args) === null);
    if (other !== undefined) throw new Error(`gh was called with ${other.join(" ")}, which is none of pr list, pr create, pr edit, pr view, pr merge, repo view, run view, the gh api of a commit's check runs or statuses or of a check run's annotations, the gh api of a branch's rules or of a commit's comparison with a branch, and the gh api graphql of a pull request's reviews or of a merge's message`);
    return all;
  };
  cleanups.push(() => void calls());
  return {
    gh: [script],
    calls,
    everyCall: raw,
    commentReads: () => raw().filter(isCommentsRead),
    issueReads: () => raw().filter(isIssueRead),
    runReads: () => raw().filter((args) => callKind(args) === "runs"),
    environments: () => asked().map((number) => readFileSync(join(folder, `env-${String(number)}`), "utf8")),
    bodies: () => asked().map((number) => (existsSync(join(folder, `body-${String(number)}`)) ? readFileSync(join(folder, `body-${String(number)}`), "utf8") : null)),
    answer: (call, answer) => {
      // The parts stand in a folder of their own, and the link a call reads moves to it in one step, so a call takes all of this answer or all of the one before it.
      const version = `answer-${call}-${String(++answers)}`;
      const at = join(folder, version);
      mkdirSync(at);
      if (answer.out !== undefined) writeFileSync(join(at, "out"), answer.out);
      if (answer.err !== undefined) writeFileSync(join(at, "err"), answer.err);
      if (answer.seconds !== undefined) writeFileSync(join(at, "seconds"), String(answer.seconds));
      if (answer.exit !== undefined) writeFileSync(join(at, "exit"), String(answer.exit));
      if (answer.hangs === true) writeFileSync(join(at, "hangs"), "");
      if (answer.stubborn === true) writeFileSync(join(at, "stubborn"), "");
      if (answer.held === true) {
        rmSync(join(folder, `released-${call}`), { force: true });
        writeFileSync(join(at, "held"), "");
      }
      const link = join(folder, `answer-${call}`);
      rmSync(`${link}.new`, { force: true });
      symlinkSync(version, `${link}.new`);
      renameSync(`${link}.new`, link);
    },
    pullRequestOf: (number, worktree) => tellsPullRequestOf(folder, number, worktree),
    release: (call) => writeFileSync(join(folder, `released-${call}`), ""),
    // A call's notes are read by the number the count gives it, and only once the count names it: the call writes `held-<n>` with a truncating write before its count's rename, so a read before then can find it empty, or name a call `calls` does not list yet (#1574). A number the count names no call at reads as no call.
    heldBy: (call) => {
      const number = asked()[call - 1];
      if (number === undefined) return null;
      const held = join(folder, `held-${String(number)}`);
      return existsSync(held) ? Number(readFileSync(held, "utf8").trim()) : null;
    },
    waits: (call) => {
      const number = asked()[call - 1];
      return number !== undefined && existsSync(join(folder, `waits-${String(number)}`));
    },
  };
}

/** Makes a bare repository in the folder `base` and adds it to the repository as the remote of the name given, `origin` where none is. Gives the bare repository's folder. */
export function bareRemote(base: string, repo: string, name = "origin"): string {
  const bare = join(base, `${name}.git`);
  git(base, "init", "--quiet", "--bare", bare);
  git(repo, "remote", "add", name, bare);
  return bare;
}

/**
 * A daemon on a temporary repository whose `main` holds the records root,
 * with one work item for each title, numbered from 1: its worktree is cut
 * from `main`, and its branch holds one commit after it, which adds
 * `feature.txt`. The work items stand in the run folder before the daemon
 * starts, so no pane is started for them. With `root: false` the repository
 * holds no records root. `gate` is the broad gate command its `config.json`
 * names, `true` where none is given, and null for a `config.json` with no
 * such key. Once the work items stand, the repository gets a bare
 * repository as its remote `origin`, and the daemon is given a stand-in for
 * `gh` (`ghStandIn`), so a chain that ends cleared pushes there and opens its
 * pull request at the stand-in. With `apart: true` each title after the
 * first has a repository of its own, made the same way with a remote of its
 * own, and `made` is the first title's. With `linked: true` the daemon is
 * given each worktree by a link beside its repository's folder, as a person
 * may give a folder, while git names it by its real path. With
 * `branchless: true` each work item has no branch yet: its worktree's `HEAD`
 * is detached at its commit, as a creation with no branch picked leaves it, a
 * tag `held-<id>` holds the commit, so no read takes it for a commit made in
 * the worktree and makes the work item's branch, and the store the daemon
 * reads holds no branch for it. Without it each work item's branch is the one
 * Owlery makes at a first commit or a rename (`branchedWorktree`), made
 * before the commit.
 *
 * `world` names a world of `standingWorld` or `stageWorld` that the case's
 * file or group built once (`worlds.ts#world`): the daemon then starts on a
 * copy of it, which the titles name, and no option of the build is given.
 * On a copy, `gateCommand` is the broad gate's command the case gives: the
 * world's `config.json` names `GATE_GIVEN` under `Broad gate`, which runs the
 * text the environment variable `GATE_GIVEN_VARIABLE` holds, and the daemon
 * is given that variable in its `gateEnv`, beside the environment the case
 * gives or the suite's `PATH` where it gives none. The copy gains no commit
 * and no change, so it stays at its world's stage, and the chain's stage
 * lists the world's command, `GATE_GIVEN`, as the one `config.json` holds. A
 * case that builds its own world gives its command as `gate`.
 *
 * `request` is the request each work item of the world stands in, as one
 * hand-over of issues makes, and none where it is absent. The daemon's chain
 * then writes the questions of the batch for a work item whose head holds an
 * `issue.md`.
 *
 * `readyMs` bounds the wait for the daemon's `ready`, `state-bound.mjs#STATE_MS`
 * where none is given.
 */
export async function standing(cleanups: Cleanups, titles: string[], options: Partial<DaemonOptions> & BuildOptions & { world?: { copy(cleanups: Cleanups): Promise<StandingWorld> }; gateCommand?: string; readyMs?: number; request?: number } = {}) {
  const { root, gate, apart, linked, branchless, bound, route, world: from, gateCommand, readyMs, request, ...daemonOptions } = options;
  const building: BuildOptions = { root, gate, apart, linked, branchless, bound, route };
  let built: StandingWorld;
  if (from === undefined) {
    if (gateCommand !== undefined) throw new Error("A case that builds its own world gives its broad gate's command as `gate`, which its config.json then names, and `gateCommand` only on a copy of a world.");
    built = await standingWorld(titles, building);
    cleanups.push(() => removeFolder(built.base));
  } else {
    const given = Object.entries(building).filter(([, value]) => value !== undefined);
    if (given.length > 0) throw new Error(`A case that takes a copy of a world gives none of the world's build, and this one gives ${given.map(([key]) => key).join(", ")}.`);
    built = await from.copy(cleanups);
    if (JSON.stringify(built.workItems.map(({ title }) => title)) !== JSON.stringify(titles)) throw new Error(`The world holds the work items ${JSON.stringify(built.workItems.map(({ title }) => title))}, and the case names ${JSON.stringify(titles)}.`);
    if (gateCommand !== undefined) {
      const named = built.workItems.map(({ worktree }) => (JSON.parse(readFileSync(join(worktree, "agentory", "config.json"), "utf8")) as Record<string, unknown>)["Broad gate"]);
      const other = named.find((command) => command !== GATE_GIVEN);
      if (other !== undefined) throw new Error(`A case gives its broad gate's command on a copy of a world whose config.json names ${JSON.stringify(GATE_GIVEN)} under "Broad gate", and this world's names ${JSON.stringify(other)}: build it with \`gate: GATE_GIVEN\`.`);
    }
  }
  const { runDir, workItems, remote } = built;
  if (request !== undefined) writeStore(runDir, built.made.repo, workItems.map((item) => ({ ...item, request })));
  const made = { ...built.made, remove: () => removeFolder(built.base) };
  const gh = ghStandInAt(built.gh, cleanups);
  const start = async (more: Partial<DaemonOptions> = {}) => {
    // A case that names `gateEnv` as undefined has the daemon read the login shell's environment (`DaemonOptions.gateEnv`), and a command it gives on a copy has no environment to reach the gate through.
    const gateEnv = "gateEnv" in more ? more.gateEnv : "gateEnv" in daemonOptions ? daemonOptions.gateEnv : { PATH: process.env.PATH ?? "/usr/bin:/bin" };
    if (gateCommand !== undefined && gateEnv === undefined) throw new Error("A case that gives its broad gate's command on a copy gives the gate an environment, which the command reaches the gate through, and this one names none.");
    const d = new Daemon({
      token: TOKEN,
      paneKinds: PANE_KINDS,
      roleAdapter: fakeAdapter(),
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }),
      runDir,
      worktreesRoot: made.root,
      now: () => NOW,
      version: VERSION,
      gh: gh.gh,
      ...daemonOptions,
      ...more,
      gateEnv: gateCommand === undefined ? gateEnv : { ...gateEnv, [GATE_GIVEN_VARIABLE]: gateCommand },
    });
    const port = await d.listen(0);
    cleanups.push(() => d.close());
    return { d, url: `ws://127.0.0.1:${port}` };
  };
  const { d, url } = await start();
  const c = await client({ url, d }, cleanups);
  await c.message("ready", () => true, readyMs);
  return { made, runDir, d, url, c, workItems, start, remote, gh };
}

/** The environment variable that holds the broad gate's command a case gives the daemon it starts on a copy of a world (`standing`'s `gateCommand`). */
export const GATE_GIVEN_VARIABLE = "OWLERY_CASE_GATE";

/** The broad gate's command of a world whose cases give their own on a copy: it runs the text `GATE_GIVEN_VARIABLE` holds in the gate's environment, in the gate's own shell, and `true` where the variable holds none. */
export const GATE_GIVEN = `eval "\${${GATE_GIVEN_VARIABLE}:-true}"`;

/** The options of what `standing` builds before its daemon starts. `bound` is the `lines` of the `Small change` key its `config.json` sets, `WORLD_BOUND` where none is given, and null for a config that sets no such key, which reads the defaults. `keys` are further keys its `config.json` sets, after the others. `route` is the person's answer on the route of each work item, which its worktree then holds in a routing the way the daemon commits one at a chain's start, so the chain started on it makes no such commit and ends where that route ends; where none is given, the chain's start writes the routing, whose route is the whole chain up to the pull request. */
export interface BuildOptions {
  root?: boolean;
  gate?: string | null;
  apart?: boolean;
  linked?: boolean;
  branchless?: boolean;
  bound?: number | null;
  keys?: Record<string, unknown>;
  route?: RouteAnswer;
}

/** Commits the routing of the route given in a worktree, in the directory, the subject and the trailer `stages-before-build.ts#declaredDirectory` commits one with at a chain's start. */
function declareRoute(worktree: string, branch: string, route: RouteAnswer): void {
  const name = `${String(Math.floor(NOW / 1000))}-${branch.slice(branch.lastIndexOf("/") + 1)}`;
  write(worktree, `agentory/threads/${name}/routing.md`, routingText(name, branch, TODAY, null, route));
  commitAll(worktree, `chore: declare the work item's routing\n\nAICD-Routing: ${name}`);
}

/** What `standingWorld` builds: everything under one temporary folder, `base`, and the folder of the stand-in for `gh`, which no call has reached. */
export type StandingWorld = Awaited<ReturnType<typeof standingWorld>>;

/**
 * Builds what `standing` starts its daemon on, by the options it gives the
 * build, with no daemon: the repositories, the work items' worktrees and the
 * run folder that lists them, the remotes and the stand-in for `gh`, all
 * under the first repository's temporary folder, so a world of it is that
 * folder (`worlds.ts#world`). A repository of `apart: true` stands in a
 * folder of its own inside it. It removes what it made where it throws.
 */
export async function standingWorld(titles: string[], options: BuildOptions = {}) {
  const { root = true, gate = "true", apart = false, linked = false, branchless = false, bound = WORLD_BOUND, keys = {}, route } = options;
  if (branchless && route !== undefined) throw new Error("A routing names its work item's branch, and a world with `branchless` has none.");
  let base: string | undefined;
  try {
    const repository = (at?: string): { base: string; repo: string; root: string } => {
      const made = temporaryRepository();
      // Moved before any worktree names it, so every path the world holds stands under the first repository's folder.
      if (at !== undefined) renameSync(made.base, at);
      const place = at === undefined ? { base: made.base, repo: made.repo, root: made.root } : { base: at, repo: join(at, basename(made.repo)), root: join(at, basename(made.root)) };
      if (root) {
        write(place.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
        write(place.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", ...(gate === null ? {} : { "Broad gate": gate }), ...smallChangeKey(bound), ...keys }, null, 2)}\n`);
        commitAll(place.repo, "chore: add the place for work records");
      }
      return place;
    };
    const made = repository();
    base = made.base;
    const runDir = join(made.base, "run");
    mkdirSync(runDir);
    const workItems = [];
    for (const [index, title] of titles.entries()) {
      const own = apart && index > 0 ? repository(join(made.base, `apart-${String(index + 1)}`)) : made;
      const place = branchless ? await createWorktree({ folder: own.repo, title, root: own.root }) : await branchedWorktree({ folder: own.repo, title, root: own.root });
      write(place.worktree, "feature.txt", "A greeting\n");
      commitAll(place.worktree, "feat: greet");
      if (route !== undefined && place.branch !== null) declareRoute(place.worktree, place.branch, route);
      const link = join(own.base, `linked-${String(index + 1)}`);
      if (linked) symlinkSync(place.worktree, link);
      // The tag keeps a read from making the branch of a work item with no branch yet at its commit.
      if (branchless) git(place.worktree, "tag", `held-${String(index + 1)}`);
      workItems.push({ id: index + 1, title, createdAt: 1, ...place, worktree: linked ? link : place.worktree });
      if (own !== made) bareRemote(own.base, own.repo);
    }
    if (branchless) writeStore(runDir, made.repo, workItems);
    else writeFileSync(join(runDir, "work-items.json"), JSON.stringify(workItems));
    const remote = bareRemote(made.base, made.repo);
    const gh = join(made.base, "gh");
    writeGhStandIn(gh);
    return { base: made.base, made, runDir, workItems, remote, gh };
  } catch (error) {
    if (base !== undefined) removeFolder(base);
    throw error;
  }
}

/** The stages a world of a work item's chain stands at, `stageWorld`'s. */
export type Stage = "built" | "settled" | "gated" | "cleared";

/** The subject of the last commit of each worktree of a world at the stage. */
const STAGE_SUBJECTS: Record<Exclude<Stage, "built">, string> = { settled: "chore: record review round 1", gated: "chore: record the broad gate's run", cleared: "chore: record the inspector's verdict" };

/**
 * The world `standingWorld` builds, with one work item for each title, at a
 * stage of its chain. `built` is that world. `settled` also holds
 * the routing and round 1's record, with no finding. `gated` also holds the
 * broad gate's run on round 1's commit, and `cleared` the inspector's cleared
 * verdict on that commit. The records are the ones the daemon's own chain
 * writes, on the fake adapter with the proofer that finds nothing, which the
 * build runs once and stops at the stage: at the gate, which waits for the
 * machine's turn the build holds while it stops the gate; at the inspection,
 * whose inspector answers with no section; or at the pull request stage,
 * which finds no `gh` on its `PATH`, before anything is pushed. Under a
 * `route` of `building` that ends at the branch, the chain of a `cleared`
 * world rests at the inspector's verdict, and where that route is the review
 * alone, the chain of a `settled` one rests at round 1's record, with no gate
 * to stop. The run folder then holds what `standingWorld` wrote and nothing
 * else, so a case's daemon starts with no chain and no ledger, and reads the
 * chain's place from the records. It throws where a worktree's last commit is
 * not the stage's or a worktree holds a change. `building` is what
 * `standingWorld` is given, a broad gate that passes on the build's run among it.
 */
export async function stageWorld(stage: Stage, titles = ["Cleared work"], building: BuildOptions = {}): Promise<StandingWorld> {
  const built = await standingWorld(titles, building);
  try {
    if (stage === "built") return built;
    const kept = new Map(readdirSync(built.runDir).map((name) => [name, readFileSync(join(built.runDir, name))]));
    const cleanups: Cleanups = [];
    const reviewAlone = building.route?.route === "review";
    /** Whether the chain ends by itself at the stage or before it, where its route ends. */
    const rests = reviewAlone || (stage === "cleared" && building.route?.destination === "stop");
    try {
      const d = new Daemon({
        token: TOKEN,
        paneKinds: PANE_KINDS,
        roleAdapter: roles({ proofer: clean, ...(stage === "gated" ? { inspector: () => "" } : {}) }),
        commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }),
        runDir: built.runDir,
        worktreesRoot: built.made.root,
        now: () => NOW,
        version: VERSION,
        // No `gh` stands on this PATH, so the pull request stage stops before it pushes.
        gateEnv: { PATH: "/bin" },
      });
      const port = await d.listen(0);
      cleanups.push(() => d.close());
      const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, cleanups);
      await c.message("ready");
      const turn = stage === "settled" && !rests ? await d.turnGiver().ask({ folder: built.base, name: "the build of a world", place: "build", alone: false }).turn : undefined;
      for (const [index, { id }] of built.workItems.entries()) {
        const started = await c.startChain(id);
        if (started !== "done") throw new Error(`The chain of the world's work item ${String(id)} did not start: ${started}`);
        if (turn !== undefined) {
          await c.until(() => (c.workItem(id)?.chain?.stages.at(-1)?.gate?.waits === true ? true : undefined));
          await c.asked({ type: "stopGate", requestId: index + 1, workItemId: id });
        }
        await c.chain(id, rests ? "rested" : "stopped");
      }
      turn?.end();
    } finally {
      for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    }
    for (const { id, worktree } of built.workItems) {
      const subject = git(worktree, "log", "-1", "--format=%s").trim();
      if (subject !== STAGE_SUBJECTS[stage] || git(worktree, "status", "--porcelain") !== "") throw new Error(`The world's work item ${String(id)} stands at the commit "${subject}" with the changes ${JSON.stringify(git(worktree, "status", "--porcelain"))}, and a world at the stage ${stage} stands at "${STAGE_SUBJECTS[stage]}" with none.`);
    }
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    for (const [name, bytes] of kept) writeFileSync(join(built.runDir, name), bytes);
    return built;
  } catch (error) {
    removeFolder(built.base);
    throw error;
  }
}
