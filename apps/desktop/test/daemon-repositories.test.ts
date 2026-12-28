// layer: daemon
// The daemon's repositories (`src/daemon/daemon-repositories.ts`): adding,
// naming, hiding and removing one, the base and the icon a person sets on
// it, and what a removal ends of its work items' headless sessions. Each
// creation the daemon makes names no kind of pane, so no case starts one:
// the removals that meet a running pane, and the delete of the work items
// from disk, stand in `daemon-repositories-panes.test.ts`. Every daemon runs
// on the fake adapter, on a temporary repository, and no case starts an
// agent. The records place of a repository stands in
// `daemon-repositories-records-place.test.ts`. The settings a `setRepository`
// takes, the icon's trim and count among them, are decided in
// `src/daemon/repository-settings.ts`, whose cases are calls in
// `repository-settings.test.ts`.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { RoleAdapter } from "../src/daemon/adapters/adapter";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { MachineReader } from "../src/daemon/machine";
import { git, temporaryRepository } from "./repositories";
import { ASLEEP, FIRST_BLOCK, WORK_ITEM_FIELDS, UNSET, NO_RECORDS, NO_CHAIN, PLAIN, cleanups, daemon, client, heldGit, standingIn, runFolderWithWorkItem, onDisk, NONE_RUNNING, PROOFER, startedWith, listsRead } from "./daemon-run";

