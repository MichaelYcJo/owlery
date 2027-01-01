// layer: daemon
// The records of a work item whose folder a person removed by hand, as the
// lists a client is sent carry them (#1902, `frame/design.md` B1 to B5, B7, B8,
// B10 and W1 to W3): what its branch holds, once the pass read the branch and after the
// daemon starts again, after a folder that was read half removed, at a head the
// branch moved to, and once the folder came back; what stays where the branch
// does not answer; the times of its blocks; and what a person's word on such a
// work item is refused with. Every daemon runs on a
// temporary repository with git real. What a commit of a branch says is
// `branch-record.test.ts`'s, what is read at its head and what the inspection
// sheet's requests answer is `daemon-branch-facts.test.ts`'s, how often git is asked is
// `daemon-archived-issue.test.ts`'s, and a folder an archive removed is
// `daemon-archived-record.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion, withDecision, withNoBatch, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { answerTo, archiveRemoving, issueNamed, issueText } from "./daemon-archive-cases";
import { DIRECTORY, STANDS_READ, decided, newest, recordOf, wordsOn, working } from "./daemon-record-cases";
import { type Client, NONE_RUNNING, bytesIn, cleanups, handedOver, heldGit, itemOf, logged, storedWorlds, withDirectory, withStoredWorkItems } from "./daemon-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

/** A record with a decision, 1, a question that parks, 2, and a step, 3; an issue, a frame and a round. */
const committed = (directory: string): void => {
  const asked = withQuestion(withDecision("", decided("Leave the phone out.")), { asks: "May it push?", grounds: "A push needs the person's approval." });
  writeFileSync(join(directory, RECORD_FILE), withStep(asked, { does: "Buy the name.", how: "At the registrar.", grounds: "docs/name.md.", by: "the framer" }));
  writeFileSync(join(directory, ISSUE_FILE), issueText(7));
  mkdirSync(join(directory, "frame"));
  writeFileSync(join(directory, "frame", "design.md"), "# Design\n");
  mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
  writeFileSync(join(directory, "trail", "rounds", "round-1.md"), "# Round 1\n");
};
/** What the lists carry of `committed`, whose decision and question were first read at `since`. */
const listed = (since: number) => ({
  decisions: [{ id: 1, state: "decided", says: "Leave the phone out.", since }],
  questions: [{ id: 2, asks: "May it push?", answer: null, since }],
  steps: [{ id: 3, does: "Buy the name.", state: "left" }],
  unread: [],
  recorded: { framed: true, rounds: 1 },
  issue: issueNamed(7),
});
/** Has the daemon read the records now, and gives what its newest lists then carry of the work item's. */
const readNow = async (c: Client, id: number) => {
  expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
  return recordOf(itemOf(newest(c), id));
};
/** The decisions the lists carry, each by what it decided. */
const saying = (record: { decisions: { says: string }[] }): string[] => record.decisions.map(({ says }) => says);
/** Commits a change on a branch whose worktree is gone, from another worktree. */
function onBranch(repo: string, base: string, branch: string, change: (other: string) => void): void {
  const other = join(base, "other-worktree");
  git(repo, "worktree", "prune");
  git(repo, "worktree", "add", "--quiet", other, branch);
  change(other);
  git(other, "commit", "--quiet", "--all", "-m", "decide");
  git(repo, "worktree", "remove", "--force", other);
}
/** Commits a record with one decision so. */
const decidedOnBranch = (repo: string, base: string, branch: string, what: string): void => onBranch(repo, base, branch, (other) => writeFileSync(join(other, DIRECTORY, RECORD_FILE), withDecision("", decided(what))));

