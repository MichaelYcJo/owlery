// layer: pty
// The person's own git acts in a work item's Changes tab, as a `Daemon`
// answers them over its socket (`src/daemon/daemon-hand-git.ts`): a file or a
// hunk staged or unstaged in the worktree's turn, and each refusal in the
// daemon's words, for what holds the work item and for a work item or a
// worktree that cannot take the act. Every daemon runs on the fake adapter,
// on a temporary repository, and no case starts an agent. What git does with
// each act is `index-acts.test.ts`'s.
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import type { Daemon } from "../src/daemon/daemon";
import { dispatch, type Handlers } from "../src/daemon/daemon-handlers";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { DiffHunk } from "../src/shared/protocol-diff";
import { standing } from "./chain-run";
import { type Client, client, daemonWithoutBranch, heldGit, noBranchWorld, PROOFER, withWorkItems } from "./daemon-run";
import { git } from "./repositories";
import { world } from "./worlds";

/** Twelve lines, so a change of the second and of the eleventh are two hunks of three lines of context. */
const LINES = Array.from({ length: 12 }, (_, at) => `line ${String(at + 1)}`);

/** Commits `two.txt` of `LINES` and `.gitignore` naming `.env` on the work item's branch, then changes the second and the eleventh line of `two.txt` and writes `.env`, neither staged. */
function twoHunks(worktree: string): void {
  writeFileSync(join(worktree, "two.txt"), `${LINES.join("\n")}\n`);
  writeFileSync(join(worktree, ".gitignore"), ".env\n");
  git(worktree, "add", "two.txt", ".gitignore");
  git(worktree, "commit", "--quiet", "-m", "files");
  writeFileSync(join(worktree, "two.txt"), `${LINES.map((line, at) => (at === 1 || at === 10 ? `${line}, changed` : line)).join("\n")}\n`);
  writeFileSync(join(worktree, ".env"), "SECRET=1\n");
}

let nextRequest = 1000;

type Answer<K extends ServerMessage["type"]> = Extract<ServerMessage, { type: K }>;

/** Sends a request, as whatever the case gives, and gives the answer the daemon sent it: its kind's message, or the error's sentence. */
async function asked<K extends ServerMessage["type"]>(c: Pick<Client, "send" | "until" | "messages">, answer: K, request: Record<string, unknown>): Promise<Answer<K> | string> {
  const requestId = nextRequest++;
  c.send({ ...request, requestId });
  const got: ServerMessage = await c.until(() => c.messages.find((m) => (m.type === answer || m.type === "error") && "requestId" in m && m.requestId === requestId));
  return got.type === "error" ? got.message : (got as Answer<K>);
}

/** The hunks of a path in a source, as the daemon sends them to the Changes tab. */
async function hunksOf(c: Client, workItemId: number, kind: "staged" | "unstaged", path: string): Promise<DiffHunk[]> {
  const got = await asked(c, "diffFile", { type: "readDiffFile", workItemId, source: { kind }, path });
  if (typeof got === "string" || got.body.kind !== "text") throw new Error(`${path} reads as ${JSON.stringify(got)}`);
  return got.body.hunks;
}

/** Sends a `changeIndex`, and gives the daemon's answer or the error's sentence. */
const changed = (c: Pick<Client, "send" | "until" | "messages">, workItemId: number, act: unknown, path: unknown, hunk: unknown): Promise<Answer<"indexChanged"> | string> => asked(c, "indexChanged", { type: "changeIndex", workItemId, act, path, hunk });

/** What the index holds against `HEAD`, as `git diff --cached` prints it with no context. */
const inIndex = (worktree: string): string => git(worktree, "diff", "--cached", "--unified=0", "--no-color");

/** A work item with two unstaged hunks of `two.txt`, on a daemon of its own, and the first hunk as the daemon sends it. */
async function withTwoHunks(options: Parameters<typeof withWorkItems>[1] = {}) {
  const given = await withWorkItems(["Staged by hand"], options);
  const a = given.workItems[0]!;
  twoHunks(a.worktree);
  const [first, second] = await hunksOf(given.c, a.id, "unstaged", "two.txt");
  return { ...given, a, first: first!, second: second! };
}

/** The cleanups of the cases that build a world through `chain-run.ts`, run after each case. */
const cleanupsAfter: (() => Promise<void> | void)[][] = [];
afterEach(async () => {
  for (const each of cleanupsAfter.splice(0)) for (const cleanup of each.splice(0).reverse()) await cleanup();
});

/** The world of a work item with no branch yet. */
const noBranch = world(() => noBranchWorld());

/** A pane of the work item whose agent says it is working, and its session's id. */
async function workingPane(d: Daemon, c: Client, workItemId: number): Promise<number> {
  const requestId = nextRequest++;
  c.send({ type: "start", kind: "claude", cols: 80, rows: 24, requestId, workItemId });
  const { session } = await c.message("started", (m) => m.requestId === requestId);
  d.agentEvent(session.id, "UserPromptSubmit", {});
  return session.id;
}

