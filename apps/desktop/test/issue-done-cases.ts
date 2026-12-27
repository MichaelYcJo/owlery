// What `gh api graphql` prints for the read of an issue a build waits for
// (`src/daemon/issue-done.ts#ISSUE_DONE_QUERY`), in the form the probe of
// #2017's phase 1 read from GitHub, for the cases of that read, of its calls
// and of the hold in a daemon.

/** A pull request that mentions the issue, as a node of the answer holds it: merged into the issue's repository with a description that closes #7, unless the fields given say otherwise. */
export const mention = (number: number, fields: Record<string, unknown> = {}) => ({
  source: { __typename: "PullRequest", number, mergedAt: "2026-12-20T10:00:00Z", body: `Do the work of #7.\n\nCloses #7`, mergeCommit: { oid: String(number).padStart(40, "0") }, repository: { nameWithOwner: "owner/project" }, ...fields },
});

/** One page of an issue's answer: open, never opened again, and with the mentions given and no older page, unless the fields given say otherwise. `closer` is what closed it by its last close. */
export function issuePage(mentions: readonly unknown[], { state = "OPEN", closer, reopenedAt, total = mentions.length, cursor = null }: { state?: string; closer?: unknown; reopenedAt?: string; total?: number; cursor?: string | null } = {}) {
  return {
    data: {
      repository: {
        nameWithOwner: "owner/project",
        issue: {
          state,
          closed: { nodes: closer === undefined ? [] : [{ closer }] },
          reopened: { nodes: reopenedAt === undefined ? [] : [{ createdAt: reopenedAt }] },
          mentions: { totalCount: total, pageInfo: { hasPreviousPage: cursor !== null, startCursor: cursor }, nodes: mentions },
        },
      },
    },
  };
}
