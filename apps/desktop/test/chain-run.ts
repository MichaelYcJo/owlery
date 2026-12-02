// What the cases of a work item's chain share: a daemon on a temporary
// repository with the records root, a client, the round records a fake
// proofer answers with, the fix a fake crafter makes, the blocks a fake
// orchestrator answers with and the section a fake inspector answers with, the
// records of a cleared chain a case commits itself, and a work item parked on
// a question, which a built-app case stores and answers so that the built
// daemon resumes its chain and launches a stand-in for the CLI. No case
// starts an agent: every stage of the daemon this file starts runs on the
// fake adapter. The repository's broad gate is a stand-in command the
// case names, `true` where it names none, and it runs with the suite's own
// `PATH`, so no case runs a repository's check or asks a login shell. The
// repository's remote is a bare repository in the case's temporary folder,
// and `gh` is a stand-in the case makes (`test/stand-ins.ts`), so no case
// reaches GitHub.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import WebSocket from "ws";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeAdapterOptions, fakeAdapter } from "../src/daemon/adapters/fake";
import { PARKED_SAYS } from "../src/daemon/chain/says";
import { type RouteAnswer, routingText } from "../src/daemon/chain/routing";
import type { RoundStanding } from "../src/daemon/chain/step";
import { readRoundRecord } from "../src/daemon/round-record";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { readDecisionRecord, withNoBatch, withQuestion } from "../src/daemon/decision-record-text";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { MARKER } from "../src/shared/protocol-repository";
import { gateText, inspectionText } from "../src/daemon/inspection-records";
import { createWorktree } from "../src/daemon/worktrees";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import type { LedgerEntry } from "../src/shared/protocol-ledger";
import type { RoleStage } from "../src/shared/protocol-roles";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { removeFolder } from "./remove-folder";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

/** The token the cases' daemons take. */
export const TOKEN = "t".repeat(64);

/** The daemon's clock in the cases: a directory the daemon makes is named `1795388700-<slug>`. */
export const NOW = 1_795_388_700_000;

/** The day of the daemon's clock in the cases, as the machine's own time zone has it, which a routing the daemon writes is answered on. */
export const TODAY = ((at: Date): string => `${String(at.getFullYear())}-${String(at.getMonth() + 1).padStart(2, "0")}-${String(at.getDate()).padStart(2, "0")}`)(new Date(NOW));

/** The name of the directory the daemon makes for the work item `Cleared work` at the cases' clock. */
export const NAME = "1795388700-cleared-work";

/** That work item's directory, from the worktree's top. */
export const DIRECTORY = `agentory/threads/${NAME}`;

/** The trailer each commit of the daemon's in that work item carries. */
export const TRAILER = `IADD-Routing: ${NAME}`;

/** The heading of the record of a round of that work item. */
export const HEADING = (round: number): string => `# Review round ${String(round)}: ${NAME}`;

/** Two commits no repository of a case holds. */
export const A = "a".repeat(40);
export const B = "b".repeat(40);

/** The version the cases' daemons are given, which a verdict block's `rules:` line names. */
export const VERSION = "0.0.2";

/** How long a case waits for a chain to come to a state: a chain is some tens of git commands, and the suite runs beside others. */
const WAIT_MS = 20_000;

export type Cleanups = (() => Promise<void> | void)[];

