// layer: daemon
// The archive and the restore of a work item as the daemon runs them
// (`src/daemon/daemon-archive.ts`), where no pane starts: an archive that
// removes the folder and keeps the work in the run folder, the restore with
// no setup, the refusals that keep either from losing work, the path a
// removed folder keeps, the delete and the repository's removal of a work
// item whose folder an archive removed, the stores a daemon finds at its
// start and the removal it ends once it listens, the issue the archive writes
// into its store, and the block of a work item whose folder an archive removed
// at the daemon's start. Every daemon runs on
// the fake adapter, on a temporary repository it is sent over its WebSocket,
// and no case starts an agent or a pane: each work item's creation names no
// kind of pane (`daemon-creation-no-pane.test.ts`). The cases that read a
// restore's setup pane, or a pane an archive leaves running, stand in
// `daemon-archive-panes.test.ts`, and the archive that keeps the folder in
// `daemon-work-items-archive.test.ts`.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { ARCHIVE_CHANGED, RESTORE_CHANGED } from "../src/daemon/archive-delete";
import type { WorkItemPorts } from "../src/shared/protocol-work-item";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withDecision } from "../src/daemon/decision-record-text";
import { ISSUE_FILE } from "../src/daemon/issue-record";
import { git } from "./repositories";
import { FIRST_BLOCK, NONE_RUNNING, cleanups, client, daemon, heldGit, itemOf, logged, sentBehind, withDirectory } from "./daemon-run";
import { until } from "./waits";
import { standIn } from "./stand-ins";
import { heldHook, lossOf, silent, withWorkItem } from "./daemon-work-items-cases";
import { answerTo, archivePlanOf, archiveRemoving, filesOf, gitSays, issueNamed, issueText, repositoryPrintingPorts, repositoryWithSetup, restorePlanOf, runningOf, setupCommandFor, withWork } from "./daemon-archive-cases";

