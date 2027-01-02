// layer: daemon
// A window's ask for a release's proposal (`src/daemon/daemon-release-proposal.ts`,
// issue #1237, `frame/design.md` A9 to A13): the answer with the proposal
// after the session that judged, writing nothing; the sentence of each ask
// the daemon makes none of, before a session and after one; a newer ask for
// the same repository, and an ask for another beside it; and the ask's
// withdrawal, its client's closed connection, the repository's removal and
// the daemon's close. The subject called on its own, with stand-ins for the
// daemon's state and its role sessions, holds what a daemon's case cannot
// wait for: an ask withdrawn while git names its repository, an ask after
// its close, and two asks for one repository whose reads of it end in the
// order the case chooses, which a mock of `repositoryOf` holds; every other
// case reads the repository through git.
// Every daemon runs on the fake adapter, on a temporary
// repository whose remote is a bare repository beside it, with the stand-in
// for `gh` of a release's cases, and no case reaches GitHub or starts an
// agent. The decisions the daemon acts on, and each sentence, are calls in
// `release-proposal.test.ts`; the session of no work item is the role
// sessions' (`daemon-role-sessions-repository.test.ts`).
import { EventEmitter } from "node:events";
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { type FakeCall, fakeAdapter } from "../src/daemon/adapters/fake";
import { ORCHESTRATOR } from "../src/daemon/chain/judgments";
import type { DaemonOptions } from "../src/daemon/daemon";
import { ReleaseProposalSubject } from "../src/daemon/daemon-release-proposal";
import { PROPOSAL_SAYS, PROPOSAL_STOPS } from "../src/daemon/release-proposal";
import { JUDGMENT_PREFIX } from "../src/daemon/judgment-worktree";
import { LEDGER_FILE } from "../src/daemon/ledger";
import { RELEASES_FILE } from "../src/daemon/releases";
import type { StoredRepository } from "../src/daemon/repositories";
import { noBudgets } from "../src/shared/budgets";
import type { WebSocket } from "ws";
import type { ServerMessage } from "../src/shared/protocol";
import type { LedgerEntry, Usage } from "../src/shared/protocol-ledger";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import type { ProposeRelease } from "../src/shared/protocol-release-proposal";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { NO_WORK_ITEM } from "../src/shared/protocol-sessions";
import { cleanups, client, daemon } from "./daemon-run";
import { BUNDLE, told } from "./daemon-role-sessions-cases";
import { gitThat } from "./hanging-hook";
import { releaseGh, viewed } from "./release-gh";
import { git, runs, temporaryRepository } from "./repositories";
import { until } from "./waits";

/** Where a case sets it, what each read of the repository a folder is inside answers in place of git's; every other case reads it through git. */
const reads = vi.hoisted(() => ({ held: null as ((folder: string) => Promise<string>) | null }));
vi.mock("../src/daemon/worktree-repository", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/daemon/worktree-repository")>();
  return { ...actual, repositoryOf: (folder: string) => (reads.held ?? actual.repositoryOf)(folder) };
});

const F = "```";
const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F].join("\n");
/** An answer that reads for the picks 7 and 8: release 0.8.0, moved by 8's pull request, and one track that runs 8 before 7. */
const ANSWER = ["The release adds the dialog's proposal.", block("number: 0.8.0", "grounds: A person gains a new step in a dialog.", "moves: #8"), block("track: 1", "issue: #8", "grounds: It moves the version."), block("track: 1", "issue: #7", "grounds: It reads what 8 adds.")].join("\n\n");
/** The proposal `ANSWER` reads as. */
const PROPOSED = { version: "0.8.0", versionGrounds: "A person gains a new step in a dialog.", tracks: [{ issues: [{ number: 8, grounds: "It moves the version." }, { number: 7, grounds: "It reads what 8 adds." }] }], versionMove: 8 };

/** The environment of the person's git and `gh` in a case: the run's `PATH` and the run's own configuration of git, so no person's configuration is read. */
function environment(): Record<string, string> {
  return Object.fromEntries(Object.entries({ PATH: process.env.PATH, GIT_CONFIG_GLOBAL: process.env.GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM: "1" }).filter((entry): entry is [string, string] => entry[1] !== undefined));
}

/** A temporary repository whose `main` is pushed to a bare remote `origin` beside it, which holds the tag `v0.7.0`. */
function remoted(name = "project") {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  const remote = join(made.base, "remote.git");
  git(made.base, "init", "--quiet", "--bare", remote);
  git(made.repo, "remote", "add", "origin", remote);
  git(made.repo, "tag", "v0.7.0");
  git(made.repo, "push", "--quiet", "origin", "main", "v0.7.0");
  return { ...made, remote };
}

