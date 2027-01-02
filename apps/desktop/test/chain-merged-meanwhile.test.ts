// layer: daemon
// A pull request that a person merged on GitHub while the daemon was not
// reading it (#1892): the chain reads the pull request its work item stores
// before each stage, a later stage of one turn among them, and stops where it merged, and the chain's pull request
// stage and a person's press read it again right before they would open
// another. Each case of the first group starts a daemon on a copy of one
// world of real git, with a bare remote the world made and a stand-in for
// `gh`; each case of the second calls the reads
// (`src/daemon/merged-meanwhile.ts`) on a store of its own, with the same
// stand-in. No case starts an agent, and nothing reaches GitHub. The calls of
// `gh` of a chain whose work item stores no pull request, and of one whose
// pull request stands open, stand in `chain-pull-request.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { MergedMeanwhile } from "../src/daemon/merged-meanwhile";
import type { Held } from "../src/daemon/repositories";
import { RunsKept } from "../src/daemon/run-checks";
import type { PullRequest } from "../src/shared/protocol-github";
import { pullRequestRetry } from "../src/shared/pull-request-retry";
import { askBlock, clean, fixes, noted, roles } from "./chain-roles";
import { GATE_GIVEN, type GhAnswer, HANG_MS, PULL_REQUEST_URL, client, ghStandIn, ranTwice, standing, stageWorld } from "./chain-run";
import { onOwlChain } from "./chain-delegated";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, commitsAfterMain, head, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its branch's code alone, so a chain started on it runs a round first. */
const builtWork = world(() => stageWorld("built"));
/** The same work item once its chain was cleared, so a chain started on it runs the pull request stage alone. */
const clearedWork = world(() => stageWorld("cleared"));
/** The same work item once its rounds settled, so a chain started on it runs the broad gate first, whose command a case gives. */
const settledWork = world(() => stageWorld("settled", ["Cleared work"], { gate: GATE_GIVEN }));

/** A question a stage's answer asks, which the orchestrator rules on in the same turn of the chain. */
const ASKS = askBlock({ asks: "Is the greeting's language in scope?", grounds: "The frame names no language." });

const MERGE = "c".repeat(40);
const STOPPED = "The chain stopped: the work item's pull request #1 merged, so no step of its route is left to run.";

/** What `gh pr view` answers for pull request #1 in the state given, at the head given, into `base`, with its merge commit where it merged. */
const viewed = (state: "OPEN" | "CLOSED" | "MERGED", at: string, base = "main"): GhAnswer => ({ out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state, isDraft: false, headRefOid: at, baseRefName: base, mergedAt: state === "MERGED" ? "2026-12-24T00:00:00Z" : null, mergeCommit: state === "MERGED" ? { oid: MERGE } : null, statusCheckRollup: [] }) });

/** Pull request #1 as a work item stores it, in the state given, pushed at the head given. */
const storedAs = (state: PullRequest["state"], at: string): PullRequest => ({ number: 1, url: PULL_REQUEST_URL, state, head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false });

/** Each call of the stand-in for gh by its subcommand. */
const kindsOf = (gh: { calls: () => string[][] }): string[] => gh.calls().map((call) => call[1] ?? "");

/** The branches a bare remote holds. */
const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n").filter((line) => line !== "");

