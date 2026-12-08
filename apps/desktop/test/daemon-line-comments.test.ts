// layer: daemon
// The line comments as a `Daemon` answers them over its socket
// (`src/daemon/daemon-line-comments.ts`): the add, which reads a comment's
// lines again from git, the edit and the removal, the comments a second
// daemon on the same run folder reads, the send that commits them as one
// batch and starts the daemon's chain or leaves the batch for a pane's
// chain, the send's refusals, and the comments a delete drops. Every daemon
// runs on the fake adapter, on a copy of a world of real git whose work item
// stands built or cleared, and no case starts an agent. Starting a `Daemon`
// needs this layer.
import { chmodSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { reviewedSays } from "../src/daemon/chain/says";
import { batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { ACROSS_HUNKS, CARRIAGE_RETURN, CHAIN_RUNS, DIRECT_ROUTE, LINES_GONE, NOTHING_PENDING, NO_RECORDS, NO_SPAN, NO_WORDS, SESSION_WORKS, batchOpenSays, looseSays, noFixPassSays, notPendingSays, paneStageSays, spanAddress, spanLines, tooManyChars, unlocatableSays } from "../src/daemon/daemon-line-comments";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { LINE_COMMENTS_FILE } from "../src/daemon/line-comments";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { DiffSource } from "../src/shared/protocol-diff";
import { LINE_COMMENT_CHARS, type LineComment } from "../src/shared/protocol-line-comments";
import { REVIEW_ALONE, clean, commitFix, noted, roles } from "./chain-roles";
import { writeAlone } from "./chain-command-run";
import { client, heldGit, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { BUNDLE } from "./daemon-role-sessions-cases";
import { branchOf, git } from "./repositories";
import { pause } from "./waits";
import { sharedWorld } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` built, with no record of its own, built once for a run and shared by its files (`worlds.ts#sharedWorld`). */
const builtWork = sharedWorld("chain-run.ts", stageWorld, "built");
/** The work item `Cleared work` whose head the inspector cleared, built once for a run and shared by its files (`worlds.ts#sharedWorld`). */
const clearedWork = sharedWorld("chain-run.ts", stageWorld, "cleared");

const BRANCH: DiffSource = { kind: "branch" };
const RECORD = `${DIRECTORY}/trail/comments/batch-1.md`;
const NONE_RUNNING = { panes: [], headless: [] };

/** A client of `standing`'s, as its `asked` and `until` give it. */
type Client = Awaited<ReturnType<typeof standing>>["c"];

let nextRequest = 1000;

/** Sends a request of the line comments and gives the daemon's answer: its kind's message, or the error's sentence. */
async function asked(c: Client, request: Record<string, unknown> & { type: ClientMessage["type"] }): Promise<Exclude<Extract<ServerMessage, { requestId: number }>, { type: "error" }> | string> {
  const got = await c.asked({ ...request, requestId: nextRequest++ } as Extract<ClientMessage, { requestId: number }>);
  return got.type === "error" ? got.message : got;
}

/** The pending comments an answer of the line comments holds, or the error's sentence. */
async function commentsOf(c: Client, request: Record<string, unknown> & { type: ClientMessage["type"] }): Promise<LineComment[] | string> {
  const got = await asked(c, request);
  return typeof got === "string" ? got : got.type === "lineComments" ? got.comments : `an answer of the kind ${got.type}`;
}

/** Adds a comment on the branch's changes, from the line `first` to the line `last` of `path`, both ends named on the new side where `side` names no other. */
const add = (c: Client, id: number, path: string, first: number, last: number, text: string, { side = "new", ...more }: Record<string, unknown> = {}) => commentsOf(c, { type: "addLineComment", workItemId: id, source: BRANCH, path, start: { side, line: first }, end: { side, line: last }, text, ...more });

/** The send's answer, or the error's sentence. */
async function sent(c: Client, id: number): Promise<Extract<ServerMessage, { type: "lineCommentsSent" }> | string> {
  const got = await asked(c, { type: "sendLineComments", workItemId: id });
  return typeof got === "string" || got.type === "lineCommentsSent" ? got : `an answer of the kind ${got.type}`;
}

/** Commits on the work item's branch a second file of two lines, then the routing of the review alone, so the branch holds two files after its base and the work item's directory. */
function withRecords(worktree: string, branch: string): void {
  write(worktree, "docs/notes.md", "# Notes\nThe greeting greets.\n");
  commitAll(worktree, "docs: note the greeting");
  write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, branch, TODAY, null, REVIEW_ALONE));
  commitAll(worktree, "chore: declare the work item's routing");
}

/** A close block as a record committed by hand holds one under a comment. */
const close = (verdict: string, answer?: string): string => ["```iadd", `verdict: ${verdict}`, ...(answer === undefined ? [] : [`answer: ${answer}`]), "```", ""].join("\n");

/** The record with a close block appended at the end of each comment's section the closes name. */
function closed(text: string, closes: Record<number, string>): string {
  let out = text;
  for (const [number, block] of Object.entries(closes).sort(([a], [b]) => Number(b) - Number(a))) {
    const next = `### ${String(Number(number) + 1)}. `;
    out = out.includes(next) ? out.replace(next, `${block}\n${next}`) : `${out}\n${block}`;
  }
  return out;
}

describe("the pending line comments over the daemon's socket", () => {
  it("adds a comment on a line and on a span with the lines git draws for it now, keeps a commit named by a short hash whole, edits and removes one, refuses what H2 refuses, counts them in the lists, and a second daemon on the same run folder reads the same comments in the same order (acceptance rows 3, 4, 5 and 16)", async () => {
    const { c, d, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    write(a.worktree, "crlf.txt", "one\r\ntw\ro\r\n");
    commitAll(a.worktree, "feat: write two lines that end in a carriage return");
    const commit = head(a.worktree);

    const one = await add(c, a.id, "feature.txt", 1, 1, "  End the greeting with a full stop.\r\nPlease.  ");
    expect(one).toEqual([{ id: 1, source: BRANCH, path: "feature.txt", side: "new", first: 1, last: 1, sides: expect.any(Object) as unknown, lines: [{ kind: "added", text: "A greeting", old: null, new: 1 }], text: "End the greeting with a full stop.\nPlease.", at: expect.any(Number) as unknown, edited: null }]);
    // The lists are sent before the answer, so a window holds the count once the answer has come.
    expect(c.workItem(a.id)?.lineComments).toBe(1);
    const base = git(a.worktree, "merge-base", "HEAD", "main").trim();
    expect(typeof one === "string" ? one : one[0]?.sides).toEqual({ from: { commit: base }, to: { commit } });
    const span = await add(c, a.id, "docs/notes.md", 1, 2, "이 두 줄을 합쳐 주세요.");
    expect(typeof span === "string" ? span : span.map(({ id, lines }) => [id, lines.map(({ text }) => text)])).toEqual([
      [1, ["A greeting"]],
      [2, ["# Notes", "The greeting greets."]],
    ]);
    const short = await add(c, a.id, "crlf.txt", 1, 1, "Keep the line end.", { source: { kind: "commit", commit: commit.slice(0, 7) } });
    const kept = typeof short === "string" ? short : short[2];
    expect(kept).toMatchObject({ id: 3, source: { kind: "commit", commit }, lines: [{ kind: "added", text: "one\r", old: null, new: 1 }] });
    expect(c.workItem(a.id)?.lineComments).toBe(3);

    expect(await add(c, a.id, "crlf.txt", 2, 2, "No.", { source: { kind: "commit", commit } })).toBe(CARRIAGE_RETURN);
    expect(await add(c, a.id, "feature.txt", 2, 2, "No.")).toBe(LINES_GONE);
    expect(await add(c, a.id, "missing.txt", 1, 1, "No.")).toBe(LINES_GONE);
    expect(await add(c, a.id, "feature.txt", 1, 1, "No.", { source: { kind: "turn" } })).toBe(LINES_GONE);
    expect(await add(c, a.id, "feature.txt", 1, 1, "No.", { source: { kind: "everything" } })).toBe('Owlery reads no source {"kind":"everything"} of a work item\'s changes.');
    expect(await add(c, a.id, "feature.txt", 2, 1, "No.")).toBe(NO_SPAN);
    expect(await add(c, a.id, "feature.txt", 1, 1, "No.", { side: "both" })).toBe(NO_SPAN);
    expect(await add(c, a.id, "feature.txt", 0, 1, "No.")).toBe(NO_SPAN);
    expect(await add(c, a.id, "feature.txt", 1, 1, "No.", { side: "old" })).toBe(LINES_GONE);
    expect(await add(c, a.id, "docs/a b.md", 1, 1, "No.")).toBe(unlocatableSays("docs/a b.md"));
    expect(await add(c, a.id, "feature.txt", 1, 1, " \r\n\t")).toBe(NO_WORDS);
    expect(await add(c, a.id, "feature.txt", 1, 1, "가".repeat(LINE_COMMENT_CHARS + 1))).toBe(tooManyChars(LINE_COMMENT_CHARS + 1));
    expect(await add(c, a.id, "feature.txt", 1, 1, "가".repeat(LINE_COMMENT_CHARS))).toHaveLength(4);
    expect(await commentsOf(c, { type: "removeLineComment", workItemId: a.id, commentId: 4 })).toHaveLength(3);
    expect(c.workItem(a.id)?.lineComments).toBe(3);

    const edited = await commentsOf(c, { type: "editLineComment", workItemId: a.id, commentId: 2, text: "Merge the two lines." });
    expect(typeof edited === "string" ? edited : edited[1]).toMatchObject({ id: 2, text: "Merge the two lines.", edited: expect.any(Number) as unknown });
    expect(await commentsOf(c, { type: "editLineComment", workItemId: a.id, commentId: 2, text: "" })).toBe(NO_WORDS);
    expect(await commentsOf(c, { type: "editLineComment", workItemId: a.id, commentId: 9, text: "Other." })).toBe(notPendingSays(9));
    expect(await commentsOf(c, { type: "removeLineComment", workItemId: a.id, commentId: 1 })).toEqual(expect.arrayContaining([expect.objectContaining({ id: 2 })]));
    expect(await commentsOf(c, { type: "removeLineComment", workItemId: a.id, commentId: 1 })).toBe(notPendingSays(1));
    expect(c.workItem(a.id)?.lineComments).toBe(2);
    const before = await commentsOf(c, { type: "readLineComments", workItemId: a.id });

    await d.close();
    const again = await start();
    const second = await client(again, cleanups);
    await second.message("ready");
    expect(await commentsOf(second, { type: "readLineComments", workItemId: a.id })).toEqual(before);
    expect(second.workItem(a.id)?.lineComments).toBe(2);
    expect(await commentsOf(second, { type: "readLineComments", workItemId: 99 })).toBe("no work item 99");
  });

  it("keeps a removed line that starts or ends a span among its lines, each end named by its side and number, addresses the comment on the new side where a line of it has a new number, and refuses a span over two hunks (acceptance rows 2 and 3)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    const numbered = Array.from({ length: 20 }, (_, at) => `line ${String(at + 1)}`);
    write(a.worktree, "span.txt", `${numbered.join("\n")}\n`);
    commitAll(a.worktree, "feat: write twenty lines");
    write(a.worktree, "span.txt", `${numbered.map((line, at) => (at === 1 ? "LINE 2" : at === 18 ? "LINE 19" : line)).join("\n")}\n`);
    commitAll(a.worktree, "feat: change the second and the nineteenth line");
    const source = { kind: "commit", commit: head(a.worktree) };
    const span = (start: { side: string; line: number }, end: { side: string; line: number }) => commentsOf(c, { type: "addLineComment", workItemId: a.id, source, path: "span.txt", start, end, text: "Keep the old words." });

    const starting = await span({ side: "old", line: 2 }, { side: "new", line: 3 });
    expect(typeof starting === "string" ? starting : starting.map(({ side, first, last, lines }) => ({ side, first, last, lines: lines.map(({ kind, text }) => `${kind} ${text}`) }))).toEqual([
      { side: "new", first: 2, last: 3, lines: ["removed line 2", "added LINE 2", "context line 3"] },
    ]);
    const ending = await span({ side: "new", line: 1 }, { side: "old", line: 2 });
    expect(typeof ending === "string" ? ending : ending.map(({ side, first, last, lines }) => ({ side, first, last, lines: lines.map(({ kind, text }) => `${kind} ${text}`) }))[1]).toEqual({ side: "new", first: 1, last: 1, lines: ["context line 1", "removed line 2"] });
    const removed = await span({ side: "old", line: 2 }, { side: "old", line: 2 });
    expect(typeof removed === "string" ? removed : removed[2]).toMatchObject({ side: "old", first: 2, last: 2, lines: [{ kind: "removed", text: "line 2" }] });
    expect(await span({ side: "new", line: 2 }, { side: "new", line: 19 })).toBe(ACROSS_HUNKS);
    expect(await span({ side: "new", line: 3 }, { side: "old", line: 2 })).toBe(NO_SPAN);
  });

  it("tells every window that a work item's comments changed after an add, an edit, a removal and a send, so a second window that reads the list again shows an edit made in the first (acceptance row 4)", async () => {
    const { c, url, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    const other = await client(url, cleanups);
    await other.message("ready");
    const changed = () => other.messages.filter((m) => m.type === "lineCommentsChanged" && m.workItemId === a.id).length;
    const seen = async (count: number) => other.until(() => (changed() >= count ? true : undefined));

    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    await seen(1);
    await add(c, a.id, "docs/notes.md", 1, 1, "Name the notes.");
    await seen(2);
    await commentsOf(c, { type: "editLineComment", workItemId: a.id, commentId: 1, text: "End it with an exclamation mark." });
    await seen(3);
    const read = await commentsOf(other, { type: "readLineComments", workItemId: a.id });
    expect(typeof read === "string" ? read : read.map(({ id, text }) => [id, text])).toEqual([
      [1, "End it with an exclamation mark."],
      [2, "Name the notes."],
    ]);
    await commentsOf(c, { type: "removeLineComment", workItemId: a.id, commentId: 2 });
    await seen(4);
    expect(typeof (await sent(c, a.id))).toBe("object");
    await seen(5);
    // A refused change changes nothing, and tells no window.
    expect(await commentsOf(c, { type: "editLineComment", workItemId: a.id, commentId: 1, text: "Other." })).toBe(notPendingSays(1));
    expect(await commentsOf(other, { type: "readLineComments", workItemId: a.id })).toEqual([]);
    expect(changed()).toBe(5);
  });

  it("sends three comments on two files as one batch: one commit of the record alone with the send's subject and trailer, the pending list empty, the daemon's chain started, one crafter given the three in one prompt, and the record of the pass's closes committed (acceptance rows 6 and 14)", async () => {
    const closing = (number: number, ...lines: string[]): string => ["```iadd", `closes: ${String(number)}`, ...lines, "```", ""].join("\n");
    const { adapter, started } = noted(
      roles({
        proofer: clean,
        // The pass hands back a close for each comment in its answer.
        crafter: (cwd) => {
          const commit = commitFix(cwd);
          return [closing(1, `verdict: fixed ${commit}`), closing(2, `verdict: fixed ${commit}`), closing(3, "verdict: rejected", "answer: The sentence stands as the person allowed.")].join("\n");
        },
      }),
    );
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(1) ? true : undefined));
    const before = head(a.worktree);

    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    await add(c, a.id, "docs/notes.md", 1, 2, "Say who the greeting greets.");
    await add(c, a.id, "docs/notes.md", 2, 2, "이 문장은 그대로 두어도 됩니다.\n고치지 않는다면 이유를 적어 주세요.");
    const answer = await sent(c, a.id);
    expect(answer).toMatchObject({ type: "lineCommentsSent", workItemId: a.id, batch: 1, to: "chain", started: null });
    const commit = typeof answer === "string" ? answer : answer.commit;
    expect(git(a.worktree, "rev-parse", `${commit}~1`).trim()).toBe(before);
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toEqual([]);

    const sentRecord = git(a.worktree, "show", `${commit}:${RECORD}`);
    const read = readBatchRecord(sentRecord);
    expect(read.refusals).toEqual([]);
    expect(read.batch).toEqual({ number: 1, sent: TODAY, head: before });
    expect(read.comments.map(({ path, first, last, side }) => [path, first, last, side])).toEqual([
      ["feature.txt", 1, 1, "new"],
      ["docs/notes.md", 1, 2, "new"],
      ["docs/notes.md", 2, 2, "new"],
    ]);
    expect(sentRecord).toContain("+# Notes\n+The greeting greets.\n");
    expect(sentRecord).toContain("이 문장은 그대로 두어도 됩니다.\n고치지 않는다면 이유를 적어 주세요.");

    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(2) ? true : undefined));
    const crafters = started.filter(({ role }) => role?.role === "crafter");
    expect(crafters).toHaveLength(1);
    const prompt = crafters[0]?.prompt ?? "";
    expect(prompt).toContain("- Its open comments: 1, 2 and 3");
    for (const comment of read.comments) expect(prompt, String(comment.number)).toContain(comment.body);
    const fix = git(a.worktree, "rev-list", "--reverse", `${commit}..HEAD`).split("\n")[0]?.trim() ?? "";
    const commits = commitsAfterMain(a.worktree);
    expect(commits.slice(-4)).toEqual([
      { subject: "chore: record the person's line comments, batch 1", body: TRAILER, paths: [RECORD] },
      { subject: "fix: end the greeting", body: "", paths: ["feature.txt"] },
      { subject: "chore: record the fix pass of line comments, batch 1", body: `${TRAILER}\nIADD-Built-By: fake-2`, paths: [RECORD] },
      { subject: "chore: record review round 2", body: TRAILER, paths: [`${DIRECTORY}/trail/rounds/round-2.md`] },
    ]);
    expect(readBatchRecord(git(a.worktree, "show", `HEAD~1:${RECORD}`)).comments.map(({ number, close: closed }) => [number, closed?.verdict, closed?.commit, closed?.answer])).toEqual([
      [1, "fixed", fix, null],
      [2, "fixed", fix, null],
      [3, "rejected", null, "The sentence stands as the person allowed."],
    ]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("commits the batch of a work item the daemon ran no chain for, answers that it waits for the pane's chain, starts nothing, and the lists read the cleared inspection as lapsed while the batch's pass is owed (acceptance rows 7 and 15)", async () => {
    const { adapter, started } = noted(roles({ proofer: clean }));
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork, roleAdapter: adapter });
    const a = workItems[0]!;
    await c.until(() => (c.workItem(a.id)?.inspection?.state === "cleared" ? true : undefined));
    const before = head(a.worktree);
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const answer = await sent(c, a.id);
    expect(answer).toEqual({ type: "lineCommentsSent", requestId: expect.any(Number) as unknown, workItemId: a.id, batch: 1, commit: head(a.worktree), to: "pane", started: null });
    expect(git(a.worktree, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual({ subject: "chore: record the person's line comments, batch 1", body: TRAILER, paths: [RECORD] });
    const lapsed = await c.until(() => (c.workItem(a.id)?.inspection?.state === "lapsed" ? c.workItem(a.id)?.inspection : undefined));
    expect(lapsed?.why).toContain(`\`${RECORD}\` changed after the cleared commit`);
    expect(c.workItem(a.id)?.chain).toBeNull();
    expect(c.workItem(a.id)?.lineComments).toBe(0);
    expect(started).toEqual([]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("refuses a send with the daemon's sentence and keeps the comments pending, for each cause the work item's state gives: no comment, no records, a change or an untracked file outside the directory, a worktree off its branch or in a merge, a broad gate that waits for its turn, and an open batch (acceptance row 9)", async () => {
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    const branch = branchOf(a);
    expect(await sent(c, a.id)).toBe(NOTHING_PENDING);
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect(await sent(c, a.id)).toBe(NO_RECORDS);
    withRecords(a.worktree, branch);

    write(a.worktree, "stray.txt", "stray\n");
    expect(await sent(c, a.id)).toBe(looseSays(["stray.txt"]));
    rmSync(join(a.worktree, "stray.txt"));
    write(a.worktree, "feature.txt", "A changed greeting\n");
    write(a.worktree, `${DIRECTORY}/notes.txt`, "The directory's own.\n");
    expect(await sent(c, a.id)).toBe(looseSays(["feature.txt"]));
    git(a.worktree, "checkout", "--quiet", "--", "feature.txt");
    rmSync(join(a.worktree, DIRECTORY, "notes.txt"));

    git(a.worktree, "checkout", "--quiet", "--detach");
    expect(await sent(c, a.id)).toBe(`Owlery cannot commit the batch in the worktree now: the worktree is not on the branch ${branch}.`);
    git(a.worktree, "checkout", "--quiet", branch);
    const marker = git(a.worktree, "rev-parse", "--git-path", "MERGE_HEAD").trim();
    writeFileSync(resolve(a.worktree, marker), `${head(a.worktree)}\n`);
    expect(await sent(c, a.id)).toBe("Owlery cannot commit the batch in the worktree now: a merge is under way in the worktree.");
    rmSync(resolve(a.worktree, marker));

    const turn = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: false }).turn;
    expect(await sent(c, a.id)).toBe(paneStageSays({ kind: "gate", round: 0, since: 0 }));
    turn?.end();

    const open = batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: head(a.worktree), comments: [{ source: BRANCH, sides: { from: "index", to: "worktree" }, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "Open." }] });
    write(a.worktree, RECORD, open);
    commitAll(a.worktree, "chore: record the person's line comments, batch 1");
    expect(await sent(c, a.id)).toBe(batchOpenSays(1));
    write(a.worktree, RECORD, closed(open, { 1: close("rejected", "The greeting stands.") }));
    commitAll(a.worktree, "chore: record the fix pass of line comments, batch 1");

    // A commit the repository's hook refuses leaves no record behind, and the comments pending.
    const hooks = resolve(a.worktree, git(a.worktree, "rev-parse", "--git-path", "hooks").trim());
    write(hooks, "pre-commit", "#!/bin/sh\necho refused by the hook >&2\nexit 1\n");
    chmodSync(join(hooks, "pre-commit"), 0o755);
    expect(await sent(c, a.id)).toMatch(/refused by the hook/u);
    expect(status(a.worktree)).toEqual([]);
    rmSync(join(hooks, "pre-commit"));

    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    expect(await sent(c, a.id)).toMatchObject({ batch: 2, to: "pane" });
    expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim()).toBe(`chore: record the person's line comments, batch 2\n\n${DIRECTORY}/trail/comments/batch-2.md`);
  });

  it("refuses a send while the work item's chain runs and while a session of it works (acceptance row 9)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const adapter = fakeAdapter({ pieces: (prompt, role) => (role?.role === "proofer" ? ["The round found nothing."] : ["The session ends."]), work: async (_cwd, _prompt, role) => (role === undefined || role.role === "proofer" ? held : undefined) });
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    cleanups.push(release);
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect(await c.startChain(a.id)).toBe("done");
    expect(await sent(c, a.id)).toBe(CHAIN_RUNS);
    release();

    let releaseSession = (): void => {};
    const sessionHeld = new Promise<void>((resolve) => (releaseSession = resolve));
    const working = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: fakeAdapter({ work: () => sessionHeld }) });
    cleanups.push(releaseSession);
    const b = working.workItems[0]!;
    withRecords(b.worktree, branchOf(b));
    await add(working.c, b.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    await working.d.startRoleSession(b.id, "Read the greeting.", { role: "crafter", stage: "fix-pass" });
    expect(await sent(working.c, b.id)).toBe(SESSION_WORKS);
    releaseSession();
  });

  it("commits a send that waits in the worktree's turn behind the commit of a person's word before a chain started meanwhile is stored running, so the chain's first stage is the batch's pass and no stage runs under the batch's commit (acceptance row 9)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const adapter = fakeAdapter({ pieces: (prompt, role) => (role?.role === "proofer" ? ["The round found nothing."] : ["The session ends."]), work: async (_cwd, _prompt, role) => (role === undefined || role.role === "proofer" ? held : undefined) });
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    cleanups.push(release);
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    // The commit of the person's word waits until the case lets it go, holding the worktree's turn, and the send waits behind it there.
    const commit = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    c.send({ type: "reverseDecision", requestId: nextRequest++, workItemId: a.id, decisionId: 1, message: "Not from main." });
    await c.until(() => (commit.waiting() ? true : undefined));
    // The send's last read of git before its turn, the batches the head holds, is held too, so the send has read what refuses it before it is let go; it then queues in the worktree's turn behind the word's commit, and the chain starts after that, as a person's second press does.
    const reading = heldGit(cleanups, made.base, '[ "$1" = ls-tree ] && case "$*" in *trail/comments/*) true;; *) false;; esac');
    const sending = sent(c, a.id);
    await c.until(() => (reading.waiting() ? true : undefined));
    reading.release();
    // A wait that measures time on purpose: within it the send, let go, queues in the worktree's turn behind the word's commit.
    await pause(500, "the send queuing behind the word's commit");
    const starting = c.startChain(a.id);
    // A start that did not wait for the worktree's turn has its chain stored running by now; one that waits has not, and the wait ends without it.
    await c.until(() => (c.workItem(a.id)?.chain?.state === "running" ? true : undefined), 1_500).catch(() => undefined);
    commit.release();
    expect(await sending).toMatchObject({ type: "lineCommentsSent", batch: 1 });
    expect(await starting).toBe("done");
    const first = await c.until(() => c.workItem(a.id)?.chain?.stages[0]);
    expect([first.kind, first.round]).toEqual(["fix-pass", 0]);
    release();
  });

  it("reads what runs again in the worktree's turn, so a chain stored running while the send reads git refuses the send, which commits nothing and keeps its comments (acceptance row 9)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const adapter = fakeAdapter({ pieces: (prompt, role) => (role?.role === "proofer" ? ["The round found nothing."] : ["The session ends."]), work: async (_cwd, _prompt, role) => (role === undefined || role.role === "proofer" ? held : undefined) });
    const { c, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: adapter });
    cleanups.push(release);
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const before = head(a.worktree);
    // The send's last read of git before its turn, the batches the head holds, waits until the case lets it go, and the chain starts and is stored running meanwhile.
    const reading = heldGit(cleanups, made.base, '[ "$1" = ls-tree ] && case "$*" in *trail/comments/*) true;; *) false;; esac');
    const sending = sent(c, a.id);
    await c.until(() => (reading.waiting() ? true : undefined));
    expect(await c.startChain(a.id)).toBe("done");
    expect(c.workItem(a.id)?.chain?.state).toBe("running");
    reading.release();
    expect(await sending).toBe(CHAIN_RUNS);
    expect(head(a.worktree)).toBe(before);
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    release();
  });

  it("refuses a send of a work item on the direct route, which keeps no records, with the route's own sentence (acceptance row 9)", async () => {
    const { c, d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect(await sent(c, a.id)).toBe(NO_RECORDS);
    await d.close();
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; route?: unknown }[] }[] };
    for (const item of stored.repositories.flatMap(({ workItems: items }) => items)) if (item.id === a.id) item.route = { route: "direct", destination: null, answeredAt: 1 };
    writeFileSync(file, JSON.stringify(stored));
    const again = await client(await start(), cleanups);
    await again.message("ready");
    expect(again.workItem(a.id)?.route).toMatchObject({ route: "direct" });
    expect(await sent(again, a.id)).toBe(DIRECT_ROUTE);
  });

  it("refuses a send where the work item's workflow runs a skeleton that holds no fix pass (acceptance row 9)", async () => {
    const { c, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, bundleDir: BUNDLE });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    writeAlone(a.worktree);
    commitAll(a.worktree, "chore: run the work under the workflow alone");
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect(await sent(c, a.id)).toBe(noFixPassSays("inspection-alone"));
  });

  it("takes a send and an edit of one work item from two windows one after the other: the edit lands before the send and is in the batch, or comes after it and is refused as no longer pending (acceptance row 11)", async () => {
    const { c, url, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    const other = await client(url, cleanups);
    await other.message("ready");
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const sending = sent(c, a.id);
    const editing = commentsOf(other, { type: "editLineComment", workItemId: a.id, commentId: 1, text: "End it with an exclamation mark." });
    const [answer, edit] = await Promise.all([sending, editing]);
    const record = git(a.worktree, "show", `${typeof answer === "string" ? "HEAD" : answer.commit}:${RECORD}`);
    if (typeof edit === "string") {
      expect(edit).toBe(notPendingSays(1));
      expect(record).toContain("End the greeting with a full stop.");
    } else {
      expect(edit[0]?.text).toBe("End it with an exclamation mark.");
      expect(record).toContain("End it with an exclamation mark.");
    }
  });

  it("keeps an archived work item's comments through its restore, refuses their send while it is archived, and drops a deleted one's (acceptance rows 9 and 12)", async () => {
    const { c, runDir, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect((await c.asked({ type: "archiveWorkItem", requestId: nextRequest++, id: a.id, running: NONE_RUNNING })).type).toBe("done");
    // Nothing runs in an archived work item, so its send is refused with the sentence of the work items, and the comment stays.
    expect(await sent(c, a.id)).toBe(`work item ${String(a.id)} is archived, restore it first`);
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    expect((await c.asked({ type: "restoreWorkItem", requestId: nextRequest++, id: a.id })).type).toBe("done");
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    const loss = await c.asked({ type: "readLoss", requestId: nextRequest++, id: a.id });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect((await c.asked({ type: "deleteWorkItem", requestId: nextRequest++, id: a.id, stamp, force: true, running: NONE_RUNNING })).type).toBe("done");
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toBe(`no work item ${String(a.id)}`);
    expect(JSON.parse(readFileSync(join(runDir, LINE_COMMENTS_FILE), "utf8"))).toEqual({ workItems: {} });
  });
});

