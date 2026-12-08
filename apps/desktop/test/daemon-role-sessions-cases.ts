// What the files of the group "headless sessions" share: the role bundle of the
// tree, a daemon that holds one work item, a work item whose worktree holds a
// framer's directory, and a fake adapter that notes what each session was
// started with and how many runs were stopped.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { type DaemonOptions } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { MARKER, ROOT } from "../src/shared/protocol-repository";
import { routingText } from "../src/daemon/chain/routing";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { cleanups, daemon, client } from "./daemon-run";

/** The role bundle of the tree, whose workflow a daemon given it reads each stage's model from. */
export const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);

export const told = (c: { messages: ServerMessage[] }): HeadlessInfo[] => c.messages.flatMap((m) => (m.type === "headless" ? [m.headless] : []));

/**
 * A daemon that holds one work item, and the clients connected to it. Where
 * `branch` is given, the work item checks out a branch of that name the
 * repository makes first. The creation names no kind of pane and opens none
 * (`daemon-creation-no-pane.test.ts`), unless `kind` names `shell`: then it
 * opens a shell pane.
 */
export async function withWorkItem(options: Partial<DaemonOptions> = {}, clients = 1, branch?: string, kind?: "shell") {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  if (branch !== undefined) git(made.repo, "branch", "--quiet", branch);
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, now: () => 1234, ...options });
  const connected = [];
  for (let i = 0; i < clients; i++) {
    const c = await client(url);
    await c.message("ready");
    connected.push(c);
  }
  const c = connected[0]!;
  c.send({ type: "createWorkItem", requestId: 100, repo: made.repo, title: "Asked in", ...(kind === undefined ? {} : { kind }), cols: 80, rows: 24, ...(branch === undefined ? {} : { branch }) });
  const { workItem } = await c.message("workItemCreated");
  return { daemon: d, url, clients: connected, c, workItem, repo: made.repo };
}

/** The branch a case's work item checks out where a framer's session starts in it, and the name of the directory its worktree holds for it. */
export const FRAMED_BRANCH = "framed";
export const FRAMED = "1795922966-framed-work";

/** Writes into a worktree a records root and the work item's directory, uncommitted, whose `routing.md` names `FRAMED_BRANCH`, so the daemon finds the `frame/` folder a framer's file tools write in, and gives the directory. */
export function framerDirectory(worktree: string): string {
  const directory = join(worktree, ROOT, "threads", FRAMED);
  mkdirSync(directory, { recursive: true });
  writeFileSync(join(worktree, ROOT, "README.md"), `${MARKER}\n`);
  writeFileSync(join(directory, "routing.md"), routingText(FRAMED, FRAMED_BRANCH, "2026-11-29"));
  return directory;
}

/** A daemon that holds one work item that checks out `FRAMED_BRANCH`, with its directory (`framerDirectory`), so a session of every pair, the framer's among them, starts in it. */
export async function withFramedWorkItem(options: Partial<DaemonOptions> = {}, clients = 1) {
  const held = await withWorkItem(options, clients, FRAMED_BRANCH);
  return { ...held, directory: framerDirectory(held.workItem.worktree) };
}

/** A fake adapter that also records what each session was started with, and how many runs were stopped. */
export function watched(inner: RoleAdapter = fakeAdapter()) {
  const seen = { started: [] as Parameters<RoleAdapter["start"]>[0][], stopped: 0 };
  const adapter: RoleAdapter = {
    name: inner.name,
    features: inner.features, notice: inner.notice,
    start: async (options, listener) => {
      seen.started.push(options);
      const run = await inner.start(options, listener);
      return {
        ...run,
        stop: () => {
          seen.stopped++;
          return run.stop();
        },
      };
    },
  };
  return { adapter, seen };
}
