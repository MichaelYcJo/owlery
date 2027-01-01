// layer: daemon
// What the daemon reads at the branch's head of a work item whose folder a
// person removed by hand (#1922, `frame/design.md` R1 to R3, R5, R6 and R8): the
// facts of the head in the lists after a restart and at a commit another
// worktree made, what the inspection sheet's requests answer, what wins once a
// worktree stands at the path again, a read of the branch that git failed, and
// how often a pass starts git. Every daemon runs on a temporary repository
// with git real. The records themselves are `daemon-branch-record.test.ts`'s,
// where the records are found is `record-source.test.ts`'s, and the late
// reversals are `daemon-late-reversals.test.ts`'s.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { type HandedCheck, batchRecordText } from "../src/daemon/comment-batch";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { pastSettings } from "../src/daemon/git-past-settings";
import { namingPointers } from "../src/daemon/submodule-pointers";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { commitInspection } from "./chain-roles";
import { TODAY, write } from "./chain-work-item";
import { answerTo, archiveRemoving } from "./daemon-archive-cases";
import { DIRECTORY, decided, newest, working } from "./daemon-record-cases";
import { type Client, branchedByRename, cleanups, itemOf, logged, watchedGit, withDirectory } from "./daemon-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/** What the lists carry of the facts at the head of a work item's branch. */
const factsOf = (item: WorkItem | undefined) => {
  if (item === undefined) throw new Error("the lists carry no such work item");
  const { branchHead, newCommits, buildCommits, built, buildOwed, commits, changes, inspection, commitMarks, cameBack, route, reviewed, roles, skeleton, workflow, took } = item;
  return { branchHead, newCommits, buildCommits, built, buildOwed, commits, changes, inspection, commitMarks, cameBack, route, reviewed, roles, skeleton, workflow, took };
};
/** Has the daemon read the branches now, and gives the facts its newest lists then carry. */
const factsNow = async (c: Client, id: number) => {
  expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
  return factsOf(itemOf(newest(c), id));
};
/** The facts read through the work item's directory, as they are where none was found. */
const ABSENT = { inspection: null, commitMarks: undefined, cameBack: null, roles: null, skeleton: null, took: null };

/** A work item whose branch holds the records of a chain that cleared it, committed in its worktree, with the facts the lists carry while the folder stands. */
async function cleared() {
  const s = await working();
  const base = git(s.repo, "rev-parse", "main").trim();
  writeFileSync(join(s.worktree, "feature.txt"), "A greeting\n");
  const gate = commitInspection(s.worktree, { workItem: "1-item", branch: s.branch, base });
  const stood = await factsNow(s.c, s.id);
  expect(stood).toMatchObject({ inspection: { state: "cleared", commit: gate }, roles: { planning: expect.anything() as unknown }, newCommits: 5, buildCommits: 2, built: true });
  expect(stood.commitMarks?.length).toBeGreaterThan(0);
  return { ...s, gate, stood, remove: () => rmSync(s.worktree, { recursive: true }) };
}
/** Commits in another worktree on the branch, whose own is gone, and gives the commit. */
function onBranch(repo: string, base: string, branch: string, change: (other: string) => void): string {
  const other = join(base, "other-worktree");
  git(repo, "worktree", "prune");
  git(repo, "worktree", "add", "--quiet", other, branch);
  change(other);
  git(other, "add", "--all");
  git(other, "commit", "--quiet", "-m", "change");
  git(repo, "worktree", "remove", "--force", other);
  return git(repo, "rev-parse", branch).trim();
}
/** Puts the worktree back at its path, on its branch. */
function putBack({ repo, worktree, branch }: { repo: string; worktree: string; branch: string }): void {
  git(repo, "worktree", "prune");
  git(repo, "worktree", "add", "--quiet", worktree, branch);
}