describe("the lines of a span", () => {
  const body = {
    kind: "text" as const,
    hunks: [
      { header: "@@ -1,3 +1,3 @@", oldStart: 1, oldLines: 3, newStart: 1, newLines: 3, lines: [{ kind: "context" as const, text: "a", old: 1, new: 1 }, { kind: "removed" as const, text: "b", old: 2, new: null }, { kind: "added" as const, text: "B", old: null, new: 2 }, { kind: "context" as const, text: "c", old: 3, new: 3 }] },
      { header: "@@ -9 +9 @@", oldStart: 9, oldLines: 1, newStart: 9, newLines: 1, lines: [{ kind: "context" as const, text: "i", old: 9, new: 9 }] },
    ],
  };

  const old = (line: number) => ({ side: "old" as const, line });
  const now = (line: number) => ({ side: "new" as const, line });
  const texts = (got: ReturnType<typeof spanLines>) => (typeof got === "string" ? got : got.map(({ text }) => text));

  it("takes each drawn line from the span's start to its end, each end named by its side and number, so a span that starts or ends on a removed line holds it, and refuses an end not drawn, an end before the start and a span over two hunks (acceptance rows 2 and 3)", () => {
    expect(texts(spanLines(body, now(1), now(2)))).toEqual(["a", "b", "B"]);
    expect(texts(spanLines(body, old(2), old(3)))).toEqual(["b", "B", "c"]);
    expect(texts(spanLines(body, now(2), now(2)))).toEqual(["B"]);
    // A removed line at either end of the span is the person's selection, named by its old number.
    expect(texts(spanLines(body, old(2), now(2)))).toEqual(["b", "B"]);
    expect(texts(spanLines(body, now(1), old(2)))).toEqual(["a", "b"]);
    expect(texts(spanLines(body, old(2), old(2)))).toEqual(["b"]);
    expect(spanLines(body, now(4), now(4))).toBe("gone");
    expect(spanLines(body, old(2), now(5))).toBe("gone");
    expect(spanLines(body, now(2), now(1))).toBe("reversed");
    expect(spanLines(body, now(2), old(2))).toBe("reversed");
    expect(spanLines(body, now(3), now(9))).toBe("across");
    expect(spanLines({ kind: "binary" }, now(1), now(1))).toBe("gone");
  });

  it("addresses a span on the new side, from its first to its last new-numbered line, where any of its lines has a new number, and on the old side otherwise (acceptance row 2)", () => {
    const lines = body.hunks[0]!.lines;
    expect(spanAddress(lines.slice(1, 3))).toEqual({ side: "new", first: 2, last: 2 });
    expect(spanAddress(lines.slice(0, 2))).toEqual({ side: "new", first: 1, last: 1 });
    expect(spanAddress(lines)).toEqual({ side: "new", first: 1, last: 3 });
    expect(spanAddress(lines.slice(1, 2))).toEqual({ side: "old", first: 2, last: 2 });
  });
});