/** A client that keeps every message it receives. `at` is the daemon's address, or the address with the daemon itself, which a case that starts a chain through the client gives. */
/** Waits until the find gives something, outside any client's messages. */
export async function until<T>(find: () => T | undefined, ms = WAIT_MS): Promise<T> {
  const end = Date.now() + ms;
  for (;;) {
    const found = find();
    if (found !== undefined) return found;
    if (Date.now() > end) throw new Error("timed out");
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

export async function client(at: string | { url: string; d: Daemon }, cleanups: Cleanups) {
  const { url, d } = typeof at === "string" ? { url: at, d: undefined } : at;
  const socket = new WebSocket(url);
  const messages: ServerMessage[] = [];
  socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
  await new Promise<void>((resolve, reject) => {
    socket.once("open", () => resolve());
    socket.once("error", reject);
  });
  socket.send(JSON.stringify({ type: "hello", token: TOKEN }));
  cleanups.push(() => socket.close());
  const until = async <T>(find: () => T | undefined, ms = WAIT_MS): Promise<T> => {
    const end = Date.now() + ms;
    for (;;) {
      const found = find();
      if (found !== undefined) return found;
      if (Date.now() > end) throw new Error(`timed out; got ${JSON.stringify(messages.filter((m) => m.type !== "headless")).slice(-3000)}`);
      await new Promise((r) => setTimeout(r, 20));
    }
  };
  /** The work item as the newest `inbox` or `ready` lists it. */
  const workItem = (id: number): WorkItem | undefined => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (message?.type === "inbox" || message?.type === "ready") return [...message.workItems, ...message.archived].find((item) => item.id === id);
    }
    return undefined;
  };
  return {
    socket,
    messages,
    send: (message: object) => socket.send(JSON.stringify(message)),
    until,
    workItem,
    message: <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true) =>
      until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>))),
    /** The work item's chain once it is in the state, as the newest lists carry it. */
    chain: (id: number, state: Chain["state"]) =>
      until(() => {
        const chain = workItem(id)?.chain;
        return chain?.state === state ? chain : undefined;
      }),
    /** The first message that answers a request: the one the daemon sends with the request's id. */
    asked: async (message: Extract<ClientMessage, { requestId: number }>): Promise<Extract<ServerMessage, { requestId: number }>> => {
      socket.send(JSON.stringify(message));
      return until(() => messages.find((m): m is Extract<ServerMessage, { requestId: number }> => "requestId" in m && m.requestId === message.requestId));
    },
    /** Starts the work item's chain at the daemon, as a person's word does (`Daemon#startChain`): `done` once it has started and this client holds the lists the start sent, which carry the chain as running, or the sentence the daemon refused the start with. No client message starts a chain, so the case holds the daemon. The call returns in the case's own process before the socket delivers those lists, and a list sent before the start may still arrive after it, so the client waits for the start's own. */
    startChain: async (id: number): Promise<string> => {
      if (d === undefined) throw new Error("this client was given no daemon to start a chain at");
      const from = messages.length;
      try {
        await d.startChain(id, true);
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
      await until(() => (messages.slice(Math.min(from, messages.length)).some((m) => m.type === "inbox" && [...m.workItems, ...m.archived].find((item) => item.id === id)?.chain?.state === "running") ? true : undefined));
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
 * With `held`, the next call of the kind notes its call and its process id
 * (`GhStandIn#heldBy`), then waits until
 * the case's `release` of that kind, and then answers as the kind's answer
 * says at that moment. A release lets one held call go.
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

/** The calls Owlery makes of `gh`, each named as the stand-in keys its answer: a `pr` subcommand, and `repo` for `gh repo view`. */
export const GH_CALLS = ["list", "create", "edit", "view", "merge", "repo"] as const;

/** A stand-in for the person's `gh`, as `ghStandIn` makes one. */
export interface GhStandIn {
  /** The command a daemon's `gh` option names. */
  gh: [string];
  /** Each call's arguments, in the order the calls came. It throws where a call was none of `pr list`, `pr create`, `pr edit`, `pr view`, `pr merge` and `repo view`. */
  calls: () => string[][];
  /** The text of the file each call's `--body-file` named, read when the call came, and null for a call that named none. */
  bodies: () => (string | null)[];
  /** The values of `GH_PROMPT_DISABLED` and `NO_COLOR` each call ran with, joined by a space. */
  environments: () => string[];
  /** Has every later call of the kind answer so. */
  answer: (call: (typeof GH_CALLS)[number], answer: GhAnswer) => void;
  /** Lets the call of the kind that a `held` answer holds go on, or the next one to be held where none is held yet. */
  release: (call: (typeof GH_CALLS)[number]) => void;
  /** The process id of the call of this number, counted from 1 as `calls` lists them, where a `held` answer held it, and null where none held it. */
  heldBy: (call: number) => number | null;
}

/** The address the stand-in for `gh` gives the pull request it opens or views where the case set no answer. */
export const PULL_REQUEST_URL = "https://github.com/owner/project/pull/1";

/**
 * A stand-in for the person's `gh`, in a folder under `base`: a stand-in
 * (`test/stand-ins.ts`) that notes each call's arguments and the text of the
 * file its `--body-file` names, and answers from the files `answer` writes,
 * a call that a `held` answer holds once the case releases it. Where the
 * case set no answer, `pr list` lists no pull request, `pr create` and `pr
 * edit` print the address `PULL_REQUEST_URL`, `pr view` answers that pull
 * request open into `main`, no draft, with the worktree's head as its head
 * and no check, `pr merge` prints nothing and exits with 0, and `repo view`
 * names `main` as the default branch and squash as the merge method. Owlery
 * merges a pull request only where `chain/pull-request.ts#mergeOwed` owes it,
 * so a case that delegates no merge sees no `pr merge`. A call that is none of
 * the six is answered with exit 97 and noted, and the case's cleanup then
 * fails: Owlery writes no review.
 */
export function ghStandIn(cleanups: Cleanups, base: string): GhStandIn {
  const folder = join(base, `gh-${String(cleanups.length)}`);
  writeGhStandIn(folder);
  return ghStandInAt(folder, cleanups);
}

/** Writes the stand-in for `gh` (`ghStandIn`) in a new folder, which no call has reached yet. */
function writeGhStandIn(folder: string): void {
  mkdirSync(folder);
  const script = join(folder, "gh");
  const view = `{"number":1,"url":"${PULL_REQUEST_URL}","state":"OPEN","isDraft":false,"headRefOid":"%s","baseRefName":"main","mergedAt":null,"statusCheckRollup":[]}`;
  standIn(
    script,
    [
      `d='${folder}'`,
      // A call's answer is keyed by its `pr` subcommand, and `gh repo view`'s by `repo`.
      'k=$2; if [ "$1" = repo ]; then k=repo; fi',
      'a="$d/answer-$k"',
      // The watch calls gh for several pull requests at once, so a call takes its number under a lock, and the count names it once its arguments are noted. A call fails once this stand-in is gone, with the folder of a case that ended while the call waited.
      'until mkdir "$d/lock" 2>/dev/null; do [ -e "$0" ] || exit 1; sleep 0.01; done',
      'n=$(($(cat "$d/count" 2>/dev/null || echo 0) + 1))',
      'printf \'%s\\n\' "$@" > "$d/call-$n"',
      'printf \'%s %s\' "$GH_PROMPT_DISABLED" "$NO_COLOR" > "$d/env-$n"',
      // One call takes a held answer, and notes its process id, before the count lets the case see the call.
      'if [ -e "$a.held" ]; then rm "$a.held"; echo $$ > "$d/held-$n"; fi',
      'echo "$n" > "$d/count"',
      'rmdir "$d/lock"',
      'prev=""',
      'for arg in "$@"; do if [ "$prev" = "--body-file" ]; then cat "$arg" > "$d/body-$n"; fi; prev=$arg; done',
      'case "$1 $2" in "pr list"|"pr create"|"pr edit"|"pr view"|"pr merge"|"repo view") ;; *) exit 97 ;; esac',
      // A held call takes the release, and also ends its wait once this stand-in is gone, with the temporary folder of a case that failed before its release.
      'if [ -e "$d/held-$n" ]; then while [ ! -e "$d/released-$k" ] && [ -e "$0" ]; do sleep 0.02; done; rm -f "$d/released-$k"; fi',
      'if [ -e "$a.stubborn" ]; then trap "" TERM; exec sleep 30; fi',
      'if [ -e "$a.hangs" ]; then exec sleep 30; fi',
      'if [ -e "$a.seconds" ]; then sleep "$(cat "$a.seconds")"; fi',
      'if [ -e "$a.err" ]; then cat "$a.err" >&2; fi',
      'if [ -e "$a.out" ]; then cat "$a.out"',
      'elif [ "$k" = list ]; then echo "[]"',
      `elif [ "$k" = view ]; then printf '${view}\\n' "$(git rev-parse HEAD)"`,
      'elif [ "$k" = merge ]; then :',
      `elif [ "$k" = repo ]; then echo '{"defaultBranchRef":{"name":"main"},"viewerDefaultMergeMethod":"SQUASH"}'`,
      `else echo '${PULL_REQUEST_URL}'`,
      "fi",
      'exit "$(cat "$a.exit" 2>/dev/null || echo 0)"',
    ].join("\n"),
  );
}

/** The stand-in for `gh` that `writeGhStandIn` made in the folder, whose calls the case's cleanup checks. */
function ghStandInAt(folder: string, cleanups: Cleanups): GhStandIn {
  const script = join(folder, "gh");
  const count = (): number => (existsSync(join(folder, "count")) ? Number(readFileSync(join(folder, "count"), "utf8").trim()) : 0);
  const noted = (): string[][] => Array.from({ length: count() }, (_, index) => readFileSync(join(folder, `call-${String(index + 1)}`), "utf8").replace(/\n$/u, "").split("\n"));
  const calls = (): string[][] => {
    const all = noted();
    const other = all.find(([group, call]) => (group === "repo" ? call !== "view" : group !== "pr" || call === "repo" || !(GH_CALLS as readonly string[]).includes(call ?? "")));
    if (other !== undefined) throw new Error(`gh was called with ${other.join(" ")}, which is none of pr list, pr create, pr edit, pr view, pr merge and repo view`);
    return all;
  };
  cleanups.push(() => void calls());
  return {
    gh: [script],
    calls,
    environments: () => Array.from({ length: count() }, (_, index) => readFileSync(join(folder, `env-${String(index + 1)}`), "utf8")),
    bodies: () => Array.from({ length: count() }, (_, index) => (existsSync(join(folder, `body-${String(index + 1)}`)) ? readFileSync(join(folder, `body-${String(index + 1)}`), "utf8") : null)),
    answer: (call, answer) => {
      const at = join(folder, `answer-${call}`);
      for (const end of ["out", "err", "seconds", "exit", "hangs", "stubborn", "held"]) rmSync(`${at}.${end}`, { force: true });
      if (answer.out !== undefined) writeFileSync(`${at}.out`, answer.out);
      if (answer.err !== undefined) writeFileSync(`${at}.err`, answer.err);
      if (answer.seconds !== undefined) writeFileSync(`${at}.seconds`, String(answer.seconds));
      if (answer.exit !== undefined) writeFileSync(`${at}.exit`, String(answer.exit));
      if (answer.hangs === true) writeFileSync(`${at}.hangs`, "");
      if (answer.stubborn === true) writeFileSync(`${at}.stubborn`, "");
      if (answer.held === true) {
        rmSync(join(folder, `released-${call}`), { force: true });
        writeFileSync(`${at}.held`, "");
      }
    },
    release: (call) => writeFileSync(join(folder, `released-${call}`), ""),
    heldBy: (call) => {
      const held = join(folder, `held-${String(call)}`);
      return existsSync(held) ? Number(readFileSync(held, "utf8").trim()) : null;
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

/** Writes a file in a folder, with the folders above it. */
export function write(folder: string, path: string, text: string): void {
  mkdirSync(dirname(join(folder, path)), { recursive: true });
  writeFileSync(join(folder, path), text);
}

/** Commits everything in the folder, and gives the commit. */
export function commitAll(folder: string, subject: string): string {
  git(folder, "add", "--all");
  git(folder, "commit", "--quiet", "-m", subject);
  return git(folder, "rev-parse", "HEAD").trim();
}

/** The commits of the folder's branch after `main`, the oldest first: each one's subject, the rest of its message, and the paths it changed. */
export function commitsAfterMain(folder: string): { subject: string; body: string; paths: string[] }[] {
  return git(folder, "log", "--reverse", "--format=%H", "main..HEAD")
    .split("\n")
    .filter((hash) => hash !== "")
    .map((hash) => ({
      subject: git(folder, "log", "-1", "--format=%s", hash).trim(),
      body: git(folder, "log", "-1", "--format=%b", hash).trim(),
      paths: git(folder, "show", "--name-only", "--format=", hash).trim().split("\n"),
    }));
}

export const head = (folder: string): string => git(folder, "rev-parse", "HEAD").trim();

/** What git says of the folder's changes, a line for each path. */
export const status = (folder: string): string[] => git(folder, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();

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
 */
export async function standing(cleanups: Cleanups, titles: string[], options: Partial<DaemonOptions> & BuildOptions & { world?: { copy(cleanups: Cleanups): Promise<StandingWorld> } } = {}) {
  const { root, gate, apart, linked, branchless, world: from, ...daemonOptions } = options;
  const building: BuildOptions = { root, gate, apart, linked, branchless };
  let built: StandingWorld;
  if (from === undefined) {
    built = await standingWorld(titles, building);
    cleanups.push(() => removeFolder(built.base));
  } else {
    const given = Object.entries(building).filter(([, value]) => value !== undefined);
    if (given.length > 0) throw new Error(`A case that takes a copy of a world gives none of the world's build, and this one gives ${given.map(([key]) => key).join(", ")}.`);
    built = await from.copy(cleanups);
    if (JSON.stringify(built.workItems.map(({ title }) => title)) !== JSON.stringify(titles)) throw new Error(`The world holds the work items ${JSON.stringify(built.workItems.map(({ title }) => title))}, and the case names ${JSON.stringify(titles)}.`);
  }
  const { runDir, workItems, remote } = built;
  const made = { ...built.made, remove: () => removeFolder(built.base) };
  const gh = ghStandInAt(built.gh, cleanups);
  const start = async (more: Partial<DaemonOptions> = {}) => {
    const d = new Daemon({
      token: TOKEN,
      paneKinds: PANE_KINDS,
      roleAdapter: fakeAdapter(),
      commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }),
      runDir,
      worktreesRoot: made.root,
      now: () => NOW,
      gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" },
      version: VERSION,
      gh: gh.gh,
      ...daemonOptions,
      ...more,
    });
    const port = await d.listen(0);
    cleanups.push(() => d.close());
    return { d, url: `ws://127.0.0.1:${port}` };
  };
  const { d, url } = await start();
  const c = await client({ url, d }, cleanups);
  await c.message("ready");
  return { made, runDir, d, url, c, workItems, start, remote, gh };
}

/** The options of what `standing` builds before its daemon starts. */
export interface BuildOptions {
  root?: boolean;
  gate?: string | null;
  apart?: boolean;
  linked?: boolean;
  branchless?: boolean;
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
  const { root = true, gate = "true", apart = false, linked = false, branchless = false } = options;
  let base: string | undefined;
  try {
    const repository = (at?: string): { base: string; repo: string; root: string } => {
      const made = temporaryRepository();
      // Moved before any worktree names it, so every path the world holds stands under the first repository's folder.
      if (at !== undefined) renameSync(made.base, at);
      const place = at === undefined ? { base: made.base, repo: made.repo, root: made.root } : { base: at, repo: join(at, basename(made.repo)), root: join(at, basename(made.root)) };
      if (root) {
        write(place.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
        write(place.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", ...(gate === null ? {} : { "Broad gate": gate }) }, null, 2)}\n`);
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
const STAGE_SUBJECTS: Record<Stage, string> = { built: "feat: greet", settled: "chore: record review round 1", gated: "chore: record the broad gate's run", cleared: "chore: record the inspector's verdict" };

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
 * which finds no `gh` on its `PATH`, before anything is pushed. The run
 * folder then holds what `standingWorld` wrote and nothing else, so a case's
 * daemon starts with no chain and no ledger, and reads the chain's place
 * from the records. It throws where a worktree's last commit is not the
 * stage's or a worktree holds a change. `building` is what `standingWorld`
 * is given, a broad gate that passes on the build's run among it.
 */
export async function stageWorld(stage: Stage, titles = ["Cleared work"], building: BuildOptions = {}): Promise<StandingWorld> {
  const built = await standingWorld(titles, building);
  try {
    if (stage === "built") return built;
    const kept = new Map(readdirSync(built.runDir).map((name) => [name, readFileSync(join(built.runDir, name))]));
    const cleanups: Cleanups = [];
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
      const turn = stage === "settled" ? await d.turnGiver().ask({ folder: built.base, name: "the build of a world", place: "build", alone: false }).turn : undefined;
      for (const [index, { id }] of built.workItems.entries()) {
        const started = await c.startChain(id);
        if (started !== "done") throw new Error(`The chain of the world's work item ${String(id)} did not start: ${started}`);
        if (stage === "settled") {
          await c.until(() => (c.workItem(id)?.chain?.stages.at(-1)?.gate?.waits === true ? true : undefined));
          await c.asked({ type: "stopGate", requestId: index + 1, workItemId: id });
        }
        await c.chain(id, "stopped");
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

// ---------------------------------------------------------------------------
// What the fake roles answer with.

/** What a round's prompt gave: the round, the record's heading and its target line's value. */
export function givenRound(prompt: string): { round: number; heading: string; target: string } {
  const [, heading = ""] = /^- Your record's heading: `(.*)`$/mu.exec(prompt) ?? [];
  const [, target = ""] = /^- Your record's target line: `target: (.*)`$/mu.exec(prompt) ?? [];
  return { round: Number(/^# Review round (\d+): /u.exec(heading)?.[1] ?? "0"), heading, target };
}

/** What a fix pass's prompt gave: the round record's path from the worktree's top, and the numbers of its open findings. */
export function givenFix(prompt: string): { record: string; open: number[] } {
  const [, record = ""] = /^- The round record: `(.*)`$/mu.exec(prompt) ?? [];
  const [, open = ""] = /^- Its open findings: (.*)$/mu.exec(prompt) ?? [];
  return { record, open: [...open.matchAll(/\d+/gu)].map(([digits]) => Number(digits)) };
}

/** What an inspection's prompt gave: the run, the section's heading and the verdict's target line's value. */
export function givenInspection(prompt: string): { run: number; heading: string; target: string } {
  const [, heading = ""] = /^- Your section's heading: `(.*)`$/mu.exec(prompt) ?? [];
  const [, target = ""] = /^- Your verdict's target line: `target: (.*)`$/mu.exec(prompt) ?? [];
  return { run: Number(/^## Run (\d+)$/u.exec(heading)?.[1] ?? "0"), heading, target };
}

/** The line a finding's section ends with before its close block. */
const why = (finding: number): string => `Why it matters: finding ${String(finding)} leaves a sentence with no end.`;

/** One finding's section of a round record, with no close block. */
export function findingSection(finding: number): string {
  return [`### ${String(finding)}. The greeting of line ${String(finding)} misses its full stop`, "", "```iadd", "severity: must", `location: \`feature.txt:${String(finding)}\``, `evidence: read \`feature.txt:${String(finding)}\``, "```", "", why(finding), ""].join("\n");
}

/** A round record as `role-bundle/templates/records/sdd-round.md` shapes it: the heading, the round block, the findings numbered as given, and one `confirms:` block for each reference. */
export function roundRecord(heading: string, target: string, findings: number[] = [], confirms: string[] = []): string {
  return [
    heading,
    "",
    "```iadd",
    `target: ${target}`,
    "```",
    "",
    "## Findings",
    "",
    ...findings.map(findingSection),
    ...(confirms.length === 0 ? [] : ["## Confirmations", "", ...confirms.flatMap((reference) => ["```iadd", `confirms: ${reference}`, "```", "What holds: the full stop stands at `feature.txt:1`, read.", ""])]),
  ].join("\n");
}

/** A record of round `round` of the work item `Cleared work`, with a close block under each finding given a verdict. */
export function closedRecord(round: number, target: string, findings: Record<number, string | null>, confirms: string[] = []): string {
  let text = roundRecord(HEADING(round), target, Object.keys(findings).map(Number), confirms);
  for (const [finding, verdict] of Object.entries(findings)) {
    const end = `finding ${finding} leaves a sentence with no end.\n`;
    if (verdict !== null) text = text.replace(end, `${end}${closeBlock(verdict)}`);
  }
  return text;
}

/** A round as the order reads it, from a record's text, which the reader refuses no line of. */
export function round(number: number, text: string): RoundStanding {
  const record = readRoundRecord(text);
  if (record.refusals.length > 0) throw new Error(`the reader refuses the record: ${JSON.stringify(record.refusals)}`);
  return { round: number, target: record.target!, findings: record.findings };
}

/** The answer of the proofer that finds nothing: a round record with no finding. */
export function clean(given: { heading: string; target: string }): string {
  return roundRecord(given.heading, given.target);
}

/** A gate record as the daemon writes one: the heading, then one run block for each run, the oldest first, each as its head and the base's commit. */
export function gateRecord(workItem: string, runs: readonly (readonly [head: string, base: string])[]): string {
  return [`# Broad gate: ${workItem}\n`, ...runs.map(([at, base]) => ["```iadd", `run: ${at} against ${base}`, "```", ""].join("\n"))].join("\n");
}

/** A run's section of an inspection as `role-bundle/templates/records/sdd-inspection.md` shapes it: the heading, the two tables, and one verdict block of the target line and the verdict, `cleared` where none is given. */
export function runSection(given: { heading: string; target: string }, verdict = "cleared"): string {
  return [
    given.heading,
    "",
    "### Claims checked by reading",
    "",
    "| Claim | Source | Read at | Result |",
    "|---|---|---|---|",
    "| The greeting ends with a full stop | `trail/rounds/round-1.md:9` | `feature.txt:1` | holds |",
    "",
    "### The parties",
    "",
    "| Party | Says | Agrees with | Disagrees with |",
    "|---|---|---|---|",
    "| the build | The branch adds a greeting | the last round | none |",
    "",
    "```iadd",
    `target: ${given.target}`,
    `Verdict: ${verdict}`,
    "```",
    "",
  ].join("\n");
}

/** A run's section with the daemon's lines in its verdict block, before the closing fence: who built the work, who judged it, the judging model and the rules. */
export function withOwleryLines(section: string, builtBy: string, inspectedBy: string, model = "fake"): string {
  const closer = section.lastIndexOf("```\n");
  return `${section.slice(0, closer)}built-by: ${builtBy}\ninspected-by: ${inspectedBy}\nmodel: ${model}\nrules: owlery ${VERSION}\nworkflow: owl-chain\ninspector: owl-chain\n${section.slice(closer)}`;
}

/** An inspection as the daemon writes one: the heading, then each section given, each below one blank line. */
export function inspectionRecord(workItem: string, sections: readonly string[]): string {
  return [`# Inspection: ${workItem}\n`, ...sections].join("\n");
}

/** The inspection's text with one run more, as the daemon writes it (`inspection-records.ts#inspectionText`): the section an inspector answers with, its verdict `cleared` where none is given, and the daemon's lines in its block. */
export function inspectionWith(before: string | null, workItem: string, run: number, target: string, verdict = "cleared"): string {
  return inspectionText(before, workItem, runSection({ heading: `## Run ${String(run)}`, target }, verdict), { builtBy: ["the session"], inspectedBy: "s-2", model: "fake", version: VERSION });
}

/**
 * Commits in a folder checked out on the work item's branch, under a records
 * root that stands, the records of a chain that cleared it, each in a commit
 * of its own as a chain commits them: the routing that names the branch,
 * round 1 with no finding on the commit of that routing, the broad gate's
 * run on the commit of round 1's record against `base`, and an inspection of that
 * commit. Gives the cleared commit. `inspection: false` leaves the inspection out,
 * `verdict` is the verdict's word, `target` the commit the verdict
 * names, the cleared commit where none is given, and `route` the person's
 * answer the routing is written with, none where none is given.
 */
export function commitInspection(folder: string, given: { workItem: string; branch: string; base: string; inspection?: boolean; verdict?: string; target?: string; route?: RouteAnswer }): string {
  const directory = `agentory/threads/${given.workItem}`;
  write(folder, `${directory}/routing.md`, routingText(given.workItem, given.branch, TODAY, null, given.route ?? null));
  const routed = commitAll(folder, "chore: declare the work item's routing");
  write(folder, `${directory}/trail/rounds/round-1.md`, roundRecord(`# Review round 1: ${given.workItem}`, `${routed} against main`));
  const gate = commitAll(folder, "chore: record review round 1");
  write(folder, `${directory}/trail/gate.md`, gateText(null, given.workItem, { head: gate, base: given.base }));
  commitAll(folder, "chore: record the broad gate's run");
  if (given.inspection !== false) {
    write(folder, `${directory}/inspection.md`, inspectionWith(null, given.workItem, 1, `${given.target ?? gate} against main`, given.verdict));
    commitAll(folder, "chore: record the inspector's verdict");
  }
  return gate;
}

/**
 * Commits in a worktree on the work item's branch the records of a chain
 * that cleared it after one fix, each in a commit of its own as a chain
 * commits them: the routing, round 1 on the routing's commit with finding 1
 * at `feature.txt:1`, with the symptom given where one is, the commit that
 * fixes it, the fix pass's close of the finding with that commit, round 2 on the commits after round 1's target,
 * which confirms the fix, the broad gate's run on round 2's commit against
 * `base`, and an inspection of that commit. Gives the commit that fixed the
 * finding.
 */
export function commitClearedAfterAFix(folder: string, given: { workItem: string; branch: string; base: string; symptom?: string }): string {
  const directory = `agentory/threads/${given.workItem}`;
  const record = `${directory}/trail/rounds/round-1.md`;
  write(folder, `${directory}/routing.md`, routingText(given.workItem, given.branch, TODAY));
  const routed = commitAll(folder, "chore: declare the work item's routing");
  const round1 = roundRecord(`# Review round 1: ${given.workItem}`, `${routed} against main`, [1]);
  const heading = "### 1. The greeting of line 1 misses its full stop\n";
  if (!round1.includes(heading)) throw new Error("round 1's record holds no finding 1 to give the symptom");
  write(folder, record, given.symptom === undefined ? round1 : round1.replace(heading, `### 1. ${given.symptom}\n`));
  commitAll(folder, "chore: record review round 1");
  write(folder, "feature.txt", "A greeting.\n");
  const fix = commitAll(folder, "fix: end the greeting");
  closeFinding(folder, record, 1, `fixed ${fix}`);
  const passed = commitAll(folder, "chore: record the fix pass of round 1");
  write(folder, `${directory}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${given.workItem}`, `${passed}, fixes ${routed}..${passed}`, [], ["round-1#1"]));
  const gate = commitAll(folder, "chore: record review round 2");
  write(folder, `${directory}/trail/gate.md`, gateText(null, given.workItem, { head: gate, base: given.base }));
  commitAll(folder, "chore: record the broad gate's run");
  write(folder, `${directory}/inspection.md`, inspectionWith(null, given.workItem, 1, `${gate} against main`));
  commitAll(folder, "chore: record the inspector's verdict");
  return fix;
}

/**
 * A work item a built-app case stores in the daemon's run folder before the
 * app starts, parked on one open question: its worktree is made from `main`
 * of a repository whose `main` holds the records root with a broad gate
 * command, on the branch Owlery makes at a first commit (`branchedWorktree`),
 * since a chain resumes only on a branch, and holds the routing that names its branch and a record of one
 * open question, each in a commit of its own. Once a client answers the
 * question (`answerQuestions`), the daemon resumes the chain
 * (`daemon-chain-start.ts#ChainStartSubject.resumeChain`), and the records owe round 1, a proofer's
 * session. Gives the work item as the run folder's `repositories.json`
 * holds one, and the question's id.
 */
export async function parkedOnAQuestion(given: { repo: string; root: string; id: number; title: string; workItem: string; asks: string; at: number }): Promise<{ stored: { id: number; title: string; branch: string; worktree: string; createdAt: number; baseCommit: string | null; baseBranch: string | null; pinned: false; muted: false; groupId: null; archivedAt: null; chain: Chain }; questionId: number }> {
  const at = await branchedWorktree({ folder: given.repo, title: given.title, root: given.root });
  const directory = `agentory/threads/${given.workItem}`;
  write(at.worktree, `${directory}/routing.md`, routingText(given.workItem, at.branch, TODAY));
  commitAll(at.worktree, "chore: declare the work item's routing");
  const record = withQuestion("", { asks: given.asks, grounds: "No document of the repository answers it.", by: "proofer" });
  write(at.worktree, `${directory}/${RECORD_FILE}`, record);
  commitAll(at.worktree, "chore: record the question the chain parks on");
  const questionId = readDecisionRecord(record).questions[0]?.id;
  if (questionId === undefined) throw new Error("the record holds no question");
  const chain: Chain = { state: "parked", says: PARKED_SAYS, since: given.at, stages: [] };
  return { stored: { id: given.id, title: given.title, branch: at.branch, worktree: at.worktree, createdAt: given.at, baseCommit: at.baseCommit, baseBranch: at.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null, chain }, questionId };
}

/** One entry of the daemon's ledger for a stage of a work item's chain, which reported a converted cost of $0.28 where it is an agent's turn. A built-app case appends such lines to `ledger.jsonl` of the run folder, which the daemon reads at each `readLedger`. */
export function chainEntry(workItem: WorkItem, kind: NonNullable<LedgerEntry["chain"]>["kind"], round: number, at: number): LedgerEntry {
  const turn = kind !== "gate";
  return {
    workItemId: workItem.id,
    repo: workItem.repo,
    branch: workItem.branch,
    stage: kind === "gate" ? { role: null, stage: "gate" } : kind === "fix-pass" ? { role: "crafter", stage: "fix-pass" } : kind === "inspection" ? { role: "inspector", stage: "inspection" } : { role: "proofer", stage: "round" },
    chain: { kind, round },
    startedAt: at,
    endedAt: at + 4 * 60_000,
    state: "finished",
    stopped: null,
    usage: turn ? { costUsd: 0.28, converted: true, models: [{ model: "stand-in", inputTokens: 12_300, outputTokens: 2_100, cacheReadTokens: 48_000, cacheWriteTokens: 9_200, costUsd: 0.28 }] } : null,
  };
}

/** A close block as a fix pass appends one. */
export function closeBlock(verdict: string): string {
  return ["", "```iadd", `verdict: ${verdict}`, "answer: The greeting ends with a full stop.", "```", ""].join("\n");
}

/** Appends a close block under a finding of the record at a path of the folder. */
export function closeFinding(folder: string, record: string, finding: number, verdict: string): void {
  const text = readFileSync(join(folder, record), "utf8");
  if (!text.includes(`${why(finding)}\n`)) throw new Error(`the record holds no finding ${String(finding)}`);
  writeFileSync(join(folder, record), text.replace(`${why(finding)}\n`, `${why(finding)}\n${closeBlock(verdict)}`));
}

/** Commits a fix of `feature.txt` in the folder, that file alone, and gives the commit. */
export function commitFix(folder: string): string {
  writeFileSync(join(folder, "feature.txt"), `${readFileSync(join(folder, "feature.txt"), "utf8").trimEnd()}.\n`);
  git(folder, "add", "feature.txt");
  git(folder, "commit", "--quiet", "-m", "fix: end the greeting");
  return git(folder, "rev-parse", "HEAD").trim();
}

/** The fix pass of a crafter that does its part: it commits a fix and closes each open finding `fixed` with that commit. */
export function fixes(cwd: string, prompt: string): void {
  const { record, open } = givenFix(prompt);
  const commit = commitFix(cwd);
  for (const finding of open) closeFinding(cwd, record, finding, `fixed ${commit}`);
}

/** A plan whose Phases table holds one row for each Status cell given. */
export function planOf(statuses: readonly string[]): string {
  return ["# Implementation Plan: cleared work", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", ...statuses.map((status, index) => `| ${String(index + 1)} | The greeting's part ${String(index + 1)} | \`node --test\` | ${status} |`), ""].join("\n");
}

/** The review alone, which ends at the branch: round 1 follows a build, and no gate or inspection runs. */
export const REVIEW_ALONE: RouteAnswer = { route: "review", destination: "stop", answered: TODAY };

/** The routing of the route given with `Implementation` `crafter`, as a handover to the daemon's chain writes it. */
export function crafterRouting(branch: string, answer: RouteAnswer = REVIEW_ALONE): string {
  return routingText(NAME, branch, TODAY, null, answer).replace("| Implementation | the session |", "| Implementation | crafter |");
}

/** The files of a frame of the plan given, from the work item's directory, with a record of decisions whose batch holds no question. */
export function framedFiles(plan: string): Record<string, string> {
  return { "frame/design.md": "# Design: cleared work\n\nFramed 2026-11-30 by framer, before the build.\n", "frame/plan.md": plan, "frame/questions.md": "# Questions for the planner: cleared work\n", "decisions.md": withNoBatch("", "The framer left no question for the person.") };
}

/** The work item at its base again, with its routing naming a crafter on the route given, a frame of the plan given and a record whose batch holds no question, committed: the branch as a framed handover leaves it. It gives the commit. */
export function framedForBuild(a: { worktree: string; baseCommit?: string | null; branch?: string | null }, plan = planOf(["", ""]), answer: RouteAnswer = REVIEW_ALONE): string {
  git(a.worktree, "reset", "--quiet", "--hard", a.baseCommit ?? "main");
  write(a.worktree, `${DIRECTORY}/routing.md`, crafterRouting(a.branch ?? "", answer));
  for (const [file, text] of Object.entries(framedFiles(plan))) write(a.worktree, `${DIRECTORY}/${file}`, text);
  return commitAll(a.worktree, "chore: record the frame of the work item");
}

/** The phase a build stage's prompt names, and 0 for any other prompt. */
export function phaseOf(prompt: string): number {
  return Number(/^The build of phase (\d+) /u.exec(prompt)?.[1] ?? "0");
}

/** The record of a phase, from the worktree's top. */
export function phaseRecord(phase: number): string {
  return `${DIRECTORY}/trail/phases/phase-${String(phase)}.md`;
}

/** A crafter's build of the phase its prompt names: it commits one file of code and writes the phase's record in the directory the prompt names; a fix pass's prompt it answers as `fixes` does. */
export function builds(cwd: string, prompt: string): void {
  const phase = phaseOf(prompt);
  if (phase === 0) return fixes(cwd, prompt);
  write(cwd, `src/part-${String(phase)}.ts`, `export const part = ${String(phase)};\n`);
  git(cwd, "add", "--", `src/part-${String(phase)}.ts`);
  git(cwd, "commit", "--quiet", "-m", `feat: build part ${String(phase)}`);
  const directory = /^- The work item's directory: `(.+)`$/mu.exec(prompt)?.[1] ?? DIRECTORY;
  write(cwd, `${directory}/trail/phases/phase-${String(phase)}.md`, `# Phase ${String(phase)}: ${NAME}\n\n## What this phase found\n\nNothing the plan does not say.\n`);
}

/** What each fake role of a chain does: the proofer's answer for a round, the crafter's work in the worktree and its answer, and the orchestrator's answer. */
export interface Roles {
  /** The proofer's answer to a round's prompt. Absent, round 1 holds finding 1 and each later round confirms the findings of the round before it. */
  proofer?: (given: { round: number; heading: string; target: string }, prompt: string) => string;
  /** The crafter's work in the worktree. Absent, it commits a fix and closes each open finding. */
  crafter?: (cwd: string, prompt: string) => void | Promise<void>;
  /** The crafter's answer. Absent, it says that the pass is done. */
  crafterSays?: (prompt: string) => string;
  /** The orchestrator's answer to a judgment's prompt. Absent, the rounds are converging and each question is answered from the tree. */
  orchestrator?: (prompt: string) => string;
  /** The inspector's answer to an inspection's prompt. Absent, it is its run's section with the verdict `cleared`. */
  inspector?: (given: { run: number; heading: string; target: string }, prompt: string) => string;
}

/** An `asks:` block as a stage's answer holds one. */
export function askBlock(ask: { asks: string; grounds: string; options?: [label: string, implies: string][]; default?: string }): string {
  return ["```iadd", `asks: ${ask.asks}`, `grounds: ${ask.grounds}`, ...(ask.options ?? []).map(([label, implies]) => `option: \`${label}\`${implies === "" ? "" : ` ${implies}`}`), ...(ask.default === undefined ? [] : [`default: \`${ask.default}\``]), "```", ""].join("\n");
}

/** The orchestrator's judgment of convergence, as its answer holds one. */
export function convergenceBlock(converging: "yes" | "no", grounds = "Round 2 confirms the fix of round 1, and its one finding is new."): string {
  return ["```iadd", `converging: ${converging}`, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** The orchestrator's fold before a fix pass, as its answer holds one: `yes` with the findings it folds into the frame, or `no` with none. */
export function foldBlock(fold: "yes" | "no", findings: readonly number[] = [], grounds = "Round 1's findings are fixes in the code."): string {
  return ["```iadd", `fold: ${fold}`, ...(findings.length === 0 ? [] : [`findings: ${findings.join(", ")}`]), `grounds: ${grounds}`, "```", ""].join("\n");
}

/** Whether a judgment's prompt asks the fold before a fix pass (`chain/judgments.ts#foldPrompt`), by the line of the block its answer holds. */
export function asksFold(prompt: string): boolean {
  return /^fold: <yes or no>$/mu.test(prompt);
}

/** The orchestrator's ruling on one question, as its answer holds one: a park where nothing was decided. */
export function rulingBlock(question: number, ruling: "default" | "scope" | "answered" | "chosen" | "step", decided: string | null, grounds: string, more: { heavy?: string; does?: string; how?: string } = {}): string {
  const lines = [...(decided === null ? [] : [`decided: ${decided}`]), ...(more.does === undefined ? [] : [`does: ${more.does}`]), ...(more.how === undefined ? [] : [`how: ${more.how}`]), ...(more.heavy === undefined ? [] : [`heavy: ${more.heavy}`])];
  return ["```iadd", `rules: ${String(question)} ${ruling}`, ...lines, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** A stage's answer's block of an action that leaves the machine, which the daemon leaves as a step for the person. */
export function leavesBlock(leaves: string, how: string, grounds: string): string {
  return ["```iadd", `leaves: ${leaves}`, `how: ${how}`, `grounds: ${grounds}`, "```", ""].join("\n");
}

/** How many questions a judgment's prompt gives, and none for the judgment of convergence. */
export function givenQuestions(prompt: string): number {
  return [...prompt.matchAll(/^\d+\. /gmu)].length;
}

/** The answer of the orchestrator that sees the rounds converge, finds that no open finding changes the design, and finds each question answered in the tree. */
export function judges(prompt: string): string {
  if (asksFold(prompt)) return `I read the round and the frame.\n\n${foldBlock("no")}`;
  const questions = givenQuestions(prompt);
  if (questions === 0) return `I read the records.\n\n${convergenceBlock("yes")}`;
  return Array.from({ length: questions }, (_, index) => rulingBlock(index + 1, "answered", `The frame answers question ${String(index + 1)}.`, "Read in `frame/design.md`.")).join("\n");
}

/** The answer of the proofer that does its part: round 1 holds finding 1, and each later round confirms finding 1 of the round before it. */
export function proofs(given: { round: number; heading: string; target: string }): string {
  return given.round === 1 ? roundRecord(given.heading, given.target, [1]) : roundRecord(given.heading, given.target, [], [`round-${String(given.round - 1)}#1`]);
}

/** A fake adapter whose proofer, crafter, orchestrator and inspector act as the roles given, with every other option of the fake adapter. */
export function roles(given: Roles = {}, options: FakeAdapterOptions = {}): RoleAdapter {
  return fakeAdapter({
    pieces: (prompt, role) => {
      if (role?.role === "proofer") return [(given.proofer ?? proofs)(givenRound(prompt), prompt)];
      if (role?.role === "orchestrator") return [(given.orchestrator ?? judges)(prompt)];
      if (role?.role === "inspector") return [given.inspector?.(givenInspection(prompt), prompt) ?? runSection(givenInspection(prompt))];
      return [given.crafterSays?.(prompt) ?? "The fix pass is done."];
    },
    work: (cwd, prompt, role) => (role?.role === "crafter" ? (given.crafter ?? fixes)(cwd, prompt) : undefined),
    ...options,
  });
}

/** An adapter that notes each start, each stop and each exit of the runs of another, in the order they happen, each with its role. */
export function noted(inner: RoleAdapter): { adapter: RoleAdapter; events: string[]; started: { prompt: string; cwd: string; role?: RoleStage; scratch?: string }[] } {
  const events: string[] = [];
  const started: { prompt: string; cwd: string; role?: RoleStage; scratch?: string }[] = [];
  const adapter: RoleAdapter = {
    name: inner.name,
    features: inner.features,
    notice: inner.notice,
    start: async (options, listener) => {
      const who = `${options.role?.role ?? "none"} ${String(started.length + 1)}`;
      started.push(options);
      events.push(`start ${who}`);
      let exited = false;
      const exit = (): void => {
        if (!exited) events.push(`exit ${who}`);
        exited = true;
      };
      const run = await inner.start(options, (event) => {
        if (event.type === "exit") exit();
        listener(event);
      });
      return {
        ...run,
        stop: async () => {
          if (!exited) events.push(`stop ${who}`);
          await run.stop();
          exit();
        },
      };
    },
  };
  return { adapter, events, started };
}
