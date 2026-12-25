// layer: daemon
// The person's approval of a repository's setup command (#1094) over a
// running daemon: a creation, a hand-over, a restore, a setup run again and
// a ready worktree run no command the person has not approved for that
// repository, make their work item all the same and say so, and the approval
// a creation or the settings give is kept with the repository, reaches every
// client and is forgotten with it. Each case reads which commands the daemon
// asked its setup's pane to run from a stand-in that notes the command and
// refuses the start, so no case starts a pane, a pty or an agent. What a
// release's opening and its take-on run stands in `daemon-releases.test.ts`,
// a setup that runs in its pane in `daemon-panes-setup.test.ts`, and the
// judgment itself in `setup-command.test.ts` and `worktree-setup.test.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { MachineReader } from "../src/daemon/machine";
import { UNAPPROVED_READY } from "../src/daemon/ready-worktree";
import { APPROVAL_MOVED, COMMAND_CHANGED_SINCE_APPROVED } from "../src/daemon/setup-command";
import { COMMAND_CHANGED } from "../src/daemon/worktree-setup";
import { VIEWED, create, picking } from "./creation-issues-cases";
import { answerTo, archiveRemoving, restorePlanOf } from "./daemon-archive-cases";
import { READING } from "./daemon-machine-cases";
import { approveSetup, cleanups, client, daemon } from "./daemon-run";
import { git, temporaryRepository } from "./repositories";

const COMMAND = "pnpm install\n";
/** The same command less its last character. */
const CUT = "pnpm install";

/** A stand-in for the command of a setup's pane, which notes each command it is asked for, does what `at` does then, and starts nothing. */
function noted(at: () => void = () => {}) {
  const asked: string[] = [];
  const setupCommandFor = (command: string): never => {
    asked.push(command);
    at();
    throw new Error("no pane in this case");
  };
  return { asked, setupCommandFor };
}

/** A repository whose main checkout holds the ignored `.env`, a `.worktreeinclude` that names it and a `.worktreesetup` that holds `COMMAND`, none of which git tracks, with a run folder beside it. */
function repositoryWithCommand(name?: string) {
  const made = temporaryRepository(name);
  cleanups.push(made.remove);
  writeFileSync(join(made.repo, ".gitignore"), ".env\n");
  git(made.repo, "add", ".gitignore");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  writeFileSync(join(made.repo, ".env"), "KEY=main\n");
  writeFileSync(join(made.repo, ".worktreeinclude"), ".env\n");
  writeFileSync(join(made.repo, ".worktreesetup"), COMMAND);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  return { ...made, runDir };
}

type Made = ReturnType<typeof repositoryWithCommand>;

/** A daemon on the repository's run folder whose setups' commands are noted, with a client that was told what it holds. */
async function running(made: Made, at?: () => void, more: Partial<DaemonOptions> = {}) {
  const { asked, setupCommandFor } = noted(at);
  const { daemon: d, url } = await daemon({ runDir: made.runDir, worktreesRoot: made.root, setupCommandFor, now: () => 1234, ...more });
  const c = await client(url);
  await c.message("ready");
  return { d, url, c, asked };
}

let creations = 100;
/** Creates a work item with no pane in the repository, whose form showed `COMMAND` unless `more` says otherwise, and gives it as the answer carries it. */
async function made(c: Awaited<ReturnType<typeof client>>, repo: string, more: Record<string, unknown> = {}) {
  const requestId = creations++;
  c.send({ type: "createWorkItem", requestId, repo, title: `Work ${String(requestId)}`, cols: 80, rows: 24, setupCommand: COMMAND, ...more });
  return (await c.message("workItemCreated", (m) => m.requestId === requestId)).workItem;
}

/** What the daemon's plan of a work item says of the repository's command. */
async function planned(c: Awaited<ReturnType<typeof client>>, repo: string) {
  const requestId = creations++;
  c.send({ type: "planWorkItem", requestId, repo, title: "Planned" });
  const { setupCommand, setupCommandFrom } = await c.message("workItemPlan", (m) => m.requestId === requestId);
  return [setupCommand, setupCommandFrom];
}

/** The approvals the run folder's `repositories.json` holds, one for each repository. */
const stored = (runDir: string) => (JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { setupApproved?: unknown }[] }).repositories.map(({ setupApproved }) => setupApproved);
/** The approvals a client is told of as it comes, one for each repository. */
const listed = async (url: string) => (await (await client(url)).message("ready")).repositories.map(({ setupApproved }) => setupApproved);

