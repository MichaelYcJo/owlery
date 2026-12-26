// layer: daemon
// A person's word on a chain that waits (#1248), as the daemon takes it from
// a client. `startBuildWithout` starts a build without some of the work it
// waits for (H2 and H3, scenarios S2, S3 and S5 to S9): the commit of the
// plan's block and of `routing.md`, the chain that rests on or starts once,
// and the words it refuses. `stopWaiting` stops a chain that rests on that
// work or on its request's hold (H4, S10 and S11), whose way on is a client's
// `startInspection`. Each case of the first starts a daemon on a copy of a world whose first work
// item is framed and whose chain is stored at rest on the work its build is
// built after, and whose second is made from issue #9. Every stage runs on the
// fake adapter, so no case starts an agent or reaches GitHub. What the word
// decides from values stands in `wait-word.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FRAME_SUBJECT, START_WITHOUT_SUBJECT } from "../src/daemon/chain/record-names";
import { type RouteAnswer, judgedRoutingText } from "../src/daemon/chain/routing";
import { unplannedSays } from "../src/daemon/chain/says";
import { withNoBatch } from "../src/daemon/decision-record-text";
import { NOTHING_TO_STOP_SAYS, NOT_WAITING_SAYS } from "../src/daemon/wait-word";
import { inspectionOffer } from "../src/shared/new-inspection";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import { type CrafterWork, builds, clean, crafterRouting, framedFiles, framedForBuild, noted, planOf, roles } from "./chain-roles";
import { type StandingWorld, client, heldGit, standing, standingWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NOW, TODAY, TRAILER, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { issueText } from "./daemon-archive-cases";
import { heldGit as heldAnswer } from "./daemon-run";
import { commitsIn, newest } from "./daemon-route-commit-cases";
import { routing } from "./pr-check-cases";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const PLAN = `${DIRECTORY}/frame/plan.md`;
const ROUTING = `${DIRECTORY}/routing.md`;
const GROUNDS = "That work is done in another repository.";
const planNaming = (after: string): string => `${planOf([""])}\n## Overlap with the release\n\n\`\`\`iadd\nbuild-after: ${after}\n\`\`\`\n`;
const MERGED: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "merged", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null };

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
/** The sentence and the list of a chain that waits for the issues given, none of which the daemon holds a work item for. */
const waitOn = (...issues: number[]) => ({ says: `The build waits for the work it is built after: ${issues.map(says).join("; ")}.`, waitsFor: issues.map((issue) => ({ issue, says: says(issue) })) });

/**
 * A daemon on a copy of `framed` whose store holds the first work item's chain
 * at rest on that work with no list, as a daemon of an earlier build stored it, and the second's pull request as given, merged where
 * none is, with a client, once the hold's turn of its start has written the
 * issues it waits for. `crafter` takes the place of the fake build. `started`
 * lists each session's start, and `restart` closes the daemon and starts the
 * next on the same run folder.
 */
async function waiting(options: { pullRequest?: PullRequest; crafter?: CrafterWork } = {}) {
  const { adapter, started } = noted(roles({ proofer: clean, crafter: options.crafter ?? builds, crafterSays: () => "The phase is built." }));
  const stood = await standing(cleanups, ["Cleared work", "Merged work"], { world: framed, roleAdapter: adapter, commitPollMs: 100, prPollMs: 100, prRestPollMs: 100 });
  await stood.d.close();
  const file = join(stood.runDir, "repositories.json");
  const stored = () => JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; pullRequest: PullRequest | null }[] }[] };
  const items = stored();
  for (const item of items.repositories.flatMap(({ workItems }) => workItems)) {
    if (item.id === 1) item.chain = { state: "rested", says: waitOn(7, 8).says, stages: [], since: NOW, waits: "prerequisites" };
    else item.pullRequest = options.pullRequest ?? MERGED;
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
  return { ...stood, c, worktree, started, word, stop, press, turned, plan, close, inTurn, restart, storedChain: chain };
}

/** Awaits the refusal of a word, and holds that the branch, the worktree and the chain stand as they stood before it and no session started. */
async function refused(stood: Awaited<ReturnType<typeof waiting>>, act: () => Promise<unknown>, message: string): Promise<void> {
  const [at, stands, chain] = [head(stood.worktree), status(stood.worktree), stood.c.workItem(1)?.chain];
  expect(await act()).toMatchObject({ type: "error", message });
  expect([head(stood.worktree), status(stood.worktree), stood.c.workItem(1)?.chain, stood.started.length]).toEqual([at, stands, chain, 0]);
}

