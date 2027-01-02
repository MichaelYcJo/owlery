// What the files of a person's word on a chain that waits share
// (`daemon-wait-word.test.ts` and `daemon-wait-stop.test.ts`, #1248): a daemon
// whose first work item is framed and rests on the work its build is built
// after, and whose second is made from issue #9, and the sentence and the list
// of that wait.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { type CrafterWork, builds, clean, framedForBuild, noted, planOf, roles } from "./chain-roles";
import { type StandingWorld, client, pullRequestUrl, standing, standingWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NOW, commitAll, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { routing } from "./pr-check-cases";
import { world } from "./worlds";

export const PLAN = `${DIRECTORY}/frame/plan.md`;
export const ROUTING = `${DIRECTORY}/routing.md`;
export const GROUNDS = "That work is done in another repository.";
export const planNaming = (after: string): string => `${planOf([""])}\n## Overlap with the release\n\n\`\`\`iadd\nbuild-after: ${after}\n\`\`\`\n`;
export const MERGED: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null };

/** The two work items, the first framed with a plan that waits for #7, #8 and #9, the second with the records of issue #9. Their chains and the second's pull request are stored by `waiting`. */
const framed = world(async (): Promise<StandingWorld> => {
  const built = await standingWorld(["Cleared work", "Merged work"]);
  const [first, second] = built.workItems as [(typeof built.workItems)[number], (typeof built.workItems)[number]];
  framedForBuild(first, planNaming("#7 #8 #9"));
  write(second.worktree, "agentory/threads/1795388700-merged-work/routing.md", routing("1795388700-merged-work", second.branch ?? ""));
  write(second.worktree, "agentory/threads/1795388700-merged-work/issue.md", issueText(9));
  commitAll(second.worktree, "docs: the records");
  return built;
});

const says = (issue: number): string => `Owlery holds no work item for #${String(issue)} on \`main\``;
/** The sentence and the list of a chain that waits for the issues given, none of which the daemon holds a work item for, so each wait is the person's. */
export const waitOn = (...issues: number[]) => ({ says: `The build waits for the work it is built after: ${issues.map(says).join("; ")}.`, waitsFor: issues.map((issue) => ({ issue, says: says(issue), person: true as const })) });

/**
 * A daemon on a copy of `framed` whose store holds the first work item's chain
 * at rest on that work with no list, as a daemon of an earlier build stored it, and the second's pull request as given, merged where
 * none is, with a client, once the hold's turn of its start has written the
 * issues it waits for. No turn of the hold comes by itself while a case lives,
 * so each one a case waits for is one an act asked for; a case that has the
 * watch read an open pull request again gives its rest wait as `restMs`.
 * `own` is the first work item's pull request, none where none is given.
 * `crafter` takes the place of the fake build. `started`
 * lists each session's start, and `restart` closes the daemon and starts the
 * next on the same run folder.
 */
export async function waiting(cleanups: Cleanups, options: { pullRequest?: PullRequest; own?: PullRequest; crafter?: CrafterWork; restMs?: number } = {}) {
  const { adapter, started } = noted(roles({ proofer: clean, crafter: options.crafter ?? builds, crafterSays: () => "The phase is built." }));
  const stood = await standing(cleanups, ["Cleared work", "Merged work"], { world: framed, roleAdapter: adapter, commitPollMs: 100, prPollMs: 100, prRestPollMs: options.restMs ?? 600_000 });
  await stood.d.close();
  const file = join(stood.runDir, "repositories.json");
  const stored = () => JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; pullRequest: PullRequest | null }[] }[] };
  const items = stored();
  for (const [index, item] of items.repositories.flatMap(({ workItems }) => workItems).entries()) {
    if (item.id === 1) Object.assign(item, { chain: { state: "rested", says: waitOn(7, 8).says, stages: [], since: NOW, waits: "prerequisites" }, pullRequest: options.own ?? null });
    else item.pullRequest = options.pullRequest ?? (options.own?.number === MERGED.number ? { ...MERGED, number: 2, url: pullRequestUrl(2) } : MERGED);
    if (item.pullRequest !== null) stood.gh.pullRequestOf(item.pullRequest.number, stood.workItems[index]!.worktree);
  }
  writeFileSync(file, JSON.stringify(items));
  const worktree = stood.workItems[0]?.worktree ?? "";
  let at = await stood.start();
  const connects = async () => {
    const c = await client(at, cleanups);
    await c.message("ready");
    return c;
  };
  const c = await connects();
  await c.until(() => (c.workItem(1)?.chain?.waitsFor === undefined ? undefined : true));
  let requestId = 0;
  const word = (issues: number[], grounds = GROUNDS, workItemId = 1) => c.asked({ type: "startBuildWithout", requestId: (requestId += 1), workItemId, issues, grounds });
  const stop = (workItemId = 1) => c.asked({ type: "stopWaiting", requestId: (requestId += 1), workItemId });
  const press = () => c.asked({ type: "startInspection", requestId: (requestId += 1), workItemId: 1 });
  /** Waits until the turn of the hold asked for by then has ended. */
  const turned = () => at.d["parts"].prerequisites.turning;
  const close = () => at.d.close();
  /** Whether an act holds the worktree's turn or waits for it, which a start of the chain then waits behind. */
  const inTurn = () => at.d["wordCommits"].has(worktree);
  const restart = async () => {
    at = await stood.start();
    return connects();
  };
  const plan = (): string => readFileSync(join(worktree, PLAN), "utf8");
  const chain = (): Chain | null | undefined => stored().repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === 1)?.chain;
  return { ...stood, c, worktree, started, word, stop, press, turned, daemon: at.d, plan, close, inTurn, restart, storedChain: chain };
}
