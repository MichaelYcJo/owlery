// What the runs of the orchestrator's judgments for a repository with real
// sessions share (`role-session-proposal.test.ts`,
// `role-session-release-number.test.ts`): an adapter that notes where each
// session starts and what git says of that folder, and the wait for that
// folder's removal (#2247's `frame/design.md` S1, S2, S6).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { basename } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { until } from "./waits";

/** A git command's output in a folder, under the person's environment `env`. */
const said = (cwd: string, env: Record<string, string>, ...args: string[]): string => execFileSync("git", args, { cwd, env, encoding: "utf8" });

/** The adapter given, which notes each start: the session's folder, its first level, each file git ignores or does not know there, the commit it stands at, and every commit its store holds. */
export function judged(real: RoleAdapter, env: Record<string, string>) {
  const starts: { folder: string; entries: string[]; strange: string; head: string; commits: string[] }[] = [];
  const roleAdapter: RoleAdapter = {
    ...real,
    start: (options, listener) => {
      const folder = options.cwd;
      starts.push({ folder, entries: readdirSync(folder).sort(), strange: said(folder, env, "status", "--porcelain", "--ignored"), head: said(folder, env, "rev-parse", "HEAD").trim(), commits: said(folder, env, "cat-file", "--batch-all-objects", "--batch-check=%(objecttype) %(objectname)").split("\n").flatMap((line) => (line.startsWith("commit ") ? [line.slice("commit ".length)] : [])) });
      return real.start(options, listener);
    },
  };
  /** Waits until no folder a session started in stands, which follows the end of the session's process, and gives the names of the folders. */
  const removed = async (): Promise<string[]> => {
    await until(() => (starts.every(({ folder }) => !existsSync(folder)) ? true : undefined), "the removal of the session's folder", { ms: 60_000, poll: 1000, read: () => starts.map(({ folder }) => folder) });
    return starts.map(({ folder }) => basename(folder));
  };
  return { roleAdapter, starts, removed };
}
