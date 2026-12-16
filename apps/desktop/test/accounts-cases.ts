// What the cases of the accounts' test files share: the cleanups each file
// runs after a case, the folders a case makes, a person's own config folder,
// the stand-in for `claude auth` and Claude Code's part of the accounts on it,
// a daemon on a run folder of its own with a client of it, a work item, an
// adapter that notes its starts, and the accounts messages a client was sent.
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import WebSocket from "ws";
import type { AccountLogins, RoleAdapter } from "../src/daemon/adapters/adapter";
import { claudeEnv } from "../src/daemon/adapters/claude";
import { claudeLogins } from "../src/daemon/adapters/claude-accounts";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon, type DaemonOptions } from "../src/daemon/daemon";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import type { ServerMessage } from "../src/shared/protocol";
import type { Account } from "../src/shared/protocol-accounts";
import type { HeadlessInfo, SessionInfo } from "../src/shared/protocol-sessions";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { standInFrom } from "./stand-ins";
import { described, STATE_MS, until } from "./waits";

const TOKEN = "t".repeat(64);
export const SYSTEM_DEFAULT = { id: 0, name: "System default", made: false, folder: null, signedIn: null, loginEndsAt: null, limits: [], refresh: null, keyed: null, forecasts: [] };

export const cleanups: (() => Promise<void> | void)[] = [];

/** A temporary folder, by its real path, removed after the case. */
export function folder(prefix = "owlery-accounts-"): string {
  const made = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
  cleanups.push(() => removeFolder(made));
  return made;
}

/** A config folder a person hands over, named `name` in a temporary folder of its own, so an account added by it with no login takes that name. It holds a file of its own, so a case reads whether anything in it changed. */
export function handedFolder(name = "Handed"): string {
  const made = join(folder("owlery-handed-"), name);
  mkdirSync(made);
  writeFileSync(join(made, "settings.json"), "{}\n");
  return made;
}

/** The links a folder holds, each by its name with the path it leads to. */
export function linksIn(dir: string): Record<string, string> {
  return Object.fromEntries(
    readdirSync(dir)
      .filter((name) => lstatSync(join(dir, name)).isSymbolicLink())
      .map((name) => [name, readlinkSync(join(dir, name))]),
  );
}

/** A person's own config folder: some names of the linked list, and some of a login's own, which no account's folder takes. */
export function ownFolder(): string {
  const own = folder("owlery-own-");
  writeFileSync(join(own, "settings.json"), '{"enabledPlugins":{}}\n');
  writeFileSync(join(own, "CLAUDE.md"), "Be brief.\n");
  mkdirSync(join(own, "skills"));
  mkdirSync(join(own, "projects"));
  writeFileSync(join(own, "projects", "a.jsonl"), "{}\n");
  writeFileSync(join(own, "history.jsonl"), "{}\n");
  writeFileSync(join(own, ".claude.json"), "{}\n");
  writeFileSync(join(own, ".credentials.json"), "{}\n");
  mkdirSync(join(own, "statsig"));
  return own;
}

/** The stand-in for `claude auth` in a folder of its own, made from the fixture's script (`stand-ins.ts#standInFrom`), and the calls it noted, each as its arguments and the folder `CLAUDE_CONFIG_DIR` named. */
export function authStandIn(): { cli: string; here: string; calls: () => string[] } {
  const here = folder("owlery-auth-");
  const cli = join(here, "claude");
  standInFrom(cli, join(__dirname, "fixtures", "claude-auth-stand-in", "claude"));
  return { cli, here, calls: () => (existsSync(join(here, "calls")) ? readFileSync(join(here, "calls"), "utf8").trim().split("\n") : []) };
}

/** Claude Code's part of the accounts, with the stand-in as the CLI, the environment a role session is given, and the person's own folder as `own` names it at each call. */
export function loginsOf(cli: string, own: () => string | null): AccountLogins {
  return claudeLogins({ locate: () => Promise.resolve({ cli, path: process.env.PATH ?? "/usr/bin:/bin" }), envOf: (path, at) => claudeEnv(process.env, path, at), ownFolder: own });
}

/** Each name a folder holds, with the bytes of each file, so a case reads that nothing was added, removed or written. */
export function contents(dir: string): Record<string, string> {
  return Object.fromEntries(readdirSync(dir, { recursive: true, encoding: "utf8" }).map((name) => [name, statSync(join(dir, name)).isFile() ? readFileSync(join(dir, name), "utf8") : "folder"]));
}

