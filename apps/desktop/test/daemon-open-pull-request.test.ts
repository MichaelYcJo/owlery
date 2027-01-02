// layer: daemon
// A person's press that opens a work item's pull request
// (`src/daemon/daemon-open-pull-request.ts`, H3 to H6 of #64). Each case
// starts a daemon on a world of real git with a bare remote the world made
// and a stand-in for `gh`, asks it over its socket, and reads the calls `gh`
// was given, the remote's branches and what the daemon stored and sent. The
// press's decisions from what it read, each refusal's sentence among them,
// are calls in `pull-request-press.test.ts`, and whether the watch rewrites
// the body of a pull request the press opened is a call in
// `pull-request-watch.test.ts`; a case here holds the order of the press's
// and the watch's reads, their push, their calls of `gh` and their store. No
// case starts a pane: the press refused while a pane's stage stands is in
// `daemon-open-pull-request-pane.test.ts`. No case starts an agent, and
// nothing reaches GitHub.
import { chmodSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { ServerMessage } from "../src/shared/protocol";
import { branchClosings } from "../src/daemon/closing-commits";
import { hotfixBody } from "../src/daemon/pull-request-send";
import { testRunnerBodySays } from "../src/shared/test-runner-says";
import { pullRequestFacts } from "../src/renderer/view/facts";
import { clean, inspectionWith, roles, roundRecord } from "./chain-roles";
import { routingText } from "../src/daemon/chain/routing";
import { withDecision } from "../src/daemon/decision-record-text";
import { gateText } from "../src/daemon/inspection-records";
import { RENAMED_ROUTING_SUBJECT } from "../src/daemon/word-commit";
import { COMMENTS_CALL, HANG_MS, PULL_REQUEST_URL, client, heldGit, standing, stageWorld } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, head, write } from "./chain-work-item";
import { READ_OF_THE_BRANCHES } from "./daemon-run";
import { recordReading } from "./recorded-times";
import { branchOf, git, writeStore } from "./repositories";
import { REFUSES, SIGNER_REFUSES, signsThrough } from "./signing-program";
import { baseNames } from "./test-runner-merge-cases";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` with its branch's code alone: no routing, no record, so its head holds no inspection. */
const builtWork = world(() => stageWorld("built"));
/** The same work item once its chain was cleared, so its head holds a cleared inspection. */
const clearedWork = world(() => stageWorld("cleared"));

/** The prefix that makes the worlds' branch, `owlery/cleared-work`, a hotfix branch. */
const PREFIX = "owlery/";
const VIEW = "number,url,state,isDraft,headRefOid,baseRefName,mergedAt,mergeCommit,statusCheckRollup,mergeable,mergeStateStatus,updatedAt";

type Stood = Awaited<ReturnType<typeof standing>>;

/** The branches a bare remote holds, each as `<name> <commit>`. */
const branchesOf = (remote: string): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

/** Commits on `main` of the world's repository a `config.json` whose `Hotfix prefix` holds the value given, the other keys as they stand. */
function prefixOnMain(stood: Stood, value: unknown): void {
  const path = join(stood.made.repo, "agentory", "config.json");
  const config = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
  write(stood.made.repo, "agentory/config.json", `${JSON.stringify({ ...config, "Hotfix prefix": value }, null, 2)}\n`);
  commitAll(stood.made.repo, "chore: name the hotfix prefix");
}

/** `standing` on a copy of a world, with a `git` before the real one that notes the arguments of each git run with the daemon's own `PATH` or the press's, a line each, the case's own git among them. */
async function notedGit(from: typeof clearedWork, options: Parameters<typeof standing>[2] = {}): Promise<{ stood: Stood; gits: () => string[] }> {
  const built = await from.copy(cleanups);
  const notes = join(built.base, "git-calls");
  writeFileSync(notes, "");
  heldGit(cleanups, built.base, `{ printf '%s\\n' "$*" >> '${notes}'; false; }`);
  const stood = await standing(cleanups, ["Cleared work"], { ...options, world: { copy: () => Promise.resolve(built) } });
  return { stood, gits: () => readFileSync(notes, "utf8").split("\n").filter((line) => line !== "") };
}

/** Does what asks for a turn of the work item's worktree, and waits until it has queued in that turn. */
async function queuedIn(stood: Stood, worktree: string, ask: () => void): Promise<void> {
  const before = stood.d["wordCommits"].get(worktree);
  ask();
  await until(() => (stood.d["wordCommits"].get(worktree) === before ? undefined : true), "the ask's place in the worktree's turn");
}

/** The calls of `gh pr create` the stand-in was given. */
const creates = (stood: Stood): string[][] => stood.gh.calls().filter((call) => call[1] === "create");

/** Presses for the work item, and gives the daemon's answer to the press. */
const press = async (stood: Stood, workItemId: number, requestId = 90): Promise<Extract<ServerMessage, { requestId: number }>> => stood.c.asked({ type: "openPullRequest", requestId, workItemId });

/** The first work item's pull request as the run folder's store holds it. */
const storedPullRequest = (stood: Stood): unknown => (JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: unknown }[] }[] }).repositories[0]?.workItems[0]?.pullRequest;

/** The repository's count of pull requests opened under the hotfix exception, as the newest lists carry it. */
const hotfixCount = (stood: Stood): number | undefined => {
  const lists = stood.c.messages.filter((m) => m.type === "inbox" || m.type === "ready").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
  return lists?.repositories[0]?.hotfixPullRequests;
};

/** The work item's hotfix reading as the newest lists carry it, a null one among them, or undefined where they carry none, as before the daemon's first read of its branch. */
const hotfixRead = (c: Stood["c"], workItemId: number): { hotfix: unknown } | undefined => {
  const hotfix = c.workItem(workItemId)?.hotfix;
  return hotfix === undefined ? undefined : { hotfix };
};

describe("a person's press that opens a work item's pull request", () => {
  it("pushes a cleared head by its id and opens a ready pull request through gh with the work item's title, its base and the body of the chain's stage, stores it, answers `cleared`, and calls gh to list the open and the merged ones, create and view alone (acceptance rows 1 and 14)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const a = stood.workItems[0]!;
    const at = head(a.worktree);
    const answer = await press(stood, a.id);
    expect(answer).toEqual({ type: "pullRequestOpened", requestId: 90, workItemId: a.id, number: 1, url: PULL_REQUEST_URL, opened: true, under: "cleared" });
    expect(branchesOf(stood.remote)).toEqual([`${a.branch} ${at}`]);
    const calls = stood.gh.calls();
    expect(calls.map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    const file = calls[2]?.[calls[2].indexOf("--body-file") + 1] ?? "";
    expect(calls[2]).toEqual(["pr", "create", "--head", a.branch, "--title", "Cleared work", "--body-file", file, "--base", "main"]);
    expect(calls[3]).toEqual(["pr", "view", PULL_REQUEST_URL, "--json", VIEW]);
    expect(stood.gh.bodies()[2]).toMatch(/^<!-- owlery:inspection -->\n## Inspection\n/u);
    const stored = await stood.c.until(() => stood.c.workItem(a.id)?.pullRequest ?? undefined);
    expect(stored).toEqual({ number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: NOW, failure: null, base: "main", draft: false });
    // A cleared head opens under no exception, so the repository counts none.
    expect(hotfixCount(stood) ?? 0).toBe(0);
    // A second press finds the stored pull request open, and calls nothing.
    expect(await press(stood, a.id, 91)).toEqual({ type: "error", requestId: 91, message: `The pull request does not open: pull request #1 of work item ${String(a.id)} is open.` });
    expect(stood.gh.calls()).toHaveLength(4);
  });

  it.each([["the person gave Owlery the merge", "merge", 1], ["the person kept the merge, though the routing at the head names Owlery", "pull-request", 0]] as const)("opens the pull request where %s with the wait for the read of its heavy decision said as often (#548)", async (_says, destination, times) => {
    const built = await clearedWork.copy(cleanups);
    const item = built.workItems[0]!;
    writeStore(built.runDir, built.made.repo, [item]);
    const store = join(built.runDir, "repositories.json");
    writeFileSync(store, readFileSync(store, "utf8").replace('"route":null', JSON.stringify({ route: { route: "whole", destination, answeredAt: NOW } }).slice(1, -1)));
    const { worktree } = item;
    write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branchOf(item), TODAY, null, { route: "whole", destination: "merge", answered: TODAY }));
    write(worktree, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "chosen", decided: "The key is optional.", grounds: "No document names the format.", heavy: "A record format.", by: "crafter" }));
    const decided = commitAll(worktree, "chore: record a decision");
    write(worktree, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(`# Review round 2: ${NAME}`, `${decided} against main`));
    const reviewed = commitAll(worktree, "chore: record review round 2");
    write(worktree, `${DIRECTORY}/trail/gate.md`, gateText(readFileSync(join(worktree, DIRECTORY, "trail", "gate.md"), "utf8"), NAME, { head: reviewed, base: git(built.made.repo, "rev-parse", "main").trim() }));
    write(worktree, `${DIRECTORY}/inspection.md`, inspectionWith(readFileSync(join(worktree, DIRECTORY, "inspection.md"), "utf8"), NAME, 2, `${reviewed} against main`));
    commitAll(worktree, "chore: record the inspector's verdict");
    const stood = await standing(cleanups, ["Cleared work"], { world: { copy: () => Promise.resolve(built) } });
    expect(await press(stood, stood.workItems[0]!.id)).toMatchObject({ type: "pullRequestOpened", opened: true, under: "cleared" });
    const body = stood.gh.bodies()[stood.gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    expect([body.includes("  Heavy: A record format.\n"), body.split("\n").filter((line) => line.startsWith("  Merge: ")).length]).toEqual([true, times]);
  });

  it("opens a ready pull request on a hotfix branch whose head holds no inspection, with the hotfix body and no inspection section, keeps it with the repository and counts it, and the lists carry the branch's hotfix reading from the base (acceptance rows 4 and 5, H3, H6)", async () => {
    // The daemon's `ready` waits for the read of the branches `readyWaitMs` at most, and lists a work item it has not read yet with no `hotfix`. The case holds the first read of each of its daemons from before the hello, so each `ready` comes before it.
    const built = await builtWork.copy(cleanups);
    const first = heldGit(cleanups, built.base, READ_OF_THE_BRANCHES);
    // The daemon reads the branches 50 ms apart, so the base's move is read at once and not up to 3 s after it: the case asserts no interval of that read.
    const stood = await standing(cleanups, ["Cleared work"], { world: { copy: () => Promise.resolve(built) }, commitPollMs: 50, readyWaitMs: 0 });
    const a = stood.workItems[0]!;
    // The read is let go once the client has that `ready`, and the lists that carry the read come after it.
    first.release();
    expect(await stood.c.until(() => hotfixRead(stood.c, a.id))).toEqual({ hotfix: null });
    prefixOnMain(stood, PREFIX);
    // The base moved while the branch's head stood, and the daemon reads the prefix again at that move.
    expect(await stood.c.until(() => stood.c.workItem(a.id)?.hotfix ?? undefined)).toEqual({ prefix: PREFIX });
    // A daemon started on the base that names the prefix reads the branch as a hotfix branch.
    await stood.d.close();
    git(a.worktree, "commit", "--quiet", "--allow-empty", "-m", "fix: greet the person\n\nFixes #12");
    const second = heldGit(cleanups, stood.made.base, READ_OF_THE_BRANCHES);
    const again = await stood.start({ readyWaitMs: 0 });
    const c = await client(again, cleanups);
    await c.message("ready");
    second.release();
    expect(await c.until(() => hotfixRead(c, a.id))).toEqual({ hotfix: { prefix: PREFIX } });
    const at = head(a.worktree);
    const answer = await c.asked({ type: "openPullRequest", requestId: 5, workItemId: a.id });
    expect(answer).toEqual({ type: "pullRequestOpened", requestId: 5, workItemId: a.id, number: 1, url: PULL_REQUEST_URL, opened: true, under: "hotfix" });
    expect(branchesOf(stood.remote)).toEqual([`${a.branch} ${at}`]);
    expect(stood.gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    const body = stood.gh.bodies()[2] ?? "";
    expect(body).toBe(hotfixBody(PREFIX, at, await branchClosings(a.worktree, "main", at)));
    expect(body).toContain(`\n- \`${at.slice(0, 7)}\` says \`Fixes #12\`.\n`);
    expect(body).toContain(PREFIX);
    expect(body).toContain(at);
    expect(body).not.toContain("owlery:inspection");
    const lists = await c.until(() => {
      const newest = c.messages.filter((m) => m.type === "inbox").at(-1) as Extract<ServerMessage, { type: "inbox" }> | undefined;
      return newest?.repositories[0]?.hotfixPullRequests === 1 ? newest : undefined;
    });
    expect(lists.workItems.find((item) => item.id === a.id)?.pullRequest).toMatchObject({ number: 1, head: at, pushed: at });
    const store = JSON.parse(readFileSync(join(stood.runDir, "repositories.json"), "utf8")) as { repositories: { hotfixPullRequests?: unknown }[] };
    expect(store.repositories[0]?.hotfixPullRequests).toEqual([{ workItemId: a.id, branch: a.branch, number: 1, url: PULL_REQUEST_URL, at: NOW }]);
  });

  it("ties the branch's one open pull request in place of a second: at a cleared head it replaces that body's sections with gh pr edit, on a hotfix branch it changes no body and keeps it once; and refuses more than one open with their numbers (acceptance row 8)", async () => {
    const listed = (bodies: string[]): string => JSON.stringify(bodies.map((body, index) => ({ number: index + 1, url: `https://github.com/owner/project/pull/${String(index + 1)}`, headRefOid: "f".repeat(40), body })));
    const cleared = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    cleared.gh.answer("list", { out: listed(["A person's words."]) });
    expect(await press(cleared, 1)).toMatchObject({ type: "pullRequestOpened", number: 1, opened: false, under: "cleared" });
    expect(cleared.gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr edit", "pr view"]);
    // The sections go before the person's line, which stays.
    expect(cleared.gh.bodies()[1]).toMatch(/^<!-- owlery:inspection -->\n[\s\S]*\nA person's words\.$/u);

    const hot = await standing(cleanups, ["Cleared work"], { world: builtWork });
    prefixOnMain(hot, PREFIX);
    hot.gh.answer("list", { out: listed(["Opened in a terminal."]) });
    expect(await press(hot, 1)).toMatchObject({ type: "pullRequestOpened", number: 1, opened: false, under: "hotfix" });
    expect(hot.gh.calls().map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr view"]);
    await hot.c.until(() => (hotfixCount(hot) === 1 ? true : undefined));

    const two = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    two.gh.answer("list", { out: listed(["One.", "Two."]) });
    expect(await press(two, 1)).toEqual({ type: "error", requestId: 90, message: "The pull request does not open: the branch has the open pull requests #1, #2, and Owlery opens or updates one." });
    expect(two.c.workItem(1)?.pullRequest).toBeNull();
  });

  it("refuses with the daemon's sentence and calls neither git's push nor gh for an archived work item; and with the sentence that names it where no gh stands, a commit sends an ignored path, or the remote refuses the push, storing nothing (acceptance row 9)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const a = stood.workItems[0]!;

    // A daemon given no gh, on a PATH that holds none.
    await stood.d.close();
    const bare = await stood.start({ gh: undefined, gateEnv: { PATH: "/bin" } });
    const c = await client(bare, cleanups);
    await c.message("ready");
    expect(await c.asked({ type: "openPullRequest", requestId: 3, workItemId: a.id })).toEqual({ type: "error", requestId: 3, message: "The pull request does not open: no gh stands on the PATH of the login shell, so Owlery cannot open the pull request; GitHub's CLI is at https://cli.github.com." });
    await bare.d.close();

    // A remote that refuses every push.
    const hook = join(stood.remote, "hooks", "pre-receive");
    writeFileSync(hook, "#!/bin/sh\necho 'pushes are closed' >&2\nexit 1\n");
    chmodSync(hook, 0o755);
    const refusing = await stood.start();
    const r = await client(refusing, cleanups);
    await r.message("ready");
    const pushed = await r.asked({ type: "openPullRequest", requestId: 4, workItemId: a.id });
    expect(pushed).toMatchObject({ type: "error", requestId: 4 });
    expect((pushed as { message: string }).message).toMatch(/^The pull request does not open: git push to origin failed: .*pushes are closed/u);
    expect(stood.gh.calls()).toEqual([]);
    expect(r.workItem(a.id)?.pullRequest).toBeNull();

    // A commit of the branch that carries a path the ignore rules ignore.
    const ignored = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const b = ignored.workItems[0]!;
    write(b.worktree, ".gitignore", ".env\n");
    write(b.worktree, ".env", "TOKEN=secret\n");
    git(b.worktree, "add", "--force", ".gitignore", ".env");
    git(b.worktree, "commit", "--quiet", "-m", "chore: keep the token");
    prefixOnMain(ignored, PREFIX);
    expect(await press(ignored, b.id)).toEqual({ type: "error", requestId: 90, message: "The pull request does not open: the branch commits .env, which the repository's ignore rules ignore, and Owlery sends no such file." });
    expect([ignored.gh.calls(), branchesOf(ignored.remote)]).toEqual([[], []]);
    expect((await ignored.c.asked({ type: "archiveWorkItem", requestId: 7, id: b.id, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(await press(ignored, b.id, 8)).toEqual({ type: "error", requestId: 8, message: `The pull request does not open: work item ${String(b.id)} is archived, restore it first.` });
    expect(ignored.gh.calls()).toEqual([]);
  });

  it("refuses while the daemon's chain of the work item runs, since its pull request stage opens the pull request, and calls nothing of its own (acceptance row 9)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    stood.gh.answer("create", { held: true });
    expect(await stood.c.startChain(1)).toBe("done");
    await stood.c.until(() => (stood.gh.heldBy(3) !== null ? true : undefined));
    expect(await press(stood, 1)).toMatchObject({ type: "error", requestId: 90 });
    expect(stood.gh.calls()).toHaveLength(3);
    stood.gh.release("create");
    await stood.c.chain(1, "rested");
  });

  it("reads the inspection at the head again at the press, and refuses a head a commit lapsed after the daemon's last read of the branch, calling neither git's push nor gh (H5, acceptance row 3)", async () => {
    // The daemon reads the branch at its start and then at its commit poll alone, which this case sets past its length, so the reading it holds when the press comes is the cleared one.
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, commitPollMs: 60_000 });
    const a = stood.workItems[0]!;
    await stood.c.until(() => (stood.c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined));
    write(a.worktree, "late.ts", "late\n");
    commitAll(a.worktree, "feat: add late.ts after the inspection");
    expect(stood.c.workItem(a.id)?.inspection?.state).toBe("cleared");
    expect(await press(stood, a.id)).toMatchObject({ type: "error", requestId: 90 });
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
  });

  it("runs one press of a work item at a time, so two clients' presses open one pull request and the second is refused as open; and a press the daemon's close cuts ends its gh and stores nothing (acceptance rows 10 and 11)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const phone = await client(stood.url, cleanups);
    await phone.message("ready");
    stood.gh.answer("create", { held: true });
    stood.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    phone.send({ type: "openPullRequest", requestId: 2, workItemId: 1 });
    await stood.c.until(() => (stood.gh.heldBy(3) !== null ? true : undefined));
    stood.gh.release("create");
    expect(await stood.c.message("pullRequestOpened")).toMatchObject({ requestId: 1, opened: true });
    expect(await phone.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "The pull request does not open: pull request #1 of work item 1 is open." });
    expect(stood.gh.calls().filter((call) => call[1] === "create")).toHaveLength(1);

    // The close waits 200 ms for the press before it ends it: the case asserts that the press is ended, and no length of the wait.
    const cut = await standing(cleanups, ["Cleared work"], { world: clearedWork, commitCloseWaitMs: 200 });
    cut.gh.answer("create", { hangs: true });
    // The hanging gh's sleep starts with the press, so the clock that bounds the close starts before it.
    const pressed = Date.now();
    cut.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    await cut.c.until(() => (cut.gh.calls().some((call) => call[1] === "create") ? true : undefined));
    const closing = Date.now();
    await cut.d.close();
    // The close ends the hanging gh, and does not wait the sleep it would run to its own end.
    const ended = Date.now();
    recordReading("the milliseconds the daemon's close took with a gh that hangs", ended - closing);
    expect(ended - pressed).toBeLessThan(HANG_MS);
    expect(storedPullRequest(cut)).toBeNull();
  });

  it("waits at the daemon's close for a press under way as for a commit, so its calls of gh end by themselves within the wait and nothing is stored, and a press whose turn comes after the close calls neither git nor gh and stores nothing (#967 P5)", async () => {
    // The branches are read at the start and then at a poll past the case's length, so no git but a press's runs once the first press is held.
    const { stood, gits } = await notedGit(clearedWork, { commitPollMs: 600_000, commitCloseWaitMs: 60_000 });
    const { worktree, branch } = stood.workItems[0]!;
    stood.gh.answer("create", { held: true });
    stood.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    await stood.c.until(() => (stood.gh.heldBy(3) !== null ? true : undefined));
    await queuedIn(stood, worktree, () => stood.c.send({ type: "openPullRequest", requestId: 2, workItemId: 1 }));
    const before = gits();
    const closed = stood.d.close();
    stood.gh.release("create");
    await closed;
    expect(stood.gh.calls().map((call) => call[1])).toEqual(["list", "list", "create", "view"]);
    // The stand-in's `pr view` asks git for the branch's head itself, and no other git ran.
    expect(gits().slice(before.length)).toEqual([`rev-parse --verify --quiet refs/heads/${branch}`]);
    expect(storedPullRequest(stood)).toBeNull();
  });

  it("has a chain's start asked for during a press wait for the press's end, with no chain stored running before it, and the start then reads the pull request the press opened: one push and one pull request are made (#967 P1, P2)", async () => {
    const { stood, gits } = await notedGit(clearedWork, { roleAdapter: roles({ proofer: clean }) });
    const { worktree } = stood.workItems[0]!;
    stood.gh.answer("create", { held: true });
    stood.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    await stood.c.until(() => (stood.gh.heldBy(3) !== null ? true : undefined));
    let starting = Promise.resolve("");
    await queuedIn(stood, worktree, () => (starting = stood.c.startChain(1)));
    // A start that did not wait for the press has its chain stored running by now; one that waits has not, and the wait ends without it.
    const ran = await stood.c.until(() => (stood.c.workItem(1)?.chain?.state === "running" ? true : undefined), 1_500).catch(() => false);
    stood.gh.release("create");
    expect(ran).toBe(false);
    expect(await stood.c.message("pullRequestOpened")).toMatchObject({ requestId: 1, number: 1, opened: true });
    expect(await starting).toBe("done");
    expect((await stood.c.chain(1, "rested")).says).toContain("Pull request #1 is open.");
    expect(creates(stood)).toHaveLength(1);
    expect(gits().filter((line) => line.startsWith("push "))).toHaveLength(1);
  });

  it("has a press asked for during a chain's start wait for the start's checks, and refuses it once the chain runs, whose stage opens the one pull request (#967 P3)", async () => {
    const { stood, gits } = await notedGit(clearedWork, { roleAdapter: roles({ proofer: clean }) });
    const { worktree } = stood.workItems[0]!;
    // The start's read of the paths no commit holds, one of its checks.
    const checks = heldGit(cleanups, stood.made.base, 'case "$*" in *"status --no-renames --ignore-submodules=dirty --porcelain=v1 -z --untracked-files=all") true;; *) false;; esac');
    const starting = stood.c.startChain(1);
    await stood.c.until(() => (checks.waiting() ? true : undefined));
    await queuedIn(stood, worktree, () => stood.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 }));
    const called = stood.gh.calls();
    checks.release();
    expect(called).toEqual([]);
    expect(await stood.c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "The pull request does not open: the chain of work item 1 runs, and its pull request stage opens the pull request." });
    expect(await starting).toBe("done");
    await stood.c.chain(1, "rested");
    expect(creates(stood)).toHaveLength(1);
    expect(gits().filter((line) => line.startsWith("push "))).toHaveLength(1);
  });

  it("gives the worktree's turn back where gh refuses the press, where a call runs into its time limit and where the press is refused before any call, so a chain's start that waits for it goes on (#967 P4)", async () => {
    const refusedByGh = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    refusedByGh.gh.answer("create", { held: true });
    refusedByGh.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    await refusedByGh.c.until(() => (refusedByGh.gh.heldBy(3) !== null ? true : undefined));
    let starting = Promise.resolve("");
    await queuedIn(refusedByGh, refusedByGh.workItems[0]!.worktree, () => (starting = refusedByGh.c.startChain(1)));
    refusedByGh.gh.answer("create", { err: "GitHub says no\n", exit: 1 });
    refusedByGh.gh.release("create");
    expect((await refusedByGh.c.message("error", (m) => m.requestId === 1)).message).toContain("GitHub says no");
    expect(await starting).toBe("done");

    // The limit bounds every call of the press, so it is long enough for those that answer at once.
    const pastLimit = await standing(cleanups, ["Cleared work"], { world: clearedWork, githubLimitMs: 2_000 });
    pastLimit.gh.answer("create", { hangs: true });
    pastLimit.c.send({ type: "openPullRequest", requestId: 1, workItemId: 1 });
    await pastLimit.c.until(() => (creates(pastLimit).length === 1 ? true : undefined));
    await queuedIn(pastLimit, pastLimit.workItems[0]!.worktree, () => (starting = pastLimit.c.startChain(1)));
    expect((await pastLimit.c.message("error", (m) => m.requestId === 1)).message).toMatch(/^The pull request does not open: gh pr create .*2 seconds/u);
    expect(await starting).toBe("done");

    // The built work's head holds no inspection, so the press is refused from what it read.
    const refusedFirst = await standing(cleanups, ["Cleared work"], { world: builtWork });
    expect(await press(refusedFirst, 1)).toMatchObject({ type: "error" });
    expect(refusedFirst.gh.calls()).toEqual([]);
    expect(await refusedFirst.c.startChain(1)).toBe("done");
  });

  it("has the watch read a pull request the press opened again after the shorter wait, so the lists carry its checks as GitHub changes them, with no restart (acceptance row 14)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100 });
    const at = head(stood.workItems[0]!.worktree);
    const view = (status: string, conclusion: string | null): string => JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [{ __typename: "CheckRun", name: "inspection", status, conclusion, detailsUrl: "https://github.com/owner/project/runs/1", workflowName: "inspection" }] });
    stood.gh.answer("view", { out: view("IN_PROGRESS", null) });
    expect(await press(stood, 1)).toMatchObject({ type: "pullRequestOpened", under: "cleared" });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.checks === "pending" ? true : undefined));
    stood.gh.answer("view", { out: view("COMPLETED", "SUCCESS") });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.checks === "passed" ? true : undefined));
    expect(new Set(stood.gh.calls().map((call) => `${call[0] ?? ""} ${call[1] ?? ""}`))).toEqual(new Set(["pr list", "pr create", "pr view"]));
  });

  it("keeps the comment events of the closed pull request the work item stored, each with its time and the person's set aside, where the press finds that pull request open again at its address, as one the person reopened on GitHub (#71 H1)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100 });
    const at = head(stood.workItems[0]!.worktree);
    // The work item stores its pull request closed, with lee's review set aside, as a daemon started on that store reads it.
    await stood.d.close();
    const setAside = { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, written: "2026-12-16T09:01:00Z", since: 3, words: true, taken: "set aside" };
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "closed", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, comments: [setAside] };
    writeFileSync(file, JSON.stringify(store));
    // The person reopened it on GitHub, so the press finds it the branch's one open pull request, and its comments read gives lee's review again and a comment dana wrote since.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    const review = { databaseId: 1, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, body: "Please rename it.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-16T09:01:00Z", author: { __typename: "User", login: "lee" } };
    const said = { databaseId: 3, url: `${PULL_REQUEST_URL}#issuecomment-3`, body: "Could you split this?", createdAt: "2026-12-16T09:03:00Z", author: { __typename: "User", login: "dana" } };
    stood.gh.answer(COMMENTS_CALL, { out: JSON.stringify({ data: { viewer: { login: "me" }, repository: { pullRequest: { updatedAt: "2026-12-16T09:10:00Z", comments: { nodes: [said] }, reviews: { nodes: [review] }, reviewThreads: { nodes: [] } } } } }) });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(c.workItem(1)?.pullRequest?.state).toBe("closed");
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened", url: PULL_REQUEST_URL, opened: false, under: "cleared" });
    expect(stood.gh.calls().slice(0, 3).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr edit", "pr view"]);
    const read = await c.until(() => (c.workItem(1)?.pullRequest?.comments?.length === 2 ? c.workItem(1)?.pullRequest : undefined));
    expect(read).toMatchObject({ url: PULL_REQUEST_URL, state: "open" });
    expect(read?.comments?.map(({ kind, id, since, taken }) => [kind, id, since, taken])).toEqual([
      ["review", 1, 3, "set aside"],
      ["conversation", 3, NOW, null],
    ]);
  });

  it("keeps the failed-check events of the closed pull request the work item stored, each with its time, its kept text and its hand, where the press finds that pull request open again at its address with the check failed at the same head (#1346 R3)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100 });
    const at = head(stood.workItems[0]!.worktree);
    await stood.d.close();
    const event = { name: "build", link: "https://github.com/owner/project/runs/build", head: at, since: 3, output: "kept", taken: 2 };
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems[0]!.pullRequest = { number: 1, url: PULL_REQUEST_URL, state: "closed", head: at, pushed: at, checks: "failed", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, failedChecks: [event] };
    writeFileSync(file, JSON.stringify(store));
    // The person reopened it on GitHub, so the press finds it the branch's one open pull request, and GitHub lists the check failed at its head still.
    stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body: "" }]) });
    stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [{ __typename: "CheckRun", name: "build", status: "COMPLETED", conclusion: "FAILURE", detailsUrl: "https://github.com/owner/project/runs/build", workflowName: "build" }] }) });
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened", url: PULL_REQUEST_URL, opened: false });
    const read = await c.until(() => (c.workItem(1)?.pullRequest?.state === "open" ? c.workItem(1)?.pullRequest : undefined));
    expect(read?.failedChecks).toEqual([event]);
    expect(stood.gh.calls().some(([group]) => group === "api")).toBe(false);
  });

  it("keeps none of the comment events of the closed pull request the work item stored where the press opens another pull request for its branch (#71 H1)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const at = head(stood.workItems[0]!.worktree);
    // The work item stores pull request #2 closed, with lee's review set aside, as a daemon started on that store reads it.
    await stood.d.close();
    const other = "https://github.com/owner/project/pull/2";
    const setAside = { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${other}#pullrequestreview-1`, written: "2026-12-16T09:01:00Z", since: 3, words: true, taken: "set aside" };
    const file = join(stood.runDir, "repositories.json");
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    store.repositories[0]!.workItems[0]!.pullRequest = { number: 2, url: other, state: "closed", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false, comments: [setAside] };
    writeFileSync(file, JSON.stringify(store));
    const c = await client(await stood.start(), cleanups);
    await c.message("ready");
    expect(c.workItem(1)?.pullRequest).toMatchObject({ url: other, state: "closed" });
    expect(await c.asked({ type: "openPullRequest", requestId: 90, workItemId: 1 })).toMatchObject({ type: "pullRequestOpened", url: PULL_REQUEST_URL, opened: true });
    const opened = await c.until(() => (c.workItem(1)?.pullRequest?.url === PULL_REQUEST_URL ? c.workItem(1)?.pullRequest : undefined));
    expect(opened).not.toHaveProperty("comments");
  });

  /**
   * Presses for the work item of a standing on `clearedWork` with the watch's
   * wait of 100 ms while a pull request's head is not the commit sent and its
   * rest wait of `restMs`, while the stand-in's `pr list` answers with no open pull
   * request and its `pr view` with the head at the press, and gives what a
   * case of the watch's rewrite reads: the standing, the worktree, the head
   * the press pushed, the body it sent, how a case has GitHub carry a head
   * with a body, how it clears the branch's head as a chain records it, how
   * it waits for two more reads of the watch, and the bodies `gh pr edit`
   * was given.
   */
  async function pressedForTheWatch(restMs = 100) {
    // The daemon reads the branches 50 ms apart, so each commit the case makes is read at once and not up to 3 s after it: no case asserts an interval of that read.
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, prPollMs: 100, prRestPollMs: restMs, commitPollMs: 50 });
    const { worktree } = stood.workItems[0]!;
    const first = head(worktree);
    const carries = (at: string, body: string): void => {
      stood.gh.answer("list", { out: JSON.stringify([{ number: 1, url: PULL_REQUEST_URL, headRefOid: at, body }]) });
      stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    };
    carries(first, "");
    stood.gh.answer("list", { out: "[]" });
    expect(await press(stood, 1)).toMatchObject({ type: "pullRequestOpened", opened: true, under: "cleared" });
    const opened = stood.gh.bodies()[stood.gh.calls().findIndex((call) => call[1] === "create")] ?? "";
    const [name] = readdirSync(join(worktree, "agentory", "threads"));
    const records = `agentory/threads/${name ?? ""}`;
    /** Commits round `run` on the branch's head, a run of the gate on that round's record and the inspection's run `run` of it, and gives the commits of the round's record and of the inspection. The first clear after the press is run 2. */
    const clear = (run = 2): { reviewed: string; cleared: string } => {
      write(worktree, `${records}/trail/rounds/round-${String(run)}.md`, roundRecord(`# Review round ${String(run)}: ${name ?? ""}`, `${head(worktree)} against main`));
      const reviewed = commitAll(worktree, `chore: record review round ${String(run)}`);
      write(worktree, `${records}/trail/gate.md`, gateText(readFileSync(join(worktree, records, "trail", "gate.md"), "utf8"), name ?? "", { head: reviewed, base: git(stood.made.repo, "rev-parse", "main").trim() }));
      commitAll(worktree, "chore: record the broad gate's run");
      write(worktree, `${records}/inspection.md`, inspectionWith(readFileSync(join(worktree, records, "inspection.md"), "utf8"), name ?? "", run, `${reviewed} against main`));
      return { reviewed, cleared: commitAll(worktree, "chore: record the inspector's verdict") };
    };
    /** Waits for two more of the watch's reads of the pull request, so the read after the change the case made has ended. */
    const twoReads = async (): Promise<void> => {
      const views = (): number => stood.gh.calls().filter((call) => call[1] === "view").length;
      const from = views();
      await stood.c.until(() => (views() >= from + 2 ? true : undefined));
    };
    const edits = (): string[] => stood.gh.calls().flatMap((call, index) => (call[1] === "edit" ? [stood.gh.bodies()[index] ?? ""] : []));
    return { stood, worktree, first, opened, carries, clear, twoReads, edits };
  }

  it("has the watch rewrite the body of a pull request the press opened once the person pushes a later cleared head, with that head's inspection section, which names the check the base names in `Test runner` by then, with the commit by hand whose message closes an issue (#2063, S13), and no push of its own, as the stage rewrites one the chain opened; and leave it at a head that holds no cleared inspection, at a cleared head GitHub does not carry and while the branch has a second open pull request (*Done when* 11, round 2's finding 3)", async () => {
    const { stood, worktree, first, opened, carries, clear, twoReads, edits } = await pressedForTheWatch();
    // A commit by hand lapses the inspection, and the person pushes it: the body stays.
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    const byHand = commitAll(worktree, "fix: greet by hand\n\nFixes #12");
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "lapsed" && stood.c.workItem(1)?.commits?.[0]?.hash === byHand.slice(0, 7) ? true : undefined));
    git(worktree, "push", "--quiet", "origin", `${byHand}:refs/heads/owlery/cleared-work`);
    carries(byHand, opened);
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.head === byHand ? true : undefined));
    await twoReads();
    expect(edits()).toEqual([]);
    // The way back clears the branch's head, which GitHub does not carry yet: the body stays.
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    await twoReads();
    expect(edits()).toEqual([]);
    // The person pushes the cleared head while a second pull request of the branch stands open: the body stays, as the press ties no more than one.
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    carries(cleared, opened);
    stood.gh.answer("list", { out: JSON.stringify([1, 2].map((number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: cleared, body: opened }))) });
    await twoReads();
    expect([edits(), stood.c.workItem(1)?.pullRequest?.pushed === cleared]).toEqual([[], false]);
    // The base names the check that runs the suite since the press, and every read from here on reads it: a read under way at the commit read the base before it.
    baseNames(stood.made.repo, "main", "suite");
    await twoReads();
    // The second closes, and the next read rewrites the body the press sent.
    carries(cleared, opened);
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === cleared ? true : undefined));
    expect(edits()).toHaveLength(1);
    const edited = edits()[0] ?? "";
    expect(edited).toMatch(/^<!-- owlery:inspection -->\n/u);
    // The first verdict block the press sent gives way to the newest.
    const firstTarget = /target: ([0-9a-f]{40}) against main/u.exec(opened)?.[1] ?? "";
    expect([firstTarget === "", firstTarget === reviewed]).toEqual([false, false]);
    expect(edited).toContain(`target: ${reviewed} against main`);
    expect([opened.includes(testRunnerBodySays("suite")), edited.includes(testRunnerBodySays("suite"))]).toEqual([false, true]);
    expect(edited).not.toContain(`target: ${firstTarget} against main`);
    expect(edited).toContain(`\n\n- \`${byHand.slice(0, 7)}\` says \`Fixes #12\`.\n\n`);
    expect(opened).not.toMatch(/ says `|did not read the messages/u);
    // The daemon pushed nothing after the press: the remote holds the head the person pushed.
    expect(branchesOf(stood.remote)).toEqual([`owlery/cleared-work ${cleared}`]);
    expect(stood.gh.calls().filter((call) => call[1] === "create")).toHaveLength(1);
    expect(first).not.toBe(cleared);
  });

  it("has the watch try a failed rewrite of a head again only after the rest wait: where gh pr edit fails, the body stays as it was, the commit sent stays the press's, and no read within the rest wait asks gh to edit it again", async () => {
    // A rest wait far longer than the four reads below, which the watch makes 100 ms apart while GitHub's head is not the commit sent.
    const { stood, worktree, opened, carries, clear, twoReads } = await pressedForTheWatch(60_000);
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    stood.gh.answer("edit", { exit: 1, err: "GraphQL: something went wrong" });
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    carries(cleared, opened);
    // The pull request rests the long wait at the head the press sent, so the client asks the daemon to read it now, as the sidebar's refresh does.
    stood.c.send({ type: "readLists", requestId: 91 });
    await stood.c.message("done", (m) => m.requestId === 91);
    const tries = (): number => stood.gh.calls().filter((call) => call[1] === "edit").length;
    await stood.c.until(() => (tries() === 1 ? true : undefined));
    await twoReads();
    await twoReads();
    expect(tries()).toBe(1);
    expect([stood.c.workItem(1)?.pullRequest?.head, stood.c.workItem(1)?.pullRequest?.pushed === cleared]).toEqual([cleared, false]);
    // The wait holds the head that failed alone: a later cleared head the person pushes within it is rewritten at the next read.
    write(worktree, "feature.txt", "A greeting, by hand, twice.\n");
    commitAll(worktree, "fix: greet by hand again");
    const later = clear(3);
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === later.reviewed ? true : undefined));
    stood.gh.answer("edit", { out: "" });
    git(worktree, "push", "--quiet", "origin", `${later.cleared}:refs/heads/owlery/cleared-work`);
    carries(later.cleared, opened);
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === later.cleared ? true : undefined));
    expect(tries()).toBe(2);
  });

  it("has the watch try a failed rewrite of a head again once the rest wait has passed, so a gh pr edit that failed once leaves no body behind its cleared head", async () => {
    const { stood, worktree, opened, carries, clear, edits } = await pressedForTheWatch();
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    stood.gh.answer("edit", { exit: 1, err: "GraphQL: something went wrong" });
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    carries(cleared, opened);
    await stood.c.until(() => (edits().length === 1 ? true : undefined));
    // The stand-in reads its answer after it counts the call, so the answer changes only once the read that failed has ended, which the next read's `gh pr view` shows.
    const views = (): number => stood.gh.calls().filter((call) => call[1] === "view").length;
    const from = views();
    await stood.c.until(() => (views() > from ? true : undefined));
    // GitHub answers again, and a later read past the rest wait of 100 ms sends the body.
    stood.gh.answer("edit", { out: "" });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === cleared ? true : undefined));
    expect(edits().length).toBeGreaterThanOrEqual(2);
    expect(edits().at(-1)).toContain(`target: ${reviewed} against main`);
  });

  /** The sentence the watch stores where its rewrite of the body for `head` did not go, `why` being the second half the outcome gives (`pull-request-watch.ts#rewriteFailureSays`). */
  const unrewritten = (head: string, why: string): string => `Owlery did not rewrite the pull request's body for its head on GitHub, \`${head.slice(0, 7)}\`: ${why}.`;

  it("stores why the watch's rewrite did not go where gh pr edit refused it, which the view says under the pull request, keeps it through each read within the rest wait and a read that failed, and stores none once a later cleared head's body is sent (#1435 *Done when*, S1, S4, S5)", async () => {
    const { stood, worktree, opened, carries, clear, twoReads } = await pressedForTheWatch(60_000);
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    stood.gh.answer("edit", { held: true, exit: 1, err: "HTTP 403: Resource not accessible by integration (https://api.github.com/graphql)" });
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    carries(cleared, opened);
    stood.c.send({ type: "readLists", requestId: 91 });
    await stood.c.message("done", (m) => m.requestId === 91);
    // The read whose edit is held is the one read under way, and the next read's `gh pr view` is held, so the sentence below is the store of the read that tried.
    await stood.c.until(() => (stood.gh.calls().some((call, index) => call[1] === "edit" && stood.gh.heldBy(index + 1) !== null) ? true : undefined));
    stood.gh.answer("view", { held: true });
    stood.gh.release("edit");
    const says = unrewritten(cleared, "gh pr edit exited with code 1: HTTP 403: Resource not accessible by integration (https://api.github.com/graphql)");
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.rewriteFailure !== undefined ? true : undefined));
    expect([stood.c.workItem(1)?.pullRequest?.rewriteFailure, pullRequestFacts(stood.c.workItem(1)!)?.rewriteFailure]).toEqual([says, says]);
    carries(cleared, opened);
    stood.gh.release("view");
    // The reads within the rest wait ask gh to edit nothing, and store the failed try's sentence again.
    await twoReads();
    expect([stood.gh.calls().filter((call) => call[1] === "edit").length, stood.c.workItem(1)?.pullRequest?.rewriteFailure, stood.c.workItem(1)?.pullRequest?.heldForPerson]).toEqual([1, says, undefined]);
    // A read that fails keeps the sentence beside its own.
    stood.gh.answer("view", { exit: 1, err: "HTTP 502" });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.failure != null ? true : undefined));
    expect(stood.c.workItem(1)?.pullRequest?.rewriteFailure).toBe(says);
    // A later cleared head's body is sent, and the sentence goes.
    write(worktree, "feature.txt", "A greeting, by hand, twice.\n");
    commitAll(worktree, "fix: greet by hand again");
    const later = clear(3);
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === later.reviewed ? true : undefined));
    stood.gh.answer("edit", { out: "" });
    git(worktree, "push", "--quiet", "origin", `${later.cleared}:refs/heads/owlery/cleared-work`);
    carries(later.cleared, opened);
    // The failed read set the next one after the rest wait, so the client asks for it now.
    stood.c.send({ type: "readLists", requestId: 92 });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === later.cleared ? true : undefined));
    expect([stood.c.workItem(1)?.pullRequest?.rewriteFailure, pullRequestFacts(stood.c.workItem(1)!)?.rewriteFailure]).toEqual([undefined, ""]);
  });

  it("stores how many open pull requests GitHub lists for the branch where it lists two, and none once the second closes and the next read sends the body (S3, S4)", async () => {
    const { stood, worktree, opened, carries, clear } = await pressedForTheWatch();
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    carries(cleared, opened);
    stood.gh.answer("list", { out: JSON.stringify([1, 2].map((number) => ({ number, url: `https://github.com/owner/project/pull/${String(number)}`, headRefOid: cleared, body: opened }))) });
    const says = await stood.c.until(() => stood.c.workItem(1)?.pullRequest?.rewriteFailure);
    expect(says).toBe(unrewritten(cleared, "GitHub lists 2 open pull requests of the branch `owlery/cleared-work`, and Owlery rewrites the body only where it lists one"));
    expect(stood.c.workItem(1)?.pullRequest?.heldForPerson).toBe(true);
    carries(cleared, opened);
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === cleared ? true : undefined));
    expect(stood.c.workItem(1)?.pullRequest).not.toHaveProperty("rewriteFailure");
    expect(stood.c.workItem(1)?.pullRequest).not.toHaveProperty("heldForPerson");
  });

  it("marks a rewrite the body itself refuses as the person's to end, at the read that tried it and at each read within the rest wait (#2017, round 3)", async () => {
    const { stood, worktree, opened, carries, clear, twoReads } = await pressedForTheWatch(60_000);
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    // The person's edit left each of Owlery's sections in the body twice.
    carries(cleared, `${opened}\n${opened}`);
    stood.c.send({ type: "readLists", requestId: 91 });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.rewriteFailure !== undefined ? true : undefined));
    expect(stood.c.workItem(1)?.pullRequest).toMatchObject({ rewriteFailure: expect.stringContaining("the body of pull request #1 holds 2"), heldForPerson: true });
    await twoReads();
    expect(stood.c.workItem(1)?.pullRequest).toMatchObject({ rewriteFailure: expect.stringContaining("the body of pull request #1 holds 2"), heldForPerson: true });
    expect(stood.gh.calls().filter((call) => call[1] === "edit")).toEqual([]);
  });

  it("rewrites the body of the pull request it follows where that pull request's branch stands in a fork, as a person's who works from a fork, and sets aside another fork's pull request of the same branch name (#1435 round 2 finding 1)", async () => {
    const { stood, worktree, opened, clear, edits } = await pressedForTheWatch();
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    // GitHub lists both pull requests of the branch's name as a fork's: the one the press opened, at the address the watch reads, and a stranger's. The list answers so before GitHub carries the cleared head, so no read lists the press's alone.
    const forks = [PULL_REQUEST_URL, "https://github.com/owner/project/pull/3"].map((url, index) => ({ number: index === 0 ? 1 : 3, url, headRefOid: cleared, body: opened, isCrossRepository: true }));
    stood.gh.answer("list", { out: JSON.stringify(forks) });
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    stood.gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: cleared, baseRefName: "main", mergedAt: null, statusCheckRollup: [] }) });
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === cleared ? true : undefined));
    expect([stood.gh.calls().filter((call) => call[1] === "edit").map((call) => call[2]), stood.c.workItem(1)?.pullRequest?.rewriteFailure]).toEqual([[PULL_REQUEST_URL], undefined]);
    expect(edits().at(-1)).toContain(`target: ${reviewed} against main`);
  });

  it("lists the branch's open pull requests under its own name where git holds no name of it on a remote, as once its upstream is its base and its remote-tracking branch is gone, and rewrites the body (#1435 round 1 finding 1)", async () => {
    const { stood, worktree, opened, carries, clear } = await pressedForTheWatch();
    write(worktree, "feature.txt", "A greeting, by hand.\n");
    commitAll(worktree, "fix: greet by hand");
    const { reviewed, cleared } = clear();
    await stood.c.until(() => (stood.c.workItem(1)?.inspection?.state === "cleared" && stood.c.workItem(1)?.inspection?.commit === reviewed ? true : undefined));
    git(worktree, "push", "--quiet", "origin", `${cleared}:refs/heads/owlery/cleared-work`);
    // The upstream is the base on the remote, as git's defaults leave a branch cut from its base's remote-tracking branch, which names no branch of the work item.
    git(worktree, "config", "branch.owlery/cleared-work.merge", "refs/heads/main");
    git(worktree, "update-ref", "-d", "refs/remotes/origin/owlery/cleared-work");
    carries(cleared, opened);
    await stood.c.until(() => (stood.c.workItem(1)?.pullRequest?.pushed === cleared ? true : undefined));
    expect(stood.gh.calls().filter((call) => call[1] === "list" && call[2] === "--head" && call[5] === "open").map((call) => call[3])).toEqual(["owlery/cleared-work", "owlery/cleared-work"]);
  });
});