describe("repositories", () => {
  function repository(name?: string) {
    const made = temporaryRepository(name);
    cleanups.push(made.remove);
    return made;
  }

  /** A run folder whose store holds what is given, made before the daemon that reads it. */
  function runFolder(base: string, repositories: object[]): string {
    const runDir = join(base, "run");
    mkdirSync(runDir);
    writeFileSync(join(runDir, "repositories.json"), JSON.stringify(repositories));
    return runDir;
  }

  /** A work item as the store keeps one that git is never asked about: it has no base commit. */
  const stored = (id: number, fields: object = {}) => ({ id, title: `Work item ${id}`, branch: `owlery/work-item-${id}`, worktree: `/w/project/work-item-${id}`, createdAt: id, baseCommit: null, baseBranch: null, ...UNSET, ...fields });
  const storedRepository = (id: number, folder: string, fields: object = {}) => ({ id, folder, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [], ...fields });

  /** Sends a start the daemon refuses, and waits for the refusal: the daemon has then taken what the same client sent before, and each message it had sent by then has arrived. What a message asked for can still be under way. */
  let refused = 700;
  async function settled(c: Awaited<ReturnType<typeof client>>): Promise<void> {
    const requestId = refused++;
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId, workItemId: 999 });
    await c.message("error", (m) => m.requestId === requestId);
  }

  it("carries in `ready` and in an `inbox` the repository of a work item, which the work item names by its id", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    const ready = await c.message("ready");
    expect([ready.repositories, ready.workItems, ready.archived]).toEqual([[], [], []]);
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "In a repository", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    const inbox = await c.message("inbox");
    expect(inbox.repositories).toEqual([kept]);
    expect(inbox.workItems).toEqual([{ ...workItem, state: ASLEEP }]);
    expect(inbox.archived).toEqual([]);
    expect(workItem).toMatchObject({ repoId: 1, repo, repoName: "project", ...UNSET });
    const later = await (await client(url)).message("ready");
    expect(later.repositories).toEqual([kept]);
    expect(later.workItems).toEqual([{ ...workItem, state: ASLEEP }]);
    expect(later.archived).toEqual([]);
  });

  it("lists an archived work item in `archived` and not in `workItems`, each under its repository's id, folder and name, the name a person gave where one is set", async () => {
    const { base } = repository();
    const runDir = runFolder(base, [
      storedRepository(1, "/r/project", { name: "The project", workItems: [stored(1), stored(2, { archivedAt: 50 })] }),
      storedRepository(4, "/r/docs", { hidden: true, icon: "D", defaultBase: "origin/main", groups: [{ id: 3, name: "Later" }], workItems: [stored(3, { pinned: true, muted: true, groupId: 3 })] }),
    ]);
    const { url } = await daemon({ runDir });
    const c = await client(url);
    const ready = await c.message("ready");
    expect(ready.repositories).toEqual([
      { id: 1, folder: "/r/project", name: "The project", ...PLAIN, customName: "The project" },
      { id: 4, folder: "/r/docs", name: "docs", customName: null, icon: "D", defaultBase: "origin/main", hidden: true, groups: [{ id: 3, name: "Later" }], records: NO_RECORDS, chain: NO_CHAIN, accountId: null, personMerges: null, settlesReleases: false, setupApproved: null, setupOwn: { command: null, patterns: null }, readyWorktree: null },
    ]);
    expect(ready.workItems.map((w) => [w.id, w.repoId, w.repo, w.repoName, w.pinned, w.muted, w.groupId, w.archivedAt])).toEqual([
      [1, 1, "/r/project", "The project", false, false, null, null],
      [3, 4, "/r/docs", "docs", true, true, 3, null],
    ]);
    expect(ready.archived.map((w) => [w.id, w.repoId, w.repo, w.repoName, w.archivedAt])).toEqual([[2, 1, "/r/project", "The project", 50]]);
    // The daemon reads no archived work item's branch, so one it has not read since it started carries no `inspection`, no `branchHead`, no `cameBack`, no `took`, no `roles`, no `skeleton`, no `buildCommits`, no `buildTaken`, no `built`, no `buildOwed` and no `noRecords`.
    expect(Object.keys(ready.archived[0]!).sort()).toEqual(WORK_ITEM_FIELDS.filter((key) => key !== "inspection" && key !== "branchHead" && key !== "cameBack" && key !== "took" && key !== "roles" && key !== "skeleton" && key !== "workflow" && key !== "buildCommits" && key !== "buildTaken" && key !== "built" && key !== "buildOwed" && key !== "noRecords" && key !== "hotfix"));
    // An inbox carries the same lists: a change to a work item sends one.
    c.send({ type: "setWorkItem", requestId: 1, id: 1, pinned: true });
    const inbox = await c.message("inbox");
    expect([inbox.repositories, inbox.workItems, inbox.archived]).toEqual([ready.repositories, ready.workItems.map((w) => (w.id === 1 ? { ...w, pinned: true } : w)), ready.archived]);
    // The look holds the work items an inbox lists, so none that is archived.
    c.send({ type: "looked" });
    await settled(c);
    expect((await (await client(url)).message("ready")).lastLook?.workItems.map((w) => w.id)).toEqual([1, 3]);
  });

  it("adds the repository a folder is inside, with no work item, answers before the inbox that lists it, and changes nothing in the repository", async () => {
    const { repo, root, base } = repository();
    const inside = join(repo, "src", "deep");
    mkdirSync(inside, { recursive: true });
    const read = () => [git(repo, "status", "--porcelain=v1", "--ignored"), git(repo, "for-each-ref"), git(repo, "worktree", "list", "--porcelain"), readdirSync(repo, { recursive: true }).sort()];
    const before = read();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    const other = await client(url);
    await c.message("ready");
    await other.message("ready");
    c.send({ type: "addRepository", requestId: 5, folder: inside });
    const inbox = await c.message("inbox");
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox"]);
    expect(c.messages[1]).toEqual({ type: "done", requestId: 5 });
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    expect([inbox.repositories, inbox.workItems, inbox.archived]).toEqual([[kept], [], []]);
    // Every client is told, and the one that asked alone is answered.
    expect((await other.message("inbox")).repositories).toEqual([kept]);
    expect(other.messages.map((m) => m.type)).toEqual(["ready", "inbox"]);
    expect(read()).toEqual(before);
    expect(existsSync(root)).toBe(false);
    // The repository outlives the daemon.
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextRepositoryId: 2, repositories: [{ id: 1, folder: repo, workItems: [] }] });
  });

  it("keeps aside a `repositories.json` it cannot read, writes a new one beside it that gives none of the refused file's ids, and says where the file was kept in each `ready`", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    // A store of a shape this build does not read: a work item whose branch is a number.
    const refused = JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [storedRepository(1, "/r/later", { workItems: [stored(1, { branch: 7 })] })] });
    writeFileSync(join(runDir, "repositories.json"), refused, { mode: 0o600 });
    const { url } = await daemon({ runDir, worktreesRoot: root, now: () => Date.UTC(2026, 10, 26, 12, 30, 5) });
    const c = await client(url);
    const ready = await c.message("ready");
    expect([ready.repositories, ready.workItems, ready.archived]).toEqual([[], [], []]);
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const kept = join(runDir, "repositories-unread-20261126T123005Z.json");
    expect(readFileSync(kept, "utf8")).toBe(refused);
    expect(readdirSync(runDir).filter((name) => name.startsWith("repositories")).sort()).toEqual(["repositories-unread-20261126T123005Z.json", "repositories.json"]);
    // The repository takes an id no count reaches, and not the next one of the refused file, which that file gives once it is put back.
    const { repositories } = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { id: number }[] };
    expect(repositories).toMatchObject([{ folder: repo, workItems: [] }]);
    expect(repositories[0]!.id).toBeGreaterThanOrEqual(2 ** 40);
    const notice = `Owlery could not read its list of repositories, so it kept the file as ${kept} and started with none. Nothing in that file was changed.`;
    expect(ready.storeNotice).toBe(notice);
    // The notice stands while the daemon runs, a change of the store notwithstanding: a window that connects later is told too.
    expect((await (await client(url)).message("ready")).storeNotice).toBe(notice);
  });

  it("writes back the fields of `repositories.json` it does not know at a pin, in this daemon and in one started again on the file, sends no client one, keeps no file aside for one, and says nothing of one in `ready` (B1, B8)", async () => {
    const { base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const file = join(runDir, "repositories.json");
    const later = { laterField: { a: [1, null] } };
    const size = { kilobytes: 1, measuredAt: 1, ...later };
    const held = { nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 3, nextRequestId: 1, ...later, repositories: [storedRepository(1, "/r/project", { ...later, groups: [{ id: 2, name: "Later", ...later }], workItems: [stored(1, { ...later, worktreeSize: size })] })] };
    writeFileSync(file, JSON.stringify(held));
    for (const pinned of [true, false]) {
      const { daemon: running, url } = await daemon({ runDir });
      const c = await client(url);
      const ready = await c.message("ready");
      expect(ready.storeNotice).toBeUndefined();
      expect(ready.workItems.map(({ id }) => id)).toEqual([1]);
      c.send({ type: "setWorkItem", requestId: 1, id: 1, pinned });
      await c.message("inbox", (m) => m.workItems[0]?.pinned === pinned);
      await settled(c);
      expect(JSON.stringify(c.messages)).not.toContain("laterField");
      const { repositories, ...beside } = JSON.parse(readFileSync(file, "utf8")) as { repositories: { groups: object[]; workItems: object[] }[] };
      expect(beside).toMatchObject(later);
      expect(repositories).toMatchObject([{ ...later, groups: [{ id: 2, name: "Later", ...later }], workItems: [{ id: 1, pinned, ...later, worktreeSize: size }] }]);
      await running.close();
      expect(readdirSync(runDir).filter((name) => name.includes("-unread-"))).toEqual([]);
    }
  });

  it("says in one text of `ready` each file it could not read at its start, the repositories first and the accounts second, and says nothing once a later start reads the new files", async () => {
    const { base, root } = repository();
    const runDir = join(base, "run");
    mkdirSync(join(runDir, "unsaved-edits"), { recursive: true });
    const names = ["repositories", "accounts", "releases", "line-comments", "panes", "unsaved-edits/7", "unsaved-edits/9", "budgets", "limits", "stage-models", "stage-ranges", "keep-awake", "ready-worktrees", "last-look", "heavy-reads", "record-times", "agent-memory"];
    // One file of settings reads in part, and what it reads holds.
    const texts = names.map((name) => (name === "stage-models" ? JSON.stringify({ round: "sonnet", inspection: "later" }) : "{ not json"));
    names.forEach((name, at) => writeFileSync(join(runDir, `${name}.json`), texts[at]!));
    // A daemon given no reader of the machine reads no `agent-memory.json`.
    const machine: MachineReader = { read: () => ({ memoryBytes: 1, cores: 1, performanceCores: 1, load: 0, disk: null }), sizeOf: () => Promise.resolve(null), memoryOf: () => Promise.resolve(new Map()) };
    const options = { runDir, worktreesRoot: root, machine, now: () => Date.UTC(2026, 10, 26, 12, 30, 5) };
    const { daemon: first, url } = await daemon(options);
    const { storeNotice, stageModels } = await (await client(url)).message("ready");
    expect(stageModels?.stages.flatMap(({ pair, personal }) => (personal === null ? [] : [[pair.stage, personal]]))).toEqual([["round", "sonnet"]]);
    const kept = names.map((name) => join(runDir, `${name}-unread-20261126T123005Z.json`));
    const sentence = (what: string, at: number, started = "none"): string => `Owlery could not read ${what}, so it kept the file as ${kept[at]!} and started with ${started}. Nothing in that file was changed.`;
    expect(storeNotice).toBe([
      sentence("its list of repositories", 0),
      `${sentence("its list of accounts", 1, "System default alone")} A repository or a work item set to one of those accounts keeps that setting, and runs under System default until you choose another account or Owlery reads that list again.`,
      sentence("its list of releases", 2),
      sentence("its list of pending comments", 3),
      sentence("its list of the panes whose conversations can be resumed", 4),
      sentence("the unsaved edit of work item 7", 5, "no unsaved edit of it"),
      sentence("the unsaved edit of work item 9", 6, "no unsaved edit of it"),
      sentence("the budgets you set", 7),
      sentence("the limits you set for this machine", 8),
      sentence("all of the default models you set for the stages", 9, "those it could read"),
      sentence("the model ranges you set for the stages", 10),
      sentence("your choice of when to keep the Mac awake", 11, '"While an agent works"'),
      sentence("its list of the repositories that keep a worktree ready", 12),
      sentence("its note of when you last looked", 13),
      sentence("its record of the heavy decisions you read", 14, "none, so each heavy decision counts as unread"),
      sentence("the times it first read each decision and question at", 15, "none, so the age of each starts again"),
      sentence("its measurements of the agents' memory", 16),
    ].join(" "));
    expect(kept.map((path) => readFileSync(path, "utf8"))).toEqual(texts);
    await first.close();
    const { url: again } = await daemon(options);
    expect((await (await client(again)).message("ready")).storeNotice).toBeUndefined();
    expect(kept.map((path) => readFileSync(path, "utf8"))).toEqual(texts);
  });

  it("adds a repository it keeps no second time: the second add is answered, and no inbox follows it", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    c.send({ type: "addRepository", requestId: 2, folder: repo });
    expect(await c.message("done", (m) => m.requestId === 2)).toEqual({ type: "done", requestId: 2 });
    // An inbox for the second add would have arrived before the refusal of a start sent after its answer.
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "error"]);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.folder)).toEqual([repo]);
    // A work item made in it stands under the repository that was added, and adds no other.
    c.send({ type: "createWorkItem", requestId: 3, repo, title: "Inside", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated")).workItem.repoId).toBe(1);
    expect((await (await client(url)).message("ready")).repositories.map((r) => r.id)).toEqual([1]);
  });

  it("answers an add in a folder outside any git repository with the sentence a creation there gets, and one whose folder is no absolute folder's name with an error, and adds nothing", async () => {
    const { base, repo } = repository();
    const folder = join(base, "plain");
    mkdirSync(folder);
    standingIn(repo);
    const { url } = await daemon();
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: `${folder} is not inside a git repository` });
    // A relative folder would have git answer for the folder the daemon runs in, which is inside a repository here.
    for (const [requestId, wrong] of [[2, 7], [3, ""], [4, undefined], [5, "."], [6, "src"]] as const) {
      c.send({ type: "addRepository", requestId, folder: wrong });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a repository is added by a folder inside it" });
    }
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "error", "error", "error", "error", "error", "error"]);
    expect((await (await client(url)).message("ready")).repositories).toEqual([]);
  });

  it("shows a hidden repository again when its folder is added, and when a work item is created in it", async () => {
    const one = repository();
    const two = repository("docs");
    const runDir = runFolder(one.base, [storedRepository(1, one.repo, { hidden: true }), storedRepository(2, two.repo, { hidden: true })]);
    const { url } = await daemon({ runDir, worktreesRoot: one.root });
    const c = await client(url);
    expect((await c.message("ready")).repositories.map((r) => r.hidden)).toEqual([true, true]);
    c.send({ type: "addRepository", requestId: 1, folder: one.repo });
    expect((await c.message("inbox")).repositories.map((r) => [r.id, r.hidden])).toEqual([[1, false], [2, true]]);
    c.send({ type: "createWorkItem", requestId: 2, repo: two.repo, title: "Shown again", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    expect(workItem.repoId).toBe(2);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).repositories.map((r) => [r.id, r.hidden])).toEqual([[1, false], [2, false]]);
  });

  it("starts from the work items a build before the repositories listed, each under the repository of its folder", async () => {
    const made = repository();
    const { runDir, workItem } = await runFolderWithWorkItem(made, "Made before");
    const { url } = await daemon({ runDir, worktreesRoot: made.root });
    const c = await client(url);
    await c.message("ready");
    const lists = await listsRead(c);
    expect(lists.repositories).toEqual([{ id: 1, folder: made.repo, name: "project", ...PLAIN }]);
    expect(lists.workItems).toMatchObject([{ id: workItem.id, title: "Made before", repoId: 1, repo: made.repo, newCommits: 1, ...UNSET, ports: FIRST_BLOCK }]);
    // The block the start gave the work item is kept in the store's own file, and the file the earlier build wrote stays as it was.
    expect(readdirSync(runDir).sort()).toEqual(["repositories.json", "work-items.json"]);
  });

  it("adds the repository a linked worktree belongs to, by a folder inside the worktree, once with its main checkout's folder, and puts a work item created in the worktree's folder under it", async () => {
    const { repo, root, base } = repository();
    const linked = join(base, "linked");
    git(repo, "worktree", "add", "--quiet", "-b", "side", linked);
    mkdirSync(join(linked, "src"));
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: join(linked, "src") });
    const kept = { id: 1, folder: repo, name: "project", ...PLAIN };
    expect((await c.message("inbox")).repositories).toEqual([kept]);
    // The main checkout's folder names the repository the worktree's folder named.
    c.send({ type: "addRepository", requestId: 2, folder: repo });
    await c.message("done", (m) => m.requestId === 2);
    await settled(c);
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "error"]);
    c.send({ type: "planWorkItem", requestId: 3, repo: linked, title: "From the worktree" });
    expect((await c.message("workItemPlan")).worktree).toBe(join(root, "project", "from-the-worktree"));
    c.send({ type: "createWorkItem", requestId: 4, repo: linked, title: "From the worktree", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated")).workItem).toMatchObject({ repoId: 1, repo, repoName: "project", worktree: join(root, "project", "from-the-worktree") });
    expect((await (await client(url)).message("ready")).repositories).toEqual([kept]);
  });

  it("answers an add, a plan and a creation in a linked worktree of a bare repository with the sentence that it has no checkout to keep, and adds nothing", async () => {
    const { repo, root, base } = repository();
    const bare = join(base, "bare.git");
    git(base, "clone", "--quiet", "--bare", repo, bare);
    const linked = join(base, "of-bare");
    git(bare, "worktree", "add", "--quiet", "-b", "side", linked);
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    const message = `${linked} belongs to a bare repository, which has no checkout to keep`;
    c.send({ type: "addRepository", requestId: 1, folder: linked });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message });
    c.send({ type: "planWorkItem", requestId: 2, repo: linked, title: "Anything" });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message });
    c.send({ type: "createWorkItem", requestId: 3, repo: linked, title: "Anything", kind: "shell", cols: 80, rows: 24 });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message });
    expect((await (await client(url)).message("ready")).repositories).toEqual([]);
    expect(existsSync(root)).toBe(false);
  });

  it("removes a repository with no work item and leaves everything of it on disk, and gives its id to no repository added after, in this daemon or in one that reads the store again", async () => {
    const one = repository();
    const two = repository("docs");
    const before = onDisk(one.repo);
    const runDir = join(one.base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: one.root });
    const c = await client(url);
    const other = await client(url);
    await c.message("ready");
    await other.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: one.repo });
    expect((await c.message("inbox")).repositories.map((r) => r.id)).toEqual([1]);
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [], running: NONE_RUNNING });
    expect((await c.message("inbox", (m) => m.repositories.length === 0)).workItems).toEqual([]);
    // The answer stands before the inbox that carries the removal, and every client is told.
    expect(c.messages.map((m) => m.type)).toEqual(["ready", "done", "inbox", "done", "inbox"]);
    expect(c.messages[3]).toEqual({ type: "done", requestId: 2 });
    expect((await other.message("inbox", (m) => m.repositories.length === 0)).repositories).toEqual([]);
    expect(onDisk(one.repo)).toEqual(before);
    c.send({ type: "addRepository", requestId: 3, folder: one.repo });
    expect((await c.message("inbox", (m) => m.repositories[0]?.id !== undefined && m.repositories[0].id !== 1)).repositories).toEqual([{ id: 2, folder: one.repo, name: "project", ...PLAIN }]);
    c.send({ type: "removeRepository", requestId: 4, id: 2, workItems: [], running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    // A daemon that starts on the same run folder reads the store from its file, which holds no repository.
    const later = await daemon({ runDir, worktreesRoot: one.root });
    const l = await client(later.url);
    expect((await l.message("ready")).repositories).toEqual([]);
    l.send({ type: "addRepository", requestId: 1, folder: two.repo });
    expect((await l.message("inbox")).repositories.map((r) => [r.id, r.folder])).toEqual([[3, two.repo]]);
    // A removal of a repository the daemon does not keep, and one that does not say what the person was told of, is refused.
    l.send({ type: "removeRepository", requestId: 2, id: 2, workItems: [], running: NONE_RUNNING });
    expect(await l.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: "no repository 2" });
    for (const [requestId, wrong] of [[3, { workItems: undefined }], [4, { workItems: ["1"] }], [5, { running: undefined }], [6, { running: { panes: [] } }], [7, { running: { panes: ["1"], headless: [] } }]] as const) {
      l.send({ type: "removeRepository", requestId, id: 3, ...{ workItems: [], running: NONE_RUNNING }, ...wrong });
      expect(await l.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a removal names the repository's work items and its running sessions" });
    }
    expect((await (await client(later.url)).message("ready")).repositories.map((r) => r.id)).toEqual([3]);
  });

  it("gives a repository the name a person sets, without the white space at its ends, in its work items' `repoName` too, and the last part of its folder again for an empty one", async () => {
    const { repo, root, base } = repository();
    const runDir = join(base, "run");
    mkdirSync(runDir);
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Named", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    const names = (m: { repositories: { name: string; customName: string | null }[]; workItems: { repoName: string }[] }) => [m.repositories.map((r) => [r.name, r.customName]), m.workItems.map((w) => w.repoName)];
    c.send({ type: "setRepository", requestId: 2, id: 1, name: "  The project " });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName !== null))).toEqual([[["The project", "The project"]], ["The project"]]);
    const at = c.messages.findIndex((m) => m.type === "done" && m.requestId === 2);
    const since = () => c.messages.slice(at).map((m) => m.type);
    expect(since()).toEqual(["done", "inbox"]);
    // The name outlives the daemon.
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ repositories: [{ id: 1, name: "The project" }] });
    // A set that changes nothing is answered, and no inbox follows it.
    c.send({ type: "setRepository", requestId: 3, id: 1, name: "The project" });
    await c.message("done", (m) => m.requestId === 3);
    await settled(c);
    expect(since()).toEqual(["done", "inbox", "done", "error"]);
    c.send({ type: "setRepository", requestId: 4, id: 1, name: "   " });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName === null))).toEqual([[["project", null]], ["project"]]);
    c.send({ type: "setRepository", requestId: 5, id: 1, name: "Again" });
    await c.message("inbox", (m) => m.repositories[0]?.customName === "Again");
    c.send({ type: "setRepository", requestId: 6, id: 1, name: null });
    expect(names(await c.message("inbox", (m) => m.repositories[0]?.customName === null && m.repositories[0]?.name === "project" && c.messages.some((d) => d.type === "done" && d.requestId === 6)))).toEqual([[["project", null]], ["project"]]);
    c.send({ type: "setRepository", requestId: 7, id: 9, name: "Nowhere" });
    expect(await c.message("error", (m) => m.requestId === 7)).toEqual({ type: "error", requestId: 7, message: "no repository 9" });
    for (const [requestId, wrong] of [[8, { name: 7 }], [9, { icon: 7 }], [10, { defaultBase: 7 }], [11, { hidden: "yes" }]] as const) {
      c.send({ type: "setRepository", requestId, id: 1, ...wrong });
      expect(await c.message("error", (m) => m.requestId === requestId)).toEqual({ type: "error", requestId, message: "a repository's name, its icon and its base are each a text or null, and whether it is hidden is true or false" });
    }
  });

  it("starts a repository's new work items from the base a person set for it, in a plan and in a creation without a base, and from the repository's default base where that branch is gone", async () => {
    const { repo, root } = repository();
    git(repo, "branch", "--quiet", "develop");
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    c.send({ type: "planWorkItem", requestId: 2, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 2)).defaultBase).toBe("main");
    c.send({ type: "setRepository", requestId: 3, id: 1, defaultBase: "develop" });
    expect((await c.message("inbox", (m) => m.repositories[0]?.defaultBase === "develop")).repositories[0]).toEqual({ id: 1, folder: repo, name: "project", ...PLAIN, defaultBase: "develop" });
    c.send({ type: "planWorkItem", requestId: 4, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 4)).defaultBase).toBe("develop");
    c.send({ type: "createWorkItem", requestId: 5, repo, title: "On develop", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 5)).workItem.baseBranch).toBe("develop");
    git(repo, "branch", "--quiet", "-D", "develop");
    c.send({ type: "planWorkItem", requestId: 6, repo, title: "Planned" });
    expect((await c.message("workItemPlan", (m) => m.requestId === 6)).defaultBase).toBe("main");
    c.send({ type: "createWorkItem", requestId: 7, repo, title: "Develop is gone", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 7)).workItem.baseBranch).toBe("main");
    // Null gives the repository its default base again.
    c.send({ type: "setRepository", requestId: 8, id: 1, defaultBase: null });
    expect((await c.message("inbox", (m) => m.repositories[0]?.defaultBase === null && c.messages.some((d) => d.type === "done" && d.requestId === 8))).repositories[0]?.defaultBase).toBeNull();
  });

  it("stores an icon of one character, and refuses one of two characters with the icon it holds kept", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const icon = async (requestId: number, sent: string | null): Promise<string | null | undefined> => {
      c.send({ type: "setRepository", requestId, id: 1, icon: sent });
      await c.message("done", (m) => m.requestId === requestId);
      return (await (await client(url)).message("ready")).repositories[0]?.icon;
    };
    // A family of three people is seven code points and one character.
    const family = "\u{1F469}\u200D\u{1F469}\u200D\u{1F467}";
    expect(await icon(4, family)).toBe(family);
    c.send({ type: "setRepository", requestId: 5, id: 1, icon: "ab" });
    expect(await c.message("error", (m) => m.requestId === 5)).toEqual({ type: "error", requestId: 5, message: "An icon is one character." });
    expect((await (await client(url)).message("ready")).repositories[0]?.icon).toBe(family);
  });

  it("hides a repository and shows it again: it stays in `repositories`, hidden, and its work items stay in `workItems`", async () => {
    const { repo, root } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Stays listed", cols: 80, rows: 24 });
    await c.message("inbox", (m) => m.workItems.length === 1);
    c.send({ type: "setRepository", requestId: 2, id: 1, hidden: true });
    const hidden = await c.message("inbox", (m) => m.repositories[0]?.hidden === true);
    expect(hidden.repositories).toEqual([{ id: 1, folder: repo, name: "project", ...PLAIN, hidden: true }]);
    expect(hidden.workItems.map((w) => [w.id, w.repoId])).toEqual([[1, 1]]);
    c.send({ type: "setRepository", requestId: 3, id: 1, hidden: false });
    const shown = await c.message("inbox", (m) => m.repositories[0]?.hidden === false && c.messages.some((d) => d.type === "done" && d.requestId === 3));
    expect([shown.repositories.map((r) => r.hidden), shown.workItems.map((w) => w.id)]).toEqual([[false], [1]]);
  });

  it("turns on and off whether it settles a repository's releases, lists it in each inbox, keeps it in the store as true or no field, and refuses a value that is no boolean with the setting kept (A1, A3 of #239)", async () => {
    const { repo, root, base } = repository();
    const runDir = runFolder(base, [storedRepository(1, repo)]);
    const { url } = await daemon({ runDir, worktreesRoot: root });
    const c = await client(url);
    expect((await c.message("ready")).repositories[0]?.settlesReleases).toBe(false);
    const stored = (): unknown => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { settlesReleases?: unknown }[] }).repositories[0]?.settlesReleases;
    c.send({ type: "setRepository", requestId: 2, id: 1, settlesReleases: true });
    await c.message("done", (m) => m.requestId === 2);
    expect((await c.message("inbox", (m) => m.repositories[0]?.settlesReleases === true)).repositories).toEqual([{ id: 1, folder: repo, name: "project", ...PLAIN, settlesReleases: true }]);
    expect(stored()).toBe(true);
    c.send({ type: "setRepository", requestId: 3, id: 1, settlesReleases: "yes", name: "Not set" });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "Whether Owlery settles a repository's releases is true or false." });
    expect((await (await client(url)).message("ready")).repositories[0]).toMatchObject({ name: "project", settlesReleases: true });
    c.send({ type: "setRepository", requestId: 4, id: 1, settlesReleases: false });
    await c.message("inbox", (m) => m.repositories[0]?.settlesReleases === false && c.messages.some((d) => d.type === "done" && d.requestId === 4));
    expect(stored()).toBeUndefined();
  });

  it("ends a working headless session of a repository it removes, where the removal names it, and refuses one that does not", async () => {
    const { repo, root } = repository();
    let stopped = 0;
    const slow = fakeAdapter({ delayMs: 60_000 });
    const quick = fakeAdapter();
    // The prompt "Quick?" is answered at once, and any other after a minute.
    const roleAdapter: RoleAdapter = { name: slow.name, features: slow.features, notice: slow.notice, start: async (options, listener) => { const run = await (startedWith(options) === "Quick?" ? quick : slow).start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, url } = await daemon({ worktreesRoot: root, roleAdapter });
    const c = await client(url);
    await c.message("ready");
    // The creation names no kind of pane, so it opens none.
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Asked in", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    // The work item holds no pane and the first headless session has finished, so the second is the one that runs, and the one a removal has to name.
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A session started since you looked. Read it again." });
    expect(stopped).toBe(0);
    c.send({ type: "removeRepository", requestId: 4, id: 1, workItems: [workItem.id], running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 4);
    // The stop can arrive while git still names the repository's folder the proofer's commands are refused, before the run has started; the run is stopped once it starts.
    await c.until(() => (stopped === 1 ? true : undefined));
    const after = await (await client(url)).message("ready");
    expect([after.repositories, after.workItems, after.sessions, after.headless]).toEqual([[], [], [], []]);
  });

  it("stops the run of a headless session a removal ended while its adapter was still starting, once it has started", async () => {
    const { repo, root } = repository();
    let stopped = 0;
    let letStart = (): void => {};
    const mayStart = new Promise<void>((resolve) => (letStart = resolve));
    cleanups.push(letStart);
    const inner = fakeAdapter({ delayMs: 60_000 });
    // The adapter starts the run once the case lets it, after the removal.
    const roleAdapter: RoleAdapter = { name: inner.name, features: inner.features, notice: inner.notice, start: async (options, listener) => { await mayStart; const run = await inner.start(options, listener); return { ...run, stop: () => { stopped++; return run.stop(); } }; } };
    const { daemon: d, url } = await daemon({ worktreesRoot: root, roleAdapter });
    const c = await client(url);
    await c.message("ready");
    // The creation names no kind of pane, so it opens none.
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Asked in", cols: 80, rows: 24 });
    const { workItem } = await c.message("workItemCreated");
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: { panes: [], headless: [headless.id] } });
    await c.message("done", (m) => m.requestId === 3);
    // Every client was told that the session failed, and why, before it left the lists.
    expect(c.messages.flatMap((m) => (m.type === "headless" && m.headless.state === "failed" ? [[m.headless.error, m.headless.stopped]] : []))).toEqual([["ended when a removal of its repository began", "request"]]);
    expect(stopped).toBe(0);
    letStart();
    await c.until(() => (stopped === 1 ? true : undefined));
  });

  it("removes a repository only after a creation in it that is under way, so the work item that creation adds is one the removal has to name", async () => {
    const { repo, root, base } = repository();
    const { url } = await daemon({ worktreesRoot: root });
    const c = await client(url);
    await c.message("ready");
    c.send({ type: "addRepository", requestId: 1, folder: repo });
    await c.message("inbox");
    const held = heldGit(base);
    c.send({ type: "createWorkItem", requestId: 2, repo, title: "Under way", cols: 80, rows: 24 });
    await c.until(() => (held.waiting() ? true : undefined));
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [], running: NONE_RUNNING });
    // A removal that did not wait would be answered before the refusal of a start sent after it.
    await settled(c);
    expect(c.messages.flatMap((m) => (m.type === "done" || m.type === "error" ? [m.requestId] : [])).filter((requestId) => requestId < 700)).toEqual([1]);
    held.release();
    const { workItem } = await c.message("workItemCreated");
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: "A work item was added since you looked. Read it again." });
    expect((await (await client(url)).message("ready")).workItems.map((w) => [w.id, w.repoId])).toEqual([[workItem.id, 1]]);
  });

});
