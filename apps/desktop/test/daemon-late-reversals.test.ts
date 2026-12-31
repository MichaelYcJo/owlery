// layer: daemon
// The reversals that came after their work item merged (issue #1842): which
// decisions the lists name as late (`src/daemon/late-reversals.ts`), and the
// carry of one from the work item's worktree (`src/daemon/carry-place.ts`,
// `src/daemon/daemon-carry.ts`): its draft, its commit, what refuses it, and
// its turn. Every daemon runs on a copy of one world: a repository whose
// `main` took a work item's branch by squash and was settled after, so it
// holds no record of the work item, while the branch stands in its worktree.
// Git is real and `gh` is a stand-in, so no case reaches GitHub. The carry in
// a main checkout is `daemon-carry.test.ts`'s.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import { CARRY_MOVED_SAYS, WORD_OWED_SAYS } from "../src/daemon/decision-carry";
import { readDecisionRecord, withDecision, withReversal } from "../src/daemon/decision-record-text";
import { LateReversalsSubject } from "../src/daemon/late-reversals";
import { worktreePlace } from "../src/daemon/record-source";
import type { Held } from "../src/daemon/repositories";
import type { PullRequest } from "../src/shared/protocol-github";
import type { CarryDraft } from "../src/shared/protocol-carry";
import { type Client, cleanups, client, commitsEnded, daemon, itemOf, silent, storedWorkItemsWorld, watchedGit, withDirectory } from "./daemon-run";
import { githubStandIn } from "./github-stand-in";
import { git, runs } from "./repositories";
import { RETURNED } from "./returned-record";
import { REFUSED_COMMIT, REFUSES, signsThrough } from "./signing-program";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const NAME = "1798000000-merged";
const DIRECTORY = `agentory/threads/${NAME}`;
const PATH = `${DIRECTORY}/decisions.md`;
const block = (id: number, ...state: string[]): string[] => [`${F}aicd`, `decision: ${String(id)} default`, `decided: Decision ${String(id)}.`, "grounds: The change reaches no protocol.", ...state, F, ""];
/** The record the merged commit holds: decisions 1 and 2 as made, and 3 reversed before the merge. */
const RECORD = ["# Decisions", "", ...block(1, "state: decided"), ...block(2, "state: decided"), ...block(3, "state: reversed", "reversal: Ask first.")].join("\n");
const REPOSITORY = "https://github.com/owner/project";
const URL = `${REPOSITORY}/issues/12`;
const ORIGIN = "https://owlery.invalid/person/project.git";
const READS_ORIGIN = `repo view ${ORIGIN} --json url,hasIssuesEnabled`;
const pullRequest = (head: string, state: PullRequest["state"] = "merged"): PullRequest => ({ number: 7, url: `${REPOSITORY}/pull/7`, state, head, pushed: head, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null });

interface Stored {
  repositories: { workItems: { id: number; worktree: string; pullRequest: PullRequest | null }[] }[];
}
const storeFile = (runDir: string): string => join(runDir, "repositories.json");
const storedIn = (runDir: string): Stored => JSON.parse(readFileSync(storeFile(runDir), "utf8")) as Stored;

/** Two work items on branches of their own: the first merged by squash and settled on `main`, the second with no pull request. */
const made = world(async () => {
  const { base, repo, root, runDir } = await storedWorkItemsWorld(["Merged", "Another"]);
  const store = storedIn(runDir);
  const [item] = store.repositories[0]!.workItems;
  const worktree = item!.worktree;
  const directory = withDirectory({ worktree, branch: git(worktree, "symbolic-ref", "--short", "HEAD").trim() }, NAME);
  writeFileSync(join(directory, "decisions.md"), RECORD);
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "-m", "feat: the work");
  const head = git(worktree, "rev-parse", "HEAD").trim();
  git(repo, "merge", "--quiet", "--squash", head);
  git(repo, "commit", "--quiet", "-m", "feat: the work (#7)");
  git(repo, "rm", "--quiet", "-r", DIRECTORY);
  git(repo, "commit", "--quiet", "-m", "docs: settle the release");
  git(repo, "remote", "add", "origin", ORIGIN);
  item!.pullRequest = pullRequest(head);
  writeFileSync(storeFile(runDir), JSON.stringify(store));
  return { base, repo, root, runDir };
});

