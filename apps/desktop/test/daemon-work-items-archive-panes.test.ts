// layer: pty
// The archive that keeps the folder and the delete of a work item while a
// pane of it runs (`src/daemon/daemon-archive.ts`,
// `src/daemon/daemon-work-items.ts`): the panes each ends, waits for and
// refuses, and what a pane's end leaves for the delete to read. Each case
// starts the work item's shell pane and reads that it runs, ends or prints,
// which the daemon keeps only while the pane runs, so it needs this layer;
// the other cases of the archive and the delete stand in
// `daemon-work-items-archive.test.ts`, and the refusals the delete decides
// from what it read (`src/daemon/archive-delete.ts`) are called in
// `archive-delete.test.ts`. Every daemon runs on the fake adapter, on a
// temporary repository, and no case starts an agent.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { withBatchQuestion, withDecision } from "../src/daemon/decision-record-text";
import { type ServerMessage } from "../src/shared/protocol";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { branchOf, commitFile, git, temporaryRepository } from "./repositories";
import { NOTHING_NEW, cleanups, client, handedOver, onDisk, NONE_RUNNING, PROOFER, storedWorlds, sentBehind, withDirectory, withStoredWorkItems, listsRead } from "./daemon-run";
import { deaf, heldHook, lossOf, paneSaid, panesOf, repository, withWorkItem } from "./daemon-work-items-cases";
import { until } from "./waits";

