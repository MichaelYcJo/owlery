// layer: daemon
// A stranger's fork pull request of the work item's branch name, which GitHub
// lists for the branch beside or in place of the work item's own (#1510):
// the chain's pull request stage and a person's press leave it alone and open
// the work item's own. Each case starts a daemon on a copy of one world of
// real git, with a bare remote the world made and a stand-in for `gh` that
// lists the fork's pull request as GitHub lists one, with
// `isCrossRepository` true; no case starts an agent, and nothing reaches
// GitHub. A case here also holds that both callers give the sending the
// pull request the work item stores, which the sending keeps though GitHub
// lists it from a fork. Which listed pull requests the sending keeps stands in
// `pull-request-send-head.test.ts`, and the stage's other calls of `gh` in
// `chain-pull-request.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, client, standing, stageWorld } from "./chain-run";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { branchOf } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its branch's code alone, so its head holds no inspection. */
const builtWork = world(() => stageWorld("built"));
/** The same work item once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));

/** The address of the stranger's fork pull request, which GitHub gives in the repository's own pull requests. */
const FORK_URL = "https://github.com/owner/project/pull/7";
/** The body the stranger wrote. */
const FORK_BODY = "A stranger's words about their own change.\n";

/** The list `gh pr list --head <branch>` prints where a stranger's fork holds a branch of the name `branch` with an open pull request into the repository. */
const forkListed = (branch: string): string => JSON.stringify([{ number: 7, url: FORK_URL, headRefOid: "f".repeat(40), headRefName: branch, body: FORK_BODY, isCrossRepository: true }]);

/** Each call of the stand-in for gh by its first two arguments, as `pr list`. */
const callsOf = (calls: readonly (readonly string[])[]): string[] => calls.map((call) => call.slice(0, 2).join(" "));

describe("a stranger's fork pull request of the work item's branch name", () => {
  it("is left alone by the chain's pull request stage, which opens the work item's own beside it with gh pr create, edits no body, and stores the one it opened (#1510, Done when)", async () => {
    const { c, workItems, gh } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const a = workItems[0]!;
    gh.answer("list", { out: forkListed(branchOf(a)) });
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "rested");
    const calls = gh.calls();
    expect(callsOf(calls)).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    expect(calls[2]?.slice(0, 4)).toEqual(["pr", "create", "--head", branchOf(a)]);
    // No call names the stranger's pull request, so its body stays as its author wrote it.
    expect(calls.filter((call) => call.includes(FORK_URL))).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, url: PULL_REQUEST_URL, state: "open" });
    expect(chain.says).toBe("Pull request #1 is open.");
  });

  it("is left alone by a person's press at a cleared head and on a hotfix branch, which open the work item's own, and is kept neither with the work item nor with the repository (#1510, scenario S1)", async () => {
    const press = async (stood: Awaited<ReturnType<typeof standing>>): Promise<Extract<ServerMessage, { requestId: number }>> => stood.c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 });
    const cleared = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    cleared.gh.answer("list", { out: forkListed(branchOf(cleared.workItems[0]!)) });
    expect(await press(cleared)).toEqual({ type: "pullRequestOpened", requestId: 90, workItemId: 1, number: 1, url: PULL_REQUEST_URL, opened: true, under: "cleared" });
    expect(callsOf(cleared.gh.calls())).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    expect(cleared.gh.calls().filter((call) => call.includes(FORK_URL))).toEqual([]);
    expect(await cleared.c.until(() => cleared.c.workItem(1)?.pullRequest ?? undefined)).toMatchObject({ number: 1, url: PULL_REQUEST_URL });

    const hot = await standing(cleanups, ["Cleared work"], { world: builtWork });
    // The worlds' branch, `owlery/cleared-work`, is a hotfix branch once the base names the prefix `owlery/`.
    const config = join(hot.made.repo, "agentory", "config.json");
    write(hot.made.repo, "agentory/config.json", `${JSON.stringify({ ...(JSON.parse(readFileSync(config, "utf8")) as Record<string, unknown>), "Hotfix prefix": "owlery/" }, null, 2)}\n`);
    commitAll(hot.made.repo, "chore: name the hotfix prefix");
    hot.gh.answer("list", { out: forkListed(branchOf(hot.workItems[0]!)) });
    expect(await press(hot)).toEqual({ type: "pullRequestOpened", requestId: 90, workItemId: 1, number: 1, url: PULL_REQUEST_URL, opened: true, under: "hotfix" });
    expect(callsOf(hot.gh.calls())).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    // The lists count the pull request kept with the repository once the press stored it.
    await hot.c.until(() => ((hot.c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined)?.repositories[0]?.hotfixPullRequests === 1 ? true : undefined));
    const store = JSON.parse(readFileSync(join(hot.runDir, "repositories.json"), "utf8")) as { repositories: { hotfixPullRequests?: { url: string }[] }[] };
    expect(store.repositories[0]?.hotfixPullRequests?.map(({ url }) => url)).toEqual([PULL_REQUEST_URL]);
    expect(await hot.c.until(() => hot.c.workItem(1)?.pullRequest ?? undefined)).toMatchObject({ number: 1, url: PULL_REQUEST_URL });
  });

  it("is told from the pull request the work item stores, which GitHub lists from a fork too: the stage and the press tie the stored one, reopened on GitHub, and leave the stranger's alone (#1510, scenario S4)", async () => {
    // The work item stores its pull request #1 closed, as a daemon started on that store reads it, and GitHub lists it open again beside the stranger's, both from a fork.
    const stored = async (stood: Awaited<ReturnType<typeof standing>>): Promise<Awaited<ReturnType<typeof client>>> => {
      const at = head(stood.workItems[0]!.worktree);
      await stood.d.close();
      const file = join(stood.runDir, "repositories.json");
      const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
      store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "closed", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
      writeFileSync(file, JSON.stringify(store));
      stood.gh.answer("list", { out: JSON.stringify([{ number: 7, url: FORK_URL, headRefOid: "f".repeat(40), body: FORK_BODY, isCrossRepository: true }, { number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "", isCrossRepository: true }]) });
      const c = await client(await stood.start(), cleanups);
      await c.message("ready");
      expect(c.workItem(1)?.pullRequest?.state).toBe("closed");
      return c;
    };
    const staged = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const c = await stored(staged);
    expect(await c.startChain(1)).toBe("done");
    await c.chain(1, "rested");
    const pressed = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    expect(await (await stored(pressed)).asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened", url: PULL_REQUEST_URL, opened: false });
    // The chain's turn reads the stored pull request before the stage, and a press ties it with no such read.
    for (const [stood, before] of [[staged, [`pr view ${PULL_REQUEST_URL}`]], [pressed, []]] as const) {
      expect(stood.gh.calls().slice(0, before.length + 3).map((call) => call.slice(0, 3).join(" "))).toEqual([...before, "pr list --head", `pr edit ${PULL_REQUEST_URL}`, `pr view ${PULL_REQUEST_URL}`]);
      expect(stood.gh.calls().filter((call) => call.includes(FORK_URL))).toEqual([]);
    }
  });
});
