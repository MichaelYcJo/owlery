// layer: daemon
// A build that waits for an issue done elsewhere starts once a commit that
// closes that issue on GitHub is in its base (#2017), in a daemon: which turns
// ask GitHub again, what the wait says meanwhile, that a call of `gh` that
// lasts holds back no other act, and that the daemon's close ends one. Each
// case starts a daemon on a copy of a world whose first work item is framed
// with a plan that waits for #7, which no work item of the daemon is made
// from, and answers the read of the issue through the stand-in for `gh`. What
// one page of an answer says stands in `issue-done.test.ts`, the pages and
// what is kept of them in `issue-done-reads.test.ts`, and what the wait says
// in `prerequisite-hold.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { Chain } from "../src/shared/protocol-chain";
import { builds, clean, framedForBuild, noted, roles } from "./chain-roles";
import { HANG_MS, type StandingWorld, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, write } from "./chain-work-item";
import { planNaming } from "./daemon-wait-cases";
import { issuePage, mention } from "./issue-done-cases";
import { git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The first work item framed with a plan that waits for #7, and a second no case runs. */
const framed = world(async (): Promise<StandingWorld> => {
  const built = await standingWorld(["Cleared work", "Other work"]);
  framedForBuild(built.workItems[0]!, planNaming("#7"));
  return built;
});

const NONE = "Owlery holds no work item for #7 on `main`";
const waits = (says: string): string => `The build waits for the work it is built after: ${says}.`;
/** A rest wait no case lives to see end, so each read of the hold a case waits for is one it asked for. */
const NEVER_MS = 600_000;

/** A stored item of the run folder, as far as these cases write and read it. */
type Stored = { id: number; chain: Chain | null; baseBranch: string; pullRequest: object | null };

/**
 * A daemon's run folder over a copy of `framed` whose first work item's chain
 * rests on the wait, or holds the chain given, on the base given; `start`,
 * which starts a daemon on it; `chain`, that chain as the store holds it,
 * which a case reads with no client connected; `rests` and `built`, which wait
 * until the store holds it at rest with the sentence given, or with a build
 * that ended; and `closes`, which has GitHub read #7 as closed by the merged
 * pull request #40 into another branch, by its description, with the merge
 * commit given.
 */
async function waiting({ chain = { state: "rested", says: "The build waits.", stages: [], since: NOW, waits: "prerequisites" }, base = "main" }: { chain?: Chain | null; base?: string } = {}) {
  const { adapter, started } = noted(roles({ proofer: clean, crafter: builds, crafterSays: () => "The phase is built." }));
  const stood = await standing(cleanups, ["Cleared work", "Other work"], { world: framed, roleAdapter: adapter, prPollMs: 100 });
  await stood.d.close();
  const file = join(stood.runDir, "repositories.json");
  const read = () => JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Stored[] }[] };
  const first = (store: ReturnType<typeof read>): Stored => store.repositories.flatMap(({ workItems }) => workItems).find(({ id }) => id === 1)!;
  const store = read();
  Object.assign(first(store), { chain, baseBranch: base });
  writeFileSync(file, JSON.stringify(store));
  const { gh } = stood;
  const now = (): Chain | null => first(read()).chain;
  const start = async (options: Partial<DaemonOptions>) => {
    const { d, url } = await stood.start(options);
    return { d, connects: async () => client({ url, d }, cleanups) };
  };
  const rests = (says: string): Promise<Chain> => until(() => (now()?.state === "rested" && now()?.says === says ? now()! : undefined), `the first's chain at rest in the store with: ${says}`);
  const built = (): Promise<Chain> => until(() => (now()?.stages.some(({ kind }) => kind === "build") === true && now()?.state !== "running" ? now()! : undefined), "the first's build, ended, in the store");
  const closes = (merge: string): void => gh.answer("issue", { out: JSON.stringify(issuePage([mention(40, { mergeCommit: { oid: merge } })])) });
  return { ...stood, worktree: stood.workItems[0]!.worktree, started, chain: now, start, rests, built, closes };
}