describe("a chain whose pull request merged on GitHub while the daemon did not read it", () => {
  type Stood = Awaited<ReturnType<typeof standing>>;

  /** A daemon on a copy of the world given whose work item stores pull request #1 in the state given, as GitHub answers it too, with the client of that daemon. Once it gives them, the watch reads the pull request no more within the case. */
  async function storing(state: "open" | "closed", options: NonNullable<Parameters<typeof standing>[2]>, before: (stood: Stood) => void = () => undefined) {
    const stood = await standing(cleanups, ["Cleared work"], { prPollMs: 600_000, prRestPollMs: 600_000, ...options });
    const a = stood.workItems[0]!;
    await stood.d.close();
    before(stood);
    const at = head(a.worktree);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems[0]!.pullRequest = storedAs(state, at);
    writeFileSync(file, JSON.stringify(store));
    // The watch follows an open pull request, and reads it at the daemon's start and again at a client's hello. The answer to the second read names another base, so the lists show when that read ended.
    stood.gh.answer("view", viewed(state === "open" ? "OPEN" : "CLOSED", at));
    const started = await stood.start();
    if (state === "open") {
      await until(() => (stood.gh.calls().length === 1 ? true : undefined), "the watch's read at the daemon's start");
      stood.gh.answer("view", viewed("OPEN", at, "release/x"));
    }
    const c = await client(started, cleanups);
    await c.message("ready");
    if (state === "open") await c.until(() => (c.workItem(a.id)?.pullRequest?.base === "release/x" ? true : undefined));
    return { ...stood, ...started, c, a, at, calls: stood.gh.calls().length };
  }

  it("stops after the round under way when the merge comes during it: the round is recorded, no later stage starts, a change of the route that waits for the round is not committed, nothing is pushed, gh is asked for nothing but the pull request, and the work item stores the merge (S1)", async () => {
    const during: { act: () => Promise<void> } = { act: () => Promise.resolve() };
    const stood = await storing("open", {
      world: builtWork,
      roleAdapter: roles({ proofer: clean }, { work: async (_cwd, _prompt, role) => (role?.role === "proofer" ? during.act() : undefined) }),
    });
    const { c, a, gh, at } = stood;
    onOwlChain(stood.made.repo);
    during.act = async () => {
      expect((await c.asked({ type: "changeRoute", requestId: 7, workItemId: a.id, route: { route: "whole", destination: "stop" }, grounds: "Keep the branch." })).type).toBe("done");
      gh.answer("view", viewed("MERGED", at));
    };
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe(STOPPED);
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"]]);
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record review round 1");
    expect(git(a.worktree, "show", `HEAD:${DIRECTORY}/routing.md`)).toContain("| Destination | open the pull request |");
    // One read for each turn: the one before the round, and the one that found the merge.
    expect(kindsOf(gh).slice(stood.calls)).toEqual(["view", "view"]);
    expect(branchesOf(stood.remote)).toEqual([]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "merged", mergeCommit: MERGE, pushed: at });
  });

  it.each(["round", "fix-pass"] as const)("starts no ruling on the questions of a %s where the merge comes during that stage: what the stage committed stands, and nothing is committed after it (S1)", async (asking) => {
    let merge = (): void => undefined;
    const { adapter, started } = noted(
      roles(
        asking === "round"
          ? { proofer: (given) => `${ASKS}\n${clean(given)}` }
          : {
              crafter: async (cwd, prompt) => {
                merge();
                return `${ASKS}\n${String(await fixes(cwd, prompt))}`;
              },
            },
        asking === "round" ? { work: (_cwd, _prompt, role) => (role?.role === "proofer" ? merge() : undefined) } : {},
      ),
    );
    const { c, a, gh, at, calls } = await storing("open", { world: builtWork, roleAdapter: adapter, commitPollMs: 600_000 });
    merge = () => gh.answer("view", viewed("MERGED", at));
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    const ran = asking === "round" ? ["round"] : ["round", "fix-pass"];
    expect([chain.says, chain.stages.map(({ kind, state }) => [kind, state])]).toEqual([STOPPED, ran.map((kind) => [kind, "finished"])]);
    expect(started.map(({ role }) => role?.role)).toEqual(asking === "round" ? ["proofer"] : ["proofer", "crafter"]);
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe(asking === "round" ? "chore: record review round 1" : "chore: record the fix pass of round 1");
    // No read on the timer comes while the chain runs, so the lists of the stop hold what the stop itself read (#2281).
    expect(c.workItem(a.id)?.steps).toMatchObject([{ does: "Answer a question nothing ruled on: Is the greeting's language in scope?", state: "left", by: "owlery" }]);
    // One read for each turn, and the one before the ruling, which found the merge.
    expect(kindsOf(gh).slice(calls)).toEqual([...ran.map(() => "view"), "view"]);
  });

  it.each(["second run", "pass"] as const)("starts no %s after a check's run that the merge comes during, neither the second run of a check that failed over the load nor the crafter's pass on a failure whose output was lost (S1)", async (next) => {
    const out = mkdtempSync(join(tmpdir(), "owlery-merged-gate-"));
    cleanups.push(() => rmSync(out, { recursive: true, force: true }));
    // Each run notes itself and fails. The run the merge comes during, the first or the one that stands in for the lost output, waits for the case.
    const held = next === "second run" ? 1 : 2;
    const gateCommand = `echo run >> "$OUT/runs"; if [ "$(wc -l < "$OUT/runs")" -eq ${String(held)} ]; then touch "$OUT/held"; while [ -d "$OUT" ] && [ ! -e "$OUT/go" ]; do sleep 0.05; done; fi; echo " FAIL  greets"; exit 3`;
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, a, gh, at, calls, runDir } = await storing("open", { world: settledWork, gateCommand, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin", OUT: out }, roleAdapter: adapter, load: () => (next === "second run" ? 9 : 0), cores: 4 });
    // A folder where the daemon keeps what a failed run left refuses the write, so the next turn runs the check in place of the lost output.
    if (next === "pass") mkdirSync(join(runDir, "gate-output", `${String(a.id)}-failure.json`), { recursive: true });
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (existsSync(join(out, "held")) ? true : undefined));
    gh.answer("view", viewed("MERGED", at));
    writeFileSync(join(out, "go"), "");
    const chain = await c.chain(a.id, "stopped");
    expect([chain.says, chain.stages.map(({ kind, state }) => [kind, state])]).toEqual([STOPPED, Array(held).fill(["gate", "failed"])]);
    expect([started.length, readFileSync(join(out, "runs"), "utf8")]).toEqual([0, "run\n".repeat(held)]);
    // One read for each turn, and the one that found the merge.
    expect(kindsOf(gh).slice(calls)).toEqual(Array(held + 1).fill("view"));
  });

  it.each(["archived", "closed"] as const)("starts and lists no later stage of a turn where, while GitHub was asked before it, the work item was archived or the daemon closed: %s", async (change) => {
    let ask = (): void => undefined;
    const { adapter, started } = noted(roles({ proofer: (given) => `${ASKS}\n${clean(given)}` }, { work: (_cwd, _prompt, role) => (role?.role === "proofer" ? ask() : undefined) }));
    const { c, d, a, gh, at, calls, runDir } = await storing("closed", { world: builtWork, roleAdapter: adapter });
    ask = () => gh.answer("view", { ...viewed("CLOSED", at), ...(change === "archived" ? { held: true } : { hangs: true }) });
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (kindsOf(gh).length === calls + 2 ? true : undefined));
    if (change === "archived") {
      expect((await c.asked({ type: "archiveWorkItem", requestId: 2, id: a.id, running: { panes: [], headless: [] }, chain: true })).type).toBe("done");
      gh.release("view");
      expect((await c.chain(a.id, "stopped")).says).toBe(`The chain stopped: work item ${String(a.id)} is archived, restore it first.`);
    } else await d.close();
    const store = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { chain: { state: string; stages: { kind: string; state: string }[] } }[] }[] };
    expect(store.repositories[0]?.workItems[0]?.chain).toMatchObject({ state: change === "archived" ? "stopped" : "running", stages: [{ kind: "round", state: "finished" }] });
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    expect(commitsAfterMain(a.worktree).at(-1)?.subject).toBe("chore: record review round 1");
  });

  it("stops on the merge while a session of the work item still works, and does not wait for it", async () => {
    let ends = (): void => undefined;
    const stays = new Promise<void>((resolve) => {
      ends = resolve;
    });
    cleanups.push(() => ends());
    let during = (): Promise<void> => Promise.resolve();
    const { c, d, a, gh, at } = await storing("open", {
      world: builtWork,
      roleAdapter: roles({ proofer: clean }, { work: (_cwd, prompt) => (prompt.includes("Still there?") ? stays : during()) }),
    });
    let other = 0;
    during = async () => {
      other = (await d.startRoleSession(a.id, "Still there?", { role: "proofer", stage: "round" })).id;
      gh.answer("view", viewed("MERGED", at));
    };
    expect(await c.startChain(a.id)).toBe("done");
    const chain = await c.chain(a.id, "stopped");
    expect([chain.says, chain.stages.map(({ kind, state }) => [kind, state])]).toEqual([STOPPED, [["round", "finished"]]]);
    expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.id === other ? [m.headless.state] : [])).at(-1)).toBe("working");
  });

  it("runs no stage and makes no commit where a start comes after the merge, of a pull request stored open, and of one stored closed that was reopened and merged since (S2, S4)", async () => {
    for (const state of ["open", "closed"] as const) {
      const { adapter, started } = noted(roles({ proofer: clean }));
      const { c, a, gh, at, calls, remote } = await storing(state, { world: builtWork, roleAdapter: adapter });
      gh.answer("view", viewed("MERGED", at));
      expect(await c.startChain(a.id), state).toBe("done");
      const chain = await c.chain(a.id, "stopped");
      expect([chain.says, chain.stages, started, head(a.worktree)], state).toEqual([STOPPED, [], [], at]);
      expect(kindsOf(gh).slice(calls), state).toEqual(["view"]);
      expect(branchesOf(remote), state).toEqual([]);
      expect(c.workItem(a.id)?.pullRequest, state).toMatchObject({ state: "merged", mergeCommit: MERGE, pushed: at });
      // The next start is the daemon's own refusal, with no read.
      expect(await c.startChain(a.id), state).toBe("The work item's pull request #1 merged, so no step of its route is left to run.");
      expect(kindsOf(gh).slice(calls), state).toEqual(["view"]);
    }
  });

  /** The routing that ends the work item's route before the pull request, committed on its branch, so a chain on it calls gh for the read alone. */
  const stopsBefore = ({ workItems }: Stood): void => {
    const a = workItems[0]!;
    write(a.worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(a), TODAY).replace("| Destination | open the pull request |", "| Destination | stop before the pull request |"));
    commitAll(a.worktree, "chore: declare the work item's routing");
  };

  it("runs each stage it owes, reads the pull request once at each turn and changes nothing the work item stores, where GitHub gives it closed, and where each read fails, which the log says (S3, S6)", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    for (const reads of ["closed", "fails"] as const) {
      const { c, a, gh, at, calls } = await storing("closed", { world: builtWork, roleAdapter: roles({ proofer: clean }) }, stopsBefore);
      if (reads === "fails") gh.answer("view", { err: "error connecting to api.github.com\n", exit: 1 });
      const said = (): unknown[] => log.mock.calls.map(([line]) => line as unknown).filter((line) => String(line).includes("was not read before the next step"));
      const before = said().length;
      expect(await c.startChain(a.id), reads).toBe("done");
      const chain = await c.chain(a.id, "rested");
      expect(chain.stages.map(({ kind, state }) => [kind, state]), reads).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"]]);
      // One turn for each stage, and the turn the chain rested at.
      expect(kindsOf(gh).slice(calls), reads).toEqual(["view", "view", "view", "view"]);
      expect(c.workItem(a.id)?.pullRequest, reads).toEqual(storedAs("closed", at));
      expect(said().slice(before), reads).toEqual(reads === "closed" ? [] : Array(4).fill(`the pull request of work item ${String(a.id)} was not read before the next step of its chain: gh pr view exited with code 1: error connecting to api.github.com`));
    }
  });

  /** The chain of a cleared work item that stores a closed pull request, whose pull request stage is held at its list while GitHub's answer of the pull request changes to the one given, once it stopped. */
  async function changedAtList(answer: (at: string) => GhAnswer) {
    const stood = await storing("closed", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { c, a, gh, at, calls } = stood;
    gh.answer("list", { held: true });
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (kindsOf(gh).slice(calls).includes("list") ? true : undefined));
    gh.answer("view", answer(at));
    gh.release("list");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["pull-request", "failed"]]);
    // The turn's read, the stage's list and the read before the create, with no create.
    expect(kindsOf(gh).slice(calls)).toEqual(["view", "list", "view"]);
    const item = await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id) : undefined));
    return { ...stood, chain, item };
  }

  it("opens no second pull request where the merge comes between the turn's read and the create: the stage fails with a sentence that names the merged one, which is stored, and no retry is offered (S7)", async () => {
    const { chain, item, at } = await changedAtList((head) => viewed("MERGED", head));
    expect(chain.says).toBe("The pull request stage failed: the work item's pull request #1 merged into `main`, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand.");
    expect(item.pullRequest).toMatchObject({ state: "merged", mergeCommit: MERGE, pushed: at });
    expect(pullRequestRetry(item)).toEqual({ refused: "The work item's pull request #1 merged, so no step of its route is left to run." });
  });

  it("opens no second pull request where the read before the create fails: the stage fails with that reason, the stored pull request is as it was, and the retry is offered (S8)", async () => {
    const { chain, item, at } = await changedAtList(() => ({ err: "error connecting to api.github.com\n", exit: 1 }));
    expect(chain.says).toBe("The pull request stage failed: the work item's pull request #1 was not read again, so Owlery opens no other: gh pr view exited with code 1: error connecting to api.github.com.");
    expect(item.pullRequest).toEqual(storedAs("closed", at));
    expect(pullRequestRetry(item)).toEqual({ commit: item.inspection?.commit });
  });

  it("opens none at a person's press of \"Open pull request\" where the stored closed pull request merged on GitHub since, which the answer names and the lists then carry, and refuses the press with the reason where the read fails (S9)", async () => {
    const { c, a, gh, at, calls } = await storing("closed", { world: clearedWork });
    gh.answer("view", { err: "error connecting to api.github.com\n", exit: 1 });
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining("the work item's pull request #1 was not read again, so Owlery opens no other: gh pr view exited with code 1: error connecting to api.github.com") as string });
    expect(c.workItem(a.id)?.pullRequest).toEqual(storedAs("closed", at));
    gh.answer("view", viewed("MERGED", at));
    expect(await c.asked({ type: "openPullRequest", requestId: 91, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining("the work item's pull request #1 merged into `main`, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand") as string });
    expect(kindsOf(gh).slice(calls)).toEqual(["list", "view", "list", "view"]);
    expect(await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? c.workItem(a.id)?.pullRequest : undefined))).toMatchObject({ mergeCommit: MERGE, pushed: at });
  });

  it("ends the read under way at the daemon's close, and stores nothing (S11)", async () => {
    const { c, d, a, gh, at, calls, runDir } = await storing("closed", { world: builtWork, roleAdapter: roles({ proofer: clean }) });
    gh.answer("view", { ...viewed("MERGED", at), hangs: true });
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (kindsOf(gh).length > calls ? true : undefined));
    const from = Date.now();
    await d.close();
    expect(Date.now() - from).toBeLessThan(HANG_MS / 2);
    const store = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: unknown; chain: { state: string } }[] }[] };
    expect(store.repositories[0]?.workItems[0]).toMatchObject({ pullRequest: storedAs("closed", at), chain: { state: "running" } });
  });
});

