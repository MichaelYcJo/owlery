// The world of a work item whose merge the person delegated, as the cases of
// its pull request and of a change of its route stand on it: the work item
// with its route and its base stored, what the stand-in for `gh` answers of
// its pull request, and the repository put on the Owl Chain. The daemon a
// case runs on stands in `chain-run.ts`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { DaemonOptions } from "../src/daemon/daemon";
import { clean, roles } from "./chain-roles";
import { type GhAnswer, PULL_REQUEST_URL, type StandingWorld, stageWorld, standing } from "./chain-run";
import { type Cleanups, NOW } from "./chain-work-item";
import { git, writeStore } from "./repositories";

/**
 * A work item `Merged work` whose stored route is the whole Owl Chain, or
 * the route given, with the merge into its base, or the destination given, and whose base is
 * `release/x`, a branch the default patterns do not match: the daemon
 * `standing` started is closed, the store is given the route and the
 * base, and a daemon started again writes them into the routing at the
 * chain's first start, so round 1 targets `release/x` and `Merge` answers
 * `Owlery` where the destination is the merge. `world` is the work item
 * `Merged work` as `standing` builds it, which the case's file built once
 * (`worlds.ts#world`), or `delegatedWorld`'s, and the daemon starts on a
 * copy of it; where none is given, `standing` builds the work item for the
 * case.
 */
export async function delegated(cleanups: Cleanups, options: Partial<DaemonOptions> & { world?: { copy(cleanups: Cleanups): Promise<StandingWorld> } }, destination = "merge", route = "whole") {
  const stood = await standing(cleanups, ["Merged work"], { roleAdapter: roles({ proofer: clean }), ...options });
  await stood.d.close();
  delegate(stood, destination, route);
  return stood;
}

/** Gives the first work item of what `standingWorld` built the base `release/x`, which it makes where the repository holds none, and the route and the destination in the run folder's store. */
function delegate(built: Pick<StandingWorld, "made" | "runDir" | "workItems">, destination: string, route: string): void {
  if (git(built.made.repo, "branch", "--list", "release/x").trim() === "") git(built.made.repo, "branch", "release/x", "main");
  // A daemon that changed nothing wrote no store of its own, and reads the work items `standing` listed.
  const file = join(built.runDir, "repositories.json");
  if (!existsSync(file)) writeStore(built.runDir, built.made.repo, built.workItems);
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const [repository] = stored.repositories;
  repository!.workItems[0] = { ...repository!.workItems[0], baseBranch: "release/x", route: { route, destination, answeredAt: NOW } };
  writeFileSync(file, JSON.stringify(stored), { mode: 0o600 });
}

/**
 * The work item `Merged work` as `delegated` gives it a route, the whole Owl
 * Chain with the merge into `release/x`, once the daemon's own chain cleared
 * it under the proofer that finds nothing (`chain-run.ts#stageWorld`): the
 * routing that names `Merge` as `Owlery`, round 1, the broad gate's run and
 * the inspector's verdict, each against `release/x`, with the run folder
 * the build started from. A chain started on a copy runs the pull request
 * stage first.
 */
export function delegatedWorld(): Promise<StandingWorld> {
  return stageWorld("cleared", ["Merged work"], {}, (built) => delegate(built, "merge", "whole"));
}

/** What gh pr view answers for the pull request at the head given, into `release/x`, each check named passed, `inspection` alone where none are named. */
export const viewAt = (at: string, more: Record<string, unknown> = {}, names = ["inspection"]): GhAnswer => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "release/x", mergedAt: null, statusCheckRollup: names.map((name) => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion: "SUCCESS", detailsUrl: null })), ...more }) });

/** Puts the repository whose main checkout is `repo` on the Owl Chain, as the window reads it at a change of a work item's route. */
export function onOwlChain(repo: string): void {
  mkdirSync(join(repo, ".github", "workflows"), { recursive: true });
  writeFileSync(join(repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
}
