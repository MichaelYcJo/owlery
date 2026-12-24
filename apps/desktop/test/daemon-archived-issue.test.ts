// layer: daemon
// The issue of a work item whose folder an archive removed, or that is gone by
// hand, as the daemon's readers hold it (#1706, `frame/design.md` A1 to A5, A11
// and A12, and #1877, `frame/design.md` I1 to I4, I6 and I8): the lists
// a client is sent, handed to the function that draws a release's row
// (`src/renderer/view/release.ts#releaseIssues`), and the daemon's refusal of
// a press that hands the issue over again, before and after the daemon starts
// again, with the branch deleted, over a store an earlier build wrote, after
// a restore and after a delete; and, for a folder removed by hand, with the
// issue the branch holds at a start, and how often git is asked for what that
// branch holds. Every daemon runs on a temporary repository
// with git real, and no case reaches GitHub: a press the daemon does not
// refuse ends at the stand-in for `gh`. Which files give the issue of an
// earlier build's store is `archived-record.test.ts`'s, what a branch says is
// `branch-record.test.ts`'s, and what the lists carry of such a work item's
// records beside its issue is `daemon-archived-record.test.ts`'s and, for a
// folder removed by hand, `daemon-branch-record.test.ts`'s.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import { STORE_RECORD } from "../src/daemon/worktree-archive";
import { releaseIssues } from "../src/renderer/view/release";
import type { ServerMessage } from "../src/shared/protocol";
import { answerTo, archiveRemoving, issueNamed, issueText, restorePlanOf } from "./daemon-archive-cases";
import { type Lists, NONE_RUNNING, branchedByRename, cleanups, client, daemon, itemOf, watchedGit, withDirectory } from "./daemon-run";
import { lossOf } from "./daemon-work-items-cases";
import { heldRelease, writeRelease } from "./held-release";
import { git, temporaryRepository } from "./repositories";

/** What the daemon says of a press that hands over an issue a work item of the release was made from. */
const refusal = (number: number): string => `Issue #${String(number)} has a work item of release 0.8.0 already, so it is not handed over again`;

/** An open release on `release/next`, a daemon that holds it, and a work item of the release whose directory names issue #7 in a commit of its branch. The daemon reads the records on a timer every `pollMs`, a minute unless the case says, and so at a request alone. */
async function releasing(pollMs = 60_000) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  git(made.repo, "branch", "release/next");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  writeRelease(runDir, heldRelease({ branch: "release/next", state: "open", close: null, openedAt: 1 }));
  /** A daemon on the run folder, and a client with the lists it was sent first. */
  const start = async () => {
    const { daemon: d, url } = await daemon({ runDir, worktreesRoot: made.root, commitPollMs: pollMs });
    const c = await client(url);
    return { d, c, ready: await c.message("ready") };
  };
  const { d, c } = await start();
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("done", (m) => m.requestId === 1);
  c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Work", base: "release/next", cols: 80, rows: 24 });
  const workItem = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 2)).workItem, 3);
  writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(7));
  git(workItem.worktree, "add", "agentory");
  git(workItem.worktree, "commit", "--quiet", "-m", "records");
  return { ...made, runDir, start, d, c, workItem, manifest: join(runDir, "archives", String(workItem.id), "manifest.json") };
}

type Client = Awaited<ReturnType<typeof client>>;
type Listed = Extract<ServerMessage, { type: "ready" | "inbox" }>;

/** The issues the release's row offers "Hand over" for, by the lists, of a milestone that holds issues #7, #8 and #9. */
function offered(lists: Lists & Pick<Listed, "releases">): number[] {
  const releases = (lists.releases ?? []).map((release) => ({ ...release, milestoneIssues: { open: [7, 8, 9].map(issueNamed), closed: [], cut: false, readAt: 1 } }));
  const [release] = releases;
  if (release === undefined) throw new Error("the lists carry no release");
  return (releaseIssues(release, releases, [...lists.workItems, ...lists.archived])?.lines ?? []).filter(({ handsOver }) => handsOver).map(({ number }) => number);
}

/** The newest lists the client was sent. */
const newest = (c: Client): Listed => c.messages.filter((m): m is Listed => m.type === "ready" || m.type === "inbox").at(-1) as Listed;
/** Whether the daemon refuses a press for the issue because a work item of the release was made from it. */
const refused = async (c: Client, number: number): Promise<boolean> => ((await answerTo(c, { type: "takeOnIssues", release: 1, issues: [number] })) as { message?: string }).message === refusal(number);

