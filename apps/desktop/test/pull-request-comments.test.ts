// layer: logic
// The comments read of a followed pull request (`src/daemon/pull-request-comments.ts`):
// the one query of `gh api graphql` and its arguments, the reading of its
// answer into comment events with their texts, and a read that fails. The
// reads through a daemon, with a stand-in for `gh`, stand in
// `daemon-pull-request-comments.test.ts`.
import { describe, expect, it } from "vitest";
import { COMMENTS_QUERY, commentsArgs, commentsOf, readComments } from "../src/daemon/pull-request-comments";

const URL = "https://github.com/owner/project/pull/12";
const HEAD = "a".repeat(40);
const OLD = "b".repeat(40);

const person = (login: string) => ({ __typename: "User", login });
const bot = (login: string) => ({ __typename: "Bot", login });

/** A node of a conversation's comment. */
const said = (id: number, author: unknown, body: string, createdAt: string) => ({ databaseId: id, url: `${URL}#issuecomment-${String(id)}`, body, createdAt, author });
/** A node of a review. */
const reviewed = (id: number, author: unknown, state: string, body: string, submittedAt: string | null) => ({ databaseId: id, url: `${URL}#pullrequestreview-${String(id)}`, body, state, submittedAt, author });
/** A node of a thread's comment. */
const noted = (id: number, author: unknown, body: string, createdAt: string, more: Record<string, unknown> = {}) => ({ databaseId: id, url: `${URL}#discussion_r${String(id)}`, body, createdAt, diffHunk: "@@ -1,3 +1,4 @@\n a\n+b", commit: { oid: HEAD }, originalCommit: { oid: OLD }, author, ...more });
/** A review thread, on lines 4 to 6 of the new side, at the head, holding the comments given. */
const thread = (comments: unknown[], more: Record<string, unknown> = {}) => ({ isResolved: false, isOutdated: false, path: "src/a.ts", line: 6, startLine: 4, originalLine: 3, originalStartLine: 1, diffSide: "RIGHT", subjectType: "LINE", comments: { nodes: comments }, ...more });
/** What `gh api graphql` prints for the query, with the viewer `me`. */
const answer = (conversation: unknown[], reviews: unknown[], threads: unknown[], viewer = "me") => ({ data: { viewer: { login: viewer }, repository: { pullRequest: { updatedAt: "2026-12-16T10:00:00Z", comments: { nodes: conversation }, reviews: { nodes: reviews }, reviewThreads: { nodes: threads } } } } });

describe("the query and its call", () => {
  it("is one query that opens with `query`, holds no `mutation`, reads the viewer and the newest 100 of each connection, and names the pull request by the host, the owner, the name and the number its address gives (C14)", () => {
    expect(COMMENTS_QUERY.startsWith("query(")).toBe(true);
    expect(COMMENTS_QUERY).not.toMatch(/mutation/u);
    expect(COMMENTS_QUERY).toContain("viewer { login }");
    expect(COMMENTS_QUERY.match(/last: 100/gu)).toHaveLength(4);
    expect(COMMENTS_QUERY).not.toMatch(/first:/u);
    expect(commentsArgs(URL, 12)).toEqual(["--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", "number=12", "-f", `query=${COMMENTS_QUERY}`]);
    expect(commentsArgs("https://ghe.example.com/team/app/pull/7", 7).slice(0, 8)).toEqual(["--hostname", "ghe.example.com", "-f", "owner=team", "-f", "name=app", "-F", "number=7"]);
    expect(() => commentsArgs("https://github.com/owner/project/issues/12", 12)).toThrow("names no pull request");
  });
});

