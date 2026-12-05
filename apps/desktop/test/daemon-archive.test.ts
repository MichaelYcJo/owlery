// layer: pty
// The archive and the restore of a work item as the daemon runs them
// (`src/daemon/daemon-archive.ts`): an archive that removes the folder and
// keeps the work in the run folder, the restore that puts the folder back
// and runs the setup again, the refusals that keep either from losing work,
// the path a removed folder keeps, the delete and the repository's removal
// of a work item whose folder an archive removed, the stores a daemon finds
// at its start and the removal it ends once it listens, and the ports a work
// item holds across an archive, a restore with no free block among them.
// Every daemon runs on the fake adapter, on a temporary repository
// it is sent over its WebSocket, and no case starts an agent. The archive
// that keeps the folder stands in `daemon-work-items-archive.test.ts`.
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, renameSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { readSetup } from "../src/daemon/worktree-setup";
import { noBlockSaid, portsEnv } from "../src/daemon/worktree-ports";
import type { WorkItemPorts } from "../src/shared/protocol-work-item";
import { git } from "./repositories";
import { FIRST_BLOCK, NONE_RUNNING, PORTS_FREE, SECOND_BLOCK, cleanups, client, daemon, logged, withDirectory } from "./daemon-run";
import { standIn } from "./stand-ins";
import { lossOf, repository, silent, withWorkItem } from "./daemon-work-items-cases";

/** The app's setup command, with `/bin/sh` in place of the person's login shell. */
const setupCommandFor = (command: string, id: number) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id) } });

/** A temporary repository that ignores `.env` and `node_modules/`, whose `.worktreesetup` appends a line to `setup-runs.txt`. */
function repositoryWithSetup() {
  const made = repository();
  writeFileSync(join(made.repo, ".gitignore"), ".env\nnode_modules/\n");
  writeFileSync(join(made.repo, "gone.txt"), "deleted at the archive\n");
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  writeFileSync(join(made.repo, ".worktreesetup"), "echo ran >> setup-runs.txt");
  return made;
}

/** Gives the worktree one commit, one changed file, one staged change, one untracked executable and link, `.env` and an ignored folder. */
function withWork(worktree: string): void {
  const at = (path: string) => join(worktree, path);
  writeFileSync(at("committed.txt"), "committed\n");
  git(worktree, "add", "committed.txt");
  git(worktree, "commit", "--quiet", "-m", "work");
  writeFileSync(at("README.md"), "changed\r\nnot staged\r\n");
  writeFileSync(at("staged.txt"), "staged\n");
  git(worktree, "add", "staged.txt");
  unlinkSync(at("gone.txt"));
  writeFileSync(at("untracked.sh"), "#!/bin/sh\n", { mode: 0o755 });
  symlinkSync("README.md", at("link"));
  writeFileSync(at(".env"), "KEY=work\n");
  mkdirSync(at("node_modules/dep"), { recursive: true });
  writeFileSync(at("node_modules/dep/index.js"), "dependency\n");
}

/** Each path of a folder but its `.git` and those `skip` names, with its mode and bytes or its link's target. */
function filesOf(folder: string, skip: readonly string[]): Record<string, string> {
  const found: Record<string, string> = {};
  const walk = (relative: string): void => {
    for (const name of readdirSync(join(folder, relative))) {
      const path = relative === "" ? name : `${relative}/${name}`;
      if (path === ".git" || skip.includes(path)) continue;
      const stats = lstatSync(join(folder, path));
      if (stats.isSymbolicLink()) found[path] = `link ${readlinkSync(join(folder, path))}`;
      else if (stats.isDirectory()) walk(path);
      else found[path] = `${(stats.mode & 0o777).toString(8)} ${createHash("sha1").update(readFileSync(join(folder, path))).digest("hex")}`;
    }
  };
  walk("");
  return found;
}

/** What git says of a worktree: its status, its staged diff and its head. */
const gitSays = (worktree: string) => [git(worktree, "status", "--porcelain=v1", "-z", "--untracked-files=all"), git(worktree, "diff", "--cached"), git(worktree, "rev-parse", "HEAD")];

