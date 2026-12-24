// What the cases of the resume and of the list of a repository's
// conversations share (#61): conversations' ids, a stand-in for the person's
// shell that stays and notes each start, a repository with the default
// login's config folder of its own, a daemon whose panes are launched as the
// app's daemon launches them, a work item with a Claude Code pane, the pane
// as a client last read it, the answer of a request, and the records of the
// run folder's `panes.json`. No `claude` runs.
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { DaemonOptions } from "../src/daemon/daemon";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { paneCommands, writeHookSettings } from "../src/daemon/hooks";
import { PANES_FILE } from "../src/daemon/pane-records";
import type { ServerMessage } from "../src/shared/protocol";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import { alive } from "./built-app";
import { cleanups, client, daemon } from "./daemon-run";
import { removeFolder } from "./remove-folder";
import { temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
// The module's own `until` waits for a pane as the lists carry it, through the client's wait.
import { until as stateUntil } from "./waits";

/** Conversations' ids, as Claude Code names them. */
export const CONVERSATION = "a99099b6-accd-47d0-853b-547820b31e6d";
export const LATER = "0f3c2a51-5b7e-4d0e-9c1a-2b8d7e6f5a40";
export const SUBAGENT = "5d1e7c3b-9a24-4f60-8b1d-2c3e4f5a6b7c";

export type Client = Awaited<ReturnType<typeof client>>;
export type Made = ReturnType<typeof temporaryRepository>;

/**
 * A stand-in for the person's shell that stays: it notes its process id, writes `start` and the command it was given
 * into a file named for the pane, sends the event `event.json` holds through the hook command `hook.sh` holds where
 * both stand, runs until it is ended, and then writes `end`. No `claude` runs. Its files stand in a folder of their
 * own, removed once each shell's process is gone, after the daemon closed: the close signals a pane's process and
 * does not wait for it (`Daemon#close`). `atEnd` is a command it runs in its folder, the pane's, as the signal ends it.
 */
export function stayingShell(atEnd = ":"): { shell: string; base: string; launches: (pane: number, count: number) => Promise<string[]>; pidOf: (pane: number) => number } {
  const base = mkdtempSync(join(tmpdir(), "owlery-resume-shell-"));
  cleanups.push(async () => {
    const pids = readdirSync(base)
      .filter((name) => /^pid-\d+\.txt$/u.test(name))
      // A shell ended between the open of its file and the write of its id leaves the file empty, and an empty line is no process.
      .flatMap((name) => readFileSync(join(base, name), "utf8").split("\n").filter((line) => /^\d+$/u.test(line)).map(Number));
    await stateUntil(() => (pids.some(alive) ? undefined : true), "the end of every stand-in shell", { fails: () => `the stand-in shells ${pids.filter(alive).join(", ")} still run after the daemon closed` });
    removeFolder(base);
  });
  const shell = join(base, "staying-shell");
  standIn(shell, `log='${base}'/launches-$OWLERY_PANE_ID.txt\nprintf '%s\\n' $$ >> '${base}'/pid-$OWLERY_PANE_ID.txt\ntrap '${atEnd}; printf "end\\n" >> "$log"; exit 0' HUP TERM\nprintf 'start %s\\n' "$4" >> "$log"\n[ -f '${base}/hook.sh' ] && [ -f '${base}/event.json' ] && /bin/sh '${base}/hook.sh' < '${base}/event.json'\nwhile [ -d '${base}' ]; do sleep 0.05; done`);
  const read = (pane: number): string[] => {
    const file = join(base, `launches-${String(pane)}.txt`);
    try {
      return readFileSync(file, "utf8").split("\n").slice(0, -1);
    } catch {
      return [];
    }
  };
  const launches = (pane: number, count: number): Promise<string[]> => stateUntil(() => (read(pane).length < count ? undefined : read(pane)), `${String(count)} lines of pane ${String(pane)}`, { fails: () => `pane ${String(pane)} wrote ${String(read(pane).length)} of ${String(count)} lines: ${read(pane).join(" | ")}` });
  const pidOf = (pane: number): number => Number(readFileSync(join(base, `pid-${String(pane)}.txt`), "utf8").trim().split("\n").at(-1));
  return { shell, base, launches, pidOf };
}

/** A repository of the case's own, and the default login's config folder in a home of its own, which keeps the conversations `kept` names as stand-in transcripts. */
export function place(kept: readonly string[] = [CONVERSATION, LATER]): { made: Made; config: string; runDir: string } {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const config = join(made.base, "home", ".claude");
  mkdirSync(join(config, "projects", "-a-project"), { recursive: true });
  for (const id of kept) writeFileSync(join(config, "projects", "-a-project", `${id}.jsonl`), "");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { made, config, runDir };
}

/** The pane as the client last read it in `ready` or an `inbox`. */
export function listed(c: Client, id: number): SessionInfo | undefined {
  for (const m of [...c.messages].reverse()) if (m.type === "ready" || m.type === "inbox") return m.sessions.find((session) => session.id === id);
  return undefined;
}

/** Waits for the lists to carry the pane as `test` reads it, and gives it. */
export function until(c: Client, id: number, test: (session: SessionInfo) => boolean): Promise<SessionInfo> {
  return c.until(() => {
    const session = listed(c, id);
    return session !== undefined && test(session) ? session : undefined;
  });
}

/** The answer of the request `requestId`. */
export function answer(c: Client, requestId: number): Promise<Extract<ServerMessage, { type: "done" | "error" }>> {
  return c.until(() => c.messages.find((m): m is Extract<ServerMessage, { type: "done" | "error" }> => (m.type === "done" || m.type === "error") && m.requestId === requestId));
}

/** A daemon on the case's run folder whose panes are launched as the app's daemon launches them, with the stand-in shell, and the adapter that answers the case's config folder as the default login's, and a client of it. */
export async function resuming(at: { made: Made; config: string; runDir: string }, shell: string, options: Partial<DaemonOptions> = {}) {
  const settings = writeHookSettings(at.runDir);
  const { daemon: d, url } = await daemon({
    runDir: at.runDir,
    worktreesRoot: at.made.root,
    roleAdapter: fakeAdapter({ defaultLoginFolder: at.config }),
    commandFor: paneCommands({ SHELL: shell }, settings, join(at.runDir, "hooks.sock")),
    ...options,
  });
  const c = await client(url);
  await c.message("ready");
  return { d, c, url, settings };
}

/** Creates a work item, whose creation opens a shell pane, and starts a Claude Code pane in it, and gives the work item, the Claude Code pane and the shell's id. */
export async function claudePane(c: Client, made: Made, requestId: number): Promise<{ workItemId: number; worktree: string; branch: string | null; pane: SessionInfo; shell: number }> {
  c.send({ type: "createWorkItem", requestId, repo: made.repo, title: `Resumed ${String(requestId)}`, kind: "shell", cols: 80, rows: 24 });
  const { workItem, session: shell } = await c.message("workItemCreated", (m) => m.requestId === requestId);
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId: requestId + 1, workItemId: workItem.id });
  const { session } = await c.message("started", (m) => m.requestId === requestId + 1);
  return { workItemId: workItem.id, worktree: workItem.worktree, branch: workItem.branch, pane: session, shell: shell.id };
}

/** The records of the run folder's `panes.json`, or none where it stands not. */
export function recordsIn(runDir: string): { id: number; workItemId: number; conversation: string; working: boolean; endedAt: number | null }[] {
  try {
    return (JSON.parse(readFileSync(join(runDir, PANES_FILE), "utf8")) as { records: [] }).records;
  } catch {
    return [];
  }
}
