// layer: daemon
// A person's save of a file of a work item's worktree from its Files tab, as
// a `Daemon` answers it over its socket (`src/daemon/daemon-hand-git.ts`,
// `saveWorktreeFile`): the read that says whether a file can be edited and
// whether its save commits, the save in the worktree's turn with its commit,
// the lists' word of what holds a hand act, the inspection each way a saved
// edit reaches the branch leaves, and what the daemon's close leaves of a
// save under way. Every daemon runs on the fake adapter, on a temporary
// repository, and no case starts an agent or a pane. What the save writes
// and commits, and each refusal of a file, is `hand-save.test.ts`'s, and
// whether what runs holds a save, for each thing that holds it, is
// `hand-git-act.test.ts`'s: a refusal here is one case end to end of each
// read the daemon hands those decisions.
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { readOf } from "../src/daemon/hand-save";
import { stageWorld, standing } from "./chain-run";
import { type Client, client, storedWorlds, withStoredWorkItems } from "./daemon-run";
import { type Answer, asked, nextRequestId } from "./hand-git-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

type Cleanups = (() => Promise<void> | void)[];
const cleanupsAfter: Cleanups[] = [];
afterEach(async () => {
  for (const each of cleanupsAfter.splice(0)) for (const cleanup of each.splice(0).reverse()) await cleanup();
});

/** The cleanups of one case, run after it. */
function caseCleanups(): Cleanups {
  const cleanups: Cleanups = [];
  cleanupsAfter.push(cleanups);
  return cleanups;
}

const stored = storedWorlds(["Saved by hand"]);
/** The world of a work item whose chain cleared it. */
const clearedWork = world(() => stageWorld("cleared"));
/** The work item `Held chain` as `standing` builds it. */
const heldWork = world(() => stageWorld("built", ["Held chain"]));

type Asking = Pick<Client, "send" | "until" | "messages">;

/** Reads the file at a path of the work item's worktree, and gives the daemon's answer or the error's sentence. */
const readFile = (c: Asking, workItemId: number, path: string): Promise<Answer<"worktreeFile"> | string> => asked(c, "worktreeFile", { type: "readWorktreeFile", workItemId, path, since: null });

/** Sends a `saveWorktreeFile`, and gives the daemon's answer or the error's sentence. */
const saved = (c: Asking, workItemId: number, save: Record<string, unknown>): Promise<Answer<"worktreeFileSaved"> | string> => asked(c, "worktreeFileSaved", { type: "saveWorktreeFile", workItemId, ...save });

/** A save of the file at a path with the text and the message given, from the bytes the disk holds now. */
const saveOf = (worktree: string, path: string, text: string, message = "Fix a line by hand") => ({ path, text, read: readOf(readFileSync(join(worktree, path))), message });

const head = (worktree: string): string => git(worktree, "rev-parse", "HEAD").trim();

/** Writes a hook of the repository the worktree belongs to, as a stand-in. */
function hook(worktree: string, name: string, body: string): void {
  const hooks = resolve(worktree, git(worktree, "rev-parse", "--git-path", "hooks").trim());
  mkdirSync(hooks, { recursive: true });
  standIn(join(hooks, name), body);
}

/** A `pre-commit` hook that notes its start in `holding` and waits until `release` stands, or its folder is gone. */
function heldHook(worktree: string, folder: string): { holding: string; release: () => void } {
  const holding = join(folder, "holding");
  const go = join(folder, "release");
  hook(worktree, "pre-commit", `touch '${holding}'\nwhile [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done`);
  return { holding, release: () => writeFileSync(go, "") };
}

/**
 * A file system monitor of the worktree's repository (`core.fsmonitor`) that
 * holds the `git status` whose words are those of the read of the paths no
 * commit holds (`commit-reads.ts#uncommittedPaths`), which the chain's start
 * makes among its checks: it notes that git's start in `holding` and waits
 * until `release` stands, or its folder is gone. It answers every git with a
 * failure, which has git read the worktree itself.
 */