/** A daemon on a copy of the world, with what `change` changes in it first, a stand-in `gh` that reads the repository of `origin`, opens issue 12 and reads it open, and a client that was sent its lists. */
async function kept(options: Partial<DaemonOptions> = {}, change: (stood: { runDir: string; worktree: string; base: string }) => void = () => undefined) {
  const { base, repo, root, runDir } = await made.copy(cleanups);
  const worktree = storedIn(runDir).repositories[0]!.workItems[0]!.worktree;
  change({ runDir, worktree, base });
  const gh = githubStandIn(base, repo);
  gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true }) });
  gh.answer("issue create", { out: `${URL}\n` });
  gh.answer("issue view", { out: JSON.stringify({ number: 12, title: "It exists", url: URL, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-12-23T00:00:00Z" }) });
  const start = async () => {
    const started = await daemon({ runDir, worktreesRoot: root, commandFor: silent, commitPollMs: 50, wordPassMs: 50, gh: gh.gh, gateEnv: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, ...options });
    const c = await client(started.url);
    await listed(c, 700);
    return { d: started.daemon, url: started.url, c };
  };
  const head = (): string => git(worktree, "rev-parse", "HEAD").trim();
  const record = (): string => readFileSync(join(worktree, PATH), "utf8");
  const opened = (): string[] => gh.calls().filter((call) => call.startsWith("issue create"));
  return { base, repo, runDir, worktree, gh, start, head, record, opened, merged: head(), ...(await start()) };
}

/** Has the merged commit hold decision 1 reversed with no pass's word on it, and the branch a later commit in which the fix pass did not carry it out. */
function reversedAtMerge({ runDir, worktree }: { runDir: string; worktree: string }): void {
  writeFileSync(join(worktree, PATH), withReversal(withDecision("", { kind: "default", decided: "Leave the commits unsigned.", grounds: "None asked." }), 1, "Sign them with my key."));
  git(worktree, "commit", "--quiet", "--all", "-m", "chore: record the person's reversal of decision 1");
  const store = storedIn(runDir);
  store.repositories[0]!.workItems[0]!.pullRequest = pullRequest(git(worktree, "rev-parse", "HEAD").trim());
  writeFileSync(storeFile(runDir), JSON.stringify(store));
  writeFileSync(join(worktree, PATH), RETURNED);
  git(worktree, "commit", "--quiet", "--all", "-m", "chore: record the fix pass of round 1");
}

/** Waits for a read of git asked for now to end, and gives the lists after it. */
async function listed(c: Client, requestId: number) {
  c.send({ type: "readLists", requestId });
  await c.message("done", (m) => m.requestId === requestId);
  return lists(c);
}
const lists = (c: Client) => c.messages.filter((m) => m.type === "inbox" || m.type === "ready").at(-1)!;
const late = (c: Client, id = 1) => itemOf(lists(c), id)?.lateReversals;
/** Reverses a decision, and waits for its answer. */
async function reverse(c: Client, requestId: number, decisionId: number): Promise<void> {
  c.send({ type: "reverseDecision", requestId, workItemId: 1, decisionId, message: `Not ${String(decisionId)}.` });
  await c.message("done", (m) => m.requestId === requestId);
}
/** Reverses decision 1, and waits until a commit that ended holds the reversal and the lists name it late. */
async function reversedLate({ c, d, worktree }: Pick<Awaited<ReturnType<typeof kept>>, "c" | "d" | "worktree">): Promise<string> {
  await reverse(c, 800, 1);
  await until(() => (git(worktree, "log", "-1", "--format=%s").startsWith("chore: record the person's reversal of decision 1") ? true : undefined), "the reversal's commit");
  await commitsEnded(d, worktree);
  await until(() => (late(c) === undefined ? undefined : true), "the lists to name the reversal late");
  return git(worktree, "rev-parse", "HEAD").trim();
}
const drafting = (requestId: number, more: Record<string, unknown> = {}) => ({ type: "draftCarry", requestId, id: 1, workItemId: 1, directory: DIRECTORY, decision: 1, ...more });
const pressing = (requestId: number, commit: string, more: Record<string, unknown> = {}) => ({ type: "carryDecision", requestId, id: 1, workItemId: 1, directory: DIRECTORY, decision: 1, commit, repository: REPOSITORY, to: { title: "A title", body: "A body" }, ...more });
const drafted = async (c: Client, requestId: number, more: Record<string, unknown> = {}): Promise<CarryDraft> => {
  c.send(drafting(requestId, more));
  return (await c.message("carryDraft", (m) => m.requestId === requestId)).draft;
};
const carried = (c: Client, requestId: number) => c.message("carried", (m) => m.requestId === requestId);
const refused = async (c: Client, requestId: number): Promise<string> => (await c.message("error", (m) => m.requestId === requestId)).message;
/** The refusals of a draft and of a carry of the same message, which are one sentence. */
async function refusedBoth(c: Client, requestId: number, commit: string, more: Record<string, unknown> = {}): Promise<string> {
  c.send(drafting(requestId, more));
  c.send(pressing(requestId + 1, commit, more));
  const says = await refused(c, requestId);
  expect(await refused(c, requestId + 1)).toBe(says);
  return says;
}

describe("a decision reversed after the merge", () => {
  it("is named late for a branch merged by squash and settled on its base, and its carry to an issue's number commits the state on the work item's branch alone, with the directory's trailer and no push, after which the lists name nothing late (S1, S2, S6)", async () => {
    const s = await kept();
    const { repo, worktree, gh, c, merged } = s;
    // Decision 3 was reversed before the merge.
    expect(late(c)).toBeUndefined();
    const main = git(repo, "rev-parse", "main");
    const commit = await reversedLate(s);
    expect(late(c)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    const draft = await drafted(c, 2);
    expect(draft).toMatchObject({ commit, directory: DIRECTORY, decision: 1, title: "Take in the reversal of decision 1: `Not 1.`", repository: REPOSITORY, blocked: null });
    expect(draft.body).toContain("The work item had merged before the reversal was part of it: the commit that merged does not hold the reversal, so no settle of the records reads it");
    expect(draft.body).toContain(`${PATH}\ncommit ${commit}`);
    const before = s.record();
    c.send(pressing(3, commit, { to: { issue: 12 } }));
    expect(await carried(c, 3)).toEqual({ type: "carried", requestId: 3, issue: 12, title: "It exists", url: URL, unwritten: null });
    expect(git(worktree, "log", "-1", "--format=%P%n%s%n%b", "HEAD")).toBe(`${commit}\nchore: carry a reversed decision to #12\nAICD-Routing: ${NAME}\n\n`);
    expect(git(worktree, "show", "--name-only", "--format=", "HEAD").trim()).toBe(PATH);
    expect(s.record()).toBe(before.replace("state: reversed\nreversal: Not 1.", "state: carried #12\nreversal: Not 1."));
    expect([git(worktree, "status", "--porcelain"), git(repo, "rev-parse", "main"), git(repo, "for-each-ref", "refs/remotes")]).toEqual(["", main, ""]);
    await until(() => (late(c) === undefined ? true : undefined), "the lists to name nothing late");
    expect(itemOf(lists(c), 1)?.decisions[0]).toMatchObject({ state: "carried", landed: "#12" });
    expect(gh.calls()).toEqual([READS_ORIGIN, READS_ORIGIN, expect.stringMatching(/^issue view 12 --repo /u)]);
    expect(merged).not.toBe(commit);
  });

  it("is named late where the merged commit holds the decision's first reversal as not carried out: \"Reverse\" says it again in the worktree, and its carry goes to an issue from there (#2048 S10)", async () => {
    const s = await kept({}, ({ runDir, worktree }) => {
      writeFileSync(join(worktree, PATH), RETURNED);
      git(worktree, "commit", "--quiet", "--all", "-m", "chore: record the fix pass of round 1");
      const store = storedIn(runDir);
      store.repositories[0]!.workItems[0]!.pullRequest = pullRequest(git(worktree, "rev-parse", "HEAD").trim());
      writeFileSync(storeFile(runDir), JSON.stringify(store));
    });
    expect(late(s.c)).toBeUndefined();
    const before = s.head();
    await reverse(s.c, 1, 1);
    await until(() => (s.head() === before ? undefined : true), "the commit of the reversal and of its step");
    await until(() => (late(s.c) === undefined ? undefined : true), "the lists to name the reversal late");
    const commit = s.head();
    expect(late(s.c)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    expect((await drafted(s.c, 2)).body).toContain("no fix pass of the work item answered the reversal. The work item had merged");
    s.c.send(pressing(3, commit, { to: { issue: 12 } }));
    expect((await carried(s.c, 3)).unwritten).toBeNull();
    await until(() => (late(s.c) === undefined ? true : undefined), "the lists to name nothing late");
    expect(itemOf(lists(s.c), 1)?.decisions[0]).toMatchObject({ state: "carried", landed: "#12", reversal: "Not 1." });
    expect(itemOf(lists(s.c), 1)?.steps?.map(({ state }) => state)).toEqual(["taken"]);
  });

  it("is named late where the merged commit holds the decision's first reversal with no pass's word on it, and not before \"Reverse\" says it again; the carry of the settle holds the first words, and the view's the words said again (#2048 S10)", async () => {
    const s = await kept({}, reversedAtMerge);
    expect(late(s.c)).toBeUndefined();
    // The first reversal is the one the merged commit holds, so its carry is the settle's.
    expect(await refusedBoth(s.c, 1, s.head())).toBe("The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog.");
    const before = s.head();
    await reverse(s.c, 3, 1);
    await until(() => (s.head() === before ? undefined : true), "the commit of the reversal and of its step");
    await until(() => (late(s.c) === undefined ? undefined : true), "the lists to name the reversal late");
    expect(late(s.c)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    git(s.repo, "checkout", "--quiet", `${s.merged}~1`, "--", DIRECTORY);
    git(s.repo, "commit", "--quiet", "-m", "chore: put the records back");
    expect([(await drafted(s.c, 4, { workItemId: undefined })).title, (await drafted(s.c, 5)).title]).toEqual(["Take in the reversal of decision 1: `Sign them with my key.`", "Take in the reversal of decision 1: `Not 1.`"]);
    s.c.send(pressing(6, s.head(), { to: { issue: 12 } }));
    expect((await carried(s.c, 6)).unwritten).toBeNull();
    await until(() => (late(s.c) === undefined ? true : undefined), "the lists to name nothing late");
    expect(itemOf(lists(s.c), 1)?.decisions[0]).toMatchObject({ state: "carried", landed: "#12", reversal: "Not 1." });
  });

  it("is carried from the worktree while the first words' carry from the main checkout ended with no commit, and is not told to go to that carry's issue (#2048 S10)", async () => {
    const s = await kept({}, reversedAtMerge);
    const before = s.head();
    await reverse(s.c, 1, 1);
    await until(() => (s.head() === before ? undefined : true), "the commit of the reversal and of its step");
    await until(() => (late(s.c) === undefined ? undefined : true), "the lists to name the reversal late");
    git(s.repo, "checkout", "--quiet", `${s.merged}~1`, "--", DIRECTORY);
    git(s.repo, "commit", "--quiet", "-m", "chore: put the records back");
    // Another act holds the worktree's turn, so the view's carry waits while the settle's runs.
    let end = (): void => undefined;
    const holds = s.d["parts"].word.inWorktree(s.worktree, () => new Promise<void>((resolve) => (end = resolve)));
    s.c.send(pressing(2, s.head()));
    await drafted(s.c, 3);
    const hook = join(s.repo, ".git/hooks/pre-commit");
    standIn(hook, "echo 'the hook refuses the carry' >&2\nexit 1");
    s.c.send(pressing(4, git(s.repo, "rev-parse", "HEAD").trim(), { workItemId: undefined }));
    expect((await carried(s.c, 4)).unwritten).toBe("the hook refuses the carry");
    standIn(hook, "exit 0");
    end();
    await holds;
    expect((await carried(s.c, 2)).unwritten).toBeNull();
    expect(s.opened()).toHaveLength(2);
  });

  it("leaves the lists with nothing late, and the decision carried, at the carry's end and not at the daemon's next read of git (H3)", async () => {
    const { c, d, worktree, head, merged } = await kept({ commitPollMs: 60_000 });
    await reverse(c, 2, 1);
    await until(() => (head() === merged ? undefined : true), "the reversal's commit");
    // The daemon reads the branches again once its commit has ended, so the read asked for here begins after that one.
    await commitsEnded(d, worktree);
    expect(itemOf(await listed(c, 3), 1)?.lateReversals?.decisions).toEqual([1]);
    const read = watchedGit(join(worktree, ".."));
    c.send(pressing(4, head()));
    expect((await carried(c, 4)).unwritten).toBeNull();
    await until(() => (late(c) === undefined ? true : undefined), "the lists to name nothing late");
    expect(itemOf(lists(c), 1)?.decisions[0]).toMatchObject({ state: "carried", landed: "#12" });
    // No read of the branches ran since.
    expect(read.calls("for-each-ref")).toBe(0);
  });

  it("is named, with every decision that stands reversed, where the clone does not hold the merged commit, until a fetch brings it, and its draft says that Owlery cannot tell (S3)", async () => {
    let other = "";
    const s = await kept({}, ({ runDir, worktree, base }) => {
      // The head that merged was made in another clone, as by a press on GitHub.
      other = join(base, "other");
      git(base, "clone", "--quiet", worktree, other);
      git(other, "commit", "--quiet", "--allow-empty", "-m", "elsewhere");
      const store = storedIn(runDir);
      store.repositories[0]!.workItems[0]!.pullRequest = pullRequest(git(other, "rev-parse", "HEAD").trim());
      writeFileSync(storeFile(runDir), JSON.stringify(store));
    });
    expect(late(s.c)).toEqual({ directory: DIRECTORY, decisions: [3], known: false });
    await reversedLate(s);
    expect(late(s.c)).toEqual({ directory: DIRECTORY, decisions: [1, 3], known: false });
    const { blocked, body } = await drafted(s.c, 2, { decision: 3 });
    expect([blocked, body.includes("Owlery could not read the commit that merged, so it cannot tell whether a settle of the records reads the reversal")]).toEqual([null, true]);
    git(s.repo, "fetch", "--quiet", other, "HEAD");
    await until(() => (late(s.c)?.known === true ? true : undefined), "the lists to know the merged commit");
    expect(late(s.c)?.decisions).toEqual([1]);
  });

  it("is refused, a draft's ask and a press alike, with the settle's dialog named and no call of gh, where the merged commit holds the reversal (S4)", async () => {
    const { c, gh, merged, head } = await kept();
    expect(await refusedBoth(c, 2, merged, { decision: 3 })).toBe("The commit GitHub merged holds this reversal, so a settle of the repository's records reads it. Carry the decision from the settle's dialog.");
    expect([gh.calls(), head()]).toEqual([[], merged]);
  });

  it("is still named for an archived work item whose folder stands, by the daemon that archived it and by one started after, and a carry is refused there, where the folder is gone and where the worktree stands on another branch, each with no call of gh (S5)", async () => {
    const s = await kept();
    const commit = await reversedLate(s);
    git(s.worktree, "checkout", "--quiet", "-b", "elsewhere");
    const elsewhere = "The worktree stands on the branch elsewhere, and the commit of this carry lands on the work item's branch, owlery/merged. Check that branch out there and open this again.";
    expect(await drafted(s.c, 10)).toMatchObject({ repository: null, blocked: elsewhere });
    s.c.send(pressing(11, commit));
    expect(await refused(s.c, 11)).toBe(elsewhere);
    // The base holds no directory of the work item once it was settled.
    git(s.worktree, "checkout", "--quiet", "--detach", "main");
    expect(await refusedBoth(s.c, 12, commit)).toBe("The worktree is not on the branch owlery/merged.");
    git(s.worktree, "checkout", "--quiet", "owlery/merged");
    const away = `${s.worktree}-away`;
    renameSync(s.worktree, away);
    expect(await refusedBoth(s.c, 20, commit)).toBe(`The folder of work item 1 is gone: ${s.worktree}.`);
    renameSync(away, s.worktree);
    s.c.send({ type: "archiveWorkItem", requestId: 30, id: 1, running: { panes: [], headless: [] } });
    await s.c.message("done", (m) => m.requestId === 30);
    const stands = { directory: DIRECTORY, decisions: [1], known: true };
    await until(() => (itemOf(lists(s.c), 1)?.archivedAt != null ? true : undefined), "the archive in the lists");
    expect(late(s.c)).toEqual(stands);
    await s.d.close();
    const { c } = await s.start();
    expect([itemOf(lists(c), 1)?.archivedAt === null, late(c)]).toEqual([false, stands]);
    expect(await refusedBoth(c, 40, commit)).toBe("Work item 1 is archived, restore it first.");
    expect(s.gh.calls()).toEqual([]);
  });

  it("is named by a daemon started after a person removed the folder by hand, from the branch's head and the merged commit, and its carry is refused, since the folder is gone (#1922, R4)", async () => {
    const s = await kept();
    const commit = await reversedLate(s);
    await s.d.close();
    rmSync(s.worktree, { recursive: true });
    const { c } = await s.start();
    await until(() => (late(c) === undefined ? undefined : true), "the lists to name the reversal late");
    expect(late(c)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    expect(await refusedBoth(c, 10, commit)).toBe(`The folder of work item 1 is gone: ${s.worktree}.`);
    expect(s.gh.calls()).toEqual([]);
  });

  it("is refused, with no call of gh, where the message names a work item the repository does not hold, one with no branch or no merged pull request, or another directory, and where the decision was never reversed (H2)", async () => {
    const { base, d, c, gh, merged } = await kept();
    const store = d["parts"].store;
    const { repository } = store.addRepository(join(base, "elsewhere"));
    expect(await refusedBoth(c, 8, merged, { id: repository.id })).toBe(`The repository ${String(repository.id)} holds no work item 1.`);
    const NO_MERGE = "The work item's pull request does not read merged, and a decision is carried from its worktree only once it does.";
    expect(await refusedBoth(c, 10, merged, { workItemId: 9 })).toBe("The repository 1 holds no work item 9.");
    expect(await refusedBoth(c, 12, merged, { workItemId: "1" })).toBe("The repository 1 holds no work item 1.");
    expect(await refusedBoth(c, 14, merged, { id: 9 })).toBe("no repository 9");
    expect(await refusedBoth(c, 16, merged, { workItemId: 2 })).toBe(NO_MERGE);
    expect(await refusedBoth(c, 18, merged, { directory: "agentory/threads/other" })).toBe(`agentory/threads/other is not the work item's directory, which is ${DIRECTORY}.`);
    c.send(pressing(20, merged));
    expect(await refused(c, 20)).toBe(`Decision 1 of ${PATH} is not reversed, and only a reversed decision is carried to an issue.`);
    store.setWorkItem(1, { pullRequest: pullRequest(merged, "open") });
    expect(await refusedBoth(c, 22, merged)).toBe(NO_MERGE);
    store.setWorkItem(1, { branch: null });
    expect(await refusedBoth(c, 24, merged)).toBe("The work item has no branch yet, so the commit of a carry has no branch to land on.");
    // The daemon's own watch may read the pull request the case stored open, which is no call of a press.
    expect(gh.calls().filter((call) => !call.startsWith("pr view "))).toEqual([]);
  });

  it("is named late before a commit holds it, and its draft and its press then say that Owlery commits the word itself, a decision no commit holds among them, though a stage runs meanwhile (S7)", async () => {
    const { d, c, worktree, gh, merged } = await kept();
    d["chains"].set(1, Promise.resolve());
    await reverse(c, 2, 1);
    await until(() => (late(c) === undefined ? undefined : true), "the lists to name the reversal late");
    expect(await drafted(c, 3)).toMatchObject({ commit: merged, title: "", body: "", repository: null, blocked: WORD_OWED_SAYS });
    c.send(pressing(4, merged));
    expect(await refused(c, 4)).toBe(WORD_OWED_SAYS);
    writeFileSync(join(worktree, PATH), `${readFileSync(join(worktree, PATH), "utf8")}\n${block(4, "state: reversed", "reversal: Not 4.").join("\n")}`);
    expect(await drafted(c, 5, { decision: 4 })).toMatchObject({ commit: merged, title: "", blocked: WORD_OWED_SAYS });
    expect(gh.calls()).toEqual([]);
    d["chains"].delete(1);
    await until(() => (git(worktree, "show", `HEAD:${PATH}`).includes("reversal: Not 1.") ? true : undefined), "Owlery's own commit of the word");
    expect((await drafted(c, 6)).blocked).toBeNull();
  });

  it("is held by a running stage of the work item's chain with the sentence the lists hold a hand act with, and no issue is opened (S8)", async () => {
    const s = await kept();
    const commit = await reversedLate(s);
    s.d["chains"].set(1, Promise.resolve());
    const says = "A stage of the work item's chain is running.";
    expect(await drafted(s.c, 2)).toMatchObject({ title: "Take in the reversal of decision 1: `Not 1.`", blocked: says });
    s.c.send(pressing(3, commit));
    expect(await refused(s.c, 3)).toBe(says);
    expect(itemOf(await listed(s.c, 4), 1)?.handHeld).toBe(says);
    expect(s.gh.calls()).toEqual([]);
    s.d["chains"].delete(1);
  });

  it("is blocked by a rebase under way and by a commit that moved, as in the main checkout (S9)", async () => {
    const s = await kept();
    const commit = await reversedLate(s);
    const path = git(s.worktree, "rev-parse", "--path-format=absolute", "--git-path", "rebase-merge").trim();
    mkdirSync(path);
    const under = "A rebase is under way in this checkout, so nothing can be committed on its branch. Finish it or abort it, and open this again.";
    expect((await drafted(s.c, 2)).blocked).toBe(under);
    s.c.send(pressing(3, commit));
    expect(await refused(s.c, 3)).toBe(under);
    renameSync(path, `${path}-away`);
    git(s.worktree, "commit", "--quiet", "--allow-empty", "-m", "other");
    s.c.send(pressing(4, commit));
    expect(await refused(s.c, 4)).toBe(CARRY_MOVED_SAYS);
    expect(s.gh.calls()).toEqual([]);
  });

  it("names the issue where it was opened and the signing program refused the commit, stays late, and is then carried to that number (S10)", async () => {
    const s = await kept();
    const commit = await reversedLate(s);
    const before = s.record();
    const signsNoMore = signsThrough(s.repo, REFUSES);
    s.c.send(pressing(2, commit));
    expect(await carried(s.c, 2)).toMatchObject({ issue: 12, url: URL, unwritten: REFUSED_COMMIT });
    expect([s.head(), s.record(), itemOf(await listed(s.c, 3), 1)?.lateReversals?.decisions]).toEqual([commit, before, [1]]);
    signsNoMore();
    s.c.send(pressing(4, commit, { to: { issue: 12 } }));
    expect((await carried(s.c, 4)).unwritten).toBeNull();
    expect(s.opened()).toHaveLength(1);
  });

  it("opens one issue for two windows, holds back a word asked for after it, which is then committed on top, and waits for no step that takes a folder or a branch (S11)", async () => {
    const s = await kept();
    const { c, d, gh, worktree } = s;
    const commit = await reversedLate(s);
    const other = await client(s.url);
    await other.message("ready");
    // A creation or a delete under way, which ends only after the carry.
    let end = (): void => undefined;
    const step = d["changes"].queue({ workItem: 1 }, () => new Promise<void>((resolve) => (end = resolve)));
    gh.answer("issue create", { out: `${URL}\n`, wait: true });
    c.send(pressing(2, commit));
    await until(() => (s.opened().length === 1 ? true : undefined), "the first carry's gh to start");
    other.send(pressing(3, commit));
    c.send({ type: "reverseDecision", requestId: 4, workItemId: 1, decisionId: 2, message: "Not 2." });
    // A draft waits in no turn, so its answer comes while both wait.
    expect((await drafted(other, 5)).commit).toBe(commit);
    expect([other.messages.some((m) => "requestId" in m && m.requestId === 3), c.messages.some((m) => "requestId" in m && m.requestId === 4), s.record().includes("Not 2.")]).toEqual([false, false, false]);
    gh.go("issue create");
    expect((await carried(c, 2)).unwritten).toBeNull();
    expect(await refused(other, 3)).toBe(CARRY_MOVED_SAYS);
    await c.message("done", (m) => m.requestId === 4);
    await until(() => (git(worktree, "log", "-1", "--format=%s").trim() === "chore: record the person's reversal of decision 2" ? true : undefined), "the word's commit");
    expect(git(worktree, "log", "-1", "--format=%s", "HEAD~1").trim()).toBe("chore: carry a reversed decision to #12");
    expect(readDecisionRecord(git(worktree, "show", `HEAD:${PATH}`)).decisions.map(({ state }) => state.is)).toEqual(["carried", "reversed", "reversed"]);
    expect(s.opened()).toHaveLength(1);
    end();
    await step;
  });

  it("ends the gh under way where the daemon closes, with the record as it stood, and starts no carry that waits (S11)", async () => {
    const s = await kept({ commitCloseWaitMs: 100 });
    const commit = await reversedLate(s);
    const before = s.record();
    s.gh.answer("issue create", { hold: true });
    s.c.send(pressing(2, commit));
    const pid = await until(() => s.gh.held()[0], "the opening's gh to start");
    s.c.send(pressing(3, commit, { to: { issue: 12 } }));
    // A draft's answer comes after the second carry was queued.
    await drafted(s.c, 4);
    const calls = s.gh.calls().length;
    await s.d.close();
    expect([runs(pid), s.gh.calls().length, s.head(), s.record()]).toEqual([false, calls, commit, before]);
  });

  it("opens no issue where the daemon closed while the press read the repository, and calls no gh for a carry whose turn comes after the close, though the close still waits for the worktree's turn (S11)", async () => {
    const s = await kept({ commitCloseWaitMs: 60_000 });
    const commit = await reversedLate(s);
    s.gh.answer("repo view", { out: JSON.stringify({ url: REPOSITORY, hasIssuesEnabled: true }), wait: true });
    s.c.send(pressing(2, commit));
    await until(() => (s.gh.calls().length === 1 ? true : undefined), "the press's read of the repository");
    // This one's turn comes after the close, before the close ends what still runs.
    s.c.send(pressing(3, commit, { to: { issue: 12 } }));
    await drafted(s.c, 4, { decision: 2 });
    const closed = s.d.close();
    s.gh.go("repo view");
    await closed;
    expect([s.gh.calls(), s.head()]).toEqual([[READS_ORIGIN], commit]);
  });
});

describe("the read of the merged commit", () => {
  it("asks git three times for a merged work item with a reversed decision and then nothing, once at each read while the clone lacks the commit, and nothing for a work item that did not merge, has no reversed decision or is archived and was read, and lists each reversed decision where the merged commit holds no record", async () => {
    const { base, repo, runDir } = await made.copy(cleanups);
    const place = storedIn(runDir).repositories[0]!.workItems[0]!;
    const merged = place.pullRequest!.head;
    const parent = git(place.worktree, "rev-parse", "HEAD~1").trim();
    const branch = git(place.worktree, "symbolic-ref", "--short", "HEAD").trim();
    const held = (more: Record<string, unknown>): Held => ({ repository: { id: 1, folder: repo }, item: { ...place, branch, archivedAt: null, ...more } }) as unknown as Held;
    const decided = [{ id: 1, state: "reversed", reversal: "Not 1." }, { id: 2, state: "decided" }, { id: 3, state: "reversed", reversal: "Ask first." }];
    const subject = (decisions = decided) => new LateReversalsSubject({ recordsRead: new Map([[1, { decisions: decisions as never }]]), placeOf: ({ item }) => worktreePlace(item) });
    const watched = watchedGit(base);
    const asked = async (reads: LateReversalsSubject, one: Held): Promise<[boolean, number]> => {
      const before = watched.noted().length;
      const changed = await reads.read(one);
      return [changed, watched.noted().length - before];
    };
    const known = subject();
    expect([await asked(known, held({})), await asked(known, held({}))]).toEqual([[true, 3], [false, 0]]);
    expect(known.of(held({}).item)).toEqual({ directory: DIRECTORY, decisions: [1], known: true });
    // A pull request that reads open at the head that was read, as where the branch has a new one, has nothing late.
    expect(known.of(held({ pullRequest: pullRequest(merged, "open") }).item)).toBeNull();
    const lacks = held({ pullRequest: pullRequest("d".repeat(40)) });
    const unknown = subject();
    expect([await asked(unknown, lacks), await asked(unknown, lacks)]).toEqual([[true, 1], [false, 1]]);
    expect(unknown.of(lacks.item)).toEqual({ directory: DIRECTORY, decisions: [1, 3], known: false });
    expect(await asked(unknown, { ...lacks, item: { ...lacks.item, archivedAt: 5 } })).toEqual([false, 0]);
    expect(await asked(subject(), held({ pullRequest: pullRequest(merged, "open") }))).toEqual([false, 0]);
    expect(await asked(subject(), held({ pullRequest: null }))).toEqual([false, 0]);
    expect(await asked(subject([{ id: 2, state: "decided" }]), held({}))).toEqual([false, 0]);
    const bare = held({ pullRequest: pullRequest(parent) });
    const none = subject();
    expect([await asked(none, bare), none.of(bare.item)]).toEqual([[true, 2], { directory: DIRECTORY, decisions: [1, 3], known: true }]);
    // Another head of the pull request is not answered from the reading of this one.
    expect(none.of(held({}).item)).toBeNull();
    none.drop(1);
    expect(none.of(bare.item)).toBeNull();
  });
});