/** How a setup reads whose command ran no command for want of an approval. */
const UNAPPROVED = { copied: [".env"], command: COMMAND, paneId: null, state: "succeeded", failure: null, unapproved: true };
const CHANGED = { paneId: null, state: "failed", failure: COMMAND_CHANGED_SINCE_APPROVED };

describe("the person's approval of a repository's setup command", () => {
  it("runs nothing at a creation that carries no approval, copies the included paths, makes the work item, records the command as not approved, and keeps no approval (S1)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await running(repo);
    expect(await planned(c, repo.repo)).toEqual([COMMAND, "unapproved"]);
    const item = await made(c, repo.repo);
    expect(item.setup).toMatchObject(UNAPPROVED);
    // A value that is not true is no approval.
    expect((await made(c, repo.repo, { approvesSetup: "yes" })).setup).toMatchObject(UNAPPROVED);
    expect([asked, await listed(url), readFileSync(join(item.worktree, ".env"), "utf8")]).toEqual([[], [null], "KEY=main\n"]);
  });

  it("keeps the command a creation approves in the store before its setup starts, runs it, and runs it for the next creation and after a restart with no approval asked again (S2, S14)", async () => {
    const repo = repositoryWithCommand();
    const atStart: unknown[] = [];
    const { d, url, c, asked } = await running(repo, () => atStart.push(stored(repo.runDir)));
    const first = await made(c, repo.repo, { approvesSetup: true });
    expect([asked, atStart, first.setup?.unapproved]).toEqual([[COMMAND], [[COMMAND]], undefined]);
    await made(c, repo.repo);
    expect([asked, await listed(url), await planned(c, repo.repo)]).toEqual([[COMMAND, COMMAND], [COMMAND], [COMMAND, "approved"]]);
    await d.close();
    const next = await running(repo);
    expect([await listed(next.url), await planned(next.c, repo.repo)]).toEqual([[COMMAND], [COMMAND, "approved"]]);
    await made(next.c, repo.repo);
    expect(next.asked).toEqual([COMMAND]);
  });

  it("refuses a creation that approves a command the file does not hold, makes nothing and keeps no approval, and runs nothing for one that approves no text", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await running(repo);
    expect(await answerTo(c, { type: "createWorkItem", repo: repo.repo, title: "Moved on", cols: 80, rows: 24, setupCommand: "pnpm ci\n", approvesSetup: true })).toMatchObject({ type: "error", message: APPROVAL_MOVED });
    expect((await (await client(url)).message("ready")).workItems).toEqual([]);
    expect((await made(c, repo.repo, { approvesSetup: true, setupCommand: undefined })).setup).toMatchObject({ command: COMMAND, state: "failed", failure: COMMAND_CHANGED });
    expect([asked, await listed(url)]).toEqual([[], [null]]);
  });

  it("asks again after a change of one character: a creation that shows the changed command runs nothing, says that it changed since it was approved, and runs it once it approves it (S3)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await running(repo);
    await made(c, repo.repo, { approvesSetup: true });
    writeFileSync(join(repo.repo, ".worktreesetup"), CUT);
    expect(await planned(c, repo.repo)).toEqual([CUT, "unapproved"]);
    expect((await made(c, repo.repo, { setupCommand: CUT })).setup).toMatchObject({ ...CHANGED, command: CUT });
    expect([asked, await listed(url)]).toEqual([[COMMAND], [COMMAND]]);
    await made(c, repo.repo, { setupCommand: CUT, approvesSetup: true });
    expect([asked, await listed(url)]).toEqual([[COMMAND, CUT], [CUT]]);
  });

  it("takes an approval of one repository for none of another that holds the same command", async () => {
    const [one, two] = [repositoryWithCommand("one"), repositoryWithCommand("two")];
    const { url, c, asked } = await running(one);
    await made(c, one.repo, { approvesSetup: true });
    expect((await made(c, two.repo)).setup).toMatchObject(UNAPPROVED);
    expect([asked, await listed(url), await planned(c, two.repo)]).toEqual([[COMMAND], [COMMAND, null], [COMMAND, "unapproved"]]);
  });

  it("judges each work item of a hand-over as its setup begins: one approval runs the command for the first, and a change of the file after that runs nothing for the next, which is made all the same (S4)", async () => {
    let change = (): void => {};
    const { asked, setupCommandFor } = noted(() => change());
    const { repo, gh, c } = await picking(true, { setupCommandFor });
    gh.answer("view-8", { out: JSON.stringify({ ...VIEWED, number: 8, title: "Hand over a second issue", url: "https://github.com/owner/project/issues/8" }) });
    writeFileSync(join(repo, ".worktreesetup"), COMMAND);
    const handOver = (requestId: number, more: object) => create(repo, requestId, { issues: [7, 8], handOver: true, route: { route: "whole", destination: "pull-request" }, setupCommand: COMMAND, ...more });
    const setups = async (requestId: number) => {
      const done = await c.message("done", (m) => m.requestId === requestId);
      const lists = c.messages.slice(0, c.messages.indexOf(done)).flatMap((m) => (m.type === "inbox" ? [m.workItems] : [])).at(-1) ?? [];
      return lists.slice(-2).map((item) => item.setup);
    };
    c.send(handOver(1, {}));
    expect(await setups(1)).toMatchObject([{ unapproved: true, state: "succeeded" }, { unapproved: true, state: "succeeded" }]);
    expect(asked).toEqual([]);
    change = () => writeFileSync(join(repo, ".worktreesetup"), CUT);
    c.send(handOver(2, { approvesSetup: true }));
    expect(await setups(2)).toMatchObject([{ command: COMMAND, failure: "The setup pane could not start: no pane in this case" }, { ...CHANGED, command: CUT }]);
    expect(asked).toEqual([COMMAND]);
  });

  it("restores a work item and runs its setup again with their copies and no command while the command is not approved, says so in the restore's plan, and runs it once it is (S5)", async () => {
    const repo = repositoryWithCommand();
    const { c, asked } = await running(repo);
    const item = await made(c, repo.repo);
    const setupOf = async () => (await c.until(() => c.messages.flatMap((m) => (m.type === "inbox" ? [m.workItems] : [])).at(-1)?.find(({ id }) => id === item.id))).setup;
    const again = () => answerTo(c, { type: "runSetup", workItemId: item.id, cols: 80, rows: 24, setupCommand: COMMAND });
    const restored = async () => {
      expect(await archiveRemoving(c, item.id)).toMatchObject({ type: "done" });
      const plan = await restorePlanOf(c, item.id);
      expect(await answerTo(c, { type: "restoreWorkItem", id: item.id, stamp: plan.stamp, setupCommand: plan.setupCommand, cols: 80, rows: 24 })).toMatchObject({ type: "done" });
      return [plan.setupCommandFrom, await setupOf()];
    };
    expect(await again()).toMatchObject({ type: "done" });
    expect(await setupOf()).toMatchObject({ ...UNAPPROVED, copied: [] });
    expect(await restored()).toMatchObject(["unapproved", { command: COMMAND, state: "succeeded", unapproved: true }]);
    writeFileSync(join(repo.repo, ".worktreesetup"), CUT);
    await approveSetup(c, CUT);
    writeFileSync(join(repo.repo, ".worktreesetup"), COMMAND);
    await again();
    expect(await setupOf()).toMatchObject(CHANGED);
    expect(await restored()).toMatchObject(["unapproved", CHANGED]);
    expect(asked).toEqual([]);
    await approveSetup(c, COMMAND);
    await again();
    expect(asked).toEqual([COMMAND]);
    expect((await restored())[0]).toBe("approved");
    expect(asked).toEqual([COMMAND, COMMAND]);
  });

  it("keeps the settings' approval and takes it back, tells every client of each, and runs nothing for a form drawn before another client took it back (S6, S13)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await running(repo);
    c.send({ type: "addRepository", requestId: 1, folder: repo.repo });
    await c.message("done", (m) => m.requestId === 1);
    const other = await client(url);
    await other.message("ready");
    await approveSetup(c, COMMAND);
    await other.message("inbox", (m) => m.repositories[0]?.setupApproved === COMMAND);
    expect([stored(repo.runDir), await planned(other, repo.repo)]).toEqual([[COMMAND], [COMMAND, "approved"]]);
    other.messages.length = 0;
    await approveSetup(c, null);
    await other.message("inbox", (m) => m.repositories[0]?.setupApproved === null);
    expect((await made(other, repo.repo)).setup).toMatchObject(UNAPPROVED);
    expect([asked, stored(repo.runDir)]).toEqual([[], [undefined]]);
  });

  it("refuses the settings' approval of a command the file does not hold now, or no longer holds at all, and sets nothing of that message", async () => {
    const repo = repositoryWithCommand();
    const { url, c } = await running(repo);
    c.send({ type: "addRepository", requestId: 1, folder: repo.repo });
    await c.message("done", (m) => m.requestId === 1);
    await approveSetup(c, COMMAND);
    writeFileSync(join(repo.repo, ".worktreesetup"), CUT);
    const save = () => answerTo(c, { type: "setRepository", id: 1, name: "Renamed", setupApproved: "pnpm ci\n" });
    expect(await save()).toMatchObject({ type: "error", message: APPROVAL_MOVED });
    rmSync(join(repo.repo, ".worktreesetup"));
    // The sentence is true where the file holds another command and where it holds none.
    expect(await save()).toMatchObject({ type: "error", message: ".worktreesetup no longer holds the command shown to you, so nothing was approved. If it holds another command now, read that one and choose again." });
    const [kept] = (await (await client(url)).message("ready")).repositories;
    expect([kept?.customName, kept?.setupApproved]).toEqual([null, COMMAND]);
    // An approval is taken back whatever the file holds.
    await approveSetup(c, null);
    expect(await listed(url)).toEqual([null]);
  });

  it("forgets the approval with a repository it removes, so the repository added again holds none (S15)", async () => {
    const repo = repositoryWithCommand();
    const { url, c, asked } = await running(repo);
    c.send({ type: "addRepository", requestId: 1, folder: repo.repo });
    await c.message("done", (m) => m.requestId === 1);
    await approveSetup(c, COMMAND);
    c.send({ type: "removeRepository", requestId: 2, id: 1, workItems: [], running: { panes: [], headless: [] } });
    await c.message("done", (m) => m.requestId === 2);
    expect((await made(c, repo.repo)).setup).toMatchObject(UNAPPROVED);
    expect([asked, await listed(url)]).toEqual([[], [null]]);
  });

  it("runs nothing where the approval it kept cannot be read, or a build before the approvals wrote the store (S8)", async () => {
    for (const kept of [{ setupApproved: 7 }, { setupApproved: [COMMAND] }, {}]) {
      const repo = repositoryWithCommand();
      writeFileSync(join(repo.runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: repo.repo, name: null, icon: null, defaultBase: null, hidden: false, groups: [], accountId: null, personMerges: null, addedAt: 1, workItems: [], ...kept }] }));
      const { d, c, asked } = await running(repo);
      expect((await made(c, repo.repo)).setup, JSON.stringify(kept)).toMatchObject(UNAPPROVED);
      expect(asked).toEqual([]);
      await d.close();
    }
  });

  it("holds the ready worktree of a repository whose command is not approved, gives a creation none, and settles it anew as the settings or a creation approve the command and as the approval is taken back (S7)", async () => {
    const repo = repositoryWithCommand();
    // A disk under what is kept free holds the ready worktree of an approved command too, with another sentence, so no case starts its command.
    const machine: MachineReader = { read: () => ({ ...READING, disk: { ...READING.disk!, freeBytes: 1e9 } }), memoryOf: () => Promise.resolve(new Map()), sizeOf: () => Promise.resolve(null) };
    const { c, asked } = await running(repo, undefined, { machine });
    c.send({ type: "addRepository", requestId: 1, folder: repo.repo });
    await c.message("done", (m) => m.requestId === 1);
    const says = async (approved: boolean) => {
      const inbox = await c.message("inbox", (m) => m.repositories[0]?.readyWorktree?.why != null && (m.repositories[0].readyWorktree.why === UNAPPROVED_READY) !== approved);
      c.messages.length = 0;
      return inbox.repositories[0]?.readyWorktree;
    };
    c.send({ type: "setRepository", requestId: 2, id: 1, keepReady: { setupCommand: COMMAND } });
    expect(await says(false)).toMatchObject({ state: "held", commit: null });
    expect((await made(c, repo.repo)).setup).toMatchObject(UNAPPROVED);
    await approveSetup(c, COMMAND);
    expect(await says(true)).toMatchObject({ state: "held", why: expect.stringContaining("kept free") });
    await approveSetup(c, null);
    expect(await says(false)).toMatchObject({ state: "held", why: UNAPPROVED_READY });
    expect(asked).toEqual([]);
    await made(c, repo.repo, { approvesSetup: true });
    expect(await says(true)).toMatchObject({ state: "held", why: expect.stringContaining("kept free") });
    expect(asked).toEqual([COMMAND]);
  });
});
