// layer: process
// The keeper of ready worktrees (`src/daemon/ready-worktree.ts`) over a
// repository of its own: the switch, the ready worktree git lists locked and
// detached at the default base with the included paths copied, its setup's
// turn at `ready` with its block of ports, its end, its refresh where what it
// was made from moved, the limits, the turn-off, and what it finds again at
// its start. Each case gives the keeper the keeper of turns and a start that
// runs no process, whose command the case ends, and runs git in a copy of
// the file's world (`ready-keeper.ts`). A removal git refuses or a stop cuts,
// and what the keeper says of it, stand in `ready-worktree-removal.test.ts`,
// the decisions it makes from values in `ready-worktree-decisions.test.ts`,
// and the switch through a running daemon in `daemon-ready-worktree.test.ts`.
import { chmodSync, existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import type { PlanDisk } from "../src/shared/protocol-machine";
import { COMMAND_CHANGED_READY, NO_SETUP_NOW, READY_REASON, noSetupSays } from "../src/daemon/ready-worktree";
import { READY_FILE } from "../src/daemon/ready-worktrees-file";
import { readKeepings, writeKeepings } from "./ready-file";
import { AT, COMMAND, keeperCases, linked, linkedMeanwhile, reaches, startOf } from "./ready-keeper";
import { commitFile, git, temporaryRepository } from "./repositories";
import { until } from "./waits";

const { cleanups, keeperOf, readyOne } = keeperCases();

describe("the keeper of ready worktrees", () => {
  it("makes the ready worktree once keeping is turned on: locked with its reason and detached at the default base, with the included paths copied; its command waits for its turn at `ready`, runs in the worktree with a block apart from every work item's, and the worktree is ready at that commit once it exits with 0, and is measured", async () => {
    const k = await keeperOf([{ first: 41000, count: 10 }]);
    const head = git(k.repo, "rev-parse", "main").trim();
    const held = (await k.turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (k.turns.queue().length === 2 ? true : undefined), "the ready setup's ask");
    expect(k.turns.queue().map(({ state, name, place }) => `${state} ${name} at ${place}`)).toEqual(["running test at build", "waiting Ready worktree at ready"]);
    expect(k.keeper.shown(k.repo)).toEqual({ command: COMMAND, state: "waiting", commit: head, why: null, since: AT });
    const [ready] = linked(k.repo);
    expect(ready).toEqual({ folder: expect.stringMatching(new RegExp(`^${k.root}/project/\\.owlery-ready-[0-9a-f]{6}$`, "u")), head, detached: true, lock: READY_REASON });
    expect(readFileSync(join(ready!.folder, ".env"), "utf8")).toBe("KEY=main\n");
    expect(k.started).toEqual([]);
    held.end();
    const first = await startOf(k.started, 0);
    expect(first).toMatchObject({ cwd: ready!.folder, args: ["-l", "-i", "-c", COMMAND], env: { OWLERY_PORT: "41010", OWLERY_PORT_COUNT: "10", PORT: "41010" } });
    expect(await reaches(k.keeper, k.repo, "setting up")).toMatchObject({ commit: head });
    first.exit(0);
    expect(await reaches(k.keeper, k.repo, "ready")).toEqual({ command: COMMAND, state: "ready", commit: head, why: null, since: AT });
    expect(k.kept).toMatchObject([{ repo: k.repo, folder: ready!.folder, name: "Ready worktree", exitCode: 0 }]);
    expect(k.keeper.readyPorts()).toEqual([{ first: 41010, count: 10 }]);
    expect(k.measured).toEqual([ready!.folder]);
    const file = readKeepings(k.runDir).keepings.get(k.repo);
    expect(file).toMatchObject({ command: COMMAND, state: "ready", kilobytes: 1_024, made: { commit: head, include: ".env\n", setup: COMMAND }, worktree: { folder: ready!.folder, ports: { first: 41010, count: 10 }, setup: { copied: [".env"], command: COMMAND, paneId: null, state: "succeeded", exitCode: 0 } } });
    expect(k.keeper.readyWorktrees()).toEqual([{ repo: k.repo, stands: true, kilobytes: 1_024 }]);
  });

  it("refuses keeping for a repository whose main checkout holds neither setup file, and keeps nothing", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const k = await keeperOf();
    await expect(k.keeper.setKeeping(made.repo, { setupCommand: null })).rejects.toThrow(noSetupSays(made.repo));
    expect([k.keeper.shown(made.repo), linked(made.repo), existsSync(join(k.runDir, READY_FILE))]).toEqual([null, [], false]);
  });

  it("refuses keeping with no command where `.worktreesetup` cannot be read, or where the main checkout names no `.worktreeinclude`, and leaves keeping as it stood", async () => {
    const k = await readyOne();
    const before = k.keeper.shown(k.repo);
    chmodSync(join(k.repo, ".worktreesetup"), 0o000);
    await expect(k.keeper.setKeeping(k.repo, { setupCommand: null })).rejects.toThrow(`The main checkout of ${basename(k.repo)} could not be read, so no worktree is kept ready with no setup command. Nothing was changed.`);
    chmodSync(join(k.repo, ".worktreesetup"), 0o644);
    rmSync(join(k.repo, ".worktreeinclude"));
    await expect(k.keeper.setKeeping(k.repo, { setupCommand: null })).rejects.toThrow(`A new worktree of ${basename(k.repo)} runs a setup command and copies no files, so a worktree kept ready with no setup command would hold no setup. Nothing was changed.`);
    expect([k.keeper.shown(k.repo), readKeepings(k.runDir).keepings.get(k.repo)?.command, linked(k.repo).length]).toEqual([before, COMMAND, 1]);
  });

  it("is ready once the copy is whole where keeping keeps no command, and starts none", async () => {
    const k = await keeperOf();
    writeFileSync(join(k.repo, ".worktreesetup"), "");
    await k.keeper.setKeeping(k.repo, { setupCommand: null });
    expect(await reaches(k.keeper, k.repo, "ready")).toMatchObject({ command: null, why: null });
    expect([k.started, k.kept, linked(k.repo).length]).toEqual([[], [], 1]);
  });

  it("fails where the command exits with another code, removes the worktree and frees its block, makes no new one while nothing it was made from changes, and makes one again once an included path changes, or once keeping is turned on again", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    const first = await startOf(k.started, 0);
    const from = k.lists.length;
    first.exit(1);
    expect(await reaches(k.keeper, k.repo, "failed")).toMatchObject({ why: "The setup command exited with 1.", commit: null });
    await until(() => (linkedMeanwhile(k.repo)?.length === 0 ? true : undefined), "the failed ready worktree's removal");
    // The failure is told in the send that says the worktree no longer stands, and no list reads the setup under way with no commit.
    expect(k.lists.slice(from).map((list) => [list?.state, list?.commit])).toEqual([["failed", null]]);
    expect(k.keeper.readyPorts()).toEqual([]);
    await k.keeper.refresh(k.repo);
    expect([k.started.length, k.keeper.shown(k.repo)?.state]).toEqual([1, "failed"]);
    writeFileSync(join(k.repo, ".env"), "KEY=changed, and longer\n");
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(readFileSync(join(linked(k.repo)[0]!.folder, ".env"), "utf8")).toBe("KEY=changed, and longer\n");
    // A failure again, after which the switch turned on with the same command makes one at once.
    writeFileSync(join(k.repo, ".env"), "KEY=changed once more\n");
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 2)).exit(1);
    await reaches(k.keeper, k.repo, "failed");
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    (await startOf(k.started, 3)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
  });

  it("makes the ready worktree again at a refresh where its folder was removed by hand", async () => {
    const k = await readyOne();
    const [removed] = linked(k.repo);
    git(k.repo, "worktree", "remove", "--force", "--force", removed!.folder);
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(linked(k.repo).map(({ folder, lock }) => [folder === removed!.folder, lock])).toEqual([[false, READY_REASON]]);
  });

  it("makes the ready worktree again at a refresh after a commit on the default base, ending the setup under way, and removes the one before", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    const first = await startOf(k.started, 0);
    const before = linked(k.repo)[0]!.folder;
    const moved = commitFile(k.repo, "next.txt");
    void k.keeper.refresh(k.repo);
    const second = await startOf(k.started, 1);
    expect(first.ended).toBe(true);
    second.exit(0);
    expect(await reaches(k.keeper, k.repo, "ready")).toMatchObject({ commit: moved });
    expect(linked(k.repo)).toEqual([expect.objectContaining({ head: moved, lock: READY_REASON })]);
    expect([existsSync(before), linked(k.repo)[0]!.folder === before]).toEqual([false, false]);
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await k.keeper.refresh(k.repo);
    expect([k.started.length, k.keeper.shown(k.repo)?.state]).toEqual([2, "ready"]);
  });

  it("holds the ready worktree, removes it and runs nothing where `.worktreesetup` holds another command than the one kept, and makes it again once keeping is turned on with that command", async () => {
    const k = await readyOne();
    writeFileSync(join(k.repo, ".worktreesetup"), "npm ci\n");
    await k.keeper.refresh(k.repo);
    expect(k.keeper.shown(k.repo)).toMatchObject({ command: COMMAND, why: COMMAND_CHANGED_READY, commit: null });
    expect([linked(k.repo), k.keeper.readyPorts(), k.started.length]).toEqual([[], [], 1]);
    k.approved.command = "npm ci\n";
    await k.keeper.setKeeping(k.repo, { setupCommand: "npm ci\n" });
    // Both setup files gone hold it too, with its own sentence.
    rmSync(join(k.repo, ".worktreesetup"));
    rmSync(join(k.repo, ".worktreeinclude"));
    await k.keeper.refresh(k.repo);
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", why: NO_SETUP_NOW });
    writeFileSync(join(k.repo, ".worktreesetup"), "npm ci\n");
    await k.keeper.setKeeping(k.repo, { setupCommand: "npm ci\n" });
    const next = await startOf(k.started, 1);
    expect(next.args.at(-1)).toBe("npm ci\n");
  });

  it("holds the ready worktree with the error's sentence where the main checkout cannot be read for it, as where `.worktreesetup` cannot be read or git cannot list the included paths, removes the one that stands, and makes it at a refresh once the read passes", async () => {
    const k = await keeperOf();
    const unread = "The main checkout could not be read for the ready worktree: ";
    chmodSync(join(k.repo, ".worktreesetup"), 0o000);
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await k.keeper.refresh(k.repo);
    // The error's message ends with a quote, and the sentence with a full stop after it, since the window shows a sentence after it.
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", commit: null, why: `${unread}EACCES: permission denied, open '${join(k.repo, ".worktreesetup")}'.` });
    expect([linked(k.repo), k.keeper.readyPorts(), k.started]).toEqual([[], [], []]);
    chmodSync(join(k.repo, ".worktreesetup"), 0o644);
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 0)).exit(0);
    expect(await reaches(k.keeper, k.repo, "ready")).toMatchObject({ why: null });
    // An index git cannot read leaves the included paths unlisted, and the ready worktree that stands is removed and held.
    const index = readFileSync(join(k.repo, ".git", "index"));
    writeFileSync(join(k.repo, ".git", "index"), "not an index");
    await k.keeper.refresh(k.repo);
    writeFileSync(join(k.repo, ".git", "index"), index);
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", commit: null, why: expect.stringMatching(new RegExp(`^${unread}.`, "u")) });
    expect([linked(k.repo), k.keeper.readyPorts()]).toEqual([[], []]);
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
  });

  it("sends no list that reads a ready worktree with no commit: a hold, a make again after the base moved and a turn-off each tell the state they leave the ready worktree in with the send that says it no longer stands", async () => {
    const k = await readyOne();
    const setupFile = join(k.repo, ".worktreesetup");
    let from = k.lists.length;
    chmodSync(setupFile, 0o000);
    await k.keeper.refresh(k.repo);
    // A refresh that holds it again with the same sentence sends nothing.
    await k.keeper.refresh(k.repo);
    chmodSync(setupFile, 0o644);
    expect(k.lists.slice(from).map((list) => [list?.state, list?.commit])).toEqual([["held", null]]);
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    from = k.lists.length;
    const moved = commitFile(k.repo, "next.txt");
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 2)).exit(0);
    expect(await reaches(k.keeper, k.repo, "ready")).toMatchObject({ commit: moved });
    expect([k.lists[from], k.lists.slice(from).filter((list) => list?.state === "ready" && list.commit === null)]).toEqual([expect.objectContaining({ state: "waiting", commit: null }), []]);
    from = k.lists.length;
    await k.keeper.setKeeping(k.repo, null);
    expect(k.lists.slice(from)).toEqual([null]);
  });

  it("tells the lists a ready worktree whose setup waits for its turn is gone, as it makes it again after a commit on the default base, though its state stays waiting", async () => {
    const k = await keeperOf();
    const held = (await k.turns.ask({ folder: "/work/other", name: "test", place: "build" }).turn)!;
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (k.turns.queue().length === 2 && k.keeper.shown(k.repo)?.state === "waiting" ? true : undefined), "the ready setup waiting for its turn");
    const from = k.lists.length;
    const moved = commitFile(k.repo, "next.txt");
    await k.keeper.refresh(k.repo);
    expect(k.lists.slice(from, from + 2).map((list) => [list?.state, list?.commit])).toEqual([["waiting", null], ["setting up", moved]]);
    held.end();
  });

  it("fails where an included path cannot be copied, starts no command and removes the worktree", async () => {
    const k = await keeperOf();
    chmodSync(join(k.repo, ".env"), 0o000);
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    expect((await reaches(k.keeper, k.repo, "failed")).why).toMatch(/^1 included path could not be copied; \.env: .*[^.]\.$/u);
    // The failure is told with the worktree gone from the state, before git's removal of its folder ends.
    await until(() => (linkedMeanwhile(k.repo)?.length === 0 ? true : undefined), "the failed ready worktree's removal");
    expect(k.started).toEqual([]);
  });

  it("gives a second repository's ready worktree a block apart from the first one's", async () => {
    const k = await readyOne();
    const other = temporaryRepository("other");
    cleanups.push(other.remove);
    writeFileSync(join(other.repo, ".worktreesetup"), COMMAND);
    k.repos.push(other.repo);
    await k.keeper.setKeeping(other.repo, { setupCommand: COMMAND });
    expect((await startOf(k.started, 1)).env).toMatchObject({ OWLERY_PORT: "41010" });
    expect(k.keeper.readyPorts()).toEqual([{ first: 41000, count: 10 }, { first: 41010, count: 10 }]);
  });

  it("holds the ready worktree where the worktrees that stand would pass the cap or the disk would fall under what is kept free, removing the one that stands, and makes it once the limit lets it", async () => {
    const k = await readyOne();
    const disk: PlanDisk = { freeBytes: 50e9, keepFreeBytes: 10e9, needsBytes: 1e9, standing: 3, cap: 2 };
    k.room.disk = disk;
    await k.keeper.refresh(k.repo);
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", why: "The 3 worktrees that stand, this ready one among them, pass the cap of 2." });
    expect([linked(k.repo), k.keeper.readyPorts()]).toEqual([[], []]);
    k.room.disk = { ...disk, standing: 2 };
    await k.keeper.refresh(k.repo);
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", why: "A ready worktree would be worktree 3 of a cap of 2." });
    k.room.disk = { ...disk, standing: 1, freeBytes: 10.5e9 };
    await k.keeper.refresh(k.repo);
    expect(k.keeper.shown(k.repo)).toMatchObject({ state: "held", why: "The disk would fall under the 10 GB kept free: 10.5 GB free, and a worktree of this repository takes 1000 MB." });
    expect(k.started).toHaveLength(1);
    k.room.disk = { ...disk, standing: 1, freeBytes: 12e9 };
    void k.keeper.refresh(k.repo);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
  });

  it("ends the setup under way, removes the ready worktree, frees its block and forgets the repository once keeping is turned off", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    const first = await startOf(k.started, 0);
    await k.keeper.setKeeping(k.repo, null);
    expect([first.ended, k.keeper.shown(k.repo), linked(k.repo), k.keeper.readyPorts(), [...readKeepings(k.runDir).keepings.keys()]]).toEqual([true, null, [], [], []]);
  });

  it("forgets in its file a repository the daemon keeps whose keeping the switch turned off, and lists its ready worktree as leaving, in the one write of the send that tells keeping off, before git's removal of that worktree ends", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    // Released at the case's end, before the keeper's close waits for the removal behind it, where an expectation failed first.
    cleanups.push(() => release());
    const steps = k.queue.steps;
    const from = k.files.length;
    const turnedOff = k.keeper.setKeeping(k.repo, null);
    await until(() => (k.queue.steps > steps ? true : undefined), "the removal, queued behind the change that holds the queue");
    // A stop between two writes would leave the keeping forgotten and the worktree named nowhere, so the send's own write lists it.
    expect([k.files.slice(from), linked(k.repo).map(({ lock }) => lock)]).toEqual([[{ keepings: new Map(), leaving: new Map([[ready, k.repo]]) }], [READY_REASON]]);
    release();
    await turnedOff;
    expect([readKeepings(k.runDir).leaving, linked(k.repo)]).toEqual([new Map(), []]);
  });

  it("lists in its file the ready worktree of a repository the daemon no longer keeps as leaving until git has removed it, while the lists show keeping off from the turn-off's send", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    // Released at the case's end, before the keeper's close waits for the removal behind it, where an expectation failed first.
    cleanups.push(() => release());
    const steps = k.queue.steps;
    const from = k.lists.length;
    k.repos.length = 0;
    k.keeper.turnOff(k.repo);
    await until(() => (k.queue.steps > steps ? true : undefined), "the removal, queued behind the change that holds the queue");
    expect([k.keeper.shown(k.repo), k.lists.slice(from), readKeepings(k.runDir), linked(k.repo).length]).toEqual([null, [null], { keepings: new Map(), leaving: new Map([[ready, k.repo]]) }, 1]);
    release();
    await until(() => (readKeepings(k.runDir).leaving.size === 0 ? true : undefined), "the file forgetting the ready worktree leaving");
    expect([linked(k.repo), k.lists.slice(from).every((list) => list === null)]).toEqual([[], true]);
  });

  it("forgets in its file a repository the daemon no longer keeps where no ready worktree of it stands, once keeping is turned off", async () => {
    const k = await keeperOf();
    k.room.disk = { freeBytes: 50e9, keepFreeBytes: 10e9, needsBytes: 1e9, standing: 0, cap: 0 };
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await reaches(k.keeper, k.repo, "held");
    k.repos.length = 0;
    k.keeper.turnOff(k.repo);
    await until(() => (readKeepings(k.runDir).keepings.has(k.repo) ? undefined : true), "the file forgetting the repository");
    expect([k.keeper.shown(k.repo), linked(k.repo), readKeepings(k.runDir).leaving]).toEqual([null, [], new Map()]);
  });

  it("keeps listing in its file as leaving the ready worktree of a repository the daemon no longer keeps whose removal the daemon's close kept from running, and the next start removes that worktree", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    // Released at the case's end, before the keeper's close waits for the removal behind it, where an expectation failed first.
    cleanups.push(() => release());
    const steps = k.queue.steps;
    k.repos.length = 0;
    k.keeper.turnOff(k.repo);
    await until(() => (k.queue.steps > steps ? true : undefined), "the removal, queued behind the change that holds the queue");
    // The daemon closes: the change under way ends, and the removal queued behind it starts nothing.
    k.queue.closed = true;
    release();
    await k.keeper.close();
    expect([readKeepings(k.runDir).leaving, linked(k.repo).length]).toEqual([new Map([[ready, k.repo]]), 1]);
    k.queue.closed = false;
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo), linked(k.repo), readKeepings(k.runDir)]).toEqual([null, [], { keepings: new Map(), leaving: new Map() }]);
  });

  it("keeps listing in its file as leaving the ready worktree of a repository the daemon no longer keeps that git did not remove, while keeping is turned on and off for the repository again, and the next start removes that worktree", async () => {
    const k = await readyOne();
    const stuck = linked(k.repo)[0]!.folder;
    const gitDir = join(k.repo, ".git");
    k.repos.length = 0;
    // The main checkout's repository is away while the removal runs, so git refuses it.
    renameSync(gitDir, `${gitDir}-away`);
    k.keeper.turnOff(k.repo);
    // A refresh asked now is a step behind the turn-off's, so its end is after the turn-off's.
    await k.keeper.refresh(k.repo);
    renameSync(`${gitDir}-away`, gitDir);
    expect([readKeepings(k.runDir).leaving, linked(k.repo).map(({ folder }) => folder)]).toEqual([new Map([[stuck, k.repo]]), [stuck]]);
    k.repos.push(k.repo);
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await startOf(k.started, 1);
    await k.keeper.setKeeping(k.repo, null);
    expect(readKeepings(k.runDir)).toEqual({ keepings: new Map(), leaving: new Map([[stuck, k.repo]]) });
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo), linked(k.repo), readKeepings(k.runDir)]).toEqual([null, [], { keepings: new Map(), leaving: new Map() }]);
  });

  it("finds keeping off at its next start for a repository added again after git refused to remove its ready worktree, and that start removes the worktree and runs no setup", async () => {
    const k = await readyOne();
    const gitDir = join(k.repo, ".git");
    k.repos.length = 0;
    // The main checkout's repository is away while the removal runs, so git refuses it.
    renameSync(gitDir, `${gitDir}-away`);
    k.keeper.turnOff(k.repo);
    // A refresh asked now is a step behind the turn-off's, so its end is after the turn-off's.
    await k.keeper.refresh(k.repo);
    renameSync(`${gitDir}-away`, gitDir);
    // The person adds the repository again, and leaves keeping off.
    k.repos.push(k.repo);
    await k.keeper.close();
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo), linked(k.repo), readKeepings(k.runDir), k.started.length]).toEqual([null, [], { keepings: new Map(), leaving: new Map() }, 1]);
  });

  it("removes at its start the ready worktree its file lists as leaving where a stop during git's removal left it unlocked, as a daemon of release 0.8.0 unlocked it first", async () => {
    const k = await readyOne();
    const ready = linked(k.repo)[0]!.folder;
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    // Released at the case's end, before the keeper's close waits for the removal behind it, where an expectation failed first.
    cleanups.push(() => release());
    const steps = k.queue.steps;
    k.repos.length = 0;
    k.keeper.turnOff(k.repo);
    await until(() => (k.queue.steps > steps ? true : undefined), "the removal, queued behind the change that holds the queue");
    // A daemon of release 0.8.0 is killed after its unlock and before git's removal ends: the worktree stands unlocked, and the removal never runs.
    git(k.repo, "worktree", "unlock", ready);
    k.queue.closed = true;
    release();
    await k.keeper.close();
    expect(linked(k.repo).map(({ folder, lock }) => [folder, lock])).toEqual([[ready, null]]);
    k.queue.closed = false;
    const next = k.again();
    await next.start();
    expect([existsSync(ready), linked(k.repo), readKeepings(k.runDir)]).toEqual([false, [], { keepings: new Map(), leaving: new Map() }]);
  });

  it("removes at its start each ready worktree its file lists as leaving in the visit of that worktree's own repository, and keeps listing it after a start that could not list that repository's worktrees", async () => {
    const k = await keeperOf();
    const other = temporaryRepository();
    cleanups.push(other.remove);
    const leftover = join(other.root, "project", ".owlery-ready-a1b2c3");
    git(other.repo, "worktree", "add", "--quiet", "--detach", leftover);
    await k.keeper.close();
    writeKeepings(k.runDir, new Map(), new Map([[leftover, other.repo]]));
    const gitDir = join(other.repo, ".git");
    renameSync(gitDir, `${gitDir}-away`);
    const unlisted = k.again();
    await unlisted.start();
    await unlisted.close();
    renameSync(`${gitDir}-away`, gitDir);
    expect([existsSync(leftover), readKeepings(k.runDir).leaving]).toEqual([true, new Map([[leftover, other.repo]])]);
    const next = k.again();
    await next.start();
    expect([linked(other.repo), readKeepings(k.runDir)]).toEqual([[], { keepings: new Map(), leaving: new Map() }]);
  });

  it("removes at its start a ready worktree its file names while it was set up, and makes a new one; a ready one it names stays", async () => {
    const k = await keeperOf();
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await startOf(k.started, 0);
    const cut = linked(k.repo)[0]!.folder;
    // The daemon stopped while the command ran: its close ended the command, and the file names the worktree as set up.
    await k.keeper.close();
    const next = k.again();
    await next.start();
    const remade = await startOf(k.started, 1);
    expect([existsSync(cut), linked(k.repo).map(({ folder }) => folder)]).toEqual([false, [remade.cwd]]);
    remade.exit(0);
    await reaches(next, k.repo, "ready");
    await next.close();
    const third = k.again();
    await third.start();
    expect([linked(k.repo).map(({ folder }) => folder), third.shown(k.repo)?.state, k.started.length]).toEqual([[remade.cwd], "ready", 2]);
  });

  it("turns keeping off at its start for a repository the daemon no longer keeps, and removes its ready worktree", async () => {
    const k = await readyOne();
    await k.keeper.close();
    k.repos.length = 0;
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo), linked(k.repo), [...readKeepings(k.runDir).keepings.keys()]]).toEqual([null, [], []]);
  });

  it("removes at its start each worktree locked with its reason that no file names, as after the file was lost, and never one locked with another reason or none", async () => {
    const k = await readyOne();
    const own = linked(k.repo)[0]!.folder;
    const other = join(k.root, "project", "locked-by-hand");
    const plain = join(k.root, "project", "plain");
    git(k.repo, "worktree", "add", "--quiet", "--detach", "--lock", "--reason", "kept by hand", other);
    git(k.repo, "worktree", "add", "--quiet", "--detach", plain);
    await k.keeper.close();
    writeFileSync(join(k.runDir, READY_FILE), "not json");
    const next = k.again();
    await next.start();
    expect([next.shown(k.repo), existsSync(own), linked(k.repo).map(({ folder, lock }) => [folder, lock])]).toEqual([null, false, [[other, "kept by hand"], [plain, null]]]);
  });

  it("takes the ready worktree for a creation at its commit that was shown the command it ran: moves it unlocked to the creation's folder, gives its setup marked taken ready and its block, names the take in its file until the creation is done, and then begins a new one apart from the work item's block", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const ready = linked(k.repo)[0]!.folder;
    const folder = join(k.root, "project", "fix-the-login-bug");
    const taken = await k.keeper.take(k.repo, head, folder, COMMAND);
    expect(taken?.setup).toEqual({ copied: [".env"], copiedCount: 1, failedCopies: [], command: COMMAND, paneId: null, state: "succeeded", exitCode: 0, failure: null, startedAt: AT, endedAt: AT, takenReady: true });
    expect(taken?.ports).toEqual({ first: 41000, count: 10 });
    expect([linked(k.repo), existsSync(ready), readFileSync(join(folder, ".env"), "utf8")]).toEqual([[{ folder, head, detached: true, lock: null }], false, "KEY=main\n"]);
    expect([k.keeper.shown(k.repo), k.keeper.readyPorts()]).toEqual([{ command: COMMAND, state: "waiting", commit: null, why: null, since: AT }, []]);
    expect(readKeepings(k.runDir).keepings.get(k.repo)).toMatchObject({ worktree: null, taking: { from: ready, to: folder } });
    // The creation stores its work item with the block, then says it is done.
    k.holders.push(folder);
    k.held.push(taken!.ports!);
    taken!.done();
    expect(readKeepings(k.runDir).keepings.get(k.repo)?.taking).toBeNull();
    const next = await startOf(k.started, 1);
    expect(next.env).toMatchObject({ OWLERY_PORT: "41010" });
    next.exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(linked(k.repo).map(({ folder: listed, lock }) => `${String(listed === folder)} ${String(lock)}`).sort()).toEqual([`false ${READY_REASON}`, "true null"]);
  });

  it("takes none where the ready worktree is not ready, the creation starts from another commit or was shown another command, a setup file or an included path changed since it was made, the included paths cannot be listed, or the keeper closed, and leaves it standing", async () => {
    const k = await keeperOf();
    const head = git(k.repo, "rev-parse", "main").trim();
    const folder = join(k.root, "project", "fix-the-login-bug");
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    const first = await startOf(k.started, 0);
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    first.exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(await k.keeper.take(k.repo, "b".repeat(40), folder, COMMAND)).toBeNull();
    expect(await k.keeper.take(k.repo, head, folder, "npm ci\n")).toBeNull();
    expect(await k.keeper.take(k.repo, head, folder, null)).toBeNull();
    writeFileSync(join(k.repo, ".env"), "KEY=changed, and longer\n");
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    writeFileSync(join(k.repo, ".env"), "KEY=main\n");
    writeFileSync(join(k.repo, ".worktreeinclude"), ".env\n# and nothing else\n");
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    // An index git cannot read leaves the included paths unlisted, and the take is refused, not thrown.
    writeFileSync(join(k.repo, ".worktreeinclude"), ".env\n");
    const index = readFileSync(join(k.repo, ".git", "index"));
    writeFileSync(join(k.repo, ".git", "index"), "not an index");
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    writeFileSync(join(k.repo, ".git", "index"), index);
    expect([k.keeper.shown(k.repo)?.state, linked(k.repo).map(({ lock }) => lock), existsSync(folder)]).toEqual(["ready", [READY_REASON], false]);
    // A keeper the daemon's close closed takes none of a ready worktree nothing changed.
    const closed = await readyOne();
    await closed.keeper.close();
    expect(await closed.keeper.take(closed.repo, git(closed.repo, "rev-parse", "main").trim(), join(closed.root, "project", "late"), COMMAND)).toBeNull();
    expect(linked(closed.repo).map(({ lock }) => lock)).toEqual([READY_REASON]);
  });

  it("removes the ready worktree where git refuses the take's move, as of a folder removed by hand, takes none, and begins a new one", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const ready = linked(k.repo)[0]!.folder;
    rmSync(ready, { recursive: true, force: true });
    const folder = join(k.root, "project", "fix-the-login-bug");
    expect(await k.keeper.take(k.repo, head, folder, COMMAND)).toBeNull();
    expect([linked(k.repo), existsSync(folder), readKeepings(k.runDir).keepings.get(k.repo)?.taking]).toEqual([[], false, null]);
    (await startOf(k.started, 1)).exit(0);
    await reaches(k.keeper, k.repo, "ready");
    expect(linked(k.repo)).toEqual([expect.objectContaining({ head, lock: READY_REASON })]);
  });

  it("removes at its start the folder a take the daemon stopped in had moved the ready worktree to, where no work item holds it, keeps it where one does, removes the ready worktree it unlocked and did not move, and makes a new ready worktree", async () => {
    const k = await readyOne();
    const head = git(k.repo, "rev-parse", "main").trim();
    const cut = join(k.root, "project", "cut-short");
    expect(await k.keeper.take(k.repo, head, cut, COMMAND)).not.toBeNull();
    await k.keeper.close();
    const next = k.again();
    await next.start();
    expect([existsSync(cut), readKeepings(k.runDir).keepings.get(k.repo)?.taking]).toEqual([false, null]);
    (await startOf(k.started, 1)).exit(0);
    await reaches(next, k.repo, "ready");
    const kept = join(k.root, "project", "stored");
    expect(await next.take(k.repo, head, kept, COMMAND)).not.toBeNull();
    k.holders.push(kept);
    await next.close();
    const third = k.again();
    await third.start();
    expect(linked(k.repo).map(({ folder }) => folder)).toContain(kept);
    // A take cut between its unlock and its move leaves the ready worktree unlocked where it stood, which the file names.
    (await startOf(k.started, 2)).exit(0);
    await reaches(third, k.repo, "ready");
    const unlocked = linked(k.repo).find(({ lock }) => lock === READY_REASON)!.folder;
    git(k.repo, "worktree", "unlock", unlocked);
    await third.close();
    const file = JSON.parse(readFileSync(join(k.runDir, READY_FILE), "utf8")) as { repositories: Record<string, { worktree: unknown; taking: unknown }> };
    Object.assign(file.repositories[k.repo]!, { worktree: null, taking: { from: unlocked, to: join(k.root, "project", "never-moved") } });
    writeFileSync(join(k.runDir, READY_FILE), JSON.stringify(file));
    await k.again().start();
    expect(existsSync(unlocked)).toBe(false);
  });

  it("chooses a ready worktree's block in the queue of changes, so a work item stored while a creation held the queue keeps its block apart", async () => {
    const k = await keeperOf();
    let release = (): void => {};
    void k.queueChange(() => new Promise<void>((resolve) => (release = resolve)));
    await k.keeper.setKeeping(k.repo, { setupCommand: COMMAND });
    await until(() => (k.queue.steps === 2 ? true : undefined), "the ready worktree's make, queued behind the creation");
    // The creation that holds the queue stores its work item with the first block, as a creation that took the ready worktree does.
    k.held.push({ first: 41000, count: 10 });
    release();
    expect((await startOf(k.started, 0)).env).toMatchObject({ OWLERY_PORT: "41010" });
  });
});