describe("the issue of a work item whose folder an archive removed", () => {
  it("counts for the release's row and the refusal of a press, before and after a restart, with the branch deleted, also for a store an earlier build wrote, whose manifest the start leaves as it is, and for one whose manifest names the issue and whose commit git dropped (A1, A2, A5)", async () => {
    const { repo, d, c, start, workItem, manifest } = await releasing();
    expect(await refused(c, 7)).toBe(true);
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    const archived = await c.message("inbox", (m) => m.archived.some(({ id }) => id === workItem.id));
    expect([offered(archived), await refused(c, 7), await refused(c, 8)]).toEqual([[8, 9], true, false]);
    git(repo, "branch", "-D", String(workItem.branch));
    expect(await refused(c, 7)).toBe(true);
    await d.close();

    const second = await start();
    expect([itemOf(second.ready, workItem.id)?.issue, offered(second.ready), await refused(second.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
    await second.d.close();

    // The store as an earlier build wrote it.
    rmSync(join(manifest, "..", STORE_RECORD), { recursive: true });
    const { issue: _issue, record: _record, ...earlier } = JSON.parse(readFileSync(manifest, "utf8")) as Record<string, unknown>;
    writeFileSync(manifest, JSON.stringify(earlier));
    const third = await start();
    expect([itemOf(third.ready, workItem.id)?.issue, offered(third.ready), await refused(third.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
    expect(readFileSync(manifest, "utf8")).toBe(JSON.stringify(earlier));
    await third.d.close();

    // A store whose manifest names the issue and no copy, as the build before the copy wrote it (#1706), once git no longer holds the archived commit.
    rmSync(join(manifest, "..", STORE_RECORD), { recursive: true });
    writeFileSync(manifest, JSON.stringify({ ...earlier, issue: issueNamed(7), head: { branch: String(workItem.branch), commit: "d".repeat(40) } }));
    const fourth = await start();
    expect([itemOf(fourth.ready, workItem.id)?.issue, offered(fourth.ready), await refused(fourth.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
  });

  it("is none for a store whose manifest says the worktree named none, which no start searches for in the archived commit, nor in a folder a person made at its path (A4)", async () => {
    const { d, c, start, workItem, manifest } = await releasing();
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    await d.close();
    writeFileSync(manifest, JSON.stringify({ ...(JSON.parse(readFileSync(manifest, "utf8")) as Record<string, unknown>), issue: null }));
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(8));
    const later = await start();
    expect([itemOf(later.ready, workItem.id)?.issue, offered(later.ready), await refused(later.c, 7), await refused(later.c, 8)]).toEqual([null, [7, 8, 9], false, false]);
  });

  it("is the store's while a folder a person made at its path names another issue and refuses the restore, is the worktree's from a restore on, is the one the worktree names at the next archive though no read listed it, and is offered again once a person deletes the work item (A3, A11, A12)", async () => {
    const { d, c, start, workItem } = await releasing();
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(8));
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: (await restorePlanOf(c, workItem.id)).stamp, setupCommand: null })).toMatchObject({ type: "error" });
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([offered(newest(c)), await refused(c, 7), await refused(c, 8)]).toEqual([[8, 9], true, false]);
    await d.close();
    const { c: later, ready } = await start();
    expect([offered(ready), await refused(later, 7), await refused(later, 8)]).toEqual([[8, 9], true, false]);

    rmSync(workItem.worktree, { recursive: true });
    expect(await answerTo(later, { type: "restoreWorkItem", id: workItem.id, stamp: (await restorePlanOf(later, workItem.id)).stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect([offered(await later.message("inbox", (m) => m.workItems.some(({ id }) => id === workItem.id))), await refused(later, 7)]).toEqual([[8, 9], true]);
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(8));
    expect(await answerTo(later, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([offered(newest(later)), await refused(later, 7), await refused(later, 8)]).toEqual([[7, 9], false, true]);

    // The daemon's next read of the records is a minute away, so only the archive reads this `issue.md`.
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(9));
    expect(await archiveRemoving(later, workItem.id)).toMatchObject({ type: "done" });
    const again = await later.until(() => (newest(later).archived.some(({ id }) => id === workItem.id) ? newest(later) : undefined));
    expect([offered(again), await refused(later, 8), await refused(later, 9)]).toEqual([[7, 8], false, true]);
    const loss = await lossOf(later, workItem.id);
    expect(await answerTo(later, { type: "deleteWorkItem", id: workItem.id, stamp: loss.stamp, force: true, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    const deleted = await later.until(() => (itemOf(newest(later), workItem.id) === undefined ? newest(later) : undefined));
    expect([offered(deleted), await refused(later, 9)]).toEqual([[7, 8, 9], false]);
  });
});

describe("the issue of a work item whose folder is gone by hand", () => {
  it("counts for the release's row and the refusal of a press once the lists were read again and after a restart, is the folder's own where the folder stands again, and is none after a start that finds another work item on the branch (I1, I3, I4)", async () => {
    const { runDir, d, c, start, workItem } = await releasing();
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    rmSync(workItem.worktree, { recursive: true });
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([itemOf(newest(c), workItem.id)?.issue, offered(newest(c)), await refused(c, 7), await refused(c, 8)]).toEqual([issueNamed(7), [8, 9], true, false]);
    await d.close();

    const second = await start();
    expect([itemOf(second.ready, workItem.id)?.issue, offered(second.ready), await refused(second.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
    expect(await answerTo(second.c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([offered(newest(second.c)), await refused(second.c, 7)]).toEqual([[8, 9], true]);
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(8));
    expect(await answerTo(second.c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([offered(newest(second.c)), await refused(second.c, 7), await refused(second.c, 8)]).toEqual([[7, 9], false, true]);
    await second.d.close();

    // A second work item of the repository holds the branch's name, and neither folder stands.
    rmSync(workItem.worktree, { recursive: true });
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; worktree: string }[] }[] };
    const [first] = stored.repositories[0]!.workItems;
    stored.repositories[0]!.workItems.push({ ...first!, id: workItem.id + 1, worktree: `${workItem.worktree}-again` });
    writeFileSync(file, JSON.stringify(stored));
    const third = await start();
    expect([itemOf(third.ready, workItem.id)?.issue, itemOf(third.ready, workItem.id + 1)?.issue, offered(third.ready), await refused(third.c, 7)]).toEqual([null, null, [7, 8, 9], false]);
  });

  it("counts for an archived work item whose archive kept the folder, before and after a restart (I2)", async () => {
    const { d, c, start, workItem } = await releasing();
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    rmSync(workItem.worktree, { recursive: true });
    expect([offered(newest(c)), await refused(c, 7)]).toEqual([[8, 9], true]);
    await d.close();
    const later = await start();
    expect([itemOf(later.ready, workItem.id)?.issue, offered(later.ready), await refused(later.c, 7)]).toEqual([issueNamed(7), [8, 9], true]);
  });

  it("is the one an `issue.md` nobody committed named until the daemon ends, also where the lists were read while the folder was half removed, and the branch's after a start (I8)", async () => {
    const { d, c, start, workItem } = await releasing();
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(8));
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    // A removal takes the files of the folder before the folder.
    rmSync(join(workItem.worktree, "agentory"), { recursive: true });
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect(itemOf(newest(c), workItem.id)?.issue).toBeNull();
    rmSync(workItem.worktree, { recursive: true });
    expect(await answerTo(c, { type: "readLists" })).toMatchObject({ type: "done" });
    expect([offered(newest(c)), await refused(c, 8)]).toEqual([[7, 9], true]);
    await d.close();
    const later = await start();
    expect([itemOf(later.ready, workItem.id)?.issue, offered(later.ready)]).toEqual([issueNamed(7), [8, 9]]);
  });

  it("is asked of git at the start alone, for the branch of no work item whose folder stands or whose archive removed it, while the timer's reads ask that branch for the other records once and, while its head stays, no more (I6; #1902, B9)", async () => {
    const { base, repo, d, c, start, workItem } = await releasing(20);
    c.send({ type: "createWorkItem", requestId: 4, repo, title: "Beside", base: "release/next", cols: 80, rows: 24 });
    const beside = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 4)).workItem, 5);
    c.send({ type: "createWorkItem", requestId: 6, repo, title: "Put away", base: "release/next", cols: 80, rows: 24 });
    const away = await branchedByRename(c, (await c.message("workItemCreated", (m) => m.requestId === 6)).workItem, 7);
    expect(await archiveRemoving(c, away.id)).toMatchObject({ type: "done" });
    await d.close();
    const head = git(repo, "rev-parse", String(workItem.branch)).trim();
    rmSync(workItem.worktree, { recursive: true });
    const watched = watchedGit(base);
    const later = await start();
    /** The reads of the records that a commit holds, each by the command and, for a listing of files, the commit asked: the files, the routings, and the bytes of the other files. */
    const asked = (): string[] => watched.noted().filter((line) => line.startsWith(`-C ${repo} `) && (/ls-tree .* -- agentory\/threads\/$/u.test(line) || line.includes("cat-file --batch"))).map((line) => line.split(" ").filter((word) => word === "cat-file" || word.startsWith("refs/heads/") || /^[0-9a-f]{40}$/u.test(word)).join(" "));
    expect(itemOf(later.ready, workItem.id)?.issue).toEqual(issueNamed(7));
    // Three reads of the timer: each one finds what the case wrote before it in the other work item's folder.
    for (const number of [7, 8, 9]) {
      writeFileSync(join(withDirectory(beside), ISSUE_FILE), issueText(number));
      const read = await later.c.message("inbox", (m) => itemOf(m, beside.id)?.issue?.number === number);
      expect(itemOf(read, workItem.id)?.issue).toEqual(issueNamed(7));
    }
    expect(asked()).toEqual([`refs/heads/${String(workItem.branch)}`, "cat-file", "cat-file", head, "cat-file", "cat-file"]);
  });
});