describe("a press while the branch's new name waits for its commit (#1959)", () => {
  const NEW = "owlery/second-name";
  const ROUTING = `${DIRECTORY}/routing.md`;
  /** The sentence a press is refused with where the routing at the head names the world's first branch, up to what lets a pull request through. */
  const refusedFor = (branch: string): string => `The pull request does not open: ${ROUTING} at the branch's head still names the old branch ${branch}. Owlery now tries to commit the new name:`;
  const LAPSES = "that commit lapses the cleared inspection, so the pull request opens after a new inspection.";
  const subject = (worktree: string): string => git(worktree, "log", "-1", "--format=%s").trim();

  /** Renames the world's work item with its branch while the program that signs commits refuses every one, waits until the lists say the name waits, and gives the act that turns the signing off. The daemon's own next try is a minute away. */
  async function waiting(stood: Stood): Promise<() => void> {
    const { id } = stood.workItems[0]!;
    const signsNoMore = signsThrough(stood.made.repo, REFUSES);
    expect(await stood.c.asked({ type: "renameWorkItem", requestId: 70, id, title: "Second name", branch: true })).toEqual({ type: "done", requestId: 70 });
    await stood.c.until(() => (stood.c.workItem(id)?.wordOwed?.waits === "retry" ? true : undefined));
    return signsNoMore;
  }

  it("is refused at a cleared head with nothing pushed and no call of gh, commits the name at once, which lapses the inspection, and a new inspection then opens the pull request at the new head (P1, H4)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: roles({ proofer: clean }) });
    const { id, worktree } = stood.workItems[0]!;
    const branch = branchOf(stood.workItems[0]!);
    const gone = await waiting(stood);
    gone();
    expect(await press(stood, id)).toEqual({ type: "error", requestId: 90, message: `${refusedFor(branch)} ${LAPSES}` });
    expect([stood.gh.calls(), branchesOf(stood.remote)]).toEqual([[], []]);
    await stood.c.until(() => (stood.c.workItem(id)?.wordOwed === null && stood.c.workItem(id)?.inspection?.state === "lapsed" ? true : undefined));
    expect(subject(worktree)).toBe(RENAMED_ROUTING_SUBJECT);
    expect(await stood.c.asked({ type: "startInspection", requestId: 91, workItemId: id })).toEqual({ type: "inspectionStarted", requestId: 91, workItemId: id, offered: "new" });
    await stood.c.chain(id, "rested");
    expect(creates(stood).map((call) => call.slice(0, 4))).toEqual([["pr", "create", "--head", NEW]]);
    expect(branchesOf(stood.remote)).toEqual([`${NEW} ${head(worktree)}`]);
    expect(git(stood.remote, "show", `${NEW}:${ROUTING}`)).toContain(`| Branch | ${NEW} |`);
  });

  it("is refused at each press while the signing program still refuses the name, and leaves the inspection cleared and the lists saying why the name waits (P2)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const { id, worktree } = stood.workItems[0]!;
    const branch = branchOf(stood.workItems[0]!);
    await waiting(stood);
    const at = head(worktree);
    for (const requestId of [90, 91]) expect(await press(stood, id, requestId)).toEqual({ type: "error", requestId, message: `${refusedFor(branch)} ${LAPSES}` });
    // A further act of the worktree's turn ends after the try the press asked for.
    await stood.d["wordCommits"].get(worktree);
    expect([head(worktree), stood.gh.calls(), branchesOf(stood.remote)]).toEqual([at, [], []]);
    expect(stood.c.workItem(id)).toMatchObject({ wordOwed: { waits: "retry", why: SIGNER_REFUSES, of: "branch" }, inspection: { state: "cleared" } });
  });

  it("is refused on a hotfix branch with no cleared inspection, and a second press, once the name is committed, opens the pull request at that commit (P3)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const { id, worktree } = stood.workItems[0]!;
    const branch = branchOf(stood.workItems[0]!);
    prefixOnMain(stood, PREFIX);
    write(worktree, ROUTING, routingText(NAME, branch, TODAY, null, null));
    commitAll(worktree, "chore: declare the work item's routing");
    const gone = await waiting(stood);
    gone();
    expect(await press(stood, id)).toEqual({ type: "error", requestId: 90, message: `${refusedFor(branch)} press again once a commit holds it.` });
    expect(stood.gh.calls()).toEqual([]);
    await stood.c.until(() => (stood.c.workItem(id)?.wordOwed === null ? true : undefined));
    expect(subject(worktree)).toBe(RENAMED_ROUTING_SUBJECT);
    expect(await press(stood, id, 91)).toMatchObject({ type: "pullRequestOpened", under: "hotfix" });
    expect(branchesOf(stood.remote)).toEqual([`${NEW} ${head(worktree)}`]);
  });
});
