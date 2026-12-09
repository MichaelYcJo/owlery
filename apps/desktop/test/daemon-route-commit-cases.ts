// What the files of the commit of the person's change of a work item's route
// share: the person's clock and day, the reads of a worktree and of the
// store, the repository put on the Owl Chain, a directory whose routing is
// declared, the change sent, the short pass and retry, and the waits on what
// the lists carry. The cases stand in `daemon-route-commit.test.ts`, and
// those whose change waits for a pane in `daemon-route-commit-panes.test.ts`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { dayOf, routingText } from "../src/daemon/chain/routing";
import { MARKER } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, git } from "./repositories";
import { client } from "./daemon-run";

type Client = Awaited<ReturnType<typeof client>>;

/** The day the cases' daemon gives a change, on the person's clock. */
export const NOW = Date.UTC(2026, 10, 30, 12);
export const DAY = dayOf(NOW);
/** What git says of the worktree's changes, a line for each path. */
export const status = (worktree: string): string[] => git(worktree, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "").sort();
/** How many commits the worktree's branch holds. */
export const commitsIn = (worktree: string): number => Number(git(worktree, "rev-list", "--count", "HEAD"));
/** The newest commit of the worktree's branch: its subject, the rest of its message, and the paths it changed. */
export const newest = (worktree: string) => ({
  subject: git(worktree, "log", "-1", "--format=%s").trim(),
  body: git(worktree, "log", "-1", "--format=%b").trim(),
  paths: git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n"),
});
/** The work items of the run folder's store, as the file holds them. */
export const storedItems = (runDir: string) => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; route: { route: string; destination: string | null; in?: string } | null; routeChange: unknown }[] }[] }).repositories.flatMap(({ workItems }) => workItems);
/** Puts the repository on the Owl Chain, as the view reads it at a change, and gives each worktree a records root, committed. */
export const onOwlChain = (made: { repo: string }, worktrees: readonly string[]): void => {
  mkdirSync(join(made.repo, ".github", "workflows"), { recursive: true });
  writeFileSync(join(made.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
  for (const worktree of worktrees) {
    mkdirSync(join(worktree, "agentory"), { recursive: true });
    writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", "chore: records");
  }
};
/** The pass over the owed words and the first wait of a retry, short, so a case waits on what happens. */
export const QUICK = { wordPassMs: 50, wordRetryMs: 200 } as const;
/** The subject of the commit that holds a change. */
export const CHANGED = "chore: record the person's change of the work item's route";
/** Puts the repository on the Owl Chain and commits in the worktree a directory whose routing declares the whole Owl Chain and "Open the pull request". Gives the directory's place in the worktree and its routing's file. */
export const declared = (made: { repo: string }, workItem: WorkItem, name = "1795925900-routed"): { place: string; routing: string } => {
  onOwlChain(made, [workItem.worktree]);
  const place = `agentory/threads/${name}`;
  const routing = join(workItem.worktree, place, "routing.md");
  mkdirSync(join(workItem.worktree, place), { recursive: true });
  writeFileSync(routing, routingText(name, branchOf(workItem), DAY, null, { route: "whole", destination: "pull-request", answered: DAY }));
  git(workItem.worktree, "add", "--all");
  git(workItem.worktree, "commit", "--quiet", "-m", "chore: declare the work item's routing");
  return { place, routing };
};
/** Sends the person's change of the work item's route, and waits for its `done`. */
export const change = async (c: Client, requestId: number, workItemId: number, route: { route: string; destination: string | null }, grounds: string): Promise<void> => {
  c.send({ type: "changeRoute", requestId, workItemId, route, grounds });
  expect(await c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId))).toEqual({ type: "done", requestId });
};
/** The work item as the newest inbox carries it. */
export const lastOf = (c: Client, workItemId: number): WorkItem | undefined => c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter((each) => each.id === workItemId) : [])).at(-1);
/** Waits until the newest inbox carries this `routeOwed` for the work item. */
export const routeRests = (c: Client, workItemId: number, routeOwed: WorkItem["routeOwed"]): Promise<true> => c.until(() => (JSON.stringify(lastOf(c, workItemId)?.routeOwed) === JSON.stringify(routeOwed) ? true : undefined));