describe("a person's word that a build starts without work it waits for (#1248)", () => {
  it("takes one issue out in one commit of the plan and the routing alone, and the chain rests on with the sentence and the list of the issue left, a merged issue in neither (S1, S2, S4)", async () => {
    const { c, worktree, word, plan, started } = await waiting();
    expect(c.workItem(1)?.chain).toMatchObject({ state: "rested", waits: "prerequisites", ...waitOn(7, 8) });
    const count = commitsIn(worktree);
    expect(await word([7])).toMatchObject({ type: "done" });
    const chain = await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? c.workItem(1)?.chain : undefined));
    expect(chain).toMatchObject({ state: "rested", waits: "prerequisites", ...waitOn(8) });
    expect([commitsIn(worktree) - count, newest(worktree), status(worktree)]).toEqual([1, { subject: START_WITHOUT_SUBJECT, body: TRAILER, paths: [PLAN, ROUTING] }, []]);
    expect(plan()).toBe(planNaming("#8 #9"));
    expect(readFileSync(join(worktree, ROUTING), "utf8")).toContain(`\nChanged ${TODAY} by the person, in the work item's view: the build starts without waiting for #7. Grounds: ${GROUNDS}\n`);
    expect(started).toEqual([]);
  });

  it("starts the chain once where the word takes out each issue that holds the build, leaves the merged one in the block, and refuses a second word behind it and one while the chain runs (S3, S7)", async () => {
    let finish = (): void => {};
    const building = new Promise<void>((resolve) => (finish = resolve));
    cleanups.push(() => finish());
    const { c, worktree, word, plan, started } = await waiting({
      crafter: async (cwd, prompt) => {
        await building;
        return builds(cwd, prompt);
      },
    });
    const count = commitsIn(worktree);
    const answers = await Promise.all([word([7, 8]), word([8, 7])]);
    expect(answers.map(({ type }) => type)).toEqual(["done", "error"]);
    await until(() => (started.length > 0 ? true : undefined), "the build's session");
    expect(await word([7])).toMatchObject({ type: "error", message: NOT_WAITING_SAYS });
    expect([commitsIn(worktree) - count, plan()]).toEqual([1, planNaming("#9")]);
    expect(c.workItem(1)?.chain).not.toHaveProperty("waitsFor");
    finish();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("starts the chain once where the work left in the block merges after the word (S7)", async () => {
    const { c, made, gh, word, started } = await waiting({ pullRequest: { ...MERGED, state: "open" } });
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 3 ? true : undefined));
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await c.until(() => (JSON.stringify(c.workItem(1)?.chain?.waitsFor?.map(({ issue }) => issue)) === "[9]" ? true : undefined));
    expect(started).toEqual([]);
    gh.answer("view", { out: JSON.stringify({ number: 1, url: MERGED.url, state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: git(made.repo, "rev-parse", "main").trim() }, statusCheckRollup: [] }) });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("refuses a word with no grounds, with an issue the block does not name or the build does not wait for, and on a work item whose chain waits for nothing, and writes nothing (S5)", async () => {
    const stood = await waiting();
    await refused(stood, () => stood.word([7], "  "), "Nothing was written: say why the build starts without that work.");
    await refused(stood, () => stood.word([7, 12]), `Nothing was written: ${PLAN} does not name #12 among the work its build is built after.`);
    await refused(stood, () => stood.word([9]), "Nothing was written: the build does not wait for #9.");
    await refused(stood, () => stood.word([7], GROUNDS, 2), NOT_WAITING_SAYS);
    await refused(stood, () => stood.word([7], GROUNDS, 99), "no work item 99");
  });

  it("refuses a word where the plan or the routing holds a change no commit holds, and where the worktree is not on the work item's branch, and leaves the change as it stands (S5)", async () => {
    const stood = await waiting();
    for (const path of [PLAN, ROUTING]) {
      const text = readFileSync(join(stood.worktree, path), "utf8");
      write(stood.worktree, path, `${text}\nA person's line.\n`);
      await refused(stood, () => stood.word([7]), `Nothing was written: ${path} holds a change no commit holds. Commit it or take it back first.`);
      expect(readFileSync(join(stood.worktree, path), "utf8")).toBe(`${text}\nA person's line.\n`);
      write(stood.worktree, path, text);
    }
    git(stood.worktree, "checkout", "--quiet", "--detach");
    await refused(stood, () => stood.word([7]), `Nothing was written: the worktree is not on the branch ${stood.workItems[0]?.branch ?? ""}.`);
  });

  it("refuses a word whose plan a person edited, or whose work item an archive took, while git answered what the word asked (S5)", async () => {
    const stood = await waiting();
    const answered = 'case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") true;; *) false;; esac';
    const edited = heldAnswer(stood.made.base, answered, true);
    const first = stood.word([7]);
    await until(() => (edited.waiting() ? true : undefined), "the word's read of the paths no commit holds, answered and held");
    expect(stood.inTurn()).toBe(true);
    // The read's answer came before the edit, so it lists no change, and the text read again after it does.
    write(stood.worktree, PLAN, planNaming("#7 #8"));
    edited.release();
    expect(await first).toMatchObject({ type: "error", message: `Nothing was written: ${PLAN} holds a change no commit holds. Commit it or take it back first.` });
    expect(stood.plan()).toBe(planNaming("#7 #8"));
    git(stood.worktree, "checkout", "--quiet", "--", PLAN);

    const at = head(stood.worktree);
    const archived = heldGit(cleanups, stood.made.base, answered);
    const second = stood.word([7]);
    await until(() => (archived.waiting() ? true : undefined), "the second word's read of the paths no commit holds, held");
    const archive = stood.c.asked({ type: "archiveWorkItem", requestId: 900, id: 1, running: { panes: [], headless: [] } });
    await stood.c.until(() => (stood.c.workItem(1)?.archivedAt == null ? undefined : true));
    archived.release();
    expect(await second).toMatchObject({ type: "error", message: "Nothing was written: work item 1 is archived, restore it first." });
    expect([(await archive).type, head(stood.worktree), stood.started.length]).toEqual(["done", at, 0]);
  });

  it("leaves both files as they stood where git refuses the commit, answers with git's reason and starts no chain, and takes the same word again (S6)", async () => {
    const stood = await waiting();
    refuseOnce(stood.worktree, START_WITHOUT_SUBJECT);
    const texts = () => [PLAN, ROUTING].map((path) => readFileSync(join(stood.worktree, path), "utf8"));
    const before = texts();
    await refused(stood, () => stood.word([7, 8]), "The build was not started without that work, since the commit that records it failed: the hook refuses");
    expect(texts()).toEqual(before);
    expect(await stood.word([7])).toMatchObject({ type: "done" });
    expect(newest(stood.worktree).subject).toBe(START_WITHOUT_SUBJECT);
  });

  it("starts the chain at the next daemon's start where the daemon ended after the commit and before it read the wait again (S8)", async () => {
    const stood = await waiting();
    // The hold's read of the plan at the word's commit is held, so the daemon closes with the wait unread.
    const held = heldGit(cleanups, stood.made.base, `case "$*" in *" ${head(stood.worktree)}:${PLAN}") false;; "show "*":${PLAN}") true;; *) false;; esac`);
    expect(await stood.word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (held.waiting() ? true : undefined), "the read of the wait after the word's commit, held");
    const closing = stood.close();
    held.release();
    await closing;
    expect([stood.storedChain()?.state, stood.storedChain()?.waits, stood.started.length]).toEqual(["rested", "prerequisites", 0]);
    const next = await stood.restart();
    await next.until(() => (next.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(stood.started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("stops the chain with what refused its start where nothing holds the build after the word, and does not say that other work merged (S9)", async () => {
    const stood = await waiting();
    write(stood.worktree, "loose.txt", "A change no commit holds.\n");
    expect(await stood.word([7, 8])).toMatchObject({ type: "done" });
    const chain = await stood.c.chain(1, "stopped");
    expect(chain.says).toMatch(/^The chain did not start again after its wait for the work its build is built after\. .*loose\.txt/u);
    expect(chain).not.toHaveProperty("waitsFor");
    expect([newest(stood.worktree).paths, status(stood.worktree), stood.started.length]).toEqual([[PLAN, ROUTING], ["?? loose.txt"], 0]);
  });
});

/** The chain of the work item once it rests with the wait given. */
const waitsAgain = (c: Awaited<ReturnType<typeof waiting>>["c"], waits: Chain["waits"]): Promise<Chain> =>
  c.until(() => {
    const chain = c.workItem(1)?.chain;
    return chain?.state === "rested" && chain.waits === waits ? chain : undefined;
  });

describe("the list of a wait after a commit made by hand (#1248)", () => {
  it("is written again once the daemon reads the branch's new head, and the chain starts where the commit left nothing that holds the build", async () => {
    const { c, worktree, started } = await waiting();
    write(worktree, PLAN, planNaming("#8 #9"));
    commitAll(worktree, "docs: wait for less");
    const chain = await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? c.workItem(1)?.chain : undefined));
    expect([chain, started]).toMatchObject([{ state: "rested", ...waitOn(8) }, []]);
    write(worktree, PLAN, planNaming("none"));
    commitAll(worktree, "docs: wait for nothing");
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });
});

describe("a person's stop of a chain that waits for the work its build is built after (#1248)", () => {
  const SAYS = `A person stopped the chain on ${TODAY}. It waited for the work its build is built after: #7 and #8.`;

  it("stores the chain stopped with no mark of the wait, writes nothing in the worktree, also beside a change no commit holds, and the end of the wait then starts nothing, until a press of \"Continue chain\" does (S10)", async () => {
    const { c, worktree, stop, press, turned, started } = await waiting();
    write(worktree, "loose.txt", "A person's own work.\n");
    const [at, stands] = [head(worktree), status(worktree)];
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    expect(stopped).toEqual({ state: "stopped", says: SAYS, stages: [], since: NOW });
    expect([head(worktree), status(worktree)]).toEqual([at, stands]);
    expect(await stop()).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    // The wait ends by a commit that names nothing, which the daemon reads as the branch's new head.
    git(worktree, "clean", "--quiet", "--force");
    write(worktree, PLAN, planNaming("none"));
    const freed = commitAll(worktree, "docs: wait for nothing");
    await c.until(() => (c.workItem(1)?.branchHead === freed && c.workItem(1)?.inspection === null ? true : undefined));
    await turned();
    expect([c.workItem(1)?.chain, started]).toEqual([stopped, []]);
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("starts nothing where the work merges after the stop, and rests the chain on the wait again at a press while the wait holds (S10)", async () => {
    const { c, made, gh, worktree, stop, press, turned, started } = await waiting({ pullRequest: { ...MERGED, state: "open" } });
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 3 && c.workItem(1)?.inspection === null ? true : undefined));
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    expect((await waitsAgain(c, "prerequisites")).waitsFor?.map(({ issue }) => issue)).toEqual([7, 8, 9]);
    write(worktree, PLAN, planNaming("#9"));
    commitAll(worktree, "docs: wait for less");
    await c.until(() => (c.workItem(1)?.chain?.waitsFor?.length === 1 ? true : undefined));
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    gh.answer("view", { out: JSON.stringify({ number: 1, url: MERGED.url, state: "MERGED", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "main", mergedAt: "2026-12-15T00:00:00Z", mergeCommit: { oid: git(made.repo, "rev-parse", "main").trim() }, statusCheckRollup: [] }) });
    await c.until(() => (c.workItem(2)?.pullRequest?.state === "merged" ? true : undefined));
    await turned();
    expect([c.workItem(1)?.chain, started]).toEqual([stopped, []]);
  });

  it("is judged behind a start of the chain whose checks a git holds, so the chain that started runs on and the stop is refused (S11)", async () => {
    const { c, made, worktree, stop, word, started } = await waiting();
    // The start's read of the paths no commit holds, one of its checks, told from the word's own by the plan, which the word has written by then.
    const starting = heldGit(cleanups, made.base, `case "$*" in "--no-optional-locks status "*" -z --untracked-files=all") ! grep -q '#7' '${join(worktree, PLAN)}';; *) false;; esac`);
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (starting.waiting() ? true : undefined), "the start's read of the paths no commit holds, held");
    expect(c.workItem(1)?.chain?.state).toBe("rested");
    const stopping = stop();
    starting.release();
    expect(await stopping).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(started.map(({ role }) => role?.role)).toEqual(["crafter", "proofer"]);
  });

  it("refuses a stop of a chain that waits for nothing, of one that runs and of a work item it does not hold, and leaves the chain as it stands (S11)", async () => {
    let finish = (): void => {};
    const building = new Promise<void>((resolve) => (finish = resolve));
    cleanups.push(() => finish());
    const { c, stop, word, started } = await waiting({
      crafter: async (cwd, prompt) => {
        await building;
        return builds(cwd, prompt);
      },
    });
    expect(await stop(2)).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    expect(await stop(99)).toMatchObject({ type: "error", message: "no work item 99" });
    expect(await word([7, 8])).toMatchObject({ type: "done" });
    await until(() => (started.length > 0 ? true : undefined), "the build's session");
    expect(await stop()).toMatchObject({ type: "error", message: NOTHING_TO_STOP_SAYS });
    finish();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
  });
});

/** Three work items of one request, each on its branch with one commit. `requested` writes their records and their chains. */
const together = world(() => standingWorld(["Cleared work", "Second work", "Third work"]));
/** What each route of a routing is written as, `direct` as the orchestrator judged it. */
const routed = (branch: string, route: "whole" | "inspection" | "review" | "direct"): string =>
  route === "direct"
    ? judgedRoutingText(crafterRouting(branch, { route: "left", destination: "stop", answered: TODAY }), { route: "direct", grounds: "One line changes.", look: null }, null, TODAY)
    : crafterRouting(branch, { route: route satisfies RouteAnswer["route"], destination: "stop", answered: TODAY });

/**
 * A daemon on a copy of `together`: the first and the third hold their batch,
 * with no question, and their chains are stored at rest on their request's
 * hold, and the second holds no batch, so the request holds them until `frees`
 * commits one there. The third is framed. What the first's branch holds is
 * `holds`: `plan`, a frame a crafter builds to, `framer`, no frame and a
 * routing that names the framer, and `nobody`, no frame and a routing that
 * names the crafter alone.
 */
async function requested(route: Parameters<typeof routed>[1] = "review", holds: "plan" | "framer" | "nobody" = "plan") {
  const { adapter, started } = noted(
    roles({
      proofer: clean,
      crafter: builds,
      crafterSays: () => "The phase is built.",
      framer: (cwd) => {
        const files = framedFiles(planOf([""]));
        for (const file of ["frame/design.md", "frame/plan.md", "frame/questions.md"]) write(cwd, `${DIRECTORY}/${file}`, files[file] ?? "");
      },
    }),
  );
  const stood = await standing(cleanups, ["Cleared work", "Second work", "Third work"], { world: together, roleAdapter: adapter, commitPollMs: 100 });
  await stood.d.close();
  const [first, second, third] = stood.workItems as [(typeof stood.workItems)[number], (typeof stood.workItems)[number], (typeof stood.workItems)[number]];
  const files = framedFiles(planOf([""]));
  git(first.worktree, "reset", "--quiet", "--hard", first.baseCommit ?? "main");
  const declared = routed(branchOf(first), route);
  write(first.worktree, ROUTING, holds === "framer" ? declared.replace("| Planning | the session |", "| Planning | framer |") : declared);
  write(first.worktree, `${DIRECTORY}/decisions.md`, files["decisions.md"] ?? "");
  if (holds === "plan") for (const [file, text] of Object.entries(files)) write(first.worktree, `${DIRECTORY}/${file}`, text);
  commitAll(first.worktree, holds === "plan" ? FRAME_SUBJECT : "chore: record the work item");
  git(third.worktree, "reset", "--quiet", "--hard", third.baseCommit ?? "main");
  for (const [file, text] of Object.entries({ ...files, "routing.md": crafterRouting(branchOf(third)) })) write(third.worktree, `agentory/threads/1795388700-third-work/${file}`, text);
  commitAll(third.worktree, FRAME_SUBJECT);
  const file = join(stood.runDir, "repositories.json");
  const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; chain: Chain | null; request: number | null }[] }[] };
  for (const item of stored.repositories.flatMap(({ workItems }) => workItems)) Object.assign(item, { request: 1 }, item.id === 2 ? {} : { chain: { state: "rested", says: "The work item waits for its request.", stages: [], since: NOW, waits: "request" } });
  writeFileSync(file, JSON.stringify(stored));
  const c = await client(await stood.start(), cleanups);
  await c.message("ready");
  await c.until(() => (c.workItem(1)?.chain?.says === HELD && c.workItem(1)?.inspection === null ? true : undefined));
  let requestId = 0;
  const stop = () => c.asked({ type: "stopWaiting", requestId: (requestId += 1), workItemId: 1 });
  const press = () => c.asked({ type: "startInspection", requestId: (requestId += 1), workItemId: 1 });
  const frees = (): void => {
    write(second.worktree, "agentory/threads/1795388700-second-work/routing.md", crafterRouting(branchOf(second)));
    write(second.worktree, "agentory/threads/1795388700-second-work/decisions.md", withNoBatch("", "The framer left no question for the person."));
    commitAll(second.worktree, "chore: record the second's batch");
  };
  /** Waits until the third's chain, which rests on the same hold, ran to its end. */
  const thirdRan = () => c.until(() => (c.workItem(3)?.chain?.atEnd === true ? true : undefined));
  /** The roles of the sessions started in the first's worktree, in their order. */
  const ran = () => started.filter(({ cwd }) => cwd === first.worktree).map(({ role }) => role?.role);
  return { ...stood, c, worktree: first.worktree, stop, press, frees, thirdRan, ran };
}

