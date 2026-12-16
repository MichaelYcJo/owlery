// layer: logic
// The texts of the comment events of a followed pull request
// (`src/daemon/comment-texts.ts`): kept in the run folder, or in memory for a
// daemon given none, written where a read gives a text that differs, read
// back, removed with their event or their work item, and the answer to a
// client's `readPullRequestComments`. The texts kept through a daemon stand
// in `daemon-pull-request-comments.test.ts`.
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it, vi } from "vitest";
import { COMMENT_TEXTS_FOLDER, KeptComments, commentFileName, commentTextsAnswer } from "../src/daemon/comment-texts";
import type { CommentEvent, PullRequest } from "../src/shared/protocol-github";

const base = mkdtempSync(join(tmpdir(), "owlery-comment-texts-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
let made = 0;
/** A run folder of its own for a case. */
const runFolder = (): string => mkdtempSync(join(base, `run-${String(made++)}-`));

const REVIEW = { kind: "review", id: 1 } as const;
const LINE = { kind: "line", id: 2 } as const;

describe("the texts kept", () => {
  it("keeps an event's text and hunk in a file of the work item's folder that the user alone reads, and reads it back, in the run folder and in memory alike (C6, C11)", () => {
    const runDir = runFolder();
    for (const kept of [new KeptComments(runDir), new KeptComments(undefined)]) {
      expect(kept.keep(1, LINE, { text: "Why a loop?", hunk: "@@ -1 +1 @@\n+a" })).toBe("written");
      expect(kept.keep(1, REVIEW, { text: "Please rename it.", hunk: null })).toBe("written");
      // A keep of the text already kept writes nothing, and answers so.
      expect(kept.keep(1, REVIEW, { text: "Please rename it.", hunk: null })).toBe("same");
      expect(kept.read(1, LINE)).toEqual({ text: "Why a loop?", hunk: "@@ -1 +1 @@\n+a" });
      expect(kept.read(1, REVIEW)).toEqual({ text: "Please rename it.", hunk: null });
      expect(kept.read(1, { kind: "conversation", id: 2 })).toBeNull();
      expect(kept.read(2, LINE)).toBeNull();
    }
    const folder = join(runDir, COMMENT_TEXTS_FOLDER, "1");
    expect(readdirSync(folder).sort()).toEqual([commentFileName(LINE), commentFileName(REVIEW)].sort());
    expect(statSync(folder).mode & 0o777).toBe(0o700);
    // A daemon started later on the same run folder answers the same.
    expect(new KeptComments(runDir).read(1, REVIEW)).toEqual({ text: "Please rename it.", hunk: null });
  });

  it("writes a text again only where it differs from the one kept, takes the new one, and answers which it did (C10, H2)", () => {
    const runDir = runFolder();
    const kept = new KeptComments(runDir);
    kept.keep(1, REVIEW, { text: "first", hunk: null });
    const file = join(runDir, COMMENT_TEXTS_FOLDER, "1", commentFileName(REVIEW));
    // A text written by another hand than the keep's shows whether a keep of the same text wrote again.
    writeFileSync(file, JSON.stringify({ text: "first", hunk: null, mark: true }));
    expect(kept.keep(1, REVIEW, { text: "first", hunk: null })).toBe("same");
    expect(readFileSync(file, "utf8")).toContain("mark");
    expect(kept.keep(1, REVIEW, { text: "edited", hunk: null })).toBe("written");
    expect(kept.read(1, REVIEW)).toEqual({ text: "edited", hunk: null });
    expect(readFileSync(file, "utf8")).not.toContain("mark");
  });

  it("reads no text from a file that holds none Owlery wrote, and answers failed where the write fails", () => {
    const runDir = runFolder();
    const kept = new KeptComments(runDir);
    kept.keep(1, REVIEW, { text: "x", hunk: null });
    writeFileSync(join(runDir, COMMENT_TEXTS_FOLDER, "1", commentFileName(REVIEW)), JSON.stringify({ text: 1 }));
    expect(kept.read(1, REVIEW)).toBeNull();
    // A run folder that is a file holds no folder a write could make.
    const blocked = join(runFolder(), "file");
    writeFileSync(blocked, "");
    const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      expect(new KeptComments(blocked).keep(1, REVIEW, { text: "x", hunk: null })).toBe("failed");
      expect(error).toHaveBeenCalledWith(expect.stringContaining("the text of the review 1 of work item 1 was not written"));
    } finally {
      error.mockRestore();
    }
  });

  it("removes the text of each event that no longer stands, and every text of a work item it drops, in the run folder and in memory alike (C10)", () => {
    const runDir = runFolder();
    for (const kept of [new KeptComments(runDir), new KeptComments(undefined)]) {
      kept.keep(1, REVIEW, { text: "a", hunk: null });
      kept.keep(1, LINE, { text: "b", hunk: null });
      kept.keep(2, REVIEW, { text: "c", hunk: null });
      kept.keepOnly(1, [LINE]);
      expect(kept.read(1, REVIEW)).toBeNull();
      expect(kept.read(1, LINE)).toEqual({ text: "b", hunk: null });
      expect(kept.read(2, REVIEW)).toEqual({ text: "c", hunk: null });
      kept.drop(1);
      expect(kept.read(1, LINE)).toBeNull();
      expect(kept.read(2, REVIEW)).toEqual({ text: "c", hunk: null });
      // A work item that keeps no text has nothing to remove.
      kept.keepOnly(3, []);
    }
    expect(readdirSync(join(runDir, COMMENT_TEXTS_FOLDER))).toEqual(["2"]);
  });
});

describe("the answer to a read of the texts", () => {
  const event = (kind: CommentEvent["kind"], id: number): CommentEvent => ({ kind, id, author: "lee", bot: false, review: null, place: null, url: "https://github.com/owner/project/pull/1", written: "2026-12-16T09:00:00Z", since: 5, words: true, taken: null });
  const pullRequest: PullRequest = { number: 1, url: "https://github.com/owner/project/pull/1", state: "open", head: "a", pushed: "a", checks: "none", list: [], listCount: 0, readAt: 9, failure: null };
  const texts: Record<string, string> = { "review-1": "Please rename it.", "conversation-3": "Thanks." };
  const read = ({ kind, id }: { kind: string; id: number }) => (texts[`${kind}-${String(id)}`] === undefined ? null : { text: texts[`${kind}-${String(id)}`]!, hunk: null });

  it("gives the text kept of each event in the order of the events, leaving out an event whose text is not kept (H2)", () => {
    const message = { type: "readPullRequestComments", requestId: 4, workItemId: 1 } as const;
    expect(commentTextsAnswer(message, { ...pullRequest, comments: [event("review", 1), event("line", 2), event("conversation", 3)] }, read)).toEqual({
      type: "pullRequestComments",
      requestId: 4,
      workItemId: 1,
      texts: [
        { kind: "review", id: 1, text: "Please rename it." },
        { kind: "conversation", id: 3, text: "Thanks." },
      ],
    });
  });

  it("refuses with a sentence an id no work item is listed under, and a work item whose pull request holds no event or that stores none (H2)", () => {
    const message = { type: "readPullRequestComments", requestId: 4, workItemId: 1 } as const;
    expect(commentTextsAnswer(message, undefined, read)).toEqual({ type: "error", requestId: 4, message: "Owlery lists no work item 1." });
    for (const none of [pullRequest, null]) expect(commentTextsAnswer(message, none, read)).toEqual({ type: "error", requestId: 4, message: "The pull request of work item 1 holds no comment by another login." });
  });
});
