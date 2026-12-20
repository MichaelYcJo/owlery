// layer: daemon
// A merge of the base that git cannot finish, handed to the work item's
// crafter in the daemon's chain (`src/daemon/daemon-merge-pass.ts`, #920's
// *Scope* items 4 to 6): at a read of the watch whose merge waits only for the
// base's tip, a conflict starts the chain of a work item whose route takes
// review rounds, which leaves the merge under way in its worktree and runs the
// crafter's pass on it as a fix pass of the last round (A1). Owlery commits the
// record of the merge the pass made with the trailer that names its session
// (A3), a verifying round reads the resolution against the record (A4), and the
// inspection names that session among the builders (A5); a pass that made no
// merge is taken back and stops the chain (A7), and a merge left under way by a
// daemon that ended is taken back at the next start, where a person's is not
// (A8). Every daemon runs on the fake adapter with the suite's stand-in for
// `gh` (`chain-run.ts#ghStandIn`), on a copy of a world whose work item cleared
// on that route with its merge given to Owlery, its base a branch of a bare
// remote. What the bring-up owes from values stands in `base-bring-up.test.ts`,
// a merge that is not handed over in `daemon-bring-up.test.ts`, and the pass's
// stage on a repository in `merge-pass-stages.test.ts`.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { conflictSays } from "../src/daemon/base-bring-up";
import { MERGES_LINE } from "../src/daemon/chain/prompts";
import { BUILT_BY_TRAILER, ROUTING_TRAILER, mergePassSubject } from "../src/daemon/chain/record-names";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { Daemon } from "../src/daemon/daemon";
import { mergePassSays } from "../src/daemon/merge-pass-stages";
import { mergeRecordText } from "../src/daemon/merge-record";
import { PANE_KINDS } from "../src/daemon/pane-kinds";
import { mergeBase } from "../src/daemon/take-base";
import type { PullRequest } from "../src/shared/protocol-github";
import { repoView, viewAt } from "./chain-delegated";
import { type CrafterWork, clean, roles } from "./chain-roles";
import { PULL_REQUEST_URL, type StandingWorld, TOKEN, client, standing, standingWorld } from "./chain-run";
import { type Cleanups, NOW, VERSION, head, status } from "./chain-work-item";
import { removeFolder } from "./remove-folder";
import { git, writeStore } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const TITLES = ["Merged work"];
/** The work item's base as the clone names it, a branch of its remote `origin`, and as GitHub names it. */
const STORED_BASE = "origin/release/x";
const BASE = "release/x";
/** What the base's commit writes into `feature.txt`, which the branch's own commit wrote otherwise, so git stops their merge in conflict there. */
const BASE_GREETING = "Another greeting\n";
/** The case the merge pass adds where the two works meet, from the worktree's top, and its name. */
const MEETING = "meeting.txt";
const MEETING_CASE = `${MEETING} greets both ways`;

/** The path of the work item's directory at the worktree's head, from the worktree's top. */
function directoryOf(worktree: string): string {
  return dirname(git(worktree, "ls-tree", "-r", "--name-only", "HEAD", "--", "agentory/threads").split("\n").find((path) => path.endsWith("/routing.md")) ?? "");
}

/**
 * The work item `Merged work`, whose base is `origin/release/x`, a branch of
 * the bare remote `origin` that the clone has fetched, whose stored route is
 * the whole Owl Chain with the merge into the base, and whose chain the
 * daemon's own chain ran on the fake adapter with the proofer that finds
 * nothing: round 1, the broad gate and the inspection cleared it, wrote
 * `Merge` `Owlery` into its routing, and stopped at the pull request stage,
 * which found no `gh`, so nothing was pushed. The run folder then holds the
 * store as it was before the chain.
 */
