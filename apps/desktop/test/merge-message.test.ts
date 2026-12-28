// layer: logic
// The message of a merge Owlery makes (`src/daemon/merge-message.ts`, #2063's
// `frame/design.md` H2, S10 and S11), from the answers of `gh api graphql`
// given as text, and the one call the read makes. What the merge then hands to
// `gh` stands in `merge-ask.test.ts` and `release-merge.test.ts`.
import { describe, expect, it } from "vitest";
import { MESSAGE_QUERY, messageOf, readMergeMessage } from "../src/daemon/merge-message";
import { closingsOf } from "../src/daemon/quiet-text";
import { messageAnswer } from "./merge-message-answer";

const URL = "https://github.com/owner/project/pull/12";
/** What the merge hands to `gh` where GitHub would write the subject and the body given under the description given. */
const of = (given: Parameters<typeof messageAnswer>[0]) => messageOf(messageAnswer(given), "owner/project");
/** The merge leaves the message to GitHub. */
const LEFT = { is: "read", message: null };

describe("what a merge hands to gh as its message (#2063, S10)", () => {
  it.each([
    ["no closing word stands in it, though it names issues", { subject: "feat: greet (#12)", body: "Part of #40\n\nCo-authored-by: Dana <dana@example.com>" }],
    ["the description closes each issue it closes, of this repository or another", { description: "Closes #7, fixes Other/Place#9", subject: "feat: greet (#12)", body: "* fixes owner/project#7\n\n* closes https://github.com/other/place/issues/9" }],
  ])("is none where %s", (_when, given) => {
    expect(of(given)).toEqual(LEFT);
  });

  it("is GitHub's own with each other reference after a closing word in backticks: a commit's words of a squash, and the subject", () => {
    expect(of({ description: "Closes #7", subject: "Crash after closes #8 (#12)", body: "* feat: greet\n\nfixes #9 and closes #7\n\n* Resolves other/place#7\n\nCo-authored-by: Dana <dana@example.com>" })).toEqual({
      is: "read",
      message: { subject: "Crash after closes `#8` (#12)", body: "* feat: greet\n\nfixes `#9` and closes #7\n\n* Resolves `other/place#7`\n\nCo-authored-by: Dana <dana@example.com>" },
    });
  });

  it("is such a message where GitHub writes the description into it and a closing word stands in code or in a comment there, which closes nothing in a description and closes in a commit", () => {
    const description = "Closes #7\n\n- `2ece0ca` says `fixes #9`.\n\n```\ncloses #10\n```\n\n<!-- resolves #11 -->";
    const read = of({ description, subject: "feat: greet (#12)", body: description });
    expect(read).toEqual({ is: "read", message: { subject: "feat: greet (#12)", body: "Closes #7\n\n- `2ece0ca` says `fixes `#9``.\n\n```\ncloses `#10`\n```\n\n<!-- resolves `#11` -->" } });
    expect(closingsOf(read.is === "read" ? read.message?.body ?? "" : "", "owner/project").map(({ number }) => number)).toEqual([7]);
  });

  it("parts a closing word that ends the subject from a reference that opens the body, and gives the two parts as they stood", () => {
    expect(of({ subject: "What the gate closes", body: "#8 stays open.\n\nIt says so." })).toEqual({ is: "read", message: { subject: "What the gate closes", body: "`#8` stays open.\n\nIt says so." } });
    expect(of({ subject: "It fixes #8", body: "" })).toEqual({ is: "read", message: { subject: "It fixes `#8`", body: "" } });
  });
});

describe("the read of the message (#2063, S11)", () => {
  const says = (detail: string) => ({ is: "unread", why: `Owlery could not read the message GitHub would write into the merge's commit, so it does not merge the pull request: ${detail}.` });

  it("is none where GitHub answers with an error, or gives no pull request, no subject or not each of the three texts", () => {
    expect(messageOf(JSON.stringify({ errors: [{ message: "Field 'viewerMergeBodyText' doesn't exist." }], data: null }), "owner/project")).toEqual(says("GitHub answered with an error: Field 'viewerMergeBodyText' doesn't exist"));
    const without = (field: string): string => JSON.stringify({ data: { repository: { pullRequest: { body: "", viewerMergeHeadlineText: "feat: greet", viewerMergeBodyText: "", [field]: null } } } });
    for (const text of ["", "<html>", "{}", JSON.stringify({ data: { repository: { pullRequest: null } } }), messageAnswer({ subject: "" }), without("body"), without("viewerMergeHeadlineText"), without("viewerMergeBodyText")]) expect(messageOf(text, "owner/project"), text).toEqual(says("gh api graphql printed no message Owlery reads"));
  });

  it("makes one call, of the pull request and the method, that writes nothing, and none for a rebase, which keeps each commit's own message", async () => {
    const calls: unknown[] = [];
    const read = (group: string, call: string, args: readonly string[]): Promise<string> => (calls.push([group, call, args]), Promise.resolve(messageAnswer({ body: "fixes owner/project#7", description: "Closes #7" })));
    for (const [method, named] of [["squash", "SQUASH"], ["merge", "MERGE"]] as const) {
      expect(await readMergeMessage(read, URL, method)).toEqual(LEFT);
      expect(calls.splice(0)).toEqual([["api", "graphql", ["--hostname", "github.com", "-f", "owner=owner", "-f", "name=project", "-F", "number=12", "-f", `method=${named}`, "-f", `query=${MESSAGE_QUERY}`]]]);
    }
    expect([await readMergeMessage(read, URL, "rebase"), calls]).toEqual([LEFT, []]);
    expect(MESSAGE_QUERY).toMatch(/^query MergeMessage\(/u);
    expect(MESSAGE_QUERY).not.toContain("mutation");
  });

  it("gives the line of a call that fails, and of an address that names no pull request", async () => {
    expect(await readMergeMessage(() => Promise.reject(new Error("gh api graphql exited with code 1: HTTP 502.")), URL, "squash")).toEqual(says("gh api graphql exited with code 1: HTTP 502"));
    expect(await readMergeMessage(() => Promise.resolve(messageAnswer()), "no address", "merge")).toEqual(says("the address no address names no pull request of a repository"));
  });
});
