// What the runs of the orchestrator's judgments for a repository with real
// sessions share (`role-session-proposal.test.ts`,
// `role-session-release-number.test.ts`): an adapter that notes where each
// session starts and what git says of that folder, and the wait for that
// folder's removal (#2247's `frame/design.md` S1, S2, S6); and an adapter that
// lets a session's commands run, so the system alone answers them (S3 to S5).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { basename } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { until } from "./waits";

/** A git command's output in a folder, under the person's environment `env`. */
const said = (cwd: string, env: Record<string, string>, ...args: string[]): string => execFileSync("git", args, { cwd, env, encoding: "utf8" });

/** The adapter given, which notes each start: the session's folder, its first level, each file git ignores or does not know there, the commit it stands at, every commit its store holds, and the id of its process once it runs. */
export function judged(real: RoleAdapter, env: Record<string, string>) {
  const starts: { folder: string; entries: string[]; strange: string; head: string; commits: string[]; pid?: number }[] = [];
  const roleAdapter: RoleAdapter = {
    ...real,
    start: async (options, listener) => {
      const folder = options.cwd;
      const noted: (typeof starts)[number] = { folder, entries: readdirSync(folder).sort(), strange: said(folder, env, "status", "--porcelain", "--ignored"), head: said(folder, env, "rev-parse", "HEAD").trim(), commits: said(folder, env, "cat-file", "--batch-all-objects", "--batch-check=%(objecttype) %(objectname)").split("\n").flatMap((line) => (line.startsWith("commit ") ? [line.slice("commit ".length)] : [])) };
      starts.push(noted);
      const run = await real.start(options, listener);
      noted.pid = run.pid;
      return run;
    },
  };
  /** Waits until no folder a session started in stands, which follows the end of the session's process, and gives the names of the folders. */
  const removed = async (): Promise<string[]> => {
    await until(() => (starts.every(({ folder }) => !existsSync(folder)) ? true : undefined), "the removal of the session's folder", { ms: 60_000, poll: 1000, read: () => starts.map(({ folder }) => folder) });
    return starts.map(({ folder }) => basename(folder));
  };
  return { roleAdapter, starts, removed };
}

/** The adapter given, which lets each command run that a session asks for while `lets` says so, in the place of the daemon's grant, and keeps the command with whether it failed. Every other request goes to the daemon. */
export function lettingRun(real: RoleAdapter, lets: () => boolean) {
  const commands: { text: string; failed: boolean }[] = [];
  const roleAdapter: RoleAdapter = {
    ...real,
    start: async (options, listener) => {
      const asked = new Map<string, { text: string; failed: boolean }>();
      const run = await real.start(options, (event) => {
        if (event.type === "call-failed" && asked.has(event.id)) asked.get(event.id)!.failed = true;
        if (event.type !== "permission" || event.action !== "run" || !lets()) return listener(event);
        const command = { text: event.text, failed: false };
        asked.set(event.id, command);
        commands.push(command);
        run.answer(event.id, { allow: true });
      });
      return run;
    },
  };
  return { roleAdapter, commands };
}