describe("the facts at the head of a work item whose folder is gone by hand", () => {
  it("are, once the first pass after a restart ended, the ones the lists carried while the folder stood, and are those of a head another worktree commits to, with nothing logged and no folder made (R1, R2)", async () => {
    const s = await cleared();
    s.remove();
    expect(await factsNow(s.c, s.id)).toEqual(s.stood);
    await s.d.close();
    const log = logged();
    const { c } = await s.start();
    expect(await factsNow(c, s.id)).toEqual(s.stood);
    // The head another worktree commits holds what the lists carried nothing of: a check handed back from the pull request, and a commit of another work item, which changes no path and so counts in no build.
    const check: HandedCheck = { check: { name: "records", head: "a".repeat(40), link: null } };
    const head = onBranch(s.repo, s.base, s.branch, (other) => {
      git(other, "commit", "--quiet", "--allow-empty", "-m", "feat: other", "-m", "AICD-Routing: 9-other");
      writeFileSync(join(other, "feature.txt"), "A greeting.\n");
      write(other, `${DIRECTORY}/trail/comments/batch-1.md`, batchRecordText({ workItem: "1-item", batch: 1, sent: TODAY, head: "a".repeat(40), comments: [check] }));
    });
    const after = await factsNow(c, s.id);
    expect(after).toMatchObject({ cameBack: { events: [{ kind: "check", name: "records", batch: 1, close: "open" }], cleared: null }, took: { workItem: "9-other" } });
    expect(after).toMatchObject({ branchHead: head, newCommits: 7, buildCommits: 3, roles: s.stood.roles, route: s.stood.route, commitMarks: [...(s.stood.commitMarks ?? []), { commit: head, by: "lapse" }], inspection: { state: "lapsed", commit: s.gate, why: expect.stringContaining("batch-1.md") as unknown } });
    expect([log, existsSync(s.worktree)]).toEqual([[], false]);
  });

  it("are absent where no directory on the head names the branch, and where two do (R6)", async () => {
    const s = await cleared();
    s.remove();
    onBranch(s.repo, s.base, s.branch, (other) => void withDirectory({ worktree: other, branch: s.branch }, "2-item"));
    expect(await factsNow(s.c, s.id)).toMatchObject({ ...ABSENT, newCommits: 6, buildCommits: 6 });
    onBranch(s.repo, s.base, s.branch, (other) => rmSync(join(other, DIRECTORY), { recursive: true }));
    expect(await factsNow(s.c, s.id)).toMatchObject({ roles: { planning: null, implementation: null }, newCommits: 7 });
    onBranch(s.repo, s.base, s.branch, (other) => rmSync(join(other, "agentory/threads/2-item"), { recursive: true }));
    expect(await factsNow(s.c, s.id)).toMatchObject({ ...ABSENT, newCommits: 8, buildCommits: 8 });
  });

  it("are absent after a start whose reads of the branch git failed, and are read at the same head by the next pass git answers (R6)", async () => {
    const s = await cleared();
    s.remove();
    await s.d.close();
    const [bin, broken, path] = [join(s.base, "failing-bin"), join(s.base, "broken"), process.env.PATH ?? ""];
    mkdirSync(bin);
    standIn(join(bin, "git"), `[ "$TOLD $1" = '${s.repo} ls-tree' ] && [ -e '${broken}' ] && { echo 'the drive is gone' >&2; exit 128; }\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    cleanups.push(() => void (process.env.PATH = path));
    writeFileSync(broken, "");
    logged();
    const { c } = await s.start();
    expect(await factsNow(c, s.id)).toMatchObject({ ...ABSENT, branchHead: s.stood.branchHead });
    rmSync(broken);
    expect(await factsNow(c, s.id)).toEqual(s.stood);
  });

  it("stay as read, with no git asked for them, where the worktree stands again with the directory they were read by, and its record is then the folder's own; and they are the new head's where a commit landed on the branch meanwhile (R5)", async () => {
    const s = await cleared();
    s.remove();
    await s.d.close();
    const { c } = await s.start();
    expect(await factsNow(c, s.id)).toEqual(s.stood);
    putBack(s);
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), withDecision("", decided("Not committed.")));
    const watched = watchedGit(s.base);
    expect(await factsNow(c, s.id)).toEqual(s.stood);
    // The facts cost no read. The one there is asks whether HEAD's routing names the branch (`owed-reads.ts#OwedReads.read`), which this daemon, started with the folder gone, had not asked yet.
    expect(watched.noted().filter((line) => /\b(show|cat-file|log|rev-list|diff-tree)\b/u.test(line))).toEqual([pastSettings(namingPointers(["show", `HEAD:${DIRECTORY}/routing.md`])).join(" ")]);
    watched.stop();
    expect(itemOf(newest(c), s.id)?.decisions).toMatchObject([{ says: "Not committed." }]);

    s.remove();
    expect(await factsNow(c, s.id)).toEqual(s.stood);
    onBranch(s.repo, s.base, s.branch, (other) => writeFileSync(join(other, "feature.txt"), "A greeting.\n"));
    putBack(s);
    writeFileSync(join(s.worktree, DIRECTORY, RECORD_FILE), withDecision("", decided("Again.")));
    expect(await factsNow(c, s.id)).toMatchObject({ newCommits: 6, inspection: { state: "lapsed" }, roles: s.stood.roles });
    expect(itemOf(newest(c), s.id)?.decisions).toMatchObject([{ says: "Again." }]);
  });

  it("are read again at the head that stayed where the routing in the worktree that stands again names another directory, by that one (R5)", async () => {
    const s = await cleared();
    s.remove();
    expect(await factsNow(s.c, s.id)).toEqual(s.stood);
    putBack(s);
    renameSync(join(s.worktree, DIRECTORY), join(s.worktree, "agentory/threads/9-moved"));
    // The head holds nothing at the directory the worktree names.
    const moved = await factsNow(s.c, s.id);
    expect(moved).toMatchObject({ ...ABSENT, branchHead: s.stood.branchHead, buildCommits: 5 });
    expect(await factsNow(s.c, s.id)).toEqual(moved);
    // The folder goes, and the branch names the directory it named before.
    s.remove();
    expect(await factsNow(s.c, s.id)).toEqual(s.stood);
  });

  it("cost a pass that finds nothing new one git process for the repository, with two such work items as with one whose folder stands (R8)", async () => {
    const s = await cleared();
    const { c, repo } = s;
    /** The commands of git a pass starts that finds nothing new. */
    const passed = async (): Promise<string[]> => {
      await factsNow(c, s.id);
      const file = join(s.base, "git-calls.txt");
      const before = readFileSync(file, "utf8").length;
      await factsNow(c, s.id);
      return readFileSync(file, "utf8").slice(before).trim().split("\n").map((line) => line.slice(line.indexOf("|") + 1));
    };
    watchedGit(s.base);
    const standing = await passed();
    expect(standing).toEqual([expect.stringContaining("for-each-ref")]);
    s.remove();
    expect((await passed()).map((line) => line.split(" ")[0])).toEqual(["for-each-ref"]);
    c.send({ type: "createWorkItem", requestId: 900, repo, title: "Other", base: "main", cols: 80, rows: 24 });
    const other = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 900)).workItem, 901);
    withDirectory(other, "3-other");
    git(other.worktree, "add", "--all");
    git(other.worktree, "commit", "--quiet", "-m", "records");
    rmSync(other.worktree, { recursive: true });
    expect((await passed()).map((line) => line.split(" ")[0])).toEqual(["for-each-ref"]);
    expect(await factsNow(c, other.id)).toMatchObject({ newCommits: 1, roles: { planning: null, implementation: null } });
  });
});

