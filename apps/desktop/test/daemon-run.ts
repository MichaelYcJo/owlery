// What the daemon's cases share: a daemon on the fake adapter and a client of
// it, the cleanups each case pushes and the `afterEach` that runs them, the
// stand-ins for git, the `gh` of a daemon whose case names none (`NO_GH`),
// and the work items a case starts from. A file of the daemon's cases
// imports this module, so its `afterEach` stands in that file.
// A work item that no case's options change at its build stands in a world
// the file builds once (`paneWorkWorld`, `noBranchWorld`), and a case starts
// its daemon on a copy of it (`worlds.ts#world`).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect } from "vitest";
import WebSocket from "ws";
import type { RoleStart } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { CONFIG_OF_HOOKS } from "../src/daemon/git-hooks";
import { shellQuote } from "../src/daemon/hooks";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { type DecisionRecord, readDecisionRecord, withQuestion } from "../src/daemon/decision-record-text";
import { MARKER } from "../src/shared/protocol-repository";
import { commandAt } from "../src/daemon/submodule-pointers";
import { createWorktree } from "../src/daemon/worktrees";
import type { ServerMessage } from "../src/shared/protocol";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { listWaits } from "./chain-stages";
import { removeFolder } from "./remove-folder";
import { branchedWorktree, branchOf, commitFile, git, temporaryClone, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";
import { described } from "./waits";
import { world } from "./worlds";

export const TOKEN = "t".repeat(64);
/** A session whose agent has sent no event and whose silent start is not over, whose session just started, or whose kind reports no state. */
export const NO_STATE = { state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null };
/** The line state of a work item that nothing gives a state, as `ready` and `inbox` carry it (`line-state.ts#lineState`, its last row), and as the look keeps it. */
export const ASLEEP = { is: null, why: null, since: null };
/** A pane whose tab no person named or coloured (`setPane`). */
export const NO_MARKS = { name: null, colour: null };
/** What a work item just made holds since its base. */
export const NOTHING_NEW = { aheadOfBase: 0, behindBase: 0, newCommits: 0, commits: [], changes: { files: 0, added: 0, removed: 0, list: [] } };
export const SESSION_FIELDS = ["accountId", "alive", "colour", "id", "kind", "name", "signsIn", "state", "stateQuestions", "stateSince", "stateText", "stateTool", "workItemId"];
export const WORK_ITEM_FIELDS = ["accountId", "aheadOfBase", "archivedAt", "baseBranch", "baseCommit", "behindBase", "branch", "branchGone", "branchHead", "branchOwed", "branchUnfinished", "buildCommits", "buildOwed", "buildTaken", "built", "cameBack", "chain", "changes", "commits", "createdAt", "decisions", "folderRemoved", "groupId", "handHeld", "hotfix", "id", "inspection", "issue", "lineComments", "machineWait", "muted", "newCommits", "noRecords", "ownsBranch", "paneStage", "pinned", "ports", "pullRequest", "pushHooks", "questions", "recorded", "repo", "repoId", "repoName", "roles", "routeOwed", "setup", "skeleton", "state", "steps", "title", "took", "unread", "unsavedEdit", "wordOwed", "workflow", "worktree"];
export const SETUP_FIELDS = ["command", "copied", "copiedCount", "endedAt", "exitCode", "failedCopies", "failure", "paneId", "startedAt", "state"];
/** What a work item holds of the fields set after its creation, by a person, by its setup, by its chain or by its pull request stage, before any is set. */
export const UNSET = { pinned: false, muted: false, groupId: null, archivedAt: null, setup: null, chain: null, pullRequest: null };
/** What a work item holds of its record of decisions, questions and steps, and of the issue it was picked from, where its worktree holds none of them. */
export const NO_RECORD = { decisions: [], questions: [], steps: [], unread: [], issue: null };
/** What a work item holds of its records of the chain where its worktree holds none of them. */
export const NOTHING_RECORDED = { framed: false, rounds: 0, gate: null, verdict: null };
/** What a repository holds of the fields a person sets, before any is set. */
/** What a repository holds of the records place where its checkout holds none. */
export const NO_RECORDS = { root: null, check: null, broadGate: null, olderCheck: null, earlier: null, inspectors: null, hotfix: null };
/** Which chain a repository's Claude Code panes run where its checkout holds no workflow of Owlery's and no person answered. */
export const NO_CHAIN = { owl: false };
export const PLAIN = { customName: null, icon: null, defaultBase: null, hidden: false, groups: [], records: NO_RECORDS, chain: NO_CHAIN, accountId: null, personMerges: null, settlesReleases: false, setupApproved: null, setupOwn: { command: null, patterns: null }, readyWorktree: null };
export const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/**
 * The `gh` of a daemon whose case names none: it answers no call, says so
 * and exits 97, so no case reaches the person's own `gh` on the `PATH`. A
 * case that gives `gh: undefined` asks for the `PATH`'s, and names that
 * `PATH` in `gateEnv`.
 */
export const NO_GH: readonly [string, ...string[]] = ["/bin/sh", "-c", 'echo "the daemon cases\' stand-in for gh answers no call: gh $*" >&2; exit 97', "gh"];

/**
 * The ports of a daemon whose case names none: the pool's blocks, with a
 * probe that refuses no port, so a work item's block follows from the blocks
 * the daemon's work items hold alone, and no case's block moves with a port
 * another file's daemon or a program of the machine listens on. The probe
 * itself is the case of `worktree-ports.test.ts`.
 */
export const PORTS_FREE = { refused: async (): Promise<boolean> => false };
/** The block the first work item of a daemon on `PORTS_FREE` holds, and the next block after it. */
export const FIRST_BLOCK = { first: 41000, count: 10 };
export const SECOND_BLOCK = { first: 41010, count: 10 };

/** The home of a daemon whose case names none: a folder that does not stand, so no case resolves a place of the person's own home. */
const NO_HOME = "/owlery-home-of-no-case";

export async function daemon(options: Partial<DaemonOptions> = {}): Promise<{ daemon: Daemon; url: string }> {
  const d = new Daemon({
    token: TOKEN,
    paneKinds: PANE_KINDS,
    roleAdapter: fakeAdapter(),
    // The fake command of a pane: prints, waits, prints again, and stays alive.
    commandFor: () => ({ command: "/bin/sh", args: ["-c", "echo first; sleep 0.3; echo second; sleep 30"], env: {} }),
    gh: NO_GH,
    ports: PORTS_FREE,
    homeFolder: NO_HOME,
    ...options,
  });
  const port = await d.listen(0);
  cleanups.push(() => d.close());
  return { daemon: d, url: `ws://127.0.0.1:${port}` };
}

/**
 * What `client(...).message` gives for a message of `type`: the message, and for
 * `workItemCreated` an answer typed as one to a creation that names a kind of
 * pane, whose `session` is that pane's info. A creation that names no kind is
 * answered with `session: null` (`daemon-creation-no-pane.test.ts`), which this
 * type does not show: a case that creates with no kind reads only `requestId`
 * and `workItem` of the answer, or reads the answer from `messages`.
 */
type Answered<K extends ServerMessage["type"]> = K extends "workItemCreated" ? Omit<Extract<ServerMessage, { type: K }>, "session"> & { session: SessionInfo } : Extract<ServerMessage, { type: K }>;

/** A client that keeps every message it receives. */
/** `null` sends no hello at all. */
export async function client(url: string, token: string | null = TOKEN) {
  const socket = new WebSocket(url);
  const messages: ServerMessage[] = [];
  let closed: { code: number } | undefined;
  socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
  socket.on("close", (code) => {
    closed = { code };
  });
  await new Promise<void>((resolve, reject) => {
    socket.once("open", () => resolve());
    socket.once("error", reject);
  });
  if (token !== null) socket.send(JSON.stringify({ type: "hello", token }));
  cleanups.push(() => socket.close());
  // Each wait of the client is one over the steps of a chain (`chain-stages.ts#listWaits`), whose message names the messages
  // the client held. Before issue #977 the client gave up after 5 s, and cases gave up under load with time left to them
  // (#627, #642).
  const { waited } = listWaits(messages, () => messages);
  return {
    socket,
    messages,
    send: (message: object) => socket.send(JSON.stringify(message)),
    closed: () => closed,
    /** Waits until the find gives something, and names the find's source where it never does. */
    until: <T>(find: () => T | undefined, ms?: number): Promise<T> => waited(find, described(find), ms),
    message: <K extends ServerMessage["type"]>(type: K, where: (m: Answered<K>) => boolean = () => true) =>
      waited(() => messages.find((m): m is Answered<K> & ServerMessage => m.type === type && where(m as Answered<K>)) as Answered<K> | undefined, `a message \`${type}\` that ${described(where)} takes`, undefined),
  };
}

let approvals = 9000;
/** Approves `command` as the setup command of a repository, the first the daemon keeps where no other is named, as the repository's settings do, or takes the approval back where it is null, and waits for the answer. */
export async function approveSetup(c: Awaited<ReturnType<typeof client>>, command: string | null, id = 1): Promise<void> {
  const requestId = approvals++;
  c.send({ type: "setRepository", requestId, id, setupApproved: command });
  await c.message("done", (m) => m.requestId === requestId);
}

/**
 * Puts a `git` before the real one on the path the daemon runs git from: it
 * notes its arguments, waits `seconds`, and runs the real one. `calls` counts
 * the runs of the command, whatever options of git's own stand before its
 * name, and `noted` gives each run's arguments, joined by spaces, of the
 * runs told `folder` by a leading `-C` alone where one is given. Neither
 * holds the reading of the hooks' names that `git-hooks.ts` makes beside a
 * git, whose count `git-hooks.test.ts` holds. The cases' own git goes through
 * it too, until `stop`.
 */
export function watchedGit(base: string, seconds = 0): { calls: (command: string) => number; noted: (folder?: string) => string[]; stop: () => void } {
  const bin = join(base, "bin");
  const noted = join(base, "git-calls.txt");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  standIn(join(bin, "git"), `echo "$TOLD|$*" >> '${noted}'\nsleep ${seconds}\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  const stop = (): void => {
    process.env.PATH = path;
  };
  cleanups.push(stop);
  const lines = (folder?: string): string[] =>
    (existsSync(noted) ? readFileSync(noted, "utf8").split("\n") : []).flatMap((line) => {
      const [at, args] = [line.slice(0, line.indexOf("|")), line.slice(line.indexOf("|") + 1)];
      return args === "" || args === CONFIG_OF_HOOKS.join(" ") || (folder !== undefined && at !== folder) ? [] : [args];
    });
  return {
    calls: (command) => lines().map((line) => line.split(" ")).filter((words) => words[commandAt(words)] === command).length,
    noted: lines,
    stop,
  };
}

/** The test `heldGit` is given to hold the read of a repository's work items' branches: the one `for-each-ref` whose format holds an `ahead-behind` atom (`branch-since-base.ts#readBranches`). Only a read of a work item's branch runs it, the poll's, a creation's, a restore's or the one after a chain's, and no rename does. */
export const READ_OF_THE_BRANCHES = '[ "$1" = for-each-ref ] && case "$2" in *ahead-behind*) true ;; *) false ;; esac';

/**
 * Puts a `git` before the real one on the path the daemon runs git from: its
 * `git worktree add`, which makes a work item's folder, waits until
 * `release`, and every other command runs at once, the commands that
 * read a folder's repository among them. `when` names another command
 * to hold, as a test of the shell over git's arguments. A held command runs
 * git once it is released, so it reads the repository as it stands then.
 * Where `late` is given it runs git at once and hands the answer on at the
 * release, so it holds what stood when it arrived. `waiting` says whether a
 * held command has arrived, and with `late` whether git has answered it, and
 * `running` whether a command of the stand-in still runs, as `pgrep -f` lists
 * the processes at the call.
 */
export function heldGit(base: string, when = '[ "$1" = worktree ] && [ "$2" = add ]', late = false): { release: () => void; waiting: () => boolean; running: () => boolean } {
  const bin = join(base, "held-bin");
  const released = join(base, "git-released");
  const arrived = join(base, "git-arrived");
  const path = process.env.PATH ?? "";
  mkdirSync(bin);
  // A held command also ends its wait once this stand-in is gone, with the temporary folder of a case that failed before its release.
  const hold = `touch '${arrived}'; while [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`;
  const answer = `'${join(base, "git-answer")}'.$$`;
  standIn(join(bin, "git"), `if ${when}; then ${late ? `PATH='${path}' git "$@" > ${answer}; code=$?; ${hold}; cat ${answer}; exit $code` : hold}; fi\nPATH='${path}' exec git "$@"`);
  process.env.PATH = `${bin}:${path}`;
  // A folder a case of another file's cleanups removed first holds no command left to release.
  const release = (): void => {
    if (existsSync(base)) writeFileSync(released, "");
    process.env.PATH = path;
  };
  cleanups.push(release);
  const running = (): boolean => {
    try {
      return execFileSync("pgrep", ["-f", join(bin, "git")], { encoding: "utf8" }).trim() !== "";
    } catch {
      // `pgrep` exits 1 where no process matches.
      return false;
    }
  };
  return { release, waiting: () => existsSync(arrived), running };
}

/**
 * Stands the suite's process, and so a daemon of the case and the git it
 * runs, in a temporary repository's folder `src` until the case ends. A
 * relative folder a case sends then names that repository, and never the one
 * the suite itself runs in.
 */
export function standingIn(repo: string): void {
  const before = process.cwd();
  mkdirSync(join(repo, "src", "src"), { recursive: true });
  process.chdir(join(repo, "src"));
  cleanups.push(() => process.chdir(before));
}

/** A temporary clone, removed after the case. */
export function clone(branch?: string) {
  const made = temporaryClone(branch);
  cleanups.push(made.remove);
  return made;
}

/** A run folder that lists one work item, made before the daemon that reads it, whose branch, the one Owlery makes at a first commit (`branchedWorktree`), holds one new commit. */
export async function runFolderWithWorkItem(made: { repo: string; root: string; base: string }, title: string) {
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  // An entry of `work-items.json` says nothing of whether Owlery made its branch, as no build that wrote one did.
  const { ownsBranch: _owns, ...place } = await branchedWorktree({ folder: made.repo, title, root: made.root });
  git(place.worktree, "commit", "--quiet", "--allow-empty", "-m", "one");
  const workItem = { id: 1, title, createdAt: 1, ...place };
  writeFileSync(join(runDir, "work-items.json"), JSON.stringify([workItem]));
  return { runDir, workItem };
}

/** A world a file builds once and a case takes a copy of (`worlds.ts#world`). */
export interface World<T> {
  copy(cleanups: (() => Promise<void> | void)[]): Promise<T>;
}

/**
 * The world `daemonWithoutBranch` starts its daemon on: a temporary
 * repository whose store lists one work item with no branch yet, number 1,
 * named `title`: the worktree a creation made with no branch picked, its
 * `HEAD` detached at a commit of its own that no branch holds. The tag `lone`
 * holds that commit, so no read takes it for a commit made in the worktree
 * and makes the work item's branch: a case makes one with a commit of its own.
 */
export async function noBranchWorld(title = "No branch yet") {
  const made = temporaryRepository();
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const { repo: _repo, ...place } = await createWorktree({ folder: made.repo, title, root: made.root });
  const lone = commitFile(place.worktree, "lone.txt");
  git(made.repo, "tag", "lone", lone);
  writeStore(runDir, made.repo, [{ id: 1, title, createdAt: 1, ...place }]);
  return { base: made.base, repo: made.repo, root: made.root, runDir, worktree: place.worktree, lone };
}

/**
 * A daemon on a copy of a world of `noBranchWorld`, and a client of it once
 * its `ready` came. `made` is the copy's repository, removed at the case's
 * cleanup, and `branches` gives its local branches as git names them.
 */
export async function daemonWithoutBranch(from: World<Awaited<ReturnType<typeof noBranchWorld>>>, options: Partial<DaemonOptions> = {}) {
  const { base, repo, root, runDir, worktree, lone } = await from.copy(cleanups);
  const made = { base, repo, root, remove: () => removeFolder(base) };
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: root, ...options });
  const c = await client(url);
  await c.message("ready");
  return { d, made, runDir, c, worktree, lone, branches: () => git(repo, "for-each-ref", "--format=%(refname:short)", "refs/heads") };
}

/**
 * A daemon whose one work item has no branch yet and a worktree detached at
 * its base, the branch `feature`, one commit past `main`, with no commit made
 * in the worktree. Where `deleted`, the base branch is deleted before the
 * daemon starts, as after a squash merge, so no ref holds the base commit.
 */
export async function daemonAtBase(deleted: boolean) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  git(made.repo, "branch", "--quiet", "feature");
  const tip = commitFile(made.repo, "feature.txt");
  git(made.repo, "branch", "--quiet", "--force", "feature", tip);
  git(made.repo, "reset", "--quiet", "--hard", "HEAD~1");
  const { repo: _repo, ...place } = await createWorktree({ folder: made.repo, title: "No branch yet", root: made.root, base: "feature" });
  if (deleted) git(made.repo, "branch", "--quiet", "-D", "feature");
  writeStore(runDir, made.repo, [{ id: 1, title: "No branch yet", createdAt: 1, ...place }]);
  const { url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 20 });
  const c = await client(url);
  await c.message("ready");
  return { made, c, worktree: place.worktree, branches: () => git(made.repo, "for-each-ref", "--format=%(refname:short)", "refs/heads") };
}

