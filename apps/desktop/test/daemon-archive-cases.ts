// What the files of the archive that removes a work item's folder share: the
// app's setup command, a repository whose setup notes each run and one whose
// setup prints the work item's ports, the work a worktree holds, what a
// folder and git hold of it, and the plans and requests of an archive and a
// restore. The cases stand in `daemon-archive.test.ts`, and those that read a
// pane in `daemon-archive-panes.test.ts`.
// It also holds the text of an `issue.md` and the archive that removes a
// folder, which the cases of an archived work item's issue read too.
import { createHash } from "node:crypto";
import { lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { issueRecordText } from "../src/daemon/issue-record";
import { portsEnv } from "../src/daemon/worktree-ports";
import type { WorkItemPorts } from "../src/shared/protocol-work-item";
import { git } from "./repositories";
import { NONE_RUNNING, client } from "./daemon-run";
import { repository } from "./daemon-work-items-cases";

/** The app's setup command, with `/bin/sh` in place of the person's login shell. */
export const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });

/** A temporary repository that ignores `.env` and `node_modules/`, whose `.worktreesetup` appends a line to `setup-runs.txt`. */
export function repositoryWithSetup() {
  const made = repository();
  writeFileSync(join(made.repo, ".gitignore"), ".env\nnode_modules/\n");
  writeFileSync(join(made.repo, "gone.txt"), "deleted at the archive\n");
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  writeFileSync(join(made.repo, ".worktreesetup"), "echo ran >> setup-runs.txt");
  return made;
}

/** Gives the worktree one commit, one changed file, one staged change, one untracked executable and link, `.env` and an ignored folder. */
export function withWork(worktree: string): void {
  const at = (path: string) => join(worktree, path);
  writeFileSync(at("committed.txt"), "committed\n");
  git(worktree, "add", "committed.txt");
  git(worktree, "commit", "--quiet", "-m", "work");
  writeFileSync(at("README.md"), "changed\r\nnot staged\r\n");
  writeFileSync(at("staged.txt"), "staged\n");
  git(worktree, "add", "staged.txt");
  unlinkSync(at("gone.txt"));
  writeFileSync(at("untracked.sh"), "#!/bin/sh\n", { mode: 0o755 });
  symlinkSync("README.md", at("link"));
  writeFileSync(at(".env"), "KEY=work\n");
  mkdirSync(at("node_modules/dep"), { recursive: true });
  writeFileSync(at("node_modules/dep/index.js"), "dependency\n");
}

/** Each path of a folder but its `.git` and those `skip` names, with its mode and bytes or its link's target. */
export function filesOf(folder: string, skip: readonly string[]): Record<string, string> {
  const found: Record<string, string> = {};
  const walk = (relative: string): void => {
    for (const name of readdirSync(join(folder, relative))) {
      const path = relative === "" ? name : `${relative}/${name}`;
      if (path === ".git" || skip.includes(path)) continue;
      const stats = lstatSync(join(folder, path));
      if (stats.isSymbolicLink()) found[path] = `link ${readlinkSync(join(folder, path))}`;
      else if (stats.isDirectory()) walk(path);
      else found[path] = `${(stats.mode & 0o777).toString(8)} ${createHash("sha1").update(readFileSync(join(folder, path))).digest("hex")}`;
    }
  };
  walk("");
  return found;
}

/** What git says of a worktree: its status, its staged diff and its head. */
export const gitSays = (worktree: string) => [git(worktree, "status", "--porcelain=v1", "-z", "--untracked-files=all"), git(worktree, "diff", "--cached"), git(worktree, "rev-parse", "HEAD")];

type Client = Awaited<ReturnType<typeof client>>;
let asked = 500;
/** Asks the daemon for the plan of an archive that removes the work item's folder. */
export async function archivePlanOf(c: Client, id: number) {
  const requestId = asked++;
  c.send({ type: "planArchive", requestId, id });
  return c.message("archivePlan", (m) => m.requestId === requestId);
}
/** Asks the daemon for the plan of a restore of the work item. */
export async function restorePlanOf(c: Client, id: number) {
  const requestId = asked++;
  c.send({ type: "planRestore", requestId, id });
  return c.message("restorePlan", (m) => m.requestId === requestId);
}
/** Sends a request and gives the daemon's answer to it: `done`, `started` or `error`. */
export async function answerTo(c: Client, message: { type: string; [key: string]: unknown }) {
  const requestId = asked++;
  c.send({ ...message, requestId });
  return c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "started" || m.type === "error") && m.requestId === requestId));
}

/** Archives the work item with its folder removed, with nothing running in it, and gives the daemon's answer. */
export async function archiveRemoving(c: Client, id: number) {
  const { stamp } = await archivePlanOf(c, id);
  return answerTo(c, { type: "archiveWorkItem", id, running: NONE_RUNNING, removeFolder: { stamp, keep: [] } });
}

/** The issue of a number as the lists and a store's manifest name it. */
export const issueNamed = (number: number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}` });
/** The `issue.md` of a work item picked from the issue of that number. */
export const issueText = (number: number): string => issueRecordText({ ...issueNamed(number), state: "open", labels: [], assignees: [], updatedAt: "", author: "owner", createdAt: "2026-12-20T09:00:00Z", body: "Do it.", comments: [] }, Date.UTC(2026, 11, 20));

/** A setup that prints the block its pane's environment holds, and writes nothing into the worktree. */
export const PRINTS_PORTS = 'echo "ports=$OWLERY_PORT/$OWLERY_PORT_COUNT/$PORT"';
/** The app's setup command with the work item's block in its environment, with `/bin/sh` in place of the person's login shell. */
export const withPorts = (command: string, id: number, ports: WorkItemPorts | null) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id), ...portsEnv(ports) } });
/** A temporary repository whose `.worktreesetup` prints the block. */
export function repositoryPrintingPorts() {
  const made = repository();
  writeFileSync(join(made.repo, ".worktreesetup"), PRINTS_PORTS);
  return made;
}
/** The ids of the panes of a work item whose process runs, as an archive names them. */
export const runningOf = async (url: string, id: number) => ({ panes: (await (await client(url)).message("ready")).sessions.filter((s) => s.alive && s.workItemId === id).map((s) => s.id), headless: [] });