type Client = Awaited<ReturnType<typeof client>>;
let asked = 500;
/** Asks the daemon for the plan of an archive that removes the work item's folder. */
async function archivePlanOf(c: Client, id: number) {
  const requestId = asked++;
  c.send({ type: "planArchive", requestId, id });
  return c.message("archivePlan", (m) => m.requestId === requestId);
}
/** Asks the daemon for the plan of a restore of the work item. */
async function restorePlanOf(c: Client, id: number) {
  const requestId = asked++;
  c.send({ type: "planRestore", requestId, id });
  return c.message("restorePlan", (m) => m.requestId === requestId);
}
/** Sends a request and gives the daemon's answer to it: `done`, `started` or `error`. */
async function answerTo(c: Client, message: { type: string; [key: string]: unknown }) {
  const requestId = asked++;
  c.send({ ...message, requestId });
  return c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "started" || m.type === "error") && m.requestId === requestId));
}

describe("the archive that removes a work item's folder and its restore", () => {
  it("archives over the daemon's WebSocket with the folder removed and the work kept in the run folder, and restores it with the command shown: each file with its bytes, its mode and its link, `git status` and `git diff --cached` as at the archive, and the setup run once", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem, session } = await withWorkItem(made, { now: () => 4321, setupCommandFor });
    withWork(workItem.worktree);
    const atArchive = [filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)];

    const plan = await archivePlanOf(c, workItem.id);
    expect(plan).toMatchObject({ id: workItem.id, linked: true, removable: null, kept: { changed: 2, deleted: 1, staged: 1, untracked: 2, ignored: 1 }, leftOut: [{ path: "node_modules/" }], leftOutCount: 1, chain: false });
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const archived = await c.message("inbox", (m) => m.archived.some((w) => w.id === workItem.id));
    expect(archived.archived.find((w) => w.id === workItem.id)).toMatchObject({ archivedAt: 4321, folderRemoved: 4321 });
    expect(archived.workItems.some((w) => w.id === workItem.id)).toBe(false);
    expect([existsSync(workItem.worktree), git(made.repo, "worktree", "list", "--porcelain").includes(workItem.worktree)]).toEqual([false, false]);
    expect(git(made.repo, "rev-parse", String(workItem.branch)).trim()).toBe(String(atArchive[3]).trim());
    expect(existsSync(join(runDir, "archives", String(workItem.id), "manifest.json"))).toBe(true);

    const restore = await restorePlanOf(c, workItem.id);
    expect(restore).toMatchObject({ folder: workItem.worktree, blocked: null, moved: null, kept: { changed: 2, deleted: 1, staged: 1, untracked: 2, ignored: 1 }, setupCommand: "echo ran >> setup-runs.txt", includes: false });
    c.messages.length = 0;
    const started = await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: (await readSetup(made.repo)).command, cols: 80, rows: 24 });
    expect(started).toMatchObject({ type: "started", session: { kind: "shell", workItemId: workItem.id } });
    const paneId = started.type === "started" ? started.session.id : -1;
    const ended = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id && w.setup?.paneId === paneId && w.setup.state !== "running"));
    expect(ended.workItems.find((w) => w.id === workItem.id)).toMatchObject({ archivedAt: null, folderRemoved: null, setup: { state: "succeeded", command: "echo ran >> setup-runs.txt" } });
    expect(readFileSync(join(workItem.worktree, "setup-runs.txt"), "utf8")).toBe("ran\n");
    // The file the setup wrote is the one entry of the status the archive did not see.
    const [status, ...rest] = gitSays(workItem.worktree);
    expect([filesOf(workItem.worktree, ["node_modules", "setup-runs.txt"]), String(status).split("\0").filter((entry) => entry !== "?? setup-runs.txt").join("\0"), ...rest]).toEqual(atArchive);
    expect(existsSync(join(runDir, "archives", String(workItem.id)))).toBe(false);
  });

  it("refuses an archive that removes the folder, with nothing ended and nothing changed, where its stamp is not the plan's, where it keeps a folder the plan does not leave out, and where the folder cannot be removed; and a restore whose stamp is not the plan's, or that names none where the branch moved", async () => {
    const made = repositoryWithSetup();
    const { c, url, workItem, session } = await withWorkItem(made, { setupCommandFor });
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    const running = { panes: [session.id], headless: [] };
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: "another", keep: [] } })).toMatchObject({ type: "error", message: "What the archive keeps has changed since you read it. Read it again." });
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: plan.stamp, keep: ["src/"] } })).toMatchObject({ type: "error", message: "src/ is no ignored folder the archive leaves out." });
    git(made.repo, "worktree", "lock", workItem.worktree);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: `The worktree ${workItem.worktree} is locked, so git does not remove it.` });
    expect((await archivePlanOf(c, workItem.id)).removable).toBe(`The worktree ${workItem.worktree} is locked, so git does not remove it.`);
    git(made.repo, "worktree", "unlock", workItem.worktree);
    const ready = await (await client(url)).message("ready");
    expect([ready.workItems.map((w) => w.id), ready.archived, ready.sessions.map((s) => [s.id, s.alive]), existsSync(workItem.worktree)]).toEqual([[workItem.id], [], [[session.id, true]], true]);

    const again = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: again.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const restore = await restorePlanOf(c, workItem.id);
    git(made.repo, "branch", "--force", String(workItem.branch), "main");
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp })).toMatchObject({ type: "error", message: "What the restore puts back has changed since you read it. Read it again." });
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id })).toMatchObject({ type: "error", message: "What the restore puts back has changed since you read it. Read it again." });
    mkdirSync(workItem.worktree);
    const blocked = await restorePlanOf(c, workItem.id);
    expect(blocked.blocked).toBe(`${workItem.worktree} holds a file or folder now, so the worktree cannot come back there.`);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: blocked.stamp })).toMatchObject({ type: "error", message: `${workItem.worktree} holds a file or folder now, so the worktree cannot come back there.` });
    expect(readdirSync(workItem.worktree)).toEqual([]);
    const still = await (await client(url)).message("ready");
    expect(still.archived.map((w) => [w.id, w.folderRemoved !== null])).toEqual([[workItem.id, true]]);
  });

  it("leaves a work item as it was, its block held, where git refuses the removal and removed nothing, and archives with its folder removed and its block freed one whose folder git removed in part, saying so, and restores it whole with a block", async () => {
    const made = repositoryWithSetup();
    const { c, url, workItem, session } = await withWorkItem(made);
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
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error", message: "fatal: refused by the stand-in" });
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
  });

  it("names a running chain in the plan, refuses an archive that does not say the person was told of it with nothing ended, and archives with it", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, url, workItem } = await withWorkItem(made, { roleAdapter: fakeAdapter({ delayMs: 60_000 }) });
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
    const { c, workItem, session } = await withWorkItem(made);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    expect(existsSync(workItem.worktree)).toBe(false);
    c.send({ type: "createWorkItem", requestId: 700, repo: made.repo, title: workItem.title, kind: "shell", cols: 80, rows: 24 });
    const created = (await c.message("workItemCreated", (m) => m.requestId === 700)).workItem;
    expect(created.worktree).toBe(`${workItem.worktree}-2`);
  });

  it("restores once at two restores sent at once: one answer starts the setup, the other is done, and the setup runs once", async () => {
    const made = repositoryWithSetup();
    const { c, workItem, session } = await withWorkItem(made, { setupCommandFor });
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const restore = await restorePlanOf(c, workItem.id);
    const asked = { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: restore.setupCommand, cols: 80, rows: 24 };
    const answers = await Promise.all([answerTo(c, asked), answerTo(c, asked)]);
    expect(answers.map((answer) => answer.type)).toEqual(["started", "done"]);
    const paneId = answers[0]?.type === "started" ? answers[0].session.id : -1;
    const ended = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id && w.setup?.paneId === paneId && w.setup.state !== "running"));
    expect(ended.workItems.find((w) => w.id === workItem.id)?.setup).toMatchObject({ state: "succeeded" });
    expect(readFileSync(join(workItem.worktree, "setup-runs.txt"), "utf8")).toBe("ran\n");
  });

  it("names in a delete's loss each file and commit the store of a removed folder keeps and the store's folder, refuses the delete without the force, and a forced delete removes the store and the branch Owlery made and no other ref, after which a creation takes the folder's path", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem, session } = await withWorkItem(made);
    withWork(workItem.worktree);
    git(made.repo, "branch", "keeper", "main");
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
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

    c.send({ type: "createWorkItem", requestId: 702, repo: made.repo, title: workItem.title, kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 702)).workItem.worktree).toBe(workItem.worktree);
  });

  it("leaves the store of a removed folder on disk at a repository's removal without its delete choice, and the loss the dialog reads names the store's folder", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem, session } = await withWorkItem(made);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const store = join(runDir, "archives", String(workItem.id));
    expect((await lossOf(c, workItem.id)).archive).toBe(store);
    expect(await answerTo(c, { type: "removeRepository", id: workItem.repoId, workItems: [workItem.id], running: NONE_RUNNING })).toMatchObject({ type: "done" });
    expect([existsSync(join(store, "manifest.json")), filesOf(join(store, "files"), [])]).toEqual([true, { ".env": expect.any(String), "README.md": expect.any(String), link: "link README.md", "staged.txt": expect.any(String), "untracked.sh": expect.any(String) }]);
  });

  it("names in the loss of a work item whose repository git reads nothing in the store's folder, which its delete leaves on disk with every file", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem, session } = await withWorkItem(made);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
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
    const { daemon: d, c, runDir, workItem, session } = await withWorkItem(made);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    await d.close();
    const store = join(runDir, "archives", String(workItem.id));
    // The daemon set `repositories.json` aside, as it does with one it cannot read, so the ids start again at 1.
    renameSync(join(runDir, "repositories.json"), join(runDir, "repositories.json.aside"));
    /** A daemon over the run folder, once it has read the stores: a creation waits behind that read, so its answer comes after it. */
    const started = async (title: string, requestId: number) => {
      const { daemon: started, url } = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
      const sc = await client(url);
      await sc.message("ready");
      sc.send({ type: "createWorkItem", requestId, repo: made.repo, title, kind: "shell", cols: 80, rows: 24 });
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
    const { daemon: d, c, runDir, workItem, session } = await withWorkItem(made);
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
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
    const { daemon: d, c, runDir, workItem, session } = await withWorkItem(made, { now: () => 55 });
    withWork(workItem.worktree);
    const atArchive = [filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)];
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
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
    expect(restored.workItems.find((w) => w.id === workItem.id)).toMatchObject({ folderRemoved: null, setup: { state: "failed", command: "echo ran >> setup-runs.txt", failure: ".worktreesetup changed after the setup was shown, so no command ran." } });
    expect([filesOf(workItem.worktree, ["node_modules"]), ...gitSays(workItem.worktree)]).toEqual(atArchive);
  });

  it("listens before it ends a removal its predecessor's end cut, and ends it once it listens, in its queue of changes", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, runDir, workItem, session } = await withWorkItem(made);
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
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "error" });
    await d.close();
    // The next daemon's git holds the removal until the case lets it go, for ten seconds at most, as the removal of a folder that holds its dependencies takes its time.
    const release = join(made.root, "release");
    standIn(join(bin, "git"), `if [ "$1" = worktree ] && [ "$2" = remove ]; then i=0; while [ ! -f '${release}' ] && [ $i -lt 200 ]; do sleep 0.05; i=$((i+1)); done; fi\nPATH='${path}' exec git "$@"`);
    const later = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent });
    const lc = await client(later.url);
    const listed = (await lc.message("ready")).archived.find((w) => w.id === workItem.id);
    expect([listed?.folderRemoved, existsSync(workItem.worktree)]).toEqual([expect.any(Number), true]);
    writeFileSync(release, "");
    await lc.until(() => (existsSync(workItem.worktree) ? undefined : true), 15_000);
    expect(git(made.repo, "worktree", "list", "--porcelain")).not.toContain(workItem.worktree);
  });
});

