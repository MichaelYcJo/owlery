// What the cases of a repository's setup over a running daemon share, those of
// the person's approval (`daemon-setup-approval.test.ts`) and those of the
// setup the person sets (`daemon-person-setup.test.ts`) (#1094): a repository
// that holds both setup files, a daemon whose setups' commands are noted and
// start no pane, and the creation of a work item in it.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DaemonOptions } from "../src/daemon/daemon";
import { cleanups, client, daemon } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

export const COMMAND = "pnpm install\n";
/** The same command less its last character. */
export const CUT = "pnpm install";

/** A stand-in for the command of a setup's pane, which notes each command it is asked for, does what `at` does then, and starts nothing. */
export function noted(at: () => void = () => {}) {
  const asked: string[] = [];
  const setupCommandFor = (command: string): never => {
    asked.push(command);
    at();
    throw new Error("no pane in this case");
  };
  return { asked, setupCommandFor };
}

/** A repository whose main checkout holds the ignored `.env`, a `.worktreeinclude` that names it and a `.worktreesetup` that holds `COMMAND`, none of which git tracks, with a run folder beside it. */
export function repositoryWithCommand(name?: string) {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  writeFileSync(join(made.repo, ".gitignore"), ".env\n");
  git(made.repo, "add", ".gitignore");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  writeFileSync(join(made.repo, ".env"), "KEY=main\n");
  writeFileSync(join(made.repo, ".worktreeinclude"), ".env\n");
  writeFileSync(join(made.repo, ".worktreesetup"), COMMAND);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { ...made, runDir };
}

export type Made = ReturnType<typeof repositoryWithCommand>;

/** A daemon on the repository's run folder whose setups' commands are noted, with a client that was told what it holds. */
export async function running(made: Made, at?: () => void, more: Partial<DaemonOptions> = {}) {
  const { asked, setupCommandFor } = noted(at);
  const { daemon: d, url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root, setupCommandFor, now: () => 1234, ...more });
  const c = await client(url);
  await c.message("ready");
  return { d, url, c, asked };
}

let creations = 100;
/** Creates a work item with no pane in the repository, whose form showed `COMMAND` unless `more` says otherwise, and gives it as the answer carries it. */
export async function made(c: Awaited<ReturnType<typeof client>>, repo: string, more: Record<string, unknown> = {}) {
  const requestId = creations++;
  c.send({ type: "createWorkItem", requestId, repo, title: `Work ${String(requestId)}`, cols: 80, rows: 24, setupCommand: COMMAND, ...more });
  return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
}
