// layer: logic
// What one page of GitHub's answer says of an issue a build waits for
// (`src/daemon/issue-done.ts`, #2017): whether it reads closed, what closed
// it, and which merged pull requests close it. Each case gives the text
// `gh api graphql` prints and calls no `gh`.
import { describe, expect, it } from "vitest";
import { ISSUE_DONE_QUERY, issueDoneArgs, issuePageOf } from "../src/daemon/issue-done";
import { issuePage, mention } from "./issue-done-cases";

const commit = (number: number): string => String(number).padStart(40, "0");
const read = (page: unknown) => issuePageOf(JSON.stringify(page), 7);

describe("the read of an issue a build waits for, by one page of its mentions", () => {
  it("gives the merged pull requests whose descriptions close the issue while it reads open, the newest mention first, and none that only names it, closes another issue, has not merged or stands in another repository, nor a mention of another kind or one GitHub does not show (S2)", () => {
    const page = read(
      issuePage([
        mention(40),
        mention(41, { body: "Refs #7" }),
        mention(42, { body: "Closes #70" }),
        mention(43, { mergedAt: null, mergeCommit: null }),
        mention(44, { repository: { nameWithOwner: "owner/other" } }),
        mention(45, { repository: { nameWithOwner: "owner/other" }, body: "Closes owner/project#7" }),
        { source: { __typename: "Issue" } },
        null,
        mention(46, { body: "Fixes owner/project#7" }),
      ]),
    );
    expect(page).toEqual({ closed: false, closer: null, closings: [{ pullRequest: 46, commit: commit(46) }, { pullRequest: 40, commit: commit(40) }], mentions: 9, cursor: null, older: false });
  });

  it("takes a pull request merged after the issue was last opened again, and none merged before it or at that time (S8)", () => {
    const at = (time: string) => read(issuePage([mention(40, { mergedAt: time })], { reopenedAt: "2026-12-20T10:00:00Z" })).closings.length;
    expect([at("2026-12-20T09:59:59Z"), at("2026-12-20T10:00:00Z"), at("2026-12-20T10:00:01Z")]).toEqual([0, 0, 1]);
  });

  it("gives what GitHub names as what closed a closed issue, a merged pull request's merge commit or the commit, with its repository where that is another, and nothing where a person closed it, where the pull request did not merge, or where the issue was opened again since (S1, S3, S6)", () => {
    const pull = { __typename: "PullRequest", number: 40, merged: true, mergeCommit: { oid: commit(40) } };
    const closer = (by: unknown, state = "CLOSED") => {
      const { closed, closer: named } = read(issuePage([], { state, closer: by }));
      return [closed, named];
    };
    expect(closer(pull)).toEqual([true, { pullRequest: 40, commit: commit(40) }]);
    expect(closer({ __typename: "Commit", oid: commit(9) })).toEqual([true, { pullRequest: null, commit: commit(9) }]);
    const [here, other] = ["owner/project", "owner/other"].map((nameWithOwner) => ({ repository: { nameWithOwner } }));
    expect([pull, { __typename: "Commit", oid: commit(9) }].map((by) => [closer({ ...by, ...here })[1], closer({ ...by, ...other })[1]])).toEqual([
      [{ pullRequest: 40, commit: commit(40) }, { pullRequest: 40, commit: commit(40), of: "owner/other" }],
      [{ pullRequest: null, commit: commit(9) }, { pullRequest: null, commit: commit(9), of: "owner/other" }],
    ]);
    expect(closer(null)).toEqual([true, null]);
    expect(closer({ __typename: "ProjectV2" })).toEqual([true, null]);
    expect(closer({ ...pull, merged: false, mergeCommit: null })).toEqual([true, null]);
    expect(closer(pull, "OPEN")).toEqual([false, null]);
    // GitHub names no commit of a merge it no longer has.
    expect(closer({ ...pull, mergeCommit: null })).toEqual([true, { pullRequest: 40, commit: null }]);
  });

  it("gives how many mentions the issue has in all and the cursor of the page before, and asks for that page with it (S16)", () => {
    expect(read(issuePage([mention(40)], { total: 230, cursor: "c1" }))).toMatchObject({ mentions: 230, cursor: "c1", older: true });
    const query = `query=${ISSUE_DONE_QUERY}`;
    expect(issueDoneArgs(7, null)).toEqual(["-F", "owner={owner}", "-F", "name={repo}", "-F", "number=7", "-f", query]);
    expect(issueDoneArgs(7, "c1")).toEqual(["-F", "owner={owner}", "-F", "name={repo}", "-F", "number=7", "-f", "cursor=c1", "-f", query]);
    expect(ISSUE_DONE_QUERY).not.toContain("mutation");
  });

  it("refuses an answer that is none of the query's form, and one that names an older page and no cursor of it, rather than read an issue nothing closes from it (S7)", () => {
    const page = issuePage([mention(40)]);
    const { issue } = page.data.repository;
    const withIssue = (fields: object) => ({ data: { repository: { nameWithOwner: "owner/project", issue: { ...issue, ...fields } } } });
    for (const bad of [
      {},
      { data: { repository: null } },
      { data: { repository: { nameWithOwner: "owner/project", issue: null } } },
      withIssue({ state: undefined }),
      withIssue({ closed: undefined }),
      withIssue({ reopened: null }),
      withIssue({ mentions: null }),
      withIssue({ mentions: { ...issue.mentions, totalCount: undefined } }),
      withIssue({ mentions: { ...issue.mentions, pageInfo: { hasPreviousPage: true, startCursor: null } } }),
      withIssue({ reopened: { nodes: [{ createdAt: "someday" }] } }),
      issuePage([mention(40, { mergedAt: "someday" })]),
      issuePage([mention(40, { body: undefined })]),
    ]) expect(() => read(bad), JSON.stringify(bad)).toThrow("gh api graphql printed no issue Owlery reads");
    expect(() => issuePageOf("<html>", 7)).toThrow("gh api graphql printed no issue Owlery reads");
  });
});
