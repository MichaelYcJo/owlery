// What the runs of the orchestrator's judgments for a repository with real
// sessions share (`role-session-proposal.test.ts`,
// `role-session-release-number.test.ts`): an adapter that notes where each
// session starts and what git says of that folder, and the wait for that
// folder's removal (#2107's `frame/design.md` S23, S24).
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { basename } from "node:path";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { until } from "./waits";

/** A git command's output in a folder, under the person's environment `env`. */
const said = (cwd: string, env: Record<string, string>, ...args: string[]): string => execFileSync("git", args, { cwd, env, encoding: "utf8" });

/** The adapter given, which notes each start: the session's folder, its first level, each file git ignores or does not know there, and the commit it stands at. */
export function judged(real: RoleAdapter, env: Record<string, string>) {
  const starts: { folder: string; entries: string[]; strange: string; head: string }[] = [];
  const roleAdapter: RoleAdapter = {
    ...real,
    start: (options, listener) => {
      const folder = options.cwd;
      starts.push({ folder, entries: readdirSync(folder).sort(), strange: said(folder, env, "status", "--porcelain", "--ignored"), head: said(folder, env, "rev-parse", "HEAD").trim() });
      return real.start(options, listener);
    },
  };
  /** Waits until no folder a session started in stands and git lists none in the repository `repo`, which follows the end of the session's process, and gives the names of the folders. */
  const removed = async (repo: string): Promise<string[]> => {
    await until(() => (starts.every(({ folder }) => !existsSync(folder) && !said(repo, env, "worktree", "list", "--porcelain").includes(folder)) ? true : undefined), "the removal of the session's worktree", { ms: 60_000, poll: 1000, read: () => said(repo, env, "worktree", "list") });
    return starts.map(({ folder }) => basename(folder));
  };
  return { roleAdapter, starts, removed };
}