describe("the index acts over the daemon's socket", () => {
  it("stages one hunk of two and answers `indexChanged`, so the source `unstaged` read again holds the other alone, and unstages it from the source `staged` (scenarios 1 and 3)", async () => {
    const { c, a, first, second } = await withTwoHunks();
    expect(await changed(c, a.id, "stage", "two.txt", first)).toEqual({ type: "indexChanged", requestId: expect.any(Number), workItemId: a.id, act: "stage", path: "two.txt" });
    expect(inIndex(a.worktree)).toContain("+line 2, changed\n");
    expect(inIndex(a.worktree)).not.toContain("line 11");
    expect(await hunksOf(c, a.id, "unstaged", "two.txt")).toEqual([second]);
    const [staged] = await hunksOf(c, a.id, "staged", "two.txt");
    expect(await changed(c, a.id, "unstage", "two.txt", staged)).toMatchObject({ type: "indexChanged", act: "unstage", path: "two.txt" });
    expect(inIndex(a.worktree)).toBe("");
    // A whole file, staged and unstaged by the same message with no hunk.
    expect(await changed(c, a.id, "stage", "two.txt", null)).toMatchObject({ type: "indexChanged", act: "stage" });
    expect(inIndex(a.worktree)).toContain("+line 11, changed\n");
    expect(await changed(c, a.id, "unstage", "two.txt", null)).toMatchObject({ type: "indexChanged", act: "unstage" });
    expect(inIndex(a.worktree)).toBe("");
  });

  it("refuses a path the ignore rules name, a request of another shape and a work item it lists none under, each in its own words, and stages nothing (scenario 6)", async () => {
    const { c, a, first } = await withTwoHunks();
    expect(await changed(c, a.id, "stage", ".env", null)).toBe("Nothing was staged: the repository's ignore rules name `.env`, and Owlery stages no path they name.");
    const envHunk = { header: "@@ -0,0 +1 @@", oldStart: 0, oldLines: 0, newStart: 1, newLines: 1, lines: [{ kind: "added", text: "SECRET=1", old: null, new: 1 }] };
    expect(await changed(c, a.id, "stage", ".env", envHunk)).toBe("Nothing was staged: the repository's ignore rules name `.env`, and Owlery stages no path they name.");
    expect(await changed(c, a.id, "add", "two.txt", null)).toBe('Owlery knows no index act "add": it stages and unstages.');
    for (const path of ["../outside.txt", "/etc/passwd", "", "a//b", 7]) expect(await changed(c, a.id, "stage", path, null), String(path)).toBe(`Owlery stages a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`);
    for (const hunk of [7, { ...first, lines: "none" }, { ...first, oldStart: -1 }, { ...first, lines: [{ kind: "moved", text: "x" }] }, undefined]) expect(await changed(c, a.id, "stage", "two.txt", hunk), JSON.stringify(hunk)).toBe("The request names no hunk as the Changes tab reads one, nor null for the whole file.");
    expect(await changed(c, 42, "stage", "two.txt", null)).toBe("no work item 42");
    expect(inIndex(a.worktree)).toBe("");
  });

  it("refuses staging and unstaging while a live pane of the work item works, while a headless session of it works, while a pane's stage stands and while the worktree's broad gate holds its turn, naming which, and changes nothing (scenario 7)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { d, c, a, first } = await withTwoHunks({ roleAdapter: fakeAdapter({ work: () => held }) });
    const refusals: string[] = [];
    const refused = async (): Promise<void> => {
      refusals.push(String(await changed(c, a.id, "stage", "two.txt", first)), String(await changed(c, a.id, "unstage", "two.txt", null)));
    };
    const pane = await workingPane(d, c, a.id);
    await refused();
    // The session asks the person for a permission in the middle of the round, so it is not working, and its stage stands.
    d.stageTold({ is: "stage", folder: a.worktree, pane, kind: "round", round: 1, model: null });
    d.agentEvent(pane, "PermissionRequest", { tool_name: "Bash" });
    await refused();
    d.stageTold({ is: "stage-ended", folder: a.worktree });
    const gate = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: true }).turn;
    await refused();
    gate?.end();
    await d.startRoleSession(a.id, "Quick?", PROOFER);
    await refused();
    release();
    expect(refusals).toEqual([
      "Nothing was staged: a session of the work item is working. Stage it once that has ended.",
      "Nothing was unstaged: a session of the work item is working. Unstage it once that has ended.",
      "Nothing was staged: a pane of the work item is running a stage of its chain. Stage it once that has ended.",
      "Nothing was unstaged: a pane of the work item is running a stage of its chain. Unstage it once that has ended.",
      "Nothing was staged: the worktree's broad gate is running or waits for its turn. Stage it once that has ended.",
      "Nothing was unstaged: the worktree's broad gate is running or waits for its turn. Unstage it once that has ended.",
      "Nothing was staged: a session of the work item is working. Stage it once that has ended.",
      "Nothing was unstaged: a session of the work item is working. Unstage it once that has ended.",
    ]);
    expect(inIndex(a.worktree)).toBe("");
  });

  it("refuses staging while the work item's chain runs, naming the chain, and stages nothing (scenario 7)", async () => {
    const chainCleanups: (() => Promise<void> | void)[] = [];
    cleanupsAfter.push(chainCleanups);
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, workItems } = await standing(chainCleanups, ["Held chain"], { roleAdapter: fakeAdapter({ work: () => held }) });
    const { id, worktree } = workItems[0]!;
    expect(await c.startChain(id)).toBe("done");
    writeFileSync(join(worktree, "feature.txt"), "A greeting, changed\n");
    expect(await changed(c, id, "stage", "feature.txt", null)).toBe("Nothing was staged: a stage of the work item's chain is running. Stage it once that has ended.");
    release();
    expect(inIndex(worktree)).toBe("");
  });

  it("refuses staging in a work item whose folder is gone, that is archived or has no branch, staging where the worktree is not on the branch, and unstaging where a merge is under way, with the sentence why (scenario 8)", async () => {
    const { c, a, first, sessions } = await withTwoHunks();
    git(a.worktree, "checkout", "--quiet", "-b", "elsewhere");
    expect(await changed(c, a.id, "stage", "two.txt", first)).toBe(`Nothing was staged: the worktree is not on the branch ${a.branch ?? ""}.`);
    git(a.worktree, "checkout", "--quiet", "-");
    const marker = git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim();
    writeFileSync(resolve(a.worktree, marker), `${git(a.worktree, "rev-parse", "HEAD").trim()}\n`);
    expect(await changed(c, a.id, "unstage", "two.txt", null)).toBe("Nothing was unstaged: a merge is under way in the worktree.");
    rmSync(resolve(a.worktree, marker));
    expect(await asked(c, "done", { type: "archiveWorkItem", id: a.id, running: { panes: sessions.map(({ id }) => id), headless: [] } })).toMatchObject({ type: "done" });
    expect(await changed(c, a.id, "stage", "two.txt", first)).toBe(`Nothing was staged: work item ${String(a.id)} is archived, restore it first.`);
    expect(inIndex(a.worktree)).toBe("");

    const other = await withWorkItems(["Folder gone"]);
    const b = other.workItems[0]!;
    rmSync(b.worktree, { recursive: true, force: true });
    expect(await changed(other.c, b.id, "stage", "two.txt", null)).toBe(`Nothing was staged: the folder of work item ${String(b.id)} is gone: ${b.worktree}.`);

    const branchless = await daemonWithoutBranch(noBranch);
    expect(await changed(branchless.c, 1, "stage", "lone.txt", null)).toBe("Nothing was staged: the work item has no branch yet.");
  });

  it("runs two acts of one worktree one at a time, so the second reads the file again after the first and is refused as stale; fails with git's words where another git holds the index's lock, and leaves the lock (scenario 15)", async () => {
    const { c, a, first, url, made } = await withTwoHunks();
    const phone = await client(url);
    await phone.message("ready");
    const gitHeld = heldGit(made.base, '[ "$2" = apply ]');
    const one = changed(c, a.id, "stage", "two.txt", first);
    await c.until(() => (gitHeld.waiting() ? true : undefined));
    const two = changed(phone, a.id, "stage", "two.txt", first);
    // A wait that measures time on purpose: a second act that did not wait for the first's turn would read the file and reach its own held `git apply` within it, and then fail with git's words rather than as stale.
    await new Promise((resolve) => setTimeout(resolve, 500));
    gitHeld.release();
    expect(await one).toMatchObject({ type: "indexChanged" });
    expect(await two).toBe("Nothing was staged: `two.txt` changed since the view read it, and no longer holds that hunk.");
    expect(inIndex(a.worktree).match(/line 2, changed/gu)?.length).toBe(1);

    const lock = resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "index.lock").trim());
    writeFileSync(lock, "");
    expect(await changed(c, a.id, "stage", "two.txt", null)).toContain("index.lock");
    expect(existsSync(lock)).toBe(true);
    rmSync(lock);
  });

  it("is refused by a daemon whose table holds no handler of it, as a daemon of an earlier build refuses a request it does not know (scenario 17)", () => {
    const sent: ServerMessage[] = [];
    const message = { type: "changeIndex", requestId: 7, workItemId: 1, act: "stage", path: "two.txt", hunk: null } as ClientMessage;
    dispatch({} as Handlers, {} as never, message, (_socket, answer) => sent.push(answer));
    expect(sent).toEqual([{ type: "error", requestId: 7, unknown: true, message: 'This daemon does not know the request "changeIndex".' }]);
  });
});

