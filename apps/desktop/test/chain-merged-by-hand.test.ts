// layer: daemon
// A pull request of a work item's branch that a person opened and merged on
// GitHub while the daemon looked for none (#1899), so the work item stores
// nothing of it: the chain's pull request stage and a person's press list the
// merged pull requests of the branch's name right before they would open one,
// and open none where one is the branch's own merged work. Each case of the
// first group starts a daemon on a copy of a world of real git, with a bare
// remote the person's push and merge land on and a stand-in for `gh`; each
// case of the second calls the reads (`src/daemon/merged-meanwhile.ts`) on a
// store of its own, with the same stand-in. Nothing reaches GitHub. Which
// merged pull request is the branch's own stands in
// `merged-of-branch.test.ts`, and a merge of the stored pull request in
// `chain-merged-meanwhile.test.ts`.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type GitHubCli, ghEnvironment } from "../src/daemon/github";
import { MergedMeanwhile } from "../src/daemon/merged-meanwhile";
import type { Held } from "../src/daemon/repositories";
import { RunsKept } from "../src/daemon/run-checks";
import type { PullRequest } from "../src/shared/protocol-github";
import { pullRequestRetry } from "../src/shared/pull-request-retry";
import { clean, roles } from "./chain-roles";
import { HANG_MS, PULL_REQUEST_URL, client, ghStandIn, ranTwice, standing, stageWorld } from "./chain-run";
import { A, B, type Cleanups, head } from "./chain-work-item";
import { BY_HAND_URL, merged, mergedByHand, viewed } from "./merged-by-hand";
import { branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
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

const OPENS_NO_OTHER = "the branch's pull request #7 merged into `main`, so Owlery opens no other; a pull request of commits made after that merge is one to open by hand";

/** Pull request #1 as a work item stores it once the person closed it. */
const closedAt = (at: string): PullRequest => ({ number: 1, url: PULL_REQUEST_URL, state: "closed", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false });

/** Each call of the stand-in for gh by its subcommand, the list of merged pull requests as `merged`. The look's list of a repository's open pull requests, which names no branch and runs at a daemon's start beside what a case asks, is left out. */
const kindsOf = (calls: string[][]): string[] => calls.filter((call) => call[1] !== "list" || call[2] === "--head").map((call) => (call.includes("merged") ? "merged" : (call[1] ?? "")));

describe("a pull request a person opened and merged while the daemon looked for none", () => {
  type Stood = Awaited<ReturnType<typeof standing>>;

  /** A daemon on a copy of the world given whose work item stores no pull request, or the closed one #1, which GitHub gives closed too. */
  async function storing(stored: "none" | "closed", options: NonNullable<Parameters<typeof standing>[2]>) {
    const stood = await standing(cleanups, ["Cleared work"], { prPollMs: 600_000, prRestPollMs: 600_000, ...options });
    const a = stood.workItems[0]!;
    if (stored === "none") return { ...stood, a };
    await stood.d.close();
    const at = head(a.worktree);
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems[0]!.pullRequest = closedAt(at);
    writeFileSync(file, JSON.stringify(store));
    stood.gh.answer("view", viewed(1, "CLOSED", at));
    const started = await stood.start();
    const c = await client(started, cleanups);
    await c.message("ready");
    return { ...stood, ...started, c, a };
  }

  /** What the run folder's store holds of the work item. */
  const storedOf = (runDir: string) => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: unknown; chain: { state: string } | null }[] }[] }).repositories[0]?.workItems[0];

  /** The work item once the lists carry the inspection its head holds, which `pullRequestRetry` reads. */
  const read = ({ c, a }: Pick<Stood, "c"> & { a: Stood["workItems"][number] }) => c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? c.workItem(a.id) : undefined));

  it.each(["none", "closed"] as const)("stops the chain at its pull request stage with no gh pr create where a person pushed the branch, opened its pull request and merged it during the round, of a work item that stores %s: the sentence names it, the work item stores it as merged, no retry is offered, and the next start is refused (S1)", async (stored) => {
    let during = (): void => undefined;
    const stood = await storing(stored, { world: builtWork, roleAdapter: roles({ proofer: clean }, { work: (_cwd, _prompt, role) => (role?.role === "proofer" ? during() : undefined) }) });
    const { c, a, gh, remote } = stood;
    let by: ReturnType<typeof mergedByHand> | undefined;
    during = () => {
      by = mergedByHand(a.worktree, remote, branchOf(a));
      gh.answer("merged", { out: JSON.stringify([by.pull]), held: true });
    };
    expect(await c.startChain(a.id)).toBe("done");
    await until(() => (kindsOf(gh.calls()).includes("merged") ? true : undefined), "the stage's list of the merged pull requests");
    const { at, merge } = by!;
    gh.answer("view", viewed(7, "MERGED", at, merge));
    gh.release("merged");
    const chain = await c.chain(a.id, "stopped");
    expect(chain.says).toBe(`The pull request stage failed: ${OPENS_NO_OTHER}.`);
    expect(chain.stages.map(({ kind, state }) => [kind, state])).toEqual([["round", "finished"], ["gate", "finished"], ["inspection", "finished"], ["pull-request", "failed"]]);
    // The stored closed one is read at each of the four turns and once more before the list.
    expect(kindsOf(gh.calls())).toEqual(stored === "none" ? ["list", "merged", "view"] : [...Array<string>(4).fill("view"), "list", "view", "merged", "view"]);
    expect(gh.calls().at(-1)?.[2]).toBe(BY_HAND_URL);
    const item = await read(stood);
    expect(item.pullRequest).toMatchObject({ number: 7, url: BY_HAND_URL, state: "merged", head: at, mergeCommit: merge, pushed: "" });
    expect(storedOf(stood.runDir)?.pullRequest).toMatchObject({ number: 7, state: "merged" });
    const refused = "The work item's pull request #7 merged, so no step of its route is left to run.";
    expect(pullRequestRetry(item)).toEqual({ refused });
    expect(await c.startChain(a.id)).toBe(refused);
  });

  it("opens none at a person's press of \"Open pull request\", whose answer names the merged one, and stores it as merged (S2)", async () => {
    const { c, a, gh, remote } = await storing("none", { world: clearedWork });
    const { at, merge, pull } = mergedByHand(a.worktree, remote, branchOf(a));
    gh.answer("merged", { out: JSON.stringify([pull]) });
    gh.answer("view", viewed(7, "MERGED", at, merge));
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: a.id })).toMatchObject({ type: "error", message: expect.stringContaining(OPENS_NO_OTHER) as string });
    expect(kindsOf(gh.calls())).toEqual(["list", "merged", "view"]);
    expect(await c.until(() => c.workItem(a.id)?.pullRequest ?? undefined)).toMatchObject({ number: 7, state: "merged", mergeCommit: merge, pushed: "" });
  });

  it("opens the work item's own pull request where the merged ones of the name are an earlier part's, whose merge the branch holds, an earlier branch's, whose commits the work's start holds, one of the branch's commits that merged before the work item was made, and a stranger's fork's, with one call of gh more than the list, the create and the view (S3, S4, S9)", async () => {
    const { c, a, gh, remote } = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    // The first part is the branch's first commit, and the commit after it stands for its merge, which the branch holds.
    const [first = "", second = ""] = git(a.worktree, "rev-list", "--reverse", "main..HEAD").trim().split("\n");
    gh.answer("merged", { out: JSON.stringify([merged([first], B, { isCrossRepository: true, number: 6 }), merged([first], second), merged([git(a.worktree, "rev-parse", "main").trim()], B, { number: 5 }), merged([first, second], B, { number: 4, mergedAt: "1970-01-01T00:00:00Z" })]) });
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    expect(kindsOf(gh.calls())).toEqual(["list", "merged", "create", "view"]);
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: head(a.worktree) });
    expect(git(remote, "for-each-ref", "--format=%(refname:short)", "refs/heads").trim()).toBe(a.branch);
  });

  it("opens the work item's pull request into its base where the person merged one of the branch's into another branch: the merged one counts for nothing and is not read (#1953, S4)", async () => {
    const { c, a, gh, remote } = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const at = head(a.worktree);
    git(a.worktree, "push", "--quiet", "origin", "main:refs/heads/main", "main:refs/heads/develop", `${at}:refs/heads/${branchOf(a)}`);
    const merge = git(remote, "commit-tree", `${at}^{tree}`, "-p", "develop", "-m", "feat: greet (#7)").trim();
    git(remote, "update-ref", "refs/heads/develop", merge);
    gh.answer("merged", { out: JSON.stringify([merged(git(a.worktree, "rev-list", "--reverse", `main..${at}`).trim().split("\n"), merge, { baseRefName: "develop" })]) });
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "rested")).says).toBe("Pull request #1 is open.");
    expect(kindsOf(gh.calls())).toEqual(["list", "merged", "create", "view"]);
    const create = gh.calls().find((call) => call[1] === "create") ?? [];
    expect(create[create.indexOf("--base") + 1]).toBe("main");
    expect(c.workItem(a.id)?.pullRequest).toMatchObject({ number: 1, state: "open", pushed: at });
  });

  it("opens none where the list of the merged ones fails or does not read, or the read of the one found fails: the stage fails with that reason, the work item stores what it stored, and the retry is offered, which asks again (S5)", async () => {
    const stood = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { c, a, gh, remote } = stood;
    const { at, merge, pull } = mergedByHand(a.worktree, remote, branchOf(a));
    const down = { err: "error connecting to api.github.com\n", exit: 1 };
    const untold = "The pull request stage failed: Owlery could not tell whether a pull request of the branch merged already, so it opens none: ";
    const unread = "The pull request stage failed: the branch's pull request #7 merged into `main` and was not read, so Owlery opens no other: ";
    for (const [list, view, says] of [
      [down, {}, `${untold}gh pr list exited with code 1: error connecting to api.github.com.`],
      [{ out: "Showing 0 of 0 pull requests\n" }, {}, `${untold}gh pr list printed no list Owlery reads.`],
      [{ out: JSON.stringify([pull]) }, down, `${unread}gh pr view exited with code 1: error connecting to api.github.com.`],
      [{ out: JSON.stringify([pull]) }, viewed(7, "OPEN", at), `${unread}gh pr view gave it open.`],
      [{ out: JSON.stringify([pull]) }, viewed(7, "MERGED", at, merge), `The pull request stage failed: ${OPENS_NO_OTHER}.`],
    ] as const) {
      gh.answer("merged", list);
      gh.answer("view", view);
      const before = c.messages.length;
      expect(await c.startChain(a.id), says).toBe("done");
      await c.until(() => (c.messages.slice(before).some((m) => JSON.stringify(m).includes(JSON.stringify(says).slice(1, -1))) && c.workItem(a.id)?.chain?.state === "stopped" ? true : undefined));
      const item = await read(stood);
      expect(item.chain?.says).toBe(says);
      if (says.endsWith(`${OPENS_NO_OTHER}.`)) expect(item.pullRequest).toMatchObject({ number: 7, state: "merged" });
      else expect([item.pullRequest, pullRequestRetry(item)], says).toEqual([null, { commit: item.inspection?.commit }]);
    }
    expect(kindsOf(gh.calls())).not.toContain("create");
  });

  it.each(["stands", "was deleted on GitHub and pruned"])("finds the merged pull request of the branch the upstream names, where the person pushed the work item's branch under that name and that branch %s, and still asks for that name at the retry of a stage whose list of it failed (S6 of #1899 and of #1953)", async (branch) => {
    const stood = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { a, gh, remote } = stood;
    await stood.d.close();
    const { at, merge, pull } = mergedByHand(a.worktree, remote, "person-named");
    git(a.worktree, "config", `branch.${branchOf(a)}.remote`, "origin");
    git(a.worktree, "config", `branch.${branchOf(a)}.merge`, "refs/heads/person-named");
    if (branch !== "stands") {
      expect(git(a.worktree, "rev-parse", "refs/remotes/origin/person-named").trim()).toBe(at);
      git(remote, "update-ref", "-d", "refs/heads/person-named");
      git(a.worktree, "fetch", "--quiet", "--prune", "origin");
      expect(git(a.worktree, "for-each-ref", "refs/remotes/origin/person-named")).toBe("");
    }
    gh.answer("view", viewed(7, "MERGED", at, merge));
    // A gh that answers the merged ones of the other name itself, from a file the case writes, and leaves every other call to the stand-in.
    const other = join(stood.made.base, "gh-other");
    const answer = join(stood.made.base, "merged-of-person-named");
    standIn(other, `if [ "$4 $6" = "person-named merged" ]; then [ -e '${answer}' ] || { echo "HTTP 502" >&2; exit 1; }; exec cat '${answer}'; fi\nexec '${gh.gh[0]}' "$@"`);
    const started = await stood.start({ gh: [other] });
    const c = await client(started, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toBe("The pull request stage failed: Owlery could not tell whether a pull request of the branch merged already, so it opens none: gh pr list exited with code 1: HTTP 502.");
    expect(git(a.worktree, "config", `branch.${branchOf(a)}.merge`).trim()).toBe("refs/heads/person-named");
    writeFileSync(answer, JSON.stringify([pull]));
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.pullRequest?.state === "merged" ? true : undefined));
    expect((await c.chain(a.id, "stopped")).says).toBe(`The pull request stage failed: ${OPENS_NO_OTHER}.`);
    // The open ones of both names, of the local one alone where the other was pruned, and the merged ones of the local name, at each start, and the read of the one found.
    const open = branch === "stands" ? ["list", "list"] : ["list"];
    expect(kindsOf(gh.calls())).toEqual([...open, "merged", ...open, "merged", "view"]);
  });

  it("follows the pull request the person opens from the branch a failed stage pushed while the upstream names another, and lists and names the branch it stands on for the rewrite of its body (round 1 finding 3)", async () => {
    const stood = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { a, gh } = stood;
    const branch = branchOf(a);
    const at = head(a.worktree);
    await stood.d.close();
    git(a.worktree, "push", "--quiet", "origin", "HEAD~1:refs/heads/person-named");
    git(a.worktree, "config", `branch.${branch}.remote`, "origin");
    git(a.worktree, "config", `branch.${branch}.merge`, "refs/heads/person-named");
    const own = { number: 1, url: PULL_REQUEST_URL, headRefName: branch, isCrossRepository: false, headRefOid: at, body: "" };
    // A gh that lists open pull requests by their head branch, those of the branch's own name from a file the case writes, fails each list of merged ones, and leaves every other call to the stand-in.
    const byHead = join(stood.made.base, "gh-by-head");
    const answer = join(stood.made.base, "open-of-own-name");
    writeFileSync(answer, "[]");
    standIn(byHead, `case "$2 $3 $4 $6" in "list --head "*" merged") echo "HTTP 502" >&2; exit 1 ;; "list --head person-named open") echo "[]" ;; "list --head ${branch} open") exec cat '${answer}' ;; *) exec '${gh.gh[0]}' "$@" ;; esac`);
    const started = await stood.start({ gh: [byHead], prPollMs: 100, prRestPollMs: 200 });
    const c = await client(started, cleanups);
    await c.message("ready");
    expect(await c.startChain(a.id)).toBe("done");
    expect((await c.chain(a.id, "stopped")).says).toContain("Owlery could not tell whether a pull request of the branch merged already");
    expect(git(a.worktree, "config", `branch.${branch}.merge`).trim()).toBe("refs/heads/person-named");
    writeFileSync(answer, JSON.stringify([own, { ...own, number: 2, url: "https://github.com/owner/project/pull/2" }]));
    gh.answer("view", viewed(1, "OPEN", at));
    gh.answer("list", { out: JSON.stringify([own]) });
    expect(await c.until(() => c.workItem(a.id)?.pullRequest?.rewriteFailure)).toBe(`Owlery did not rewrite the pull request's body for its head on GitHub, \`${at.slice(0, 7)}\`: GitHub lists 2 open pull requests of the branch \`${branch}\`, and Owlery rewrites the body only where it lists one.`);
    writeFileSync(answer, JSON.stringify([own]));
    await c.until(() => (c.workItem(a.id)?.pullRequest?.pushed === at ? true : undefined));
    expect(gh.calls().filter((call) => call[1] === "edit").map((call) => call[2])).toEqual([PULL_REQUEST_URL]);
  });

  it.each(["merged", "view"] as const)("stores nothing and opens none where the daemon closes during the call `%s` before a create (S8)", async (during) => {
    const { c, d, a, gh, remote, runDir } = await storing("none", { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { at, merge, pull } = mergedByHand(a.worktree, remote, branchOf(a));
    gh.answer("merged", { out: JSON.stringify([pull]), hangs: during === "merged" });
    gh.answer("view", { ...viewed(7, "MERGED", at, merge), hangs: during === "view" });
    expect(await c.startChain(a.id)).toBe("done");
    await until(() => (kindsOf(gh.calls()).at(-1) === during ? true : undefined), "the call before the create");
    const from = Date.now();
    await d.close();
    expect(Date.now() - from).toBeLessThan(HANG_MS / 2);
    expect(kindsOf(gh.calls()).at(-1)).toBe(during);
    expect(storedOf(runDir)).toMatchObject({ pullRequest: null, chain: { state: "running" } });
  });
});