/**
 * A daemon on a run folder of the case's own that keeps a repository of
 * `remoted`, with the stand-in for `gh` holding issues 7 and 8, the role
 * bundle, and a role adapter that starts each session through the fake
 * `adapter` gives for the session's prompt and its place among the starts;
 * and a client that was told what the daemon holds. The daemon starts
 * holding `releases` in its store, each of the repository's id 1. `prompts` holds each
 * start's prompt, a refused start's among them.
 */
async function proposing(adapter: (prompt: string, at: number) => RoleAdapter, more: Partial<DaemonOptions> = {}, releases: readonly Release[] = []) {
  const made = remoted();
  const gh = releaseGh(made.base);
  gh.write("view-7.json", { ...viewed(7, "Open a release"), body: "The dialog takes the version." });
  gh.write("view-8.json", { ...viewed(8, "Propose the number"), body: "" });
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  if (releases.length > 0) writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: releases.length + 1, releases }), { mode: 0o600 });
  const prompts: string[] = [];
  const base = fakeAdapter();
  const roleAdapter: RoleAdapter = { ...base, start: (given, listener) => adapter(given.prompt, prompts.push(given.prompt) - 1).start(given, listener) };
  const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, gh: gh.gh, gateEnv: environment(), bundleDir: BUNDLE, roleAdapter, ...more });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 900, folder: made.repo });
  await c.message("done", (m) => m.requestId === 900);
  return { ...made, gh, runDir, d, url, c, prompts };
}

/** The entries of the ledger's file of the run folder that name no work item, in the order they were appended. */
const outsideEntries = (runDir: string): LedgerEntry[] =>
  existsSync(join(runDir, "ledger.jsonl"))
    ? readFileSync(join(runDir, "ledger.jsonl"), "utf8")
        .split("\n")
        .filter((line) => line !== "")
        .map((line) => JSON.parse(line) as LedgerEntry)
        .filter(({ workItemId }) => workItemId === NO_WORK_ITEM)
    : [];

/** An ask for the proposal of issues 7 and 8 of the repository at `repo`. */
const ask = (requestId: number, repo: string, issues: unknown = [7, 8]) => ({ type: "proposeRelease", requestId, repo, issues });

/** A session of no work item the client was told of, past the id `after`, once the client was told of it in the state `state`. */
const sessionPast = (c: Awaited<ReturnType<typeof client>>, after: number, state: HeadlessInfo["state"]): Promise<HeadlessInfo> => c.until(() => told(c).find((info) => info.workItemId === NO_WORK_ITEM && info.id > after && info.state === state));

/** A release of the repository of id 1 whose opening stopped at its first step, as a daemon that ended during the opening leaves it: the store starts no step of it. */
const stoppedOpening = (id: number, version: string): Release => ({
  id,
  repositoryId: 1,
  version,
  branch: `release/v${version}`,
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: null,
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "owlery", words: "Merge each", at: 0 }, releaseMerge: { by: "person", words: releaseMergeWords("person", "main"), at: 0 } },
  request: null,
  state: "opening",
  stopped: { step: "fetch", says: "The daemon ended." },
  openedAt: 0,
  close: null,
  proposal: null,
  numberTaken: null,
});

/** The entry of the ledger of a round of work item 3 of the repository at `repo`, on the branch `owlery/item-3`, which cost $0.50. */
const earlier = (repo: string): LedgerEntry => ({ workItemId: 3, repo, branch: "owlery/item-3", stage: { role: "proofer", stage: "round" }, chain: { kind: "round", round: 1 }, startedAt: 0, endedAt: 1, state: "finished", stopped: null, usage: { costUsd: 0.5, converted: false, models: [] } });

/** The answers the client was given to the ask `requestId`. */
const answersTo = (c: Awaited<ReturnType<typeof client>>, requestId: number) => c.messages.filter((m) => (m.type === "error" || m.type === "releaseProposal") && m.requestId === requestId);

/** A fake whose sessions answer `ANSWER`, and one whose sessions hold until they are stopped. */
const answering = (): RoleAdapter => fakeAdapter({ pieces: () => [ANSWER] });
const holding = (): RoleAdapter => fakeAdapter({ delayMs: 60_000 });