async function handedCleared(): Promise<StandingWorld> {
  const built = await standingWorld(TITLES);
  const ends: Cleanups = [];
  try {
    git(built.made.repo, "push", "--quiet", "origin", `main:refs/heads/${BASE}`);
    git(built.made.repo, "fetch", "--quiet", "origin");
    rmSync(join(built.runDir, "work-items.json"), { force: true });
    writeStore(built.runDir, built.made.repo, built.workItems);
    const file = join(built.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => ({ ...item, baseBranch: STORED_BASE, route: { route: "whole", destination: "merge", answeredAt: NOW } }));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    const d = new Daemon({ token: TOKEN, paneKinds: PANE_KINDS, roleAdapter: roles({ proofer: clean }), commandFor: () => ({ command: "/bin/sh", args: ["-c", "sleep 30"], env: {} }), runDir: built.runDir, worktreesRoot: built.made.root, now: () => NOW, version: VERSION, gateEnv: { PATH: "/bin" } });
    const port = await d.listen(0);
    ends.push(() => d.close());
    const c = await client({ url: `ws://127.0.0.1:${String(port)}`, d }, ends);
    await c.message("ready");
    const [{ id, worktree }] = built.workItems as [(typeof built.workItems)[number]];
    if ((await c.startChain(id)) !== "done") throw new Error(`The chain of work item ${String(id)} did not start.`);
    const stopped = await c.chain(id, "stopped");
    if (!stopped.says.startsWith("The pull request stage failed: no gh stands on the PATH")) throw new Error(`The chain stopped with "${stopped.says}", and the world's chain stops at the pull request stage.`);
    if (JSON.stringify(stopped.stages.map(({ kind }) => kind)) !== JSON.stringify(["round", "gate", "inspection", "pull-request"])) throw new Error(`The world's chain ran ${JSON.stringify(stopped.stages.map(({ kind }) => kind))}, and its work item clears after round 1.`);
    for (const end of ends.splice(0).reverse()) await end();
    const routing = git(worktree, "show", `HEAD:${directoryOf(worktree)}/routing.md`);
    if (!routing.includes("| Merge | Owlery |") || !routing.includes("| Review | through the review chain |")) throw new Error(`The routing of ${worktree} does not take review rounds and delegate the merge.`);
    for (const name of readdirSync(built.runDir)) removeFolder(join(built.runDir, name));
    writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
    return built;
  } catch (error) {
    for (const end of ends.splice(0).reverse()) await end();
    removeFolder(built.base);
    throw error;
  }
}

const handedWork = world(handedCleared);

/** Moves the remote's `release/x` by a commit that writes the files given, made in a clone of the remote of its own, and gives the commit. The work item's clone does not fetch it. */
function baseMoved(made: { base: string }, remote: string, files: Record<string, string>): string {
  const mover = join(made.base, `mover-${String(readdirSync(made.base).filter((name) => name.startsWith("mover-")).length + 1)}`);
  git(made.base, "clone", "--quiet", "--branch", BASE, remote, mover);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(mover, path)), { recursive: true });
    writeFileSync(join(mover, path), text);
  }
  git(mover, "add", "--", ...Object.keys(files));
  git(mover, "commit", "--quiet", "-m", "feat: land another work (#2)");
  git(mover, "push", "--quiet", "origin", BASE);
  return head(mover);
}

/** Whether git notes a merge as under way in the worktree. */
const mergeUnderWay = (worktree: string): boolean => existsSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim()));

/** The paths git left unmerged in the worktree. */
const unmerged = (worktree: string): string[] => git(worktree, "diff", "--name-only", "--diff-filter=U").split("\n").filter((path) => path !== "");

/** Whether a prompt is the merge pass's (`merge-pass-stages.ts#mergePrompt`). */
const mergesPrompt = (prompt: string): boolean => prompt.startsWith("The merge of the base ");

/** The account block the crafter hands back for merge 1, of `feature.txt` and the case where the two works meet. */
const ACCOUNT = ["```aicd", "account: 1", "resolved: feature.txt", "how: keeps the branch's greeting and the base's after it", `case: ${MEETING_CASE}`, "```", ""].join("\n");

/** The crafter's pass that resolves the conflict in `feature.txt` with both greetings, adds the case where the two works meet, concludes the merge with `git commit --no-edit`, and hands back its account. */
function resolves(cwd: string): string {
  writeFileSync(join(cwd, "feature.txt"), `A greeting\n${BASE_GREETING}`);
  writeFileSync(join(cwd, MEETING), "Both greetings stand.\n");
  git(cwd, "add", "--", "feature.txt", MEETING);
  git(cwd, "commit", "--quiet", "--no-edit");
  return ACCOUNT;
}

