// layer: daemon
// The records of a work item whose folder an archive removed, as the lists a
// client is sent carry them (#1878, `frame/design.md` R1, R2, R4, R5 and R8):
// its decisions, questions and steps with their times, the lines the daemon
// does not read, what the records say of its chain, and the reversal the
// merged commit does not hold, before and after the daemon starts again, with
// the archived commit gone from git, over a store an earlier build wrote, after
// an archive that could not make the copy, and
// beside a folder a person made at the path; and the refusal of a person's
// word on such a work item, whatever stands at the path, and on one while the
// archive runs, with what becomes of a word before that archive's turn, after
// one that failed and after one the daemon's end cut. Every daemon runs on a temporary
// repository with git real, and no case reaches GitHub. Which files make the
// copy of an earlier build's store is `archived-record.test.ts`'s, and what a
// store's copy holds is `worktree-archive.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOLDER_REMOVED_SAYS } from "../src/daemon/daemon-word";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion, withDecision, withQuestion, withReversal, withStep } from "../src/daemon/decision-record-text";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import { ARCHIVE_CHANGED } from "../src/daemon/archive-delete";
import { STORE_RECORD } from "../src/daemon/worktree-archive";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { answerTo, archivePlanOf, archiveRemoving, issueNamed, issueText, restorePlanOf } from "./daemon-archive-cases";
import { type Client, NONE_RUNNING, NO_RECORD, type Lists, branchedByRename, bytesIn, cleanups, client, daemon, handedOver, heldGit, itemOf, logged, storedWorlds, withDirectory, withStoredWorkItems } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const DIRECTORY = "agentory/threads/1-item";
const decided = (what: string) => ({ kind: "scope" as const, decided: what, grounds: "docs/roadmap.md." });

/** What the lists carry of a work item's records. */
const recordOf = (item: WorkItem | undefined) => {
  if (item === undefined) throw new Error("the lists carry no such work item");
  const { decisions, questions, steps, unread, recorded, issue, lateReversals } = item;
  return { decisions, questions, steps, unread, recorded, issue, lateReversals };
};
const newest = (c: Client): Lists => c.messages.filter((m) => m.type === "ready" || m.type === "inbox").at(-1)!;

/** A daemon over a repository's run folder that reads the records at a request alone, whose clock stands at `clock.now`, and a work item with a branch and a directory of records, which `records` fills. */
async function working(records: (directory: string) => void = () => undefined) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const clock = { now: 10 };
  /** A daemon on the run folder, and a client with the lists it was sent first. */
  const start = async () => {
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: 60_000, now: () => clock.now });
    const c = await client(url);
    return { d, c, ready: await c.message("ready") };
  };
  const { d, c } = await start();
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Work", base: "main", cols: 80, rows: 24 });
  const workItem = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem, 3);
  const { id, worktree } = workItem;
  records(withDirectory(workItem));
  git(worktree, "add", "--all");
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "records");
  return { ...made, runDir, clock, start, d, c, id, worktree, branch: String(workItem.branch), store: join(runDir, "archives", String(id)), times: () => readFileSync(join(runDir, "record-times.json"), "utf8") };
}

/** Takes the branch away and has git drop the commits that no ref holds. */
function dropped(repo: string, branch: string): void {
  git(repo, "branch", "-D", branch);
  git(repo, "reflog", "expire", "--expire=now", "--all");
  git(repo, "gc", "--quiet", "--prune=now");
}

/** The test `heldGit` is given to hold the read of where a worktree stands before a person's word is written (`worktree-stands.ts#standsAt`). */
const STANDS_READ = '[ "$1" = rev-parse ] && [ "$2" = --git-path ] && case "$*" in *--symbolic-full-name*) true ;; *) false ;; esac';

/** What a person's word is refused with while an archive of its work item runs (`daemon-wiring-word.ts`). */
const ARCHIVE_UNDER_WAY_SAYS = "Nothing was written into the work item, since it is being archived. Once the archive has ended, restore the work item if it is archived, then send again what was not written.";

/** The test `heldGit` is given to hold an archive that removes the folder after its store holds the folder's files and before the store is whole (`worktree-archive.ts#keepInStore`). */
const COPYING = '[ "$1" = rev-list ] && [ "$2" = --count ] && case "$*" in *" --not "*) true ;; *) false ;; esac';