describe("the read of a merged pull request found before a create", () => {
  /** The reads on a store that holds one work item, which stores the pull request given, on a repository whose branch is one commit past its start and merged as pull request #7. */
  function reading(pullRequest: PullRequest | null) {
    const { base, repo, remove } = temporaryRepository();
    cleanups.push(remove);
    const start = head(repo);
    const at = commitFile(repo, "feature.txt");
    const gh = ghStandIn(cleanups, base);
    gh.answer("merged", { out: JSON.stringify([merged([at], B)]) });
    const item = { id: 1, worktree: repo, baseBranch: null, baseCommit: start, createdAt: 1, archivedAt: null as number | null, pullRequest };
    const on = { kept: true, closed: false, stored: [] as PullRequest[], sent: 0 };
    const cli: GitHubCli = { gh: gh.gh as GitHubCli["gh"], env: ghEnvironment({ PATH: process.env.PATH ?? "/usr/bin:/bin" }), cwd: repo, limitMs: 20_000 };
    const reads = new MergedMeanwhile({
      store: { workItem: () => (on.kept ? ({ item: { ...item }, repository: { folder: repo } } as unknown as Held) : undefined) },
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
    /** What the reads before a create throw, or null where the create goes on. */
    const before = (): Promise<string | null> => reads.beforeCreate(1, { head: at, names: ["feature"], pruned: null, base: "main" }).then(() => null, (error: unknown) => (error instanceof Error ? error.message : String(error)));
    /** The store of pull request #7 for the look, while the work item is what `stands` says. */
    const adopt = (stands: () => boolean): Promise<boolean> => reads.adopt({ item: { ...item }, repository: { folder: repo } } as unknown as Held, BY_HAND_URL, stands);
    return { at, gh, item, on, before, adopt };
  }

  it("stores the merge once and nowhere else: not where the work item was archived, deleted, or stores another pull request by the time GitHub answered, and no create goes on in any of them (S8)", async () => {
    const other: PullRequest = { ...closedAt(A), number: 2, url: "https://github.com/owner/project/pull/2", state: "open" };
    const changes: Record<string, [make: (on: ReturnType<typeof reading>) => void, stores: number, says: string]> = {
      nothing: [() => undefined, 1, OPENS_NO_OTHER],
      archived: [({ item }) => void (item.archivedAt = 3), 0, OPENS_NO_OTHER],
      deleted: [({ on }) => void (on.kept = false), 0, OPENS_NO_OTHER],
      "another pull request": [({ item }) => void (item.pullRequest = other), 0, OPENS_NO_OTHER],
      closed: [({ on }) => void (on.closed = true), 0, "the daemon closed"],
    };
    for (const [change, [make, stores, says]] of Object.entries(changes)) {
      const at = reading(null);
      at.gh.answer("view", { ...viewed(7, "MERGED", at.at, B), held: true });
      const asked = at.before();
      await until(() => (kindsOf(at.gh.calls()).includes("view") ? true : undefined), "the read of the one found");
      make(at);
      at.gh.release("view");
      expect([await asked, at.on.stored.length, at.on.sent], change).toEqual([says, stores, stores]);
    }
  });

  it("keeps the commit pushed of a closed pull request the work item stores that a person reopened and merged after it was read again, and stores that merge once where another act of the daemon stored it meanwhile", async () => {
    for (const meanwhile of [false, true]) {
      const stored = { ...closedAt(A), number: 7, url: BY_HAND_URL };
      const at = reading(stored);
      at.gh.answer("view", viewed(7, "CLOSED", at.at));
      at.gh.answer("merged", { out: JSON.stringify([merged([at.at], B)]), held: true });
      const asked = at.before();
      await until(() => (kindsOf(at.gh.calls()).includes("merged") ? true : undefined), "the list of the merged ones");
      at.gh.answer("view", viewed(7, "MERGED", at.at, B));
      if (meanwhile) at.item.pullRequest = { ...stored, state: "merged" };
      at.gh.release("merged");
      expect(await asked).toBe(OPENS_NO_OTHER);
      expect(at.on.stored.map(({ state, pushed }) => [state, pushed]), String(meanwhile)).toEqual(meanwhile ? [] : [["merged", A]]);
    }
  });

  it("stores the merged one the look found once and answers so, and stores none where the work item left the look before or during the read, where the daemon closed, and where the read fails, which the log says (#1943, S9, S10)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const found = reading(null);
    found.gh.answer("view", viewed(7, "MERGED", found.at, B));
    found.gh.answer("runs", ranTwice);
    expect([await found.adopt(() => true), found.on.stored.map(({ number, state, pushed, mergeCommit, attempts }) => [number, state, pushed, mergeCommit, attempts])]).toEqual([true, [[7, "merged", "", B, [{ head: found.at, workflow: "check", count: 2 }]]]]);
    const left = reading(null);
    expect([await left.adopt(() => false), left.gh.calls()]).toEqual([false, []]);
    for (const act of ["left", "closed", "closed, which ends the read"] as const) {
      const at = reading(null);
      const looked = { now: true };
      at.gh.answer("view", { ...viewed(7, "MERGED", at.at, B), held: true });
      const asked = at.adopt(() => looked.now);
      await until(() => (at.gh.calls().length === 1 ? true : undefined), "the read of the one found");
      if (act === "left") looked.now = false;
      else at.on.closed = true;
      if (act === "closed, which ends the read") at.gh.answer("view", { exit: 1 });
      at.gh.release("view");
      expect([await asked, at.on.stored], act).toEqual([false, []]);
    }
    expect(error).not.toHaveBeenCalled();
    const failing = reading(null);
    failing.gh.answer("view", { err: "HTTP 502\n", exit: 1 });
    expect([await failing.adopt(() => true), failing.on.stored]).toEqual([false, []]);
    expect(error).toHaveBeenCalledWith("the merged pull request of work item 1 was not read: gh pr view exited with code 1: HTTP 502");
  });

  it("asks for no merged pull request, and lets no create go on, where the daemon keeps the work item no more; and reads none where it closed while the list was asked (S8)", async () => {
    const gone = reading(null);
    gone.on.kept = false;
    expect([await gone.before(), gone.gh.calls()]).toEqual(["the daemon no longer keeps the work item", []]);
    const ended = reading(null);
    ended.gh.answer("merged", { out: JSON.stringify([merged([ended.at], B)]), held: true });
    const asked = ended.before();
    await until(() => (ended.gh.calls().length === 1 ? true : undefined), "the list of the merged ones");
    ended.on.closed = true;
    ended.gh.release("merged");
    expect([await asked, kindsOf(ended.gh.calls()), ended.on.stored]).toEqual(["the daemon closed", ["merged"], []]);
  });
});