/** A commit of the work elsewhere, on `main` of the clone. */
const landsOnMain = (repo: string): string => {
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the other work (#40)");
  return git(repo, "rev-parse", "HEAD").trim();
};

/** The commit the branch's one merge of the base took. */
const took = (worktree: string): string | undefined => git(worktree, "log", "--merges", "--format=%P").trim().split(" ")[1];

describe("a build that waits for an issue done elsewhere (#2017)", () => {
  it("starts by itself, with no client connected, once a pull request merged elsewhere closes the open issue and its commit is on the remote's base, which it fetches and takes; until then it reads the issue again each rest wait and says what it waits for (S1, S2, S6, S10)", async () => {
    const { made, remote, worktree, gh, start, rests, built, closes, started } = await waiting({ base: "origin/main" });
    git(made.repo, "push", "--quiet", "origin", "main");
    await start({ prRestPollMs: 100 });
    await rests(waits("Owlery holds no work item for #7 on `origin/main`"));
    // The issue's work merges into another branch of the remote, which GitHub closes no issue from.
    const landing = join(made.base, "landing");
    git(made.base, "clone", "--quiet", "--branch", "main", remote, landing);
    write(landing, "other.txt", "The other work\n");
    git(landing, "add", "other.txt");
    git(landing, "-c", "user.name=Owner", "-c", "user.email=owner@example.com", "commit", "--quiet", "-m", "feat: the other work (#40)");
    git(landing, "push", "--quiet", "origin", "HEAD:side");
    const merge = git(landing, "rev-parse", "HEAD").trim();
    git(made.repo, "fetch", "--quiet", "origin");
    closes(merge);
    await rests(waits(`#7's pull request #40 merged as ${merge.slice(0, 7)}, which \`origin/main\` does not hold yet`));
    expect(started).toEqual([]);
    git(landing, "push", "--quiet", "origin", "HEAD:main");
    await built();
    expect([took(worktree), existsSync(join(worktree, "other.txt")), gh.issueReads().length > 2]).toEqual([merge, true, true]);
  });

  it("says why GitHub did not read the issue and goes on waiting, and asks again as a window connects and as a person has the lists read, not at a turn between them (S5, S9, S10)", async () => {
    const { made, gh, start, rests, built, closes, chain } = await waiting();
    gh.answer("issue", { err: "HTTP 502: Bad Gateway\n", exit: 1 });
    const { d, connects } = await start({ prRestPollMs: NEVER_MS });
    await rests(waits(`${NONE}, and #7 was not read on GitHub: gh api graphql exited with code 1: HTTP 502: Bad Gateway`));
    closes("f".repeat(40));
    // A person's start of the chain reads the hold, by the answer kept.
    await d.startChain(1, true);
    await d["chains"].get(1);
    expect([chain()?.says.includes("HTTP 502"), gh.issueReads().length]).toEqual([true, 1]);
    const c = await connects();
    await rests(waits("#7's pull request #40 merged as fffffff, which the local branch `main` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it, and a start of the chain reads it again"));
    expect(gh.issueReads()).toHaveLength(2);
    closes(landsOnMain(made.repo));
    c.send({ type: "readLists", requestId: 1 });
    await built();
    expect(gh.issueReads()).toHaveLength(3);
  });

  it("answers a person's creation while a read of the issue lasts, and starts the build once the read ends (S10)", async () => {
    const { made, gh, start, built, closes, chain } = await waiting();
    const merge = landsOnMain(made.repo);
    gh.answer("issue", { held: true });
    const { connects } = await start({ prRestPollMs: NEVER_MS });
    await until(() => (gh.issueReads().length === 1 ? true : undefined), "the turn's read of the issue");
    const c = await connects();
    const answer = await c.asked({ type: "createWorkItem", requestId: 5, repo: made.repo, title: "New work", kind: "shell", cols: 80, rows: 24 });
    expect([answer.type, chain()?.says, gh.issueReads().length]).toEqual(["done", "The build waits.", 1]);
    closes(merge);
    gh.release("issue");
    await built();
  });

  it("starts the build where the daemon holds a work item of the issue whose pull request was closed without a merge, once another pull request closes the issue and the base holds its commit (S7)", async () => {
    const { made, runDir, workItems, start, rests, built, closes } = await waiting();
    const second = workItems[1]!;
    write(second.worktree, "agentory/threads/1795388700-other-work/issue.md", "# Issue #7: Other work\n\nhttps://github.com/owner/project/issues/7\n");
    const file = join(runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Stored[] }[] };
    for (const item of store.repositories.flatMap(({ workItems }) => workItems)) if (item.id === 2) Object.assign(item, { issue: { number: 7, url: "https://github.com/owner/project/issues/7" }, pullRequest: { number: 1, url: "https://github.com/owner/project/pull/1", state: "closed", head: "a".repeat(40), pushed: "a".repeat(40), checks: "passed", list: [], listCount: 0, readAt: NOW, failure: null } });
    writeFileSync(file, JSON.stringify(store));
    await start({ prRestPollMs: 100 });
    await rests(waits("#7 (Other work)'s pull request #1 was closed without a merge"));
    closes(landsOnMain(made.repo));
    await built();
  });

  it.each([
    ["the turn of a chain at rest", undefined],
    ["the run of a chain a person starts", null],
  ])("ends a read of the issue under way as the daemon closes, in %s, and writes nothing of it (S11)", async (_, resting) => {
    const { gh, start, chain, rests } = await waiting({ chain: resting });
    gh.answer("issue", { hangs: true });
    const { d } = await start({ prRestPollMs: NEVER_MS });
    if (resting === null) await d.startChain(1, true);
    await until(() => (gh.issueReads().length === 1 ? true : undefined), "the read of the issue");
    const before = chain();
    expect(before?.state).toBe(resting === null ? "running" : "rested");
    const from = Date.now();
    await d.close();
    expect(Date.now() - from).toBeLessThan(HANG_MS / 2);
    expect(chain()).toEqual(before);
    expect(gh.issueReads()).toHaveLength(1);
    // The next daemon reads the issue, and the chain rests on what it gives.
    gh.answer("issue", {});
    await start({ prRestPollMs: NEVER_MS });
    await rests(waits(NONE));
  });
});