/** The sentence of a chain that waits for the second of `together` to be framed. */
const HELD = "The work item waits for its request's other work items to be framed: Second work.";

describe("a person's stop of a chain that rests on its request's hold (#1248)", () => {
  it("starts nothing of the work item once the request frees its others, which start as they did, and writes nothing in the worktree (S10, S11)", async () => {
    const { c, worktree, stop, frees, thirdRan, ran } = await requested();
    const [at, stands] = [head(worktree), status(worktree)];
    expect(await stop()).toMatchObject({ type: "done" });
    const stopped = await c.chain(1, "stopped");
    expect(stopped).toEqual({ state: "stopped", says: `A person stopped the chain on ${TODAY}. It waited for its request's other work items to be framed: Second work.`, stages: [], since: NOW });
    frees();
    await thirdRan();
    expect([c.workItem(1)?.chain, ran(), head(worktree), status(worktree)]).toEqual([stopped, [], at, stands]);
  });

  it("goes back to its rest at a press while the request still holds it, and the request's turn then starts it", async () => {
    const { c, stop, press, frees, ran } = await requested();
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    expect(await waitsAgain(c, "request")).toEqual({ state: "rested", says: HELD, stages: [], since: NOW, waits: "request" });
    expect(ran()).toEqual([]);
    frees();
    await c.until(() => (c.workItem(1)?.chain?.atEnd === true ? true : undefined));
    expect(ran()).toEqual(["crafter", "proofer"]);
  });

  const ROUTES = ["whole", "inspection", "review", "direct"] as const;
  // What the branch holds without a plan is read before the route's rows are, so one route stands for each there.
  it.each([...ROUTES.map((route) => ({ route, holds: "plan" as const })), { route: "review" as const, holds: "framer" as const }, { route: "review" as const, holds: "nobody" as const }])("leaves a way on under the route `$route` where the branch holds `$holds`: the view offers \"Continue chain\", and a press runs the step the records owe or rests with what the person does", async ({ route, holds }) => {
    const { c, stop, press, frees, thirdRan, ran } = await requested(route, holds);
    expect(await stop()).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    frees();
    await thirdRan();
    expect(inspectionOffer(c.workItem(1)!)).toEqual({ offers: "chain" });
    expect(await press()).toMatchObject({ type: "inspectionStarted", offered: "chain" });
    if (holds === "nobody") {
      expect(await c.until(() => (c.workItem(1)?.chain?.state === "rested" ? c.workItem(1)?.chain?.says : undefined))).toBe(unplannedSays());
      expect(ran()).toEqual([]);
    } else {
      await c.until(() => (ran().includes("crafter") ? true : undefined));
      expect(ran().slice(0, 2)).toEqual(holds === "framer" ? ["framer", "crafter"] : ["crafter"]);
    }
  });
});