describe("the records of a work item whose folder is gone by hand", () => {
  it("are those its branch holds once the pass read it and in the first lists after a restart, with nothing that nobody committed, and a decision or a question still in the state it was last read in keeps its time (B1, B2, B10)", async () => {
    const s = await working(committed);
    const file = join(s.worktree, DIRECTORY, RECORD_FILE);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    s.clock.now = 20;
    // No commit holds the second decision, nor the reversal of it.
    writeFileSync(file, withReversal(withDecision(readFileSync(file, "utf8"), decided("Leave the tablet out.")), 4, "Keep it."));
    expect((await readNow(s.c, s.id)).decisions).toMatchObject([{ id: 1, since: 10 }, { id: 4, state: "reversed", since: 20 }]);
    s.clock.now = 30;
    rmSync(s.worktree, { recursive: true });
    const read = await readNow(s.c, s.id);
    expect(read).toMatchObject(listed(10));
    expect([read.decisions.length, read.questions.length, read.steps?.length]).toEqual([1, 1, 1]);
    await s.d.close();
    s.clock.now = 40;
    const { ready, c } = await s.start();
    expect(recordOf(itemOf(ready, s.id))).toEqual(read);
    expect(await readNow(c, s.id)).toEqual(read);
    expect(existsSync(s.worktree)).toBe(false);
  });

  it("are the branch's after a read that found the folder half removed, with new times, are the folder's own once it stands again, and are read again where it goes again at the same head (B3, B7, B10)", async () => {
    const s = await working(committed);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    // A removal takes the files of the folder before the folder.
    rmSync(join(s.worktree, "agentory"), { recursive: true });
    expect(saying(await readNow(s.c, s.id))).toEqual([]);
    s.clock.now = 20;
    rmSync(s.worktree, { recursive: true });
    expect(await readNow(s.c, s.id)).toMatchObject(listed(20));

    git(s.repo, "worktree", "prune");
    git(s.repo, "worktree", "add", "--quiet", s.worktree, s.branch);
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), withDecision("", decided("Leave the watch out.")));
    expect(saying(await readNow(s.c, s.id))).toEqual(["Leave the watch out."]);
    rmSync(s.worktree, { recursive: true });
    expect(saying(await readNow(s.c, s.id))).toEqual(["Leave the phone out."]);
  });

  it("stay as last held where the folder stands again once git answered for the branch (B7)", async () => {
    const s = await working(committed);
    rmSync(join(s.worktree, "agentory"), { recursive: true });
    expect(saying(await readNow(s.c, s.id))).toEqual([]);
    rmSync(s.worktree, { recursive: true });
    const held = heldGit(s.base, `[ "$TOLD $1" = '${s.repo} ls-tree' ]`);
    const answer = readNow(s.c, s.id);
    await until(() => (held.waiting() ? true : undefined), "the read of the branch to reach git");
    mkdirSync(s.worktree);
    held.release();
    expect(saying(await answer)).toEqual([]);
  });

  it("are those of the head a commit moved the branch to while the folder is gone, also for a work item that keeps no base commit, and stay as last held at a head that holds no directory of the work item, but for the frame, which that head does not hold (B4, B5; H2 of #590)", async () => {
    const s = await working(committed);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    rmSync(s.worktree, { recursive: true });
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    decidedOnBranch(s.repo, s.base, s.branch, "Leave the watch out.");
    const log = logged();
    expect(await readNow(s.c, s.id)).toMatchObject({ decisions: [{ says: "Leave the watch out." }], questions: [], steps: [], recorded: { framed: true, rounds: 1 }, issue: issueNamed(7) });
    // The branch's other reads at the new head log no failure for the folder that is gone.
    expect(log).toEqual([]);
    onBranch(s.repo, s.base, s.branch, (other) => rmSync(join(other, DIRECTORY), { recursive: true }));
    expect(await readNow(s.c, s.id)).toMatchObject({ decisions: [{ says: "Leave the watch out." }], recorded: { framed: false, rounds: 1 } });
    git(s.repo, "update-ref", `refs/heads/${s.branch}`, `${s.branch}~1`);
    await s.d.close();

    const file = join(s.runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { baseCommit: string | null }[] }[] };
    stored.repositories[0]!.workItems[0]!.baseCommit = null;
    writeFileSync(file, JSON.stringify(stored));
    const { c } = await s.start();
    decidedOnBranch(s.repo, s.base, s.branch, "Leave the car out.");
    expect(saying(await readNow(c, s.id))).toEqual(["Leave the car out."]);
  });

  it("stay as last held where git fails or does not answer in time, which the log says once while the folder stays gone and the next read tries again, where the branch is gone and while another work item holds its name, and are none after a start that finds no branch (B5)", async () => {
    const s = await working(committed, { branchReadMs: 1_000 });
    const log = logged();
    /** Why the log says the records were not read from the branch, a line for each time. */
    const said = (): string[] => log.flatMap((line) => line.split(`the records of work item ${String(s.id)}, whose folder is gone, were not read from its branch: `)[1] ?? []);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), withDecision("", decided("Not committed.")));
    expect(saying(await readNow(s.c, s.id))).toEqual(["Not committed."]);

    // Git fails for the files of a commit while the file `broken` stands.
    const bin = join(s.base, "failing-bin");
    const broken = join(s.base, "broken");
    const path = process.env.PATH ?? "";
    mkdirSync(bin);
    standIn(join(bin, "git"), `[ "$TOLD $1" = '${s.repo} ls-tree' ] && [ -e '${broken}' ] && { echo 'the drive is gone' >&2; exit 128; }\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    writeFileSync(broken, "");
    rmSync(s.worktree, { recursive: true });
    for (const _ of [1, 2]) expect(await readNow(s.c, s.id)).toMatchObject({ decisions: [{ says: "Not committed." }], issue: issueNamed(7) });
    expect(said()).toEqual([expect.stringContaining("the drive is gone")]);
    // The folder stands again for one read and goes again, so the log says the same failure anew.
    mkdirSync(s.worktree);
    expect(saying(await readNow(s.c, s.id))).toEqual([]);
    rmSync(s.worktree, { recursive: true });
    expect(saying(await readNow(s.c, s.id))).toEqual([]);
    expect(said()).toHaveLength(2);
    rmSync(broken);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    process.env.PATH = path;

    // Git does not answer for the files of the head a commit moved the branch to.
    decidedOnBranch(s.repo, s.base, s.branch, "Leave the watch out.");
    const held = heldGit(s.base, `[ "$TOLD $1" = '${s.repo} ls-tree' ]`);
    expect(await readNow(s.c, s.id)).toMatchObject(listed(10));
    expect([held.waiting(), said().length]).toEqual([true, 3]);
    held.release();
    expect(saying(await readNow(s.c, s.id))).toEqual(["Leave the watch out."]);

    // The branch is gone, and then another work item of the repository holds its name at a head that decides otherwise.
    git(s.repo, "branch", "-m", s.branch, "kept");
    expect(saying(await readNow(s.c, s.id))).toEqual(["Leave the watch out."]);
    await s.d.close();
    const without = await s.start();
    expect(recordOf(itemOf(without.ready, s.id))).toMatchObject({ decisions: [], questions: [], steps: [], issue: null });
    expect(saying(await readNow(without.c, s.id))).toEqual([]);
    await without.d.close();
    git(s.repo, "branch", "-m", "kept", s.branch);
    const file = join(s.runDir, "repositories.json");
    const alone = readFileSync(file, "utf8");
    const stored = JSON.parse(alone) as { repositories: { workItems: { id: number; worktree: string }[] }[] };
    const [first] = stored.repositories[0]!.workItems;
    stored.repositories[0]!.workItems.push({ ...first!, id: s.id + 1, worktree: `${s.worktree}-again` });
    writeFileSync(file, JSON.stringify(stored));
    const beside = await s.start();
    expect(saying(await readNow(beside.c, s.id))).toEqual([]);
    expect(said()).toHaveLength(3);
  });

  it("stay as last read while an archived work item whose archive kept the folder is listed, and are the branch's in the first lists after a restart (B8)", async () => {
    const s = await working(committed);
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), withDecision("", decided("Not committed.")));
    expect(await answerTo(s.c, { type: "archiveWorkItem", id: s.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    rmSync(s.worktree, { recursive: true });
    expect(saying(await readNow(s.c, s.id))).toEqual(["Not committed."]);
    await s.d.close();
    s.clock.now = 30;
    const { ready } = await s.start();
    expect(itemOf(ready, s.id)?.archivedAt).toEqual(expect.any(Number));
    expect(recordOf(itemOf(ready, s.id))).toMatchObject({ ...listed(30), decisions: [{ says: "Leave the phone out." }] });
  });
});

describe("a person's word on a work item whose folder is gone by hand", () => {
  /** What refuses a word on a work item whose folder is gone. */
  const goneSays = (worktree: string) => ({ type: "error", message: `Nothing was written into the work item, since its folder ${worktree} is gone. Once its worktree stands there again on its branch, send again what was not written.` });

  it("is refused for a reversal, an answer and a step marked taken with a sentence that names the folder, before the daemon read the lists again and after, with no folder made and no commit; is refused with why where a folder or a worktree on another branch stands at the path; and is taken once the worktree stands there on its branch (W1)", async () => {
    const s = await working(committed);
    const { repo, id, worktree, branch, c } = s;
    expect(await readNow(c, id)).toMatchObject(listed(10));
    const refs = (): string => git(repo, "for-each-ref", "--format=%(refname) %(objectname)");
    const before = refs();
    /** The answer to each of the three words. */
    const said = async (): Promise<unknown[]> => {
      const answers: unknown[] = [];
      for (const word of wordsOn(id)) answers.push(await answerTo(c, word));
      return answers;
    };
    const each = (answer: object): unknown[] => wordsOn(id).map(() => expect.objectContaining(answer) as unknown);
    rmSync(worktree, { recursive: true });
    expect(await said()).toEqual(each(goneSays(worktree)));
    expect(await readNow(c, id)).toMatchObject(listed(10));
    expect(await said()).toEqual(each(goneSays(worktree)));
    expect([existsSync(worktree), refs()]).toEqual([false, before]);

    mkdirSync(worktree);
    expect(await said()).toEqual(each({ type: "error", message: expect.stringMatching(/^Nothing was written: .*not a git repository/s) as unknown }));
    expect([readdirSync(worktree), refs()]).toEqual([[], before]);
    rmSync(worktree, { recursive: true });
    git(repo, "worktree", "prune");
    git(repo, "worktree", "add", "--quiet", "-b", "another", worktree, branch);
    expect(await said()).toEqual(each({ type: "error", message: `Nothing was written: the worktree is not on the branch ${branch}. Send it again once the worktree is on its branch and nothing is under way in it.` }));
    expect(git(worktree, "status", "--porcelain")).toBe("");
    git(worktree, "checkout", "--quiet", branch);
    expect(await said()).toEqual(each({ type: "done" }));
    expect(itemOf(newest(c), id)).toMatchObject({ decisions: [{ state: "reversed" }], questions: [{ answer: "Yes." }], steps: [{ state: "taken" }] });
  });

  it("is refused so where the folder goes after git said where the worktree stands and before the daemon took that (W3)", async () => {
    const s = await working(committed);
    const held = heldGit(s.base, STANDS_READ, true);
    const pressed = answerTo(s.c, wordsOn(s.id)[0]!);
    await until(() => (held.waiting() ? true : undefined), "git to have said where the worktree stands");
    rmSync(s.worktree, { recursive: true });
    held.release();
    expect(await pressed).toMatchObject(goneSays(s.worktree));
    expect(existsSync(s.worktree)).toBe(false);
  });

  const stored = storedWorlds(["Gone", "Beside"]);
  /** Two work items of request 1 whose branches hold their records, each with one open question of the batch, number 1, or, for the first, a batch that asks nothing or no batch. */
  const handed = async (holds: "a question" | "no question" | "no batch") => {
    const question = withBatchQuestion("", { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" });
    const first = { "a question": question, "no question": withNoBatch("", "The framer left no question."), "no batch": withDecision("", decided("Leave the phone out.")) }[holds];
    const given = await withStoredWorkItems(stored(["Gone", "Beside"]), { commitPollMs: 60_000 });
    const [gone, beside] = given.workItems as [WorkItem, WorkItem];
    const directories = [withDirectory(gone, "1-gone"), withDirectory(beside, "2-beside")] as const;
    for (const [at, directory] of directories.entries()) writeFileSync(join(directory, RECORD_FILE), at === 1 ? question : first);
    for (const { worktree } of [gone, beside]) {
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", "records");
    }
    const { c, d } = await handedOver(given, [[gone.id, beside.id]], { commitPollMs: 60_000 });
    const answers = [beside, ...(holds === "a question" ? [gone] : [])].map(({ id }) => ({ workItemId: id, questionId: 1, answer: "No." }));
    /** Starts the daemon again, and gives the press on it. */
    const again = async () => {
      const next = await handedOver({ ...given, d }, [[gone.id, beside.id]], { commitPollMs: 60_000 });
      return () => answerTo(next.c, { type: "answerBatch", request: 1, answers });
    };
    return { c, gone, beside: directories[1], repo: given.made.repo, base: given.made.base, press: () => answerTo(c, { type: "answerBatch", request: 1, answers }), again };
  };

  it.each([
    ["an open question of the batch", "a question"],
    ["no batch", "no batch"],
  ] as const)("is refused so for a request's batch with a work item whose folder is gone and whose record holds %s, with no answer of the request written; as still being framed where a plain folder stands there; and is taken for the first once the worktree stands there on its branch (W2; #1922, Q4)", async (_which, holds) => {
    const { c, gone, beside, repo, press } = await handed(holds);
    const before = bytesIn(beside);
    rmSync(gone.worktree, { recursive: true });
    expect(await press()).toMatchObject(goneSays(gone.worktree));
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect(await press()).toMatchObject(goneSays(gone.worktree));
    mkdirSync(gone.worktree);
    expect(await press()).toMatchObject({ type: "error", message: "The request's batch is not ready: Gone is still being framed." });
    expect([bytesIn(beside), readdirSync(gone.worktree)]).toEqual([before, []]);
    rmSync(gone.worktree, { recursive: true });
    git(repo, "worktree", "prune");
    git(repo, "worktree", "add", "--quiet", gone.worktree, String(gone.branch));
    expect(await press()).toMatchObject(holds === "a question" ? { type: "done" } : { type: "error", message: "The request's batch is not ready: Gone is still being framed." });
  });

  it("is taken for a request's batch with a work item whose folder is gone and whose batch asks nothing, before the daemon read the lists again and after a restart, with the answers written into the others and no folder made (#1922, Q3)", async () => {
    const running = await handed("no question");
    rmSync(running.gone.worktree, { recursive: true });
    expect(await running.press()).toMatchObject({ type: "done" });
    const later = await handed("no question");
    rmSync(later.gone.worktree, { recursive: true });
    const again = await later.again();
    expect(await again()).toMatchObject({ type: "done" });
    for (const { gone, beside } of [running, later]) expect([readFileSync(join(beside, RECORD_FILE), "utf8").includes("state: answered"), existsSync(gone.worktree)]).toEqual([true, false]);
  });

  it("is taken for a request's batch with an archived work item whose folder was kept and is gone since, and with one that asks nothing while an archive removes its folder (W2)", async () => {
    const kept = await handed("no question");
    expect(await answerTo(kept.c, { type: "archiveWorkItem", id: kept.gone.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    rmSync(kept.gone.worktree, { recursive: true });
    expect(await kept.press()).toMatchObject({ type: "done" });

    const removing = await handed("no question");
    const held = heldGit(removing.base, '[ "$1" = worktree ] && [ "$2" = remove ]');
    const archived = archiveRemoving(removing.c, removing.gone.id);
    await until(() => (held.waiting() ? true : undefined), "the archive to remove the folder");
    expect(await removing.press()).toMatchObject({ type: "done" });
    held.release();
    expect(await archived).toMatchObject({ type: "done" });
  });

  it("is refused so for a batch where the folder goes after git said where the worktree stands and before the daemon took that, with no answer of the request written (W3)", async () => {
    const { gone, beside, base, press } = await handed("a question");
    const before = bytesIn(beside);
    const held = heldGit(base, `${STANDS_READ} && [ . -ef '${gone.worktree}' ]`, true);
    const pressed = press();
    await until(() => (held.waiting() ? true : undefined), "git to have said where the worktree stands");
    rmSync(gone.worktree, { recursive: true });
    held.release();
    expect(await pressed).toMatchObject(goneSays(gone.worktree));
    expect(bytesIn(beside)).toEqual(before);
  });
});