export type Client = Awaited<ReturnType<typeof client>>;

/**
 * Gives a work item a creation made, with no branch picked, its branch as a
 * rename gives it: a `renameWorkItem` of its own name with `branch: true`,
 * which makes `owlery/<slug of the name>` at its worktree's `HEAD`. A case
 * whose work item needs a branch after its creation takes it this way. The
 * work item comes back as the lists carry it once it has the branch.
 */
export async function branchedByRename(c: Client, workItem: WorkItem, requestId: number): Promise<WorkItem> {
  c.send({ type: "renameWorkItem", requestId, id: workItem.id, title: workItem.title, branch: true });
  await c.message("done", (m) => m.requestId === requestId);
  const inbox = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id && w.branch !== null));
  return inbox.workItems.find((w) => w.id === workItem.id)!;
}

/** The world `daemonWithWorkItem` starts its daemon on: a temporary repository and a run folder that lists one work item, number 1, `Pane work` (`runFolderWithWorkItem`). */
export async function paneWorkWorld() {
  const made = temporaryRepository();
  const { runDir, workItem } = await runFolderWithWorkItem(made, "Pane work");
  return { base: made.base, root: made.root, runDir, workItem };
}

/** A daemon on a copy of a world of `paneWorkWorld`, whose run folder lists one work item, number 1, in which a pane starts. */
export async function daemonWithWorkItem(from: World<Awaited<ReturnType<typeof paneWorkWorld>>>, options: Partial<DaemonOptions> = {}) {
  const { root, runDir, workItem } = await from.copy(cleanups);
  return { ...(await daemon({ runDir, worktreesRoot: root, ...options })), workItem };
}