describe("the inspection sheet's requests for a work item without its folder", () => {
  let request = 950;
  /** What the daemon answers each of the two requests with, without its request's id. */
  const asked = async (c: Client, workItemId: number): Promise<Record<string, unknown>[]> => {
    const answers: Record<string, unknown>[] = [];
    for (const message of [{ type: "readBackRecords", workItemId }, { type: "readRecordFile", workItemId, path: "trail/rounds/round-1.md" }]) {
      const requestId = request++;
      c.send({ ...message, requestId });
      answers.push({ ...(await c.until(() => c.messages.find((m) => "requestId" in m && m.requestId === requestId))), requestId: undefined });
    }
    return answers;
  };

  it("are answered from the branch's head as while the folder stood, where a person removed the folder, once a pass read the branch or a daemon started, and where an archive removed it while the branch stands (R3)", async () => {
    const s = await cleared();
    const stood = await asked(s.c, s.id);
    expect(stood).toMatchObject([{ type: "backRecords", records: { head: s.stood.branchHead, rounds: [{ round: 1 }], record: { commit: s.gate } } }, { type: "recordFile", text: expect.stringContaining("# Review round 1") as unknown }]);
    s.remove();
    await factsNow(s.c, s.id);
    expect(await asked(s.c, s.id)).toEqual(stood);
    await s.d.close();
    const { c } = await s.start();
    expect(await asked(c, s.id)).toEqual(stood);
    putBack(s);
    expect(await archiveRemoving(c, s.id)).toMatchObject({ type: "done" });
    expect(existsSync(s.worktree)).toBe(false);
    expect(await asked(c, s.id)).toEqual(stood);
    git(s.repo, "branch", "-D", s.branch);
    const unread = { type: "error", message: `Owlery cannot read the head of the branch ${s.branch}.` };
    expect(await asked(c, s.id)).toMatchObject([unread, unread]);
  });

  it("are refused with the sentence that the worktree is gone where the branch did not say which directory is the work item's (R3)", async () => {
    const s = await cleared();
    s.remove();
    onBranch(s.repo, s.base, s.branch, (other) => void withDirectory({ worktree: other, branch: s.branch }, "2-item"));
    await factsNow(s.c, s.id);
    const refusal = { type: "error", message: `The worktree ${s.worktree} is gone, so Owlery cannot read the records of its stages.` };
    expect(await asked(s.c, s.id)).toMatchObject([refusal, refusal]);
  });
});