/**
 * The world's work item on a copy whose daemon's crafter works as `crafter`
 * does on the merge pass's prompt, and whose proofer finds nothing, with no
 * daemon running: the store holds an open pull request #1 into `release/x` at
 * the branch's head, last pushed there, its check `inspection` passed, which
 * the next daemon's watch reads, and `stored` changes what else the store
 * holds of the work item. It moves the remote's `release/x` by a commit that
 * conflicts with the branch in `feature.txt`, and has the stand-in for `gh`
 * answer for the head the branch stands at. `crafted` holds each prompt the
 * crafter was given, and `proofed` each a proofer was.
 */
async function conflicting(crafter: CrafterWork, stored: (item: Record<string, unknown>) => Record<string, unknown> = (item) => item, wrap: (adapter: RoleAdapter) => RoleAdapter = (adapter) => adapter) {
  const crafted: string[] = [];
  const proofed: string[] = [];
  const roleAdapter = roles({
    proofer: (given, prompt) => {
      proofed.push(prompt);
      return clean(given);
    },
    crafter: (cwd, prompt) => {
      crafted.push(prompt);
      return crafter(cwd, prompt);
    },
  });
  const stood = await standing(cleanups, TITLES, { world: handedWork, roleAdapter: wrap(roleAdapter) });
  await stood.d.close();
  const [a] = stood.workItems as [(typeof stood.workItems)[number] & { branch: string }];
  const at = head(a.worktree);
  const file = join(stood.runDir, "repositories.json");
  const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
  const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 1, failure: null, base: BASE, draft: false };
  store.repositories[0]!.workItems = store.repositories[0]!.workItems.map((item) => stored({ ...item, pullRequest }));
  writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
  const moved = baseMoved(stood.made, stood.remote, { "feature.txt": BASE_GREETING });
  stood.gh.answer("view", viewAt(at));
  stood.gh.answer("repo", repoView("MERGE"));
  stood.gh.answer("compare", { out: JSON.stringify({ behind_by: 1 }) });
  stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
  const trailer = `${ROUTING_TRAILER}: ${basename(directoryOf(a.worktree))}`;
  /** The commit the bare remote holds for the branch, or null where it holds none. */
  const pushed = (): string | null => {
    const listed = git(stood.remote, "for-each-ref", "--format=%(objectname)", `refs/heads/${a.branch}`).trim();
    return listed === "" ? null : listed;
  };
  /** Starts the copy's daemon, with the stand-in for `gh`, whose watch reads the pull request at its start and again only at a `readLists`, and a client of it. */
  const start = async () => {
    const c = await client(await stood.start({ gh: stood.gh.gh, prPollMs: 60_000, prRestPollMs: 60_000 }), cleanups);
    await c.message("ready");
    return c;
  };
  return { ...stood, a, at, moved, trailer, crafted, proofed, pushed, start };
}