describe("a window's ask for a release's proposal", () => {
  it("answers with the proposal after the headless message of the finished session, giving the session the repository's releases that are not closed and its earlier work items' costs, holding the version to the remote's last tag and to none where the remote holds none, and writes nothing (A3, A9, A11)", async () => {
    const adapter = fakeAdapter({ pieces: () => [ANSWER] });
    const { c, repo, root, remote, gh, runDir, prompts } = await proposing(() => adapter, {}, [stoppedOpening(1, "0.9.0"), { ...stoppedOpening(2, "0.6.0"), state: "closed", stopped: null }, { ...stoppedOpening(3, "0.5.0"), repositoryId: 2 }]);
    const store = readFileSync(join(runDir, RELEASES_FILE), "utf8");
    appendFileSync(join(runDir, LEDGER_FILE), `${JSON.stringify(earlier(repo))}\n`);
    const refs = git(remote, "for-each-ref");
    c.send(ask(1, repo));
    const proposed = await c.message("releaseProposal", (m) => m.requestId === 1);
    const session = told(c).find((info) => info.id === proposed.session && info.state === "finished");
    expect(proposed).toEqual({ type: "releaseProposal", requestId: 1, ...PROPOSED, lastTag: "v0.7.0", session: session?.id });
    expect(session).toMatchObject({ workItemId: NO_WORK_ITEM, role: ORCHESTRATOR });
    const at = (find: (m: (typeof c.messages)[number]) => boolean): number => c.messages.findIndex(find);
    expect(at((m) => m.type === "headless" && m.headless.id === proposed.session && m.headless.state === "finished")).toBeLessThan(at((m) => m.type === "releaseProposal"));
    // The session works in a folder of its own, which its prompt names, and not in the main checkout (#2107's S23).
    const cwd = adapter.starts[0]?.cwd ?? "";
    expect([dirname(cwd), basename(cwd).startsWith(JUDGMENT_PREFIX)]).toEqual([join(root, basename(repo)), true]);
    expect(prompts[0]?.split("\n")[0]).toContain(`\`${cwd}\``);
    expect(prompts[0]).toContain("- The last release's tag on the remote: `v0.7.0`.");
    expect(prompts[0]).toContain("### #7, change 1 of 2");
    expect(prompts[0]).toContain("The dialog takes the version.");
    expect(prompts[0]).toContain("- The releases Owlery holds for the repository that are not closed: `0.9.0`.");
    expect(prompts[0]).toContain("\n- owlery/item-3: 1 review round;");

    git(remote, "tag", "-d", "v0.7.0");
    c.send(ask(2, repo));
    expect(await c.message("releaseProposal", (m) => m.requestId === 2)).toMatchObject({ ...PROPOSED, lastTag: null });
    expect(prompts[1]).toContain("- The last release's tag: none.");
    // Nothing is written: the picked issues were only read, the remote holds what it held but the tag the case took away, the repository holds no change, and the store of releases what it held.
    expect(gh.calls().every((call) => call.startsWith("issue view "))).toBe(true);
    expect(git(remote, "for-each-ref")).toBe(refs.split("\n").filter((line) => !line.endsWith("refs/tags/v0.7.0")).join("\n"));
    expect(git(repo, "status", "--porcelain")).toBe("");
    expect(readFileSync(join(runDir, RELEASES_FILE), "utf8")).toBe(store);
  });

  it("answers an ask it reads nothing for, and each read that fails, with one sentence that names what it stopped at, and starts no session (A1, A10)", async () => {
    const { c, repo, base, gh, prompts } = await proposing(() => answering());
    const refusalOf = async (requestId: number, message: object): Promise<string> => {
      c.send(message);
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    expect(await refusalOf(1, ask(1, repo, []))).toBe("The ask names no issue: pick one or more for the proposal.");
    expect(gh.calls()).toEqual([]);
    const outside = join(base, "outside");
    mkdirSync(outside);
    git(outside, "init", "--quiet");
    expect(await refusalOf(2, ask(2, outside))).toBe(PROPOSAL_SAYS.noRepository(outside));
    expect(await refusalOf(3, ask(3, repo, [7, 9]))).toMatch(/^Owlery could not read issue #9, so it proposes nothing: gh issue view exited with code 1: cat: .*view-9\.json: No such file or directory\.$/u);
    gh.fail("view", 4, "To get started with GitHub CLI, please run:  gh auth login");
    expect(await refusalOf(4, ask(4, repo))).toBe("Owlery could not read issue #7, so it proposes nothing: gh is not logged in to GitHub, so Owlery cannot read the picked issues: run `gh auth login` in a terminal, then ask for the proposal again.");
    git(repo, "remote", "set-url", "origin", join(base, "gone.git"));
    expect(await refusalOf(5, ask(5, repo))).toMatch(/^Owlery could not read the tags of the remote origin, so it proposes nothing: git ls-remote exited with code 128: .+\.$/u);
    git(repo, "remote", "rename", "origin", "fork");
    git(repo, "remote", "add", "upstream", join(base, "gone.git"));
    expect(await refusalOf(6, ask(6, repo))).toBe(PROPOSAL_SAYS.noOrigin(["fork", "upstream"]));
    git(repo, "remote", "remove", "fork");
    git(repo, "remote", "remove", "upstream");
    expect(await refusalOf(7, ask(7, repo))).toBe(PROPOSAL_SAYS.noRemote);
    expect(prompts).toEqual([]);
    expect(told(c)).toEqual([]);
  });

  it("answers with one sentence a session whose repository cannot be made, one that does not start, fails, stops at its stage's budget or its time limit, is stopped, or answers what does not read, and enters each that ran in the ledger (A7, A10)", async () => {
    const used: Usage = { costUsd: null, converted: true, models: [{ model: "owl-1", inputTokens: 2, outputTokens: 3, cacheReadTokens: 4, cacheWriteTokens: 1, costUsd: null }] };
    const call: FakeCall = { usage: used, costUsd: 0.03 };
    const fakes = [fakeAdapter({ fail: "start" }), fakeAdapter({ fail: "result" }), fakeAdapter({ pieces: () => ["No blocks."] }), fakeAdapter({ calls: () => [call, call, call, call, call], pieces: () => [ANSWER] }), holding()];
    const { c, repo, runDir } = await proposing((_, at) => fakes[at] ?? answering(), { headlessLimitMs: 2_000 });
    const none = noBudgets();
    c.send({ type: "setBudgets", requestId: 800, budgets: { stages: { ...none.stages, judgment: { tokens: 25, usd: null } }, workItem: none.workItem } });
    await c.message("done", (m) => m.requestId === 800);
    const refusalOf = async (requestId: number): Promise<string> => {
      c.send(ask(requestId, repo));
      return (await c.message("error", (m) => m.requestId === requestId)).message;
    };
    expect(await refusalOf(1)).toBe("The orchestrator's session did not start, so Owlery proposes nothing: the fake adapter was told not to start.");
    expect(await refusalOf(2)).toBe("The orchestrator's session failed, so Owlery proposes nothing: the fake adapter was told to fail.");
    expect(await refusalOf(3)).toBe("The orchestrator's answer gives no proposal: it holds no release's number: no `aicd` block of it opens with `number:`.");
    expect(await refusalOf(4)).toBe("The orchestrator's session stopped at its limit, so Owlery proposes nothing: the session reached its stage's budget of 25 tokens, having spent 30 tokens.");
    expect(await refusalOf(5)).toBe("The orchestrator's session stopped at its limit, so Owlery proposes nothing: the session reached its time limit and was stopped.");
    // The session a request stops works on a daemon with no limit of the case's, which could end it before the request comes.
    const asked = await proposing(holding);
    asked.c.send(ask(6, asked.repo));
    const held = await sessionPast(asked.c, 0, "working");
    asked.c.send({ type: "stopHeadless", requestId: 7, id: held.id });
    expect((await asked.c.message("error", (m) => m.requestId === 6)).message).toBe("The orchestrator's session was stopped before it answered, so Owlery proposes nothing.");
    // Owlery's folder of worktrees is a file here, so no repository is made and no session begins (#2247's S7).
    const place = join(repo, "README.md");
    const unmade = await proposing(answering, { worktreesRoot: place });
    unmade.c.send(ask(8, unmade.repo));
    expect((await unmade.c.message("error", (m) => m.requestId === 8)).message).toBe(`The orchestrator's session did not start, so Owlery proposes nothing: ENOTDIR: not a directory, mkdir '${join(place, basename(unmade.repo))}'.`);
    expect([unmade.prompts, told(unmade.c)]).toEqual([[], []]);
    // The session that did not start ran nothing, and has no entry.
    expect(outsideEntries(runDir).map(({ state, stopped }) => [state, stopped])).toEqual([
      ["failed", null],
      ["finished", null],
      ["failed", "limit"],
      ["failed", "limit"],
    ]);
    expect(outsideEntries(asked.runDir).map(({ state, stopped }) => [state, stopped])).toEqual([["failed", "request"]]);
  });

  it("stops the session of an ask that a newer ask for the same repository takes the place of, answers that ask with one sentence, and runs an ask for another repository beside them (A12)", async () => {
    const { c, repo, prompts } = await proposing((_, at) => (at === 0 ? holding() : answering()));
    const other = remoted("other");
    c.send({ type: "addRepository", requestId: 901, folder: other.repo });
    await c.message("done", (m) => m.requestId === 901);
    c.send(ask(1, repo));
    const first = await sessionPast(c, 0, "working");
    c.send(ask(2, other.repo));
    expect(await c.message("releaseProposal", (m) => m.requestId === 2)).toMatchObject({ ...PROPOSED, lastTag: "v0.7.0" });
    expect(told(c).filter(({ id }) => id === first.id).at(-1)?.state).toBe("working");
    c.send(ask(3, repo));
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(PROPOSAL_SAYS.replaced);
    expect(await c.until(() => told(c).find(({ id, state }) => id === first.id && state === "failed"))).toMatchObject({ stopped: "request", error: PROPOSAL_STOPS.replaced });
    expect(await c.message("releaseProposal", (m) => m.requestId === 3)).toMatchObject(PROPOSED);
    expect(prompts.map((prompt) => prompt.split("\n")[0]?.includes(`/${basename(other.repo)}/`))).toEqual([false, true, false]);
    // The ask whose place was taken is answered once, with its sentence, and not again when its session's wait ends.
    expect(answersTo(c, 1)).toHaveLength(1);
  });

  it("stops the session of an ask withdrawn, whose client's connection closed or whose repository was removed, answers each whose client is connected with one sentence, refuses a withdrawal of no ask that runs, and leaves one that runs at the daemon's close to the close, whose reads under way it ends (A13)", async () => {
    const { d, url, c, repo, runDir, gh } = await proposing(() => holding());
    const stoppedAs = (id: number): Promise<HeadlessInfo> => c.until(() => told(c).find((info) => info.id === id && info.state === "failed"));
    c.send(ask(1, repo));
    const first = await sessionPast(c, 0, "working");
    c.send({ type: "withdrawProposal", requestId: 2, asked: 1 });
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(PROPOSAL_SAYS.withdrawn);
    expect(await stoppedAs(first.id)).toMatchObject({ stopped: "request", error: PROPOSAL_STOPS.withdrawn });
    c.send({ type: "withdrawProposal", requestId: 3, asked: 1 });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe(PROPOSAL_SAYS.noSuchAsk(1));

    const leaving = await client(url);
    await leaving.message("ready");
    leaving.send(ask(4, repo));
    const second = await sessionPast(c, first.id, "working");
    leaving.socket.close();
    expect(await stoppedAs(second.id)).toMatchObject({ stopped: "request", error: PROPOSAL_STOPS.left });

    const id = (await c.message("inbox", (m) => m.repositories.length > 0)).repositories[0]?.id;
    c.send(ask(5, repo));
    const third = await sessionPast(c, second.id, "working");
    c.send({ type: "removeRepository", requestId: 6, id, workItems: [], running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 6);
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe(PROPOSAL_SAYS.removed);
    expect(await stoppedAs(third.id)).toMatchObject({ stopped: "request", error: PROPOSAL_STOPS.removed });

    c.send({ type: "addRepository", requestId: 7, folder: repo });
    await c.message("done", (m) => m.requestId === 7);
    c.send(ask(8, repo));
    await sessionPast(c, third.id, "working");
    // An ask for another repository whose read of an issue holds at the close.
    const other = remoted("other");
    c.send({ type: "addRepository", requestId: 9, folder: other.repo });
    await c.message("done", (m) => m.requestId === 9);
    gh.hold("view", true);
    c.send(ask(10, other.repo));
    const [reading] = await c.until(() => (gh.held().length > 0 ? gh.held() : undefined));
    await d.close();
    expect(runs(reading as number)).toBe(false);
    expect(outsideEntries(runDir).map(({ stopped }) => stopped)).toEqual(["request", "request", "request", "daemon"]);
    // Each ask a cut answered is answered once, and none the close ended is answered.
    expect([1, 5, 8, 10].map((requestId) => answersTo(c, requestId).length)).toEqual([1, 1, 0, 0]);
  });

  it("begins no session for an ask withdrawn while git makes the session's repository, and takes back what git made (#2247's S6)", async () => {
    const beside = temporaryRepository();
    cleanups.push(beside.remove);
    const { hung, ended } = gitThat(cleanups, beside.base, 'case " $* " in *" fetch "*) case "$TOLD" in */.owlery-judgment-*) true ;; *) false ;; esac ;; *) false ;; esac', "hang");
    const adapter = fakeAdapter();
    const { d, c, repo, root } = await proposing(() => adapter);
    c.send(ask(1, repo));
    await until(() => (hung().length > 0 ? true : undefined), "git's making of the repository");
    c.send({ type: "withdrawProposal", requestId: 2, asked: 1 });
    expect((await c.message("error", (m) => m.requestId === 1)).message).toBe(PROPOSAL_SAYS.withdrawn);
    await ended();
    await d.close();
    expect([adapter.starts, told(c)]).toEqual([[], []]);
    expect(readdirSync(join(root, basename(repo)))).toEqual([]);
  });
});

describe("the subject of a proposal, called on its own", () => {
  /**
   * The subject over a repository of `remoted`, kept as id 1, which holds no
   * release and no entry of the ledger and has no `gh` and no session to
   * give: what it sends, how many times it asked for the environment of git
   * and `gh`, and a client's socket that stays open.
   */
  function alone() {
    const made = remoted();
    const folder = git(made.repo, "rev-parse", "--show-toplevel").trim();
    const sent: ServerMessage[] = [];
    const asked = { environments: 0 };
    const none = (): never => {
      throw new Error("the case gives no gh and no session");
    };
    const proposals = new ReleaseProposalSubject({
      store: { repositories: () => [{ id: 1, folder } as StoredRepository] },
      ledger: { ofRepository: () => [] },
      releases: () => [],
      commandEnvironment: () => {
        asked.environments += 1;
        return Promise.resolve(environment());
      },
      githubCli: none,
      judgments: { begin: none },
      roleSessions: { stopHeadless: none },
      send: (_socket, message) => sent.push(message),
    });
    return { folder, proposals, sent, asked, socket: new EventEmitter() as unknown as WebSocket };
  }

  it("answers no ask once it has closed, not even one it would refuse unread", async () => {
    const { folder, proposals, sent, socket } = alone();
    await proposals.close();
    proposals.proposeRelease(socket, ask(1, folder, []) as ProposeRelease);
    expect(sent).toEqual([]);
  });

  it("reads nothing past the repository for an ask withdrawn while git named its repository, so it takes no other ask's place", async () => {
    const { folder, proposals, sent, asked, socket } = alone();
    proposals.proposeRelease(socket, ask(1, folder) as ProposeRelease);
    proposals.withdrawProposal(socket, { type: "withdrawProposal", requestId: 2, asked: 1 });
    await proposals.close();
    expect(sent).toEqual([
      { type: "done", requestId: 2 },
      { type: "error", requestId: 1, message: PROPOSAL_SAYS.withdrawn },
    ]);
    expect(asked.environments).toBe(0);
  });

  it("lets the ask that arrived last take the place of the other for one repository where the older ask's read of the repository ends last, and answers the older ask alone with its sentence (round 1, finding 1)", async () => {
    const { folder, proposals, sent, asked, socket } = alone();
    // Each read of the repository waits until the case ends it, in the order the case chooses.
    const ends: (() => void)[] = [];
    reads.held = (read) => new Promise((resolve) => ends.push(() => resolve(read)));
    try {
      proposals.proposeRelease(socket, ask(1, folder) as ProposeRelease);
      proposals.proposeRelease(socket, ask(2, folder) as ProposeRelease);
      expect(ends).toHaveLength(2);
      // The newer ask's read ends first, and it goes on to its reads while the older ask still waits for its own.
      ends[1]?.();
      await until(() => (asked.environments === 1 ? true : undefined), "the newer ask's read of the environment");
      ends[0]?.();
      const answered = (requestId: number) => sent.find((m) => m.type === "error" && m.requestId === requestId);
      await until(() => (answered(1) !== undefined && answered(2) !== undefined ? true : undefined), "an answer to each ask", { read: () => sent });
      expect(answered(1)).toMatchObject({ message: PROPOSAL_SAYS.replaced });
      // The newer ask ran on to the call of gh, which the case gives none.
      expect(answered(2)).toMatchObject({ message: PROPOSAL_SAYS.failed("the case gives no gh and no session") });
      expect(asked.environments).toBe(1);
    } finally {
      reads.held = null;
      await proposals.close();
    }
  });
});