describe("the ports a work item holds across an archive", () => {
  /** A setup that prints the block its pane's environment holds, and writes nothing into the worktree. */
  const PRINTS_PORTS = 'echo "ports=$OWLERY_PORT/$OWLERY_PORT_COUNT/$PORT"';
  /** The app's setup command with the work item's block in its environment, with `/bin/sh` in place of the person's login shell. */
  const withPorts = (command: string, id: number, ports: WorkItemPorts | null) => ({ command: "/bin/sh", args: ["-c", command], env: { OWLERY_PANE_ID: String(id), ...portsEnv(ports) } });
  /** A temporary repository whose `.worktreesetup` prints the block. */
  function repositoryPrintingPorts() {
    const made = repository();
    writeFileSync(join(made.repo, ".worktreesetup"), PRINTS_PORTS);
    return made;
  }
  /** The ids of the panes of a work item whose process runs, as an archive names them. */
  const runningOf = async (url: string, id: number) => ({ panes: (await (await client(url)).message("ready")).sessions.filter((s) => s.alive && s.workItemId === id).map((s) => s.id), headless: [] });

  it("frees the block of a work item whose folder an archive removes, which a creation then takes; gives the restore a block before its setup, whose pane receives it; and keeps the block of a work item archived with its folder kept", async () => {
    const made = repositoryPrintingPorts();
    const { c, url, workItem } = await withWorkItem(made, { setupCommandFor: withPorts });
    expect(workItem.ports).toEqual(FIRST_BLOCK);
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: await runningOf(url, workItem.id), removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    const archived = await c.message("inbox", (m) => m.archived.some((w) => w.id === workItem.id));
    expect(archived.archived.find((w) => w.id === workItem.id)).toMatchObject({ folderRemoved: expect.any(Number), ports: null });
    // The freed block is the first of the pool, so the next creation takes it.
    c.send({ type: "createWorkItem", requestId: 720, repo: made.repo, title: "Second name", kind: "shell", cols: 80, rows: 24 });
    const second = (await c.message("workItemCreated", (m) => m.requestId === 720)).workItem;
    expect(second.ports).toEqual(FIRST_BLOCK);

    const restore = await restorePlanOf(c, workItem.id);
    // The lists before the restore list the work item with the block it held before the archive.
    c.messages.length = 0;
    const started = await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: PRINTS_PORTS, cols: 80, rows: 24 });
    expect(started).toMatchObject({ type: "started", session: { workItemId: workItem.id } });
    const paneId = started.type === "started" ? started.session.id : -1;
    await c.until(() => (c.messages.some((m) => m.type === "output" && m.id === paneId && m.data.includes("ports=41010/10/41010")) ? true : undefined));
    const restored = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id));
    expect(restored.workItems.find((w) => w.id === workItem.id)?.ports).toEqual(SECOND_BLOCK);

    expect(await answerTo(c, { type: "archiveWorkItem", id: second.id, running: await runningOf(url, second.id) })).toMatchObject({ type: "done" });
    const kept = await c.message("inbox", (m) => m.archived.some((w) => w.id === second.id));
    expect(kept.archived.find((w) => w.id === second.id)).toMatchObject({ folderRemoved: null, ports: FIRST_BLOCK });
  });

  it("gives no block at the daemon's start to a work item whose folder an archive removed, and takes back one a daemon of an earlier build gave it", async () => {
    const made = repositoryPrintingPorts();
    const { daemon: d, c, url, runDir, workItem } = await withWorkItem(made);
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

  it("restores a work item holding no block where every block is held, says so in the daemon's log, and gives it a block at the next start where one is free", async () => {
    const made = repositoryPrintingPorts();
    const said = logged();
    const pool = { first: 41000, last: 41000 };
    const { daemon: d, c, url, runDir, workItem } = await withWorkItem(made, { setupCommandFor: withPorts, ports: { ...PORTS_FREE, pool } });
    const plan = await archivePlanOf(c, workItem.id);
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: await runningOf(url, workItem.id), removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    // A second work item takes the one block the archive freed.
    c.send({ type: "createWorkItem", requestId: 730, repo: made.repo, title: "Second name", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 730)).workItem.ports).toEqual(FIRST_BLOCK);
    const restore = await restorePlanOf(c, workItem.id);
    c.messages.length = 0;
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: PRINTS_PORTS, cols: 80, rows: 24 })).toMatchObject({ type: "started" });
    const restored = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id));
    expect(restored.workItems.find((w) => w.id === workItem.id)).toMatchObject({ archivedAt: null, ports: null });
    expect(said).toContain(noBlockSaid(workItem.id, pool));
    await d.close();
    const again = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ports: { ...PORTS_FREE, pool: { first: 41000, last: 41010 } } });
    expect((await (await client(again.url)).message("ready")).workItems.find((w) => w.id === workItem.id)?.ports).toEqual(SECOND_BLOCK);
  });
});