describe("the reads of a stored pull request for a merge", () => {
  const AT = "a".repeat(40);
  /** The branch the reads before a create are asked for, of which the stand-in lists no merged pull request. */
  const SENT = { head: AT, names: ["feature"], pruned: null, base: "main" };
  const OTHER: PullRequest = { ...storedAs("open", AT), number: 2, url: "https://github.com/owner/project/pull/2" };

  /** The reads on a store that holds one work item with the pull request given, whose `gh` is the stand-in, with what they stored and how often they sent the lists. */
  function reading(pullRequest: PullRequest | null) {
    const base = mkdtempSync(join(tmpdir(), "owlery-merged-"));
    cleanups.push(() => rmSync(base, { recursive: true, force: true }));
    const gh = ghStandIn(cleanups, base);
    const item = { id: 1, worktree: base, baseBranch: null, baseCommit: null, archivedAt: null as number | null, pullRequest };
    const on = { kept: true, closed: false, stored: [] as PullRequest[], sent: 0 };
    const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: base, limitMs: 20_000 };
    const reads = new MergedMeanwhile({
      store: { workItem: () => (on.kept ? ({ item: { ...item }, repository: { folder: base } } as unknown as Held) : undefined) },
      cli: () => Promise.resolve(cli),
      runs: new RunsKept(),
      storeRead: (_id, read) => {
        on.stored.push(read);
        item.pullRequest = read;
      },
      broadcastInbox: () => void (on.sent += 1),
      now: () => 5,
      isClosed: () => on.closed,
    });
    return { gh, item, on, reads };
  }

  /** What the call throws, or null where it throws nothing. */
  const thrown = async (call: () => unknown): Promise<string | null> => {
    try {
      await call();
      return null;
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };

  it("stop a chain whose stored pull request another act of the daemon stored as merged, with no call of gh, and ask nothing at a turn where none is stored (S5, S10)", async () => {
    const merged = reading(storedAs("merged", AT));
    await merged.reads.atTurn(1);
    expect(await thrown(() => merged.reads.stopsMerged(1))).toBe("the work item's pull request #1 merged, so no step of its route is left to run");
    expect(await thrown(() => merged.reads.beforeCreate(1, SENT))).toBe("the work item's pull request #1 merged into `main`, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand");
    // One the look followed open can merge into another branch than the base, and a store an earlier build wrote names none.
    for (const [base, into] of [["develop", " into `develop`"], [undefined, ""]] as const) expect(await thrown(() => reading({ ...storedAs("merged", AT), base }).reads.beforeCreate(1, SENT)), String(base)).toBe(`the work item's pull request #1 merged${into}, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand`);
    const none = reading(null);
    await none.reads.atTurn(1);
    expect(await thrown(() => none.reads.stopsMerged(1))).toBeNull();
    for (const { gh, on } of [merged, none]) expect([gh.calls(), on.stored, on.sent]).toEqual([[], [], 0]);
  });

  it("ask nothing before the first stage of a turn, which the turn's read serves, and read again before each later one", async () => {
    const { gh, on, reads } = reading(storedAs("open", AT));
    gh.answer("view", viewed("OPEN", AT));
    const asked: number[] = [];
    for (const before of ["turn", "stage", "stage", "turn", "turn", "stage"] as const) {
      await reads.atTurn(1, before);
      asked.push(gh.calls().length);
    }
    expect(asked).toEqual([1, 1, 2, 3, 4, 4]);
    // Of one that merged the read asks how often its workflows ran again, and of one still open it does not (#724's H6).
    expect(gh.runReads()).toEqual([]);
    gh.answer("view", viewed("MERGED", AT));
    gh.answer("runs", ranTwice);
    await reads.atTurn(1, "stage");
    expect(on.stored.map(({ state, attempts }) => [state, attempts])).toEqual([["merged", [{ head: AT, workflow: "check", count: 2 }]]]);
    expect(await thrown(() => reads.stopsMerged(1))).toBe("the work item's pull request #1 merged, so no step of its route is left to run");
  });

  it("store a merge once and nowhere else: not where the work item was archived, deleted, or stores another pull request or the merge itself by the time GitHub answered (S11)", async () => {
    const changes: Record<string, [(on: ReturnType<typeof reading>) => void, number]> = {
      nothing: [() => undefined, 1],
      archived: [({ item }) => void (item.archivedAt = 3), 0],
      deleted: [({ on }) => void (on.kept = false), 0],
      "another pull request": [({ item }) => void (item.pullRequest = OTHER), 0],
      "the merge itself": [({ item }) => void (item.pullRequest = storedAs("merged", AT)), 0],
      closed: [({ on }) => void (on.closed = true), 0],
    };
    for (const [change, [make, stores]] of Object.entries(changes)) {
      const at = reading(storedAs("open", AT));
      at.gh.answer("view", { ...viewed("MERGED", AT), held: true });
      const turn = at.reads.atTurn(1);
      await until(() => (at.gh.calls().length === 1 ? true : undefined), "the read's call of gh");
      make(at);
      at.gh.release("view");
      await turn;
      expect([at.on.stored.length, at.on.sent], change).toEqual([stores, stores]);
      if (change === "another pull request") expect(await thrown(() => at.reads.stopsMerged(1))).toBeNull();
    }
  });

  it("let a create go on where GitHub gives the stored pull request closed, read the one the work item stores by then where it is another, and let none go on where the merge GitHub gave is stored nowhere, as of a work item deleted meanwhile, where another act stored the merge meanwhile, or once the daemon closed", async () => {
    const closed = reading(storedAs("closed", AT));
    closed.gh.answer("view", viewed("CLOSED", AT));
    expect([await thrown(() => closed.reads.beforeCreate(1, SENT)), closed.on.stored]).toEqual([null, []]);

    const replaced = reading(storedAs("closed", AT));
    replaced.gh.answer("view", { ...viewed("CLOSED", AT), held: true });
    const create = thrown(() => replaced.reads.beforeCreate(1, SENT));
    await until(() => (replaced.gh.calls().length === 1 ? true : undefined), "the read's call of gh");
    replaced.item.pullRequest = OTHER;
    replaced.gh.release("view");
    await create;
    expect(replaced.gh.calls().filter((call) => call[1] === "view").map((call) => call[2])).toEqual([PULL_REQUEST_URL, OTHER.url]);

    for (const change of ["deleted", "stored merged"] as const) {
      const at = reading(storedAs("closed", AT));
      at.gh.answer("view", { ...viewed(change === "deleted" ? "MERGED" : "CLOSED", AT), held: true });
      const asked = thrown(() => at.reads.beforeCreate(1, SENT));
      await until(() => (at.gh.calls().length === 1 ? true : undefined), "the read's call of gh");
      if (change === "deleted") at.on.kept = false;
      else at.item.pullRequest = storedAs("merged", AT);
      at.gh.release("view");
      expect([await asked, at.on.stored], change).toEqual(["the work item's pull request #1 merged into `main`, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand", []]);
    }

    const ended = reading(storedAs("closed", AT));
    ended.on.closed = true;
    expect([await thrown(() => ended.reads.beforeCreate(1, SENT)), ended.gh.calls()]).toEqual(["the daemon closed", []]);
  });
});