describe("what a person sets on a work item", () => {
  const ARCHIVED = "work item 1 is archived, restore it first";
  /** What a person's word is refused with while an archive of its work item runs (`daemon-wiring-word.ts`). */
  const ARCHIVE_UNDER_WAY_SAYS = "Nothing was written into the work item, since it is being archived. Once the archive has ended, restore the work item if it is archived, then send again what was not written.";
  /** The world of the case of a batch, which this file builds once: two work items on their branches. */
  const stored = storedWorlds(["Put away", "Beside"]);
  /** The first of a client's messages that is an inbox listing an archived work item, and where it stands among the messages. */
  const archivedInbox = (c: Awaited<ReturnType<typeof client>>) => c.until(() => { const at = c.messages.findIndex((m) => m.type === "inbox" && m.archived.length > 0); return at === -1 ? undefined : { at, inbox: c.messages[at] as Extract<ServerMessage, { type: "inbox" }> }; });
  const CHANGED = "What the delete would remove has changed. Read it again.";
  const UNFORCED = "The work item holds work a delete would lose. Check Force delete to delete it anyway.";
  /** Every file under a folder, by its path from the folder, without the worktree's own `.git`. */
  const pathsIn = (folder: string): string[] =>
    (readdirSync(folder, { recursive: true, withFileTypes: true }) as { name: string; parentPath: string; isFile(): boolean }[])
      .filter((entry) => entry.isFile())
      .map((entry) => join(entry.parentPath, entry.name).slice(folder.length + 1))
      .filter((path) => path !== ".git")
      .sort();

  it("archives a work item whose pane runs only where the archive names the pane: it ends the pane, lists the work item in `archived` and not in `workItems`, and leaves the folder's files, the branch and its commit as they were; it refuses a pane and an ask in it; and after a restore lists it in `workItems`, with its pane exited and the output the pane printed before the archive", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { now: () => 77, commandFor: () => ({ command: "/bin/sh", args: ["-c", "echo printed before the archive; sleep 30"], env: {} }) });
    commitFile(workItem.worktree, "work.txt");
    writeFileSync(join(workItem.worktree, "README.md"), "changed and not committed\n");
    writeFileSync(join(workItem.worktree, "untracked.txt"), "kept\n");
    const before = onDisk(made.repo, workItem.worktree);
    // The daemon keeps a line before it sends it, so the archive comes once the daemon holds what the replay has to hold.
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("printed before the archive")) ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: "A session started since you looked. Read it again." });
    // The refusal ended nothing and archived nothing.
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [], [[session.id, true]]]);

    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes: [session.id], headless: [] } });
    const { at, inbox } = await archivedInbox(c);
    // The answer first, then the inbox that carries the archive.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBeLessThan(at);
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).not.toBe(-1);
    expect(inbox.workItems).toEqual([]);
    expect(inbox.archived).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, worktree: workItem.worktree, archivedAt: 77 }]);
    expect(inbox.sessions.map((s) => [s.id, s.alive])).toEqual([[session.id, false]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")).repositories[0].workItems[0].archivedAt).toBe(77);

    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 3, workItemId: workItem.id });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: ARCHIVED });
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(ARCHIVED);
    const archived = await (await client(url)).message("ready");
    expect([archived.workItems, archived.archived.map((w) => w.id), archived.sessions.map((s) => s.id), archived.headless]).toEqual([[], [workItem.id], [session.id], []]);

    // The hello of the client above has the daemon read git, and what the read finds is sent to every client, so it comes before the clear.
    await listsRead(c);
    c.messages.length = 0;
    c.send({ type: "restoreWorkItem", requestId: 5, id: workItem.id });
    const restored = await c.message("inbox", (m) => m.workItems.length === 1);
    expect(c.messages[0]).toEqual({ type: "done", requestId: 5 });
    expect(restored.archived).toEqual([]);
    expect(restored.workItems).toMatchObject([{ id: workItem.id, title: workItem.title, branch: workItem.branch, archivedAt: null }]);
    expect(restored.sessions.map((s) => [s.id, s.workItemId, s.alive])).toEqual([[session.id, workItem.id, false]]);
    c.send({ type: "attach", id: session.id });
    expect((await c.message("replay", (m) => m.id === session.id)).data).toContain("printed before the archive");
    expect(onDisk(made.repo, workItem.worktree)).toEqual(before);
    // A pane starts in it again.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 6, workItemId: workItem.id });
    expect((await c.message("started", (m) => m.requestId === 6)).session.workItemId).toBe(workItem.id);
  });

  it("ends the output of each pane an archive ended with how its process ended: by the hangup, or with the code a program that catches the hangup gave after Owlery ended it", async () => {
    // The second program's loop ends by itself with another code, so a hangup that never came fails the case and leaves no process.
    const programs = ["echo ready; exec sleep 30", "trap 'exit 0' HUP; echo ready; i=0; while [ $i -lt 600 ]; do sleep 0.05; i=$((i+1)); done; exit 9"];
    const { c, workItem, session } = await withWorkItem(repository(), { commandFor: () => ({ command: "/bin/sh", args: ["-c", programs.shift()!], env: {} }) });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: workItem.id });
    const panes = [session.id, (await c.message("started", (m) => m.requestId === 1)).session.id];
    c.send({ type: "attach", id: session.id });
    // The trap stands once the program printed.
    const printed = (id: number) => c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === id && m.data.includes("ready")) ? true : undefined));
    for (const id of panes) await printed(id);
    c.send({ type: "archiveWorkItem", requestId: 2, id: workItem.id, running: { panes, headless: [] } });
    for (const id of panes) await c.message("exit", (m) => m.id === id);
    c.messages.length = 0;
    const said: string[] = [];
    for (const id of panes) {
      c.send({ type: "attach", id });
      said.push((await c.message("replay", (m) => m.id === id)).data);
    }
    expect(said).toEqual(["ready\r\n\r\n[process ended by SIGHUP]\r\n", "ready\r\n\r\n[process exited with code 0 after Owlery ended it]\r\n"]);
  });

  it("archives a work item though a pane of it outlives the wait for its end, and starts no pane in it meanwhile", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits at a line it is handed, so it outlives the wait for its end however late that wait begins.
    const { daemon: d, c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await until(() => (d["archiving"].has(workItem.id) ? true : undefined), "the archive under way");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    // Whichever way each request is answered, so a pane that started and an archive that was refused are each read as what they are.
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    expect(await answer(2)).toEqual({ type: "error", requestId: 2, message: ARCHIVED });
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.workItems, inbox.archived.map((w) => w.id), inbox.sessions.map((s) => [s.id, s.alive])]).toEqual([[], [workItem.id], [[session.id, true]]]);
    // The pane is listed as exited once its process ends.
    c.send({ type: "input", id: session.id, data: "go\n" });
    expect((await c.message("inbox", (m) => m.sessions.every((s) => !s.alive))).archived.map((w) => w.id)).toEqual([workItem.id]);
  });

  it("takes no word of the person's while an archive that keeps the folder ends the work item's sessions, with the record as it stood, and takes it once the archive has ended", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it and exits at a line it is handed, so the archive is under way until the case hands it one.
    const { c, workItem, session } = await withWorkItem(made, { endWaitMs: 60_000, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    const record = join(withDirectory(workItem), RECORD_FILE);
    const text = withDecision("", { kind: "scope", decided: "Leave the phone out.", grounds: "docs/roadmap.md." });
    writeFileSync(record, text);
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const reversal = { type: "reverseDecision", workItemId: workItem.id, decisionId: 1, message: "Keep it." } as const;
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    c.send({ ...reversal, requestId: 2 });
    expect([await answer(2), readFileSync(record, "utf8")]).toEqual([{ type: "error", requestId: 2, message: ARCHIVE_UNDER_WAY_SAYS }, text]);
    c.send({ type: "input", id: session.id, data: "go\n" });
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    c.send({ ...reversal, requestId: 3 });
    expect(await answer(3)).toEqual({ type: "done", requestId: 3 });
  });

  it("takes no answer to a request's batch that names a work item while an archive that keeps its folder runs, nor after it, with both records as they stood, and takes it once the work item is restored", async () => {
    const given = await withStoredWorkItems(stored(["Put away", "Beside"]));
    const [away, beside] = given.workItems as [WorkItem, WorkItem];
    const records = [withDirectory(away, "1-away"), withDirectory(beside, "2-beside")].map((directory) => join(directory, RECORD_FILE));
    const text = withBatchQuestion("", { asks: "Does the screen keep a draft?", grounds: "The issue says nothing of a draft.", by: "framer" });
    for (const record of records) writeFileSync(record, text);
    // As above: the archive is under way until the case hands the pane's process a line.
    const { c } = await handedOver(given, [[away.id, beside.id]], { commitPollMs: 60_000, endWaitMs: 60_000, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 1, workItemId: away.id });
    const { session } = await c.message("started", (m) => m.requestId === 1);
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const press = (requestId: number) => {
      c.send({ type: "answerBatch", requestId, request: 1, answers: [beside, away].map(({ id }) => ({ workItemId: id, questionId: 1, answer: "No." })) });
      return answer(requestId);
    };
    const texts = () => records.map((record) => readFileSync(record, "utf8"));
    c.send({ type: "archiveWorkItem", requestId: 2, id: away.id, running: { panes: [session.id], headless: [] } });
    expect([await press(3), texts()]).toEqual([{ type: "error", requestId: 3, message: ARCHIVE_UNDER_WAY_SAYS }, [text, text]]);
    c.send({ type: "input", id: session.id, data: "go\n" });
    expect(await answer(2)).toEqual({ type: "done", requestId: 2 });
    expect([await press(4), texts()]).toEqual([{ type: "error", requestId: 4, message: `Work item ${away.id} holds no open question 1 of the batch of request 1.` }, [text, text]]);
    c.send({ type: "restoreWorkItem", requestId: 5, id: away.id });
    expect(await answer(5)).toEqual({ type: "done", requestId: 5 });
    expect(await press(6)).toEqual({ type: "done", requestId: 6 });
    expect(texts().map((written) => written.includes("No."))).toEqual([true, true]);
  });

  it("deletes a work item that would lose nothing but an ignored file, with the loss's stamp and no force: it ends the pane the delete names, removes the folder and the branch, takes the work item, its pane and its headless sessions off the lists, answers before the inbox, and gives its id to no work item made after", async () => {
    const made = repository();
    const { daemon: d, c, url, runDir, workItem, session } = await withWorkItem(made, { roleAdapter: fakeAdapter() });
    writeFileSync(join(workItem.worktree, ".gitignore"), ".env\n");
    git(workItem.worktree, "add", ".gitignore");
    git(workItem.worktree, "commit", "--quiet", "-m", "ignore the environment");
    git(made.repo, "branch", "keeps", branchOf(workItem));
    writeFileSync(join(workItem.worktree, ".env"), "SECRET=1\n");
    await d.startRoleSession(workItem.id, "Quick?", PROOFER);
    await c.message("headless", (m) => m.headless.state === "finished");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ commitCount: 0, uncommittedCount: 0, untrackedCount: 0, ignored: [".env"] });
    const own = [readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")];
    c.messages.length = 0;
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [] } });
    const gone = await c.message("inbox", (m) => m.workItems.length === 0);
    // The answer first, then the inbox that carries the delete.
    expect(c.messages.findIndex((m) => m.type === "done" && m.requestId === 2)).toBe(c.messages.indexOf(gone) - 1);
    expect([gone.repositories.map((r) => r.id), gone.archived, gone.sessions]).toEqual([[1], [], []]);
    expect([existsSync(workItem.worktree), git(made.repo, "branch", "--format=%(refname:short)").trim().split("\n").sort()]).toEqual([false, ["keeps", "main"]]);
    expect([readFileSync(join(made.repo, "README.md"), "base64"), git(made.repo, "status", "--porcelain")]).toEqual(own);
    const after = await (await client(url)).message("ready");
    expect([after.workItems, after.sessions, after.headless]).toEqual([[], [], []]);
    expect(JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8"))).toMatchObject({ nextWorkItemId: 2, repositories: [{ id: 1, workItems: [] }] });
    c.send({ type: "createWorkItem", requestId: 3, repo: made.repo, title: "Made after", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 3)).workItem).toMatchObject({ id: 2, repoId: 1, ...NOTHING_NEW });
  });

  it("refuses a delete of a work item that holds work without the force and leaves everything as it was, the pane running; and with the force removes the folder and the branch and nothing else: no ref of the remote, no remote's branch or tag of the clone, no other branch, no file of another work item or of the repository's own checkout, no path the loss did not name and no commit the loss did not name", async () => {
    const seed = temporaryRepository("seed");
    cleanups.push(seed.remove);
    // A clone of a bare remote, in the seed's temporary folder.
    const remote = join(seed.base, "remote.git");
    const repo = join(seed.base, "project");
    git(seed.base, "clone", "--quiet", "--bare", seed.repo, remote);
    git(seed.base, "clone", "--quiet", remote, repo);
    git(repo, "config", "user.name", "Owlery Test");
    git(repo, "config", "user.email", "test@owlery.invalid");
    git(repo, "config", "commit.gpgsign", "false");
    const { c, url, workItem, session } = await withWorkItem({ repo, root: seed.root, base: seed.base });
    c.send({ type: "createWorkItem", requestId: 1, repo, title: "Beside it", kind: "shell", cols: 80, rows: 24 });
    const beside = (await c.message("workItemCreated", (m) => m.requestId === 1)).workItem;
    writeFileSync(join(beside.worktree, "beside.txt"), "another work item's\n");
    const { worktree, branch } = workItem;
    writeFileSync(join(worktree, ".gitignore"), ".env\nnode_modules/\n");
    git(worktree, "add", ".gitignore");
    git(worktree, "commit", "--quiet", "-m", "ignore the environment");
    const shared = commitFile(worktree, "shared.txt");
    git(repo, "branch", "keeps", shared);
    git(repo, "tag", "marked", "main");
    git(repo, "push", "--quiet", "origin", "keeps", "marked");
    const lost = commitFile(worktree, "lost.txt");
    writeFileSync(join(worktree, "README.md"), "changed and not committed\n");
    mkdirSync(join(worktree, "newdir", "deep"), { recursive: true });
    writeFileSync(join(worktree, "newdir", "deep", "u.txt"), "untracked\n");
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    mkdirSync(join(worktree, "node_modules", "left-pad"), { recursive: true });
    writeFileSync(join(worktree, "node_modules", "left-pad", "index.js"), "\n");
    const loss = await lossOf(c, workItem.id);
    expect(loss).toMatchObject({ branch, worktree, commits: [{ hash: git(repo, "rev-parse", "--short", lost).trim(), subject: "add lost.txt" }], uncommitted: ["README.md"], untracked: ["newdir/deep/u.txt"], ignored: [".env", "node_modules/"], blocked: null, unreachable: false });
    const everything = onDisk(repo, worktree, beside.worktree);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: UNFORCED });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id, beside.id], [[session.id, true], [session.id + 1, true]]]);
    expect(onDisk(repo, worktree, beside.worktree)).toEqual(everything);

    // What stands before the delete that it may not touch, and what it may only touch as the loss named it.
    const refs = (...patterns: string[]): string => git(repo, "for-each-ref", "--format=%(refname) %(objectname)", ...patterns);
    const others = (): string => refs("refs/heads").split("\n").filter((line) => !line.startsWith(`refs/heads/${branch} `)).join("\n");
    const bytesIn = (folder: string) => pathsIn(folder).filter((path) => !path.startsWith(".git/")).map((path) => [path, readFileSync(join(folder, path), "base64")]);
    const kept = () => [git(repo, "ls-remote", "origin"), refs("refs/remotes", "refs/tags"), others(), bytesIn(beside.worktree), bytesIn(repo), git(repo, "status", "--porcelain")];
    const before = kept();
    const stood = pathsIn(worktree);
    const committed = new Set(git(repo, "ls-tree", "-r", "--name-only", `refs/heads/${branch}`).split("\n"));
    const reachable = (): Set<string> => new Set(git(repo, "rev-list", "--all").split("\n").filter((commit) => commit !== ""));
    const commitsBefore = reachable();
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    await c.message("done", (m) => m.requestId === 3);
    expect([existsSync(worktree), refs(`refs/heads/${branch}`)]).toEqual([false, ""]);
    expect(kept()).toEqual(before);
    expect((await c.message("inbox", (m) => m.workItems.length === 1)).workItems.map((w) => w.id)).toEqual([beside.id]);
    // Every path that stood in the folder is one a commit of the branch holds, or one the loss named, by itself or by the folder it is under.
    const named = [...loss.uncommitted, ...loss.untracked, ...loss.ignored];
    expect(stood.filter((path) => !committed.has(path) && !named.some((name) => (name.endsWith("/") ? path.startsWith(name) : path === name)))).toEqual([]);
    expect(stood).toEqual(expect.arrayContaining(["newdir/deep/u.txt", ".env", "node_modules/left-pad/index.js", "lost.txt"]));
    // Every commit no ref holds any more is one the loss named.
    const after = reachable();
    expect([...commitsBefore].filter((commit) => !after.has(commit)).map((commit) => git(repo, "rev-parse", "--short", commit).trim())).toEqual(loss.commits.map(({ hash }) => hash));
  });

  it("refuses a delete whose stamp is of an earlier loss though it is forced, and one that names no work item, and ends and removes nothing", async () => {
    const made = repository();
    const { c, url, workItem, session } = await withWorkItem(made);
    const told = { panes: [session.id], headless: [] };
    const earlier = await lossOf(c, workItem.id);
    git(workItem.worktree, "commit", "--quiet", "--allow-empty", "-m", "made since the dialog was drawn");
    const everything = onDisk(made.repo, workItem.worktree);
    // The force does not stand in for the reading: the person read another loss.
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: earlier.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: CHANGED });
    c.send({ type: "deleteWorkItem", requestId: 8, id: 9, stamp: earlier.stamp, force: true, running: told });
    expect(await c.message("error", (m) => m.requestId === 8)).toEqual({ type: "error", requestId: 8, message: "no work item 9" });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive])]).toEqual([[workItem.id], [[session.id, true]]]);
    expect(onDisk(made.repo, workItem.worktree)).toEqual(everything);
  });

  it("reads the loss once more after the sessions ended, and refuses a delete where a pane's end left a file the person was not told of: the folder, the branch and the work item stay, and a headless session the delete stopped says that a delete of its work item began", async () => {
    const made = repository();
    const slow = fakeAdapter({ delayMs: 60_000 });
    // The pane's process writes a file into its folder as it ends.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { roleAdapter: slow, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap 'echo late > late.txt; exit 0' HUP; echo ready; sleep 30 & wait"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("ready")) ? true : undefined));
    const headless = await d.startRoleSession(workItem.id, "Which file?", PROOFER);
    const loss = await lossOf(c, workItem.id);
    expect([loss.untrackedCount, loss.commitCount]).toEqual([0, 0]);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: false, running: { panes: [session.id], headless: [headless.id] } });
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect([readFileSync(join(workItem.worktree, "late.txt"), "utf8"), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual(["late\n", `+ ${workItem.branch}`]);
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.sessions.map((s) => [s.id, s.alive]), still.headless]).toEqual([[workItem.id], [[session.id, false]], [{ ...headless, state: "failed", error: "ended when a delete of its work item began", stopped: "request" }]]);
    // The loss the person reads next names the file, and a delete with its stamp needs the force.
    const next = await lossOf(c, workItem.id);
    expect(next.untracked).toEqual(["late.txt"]);
    c.send({ type: "deleteWorkItem", requestId: 3, id: workItem.id, stamp: next.stamp, force: false, running: NONE_RUNNING });
    expect(await c.message("error", (m) => m.requestId === 3)).toEqual({ type: "error", requestId: 3, message: UNFORCED });
    c.send({ type: "deleteWorkItem", requestId: 4, id: workItem.id, stamp: next.stamp, force: true, running: NONE_RUNNING });
    await c.message("done", (m) => m.requestId === 4);
    expect([existsSync(workItem.worktree), (await (await client(url)).message("ready")).headless]).toEqual([false, []]);
  });

  it("refuses a delete where a pane's process has not exited within the wait, and removes nothing; starts no pane and no headless session in the work item, and archives it at no request, while the delete is under way; and starts one again after", async () => {
    const made = repository();
    // The pane's process ignores the signal that ends it, says so, and exits at a line it is handed, so it outlives the wait for its end however late that wait begins.
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp: loss.stamp, force: false, running: told });
    await until(() => (d["deleting"].has(workItem.id) ? true : undefined), "the delete under way");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 2, workItemId: workItem.id });
    c.send({ type: "archiveWorkItem", requestId: 4, id: workItem.id, running: told });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "started" || m.type === "done" || m.type === "error") && m.requestId === requestId));
    const DELETING = `work item ${workItem.id} is being deleted`;
    expect([await answer(2), await answer(4)]).toEqual([2, 4].map((requestId) => ({ type: "error", requestId, message: DELETING })));
    await expect(d.startRoleSession(workItem.id, "Which file?", PROOFER)).rejects.toThrow(DELETING);
    expect(await answer(1)).toEqual({ type: "error", requestId: 1, message: "A session did not end in time, so nothing was deleted. Try again." });
    const still = await (await client(url)).message("ready");
    expect([still.workItems.map((w) => w.id), still.archived, existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], [], true, `+ ${workItem.branch}`]);
    // The refused delete holds the work item no longer.
    c.send({ type: "start", kind: "shell", cols: 80, rows: 24, requestId: 5, workItemId: workItem.id });
    expect((await answer(5))?.type).toBe("started");
  });

  it("refuses a delete of a work item while an archive of it is ending its sessions, so the two never end one work item's sessions at once, and the archive goes on", async () => {
    const made = repository();
    const { daemon: d, c, workItem, session } = await withWorkItem(made, { endWaitMs: 400, commandFor: () => ({ command: "/bin/sh", args: ["-c", "trap '' HUP; echo deaf; read line"], env: {} }) });
    c.send({ type: "attach", id: session.id });
    await c.until(() => (c.messages.some((m) => (m.type === "output" || m.type === "replay") && m.id === session.id && m.data.includes("deaf")) ? true : undefined));
    const loss = await lossOf(c, workItem.id);
    const told = { panes: [session.id], headless: [] };
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: told });
    await until(() => (d["archiving"].has(workItem.id) ? true : undefined), "the archive under way");
    expect(c.messages.some((m) => (m.type === "done" || m.type === "error") && m.requestId === 1)).toBe(false);
    c.send({ type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp: loss.stamp, force: true, running: told });
    c.send({ type: "removeRepository", requestId: 3, id: 1, workItems: [workItem.id], running: told, delete: { stamps: { [workItem.id]: loss.stamp }, force: true } });
    const answer = (requestId: number) => c.until(() => c.messages.find((m) => (m.type === "done" || m.type === "error") && m.requestId === requestId));
    const ARCHIVING = `An archive of work item ${workItem.id} is ending its sessions. Try again.`;
    expect([await answer(2), await answer(3)]).toEqual([{ type: "error", requestId: 2, message: ARCHIVING }, { type: "error", requestId: 3, message: ARCHIVING }]);
    expect(await answer(1)).toEqual({ type: "done", requestId: 1 });
    const { inbox } = await archivedInbox(c);
    expect([inbox.archived.map((w) => w.id), existsSync(join(workItem.worktree, "README.md")), git(made.repo, "branch", "--list", branchOf(workItem)).trim()]).toEqual([[workItem.id], true, `+ ${workItem.branch}`]);
  });

  it("lets a pane run on while a delete waits for the person's commit under way, and after that commit refuses the delete (#2198, round 5 finding 1)", async () => {
    const made = repository();
    const { daemon: d, c, url, workItem, session } = await withWorkItem(made);
    writeFileSync(join(workItem.worktree, "by-hand.txt"), "By hand\n");
    git(workItem.worktree, "add", "by-hand.txt");
    const hook = heldHook(made, "pre-commit");
    c.send({ type: "commitStaged", requestId: 1, workItemId: workItem.id, message: "By hand" });
    await hook.reached();
    const { stamp } = await lossOf(c, workItem.id);
    expect(await sentBehind(d, c, workItem.worktree, { type: "deleteWorkItem", requestId: 2, id: workItem.id, stamp, force: true, running: { panes: [session.id], headless: [] } })).toBe("waits");
    expect(await panesOf(url)).toEqual([[session.id, true]]);
    hook.ends(0);
    expect(await c.message("error", (m) => m.requestId === 2)).toEqual({ type: "error", requestId: 2, message: CHANGED });
    expect([await panesOf(url), existsSync(workItem.worktree)]).toEqual([[[session.id, true]], true]);
  });

  it("waits, once a delete ended the sessions, for what began in the worktree while they ended, and removes nothing where that wrote a file the person did not read of (#2198 S9)", async () => {
    const { daemon: d, c, url, workItem, session } = await withWorkItem(repository(), { endWaitMs: 60_000, commandFor: deaf });
    await paneSaid(c, session.id, "deaf");
    const { stamp } = await lossOf(c, workItem.id);
    c.send({ type: "deleteWorkItem", requestId: 1, id: workItem.id, stamp, force: true, running: { panes: [session.id], headless: [] } });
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
    expect(await c.message("error", (m) => m.requestId === 1)).toEqual({ type: "error", requestId: 1, message: CHANGED });
    expect(existsSync(join(workItem.worktree, "written-as-it-ended.txt"))).toBe(true);
  });
});