/** Every file under a folder with its bytes, and the repository's refs and worktrees as git prints them. */
export function onDisk(repo: string, ...folders: string[]): unknown[] {
  const files = (folder: string) =>
    (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name))
      .sort()
      .map((file) => [file, readFileSync(file, "base64")]);
  return [git(repo, "for-each-ref"), git(repo, "worktree", "list", "--porcelain"), ...[repo, ...folders].map(files)];
}
/** What a request that ends sessions names where the person was told of none. */
export const NONE_RUNNING = { panes: [], headless: [] };
/** The role a case starts a headless session as, through `Daemon#startRoleSession`, where the role is not what it tests. */
export const PROOFER = { role: "proofer", stage: "round" } as const;
/** What the fake adapter answers a proofer's prompt with. */
export const proofersAnswer = (prompt: string): string => `As the proofer at the stage round, you asked: "${prompt}"`;
/**
 * The prompt the adapter is given for a session whose commands write in the scratch folder `folder`: the session's
 * prompt, then a paragraph that names the folder by the place the role's grant gives its commands, a proofer's and an
 * inspector's `scratch` and a crafter's `worktree`, and says where a command binds a Unix socket (scenario 7 of #127,
 * scenarios 4 and 5 of #310).
 */
export const withScratch = (prompt: string, folder: string, place: "worktree" | "scratch" = "scratch"): string =>
  `${prompt.replace(/\n+$/u, "")}\n\nYour scratch folder is \`${folder}\`, made new for this session. ${place === "worktree" ? "Your commands write there as well as in the worktree and its repository's git folder: put a probe and what it prints in it." : "Write with your commands only there: put a clone, a probe and what they print in it, since the system refuses a write to the worktree. Clone the repository with `git clone --shared`, which copies none of its objects."} A command binds and reaches a Unix socket in that folder and nowhere else. The system sets each command's \`TMPDIR\` to Claude Code's own temporary folder, so run a test that binds a socket as \`TMPDIR=${shellQuote(folder)} <command>\`. Owlery removes the folder once this session's process has ended, so a path in it that your answer names is gone after the session.\n`;
