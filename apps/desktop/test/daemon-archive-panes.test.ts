// layer: pty
// The archive that removes a work item's folder and its restore, where a
// case reads a pane (`src/daemon/daemon-archive.ts`): the restore whose setup
// pane runs and ends, a refused archive that leaves the work item's pane
// running, two restores at once that start one setup pane, the pane that runs on while
// an archive waits for what Owlery does in the worktree, and the block a
// restore's setup pane is started with or without. Each case reads a pane's
// output, its exit, its start or that it still runs, so it needs this layer;
// the cases of the archive with no pane stand in `daemon-archive.test.ts`,
// and the refusals the archive and the restore decide from what they read
// (`src/daemon/archive-delete.ts`) are called in `archive-delete.test.ts`.
// Every daemon runs on the fake adapter, on a temporary repository it is
// sent over its WebSocket, and no case starts an agent.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ARCHIVE_CHANGED } from "../src/daemon/archive-delete";
import { readSetup } from "../src/daemon/worktree-setup";
import { noBlockSaid } from "../src/daemon/worktree-ports";
import { git } from "./repositories";
import { FIRST_BLOCK, PORTS_FREE, SECOND_BLOCK, approveSetup, client, daemon, logged, sentBehind } from "./daemon-run";
import { deaf, heldHook, paneSaid, panesOf, silent, withWorkItem } from "./daemon-work-items-cases";
import { PRINTS_PORTS, answerTo, archivePlanOf, filesOf, gitSays, repositoryPrintingPorts, repositoryWithSetup, restorePlanOf, runningOf, setupCommandFor, withPorts, withWork } from "./daemon-archive-cases";

describe("the archive that removes a work item's folder and its restore", () => {
  it("archives over the daemon's WebSocket with the folder removed and the work kept in the run folder, and restores it with the command shown: each file with its bytes, its mode and its link, `git status` and `git diff --cached` as at the archive, and the setup run once", async () => {
    const made = repositoryWithSetup();
    const { c, runDir, workItem, session } = await withWorkItem(made, { now: () => 4321, setupCommandFor });
    await approveSetup(c, "echo ran >> setup-runs.txt");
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

  it("refuses an archive that removes the folder whose stamp is not the plan's, with the pane running and nothing changed, and a restore whose plan is blocked, with the folder as it stood", async () => {
    const made = repositoryWithSetup();
    const { c, url, workItem, session } = await withWorkItem(made, { setupCommandFor });
    await approveSetup(c, "echo ran >> setup-runs.txt");
    withWork(workItem.worktree);
    const plan = await archivePlanOf(c, workItem.id);
    const running = { panes: [session.id], headless: [] };
    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: "another", keep: [] } })).toMatchObject({ type: "error", message: "What the archive keeps has changed since you read it. Read it again." });
    const ready = await (await client(url)).message("ready");
    expect([ready.workItems.map((w) => w.id), ready.archived, ready.sessions.map((s) => [s.id, s.alive]), existsSync(workItem.worktree)]).toEqual([[workItem.id], [], [[session.id, true]], true]);

    expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running, removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
    mkdirSync(workItem.worktree);
    const blocked = await restorePlanOf(c, workItem.id);
    expect(blocked.blocked).toBe(`${workItem.worktree} holds a file or folder now, so the worktree cannot come back there.`);
    expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: blocked.stamp })).toMatchObject({ type: "error", message: `${workItem.worktree} holds a file or folder now, so the worktree cannot come back there.` });
    expect(readdirSync(workItem.worktree)).toEqual([]);
    const still = await (await client(url)).message("ready");
    expect(still.archived.map((w) => [w.id, w.folderRemoved !== null])).toEqual([[workItem.id, true]]);
  });

  it("restores once at two restores sent at once: one answer starts the setup, the other is done, and the setup runs once", async () => {
    const made = repositoryWithSetup();
    const { c, workItem, session } = await withWorkItem(made, { setupCommandFor });
    await approveSetup(c, "echo ran >> setup-runs.txt");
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
});

describe("the archive that removes the folder, while Owlery works there", () => {
  it("lets a pane run on while the archive waits for the person's push under way, and refuses the archive where a file came to stand there meanwhile (#2198, round 3 finding 1)", async () => {
    const made = repositoryWithSetup();
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made);
    git(made.repo, "init", "--quiet", "--bare", join(made.base, "remote.git"));
    git(made.repo, "remote", "add", "origin", join(made.base, "remote.git"));
    const hook = heldHook(made, "pre-push");
    c.send({ type: "pushWorkItem", requestId: 1, workItemId: workItem.id });
    await hook.reached();
    const { stamp } = await archivePlanOf(c, workItem.id);
    expect(await sentBehind(d, c, workItem.worktree, { type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp, keep: [] } })).toBe("waits");
    expect(await panesOf(url)).toEqual([[session.id, true]]);
    writeFileSync(join(workItem.worktree, "meanwhile.txt"), "written while the archive waited\n");
    hook.ends(0);
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: ARCHIVE_CHANGED });
    expect([await panesOf(url), existsSync(workItem.worktree)]).toEqual([[[session.id, true]], true]);
  });

  it("waits, once the archive ended the sessions, for what began in the worktree while they ended, and removes nothing where that wrote a file the person did not read of (#2198 S9)", async () => {
    const { daemon: d, c, url, workItem, session } = await withWorkItem(repositoryWithSetup(), { endWaitMs: 60_000, commandFor: deaf });
    await paneSaid(c, session.id, "deaf");
    const { stamp } = await archivePlanOf(c, workItem.id);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] }, removeFolder: { stamp, keep: [] } });
    await paneSaid(c, session.id, "hung up");
    // The work of a chain's stage that ends as its session does: it takes the turn while the pane still ends.
    let ends = (): void => {};
    void d["parts"].word.inWorktree(workItem.worktree, async () => {
      await new Promise<void>((resolve) => { ends = resolve; });
      writeFileSync(join(workItem.worktree, "written-as-it-ended.txt"), "late\n");
    });
    expect(await sentBehind(d, c, workItem.worktree, { type: "input", requestId: 1, id: session.id, data: "go\ngo\n" })).toBe("waits");
    expect([await panesOf(url), existsSync(workItem.worktree)]).toEqual([[[session.id, false]], true]);
    ends();
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: ARCHIVE_CHANGED });
    expect(existsSync(join(workItem.worktree, "written-as-it-ended.txt"))).toBe(true);
  });
});

describe("the ports a work item holds across an archive", () => {
  it("frees the block of a work item whose folder an archive removes, which a creation then takes; gives the restore a block before its setup, whose pane receives it; and keeps the block of a work item archived with its folder kept", async () => {
    const made = repositoryPrintingPorts();
    const { c, url, workItem } = await withWorkItem(made, { setupCommandFor: withPorts });
    await approveSetup(c, PRINTS_PORTS);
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

  it("restores a work item holding no block where every block is held, says so in the daemon's log, and gives it a block at the next start where one is free", async () => {
    const made = repositoryPrintingPorts();
    const said = logged();
    const pool = { first: 41000, last: 41000 };
    const { daemon: d, c, url, runDir, workItem } = await withWorkItem(made, { setupCommandFor: withPorts, ports: { ...PORTS_FREE, pool } });
    await approveSetup(c, PRINTS_PORTS);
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