function heldStatus(worktree: string, folder: string): { holding: string; release: () => void } {
  const holding = join(folder, "holding");
  const go = join(folder, "release");
  const monitor = standIn(join(folder, "monitor"), [`case "$(ps -o args= -p "$PPID")" in`, `  *" status --no-renames --ignore-submodules=dirty --porcelain=v1 -z --untracked-files=all") touch '${holding}'; while [ ! -f '${go}' ] && [ -e "$0" ]; do sleep 0.05; done ;;`, "esac", "exit 1"].join("\n"));
  git(worktree, "config", "core.fsmonitor", monitor);
  return { holding, release: () => writeFileSync(go, "") };
}

describe("a save over the daemon's socket", () => {
  it("reads a tracked file as one whose save commits, saves it in the worktree's turn with a hook that finds a program on the login shell's PATH alone, and answers the commit; the lists carry no hold (H1, H2, H3, E4)", async () => {
    const cleanups = caseCleanups();
    const base = realpathSync(mkdtempSync(join(tmpdir(), "owlery-save-")));
    cleanups.push(() => rmSync(base, { recursive: true, force: true }));
    const bin = join(base, "login-bin");
    mkdirSync(bin);
    standIn(join(bin, "owlery-hook-probe"), `echo ran > '${join(base, "probed")}'`);
    const { c, workItems } = await withStoredWorkItems(stored(["Saved by hand"]), { gateEnv: { ...(process.env as Record<string, string>), PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}` } });
    const a = workItems[0]!;
    writeFileSync(join(a.worktree, "notes.txt"), "one\ntwo\n");
    git(a.worktree, "add", "notes.txt");
    git(a.worktree, "commit", "--quiet", "-m", "notes");
    hook(a.worktree, "pre-commit", "owlery-hook-probe");
    expect(a.handHeld).toBeNull();
    const read = await readFile(c, a.id, "notes.txt");
    expect(read).toMatchObject({ type: "worktreeFile", text: "one\ntwo\n", edit: { read: readOf(Buffer.from("one\ntwo\n")), readOnly: null, commits: true } });
    const answer = await saved(c, a.id, { path: "notes.txt", text: "one\ntwo, by hand\n", read: typeof read === "string" ? "" : read.edit?.read, message: "Fix the second line" });
    expect(answer).toEqual({ type: "worktreeFileSaved", requestId: expect.any(Number), workItemId: a.id, path: "notes.txt", commit: head(a.worktree), uncommitted: null });
    expect(git(a.worktree, "log", "-1", "--format=%s", "--name-only").trim()).toBe("Fix the second line\n\nnotes.txt");
    expect(readFileSync(join(a.worktree, "notes.txt"), "utf8")).toBe("one\ntwo, by hand\n");
    expect(existsSync(join(base, "probed"))).toBe(true);
  });

  it("refuses a request of another shape, a work item it lists none under, a file changed on disk and a save that would commit with an empty message, each with its sentence and nothing written (E8)", async () => {
    const { c, workItems } = await withStoredWorkItems(stored(["Saved by hand"]));
    const a = workItems[0]!;
    writeFileSync(join(a.worktree, "notes.txt"), "one\n");
    git(a.worktree, "add", "notes.txt");
    git(a.worktree, "commit", "--quiet", "-m", "notes");
    const save = saveOf(a.worktree, "notes.txt", "never\n");
    expect(await saved(c, a.id, { ...save, path: "../outside.txt" })).toBe("Nothing was saved: Owlery saves a file only by its path inside the work item's worktree, and `../outside.txt` is no such path.");
    expect(await saved(c, a.id, { ...save, text: 7 })).toBe("Nothing was saved: the request carries no text.");
    expect(await saved(c, 42, save)).toBe("no work item 42");
    expect(await saved(c, a.id, { ...save, message: "" })).toBe("Nothing was saved: the message is empty.");
    writeFileSync(join(a.worktree, "notes.txt"), "theirs\n");
    expect(await saved(c, a.id, save)).toBe("Nothing was saved: `notes.txt` changed on disk since the edit began.");
    expect(readFileSync(join(a.worktree, "notes.txt"), "utf8")).toBe("theirs\n");
  });

  it("refuses a save while the work item's chain runs and once it is archived, in the words the lists carry as its hold, and writes nothing (H1, E2, E8)", async () => {
    const cleanups = caseCleanups();
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, workItems } = await standing(cleanups, ["Held chain"], { world: heldWork, roleAdapter: fakeAdapter({ work: () => held }) });
    const { id, worktree } = workItems[0]!;
    const save = saveOf(worktree, "feature.txt", "A greeting, held\n");
    expect(await c.until(() => (c.workItem(id)?.handHeld === null ? true : undefined))).toBe(true);
    expect(await c.startChain(id)).toBe("done");
    expect(await c.until(() => c.workItem(id)?.handHeld ?? undefined)).toBe("A stage of the work item's chain is running.");
    expect(await saved(c, id, save)).toBe("Nothing was saved: a stage of the work item's chain is running. Save it once that has ended.");
    expect(readFileSync(join(worktree, "feature.txt"), "utf8")).toBe("A greeting\n");
    release();
    await c.chain(id, "stopped");
    expect(await c.until(() => (c.workItem(id)?.handHeld === null ? true : undefined))).toBe(true);
    expect(await asked(c, "done", { type: "archiveWorkItem", id, running: { panes: [], headless: [] } })).toMatchObject({ type: "done" });
    expect(await c.until(() => c.workItem(id)?.handHeld ?? undefined)).toBe(`Work item ${String(id)} is archived, restore it first.`);
    expect(await saved(c, id, saveOf(worktree, "feature.txt", "A greeting, archived\n"))).toBe(`Nothing was saved: work item ${String(id)} is archived, restore it first.`);
    expect(readFileSync(join(worktree, "feature.txt"), "utf8")).toBe("A greeting\n");
  });
});

describe("saves in the worktree's turn", () => {
  it("keeps a save whose turn read the work item free when a session of it starts during the save's commit, refuses a save whose turn comes after that start, and of two saves of one file from the same text takes the first and refuses the second as a file changed on disk (E11, E12, E19)", async () => {
    const cleanups = caseCleanups();
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-save-turn-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, d, workItems, url } = await standing(cleanups, ["Held chain"], { world: heldWork, roleAdapter: fakeAdapter({ work: () => held }) });
    const { id, worktree } = workItems[0]!;
    const phone = await client(url);
    await phone.message("ready");
    const gate = heldHook(worktree, folder);
    const started = saveOf(worktree, "feature.txt", "A greeting, first\n");
    const first = saved(c, id, started);
    await c.until(() => (existsSync(gate.holding) ? true : undefined));
    // The second save and the session's start come while the first save holds the worktree's turn in its hook, so the second's turn comes after the first's, and the session, which takes no turn, works while the first's commit runs.
    const second = saved(phone, id, { ...started, text: "A greeting, second\n" });
    const session = await d.startRoleSession(id, "Hold the worktree.", { role: "proofer", stage: "round" });
    // A headless session's change sends no lists (`daemon-role-sessions.ts#RoleSessionsSubject.headlessChanged`), so the case reads the session's own message.
    await c.message("headless", (m) => m.headless.id === session.id && m.headless.state === "working");
    gate.release();
    const answer = await first;
    expect(answer).toMatchObject({ type: "worktreeFileSaved", commit: head(worktree), uncommitted: null });
    expect(git(worktree, "show", "HEAD:feature.txt")).toBe("A greeting, first\n");
    expect(await second).toBe("Nothing was saved: a session of the work item, or an agent it started, is working. Save it once that has ended.");
    release();
    await c.message("headless", (m) => m.headless.id === session.id && (m.headless.state === "finished" || m.headless.state === "failed"));
    // The same two saves once nothing holds the work item: the second, from the text the first started from, meets the first's write.
    const again = saveOf(worktree, "feature.txt", "A greeting, again\n");
    const [one, two] = await Promise.all([saved(c, id, again), saved(phone, id, { ...again, text: "A greeting, other\n" })]);
    expect(one).toMatchObject({ type: "worktreeFileSaved", uncommitted: null });
    expect(two).toBe("Nothing was saved: `feature.txt` changed on disk since the edit began.");
    expect(readFileSync(join(worktree, "feature.txt"), "utf8")).toBe("A greeting, again\n");
  });

  it("refuses a save that arrives while a chain's start reads whether the chain can start, since the start holds the worktree's turn from before those reads until the chain runs (E11, E20)", async () => {
    const cleanups = caseCleanups();
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-save-start-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, workItems } = await standing(cleanups, ["Held chain"], { world: heldWork, roleAdapter: fakeAdapter({ work: () => held }) });
    const { id, worktree } = workItems[0]!;
    expect(await c.until(() => (c.workItem(id)?.handHeld === null ? true : undefined))).toBe(true);
    const status = heldStatus(worktree, folder);
    const started = c.startChain(id);
    // The start is inside its checks, held in its read of the paths no commit holds, with nothing stored running.
    await c.until(() => (existsSync(status.holding) ? true : undefined));
    const answer = saved(c, id, saveOf(worktree, "feature.txt", "A greeting, saved during the start\n"));
    // The daemon takes a client's messages in their order, so once the lists' read is answered the save was asked.
    expect(await asked(c, "done", { type: "readLists" })).toMatchObject({ type: "done" });
    status.release();
    expect(await answer).toBe("Nothing was saved: a stage of the work item's chain is running. Save it once that has ended.");
    expect(readFileSync(join(worktree, "feature.txt"), "utf8")).toBe("A greeting\n");
    expect(await started).toBe("done");
    release();
    await c.chain(id, "stopped");
  });

  it("ends git where the daemon closes during a save's held hook, so nothing is committed and the file stands written and not staged, writes nothing for a save whose turn comes after the close, and sends no answer (E16)", async () => {
    const cleanups = caseCleanups();
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-save-close-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    // The close waits 200 ms for the commit under way before it ends it: the case asserts that the commit is ended, and no length of the wait.
    const { d, c, workItems } = await withStoredWorkItems(stored(["Saved by hand"]), { commitCloseWaitMs: 200 });
    const a = workItems[0]!;
    writeFileSync(join(a.worktree, "notes.txt"), "one\n");
    git(a.worktree, "add", "notes.txt");
    git(a.worktree, "commit", "--quiet", "-m", "notes");
    const gate = heldHook(a.worktree, folder);
    const before = head(a.worktree);
    const requestId = nextRequestId();
    c.send({ type: "saveWorktreeFile", requestId, workItemId: a.id, ...saveOf(a.worktree, "notes.txt", "one, closed\n") });
    await c.until(() => (existsSync(gate.holding) ? true : undefined));
    // A second save, of a file whose save commits nothing, waits for the turn the first holds, so its turn comes after the close.
    writeFileSync(join(a.worktree, "later.txt"), "later\n");
    const laterId = nextRequestId();
    c.send({ type: "saveWorktreeFile", requestId: laterId, workItemId: a.id, ...saveOf(a.worktree, "later.txt", "later, after the close\n", "") });
    // The daemon takes a client's messages in their order, so once the lists' read is answered the second save was asked.
    expect(await asked(c, "done", { type: "readLists" })).toMatchObject({ type: "done" });
    await d.close();
    expect(head(a.worktree)).toBe(before);
    expect(readFileSync(join(a.worktree, "notes.txt"), "utf8")).toBe("one, closed\n");
    expect(git(a.worktree, "status", "--porcelain", "--", "notes.txt")).toBe(" M notes.txt\n");
    expect(readFileSync(join(a.worktree, "later.txt"), "utf8")).toBe("later\n");
    expect(c.messages.filter((m) => "requestId" in m && (m.requestId === requestId || m.requestId === laterId))).toEqual([]);
  });
});

describe("each way a saved edit reaches the branch, on a cleared inspection", () => {
  it("keeps the inspection cleared after a refused save of a closing record, a save of an ignored file and a save of a file that held uncommitted work, and lapses it after a save that commits (E20)", async () => {
    const cleanups = caseCleanups();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const { id, worktree } = workItems[0]!;
    const cleared = await c.until(() => (c.workItem(id)?.inspection?.state === "cleared" ? c.workItem(id)?.inspection : undefined));
    const stillCleared = async (): Promise<void> => {
      expect(await asked(c, "done", { type: "readLists" })).toMatchObject({ type: "done" });
      expect(c.workItem(id)?.inspection).toEqual(cleared);
    };
    const before = head(worktree);
    const record = git(worktree, "ls-files", "--", "*inspection.md").trim();
    expect(record).toMatch(/^agentory\/threads\/[^/]+\/inspection\.md$/u);
    expect(await readFile(c, id, record)).toMatchObject({ edit: { readOnly: `\`${record}\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.`, commits: false } });
    expect(await saved(c, id, saveOf(worktree, record, "Verdict: cleared, by hand\n"))).toBe(`Nothing was saved: \`${record}\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.`);
    await stillCleared();
    appendFileSync(resolve(worktree, git(worktree, "rev-parse", "--git-path", "info/exclude").trim()), ".env\n");
    writeFileSync(join(worktree, ".env"), "SECRET=1\n");
    expect(await saved(c, id, saveOf(worktree, ".env", "SECRET=2\n", ""))).toMatchObject({ commit: null, uncommitted: "Git ignores `.env`, so nothing was committed." });
    await stillCleared();
    writeFileSync(join(worktree, "feature.txt"), "A greeting, not committed\n");
    expect(await saved(c, id, saveOf(worktree, "feature.txt", "A greeting, saved over uncommitted work\n", ""))).toMatchObject({ commit: null });
    await stillCleared();
    expect(head(worktree)).toBe(before);
    git(worktree, "checkout", "--quiet", "--", "feature.txt");
    const answer = await saved(c, id, saveOf(worktree, "feature.txt", "A greeting, by hand\n", "Change the greeting by hand"));
    expect(answer).toMatchObject({ type: "worktreeFileSaved", commit: head(worktree), uncommitted: null });
    expect(await c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id)?.inspection : undefined))).toMatchObject({ state: "lapsed", commit: cleared?.commit });
  });

  it("keeps the inspection cleared, with no commit marked as the one that lapsed it, after a `pr.md` and a `pr.ko.md` committed with git after the verdict as a run under the AgenticSeal plugin commits them, refuses a save of each, and marks the next commit that changes a source file as the lapse (S6, S8 of #1189)", async () => {
    const cleanups = caseCleanups();
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, commitPollMs: 50 });
    const { id, worktree } = workItems[0]!;
    const cleared = await c.until(() => (c.workItem(id)?.inspection?.state === "cleared" ? c.workItem(id)?.inspection : undefined));
    const directory = git(worktree, "ls-files", "--", "*inspection.md").trim().replace(/\/inspection\.md$/u, "");
    /** Commits the files with git, as the plugin's run commits its report, and gives the work item once the daemon has read the new head. */
    const committed = async (files: Record<string, string>, subject: string) => {
      for (const [path, text] of Object.entries(files)) writeFileSync(join(worktree, path), text);
      git(worktree, "add", "--all");
      git(worktree, "commit", "--quiet", "-m", subject, "-m", `IADD-Routing: ${directory.split("/").at(-1) ?? ""}`);
      const at = head(worktree);
      return { at, read: await c.until(() => (at.startsWith(c.workItem(id)?.commits?.[0]?.hash ?? "-") ? c.workItem(id) : undefined)) };
    };
    const report = await committed({ [`${directory}/pr.md`]: "The report\n" }, "chore: write the pull request's report");
    expect(report.read.inspection).toEqual(cleared);
    const translated = await committed({ [`${directory}/pr.ko.md`]: "보고\n", [`${directory}/pr.md`]: "The report, edited\n" }, "chore: write the report in Korean");
    expect(translated.read.inspection).toEqual(cleared);
    expect(translated.read.commitMarks?.filter(({ by }) => by === "lapse")).toEqual([]);
    for (const record of [`${directory}/pr.md`, `${directory}/pr.ko.md`]) {
      const sentence = `\`${record}\` is a closing record of the work item, which no reading of the inspection counts as a change, so Owlery saves none from the window.`;
      expect(await readFile(c, id, record), record).toMatchObject({ edit: { readOnly: sentence, commits: false } });
      expect(await saved(c, id, saveOf(worktree, record, "Rewritten by hand\n")), record).toBe(`Nothing was saved: ${sentence}`);
    }
    expect(head(worktree)).toBe(translated.at);
    const source = await committed({ "feature.txt": "A greeting, after the report\n" }, "fix: change the greeting after the report");
    const lapsed = await c.until(() => (c.workItem(id)?.inspection?.state === "lapsed" ? c.workItem(id) : undefined));
    expect(lapsed.inspection).toMatchObject({ state: "lapsed", commit: cleared?.commit });
    // The walk to the commit that lapsed it leaves the two reports out, as the check does.
    expect(lapsed.commitMarks?.filter(({ by }) => by === "lapse")).toEqual([{ commit: source.at, by: "lapse" }]);
  });
});