/** A client of the daemon that keeps every message it receives. */
export async function client(url: string) {
  const socket = new WebSocket(url);
  const messages: ServerMessage[] = [];
  socket.on("message", (raw) => messages.push(JSON.parse(String(raw)) as ServerMessage));
  await new Promise<void>((resolve, reject) => {
    socket.once("open", () => resolve());
    socket.once("error", reject);
  });
  socket.send(JSON.stringify({ type: "hello", token: TOKEN }));
  cleanups.push(() => socket.close());
  const waited = <T>(find: () => T | undefined, what: string, ms = STATE_MS): Promise<T> => until(find, what, { ms, read: () => messages });
  let nextRequest = 1000;
  /** Sends a request and gives the daemon's answer to it: its `done`, its `error`, its `workItemCreated` or its `started`. */
  const request = (message: object) => {
    const requestId = nextRequest++;
    socket.send(JSON.stringify({ ...message, requestId }));
    type Answer = Extract<ServerMessage, { type: "done" | "error" | "workItemCreated" | "started" }>;
    return waited(() => messages.find((m): m is Answer => (m.type === "done" || m.type === "error" || m.type === "workItemCreated" || m.type === "started") && m.requestId === requestId), `the answer to request ${String(requestId)}`);
  };
  return {
    messages,
    /** Waits until the find gives something, and names the find's source where it never does. */
    until: <T>(find: () => T | undefined, ms = STATE_MS): Promise<T> => waited(find, described(find), ms),
    request,
    send: (message: object) => socket.send(JSON.stringify(message)),
    message: <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true) =>
      waited(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), `a message \`${type}\` that ${described(where)} takes`),
  };
}

export type Client = Awaited<ReturnType<typeof client>>;

/** A daemon on a run folder of its own, with a client that has its `ready`. */
export async function daemon(options: Partial<DaemonOptions> = {}) {
  const root = folder("owlery-accounts-root-");
  const runDir = join(root, "run");
  mkdirSync(runDir);
  const d = new Daemon({
    token: TOKEN,
    paneKinds: PANE_KINDS,
    roleAdapter: fakeAdapter(),
    commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }),
    runDir,
    worktreesRoot: join(root, "worktrees"),
    ...options,
  });
  const port = await d.listen(0);
  cleanups.push(() => d.close());
  const c = await client(`ws://127.0.0.1:${String(port)}`);
  const ready = await c.message("ready");
  return { d, c, ready, runDir: options.runDir ?? runDir, url: `ws://127.0.0.1:${String(port)}` };
}

/** A work item in a repository of its own, and that repository's id. Its creation names no kind of pane, so it opens none (`daemon-creation-no-pane.test.ts`), unless `kind` names one. */
export async function workItemIn(c: Client, kind?: "shell"): Promise<{ workItemId: number; repositoryId: number }> {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const answer = await c.request({ type: "createWorkItem", repo: made.repo, title: "A work item", ...(kind === undefined ? {} : { kind }), cols: 80, rows: 24 });
  if (answer.type !== "workItemCreated") throw new Error(`no work item: ${JSON.stringify(answer)}`);
  return { workItemId: answer.workItem.id, repositoryId: answer.workItem.repoId };
}

/** The role the cases start a headless session as. */
export const PROOFER = { role: "proofer", stage: "round" } as const;

/** An adapter that notes the options of each start, and starts the fake adapter's session. */
export function noted(inner: RoleAdapter = fakeAdapter()): { adapter: RoleAdapter; started: object[] } {
  const started: object[] = [];
  return { adapter: { ...inner, start: (options, listener) => (started.push(options), inner.start(options, listener)) }, started };
}

/** The accounts message after `from` in which `where` holds of the account `id`. */
export const accountsAfter = (c: Client, from: number, id: number, where: (account: Account) => boolean) => c.until(() => c.messages.slice(from).find((m): m is Extract<ServerMessage, { type: "accounts" }> => m.type === "accounts" && m.accounts.some((account) => account.id === id && where(account))));

/** The accounts message that first lists the account `id`, and nothing while none has. */
export function firstListing(c: Client, id: number): Extract<ServerMessage, { type: "accounts" }> | undefined {
  return c.messages.find((m): m is Extract<ServerMessage, { type: "accounts" }> => m.type === "accounts" && m.accounts.some((account) => account.id === id));
}

/** Starts a proofer's session in the work item, with the session's own account where one is given, and gives the session once it has ended. */
export async function ended(d: Daemon, c: Client, workItemId: number, accountId?: number): Promise<HeadlessInfo> {
  const started = await d.startRoleSession(workItemId, "Who am I?", PROOFER, accountId);
  return (await c.message("headless", (m) => m.headless.id === started.id && m.headless.state !== "working")).headless;
}

/** Adds an account Owlery makes, as the Accounts dialog's press does, with no name: the sign-in pane the daemon answers with, and the daemon's word on how the add ended once the pane's process did. */
export async function added(c: Client): Promise<{ pane: SessionInfo; ended: Extract<ServerMessage, { type: "addEnded" }> }> {
  const answer = await c.request({ type: "addAccount", cols: 80, rows: 24 });
  if (answer.type !== "started") throw new Error(`no sign-in: ${JSON.stringify(answer)}`);
  return { pane: answer.session, ended: await c.message("addEnded", (m) => m.id === answer.session.id) };
}