/** A record with a decision, 1, a question that parks, 2, and a step, 3, and a person's word on each. */
const threeWords = (directory: string): void => {
  const asked = withQuestion(withDecision("", decided("Leave the phone out.")), { asks: "May it push?", grounds: "A push needs the person's approval." });
  writeFileSync(join(directory, RECORD_FILE), withStep(asked, { does: "Buy the name.", how: "At the registrar.", grounds: "docs/name.md.", by: "the framer" }));
};
const wordsOn = (workItemId: number) => [
  { type: "reverseDecision", workItemId, decisionId: 1, message: "Keep it." },
  { type: "answerQuestions", workItemId, answers: [{ questionId: 2, answer: "Yes." }] },
  { type: "markStepTaken", workItemId, stepId: 3 },
];

describe("the records of a work item whose folder an archive removed", () => {
  it("are the same in the lists before and after a restart, once git dropped the archived commit, and over a store an earlier build wrote, whose copy a start makes once: each decision, question and step, committed or not, with its time, each unread line, what the records say of the chain, and the reversal the merged commit does not hold (R1, R2, R5)", async () => {
    const s = await working((directory) => {
      const reversed = withReversal(withDecision(withDecision("", decided("Leave the phone out.")), decided("Leave the tablet out.")), 1, "Keep it.");
      writeFileSync(join(directory, RECORD_FILE), reversed);
      writeFileSync(join(directory, ISSUE_FILE), issueText(7));
      mkdirSync(join(directory, "frame"));
      writeFileSync(join(directory, "frame", "design.md"), "# Design\n");
      mkdirSync(join(directory, "trail", "rounds"), { recursive: true });
      writeFileSync(join(directory, "trail", "rounds", "round-1.md"), "# Round 1\n");
    });
    const { repo, runDir, worktree, id, branch, clock, store, times } = s;
    const file = join(worktree, DIRECTORY, RECORD_FILE);
    const merged = git(worktree, "rev-parse", "HEAD").trim();
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge the work", merged);
    await s.d.close();
    // The pull request reads merged, as the watch stored it before the archive.
    const stored = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { pullRequest: PullRequest | null }[] }[] };
    stored.repositories[0]!.workItems[0]!.pullRequest = { number: 7, url: "https://github.com/owner/project/pull/7", state: "merged", head: merged, pushed: merged, checks: "passed", list: [], listCount: 0, readAt: 1, failure: null };
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify(stored));
    // Beside what merged: a reversal in a commit of the branch alone, and a question, a step and a block the reader refuses in no commit.
    writeFileSync(file, withReversal(readFileSync(file, "utf8"), 2, "Keep it too."));
    git(worktree, "add", "--all");
    git(worktree, "commit", "--quiet", "-m", "chore: record the person's reversal of decision 2");
    const archived = git(worktree, "rev-parse", "HEAD").trim();
    writeFileSync(file, `${withStep(withQuestion(readFileSync(file, "utf8"), { asks: "May it push?", grounds: "A push needs the person's approval." }), { does: "Buy the name.", how: "At the registrar.", grounds: "docs/name.md.", by: "the framer" })}\n\`\`\`aicd\ndecision: nine\n\`\`\`\n`);
    clock.now = 20;
    const second = await s.start();
    expect(await answerTo(second.c, { type: "readLists" })).toMatchObject({ type: "done" });
    const before = recordOf(itemOf(newest(second.c), id));
    expect(before).toMatchObject({
      decisions: [{ id: 1, state: "reversed", since: expect.any(Number) }, { id: 2, state: "reversed", since: 20 }],
      questions: [{ asks: "May it push?", since: 20 }],
      steps: [{ does: "Buy the name." }],
      unread: [{ why: expect.any(String) }],
      recorded: { framed: true, rounds: 1 },
      issue: issueNamed(7),
      lateReversals: { directory: DIRECTORY, decisions: [2], known: true },
    });
    const held = times();

    clock.now = 30;
    expect(await archiveRemoving(second.c, id)).toMatchObject({ type: "done" });
    const listed = await second.c.message("inbox", (m) => m.archived.some((each) => each.id === id));
    expect([recordOf(itemOf(listed, id)), existsSync(worktree), times()]).toEqual([before, false, held]);
    await second.d.close();

    /** A daemon started over the run folder: the records its first lists carry but the merged commit's, which it reads after them, then all of them once it read that, and the times as they are stored then. */
    const restarted = async () => {
      clock.now += 10;
      const later = await s.start();
      const { lateReversals: _late, ...first } = recordOf(itemOf(later.ready, id));
      await until(() => (itemOf(newest(later.c), id)?.lateReversals === undefined ? undefined : true), "the lists to carry the late reversal");
      const all = recordOf(itemOf(newest(later.c), id));
      await later.d.close();
      return [first, all, times()];
    };
    const { lateReversals: _late, ...first } = before;
    expect(await restarted()).toEqual([first, before, held]);

    // The store as a build before the copy left it, whose copy this start makes from the files it keeps and from the archived commit.
    rmSync(join(store, STORE_RECORD), { recursive: true });
    const manifest = join(store, "manifest.json");
    const { record, issue: _issue, ...earlier } = JSON.parse(readFileSync(manifest, "utf8")) as Record<string, unknown>;
    expect(record).toBe(DIRECTORY);
    writeFileSync(manifest, JSON.stringify(earlier));
    expect(await restarted()).toEqual([first, before, held]);
    expect(readFileSync(manifest, "utf8")).toBe(JSON.stringify(earlier));

    dropped(repo, branch);
    expect(() => git(repo, "cat-file", "-e", `${archived}^{commit}`)).toThrow();
    expect(await restarted()).toEqual([first, before, held]);
  });

  it("are none, with their stored times as they were, where the copy of an earlier build's store cannot be made or the store does not read, and are listed with those times once a later start makes it (R6)", async () => {
    const s = await working((directory) => writeFileSync(join(directory, RECORD_FILE), withDecision("", decided("Leave the phone out."))));
    const { repo, id, clock, store, times } = s;
    expect(await answerTo(s.c, { type: "readLists" })).toMatchObject({ type: "done" });
    const before = recordOf(itemOf(newest(s.c), id));
    expect(before.decisions).toMatchObject([{ since: 10 }]);
    expect(await archiveRemoving(s.c, id)).toMatchObject({ type: "done" });
    await s.d.close();
    const held = times();
    rmSync(join(store, STORE_RECORD), { recursive: true });
    const manifest = join(store, "manifest.json");
    const { record: _record, issue: _issue, ...earlier } = JSON.parse(readFileSync(manifest, "utf8")) as { head: { branch: string; commit: string }; [field: string]: unknown };
    clock.now = 20;
    // Git holds no such commit.
    writeFileSync(manifest, JSON.stringify({ ...earlier, head: { ...earlier.head, commit: "d".repeat(40) } }));
    const without = await s.start();
    expect([itemOf(without.ready, id), times()]).toEqual([expect.objectContaining(NO_RECORD), held]);
    await without.d.close();
    // A manifest this build does not read, as one of a later build.
    writeFileSync(manifest, JSON.stringify({ ...earlier, version: 2 }));
    const said = logged();
    const unread = await s.start();
    expect([itemOf(unread.ready, id), times()]).toEqual([expect.objectContaining(NO_RECORD), held]);
    expect(said).toEqual([expect.stringContaining("does not read as this build's")]);
    await unread.d.close();
    writeFileSync(manifest, JSON.stringify(earlier));
    const later = await s.start();
    expect([recordOf(itemOf(later.ready, id)), times()]).toEqual([before, held]);
    expect(git(repo, "status", "--porcelain")).toBe("");
  });

  it("stay in the lists through an archive that cannot make the copy, which answers as every other, and are the same after a restart, whose start makes it", async () => {
    let unreadable = "";
    const s = await working((directory) => {
      writeFileSync(join(directory, RECORD_FILE), withDecision("", decided("Leave the phone out.")));
      writeFileSync(join(directory, ".gitignore"), "local/\n");
      mkdirSync(join(directory, "local"));
      unreadable = join(directory, "local", "out.txt");
      writeFileSync(unreadable, "ignored\n");
    });
    const { id, store, clock, times, worktree } = s;
    expect(await answerTo(s.c, { type: "readLists" })).toMatchObject({ type: "done" });
    const before = recordOf(itemOf(newest(s.c), id));
    expect(before.decisions).toMatchObject([{ says: "Leave the phone out.", since: 10 }]);
    const held = times();
    chmodSync(unreadable, 0o000);
    const said = logged();
    expect(await archiveRemoving(s.c, id)).toMatchObject({ type: "done" });
    const listed = itemOf(await s.c.message("inbox", (m) => m.archived.length === 1), id);
    expect([recordOf(listed), existsSync(worktree), existsSync(join(store, STORE_RECORD)), times()]).toEqual([before, false, false, held]);
    expect(said).toEqual([expect.stringContaining("were not copied into its archive's store")]);
    await s.d.close();
    clock.now = 20;
    const later = await s.start();
    expect([recordOf(itemOf(later.ready, id)), existsSync(join(store, STORE_RECORD)), times()]).toEqual([before, true, held]);
  });

  it("are none before and after a restart where the worktree held no directory of the work item, which the manifest says and no start searches the archived commit for (R4)", async () => {
    const s = await working();
    const { id, worktree, store } = s;
    // The commit holds the directory, and the worktree at the archive does not.
    rmSync(join(worktree, DIRECTORY), { recursive: true });
    expect(await archiveRemoving(s.c, id)).toMatchObject({ type: "done" });
    expect(itemOf(await s.c.message("inbox", (m) => m.archived.length === 1), id)).toMatchObject(NO_RECORD);
    expect((JSON.parse(readFileSync(join(store, "manifest.json"), "utf8")) as { record: unknown }).record).toBeNull();
    await s.d.close();
    const later = await s.start();
    expect([itemOf(later.ready, id), existsSync(join(store, STORE_RECORD))]).toEqual([expect.objectContaining(NO_RECORD), false]);
  });

  it("are the store's while a worktree a person made on the branch stands at the path, into which Owlery writes no decision, neither one made without asking nor a person's reversal (R8)", async () => {
    const s = await working((directory) => writeFileSync(join(directory, RECORD_FILE), withDecision("", decided("Leave the phone out."))));
    const { repo, id, worktree, branch, store, clock, times } = s;
    expect(await archiveRemoving(s.c, id)).toMatchObject({ type: "done" });
    const archived = recordOf(itemOf(await s.c.message("inbox", (m) => m.archived.length === 1), id));
    expect(archived.decisions).toMatchObject([{ says: "Leave the phone out.", since: 10 }]);
    const held = times();
    git(repo, "worktree", "add", "--quiet", worktree, branch);
    const mine = join(worktree, DIRECTORY);
    const text = withDecision(withDecision("", decided("The person's own.")), decided("And another."));
    writeFileSync(join(mine, RECORD_FILE), text);
    const copy = readFileSync(join(store, STORE_RECORD, DIRECTORY, RECORD_FILE), "utf8");
    const said = logged();
    expect(s.d.decided(id, { kind: "scope", says: "Leave the watch out.", grounds: "docs/roadmap.md." })).toBeUndefined();
    expect(await answerTo(s.c, { type: "reverseDecision", workItemId: id, decisionId: 1, message: "Keep it." })).toMatchObject({ type: "error", message: FOLDER_REMOVED_SAYS });
    expect(said).toEqual([]);
    expect([git(worktree, "status", "--porcelain").trim(), readdirSync(mine).sort(), readFileSync(join(mine, RECORD_FILE), "utf8"), readFileSync(join(store, STORE_RECORD, DIRECTORY, RECORD_FILE), "utf8")]).toEqual([`M ${DIRECTORY}/${RECORD_FILE}`, [RECORD_FILE, "routing.md"], text, copy]);
    expect(await answerTo(s.c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect(recordOf(itemOf(newest(s.c), id))).toEqual(archived);
    await s.d.close();
    clock.now = 20;
    const later = await s.start();
    expect([recordOf(itemOf(later.ready, id)), times()]).toEqual([archived, held]);
  });
});

