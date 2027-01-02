// layer: daemon
// The line comments as a `Daemon` answers them over its socket
// (`src/daemon/daemon-line-comments.ts`): the add, which reads a comment's
// lines again from git, the edit and the removal, the comments a second
// daemon on the same run folder reads, the send that commits them as one
// batch and starts the daemon's chain or leaves the batch for a pane's
// chain, the send's refusals, the comments a delete drops, and the hand of
// what others wrote on the work item's pull request, and of the checks that
// failed on it, to the crafter, which takes the send's path as a batch of its
// own (#71 H5, #72 H3). Every daemon
// runs on the fake adapter, on a copy of a world of real git whose work item
// stands built or cleared, and no case starts an agent. Starting a `Daemon`
// needs this layer. Whether a send is refused, from what the daemon reads,
// and its batch's number are `comment-send.test.ts`'s
// (`src/daemon/comment-send.ts`): a refusal here is one case of each read
// the daemon hands that decision, end to end.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { reviewedSays } from "../src/daemon/chain/says";
import { CHECK_HANDED_SAYS, FAILURES_FOLLOW, HANDED_SAYS, NOTHING_ON_GITHUB, failureSays } from "../src/daemon/chain/comments-prompt";
import { batchRecordText, readBatchRecord } from "../src/daemon/comment-batch";
import { NOTHING_PICKED } from "../src/daemon/comment-events";
import { CHAIN_RUNS, DIRECT_ROUTE, NOTHING_PENDING, NO_RECORDS, SESSION_WORKS, batchOpenSays, looseSays, noFixPassSays, paneStageSays } from "../src/daemon/comment-send";
import { ACROSS_HUNKS, CARRIAGE_RETURN, LINES_GONE, NO_SPAN, NO_WORDS, notPendingSays, tooManyChars, unlocatableSays } from "../src/daemon/daemon-line-comments";
import { fakeAdapter } from "../src/daemon/adapters/fake";
import { LINE_COMMENTS_FILE } from "../src/daemon/line-comments";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { DiffSource } from "../src/shared/protocol-diff";
import type { PullRequest } from "../src/shared/protocol-github";
import { LINE_COMMENT_CHARS, type LineComment } from "../src/shared/protocol-line-comments";
import { SIGN_SAYS, seenText } from "../src/shared/unseen-text";
import { REVIEW_ALONE, clean, commitFix, noted, roles } from "./chain-roles";
import { writeAlone } from "./chain-command-run";
import { COMMENTS_CALL, PULL_REQUEST_URL, client, heldGit, stageWorld, standing } from "./chain-run";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { BUNDLE } from "./daemon-role-sessions-cases";
import { sentBehind } from "./daemon-run";
import { branchOf, git } from "./repositories";
import { REFUSES, signsThrough } from "./signing-program";
import { pause, until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` built, with no record of its own, built once for the file. */
const builtWork = world(() => stageWorld("built"));
/** The work item `Cleared work` whose head the inspector cleared, built once for the file. */
const clearedWork = world(() => stageWorld("cleared"));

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

  it("commits a batch sent while the branch is being renamed on the branch of the new name, once the rename has ended (#2198 S7)", async () => {
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: clearedWork });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const stood = git(a.worktree, "log", "-1", "--format=%s").trim();
    const held = heldGit(cleanups, made.base, '[ "$1" = branch ] && [ "$2" = -m ]');
    c.send({ type: "renameWorkItem", requestId: 1, id: a.id, title: "Renamed meanwhile", branch: true });
    await until(() => (held.waiting() || c.messages.some((m) => m.type === "error" && m.requestId === 1) ? true : undefined), "the rename's git, held", { read: () => c.messages.findLast((m) => m.type === "error") });
    expect(await sentBehind(d, c, a.worktree, { type: "sendLineComments", requestId: 2, workItemId: a.id })).toBe("waits");
    // A wait that measures time on purpose: a batch that waited for no rename is committed within it.
    await pause(500, "a batch committed beside the rename");
    expect([c.messages.some((m) => "requestId" in m && m.requestId === 2), git(a.worktree, "log", "-1", "--format=%s").trim()]).toEqual([false, stood]);
    held.release();
    expect(await c.until(() => c.messages.find((m) => "requestId" in m && m.requestId === 2))).toMatchObject({ type: "lineCommentsSent", batch: 1 });
    expect(git(made.repo, "show", `owlery/renamed-meanwhile:${RECORD}`)).toContain("End the greeting with a full stop.");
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
      { subject: "chore: record the fix pass of line comments, batch 1", body: `${TRAILER}\nAICD-Built-By: fake-2`, paths: [RECORD] },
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

  it("refuses a send with the daemon's sentence and keeps the comments pending, for each read the daemon hands the send's decision: no comment, no records, an untracked file outside the directory, a worktree off its branch, a broad gate that waits for its turn, and an open batch (acceptance row 9)", async () => {
    const { c, d, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    const branch = branchOf(a);
    // One refusal of each read reads that the daemon hands it to the send's decision; each other value of those reads is `comment-send.test.ts`'s.
    expect(await sent(c, a.id)).toBe(NOTHING_PENDING);
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    expect(await sent(c, a.id)).toBe(NO_RECORDS);
    withRecords(a.worktree, branch);

    write(a.worktree, "stray.txt", "stray\n");
    expect(await sent(c, a.id)).toBe(looseSays(["stray.txt"]));
    rmSync(join(a.worktree, "stray.txt"));

    git(a.worktree, "checkout", "--quiet", "--detach");
    expect(await sent(c, a.id)).toBe(`Owlery cannot commit the batch in the worktree now: the worktree is not on the branch ${branch}.`);
    git(a.worktree, "checkout", "--quiet", branch);

    const turn = await d.turnGiver().ask({ folder: a.worktree, name: "the broad gate", place: "gate", alone: false }).turn;
    expect(await sent(c, a.id)).toBe(paneStageSays({ kind: "gate", round: 0, since: 0 }));
    turn?.end();

    const open = batchRecordText({ workItem: NAME, batch: 1, sent: TODAY, head: head(a.worktree), comments: [{ source: BRANCH, sides: { from: "index", to: "worktree" }, path: "feature.txt", side: "new", first: 1, last: 1, lines: [{ kind: "added", text: "A greeting" }], text: "Open." }] });
    write(a.worktree, RECORD, open);
    commitAll(a.worktree, "chore: record the person's line comments, batch 1");
    expect(await sent(c, a.id)).toBe(batchOpenSays(1));
    write(a.worktree, RECORD, closed(open, { 1: close("rejected", "The greeting stands.") }));
    commitAll(a.worktree, "chore: record the fix pass of line comments, batch 1");

    // A commit the program that signs it refuses leaves no record behind, and the comments pending.
    const signsNoMore = signsThrough(a.worktree, REFUSES);
    expect(await sent(c, a.id)).toMatch(/the signer refuses/u);
    expect(status(a.worktree)).toEqual([]);
    signsNoMore();

    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    expect(await sent(c, a.id)).toMatchObject({ batch: 2, to: "pane" });
    expect(git(a.worktree, "show", "--name-only", "--format=%s", "HEAD").trim()).toBe(`chore: record the person's line comments, batch 2\n\n${DIRECTORY}/trail/comments/batch-2.md`);
  });

  it("refuses a send where a file no commit holds stands at the next batch's record, one that came while the send waited for the worktree's turn among them, with the comments pending and the file as it stood, and sends once it is gone (L8 of #2054)", async () => {
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const says = `No commit holds the record ${RECORD} as the worktree has it, and the send would write over it. Commit it or take it back, and send again.`;
    // The commit of the person's word waits until the case lets it go, holding the worktree's turn.
    d.decided(a.id, { kind: "default", says: "Start from main.", grounds: "The default base." });
    const commit = heldGit(cleanups, made.base, '[ "$1" = commit ]');
    c.send({ type: "reverseDecision", requestId: nextRequest++, workItemId: a.id, decisionId: 1, message: "Not from main." });
    await c.until(() => (commit.waiting() ? true : undefined));
    const words = d["wordCommits"].get(a.worktree);
    expect(words).toBeDefined();
    // A file that stands there when the send comes refuses it before the turn, whose holder still waits.
    write(a.worktree, RECORD, "What a person wrote.\n");
    expect(await sent(c, a.id)).toBe(says);
    expect([readFileSync(join(a.worktree, RECORD), "utf8"), d["wordCommits"].get(a.worktree) === words]).toEqual(["What a person wrote.\n", true]);
    rmSync(join(a.worktree, RECORD));

    // A file that comes to stand there once the send has queued behind that commit refuses it in the turn.
    const sending = sent(c, a.id);
    await until(() => (d["wordCommits"].get(a.worktree) === words ? undefined : true), "the send's turn behind the word's commit");
    write(a.worktree, RECORD, "What a person wrote.\n");
    commit.release();
    expect(await sending).toBe(says);
    expect([readFileSync(join(a.worktree, RECORD), "utf8"), status(a.worktree)]).toEqual(["What a person wrote.\n", [`?? ${RECORD}`]]);
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    rmSync(join(a.worktree, RECORD));
    expect(await sent(c, a.id)).toMatchObject({ batch: 1, to: "pane" });
  });

  it("refuses a send while a session of the work item works (acceptance row 9)", async () => {
    // The session's hold is read from a headless session the daemon started. A chain in the daemon's map refuses the send from the same read of what runs, which "reads what runs again in the worktree's turn" reads inside the turn, and each sentence of what runs is `comment-send.test.ts`'s.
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
    // The send's read of the head is held too, which is asked of git before its turn at each send, where what the head holds of the batches can be kept from an earlier read, so the send has read what refuses it before it is let go; it then queues in the worktree's turn behind the word's commit, and the chain starts after that, as a person's second press does.
    const reading = heldGit(cleanups, made.base, '[ "$*" = "rev-parse --verify HEAD^{commit}" ]');
    const sending = sent(c, a.id);
    await c.until(() => (reading.waiting() ? true : undefined));
    // The end of the last turn queued in the worktree is the word's commit's, until the send has queued behind it.
    const words = d["wordCommits"].get(a.worktree);
    expect(words).toBeDefined();
    reading.release();
    await until(() => (d["wordCommits"].get(a.worktree) === words ? undefined : true), "the send's turn behind the word's commit");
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
    // The send's read of the head, which it makes before its turn and after its look at what runs, waits until the case lets it go, and the chain starts and is stored running meanwhile. The first such read alone is held, since the chain's start reads the head too.
    const reading = heldGit(cleanups, made.base, `[ "$*" = "rev-parse --verify HEAD^{commit}" ] && mkdir '${join(made.base, "once")}' 2>/dev/null`);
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

  it("holds a send that comes while a chain's start makes its checks until the start has ended, since the start holds the worktree's turn from before those checks until the chain runs, and then refuses it, commits nothing and keeps its comments (#956 C1)", async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    const { c, d, made, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, roleAdapter: fakeAdapter({ work: () => held }) });
    cleanups.push(release);
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    const before = head(a.worktree);
    // The start's count of the commits the branch holds after its base, one of its checks and none of the send's reads.
    const checks = heldGit(cleanups, made.base, 'case "$*" in "rev-list --encoding=UTF-8 --count "*) true ;; *) false ;; esac');
    const starting = c.startChain(a.id);
    await c.until(() => (checks.waiting() ? true : undefined));
    const start = d["wordCommits"].get(a.worktree);
    const sending = sent(c, a.id);
    // The send has read what it reads of git before its turn once it stands in the turn, behind the start.
    await until(() => (d["wordCommits"].get(a.worktree) === start ? undefined : true), "the send's turn behind the start");
    checks.release();
    expect(await sending).toBe(CHAIN_RUNS);
    expect(await starting).toBe("done");
    expect(head(a.worktree)).toBe(before);
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    release();
  });

  it("refuses a send of a work item on the direct route, which keeps no records, with the route's own sentence (acceptance row 9)", async () => {
    const { c, d, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork });
    const a = workItems[0]!;
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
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

describe("the hand of what others wrote on the pull request to the crafter over the daemon's socket (#71 H5)", () => {
  /** What the stand-in for gh prints for the comments read: the viewer `person`, lee's request for changes, kim's comment on the lines 1 and 2 of `docs/notes.md` and dana's conversation comment. */
  const WRITING = (head: string): string =>
    JSON.stringify({
      data: {
        viewer: { login: "person" },
        repository: {
          pullRequest: {
            updatedAt: "2026-12-16T10:00:00Z",
            comments: { nodes: [{ databaseId: 3, url: `${PULL_REQUEST_URL}#issuecomment-3`, body: "Could you split this?\r\nIt is long.", createdAt: "2026-12-16T09:03:00Z", author: { __typename: "User", login: "dana" } }] },
            reviews: { nodes: [{ databaseId: 1, url: `${PULL_REQUEST_URL}#pullrequestreview-1`, body: "Please rename it.", state: "CHANGES_REQUESTED", submittedAt: "2026-12-16T09:01:00Z", author: { __typename: "User", login: "lee" } }] },
            reviewThreads: { nodes: [{ isResolved: false, isOutdated: false, path: "docs/notes.md", line: 2, startLine: 1, originalLine: 2, originalStartLine: 1, diffSide: "RIGHT", subjectType: "LINE", comments: { nodes: [{ databaseId: 2, url: `${PULL_REQUEST_URL}#discussion_r2`, body: "Why two lines?", createdAt: "2026-12-16T09:02:00Z", diffHunk: "@@ -0,0 +1,2 @@\n+# Notes\n+The greeting greets.", commit: { oid: head }, originalCommit: { oid: head }, author: { __typename: "User", login: "kim" } }] } }] },
          },
        },
      },
    });

  /** The hand's answer, or the error's sentence. */
  async function handed(c: Client, id: number, events: unknown): Promise<Extract<ServerMessage, { type: "lineCommentsSent" }> | string> {
    const got = await asked(c, { type: "handPullRequestComments", workItemId: id, events });
    return typeof got === "string" || got.type === "lineCommentsSent" ? got : `an answer of the kind ${got.type}`;
  }

  /** A check of the view's rollup, failed where `conclusion` says so, whose address is `CHECK_LINK` for build. */
  const run = (name: string, conclusion = "FAILURE") => ({ __typename: "CheckRun", name, status: "COMPLETED", conclusion, detailsUrl: name === "build" ? CHECK_LINK : `https://github.com/owner/project/runs/${name}`, workflowName: "check" });
  const CHECK_LINK = "https://github.com/owner/project/actions/runs/7/job/21";
  /** What GitHub gives of build's failure, through its check run and the log of its failed steps, as the daemon keeps it. */
  const BUILD_FAILURE = "Tests failed\n\nFAIL test/a.test.ts\n";

  /**
   * The work item `Cleared work` built, with its records, a pending line
   * comment of the person's, and an open pull request at its head that the
   * daemon follows: the first daemon is closed, the store gains the pull
   * request, and a second daemon on the same run folder reads it at its start
   * through the stand-in for gh, then reads what others wrote on it. Where
   * `rollup` names checks, the read gives them, and the case waits for the
   * events of those that failed, build's text kept and lint's none. `writing`
   * stands in the place of what others wrote.
   */
  async function followed(adapter?: ReturnType<typeof roles>, rollup: unknown[] = [], writing = WRITING) {
    const { c, d, gh, runDir, start, workItems } = await standing(cleanups, ["Cleared work"], { world: builtWork, ...(adapter === undefined ? {} : { roleAdapter: adapter }) });
    const a = workItems[0]!;
    withRecords(a.worktree, branchOf(a));
    await add(c, a.id, "feature.txt", 1, 1, "End the greeting with a full stop.");
    await d.close();
    const at = head(a.worktree);
    const file = join(runDir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: Record<string, unknown>[] }[] };
    const pullRequest: PullRequest = { number: 1, url: PULL_REQUEST_URL, state: "open", head: at, pushed: at, checks: "none", list: [], listCount: 0, readAt: 1, failure: null, base: "main", draft: false };
    stored.repositories[0]!.workItems[0] = { ...stored.repositories[0]!.workItems[0], pullRequest };
    writeFileSync(file, JSON.stringify(stored));
    /** Has gh pr view give the pull request at the head with the rollup and the fields given, with the answer's options given, as `held`. */
    const view = (more: Record<string, unknown> = {}, fields: Record<string, unknown> = {}) => gh.answer("view", { out: JSON.stringify({ number: 1, url: PULL_REQUEST_URL, state: "OPEN", isDraft: false, headRefOid: at, baseRefName: "main", mergedAt: null, statusCheckRollup: rollup, updatedAt: "2026-12-16T10:00:00Z", ...fields }), ...more });
    view();
    gh.answer(COMMENTS_CALL, { out: writing(at) });
    gh.answer("checks", { out: JSON.stringify({ check_runs: [{ id: 21, name: "build", details_url: CHECK_LINK, html_url: null, app: { slug: "github-actions" }, output: { title: "Tests failed", summary: null, text: null, annotations_count: 0 } }] }) });
    gh.answer("log", { out: "FAIL test/a.test.ts\n" });
    const again = await client(await start(), cleanups);
    await again.message("ready");
    const failed = (rollup as { conclusion?: string }[]).filter(({ conclusion }) => conclusion === "FAILURE").length;
    await again.until(() => (again.workItem(a.id)?.pullRequest?.comments?.length === 3 && (again.workItem(a.id)?.pullRequest?.failedChecks ?? []).filter(({ output }) => output !== "unread").length === failed ? true : undefined));
    return { c: again, gh, a, at, view, runDir };
  }

  it("writes the picked comments as one batch of their own, in the pull request's order, commits it alone, marks each handed in the batch, keeps the pending line comment pending, writes nothing to GitHub, and refuses a pick the send or the events refuse, and one whose text is no longer the one the daemon keeps (C9, C14, #2044 S8, S10)", async () => {
    const { c, gh, a } = await followed();
    const before = head(a.worktree);
    // The text a window shows is the one the daemon answers its read with, line ends as GitHub gave them. A hand of another text writes nothing and marks nothing handed.
    const read = await asked(c, { type: "readPullRequestComments", workItemId: a.id });
    const text3 = typeof read !== "string" && read.type === "pullRequestComments" ? read.texts.find(({ id }) => id === 3)?.text : undefined;
    expect(text3).toBe("Could you split this?\r\nIt is long.");
    expect(await handed(c, a.id, [{ kind: "line", id: 2 }, { kind: "conversation", id: 3, text: "Could you split this?" }])).toBe("The text of the comment of the conversation 3 changed since the view showed it: read it, and hand it again.");
    expect([head(a.worktree), status(a.worktree), c.workItem(a.id)?.pullRequest?.comments?.map(({ taken }) => taken)]).toEqual([before, [], [null, null, null]]);
    // An entry with no text, as a window of an earlier build sends, is handed with the text the daemon keeps.
    const answer = await handed(c, a.id, [{ kind: "conversation", id: 3, text: text3 }, { kind: "line", id: 2 }]);
    expect(answer).toEqual({ type: "lineCommentsSent", requestId: expect.any(Number) as unknown, workItemId: a.id, batch: 1, commit: head(a.worktree), to: "pane", started: null });
    expect(git(a.worktree, "rev-parse", "HEAD~1").trim()).toBe(before);
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual({ subject: "chore: record the person's line comments, batch 1", body: TRAILER, paths: [RECORD] });
    const text = git(a.worktree, "show", `HEAD:${RECORD}`);
    expect(text.split("\n")[0]).toBe(`# Comments from the pull request, batch 1: ${NAME}`);
    const record = readBatchRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.comments.map(({ path, first, last, side, handed: from }) => [path, first, last, side, from])).toEqual([
      ["docs/notes.md", 1, 2, "new", true],
      [".", null, null, null, true],
    ]);
    expect(record.comments[0]?.body).toContain(`Written on the pull request by \`kim\` as a comment on lines of the diff: ${PULL_REQUEST_URL}#discussion_r2\n\n\`\`\`diff\n@@ -0,0 +1,2 @@\n+# Notes\n+The greeting greets.\n\`\`\`\n\nThe words on the pull request:\n\n\`\`\`text\nWhy two lines?\n\`\`\``);
    expect(record.comments[1]?.body).toContain("```text\nCould you split this?\nIt is long.\n```");
    await c.until(() => (c.workItem(a.id)?.pullRequest?.comments?.map(({ taken }) => taken).join() === ",1,1" ? true : undefined));
    expect(await commentsOf(c, { type: "readLineComments", workItemId: a.id })).toHaveLength(1);
    expect(status(a.worktree)).toEqual([]);

    // A hand is refused, with nothing written, for the events it names and for each refusal of a send: an event handed already, an empty pick, and the batch the hand committed, which stands open.
    expect(await handed(c, a.id, [{ kind: "line", id: 2 }])).toBe("The comment on the diff 2 was handed to the crafter in batch 1 already.");
    expect(await handed(c, a.id, [])).toBe(NOTHING_PICKED);
    expect(await handed(c, a.id, "none")).toBe(NOTHING_PICKED);
    expect(await handed(c, a.id, [{ kind: "review", id: 1 }])).toBe(batchOpenSays(1));
    write(a.worktree, RECORD, closed(text, { 1: close("rejected", "Two lines read better."), 2: close("rejected", "It stays one file.") }));
    commitAll(a.worktree, "chore: record the fix pass of line comments, batch 1");
    write(a.worktree, "stray.txt", "stray\n");
    expect(await handed(c, a.id, [{ kind: "review", id: 1 }])).toBe(looseSays(["stray.txt"]));
    rmSync(join(a.worktree, "stray.txt"));
    expect(await handed(c, a.id, [{ kind: "review", id: 1 }])).toMatchObject({ batch: 2, to: "pane" });
    await c.until(() => (c.workItem(a.id)?.pullRequest?.comments?.map(({ taken }) => taken).join() === "2,1,1" ? true : undefined));
    // Every call of gh the daemon made read: the pull request's view and its comments read, whose query opens with `query`.
    expect(gh.calls().filter(([group, call]) => !(group === "pr" && (call === "view" || call === "list")))).toEqual([]);
    expect(gh.commentReads().length).toBeGreaterThan(0);
    for (const read of gh.commentReads()) expect(read.find((arg) => arg.startsWith("query="))).toMatch(/^query=query\(/u);
  });

  it("writes picked failed checks after the picked comments as one batch, each with its name, its head and its address and none of the failure's text, marks each handed, refuses a check handed already or not failed at the head, and keeps a hand that lands while the watch reads the pull request (#72 W1, W2, W4, W10)", async () => {
    const { c, gh, a, at, view, runDir } = await followed(undefined, [run("build"), run("lint"), run("docs", "SUCCESS")]);
    expect(c.workItem(a.id)?.pullRequest?.failedChecks?.map(({ name, output, taken }) => [name, output, taken ?? null])).toEqual([
      ["build", "kept", null],
      ["lint", "none", null],
    ]);
    const answer = await handed(c, a.id, [{ kind: "check", name: "build" }, { kind: "review", id: 1 }]);
    expect(answer).toEqual({ type: "lineCommentsSent", requestId: expect.any(Number) as unknown, workItemId: a.id, batch: 1, commit: head(a.worktree), to: "pane", started: null });
    expect(commitsAfterMain(a.worktree).at(-1)).toEqual({ subject: "chore: record the person's line comments, batch 1", body: TRAILER, paths: [RECORD] });
    const text = git(a.worktree, "show", `HEAD:${RECORD}`);
    expect(text.split("\n")[0]).toBe(`# What came back from the pull request, batch 1: ${NAME}`);
    const record = readBatchRecord(text);
    expect(record.refusals).toEqual([]);
    expect(record.comments.map(({ number, heading, path, check }) => [number, heading, path, check])).toEqual([
      [1, "### 1. Please rename it.", ".", null],
      [2, "### 2. The check build failed", ".", { name: "build", head: at, address: CHECK_LINK }],
    ]);
    // No line of the record holds what the check printed, which can hold a secret of the person's environment.
    expect(text).not.toContain("FAIL test/a.test.ts");
    expect(text).not.toContain("Tests failed");
    await c.until(() => (c.workItem(a.id)?.pullRequest?.failedChecks?.map(({ taken }) => taken ?? null).join() === "1," && c.workItem(a.id)?.pullRequest?.comments?.map(({ taken }) => taken).join() === "1,," ? true : undefined));

    // A hand of a check handed already, or of one that did not fail at the head, is refused with nothing written; a passed check is no event.
    expect(await handed(c, a.id, [{ kind: "check", name: "build" }])).toBe('The check "build" was handed to the crafter in batch 1 already.');
    expect(await handed(c, a.id, [{ kind: "check", name: "docs" }])).toBe(`The pull request of work item ${String(a.id)} holds no check "docs" that failed at its head.`);
    expect(await handed(c, a.id, [{ kind: "check", name: "lint" }])).toBe(batchOpenSays(1));
    expect(git(a.worktree, "rev-parse", "HEAD").trim()).toBe(typeof answer === "string" ? "" : answer.commit);

    // The batch is closed by hand, and the next read of the watch, which gives a draft that only its store shows, is held while the person hands lint: the read stores after the hand, and the hand stands.
    write(a.worktree, RECORD, closed(text, { 1: close("rejected", "The name stays."), 2: close("rejected", "The case fails on the base too.") }));
    commitAll(a.worktree, "chore: record the fix pass of line comments, batch 1");
    const calls = gh.calls().length;
    view({ held: true }, { isDraft: true });
    c.send({ type: "readLists", requestId: 7001 });
    await c.until(() => (gh.calls().length > calls && gh.heldBy(gh.calls().length) !== null ? true : undefined));
    expect(await handed(c, a.id, [{ kind: "check", name: "lint" }])).toMatchObject({ batch: 2, to: "pane" });
    gh.release("view");
    await c.message("done", (m) => m.requestId === 7001);
    await c.until(() => (c.workItem(a.id)?.pullRequest?.draft === true && c.workItem(a.id)?.pullRequest?.failedChecks?.map(({ taken }) => taken ?? null).join() === "1,2" ? true : undefined));
    const store = JSON.parse(readFileSync(join(runDir, "repositories.json"), "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] };
    expect(store.repositories[0]?.workItems.find(({ id }) => id === a.id)?.pullRequest.failedChecks?.map(({ name, taken }) => [name, taken])).toEqual([
      ["build", 1],
      ["lint", 2],
    ]);
  });

  it("starts the daemon's chain on a batch of a failed check, whose crafter is handed the check at the pull request as a whole with what GitHub gave of its failure after the prompt (#72 W1, W3)", async () => {
    const closing = (number: number, ...lines: string[]): string => ["```iadd", `closes: ${String(number)}`, ...lines, "```", ""].join("\n");
    const { adapter, started } = noted(roles({ proofer: clean, crafter: (cwd) => closing(1, `verdict: fixed ${commitFix(cwd)}`) }));
    const { c, a, at } = await followed(adapter, [run("build")]);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(1) ? true : undefined));
    expect(await handed(c, a.id, [{ kind: "check", name: "build" }])).toMatchObject({ type: "lineCommentsSent", batch: 1, to: "chain", started: null });
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(2) ? true : undefined));
    const crafters = started.filter(({ role }) => role?.role === "crafter");
    expect(crafters).toHaveLength(1);
    const prompt = crafters[0]?.prompt ?? "";
    expect(prompt).toContain("The fix pass of the failed checks handed from the pull request, batch 1");
    expect(prompt).toContain(`### 1. The check build failed\n\nPlace: the pull request as a whole, \`.\`\n\n${CHECK_HANDED_SAYS}\n\nThe check \`build\` failed on the pull request at its head \`${at}\`: ${CHECK_LINK}\n\n${failureSays({ text: BUILD_FAILURE, cut: false }, CHECK_LINK)}\n`);
    expect(prompt).toContain(FAILURES_FOLLOW);
    expect(prompt).toContain(`The failure of the check \`build\` at \`${at}\`, as GitHub gave it:\n\n\`\`\`text\n${BUILD_FAILURE}\`\`\`\n`);
    expect(readBatchRecord(git(a.worktree, "show", `HEAD~1:${RECORD}`)).comments.map(({ close: closedBy }) => closedBy?.verdict)).toEqual(["fixed"]);
    expect(status(a.worktree)).toEqual([]);
  });

  it("gives the crafter a sign in the place of what a person cannot see in a handed comment, its hunk and a handed check, in the batch's record and in the prompt, which each say once what a sign stands for, and finds the check's failure by the record's name (#2044 S1, S4)", async () => {
    const closing = (number: number, ...lines: string[]): string => ["```iadd", `closes: ${String(number)}`, ...lines, "```", ""].join("\n");
    const { adapter, started } = noted(roles({ proofer: clean, crafter: (cwd) => [closing(1, `verdict: fixed ${commitFix(cwd)}`), closing(2, "verdict: rejected", "answer: The case fails on the base too.")].join("\n") }));
    const hidden = "\u{E0072}\u{E006D}";
    const writing = (at: string): string => WRITING(at).replace("Why two lines?", `Why two${hidden} lines?`).replace("The greeting greets.", "The greeting\u202E greets.");
    const { c, a, at } = await followed(adapter, [{ ...run("build"), name: `bu${hidden}ild` }], writing);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(1) ? true : undefined));
    const answer = await handed(c, a.id, [{ kind: "line", id: 2 }, { kind: "check", name: `bu${hidden}ild` }]);
    expect(answer).toMatchObject({ type: "lineCommentsSent", batch: 1, to: "chain", started: null });
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(2) ? true : undefined));
    const record = git(a.worktree, "show", `${typeof answer === "string" ? "HEAD" : answer.commit}:${RECORD}`);
    const prompt = started.find(({ role }) => role?.role === "crafter")?.prompt ?? "";
    for (const text of [record, prompt]) {
      expect(seenText(text)).toBe(text);
      expect(text).toContain("```diff\n@@ -0,0 +1,2 @@\n+# Notes\n+The greeting⟨U+202E⟩ greets.\n```");
      expect(text).toContain("```text\nWhy two⟨U+E0072 and 1 more⟩ lines?\n```");
      expect(text).toContain(`The check \`bu⟨U+E0072 and 1 more⟩ild\` failed on the pull request at its head \`${at}\`: ${CHECK_LINK}\n`);
      expect(text.split(SIGN_SAYS)).toHaveLength(2);
    }
    expect(prompt).toContain("```text\nTests failed\n\nFAIL test/a.test.ts\n```\n");
    expect(status(a.worktree)).toEqual([]);
  });

  it("starts the daemon's chain on the batch, whose crafter is handed each comment as written on the pull request and handed by the person, and commits the record of the pass's closes (C9)", async () => {
    const closing = (number: number, ...lines: string[]): string => ["```iadd", `closes: ${String(number)}`, ...lines, "```", ""].join("\n");
    const { adapter, started } = noted(
      roles({
        proofer: clean,
        crafter: (cwd) => {
          const commit = commitFix(cwd);
          return [closing(1, `verdict: fixed ${commit}`), closing(2, "verdict: rejected", "answer: The review asks for no change of the code.")].join("\n");
        },
      }),
    );
    const { c, a } = await followed(adapter);
    expect(await c.startChain(a.id)).toBe("done");
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(1) ? true : undefined));
    const answer = await handed(c, a.id, [{ kind: "line", id: 2 }, { kind: "review", id: 1 }]);
    expect(answer).toMatchObject({ type: "lineCommentsSent", workItemId: a.id, batch: 1, to: "chain", started: null });
    await c.until(() => (c.workItem(a.id)?.chain?.says === reviewedSays(2) ? true : undefined));
    const crafters = started.filter(({ role }) => role?.role === "crafter");
    expect(crafters).toHaveLength(1);
    const prompt = crafters[0]?.prompt ?? "";
    expect(prompt).toContain("The fix pass of the comments handed from the pull request, batch 1");
    expect(prompt).toContain(`Place: the pull request as a whole, \`.\`\n\n${HANDED_SAYS}`);
    expect(prompt).toContain(`Place: \`docs/notes.md:1-2\`\n\n${HANDED_SAYS}`);
    expect(prompt).toContain(NOTHING_ON_GITHUB);
    const fix = git(a.worktree, "rev-list", "--reverse", `${typeof answer === "string" ? "HEAD" : answer.commit}..HEAD`).split("\n")[0]?.trim() ?? "";
    expect(readBatchRecord(git(a.worktree, "show", `HEAD~1:${RECORD}`)).comments.map(({ number, close: closedBy }) => [number, closedBy?.verdict, closedBy?.commit, closedBy?.answer])).toEqual([
      [1, "fixed", fix, null],
      [2, "rejected", null, "The review asks for no change of the code."],
    ]);
    expect(commitsAfterMain(a.worktree).at(-2)).toMatchObject({ subject: "chore: record the fix pass of line comments, batch 1", paths: [RECORD] });
    expect(status(a.worktree)).toEqual([]);
  });
});