describe("what a read gives", () => {
  it("makes an event of each review, comment on the diff and conversation comment another login wrote, with its author, kind, address, time, place and text, oldest first (C1)", () => {
    const read = commentsOf(
      answer(
        [said(3, person("dana"), "Could you split this?", "2026-12-16T09:03:00Z")],
        [reviewed(1, person("lee"), "CHANGES_REQUESTED", "Please rename it.", "2026-12-16T09:02:00Z")],
        [thread([noted(2, person("lee"), "Why a loop here?", "2026-12-16T09:01:00Z")])],
      ),
    );
    expect(read?.viewer).toBe("me");
    expect(read?.updatedAt).toBe("2026-12-16T10:00:00Z");
    expect(read?.comments).toEqual([
      { event: { kind: "line", id: 2, author: "lee", bot: false, review: null, place: { path: "src/a.ts", lines: { first: 4, last: 6 }, side: "new", commit: HEAD, outdated: false, resolved: false }, url: `${URL}#discussion_r2`, written: "2026-12-16T09:01:00Z", words: true }, text: { text: "Why a loop here?", hunk: "@@ -1,3 +1,4 @@\n a\n+b" } },
      { event: { kind: "review", id: 1, author: "lee", bot: false, review: "changes-requested", place: null, url: `${URL}#pullrequestreview-1`, written: "2026-12-16T09:02:00Z", words: true }, text: { text: "Please rename it.", hunk: null } },
      { event: { kind: "conversation", id: 3, author: "dana", bot: false, review: null, place: null, url: `${URL}#issuecomment-3`, written: "2026-12-16T09:03:00Z", words: true }, text: { text: "Could you split this?", hunk: null } },
    ]);
  });

  it("places an outdated thread's comment at its original lines and commit, a comment on one line at that line, one on the old side on the old side, one on a file at no line whatever line GitHub gives, and keeps whether GitHub resolved the thread (C1)", () => {
    const at = "2026-12-16T09:00:00Z";
    const read = commentsOf(
      answer(
        [],
        [],
        [
          thread([noted(1, person("lee"), "a", at, { commit: null })], { isOutdated: true, line: null, startLine: null }),
          thread([noted(2, person("lee"), "b", at)], { startLine: null, diffSide: "LEFT", isResolved: true }),
          thread([noted(3, person("lee"), "c", at)], { subjectType: "FILE", startLine: null }),
        ],
      ),
    );
    expect(read?.comments.map(({ event }) => event.place)).toEqual([
      { path: "src/a.ts", lines: { first: 1, last: 3 }, side: "new", commit: OLD, outdated: true, resolved: false },
      { path: "src/a.ts", lines: { first: 6, last: 6 }, side: "old", commit: HEAD, outdated: false, resolved: true },
      { path: "src/a.ts", lines: null, side: "new", commit: HEAD, outdated: false, resolved: false },
    ]);
  });

  it("makes each reply in a thread an event of its own, and takes the comment's original commit where GitHub gives no commit (C1)", () => {
    const read = commentsOf(answer([], [], [thread([noted(1, person("lee"), "a", "2026-12-16T09:00:00Z"), noted(2, person("dana"), "b", "2026-12-16T09:05:00Z", { commit: null })])]));
    expect(read?.comments.map(({ event }) => [event.id, event.place?.commit])).toEqual([
      [1, HEAD],
      [2, OLD],
    ]);
  });

  it("makes no event of the viewer's own writing, of a review's comment with no words, or of a dismissed, a pending or an unknown review, and makes an approval with no words one whose `words` is false (C2)", () => {
    const at = "2026-12-16T09:00:00Z";
    const read = commentsOf(
      answer(
        [said(1, person("me"), "mine", at), said(2, person("dana"), "  \n", at)],
        [reviewed(3, person("lee"), "COMMENTED", "", at), reviewed(4, person("lee"), "COMMENTED", " ", at), reviewed(5, person("lee"), "DISMISSED", "old", at), reviewed(6, person("lee"), "PENDING", "draft", null), reviewed(7, person("lee"), "LATER_STATE", "x", at), reviewed(8, person("lee"), "APPROVED", "", at), reviewed(9, person("me"), "APPROVED", "", at), reviewed(10, person("lee"), "COMMENTED", "Looks close.", at)],
        [thread([noted(11, person("me"), "mine", at), noted(12, person("lee"), "theirs", at)])],
      ),
    );
    expect(read?.comments.map(({ event }) => [event.kind, event.id, event.review, event.words])).toEqual([
      ["review", 8, "approved", false],
      ["review", 10, "commented", true],
      ["line", 12, null, true],
      ["conversation", 2, null, false],
    ]);
  });

  it("makes an author GitHub gives none for a person's event with no login (C2)", () => {
    expect(commentsOf(answer([said(1, null, "from a deleted account", "2026-12-16T09:00:00Z")], [], []))?.comments[0]?.event).toMatchObject({ author: null, bot: false });
  });

  it("names a bot's event by the author's type GitHub gives, whatever its login (C3)", () => {
    const read = commentsOf(answer([said(1, bot("review-helper"), "Summary", "2026-12-16T09:00:00Z"), said(2, person("helper[bot]"), "x", "2026-12-16T09:01:00Z")], [], []));
    expect(read?.comments.map(({ event }) => [event.author, event.bot])).toEqual([
      ["review-helper", true],
      ["helper[bot]", false],
    ]);
  });

  it("leaves out a node with no whole id, no address or no time, and reads nothing from an answer with no viewer, no pull request or a connection that is no list", () => {
    const at = "2026-12-16T09:00:00Z";
    const read = commentsOf(answer([{ ...said(1, person("a"), "x", at), databaseId: null }, { ...said(2, person("a"), "x", at), url: 2 }, { ...said(3, person("a"), "x", at), createdAt: null }, said(4, person("a"), "x", at)], [], [{ ...thread([noted(5, person("a"), "x", at, { commit: null, originalCommit: null })]) }]));
    expect(read?.comments.map(({ event }) => event.id)).toEqual([4]);
    const whole = answer([], [], []);
    expect(commentsOf({ data: { ...whole.data, viewer: null } })).toBeNull();
    expect(commentsOf({ data: { ...whole.data, repository: { pullRequest: null } } })).toBeNull();
    expect(commentsOf({ data: { ...whole.data, repository: { pullRequest: { ...whole.data.repository.pullRequest, reviews: { nodes: "none" } } } } })).toBeNull();
    expect(commentsOf(null)).toBeNull();
  });
});

describe("a read that fails", () => {
  it("throws where the call fails, where GitHub answers with errors, naming the first, and where the answer does not read, and calls gh once with the query's arguments (C13, C14)", async () => {
    const calls: (readonly string[])[] = [];
    const given = (printed: string) => async (args: readonly string[]) => (calls.push(args), printed);
    await expect(readComments(async () => Promise.reject(new Error("gh api graphql exited with code 1: HTTP 502")), URL, 12)).rejects.toThrow("HTTP 502");
    await expect(readComments(given(JSON.stringify({ errors: [{ message: "Could not resolve to a PullRequest with the number of 12." }] })), URL, 12)).rejects.toThrow("GitHub answered the read of the comments with an error: Could not resolve to a PullRequest with the number of 12.");
    await expect(readComments(given("not json"), URL, 12)).rejects.toThrow("gh api graphql printed no comments of a pull request Owlery reads");
    await expect(readComments(given(JSON.stringify(answer([], [], [])).replace("viewer", "viewers")), URL, 12)).rejects.toThrow("printed no comments");
    const read = await readComments(given(JSON.stringify(answer([said(1, person("dana"), "Hi", "2026-12-16T09:00:00Z")], [], []))), URL, 12);
    expect(read.comments).toHaveLength(1);
    expect(calls).toHaveLength(4);
    for (const args of calls) expect(args).toEqual(commentsArgs(URL, 12));
  });
});