describe("a person's word on a work item while an archive removes its folder, and after", () => {
  /** The world of the batch's cases, which this file builds once: two work items on their branches. */
  const stored = storedWorlds(["Put away", "Beside"]);
  const DRAFT = { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" };
  /** Two work items of request 1, each with one open question of the batch, number 1, and what a message of the batch answers for one of them. */
  const handed = async () => {
    const given = await withStoredWorkItems(stored(["Put away", "Beside"]), { commitPollMs: 60_000 });
    const [away, beside] = given.workItems as [WorkItem, WorkItem];
    const directories = [withDirectory(away, "1-away"), withDirectory(beside, "2-beside")] as const;
    for (const directory of directories) writeFileSync(join(directory, RECORD_FILE), withBatchQuestion("", DRAFT));
    const { c } = await handedOver(given, [[away.id, beside.id]], { commitPollMs: 60_000 });
    const answer = ({ id }: WorkItem) => ({ workItemId: id, questionId: 1, answer: "No." });
    return { c, away, beside, answer, directories, besides: directories[1], base: given.made.base };
  };

  it.each([
    ["nothing stands at the path", () => undefined],
    ["a plain folder stands there", (_repo: string, worktree: string) => void mkdirSync(worktree)],
    ["a worktree on another branch stands there", (repo: string, worktree: string) => void git(repo, "worktree", "add", "--quiet", "-b", "another", worktree)],
    ["a worktree on the work item's branch stands there", (repo: string, worktree: string, branch: string) => void git(repo, "worktree", "add", "--quiet", worktree, branch)],
  ])("is refused with the sentence that asks for the restore, for a reversal, an answer and a step marked taken, where %s (R8)", async (_where, place) => {
    const s = await working(threeWords);
    const { repo, id, worktree, branch, store } = s;
    expect(await archiveRemoving(s.c, id)).toMatchObject({ type: "done" });
    place(repo, worktree, branch);
    /** What stands at the path, and the record of the store's copy. */
    const standing = () => [existsSync(worktree) ? readdirSync(worktree, { recursive: true }).sort() : null, existsSync(join(worktree, ".git")) ? git(worktree, "status", "--porcelain") : null, readFileSync(join(store, STORE_RECORD, DIRECTORY, RECORD_FILE), "utf8")];
    const before = standing();
    const refusal = { type: "error", message: FOLDER_REMOVED_SAYS };
    for (const word of wordsOn(id)) expect(await answerTo(s.c, word)).toMatchObject(refusal);
    expect(standing()).toEqual(before);
  });

  it("is refused so where the archive removes the folder while git is asked where the worktree stands (R8)", async () => {
    const s = await working((directory) => writeFileSync(join(directory, RECORD_FILE), withDecision("", decided("Leave the phone out."))));
    const held = heldGit(s.base, STANDS_READ);
    const pressed = answerTo(s.c, { type: "reverseDecision", workItemId: s.id, decisionId: 1, message: "Keep it." });
    await until(() => (held.waiting() ? true : undefined), "the press to ask git where the worktree stands");
    expect(await archiveRemoving(s.c, s.id)).toMatchObject({ type: "done" });
    held.release();
    expect(await pressed).toMatchObject({ type: "error", message: FOLDER_REMOVED_SAYS });
  });

  it("is refused so for a batch that answers a question of it, with no answer of the request's other work item written, whose own batch is then answered without it (R8)", async () => {
    const { c, away, beside, answer, besides } = await handed();
    expect(await archiveRemoving(c, away.id)).toMatchObject({ type: "done" });
    const before = bytesIn(besides);
    expect(await answerTo(c, { type: "answerBatch", request: 1, answers: [answer(beside), answer(away)] })).toMatchObject({ type: "error", message: FOLDER_REMOVED_SAYS });
    expect(bytesIn(besides)).toEqual(before);
    expect(await answerTo(c, { type: "answerBatch", request: 1, answers: [answer(beside)] })).toMatchObject({ type: "done" });
  });

  it("is refused so for a batch whose work item an archive removes after git said where its worktree stands and before the daemon took that, with no answer of the request written (R8)", async () => {
    const { c, away, beside, answer, besides, base } = await handed();
    const before = bytesIn(besides);
    const held = heldGit(base, STANDS_READ, true);
    const pressed = answerTo(c, { type: "answerBatch", request: 1, answers: [answer(away), answer(beside)] });
    await until(() => (held.waiting() ? true : undefined), "git to have said where the worktree stands");
    expect(await archiveRemoving(c, away.id)).toMatchObject({ type: "done" });
    held.release();
    expect(await pressed).toMatchObject({ type: "error", message: FOLDER_REMOVED_SAYS });
    expect(bytesIn(besides)).toEqual(before);
  });

  /** The two moments an archive that removes the folder is held in, each with the test `heldGit` is given for it. */
  const MOMENTS = [
    ["still copies the folder", COPYING],
    ["removes the folder, its store whole", '[ "$1" = worktree ] && [ "$2" = remove ]'],
  ] as const;

  it.each(MOMENTS)("is refused while the archive %s, for a reversal, an answer and a step marked taken, with the record as it stood, and is taken once the folder is restored, whose record then holds it (R8)", async (_moment, when) => {
    const s = await working(threeWords);
    const { id, worktree } = s;
    const file = join(worktree, DIRECTORY, RECORD_FILE);
    const before = readFileSync(file, "utf8");
    const held = heldGit(s.base, when);
    const archived = archiveRemoving(s.c, id);
    await until(() => (held.waiting() ? true : undefined), "the archive to reach the held command");
    for (const word of wordsOn(id)) expect(await answerTo(s.c, word)).toMatchObject({ type: "error", message: ARCHIVE_UNDER_WAY_SAYS });
    expect(readFileSync(file, "utf8")).toBe(before);
    held.release();
    expect(await archived).toMatchObject({ type: "done" });
    const { stamp } = await restorePlanOf(s.c, id);
    expect(await answerTo(s.c, { type: "restoreWorkItem", id, stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect(readFileSync(file, "utf8")).toBe(before);
    for (const word of wordsOn(id)) expect(await answerTo(s.c, word)).toMatchObject({ type: "done" });
    expect(itemOf(newest(s.c), id)).toMatchObject({ decisions: [{ state: "reversed" }], steps: [{ state: "taken" }] });
  });

  it.each([
    ["is taken once that archive has failed with nothing removed", "", "fatal: refused by the stand-in", { type: "done" }],
    ["is refused with the sentence that asks for the restore once that archive has failed with part of the folder removed", "rm -f routing.md;", "Git removed the folder in part", { type: "error", message: FOLDER_REMOVED_SAYS }],
  ])("is refused where the archive begins while git is asked where the worktree stands, and %s (R8)", async (_after, first, says, later) => {
    const s = await working(threeWords);
    const { id, base, worktree } = s;
    const path = process.env.PATH ?? "";
    const refusing = join(base, "refusing-bin");
    const apart = join(base, "apart");
    mkdirSync(refusing);
    mkdirSync(apart);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // Git refuses the removal of a worktree, after what `first` removes of the work item's records; before it the archive is held at its copy, and before that the press at its question to git.
    standIn(join(refusing, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then cd '${join(worktree, DIRECTORY)}'; ${first} echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${refusing}:${path}`;
    const copying = heldGit(base, COPYING);
    const asking = heldGit(apart, STANDS_READ);
    const [reversal] = wordsOn(id);
    const pressed = answerTo(s.c, reversal!);
    await until(() => (asking.waiting() ? true : undefined), "the press to ask git where the worktree stands");
    const archived = archiveRemoving(s.c, id);
    await until(() => (copying.waiting() ? true : undefined), "the archive to copy the folder");
    asking.release();
    expect(await pressed).toMatchObject({ type: "error", message: ARCHIVE_UNDER_WAY_SAYS });
    copying.release();
    expect(await archived).toMatchObject({ type: "error", message: expect.stringContaining(says) });
    process.env.PATH = path;
    expect(await answerTo(s.c, reversal!)).toMatchObject(later);
  });

  it("is taken while the archive waits for its turn, which the archive is then refused for, with the word in the folder (R8)", async () => {
    const s = await working(threeWords);
    const { id, worktree, store } = s;
    const { stamp } = await archivePlanOf(s.c, id);
    // A creation holds the queue of changes the archive waits in.
    const held = heldGit(s.base);
    s.c.send({ type: "createWorkItem", requestId: 20, repo: s.repo, title: "Another", base: "main", cols: 80, rows: 24 });
    await until(() => (held.waiting() ? true : undefined), "the creation to hold the queue");
    const archived = answerTo(s.c, { type: "archiveWorkItem", id, running: NONE_RUNNING, removeFolder: { stamp, keep: [] } });
    const [reversal] = wordsOn(id);
    expect(await answerTo(s.c, reversal!)).toMatchObject({ type: "done" });
    held.release();
    expect(await archived).toMatchObject({ type: "error", message: ARCHIVE_CHANGED });
    expect([readFileSync(join(worktree, DIRECTORY, RECORD_FILE), "utf8").includes("Keep it."), existsSync(store)]).toEqual([true, false]);
  });

  it("is taken after a start that finds a copy the daemon's end cut, and is refused with the sentence that asks for the restore after one that finds a removal it cut (R8)", async () => {
    const s = await working(threeWords);
    const { repo, id, worktree, branch, store } = s;
    const [reversal, , step] = wordsOn(id);
    await s.d.close();
    // A store with no manifest is a copy that was cut: the folder is whole.
    mkdirSync(join(store, "files"), { recursive: true });
    const second = await s.start();
    expect(await answerTo(second.c, reversal!)).toMatchObject({ type: "done" });
    await until(() => (existsSync(store) ? undefined : true), "the start to remove the cut store");
    // Read without the lock a status takes, which the commit under way would meet.
    await until(() => (git(worktree, "--no-optional-locks", "status", "--porcelain") === "" ? true : undefined), "the word's commit");
    expect(await archiveRemoving(second.c, id)).toMatchObject({ type: "done" });
    await second.d.close();
    // A store marked as removing and not as removed is a removal that was cut, here with the folder still there.
    git(repo, "worktree", "add", "--quiet", worktree, branch);
    rmSync(join(store, "removed"));
    const third = await s.start();
    expect(await answerTo(third.c, step!)).toMatchObject({ type: "error", message: FOLDER_REMOVED_SAYS });
  });

  it.each(MOMENTS)("is refused for a batch that names the work item while the archive %s, with nothing of the request written, and the other work item is answered alone once the archive has ended (R8)", async (_moment, when) => {
    const { c, away, beside, answer, besides, base } = await handed();
    const before = bytesIn(besides);
    const held = heldGit(base, when);
    const archived = archiveRemoving(c, away.id);
    await until(() => (held.waiting() ? true : undefined), "the archive to reach the held command");
    expect(await answerTo(c, { type: "answerBatch", request: 1, answers: [answer(beside), answer(away)] })).toMatchObject({ type: "error", message: ARCHIVE_UNDER_WAY_SAYS });
    expect(bytesIn(besides)).toEqual(before);
    held.release();
    expect(await archived).toMatchObject({ type: "done" });
    expect(await answerTo(c, { type: "answerBatch", request: 1, answers: [answer(beside)] })).toMatchObject({ type: "done" });
  });

  it.each([
    ["checked, with no answer of the request written", false],
    ["written, with the answer written before it standing", true],
  ])("is refused for a batch whose second work item's archive begins while it is %s (R8)", async (_moment, writing) => {
    const { c, away, beside, answer, directories, base } = await handed();
    const files = directories.map((directory) => join(directory, RECORD_FILE)) as [string, string];
    const before = files.map((file) => readFileSync(file, "utf8"));
    const apart = join(base, "apart");
    mkdirSync(apart);
    const copying = heldGit(base, COPYING);
    // The batch asks git of each work item's worktree twice, at its check and at its write: the second work item's question is held, before the first one's answer is in its record or after.
    const asking = heldGit(apart, `${STANDS_READ} && [ . -ef '${beside.worktree}' ] && ${writing ? "" : "! "}grep -q 'No\\.' '${files[0]}'`);
    const pressed = answerTo(c, { type: "answerBatch", request: 1, answers: [answer(away), answer(beside)] });
    await until(() => (asking.waiting() ? true : undefined), "the batch to ask git of the second work item");
    const archived = archiveRemoving(c, beside.id);
    await until(() => (copying.waiting() ? true : undefined), "the archive to copy the folder");
    asking.release();
    expect(await pressed).toMatchObject({ type: "error", message: ARCHIVE_UNDER_WAY_SAYS });
    expect(files.map((file, at) => readFileSync(file, "utf8") === before[at])).toEqual([!writing, true]);
    copying.release();
    expect(await archived).toMatchObject({ type: "done" });
  });
});