describe("a merge of the base that git cannot finish, handed to the crafter", () => {
  it("starts the chain on the conflict, leaves the merge under way for the crafter's pass as a fix pass of round 1 with no ref moved and nothing pushed, records the merge the pass made with the session's trailer, reads it in a verifying round, names the session in the inspection, and pushes the merged head (A1, A3, A4, A5)", async () => {
    const during: { underWay?: boolean; unmerged?: string[]; head?: string; pushed?: string | null; says?: string } = {};
    let watch: Awaited<ReturnType<typeof client>> | undefined;
    const w = await conflicting((cwd, prompt) => {
      if (!mergesPrompt(prompt)) return undefined;
      Object.assign(during, { underWay: mergeUnderWay(cwd), unmerged: unmerged(cwd), head: head(cwd), says: watch?.workItem(1)?.chain?.says });
      during.pushed = git(cwd, "ls-remote", "origin", `refs/heads/${git(cwd, "symbolic-ref", "--short", "HEAD").trim()}`).trim();
      return resolves(cwd);
    });
    const c = await w.start();
    watch = c;
    const chain = await c.chain(w.a.id, "rested");
    expect(chain.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass finished", "round finished", "gate finished", "inspection finished", "pull-request finished"]);
    expect(chain.stages[0]).toMatchObject({ kind: "fix-pass", round: 1 });
    expect(chain.stages[1]).toMatchObject({ kind: "round", round: 2 });
    // A1: the merge stood under way, with the path git marked, at the head before it, and nothing was pushed.
    expect(during).toEqual({ underWay: true, unmerged: ["feature.txt"], head: w.at, pushed: "", says: mergePassSays({ name: STORED_BASE }) });
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);

    // A3: the merge commit's parents are the head before it and the base's commit, its message holds the routing trailer, and the record's commit names the session.
    const [merged = "", recorded = ""] = git(w.a.worktree, "rev-list", "--reverse", "--first-parent", `${w.at}..HEAD`).split("\n").filter((line) => line !== "");
    expect(git(w.a.worktree, "log", "-1", "--format=%P", merged).trim()).toBe(`${w.at} ${w.moved}`);
    expect(git(w.a.worktree, "log", "-1", "--format=%(trailers:key=AICD-Routing,valueonly)", merged).trim()).toBe(basename(directoryOf(w.a.worktree)));
    const record = `${directoryOf(w.a.worktree)}/trail/merges/merge-1.md`;
    expect(git(w.a.worktree, "log", "-1", "--format=%s", recorded).trim()).toBe(mergePassSubject(1));
    expect(git(w.a.worktree, "show", "--format=", "--name-only", recorded).trim()).toBe(record);
    const builtBy = git(w.a.worktree, "log", "-1", `--format=%(trailers:key=${BUILT_BY_TRAILER},valueonly)`, recorded).trim();
    expect([builtBy.startsWith("fake-"), git(w.a.worktree, "log", "-1", "--format=%(trailers:key=AICD-Routing,valueonly)", recorded).trim()]).toEqual([true, basename(directoryOf(w.a.worktree))]);
    expect(git(w.a.worktree, "show", `${recorded}:${record}`)).toBe(
      mergeRecordText({ workItem: basename(directoryOf(w.a.worktree)), merge: { number: 1, base: STORED_BASE, commit: w.moved, onto: w.at, merged, paths: ["feature.txt"] }, account: { resolved: [{ path: "feature.txt", how: "keeps the branch's greeting and the base's after it" }], cases: [MEETING_CASE], noCase: null } }),
    );

    // A4: the verifying round's prompt names the record and holds the resolution's text as git prints it, and none of the base's own content but where the resolution kept it.
    const verifying = w.proofed.at(-1) ?? "";
    expect(verifying).toContain(`- ${MERGES_LINE} \`${record}\`.`);
    expect(verifying).toContain(git(w.a.worktree, "show", "--remerge-diff", "--format=", merged).trim().split("\n").slice(0, 6).join("\n"));
    expect(verifying).toContain(`merge \`${merged.slice(0, 7)}\`, whose resolution changed`);

    // A5: the inspection after the round names the pass's session among the builders.
    const inspection = git(w.a.worktree, "show", `HEAD:${directoryOf(w.a.worktree)}/inspection.md`);
    expect(inspection.split("\n").filter((line) => line.startsWith("built-by: ")).at(-1)).toContain(builtBy);
    expect([w.pushed(), status(w.a.worktree), mergeUnderWay(w.a.worktree)]).toEqual([head(w.a.worktree), [], false]);
  });

  it("takes back a merge the pass made none of, stops the chain with the base, the path in conflict and the crafter's reason, pushes nothing, and at the next read at the same head and commit of the base starts nothing and carries the conflict's sentence (A7)", async () => {
    const w = await conflicting((_cwd, prompt) => (mergesPrompt(prompt) ? ["```aicd", "no-merge: the two greetings cannot both be the first line.", "```", ""].join("\n") : undefined));
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass failed"]);
    expect(stopped.says).toBe(`The fix pass of round 1 failed: the crafter's pass on the merge of \`${STORED_BASE}\` at ${w.moved.slice(0, 7)}, which stopped in conflict at \`feature.txt\`, ended so: the merge was still under way, and Owlery took it back; the crafter's answer gives as its reason: the two greetings cannot both be the first line.`);
    expect([head(w.a.worktree), status(w.a.worktree), mergeUnderWay(w.a.worktree), w.pushed()]).toEqual([w.at, [], false, null]);
    c.send({ type: "readLists", requestId: 7 });
    expect(await c.until(() => (c.workItem(w.a.id)?.pullRequest?.held === conflictSays(BASE, ["feature.txt"]) ? true : undefined))).toBe(true);
    expect([w.crafted.filter(mergesPrompt).length, c.workItem(w.a.id)?.chain?.says, head(w.a.worktree)]).toEqual([1, stopped.says, w.at]);
  });

  it("takes back the merge where the pass's session failed with no answer, and stops the chain with the stage's failure and the judgment after it, pushing nothing (H2 case 2, A7)", async () => {
    const failing = fakeAdapter({ fail: "result" });
    const w = await conflicting(
      () => undefined,
      (item) => item,
      (inner) => ({ ...inner, start: (options, listener) => (mergesPrompt(options.prompt) ? failing.start(options, listener) : inner.start(options, listener)) }),
    );
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.stages.map(({ kind, state }) => `${kind} ${state}`)).toEqual(["fix-pass failed"]);
    expect(stopped.says).toMatch(/^The fix pass of round 1 failed: .*the fake adapter was told to fail; the crafter's pass on the merge of `origin\/release\/x` at [0-9a-f]{7}, which stopped in conflict at `feature.txt`, ended so: the merge was still under way, and Owlery took it back\.$/u);
    expect([head(w.a.worktree), status(w.a.worktree), mergeUnderWay(w.a.worktree), w.pushed()]).toEqual([w.at, [], false, null]);
  });

  it("takes back, at the next daemon's start, the merge a daemon that ended during the pass left under way, and hands the merge over again (A8)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), (item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }));
    git(w.made.repo, "fetch", "--quiet", "origin");
    expect(await mergeBase(w.a.worktree, w.a.branch, { name: STORED_BASE, commit: w.moved }, [w.trailer], {}, "leaves")).toBe(w.at);
    expect(mergeUnderWay(w.a.worktree)).toBe(true);
    const c = await w.start();
    await c.until(() => (w.pushed() !== null && w.pushed() === head(w.a.worktree) && c.workItem(w.a.id)?.chain?.state === "rested" ? true : undefined));
    expect(w.crafted.filter(mergesPrompt)).toHaveLength(1);
    const [merged = ""] = git(w.a.worktree, "rev-list", "--reverse", "--first-parent", `${w.at}..HEAD`).split("\n");
    expect([git(w.a.worktree, "log", "-1", "--format=%P", merged).trim(), mergeUnderWay(w.a.worktree)]).toEqual([`${w.at} ${w.moved}`, false]);
  });

  it("takes back no merge a person started under way: the chain stops on it, and its merge, its message and the head stand (A8)", async () => {
    const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined), (item) => ({ ...item, chain: { state: "running", says: "Owlery is reading the records.", stages: [], since: NOW } }));
    git(w.made.repo, "fetch", "--quiet", "origin");
    expect(() => git(w.a.worktree, "merge", "--no-edit", STORED_BASE)).toThrow();
    const message = readFileSync(resolve(w.a.worktree, git(w.a.worktree, "rev-parse", "--git-path", "MERGE_MSG").trim()), "utf8");
    const c = await w.start();
    const stopped = await c.chain(w.a.id, "stopped");
    expect(stopped.says).toContain("a merge is under way in the worktree");
    expect([mergeUnderWay(w.a.worktree), readFileSync(resolve(w.a.worktree, git(w.a.worktree, "rev-parse", "--git-path", "MERGE_MSG").trim()), "utf8"), head(w.a.worktree), unmerged(w.a.worktree), w.crafted]).toEqual([true, message, w.at, ["feature.txt"], []]);
  });
});