/** The prompt a session was started with, read from what its adapter was given: the paragraph `withScratch` adds taken off, for a case's adapter that picks what it does by the prompt. */
export const startedWith = (given: RoleStart): string => (given.scratch === undefined ? given.prompt : given.prompt.replace(withScratch("", given.scratch, given.role?.role === "crafter" ? "worktree" : "scratch"), ""));

// A pane that prints nothing, so a client's messages are the daemon's answers and its lists alone.
export const silent = () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} });

/** A pane's command that the system refuses to start: it is longer than the system takes, and node-pty throws there as it does at the system's limit on processes or on terminals. */
export const refusedCommand = () => ({ command: "/bin/sh", args: ["-c", ":", "x".repeat(1_100_000)], env: {} });

/** What a person reads of a start the system refused (`src/daemon/pty.ts#TerminalSession.spawn`). */
export const REFUSED_START = "The system started no process (posix_spawnp failed). Too many processes or terminals may be open. Close some, and try again.";

/** A daemon on a run folder of a temporary repository, a client of it, and a work item the client created under each title, each with the shell pane its creation opened and given its branch by a rename (`branchedByRename`). */
export async function withWorkItems(titles: readonly string[], options: Partial<DaemonOptions> = {}) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir, { recursive: true });
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ...options });
  const c = await client(url);
  await c.message("ready");
  const created = [];
  for (const [index, title] of titles.entries()) {
    c.send({ type: "createWorkItem", requestId: 100 + index, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
    const answer = await c.message("workItemCreated", (m) => m.requestId === 100 + index);
    created.push({ workItem: await branchedByRename(c, answer.workItem, 200 + index), session: answer.session });
  }
  c.messages.length = 0;
  return { d, url, c, made, runDir, workItems: created.map((m) => m.workItem), sessions: created.map((m) => m.session) };
}

/**
 * The world `withStoredWorkItems` starts its daemon on: a temporary repository
 * and a run folder whose store lists a work item under each title, numbered
 * from 1 in that order, each on the branch a rename of its own name gives it
 * (`branchedWorktree`), as `withWorkItems` leaves them, and with no pane.
 */
export async function storedWorkItemsWorld(titles: readonly string[]) {
  const made = temporaryRepository();
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const places = [];
  for (const [index, title] of titles.entries()) {
    const { repo: _repo, ...place } = await branchedWorktree({ folder: made.repo, title, root: made.root });
    places.push({ id: index + 1, title, createdAt: 1, ...place });
  }
  writeStore(runDir, made.repo, places);
  return { base: made.base, repo: made.repo, root: made.root, runDir };
}

/**
 * The worlds of `storedWorkItemsWorld` a file builds once, one for each list
 * of titles given, in the file's body. Gives the world of a list, and throws
 * for a list the file named no world for.
 */
export function storedWorlds(...titleLists: (readonly string[])[]): (titles: readonly string[]) => World<Awaited<ReturnType<typeof storedWorkItemsWorld>>> {
  const built = new Map(titleLists.map((titles) => [JSON.stringify(titles), world(() => storedWorkItemsWorld(titles))]));
  return (titles) => {
    const found = built.get(JSON.stringify(titles));
    if (found === undefined) throw new Error(`The file names no world of the work items ${JSON.stringify(titles)}.`);
    return found;
  };
}

/**
 * A daemon on a copy of a world of `storedWorkItemsWorld`, a client of it, and
 * the work items its store lists, as `withWorkItems` gives them but with no
 * pane started and no request sent for them. The lists of the hello's read of
 * git have come (`listsRead`) before the case's messages are cleared.
 */
export async function withStoredWorkItems(from: World<Awaited<ReturnType<typeof storedWorkItemsWorld>>>, options: Partial<DaemonOptions> = {}) {
  const { base, repo, root, runDir } = await from.copy(cleanups);
  const made = { base, repo, root, remove: () => removeFolder(base) };
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: root, commandFor: silent, ...options });
  const c = await client(url);
  await c.message("ready");
  const lists = await listsRead(c);
  c.messages.length = 0;
  return { d, url, c, made, runDir, workItems: [...lists.workItems].sort((a, b) => a.id - b.id) };
}