describe("the archive that removes a work item's folder and its restore", () => {
  it("leaves a work item as it was, its block held, where git refuses the removal and removed nothing, and archives with its folder removed and its block freed one whose folder git removed in part, saying so, and restores it whole with a block", async () => {
    const made = repositoryWithSetup();
    const { c, url, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const atArchive = [filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)];
    const path = process.env.PATH ?? "";
    const bin = join(made.root, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    /** A git that runs each command but the removal of a worktree, at which it runs `first` and refuses. */
    const refusing = (first: string): void => {
      standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then ${first} echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
      process.env.PATH = `${bin}:${path}`;
    };
    refusing("");
    let plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: "fatal: refused by the stand-in" });
    const ready = await (await client(url)).message("ready");
    expect([ready.workItems.map((w) => [w.id, w.folderRemoved, w.ports]), ready.archived, filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)]).toEqual([[[workItem.id, null, FIRST_BLOCK]], [], ...atArchive]);

    refusing(`rm -f '${join(workItem.worktree, "README.md")}';`);
    plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: "Git removed the folder in part: fatal: refused by the stand-in The store keeps every file the archive kept, and the next start of the daemon ends the removal." });
    process.env.PATH = path;
    const archived = await c.message("inbox", (m) => m.archived.some((w) => w.id === workItem.id));
    expect(archived.archived.find((w) => w.id === workItem.id)).toMatchObject({ folderRemoved: expect.any(Number), ports: null });
    const restore = await restorePlanOf(c, workItem.id);
    expect(restore.blocked).toBeNull();
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect([filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)]).toEqual(atArchive);
    // A restore that runs no setup takes a block too.
    expect((await (await client(url)).message("ready")).workItems.find((w) => w.id === workItem.id)?.ports).toEqual(FIRST_BLOCK);
    // The restore holds the block no longer than the work item does, so a creation takes it once an archive removed the folder again (#1981, P3).
    plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    c.send({ type: "createWorkItem", requestId: 740, repo: made.repo, title: "Made after", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 740)).workItem.ports).toEqual(FIRST_BLOCK);
  });

  it("reads a work item's record from its folder again where git refused the removal and removed nothing, a block written after the refusal among it, and reads the record of the folder a restore put back after an archive that removed it (S3, S4)", async () => {
    const made = repositoryWithSetup();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 30 }, null);
    const file = join(withDirectory(workItem), RECORD_FILE);
    const decide = (decided: string): void => writeFileSync(file, withDecision(existsSync(file) ? readFileSync(file, "utf8") : "", { kind: "scope", decided, grounds: "docs/roadmap.md." }));
    const decisions = async (count: number) => itemOf(await c.message("inbox", (m) => itemOf(m, workItem.id)?.decisions.length === count), workItem.id)?.decisions.map(({ says }) => says);
    const path = process.env.PATH ?? "";
    const bin = join(made.root, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // A git that refuses each removal of a worktree with nothing removed.
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    let plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: "fatal: refused by the stand-in" });
    decide("Leave the phone out.");
    expect(await decisions(1)).toEqual(["Leave the phone out."]);
    // The archive removes the folder: the record the daemon holds is the one it last read, and a restore puts the folder back.
    process.env.PATH = path;
    plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    expect(existsSync(workItem.worktree)).toBe(false);
    const restore = await restorePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect(await decisions(1)).toEqual(["Leave the phone out."]);
    decide("Leave the tablet out.");
    expect(await decisions(2)).toEqual(["Leave the phone out.", "Leave the tablet out."]);
  });

  it("reads a work item's record while an archive that removes its folder has not yet kept its store, a block written in that wait among it (Scope item 1)", async () => {
    const made = repositoryWithSetup();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 30 }, null);
    const file = join(withDirectory(workItem), RECORD_FILE);
    const decisions = async (count: number) => itemOf(await c.message("inbox", (m) => itemOf(m, workItem.id)?.decisions.length === count), workItem.id)?.decisions.map(({ says }) => says);
    // The keeping of the store counts the commits no other ref holds before its manifest stands (`worktree-archive.ts#keepInStore`): the archive is held there, after its request and before its store.
    const held = heldGit(made.root, 'case "$*" in "rev-list --encoding=UTF-8 --count "*" --not "*) true ;; *) false ;; esac');
    const plan = await archivePlanOf(c, workItem.id);
    const answered = answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } });
    await until(() => (held.waiting() ? true : undefined), "the archive's keeping of the store, held");
    writeFileSync(file, withDecision(existsSync(file) ? readFileSync(file, "utf8") : "", { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." }));
    expect(await decisions(1)).toEqual(["Leave the phone out."]);
    held.release();
    expect(await answered).toMatchObject({ type: "done" });
    expect(await decisions(1)).toEqual(["Leave the phone out."]);
  });

  /** A work item whose push of the person's is under way, which a hook of the repository holds until `release`, with the plan of its archive read. */
  async function pushing(options: Parameters<typeof withWorkItem>[1] = {}) {
    const made = repositoryWithSetup();
    const stood = await withWorkItem(made, options, null);
    const { c, daemon: d, workItem } = stood;
    git(made.repo, "init", "--quiet", "--bare", join(made.base, "remote.git"));
    git(made.repo, "remote", "add", "origin", join(made.base, "remote.git"));
    const hook = heldHook(made, "pre-push");
    c.send({ type: "pushWorkItem", requestId: 1, workItemId: workItem.id });
    await hook.reached();
    const { stamp } = await archivePlanOf(c, workItem.id);
    const waits = await sentBehind(d, c, workItem.worktree, { type: "archiveWorkItem", requestId: 2, id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp, keep: [] } });
    return { ...stood, waits, release: () => hook.ends(0) };
  }

  it("waits for the person's push under way before the archive reads again what it keeps, and refuses where a file came to stand there meanwhile, with the folder whole and no store; an archive of what then stands is made (#2198 S9)", async () => {
    const { c, daemon: d, runDir, workItem, release, waits } = await pushing();
    expect([waits, existsSync(workItem.worktree)]).toEqual(["waits", true]);
    writeFileSync(join(workItem.worktree, "meanwhile.txt"), "written while the archive waited\n");
    release();
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: ARCHIVE_CHANGED });
    expect(await c.message("pushed", (m) => m.requestId === 1)).toMatchObject({ workItemId: workItem.id });
    expect([existsSync(join(workItem.worktree, "meanwhile.txt")), existsSync(join(runDir, "archives", String(workItem.id))), d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, false, null]);
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    expect([existsSync(workItem.worktree), d["parts"].store.workItem(workItem.id)?.item.ports]).toEqual([false, null]);
  });

  it("keeps the folder and answers as done where an archive that keeps it was made while the one that removes it waited for the person's push (#2198, round 6)", async () => {
    const { c, daemon: d, runDir, workItem, release } = await pushing();
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    release();
    await c.message("done", (m) => m.requestId === 2);
    expect([existsSync(workItem.worktree), existsSync(join(runDir, "archives", String(workItem.id))), d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, false, expect.any(Number)]);
  });

  it("archives nothing where the person archived the work item with its folder kept and restored it while the archive waited for their push (#2198, round 7)", async () => {
    const { c, daemon: d, workItem, release } = await pushing();
    c.send({ type: "archiveWorkItem", requestId: 3, id: workItem.id, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 3);
    c.send({ type: "restoreWorkItem", requestId: 4, id: workItem.id });
    await c.message("done", (m) => m.requestId === 4);
    release();
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "The work item was restored since you asked for its archive, so nothing was archived." });
    expect([existsSync(workItem.worktree), d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, null]);
  });

  it("archives nothing where the daemon closes while the archive waits for the person's push, and the log says so (#2198 S10)", async () => {
    const said = logged();
    const { daemon: d, runDir, workItem, waits } = await pushing({ commitCloseWaitMs: 100 });
    expect(waits).toBe("waits");
    await d.close();
    expect([existsSync(workItem.worktree), existsSync(join(runDir, "archives", String(workItem.id))), d["parts"].store.workItem(workItem.id)?.item.archivedAt]).toEqual([true, false, null]);
    expect(said).toContainEqual(`work item ${String(workItem.id)}, at the daemon's close: Nothing was archived: the daemon closed before the archive's turn came.`);
  });

  it("names a running chain in the plan, refuses an archive that does not say the person was told of it with nothing ended, and archives with it", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter: fakeAdapter({ delayMs: 60_000 }) }, null);
    withDirectory(workItem);
    // A chain starts only on a branch whose records name a broad gate command.
    writeFileSync(join(workItem.worktree, "agentory", "config.json"), '{ "Broad gate": "true" }\n');
    git(workItem.worktree, "add", "--all");
    git(workItem.worktree, "commit", "--quiet", "-m", "chore: add the records and declare the routing");
    await d.startChain(workItem.id, true);
    const headless = await c.until(() => c.messages.flatMap((m) => (m.type === "headless" && m.headless.workItemId === workItem.id && (m.headless.state === "working" || m.headless.state === "queued") ? [m.headless] : [])).at(0));
    const plan = await archivePlanOf(c, workItem.id);
    expect(plan.chain).toBe(true);
    const ready = await (await client(url)).message("ready");
    const running = { panes: ready.sessions.filter((s) => s.alive && s.workItemId === workItem.id).map((s) => s.id), headless: [headless.id] };
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running })).toMatchObject({ type: "error", message: "The work item's chain is running, and the archive ends it. Read what the archive ends again." });
    const after = await (await client(url)).message("ready");
    expect([after.archived, after.headless.find((h) => h.id === headless.id)?.state]).toEqual([[], headless.state]);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, chain: true })).toMatchObject({ type: "done" });
    await c.message("headless", (m) => m.headless.id === headless.id && m.headless.state === "failed");
  });

  it("never gives a new work item the path of a folder an archive removed, which the restore puts the worktree back at", async () => {
    const made = repositoryWithSetup();
    const { c, workItem } = await withWorkItem(made, {}, null);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    expect(existsSync(workItem.worktree)).toBe(false);
    c.send({ type: "createWorkItem", requestId: 700, repo: made.repo, title: workItem.title, cols: 80, rows: 24 });
    const created = (await c.message("workItemCreated", (m) => m.requestId === 700)).workItem;
    expect(created.worktree).toBe(`${workItem.worktree}-2`);
  });

  it("names the hook git runs in the plan of a restore, and refuses a restore whose hooks changed since its plan, with the hook not run and the folder still gone (S11)", async () => {
    const made = repositoryWithSetup();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 60_000 }, null);
    const ran = join(made.root, "ran");
    const hook = join(git(made.repo, "rev-parse", "--absolute-git-dir").trim(), "hooks", "post-checkout");
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    const before = await restorePlanOf(c, workItem.id);
    standIn(hook, `touch '${ran}'`);
    const after = await restorePlanOf(c, workItem.id);
    expect([before.hook, after.hook]).toEqual([null, hook]);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: before.stamp, setupCommand: null })).toMatchObject({ type: "error", message: RESTORE_CHANGED });
    expect([existsSync(ran), existsSync(workItem.worktree)]).toEqual([false, false]);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: after.stamp, setupCommand: null })).toMatchObject({ type: "done" });
    expect([existsSync(ran), existsSync(workItem.worktree)]).toEqual([true, true]);
  });

  it("names in a delete's loss each file and commit the store of a removed folder keeps and the store's folder, refuses the delete without the force, and a forced delete removes the store and the branch Owlery made and no other ref, after which a creation takes the folder's path", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    git(made.repo, "branch", "keeper", "main");
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const store = join(runDir, "archives", String(workItem.id));
    const refs = (): string[] => git(made.repo, "for-each-ref", "--format=%(refname)").split("\n").filter((ref) => ref !== "");
    const before = refs();

    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ branch: workItem.branch, worktree: null, archive: store, commitCount: 1, uncommitted: ["README.md", "gone.txt", "staged.txt"], untracked: ["link", "untracked.sh"], ignored: [".env"], blocked: null, unreachable: false });
    expect(loss.commits.map((commit) => commit.subject)).toEqual(["work"]);
    expect(await answerTo(c, { type: "deleteWorkItem", id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING })).toMatchObject({ type: "error", message: "The work item holds work a delete would lose. Check Force delete to delete it anyway." });
    expect([existsSync(join(store, "manifest.json")), refs()]).toEqual([true, before]);
    expect(await answerTo(c, { type: "deleteWorkItem", id: workItem.id, stamp: loss.stamp, force: true, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect([existsSync(store), refs()]).toEqual([false, before.filter((ref) => ref !== `refs/heads/${String(workItem.branch)}`)]);

    c.send({ type: "createWorkItem", requestId: 702, repo: made.repo, title: workItem.title, cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 702)).workItem.worktree).toBe(workItem.worktree);
  });

  it("leaves the store of a removed folder on disk at a repository's removal without its delete choice, and the loss the dialog reads names the store's folder", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const store = join(runDir, "archives", String(workItem.id));
    expect((await lossOf(c, workItem.id)).archive).toBe(store);
    expect(await answerTo(c, { type: "removeRepository", id: workItem.repoId, workItems: [workItem.id], running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect([existsSync(join(store, "manifest.json")), filesOf(join(store, "files"), [])]).toEqual([true, { ".env": expect.any(String), "README.md": expect.any(String), link: "link README.md", "staged.txt": expect.any(String), "untracked.sh": expect.any(String) }]);
  });

  it("names in the loss of a work item whose repository git reads nothing in the store's folder, which its delete leaves on disk with every file", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const store = join(runDir, "archives", String(workItem.id));
    renameSync(made.repo, `${made.repo}-moved`);
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ unreachable: true, archive: store, commitCount: 0, uncommitted: [], untracked: [], ignored: [] });
    expect(await answerTo(c, { type: "deleteWorkItem", id: workItem.id, stamp: loss.stamp, force: false, running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect([existsSync(join(store, "manifest.json")), Object.keys(filesOf(join(store, "files"), [])).sort()]).toEqual([true, [".env", "README.md", "link", "staged.txt", "untracked.sh"]]);
  });

  it("gives a store whose manifest names a listed work item's id and another worktree to no work item: the work item is not archived, its loss names no store, its plan says the store stands and offers the kept folder alone, its delete leaves the store, no creation takes the store's folder's path, and the log names the store", async () => {
    const made = repositoryWithSetup();
    const said = logged();
    const { daemon: d, c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    await d.close();
    const store = join(runDir, "archives", String(workItem.id));
    // The daemon set `repositories.json` aside, as it does with one it cannot read, so the ids start again at 1.
    renameSync(join(runDir, "repositories.json"), join(runDir, "repositories.json.aside"));
    /** A daemon over the run folder, once it has read the stores: a creation waits behind that read, so its answer comes after it. */
    const started = async (title: string, requestId: number) => {
      const { daemon: started, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
      const sc = await client(url);
      await sc.message("ready");
      sc.send({ type: "createWorkItem", requestId, repo: made.repo, title, cols: 80, rows: 24 });
      return { daemon: started, url, c: sc, created: (await sc.message("workItemCreated", (m) => m.requestId === requestId)).workItem };
    };
    const first = await started("Another name", 710);
    expect([first.created.id, first.created.folderRemoved, first.created.archivedAt]).toEqual([workItem.id, null, null]);
    await first.daemon.close();
    const again = await started(workItem.title, 711);
    expect(again.created.worktree).toBe(`${workItem.worktree}-2`);
    const ready = await (await client(again.url)).message("ready");
    expect(ready.workItems.find((w) => w.id === workItem.id)).toMatchObject({ title: "Another name", archivedAt: null, folderRemoved: null });
    expect(ready.archived).toEqual([]);
    const other = await archivePlanOf(again.c, workItem.id);
    expect([other.linked, other.removable]).toEqual([true, `${store} holds an archive of no work item Owlery lists, so the archive keeps the folder.`]);
    const loss = await lossOf(again.c, workItem.id);
    expect(loss.archive).toBeNull();
    expect(await answerTo(again.c, { type: "deleteWorkItem", id: workItem.id, stamp: loss.stamp, force: false, running: { panes: ready.sessions.filter((s) => s.alive && s.workItemId === workItem.id).map((s) => s.id), headless: [] } })).toMatchObject({ type: "done" });
    expect([existsSync(join(store, "manifest.json")), Object.keys(filesOf(join(store, "files"), [])).sort()]).toEqual([true, [".env", "README.md", "link", "staged.txt", "untracked.sh"]]);
    expect(said.filter((line) => line.includes(store))).toEqual([`the archive's store ${store} belongs to no work item the daemon lists, so it was left as it is`, `the archive's store ${store} belongs to no work item the daemon lists, so it was left as it is`]);
  });

  it("gives a store whose manifest names a listed work item's id and worktree and another repository to no work item: the archived work item is listed with no folder removed, and the log names the store", async () => {
    const made = repositoryWithSetup();
    const said = logged();
    const { daemon: d, c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    await d.close();
    const store = join(runDir, "archives", String(workItem.id));
    const manifest = join(store, "manifest.json");
    writeFileSync(manifest, JSON.stringify({ ...(JSON.parse(readFileSync(manifest, "utf8")) as object), repo: join(made.base, "another") }));
    const later = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const lc = await client(later.url);
    await lc.message("ready");
    // The daemon listens once it has read the stores, so its log names the store it leaves before any client's hello.
    expect(said.filter((line) => line.includes(store))).toEqual([`the archive's store ${store} belongs to no work item the daemon lists, so it was left as it is`]);
    expect((await (await client(later.url)).message("ready")).archived.find((w) => w.id === workItem.id)).toMatchObject({ archivedAt: expect.any(Number), folderRemoved: null });
    expect(await answerTo(lc, { type: "planRestore", id: workItem.id })).toMatchObject({ type: "error", message: `No archive removed the folder of work item ${String(workItem.id)}.` });
  });

  it("lists, after its start, a work item whose store stands as archived with its folder removed, whatever an earlier build wrote, and restores it at a request with no stamp and no command, as a window of an earlier build sends, running no command and recording why", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, runDir, workItem } = await withWorkItem(made, { now: () => 55 }, null);
    withWork(workItem.worktree);
    const atArchive = [filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)];
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    await d.close();
    // A daemon of an earlier build restored it: it cleared the archive and dropped what it did not know.
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { archivedAt: number | null }[] }[] };
    for (const item of stored.repositories[0]!.workItems) item.archivedAt = null;
    writeFileSync(file, JSON.stringify(stored));
    const later = await daemon({ runDir, worktreesRoot: made.root, setupCommandFor, now: () => 66 });
    const lc = await client(later.url);
    // The daemon listens once it has read the stores, so its answer to the hello lists the work item with its folder removed.
    const listed = (await lc.message("ready")).archived.find((w) => w.id === workItem.id);
    expect(listed).toMatchObject({ archivedAt: 55, folderRemoved: 55 });
    expect(await answerTo(lc, { type: "restoreWorkItem", id: workItem.id })).toMatchObject({ type: "done" });
    const restored = await lc.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id));
    expect(restored.workItems.find((w) => w.id === workItem.id)).toMatchObject({ folderRemoved: null, setup: { state: "failed", command: "echo ran >> setup-runs.txt", failure: "The setup's command changed after the setup was shown, so no command ran." } });
    expect([filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)]).toEqual(atArchive);
  });

  it("listens before it ends a removal its predecessor's end cut, and ends it once it listens, in its queue of changes", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, runDir, workItem } = await withWorkItem(made, {}, null);
    withWork(workItem.worktree);
    const path = process.env.PATH ?? "";
    const bin = join(made.root, "holding-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // Git removes part of the folder and refuses, which leaves the store as an end of the daemon during the removal leaves it.
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then rm -f '${join(workItem.worktree, "README.md")}'; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: NONE_RUNNING, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error" });
    await d.close();
    // The next daemon's git holds the removal until the case lets it go, for ten seconds at most, as the removal of a folder that holds its dependencies takes its time.
    const release = join(made.root, "release");
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then i=0; while [ ! -f '${release}' ] && [ $i -lt 200 ]; do sleep 0.05; i=$((i+1)); done; fi\nPATH='${path}' exec git "$@"`);
    const later = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const lc = await client(later.url);
    const listed = (await lc.message("ready")).archived.find((w) => w.id === workItem.id);
    expect([listed?.folderRemoved, existsSync(workItem.worktree)]).toEqual([expect.any(Number), true]);
    writeFileSync(release, "");
    await lc.until(() => (existsSync(workItem.worktree) ? undefined : true));
    expect(git(made.repo, "worktree", "list", "--porcelain")).not.toContain(workItem.worktree);
  });
});

describe("the issue an archive that removes the folder keeps in its store (#1706)", () => {
  it("writes into the manifest the issue the worktree names at the archive, from an `issue.md` no commit holds, and null where the `issue.md` does not read (A3, A4)", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem } = await withWorkItem(made, { commitPollMs: 60_000 }, null);
    const manifestIssue = (): unknown => (JSON.parse(readFileSync(join(runDir, "archives", String(workItem.id), "manifest.json"), "utf8")) as { issue?: unknown }).issue;
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), issueText(7));
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    expect(manifestIssue()).toEqual(issueNamed(7));
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: (await restorePlanOf(c, workItem.id)).stamp, setupCommand: null })).toMatchObject({ type: "done" });
    writeFileSync(join(withDirectory(workItem), ISSUE_FILE), "no record\n");
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "done" });
    expect(manifestIssue()).toBeNull();
  });

  it("lists the issue the store names where git removed part of the folder and the archive says so, though no read listed it before (A3)", async () => {
    const made = repositoryWithSetup();
    const { c, workItem } = await withWorkItem(made, { commitPollMs: 60_000 }, null);
    const directory = withDirectory(workItem);
    writeFileSync(join(directory, ISSUE_FILE), issueText(7));
    const path = process.env.PATH ?? "";
    const bin = join(made.root, "refusing-bin");
    mkdirSync(bin);
    cleanups.push(() => {
      process.env.PATH = path;
    });
    // A git whose removal of a worktree takes the work item's directory and then refuses.
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then rm -rf '${directory}'; echo 'fatal: refused by the stand-in' >&2; exit 1; fi\nPATH='${path}' exec git "$@"`);
    process.env.PATH = `${bin}:${path}`;
    expect(await archiveRemoving(c, workItem.id)).toMatchObject({ type: "error", message: expect.stringContaining("Git removed the folder in part") });
    const archived = await c.message("inbox", (m) => m.archived.some((w) => w.id === workItem.id));
    expect(itemOf(archived, workItem.id)?.issue).toEqual(issueNamed(7));
  });
});

describe("the ports a work item holds across an archive", () => {
  it("gives no block at the daemon's start to a work item whose folder an archive removed, and takes back one a daemon of an earlier build gave it", async () => {
    const made = repositoryPrintingPorts();
    const { daemon: d, c, url, runDir, workItem } = await withWorkItem(made, {}, null);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: await runningOf(url, workItem.id), removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    await d.close();
    /** The archived work item as a daemon started over the run folder lists it at its hello. */
    const atStart = async () => {
      const later = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
      const listed = (await (await client(later.url)).message("ready")).archived.find((w) => w.id === workItem.id);
      await later.daemon.close();
      return listed;
    };
    expect(await atStart()).toMatchObject({ folderRemoved: expect.any(Number), ports: null });
    // A daemon of an earlier build gave it a block at its start, as one that reads no store does.
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; ports: WorkItemPorts | null }[] }[] };
    for (const item of stored.repositories[0]!.workItems) if (item.id === workItem.id) item.ports = FIRST_BLOCK;
    writeFileSync(file, JSON.stringify(stored));
    expect(await atStart()).toMatchObject({ folderRemoved: expect.any(Number), ports: null });
  });
});
