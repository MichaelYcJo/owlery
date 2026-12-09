// layer: logic
// The readers of what `gh issue list` and `gh issue view` print
// (`src/daemon/issues.ts`), each called with text. No case starts a process;
// the calls of `gh` on a stand-in are `issues.test.ts`'s.
import { describe, expect, it } from "vitest";
import { issueOf, issuesOf, pickedOf } from "../src/daemon/issues";

const URL = "https://github.com/owner/project/issues/7";
const LISTED = JSON.stringify([
  { number: 7, title: "Start from an issue", url: URL, labels: [{ name: "enhancement", color: "a2eeef" }], assignees: [{ login: "owner", name: "Owner" }], updatedAt: "2026-11-28T00:00:00Z" },
  { number: 5, title: "An older one", url: "https://github.com/owner/project/issues/5", labels: [], assignees: [], updatedAt: "2026-11-01T00:00:00Z" },
]);
const VIEWED = { number: 7, title: "Start from an issue", url: URL, state: "OPEN", labels: [], assignees: [], updatedAt: "2026-11-28T00:00:00Z" };

describe("the readers of what gh prints", () => {
  it("reads a list's issues in its order, each with its labels' names and its assignees' logins, and refuses a text that is no list or an issue with no number", () => {
    expect(issuesOf(LISTED)).toEqual([
      { number: 7, title: "Start from an issue", url: URL, labels: ["enhancement"], assignees: ["owner"], updatedAt: "2026-11-28T00:00:00Z" },
      { number: 5, title: "An older one", url: "https://github.com/owner/project/issues/5", labels: [], assignees: [], updatedAt: "2026-11-01T00:00:00Z" },
    ]);
    expect(issuesOf("[]")).toEqual([]);
    expect(() => issuesOf("To get started with GitHub CLI")).toThrow("gh issue list printed no list Owlery reads");
    expect(() => issuesOf('[{"title":"x","url":"y"}]')).toThrow("gh issue list printed an issue with no number, no title or no address");
  });

  it("reads one issue with its state, a closed one among them, and refuses the answer gh gives a pull request's number, saying the number is a pull request's", () => {
    expect(issueOf(JSON.stringify(VIEWED), 7)).toEqual({ number: 7, title: "Start from an issue", url: URL, labels: [], assignees: [], updatedAt: "2026-11-28T00:00:00Z", state: "open" });
    expect(issueOf(JSON.stringify({ ...VIEWED, state: "CLOSED" }), 7).state).toBe("closed");
    expect(() => issueOf(JSON.stringify({ ...VIEWED, number: 384, url: "https://github.com/owner/project/pull/384", state: "MERGED" }), 384)).toThrow("#384 is a pull request's number, and a work item starts from an issue");
    expect(() => issueOf(JSON.stringify({ ...VIEWED, number: 8 }), 7)).toThrow("gh issue view printed issue #8, and #7 was asked");
    expect(() => issueOf("null", 7)).toThrow("gh issue view printed no issue Owlery reads");
  });

  it("reads the picked issue's author, time, body and comments, each comment's author, association, time, text and whether GitHub hides it", () => {
    const picked = pickedOf(
      JSON.stringify({
        ...VIEWED,
        author: { login: "owner", name: "Owner", is_bot: false },
        createdAt: "2026-11-20T09:00:00Z",
        body: "Do the thing.",
        comments: [
          { author: { login: "reviewer" }, authorAssociation: "MEMBER", createdAt: "2026-11-22T07:19:51Z", body: "Carried.", isMinimized: false, minimizedReason: "" },
          { author: { login: "" }, authorAssociation: "NONE", createdAt: "2026-11-23T00:00:00Z", body: "Spam.", isMinimized: true, minimizedReason: "spam" },
        ],
      }),
      7,
    );
    expect(picked).toMatchObject({ author: "owner", createdAt: "2026-11-20T09:00:00Z", body: "Do the thing.", state: "open" });
    expect(picked.comments).toEqual([
      { author: "reviewer", association: "MEMBER", createdAt: "2026-11-22T07:19:51Z", body: "Carried.", hidden: false },
      { author: null, association: "NONE", createdAt: "2026-11-23T00:00:00Z", body: "Spam.", hidden: true },
    ]);
  });
});