/**
 * Closes the daemon `withWorkItems` or `withStoredWorkItems` started and starts another on its run
 * folder, whose store holds the work items of each list given as handed over
 * in one request, the first list's in request 1 and each next one's in the
 * next, as a creation of several issues hands them over: the records each
 * worktree holds then are read at the new daemon's start. Gives the new
 * daemon and a client of it that was sent `ready`.
 */
export async function handedOver(given: Pick<Awaited<ReturnType<typeof withWorkItems>>, "d" | "runDir" | "made">, requests: readonly (readonly number[])[], options: Partial<DaemonOptions> = {}) {
  await given.d.close();
  const file = join(given.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { nextRequestId?: number; repositories: { workItems: { id: number; request?: number | null }[] }[] };
  for (const repository of stored.repositories) for (const item of repository.workItems) for (const [index, ids] of requests.entries()) if (ids.includes(item.id)) item.request = index + 1;
  stored.nextRequestId = requests.length + 1;
  writeFileSync(file, JSON.stringify(stored));
  const { daemon: d, url } = await daemon({ runDir: given.runDir, worktreesRoot: given.made.root, commandFor: silent, ...options });
  const c = await client(url);
  await c.message("ready");
  // The lists the hello's read of git changed have arrived before the case clears its messages (a run past the wait before `ready` met them among a case's refusals).
  await listsRead(c);
  c.messages.length = 0;
  return { d, c, url };
}

/** The `requestId` of the next `readLists` that `listsRead` sends, above the ids given by the cases of the files that use it. */
let listsAsked = 100_000;

/**
 * The lists that hold what the daemon reads from git as a client connects,
 * for a client that was sent `ready`. That read can outlast the wait before
 * `ready` (`readyWaitMs`), and what it finds then follows in an `inbox`. This
 * asks a `readLists`, which waits for a read of git under way, reads again,
 * and sends the lists and then `done`, and gives the newest `inbox` the
 * client holds once that `done` came. It clears no message. A case whose fact
 * is what `ready` itself carries gives its daemon a longer `readyWaitMs`.
 */
export async function listsRead(c: Awaited<ReturnType<typeof client>>): Promise<Extract<ServerMessage, { type: "inbox" }>> {
  const requestId = listsAsked++;
  c.send({ type: "readLists", requestId });
  await c.message("done", (m) => m.requestId === requestId);
  return c.messages.filter((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox").at(-1)!;
}

/** Sends a start the daemon refuses, and waits for the refusal: the daemon has then taken what the same client sent before, and each message it had sent by then has arrived. What a message asked for can still be under way. */
let refused = 900;
export async function settled(c: Awaited<ReturnType<typeof client>>): Promise<void> {
  const requestId = refused++;
  c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
  await c.message("error", (m) => m.requestId === requestId);
}

/**
 * Waits until every commit the daemon was asked for in the worktree before
 * this call has ended, by a turn of the worktree's own that comes after
 * theirs. Git moves the branch before it takes the index's lock away, so a
 * commit that `git log` shows can still be under way, and a git of the case
 * that writes the index is then refused. A case that waited for a commit of
 * the daemon in the log waits for this before it runs such a git. Lists that
 * say nothing is owed are no sign of that end, since a read of the record
 * finds the word at the new head before it. A read of
 * the status needs no such wait where the commit is one of
 * `src/daemon/worktree-stands.ts#commitPaths`, which stages its paths before
 * the commit starts. After the save of a file (`src/daemon/hand-save.ts`),
 * which stages none, it does.
 * A case that reads that no commit was made waits for this too: the lists say
 * what a try waits for from what runs, before that try has ended.
 */
export const commitsEnded = (d: Daemon, worktree: string): Promise<void> => d["parts"].word.inWorktree(worktree, () => Promise.resolve());

/**
 * Sends a person's act on a work item while something holds the turn of its
 * worktree, and gives "waits" once the act stands in that turn behind it. An
 * act that does not wait is answered instead, and then this gives the answer.
 */
export async function sentBehind(d: Daemon, c: { messages: readonly ServerMessage[]; send: (message: object) => void; until: <T>(find: () => T | undefined) => Promise<T> }, worktree: string, message: { requestId: number } & Record<string, unknown>): Promise<ServerMessage | "waits"> {
  const last = d["wordCommits"].get(worktree);
  c.send(message);
  return c.until<ServerMessage | "waits">(() => c.messages.find((m) => "requestId" in m && m.requestId === message.requestId) ?? (d["wordCommits"].get(worktree) === last ? undefined : "waits"));
}

/**
 * Waits for the answer `done` to the request `requestId`, and gives the first
 * lists the daemon sent after it, which carry what the request changed: the
 * daemon answers a request before those lists. Lists it sent for something
 * else before the answer, such as its read of the branches, are passed over:
 * on the hosted runner such lists reached a case before the answer, and the
 * case that read the first lists it held failed (#832).
 */
export async function listedAfter(c: Awaited<ReturnType<typeof client>>, requestId: number): Promise<Extract<ServerMessage, { type: "inbox" }>> {
  const done = await c.message("done", (m) => m.requestId === requestId);
  expect(done).toEqual({ type: "done", requestId });
  return c.until(() => c.messages.slice(c.messages.indexOf(done) + 1).find((m): m is Extract<ServerMessage, { type: "inbox" }> => m.type === "inbox"));
}

/** Makes a work item's directory in its worktree, uncommitted: the records root with its marker, and a `routing.md` under `threads/<name>` that names the work item's branch. Gives the directory. */
export function withDirectory(workItem: { worktree: string; branch: string | null }, name = "1-item"): string {
  const directory = join(workItem.worktree, "agentory", "threads", name);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(workItem.worktree, "agentory", "README.md"), `${MARKER}\n`);
  writeFileSync(join(directory, "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branchOf(workItem)} |\n`);
  return directory;
}

/** The record of a work item's directory as the reader reads its file, or null where no file stands. */
export function recordIn(directory: string): DecisionRecord | null {
  const file = join(directory, RECORD_FILE);
  return existsSync(file) ? readDecisionRecord(readFileSync(file, "utf8")) : null;
}

/** The file of a work item's record as bytes, or null where none stands. */
export const bytesIn = (directory: string): string | null => (existsSync(join(directory, RECORD_FILE)) ? readFileSync(join(directory, RECORD_FILE), "base64") : null);

/** What the daemon writes to its log from here until the case ends, a line for each call. */
export function logged(): string[] {
  const said: string[] = [];
  const error = console.error;
  console.error = (...parts: unknown[]) => void said.push(parts.join(" "));
  cleanups.push(() => {
    console.error = error;
  });
  return said;
}

export type Lists = { workItems: WorkItem[]; archived: WorkItem[] };
export const itemOf = (lists: Lists, id: number): WorkItem | undefined => [...lists.workItems, ...lists.archived].find((w) => w.id === id);

/**
 * Writes questions into a work item's record by hand, open and with no `asked:` line, as a park of an earlier build left them, and waits for the inbox that lists the last of them. No stage of this build parks a work item (#55).
 * The daemon reads a record at its read of the records, `commitPollMs` apart, 3 s by default, and a `readLists` asks for that read now, so no case waits out the interval for its park.
 * The helper waits for the request's `done` first: every message that read sends has then come, the inbox that lists the questions among them.
 * The `readLists` leaves the next read of the interval where it stood, so that read can come at any step after the helper: a case that counts the lists after a commit holds the interval off (`commitPollMs: 60_000`) or waits for the lists that carry its commit.
 */
export async function parkedByHand(c: Awaited<ReturnType<typeof client>>, id: number, directory: string, asking: { by?: string; questions: { asks: string; grounds: string; options?: { label: string; implies: string }[]; default?: string | null }[] }): Promise<void> {
  const file = join(directory, RECORD_FILE);
  writeFileSync(file, asking.questions.reduce((text, question) => withQuestion(text, { ...question, by: asking.by ?? null }), existsSync(file) ? readFileSync(file, "utf8") : ""));
  const last = asking.questions.at(-1)?.asks;
  const requestId = parkedRead++;
  c.send({ type: "readLists", requestId });
  await c.message("done", (m) => m.requestId === requestId);
  await c.message("inbox", (m) => itemOf(m, id)?.questions.some((question) => question.asks === last && question.answer === null) === true);
}

/** The `requestId` of the next `readLists` that `parkedByHand` sends, counted from 700: above the ids `withWorkItems` sends, and below the ids of `settled` and of `listsRead`. */
let parkedRead = 700;
