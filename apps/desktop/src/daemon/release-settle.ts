// The decisions of a release's settle that read no git, no `gh` and no store
// (issue #239, `frame/design.md` *Scope* items 3, 7 and 8, H2 and H4):
// whether a read of the release's close reads its settle and what the settle
// then does, the name of the settle's branch, the title and the body of its
// pull request into the release's branch, and the sentences of a settle that
// waits, stopped, or keeps each directory the close waits for. The steps that start a settle stand in
// `daemon-release-settle.ts`, the settle's commit and its pull request are
// made through the person's git and `gh` (`release-settle-github.ts`), and
// what the commit removes is the removal's own rule
// (`settle-removal.ts#readRemoval`).
import type { SettleKept } from "../shared/protocol-settle";
import { joinedWithAnd } from "./daemon-text";
import { RECORD_FILE } from "./decision-record";
import { type CloseWorkItem, type OpenPullRequest, codeSpan } from "./release-close";
import type { SettlePullRequest } from "./release-settle-github";
import type { UnsettledDirectory } from "./settle";

/** How many characters of the tip's full id the settle's branch holds. */
const TIP_CHARS = 7;

/** The settle's branch of a release read at a tip (H2): `settle/v<version>-<tip>`, `<tip>` the first seven characters of the tip's full id, so each tip a release is settled at has a branch of its own. */
export function settleBranch(version: string, tip: string): string {
  return `settle/v${version}-${tip.slice(0, TIP_CHARS)}`;
}

/** The title of the settle's pull request (H4): `chore: settle the records of release <version>`. */
export function settleTitle(version: string): string {
  return `chore: settle the records of release ${version}`;
}

/**
 * The body of the settle's pull request (H4): the paragraph that says Owlery
 * opened it to settle release `version` because the repository's setting is
 * on and each work item of the release has merged into `branch`; the
 * paragraph that says the settle writes no rule change into the policy
 * documents and that each removed file stays in the repository's history;
 * the heading `## Directories it removes` and a line for each directory of
 * `removes`; and, where the settle keeps one, the heading
 * `## Directories it keeps` and a line for each directory of `keeps`, with a
 * line under it for each row that keeps it: `Line <n> of decisions.md:` first
 * where the row names a line of the directory's record, then the row's words.
 * Each path and each row's words stand as a code span (`release-close.ts#codeSpan`),
 * so GitHub reads no closing keyword, no reference and no markup in what a
 * record holds.
 */
export function settleBody(release: { version: string; branch: string }, removes: readonly string[], keeps: readonly SettleKept[]): string {
  const lines = [
    `Owlery opened this pull request to settle release ${release.version}: the repository's setting "Settle a release once its work has merged" is on, and each work item of the release has merged into ${codeSpan(release.branch)}.`,
    "",
    "Its one commit removes the work records Owlery's settle reader does not keep. It writes no rule change into the policy documents, and each file it removes stays in the repository's history.",
    "",
    "## Directories it removes",
    "",
    ...removes.map((directory) => `- ${codeSpan(directory)}`),
  ];
  if (keeps.length > 0) {
    lines.push("", "## Directories it keeps", "");
    for (const { directory, rows } of keeps) {
      lines.push(`- ${codeSpan(directory)}`, ...rows.map(({ line, why }) => `  - ${line === null ? "" : `Line ${String(line)} of ${codeSpan(RECORD_FILE)}: `}${codeSpan(why)}`));
    }
  }
  return lines.join("\n");
}

/**
 * Whether a read of a release's close reads the release's settle
 * (`frame/design.md` *Scope* item 3): at least one work item of the release
 * is not archived, each that is not archived holds a pull request that reads
 * `merged`, and the tip of the release's branch holds a directory the close
 * waits for the settle to remove (`settle.ts#readSettledAt`). An archived work
 * item holds nothing, as in the close (`release-close.ts#closeOwed`). Where it
 * does not hold, the settle does nothing and the close says what it says
 * (A5, A6).
 */
export function settleRead({ workItems, unsettled }: { workItems: readonly CloseWorkItem[]; unsettled: readonly UnsettledDirectory[] }): boolean {
  const live = workItems.filter((item) => !item.archived);
  return live.length > 0 && live.every((item) => item.pullRequest?.state === "merged") && unsettled.length > 0;
}

/** What the settle of a release does at a read of its close: nothing, so the close says what it says; keep a sentence of what it waits for or why it stopped; or start, pushing its branch and opening its pull request. */
export type SettleStep = { does: "nothing" } | { does: "say"; says: string } | { does: "start" };

/**
 * What the settle does at a read of the close where `settleRead` holds, from
 * the pull requests open into the release's branch, the settle's pull request
 * of the tip as `release-settle-github.ts#findSettlePullRequest` found it, or
 * null where none is listed, the directories the removal removes at the tip
 * (`settle-removal.ts#readRemoval`), and `kept`, each directory the removal
 * keeps there that the close waits for (`settle.ts#readSettledAt`), with the
 * rows that keep it, and `personMerges`, the sentence that the release's pull
 * request into the default branch waits for the person's merge where the read
 * is the one before that merge, or null where it is the close's own read or
 * the one before Owlery's merge. The first of these that holds decides:
 *
 * - a pull request other than that open one is open into the branch, a
 *   settle's of an earlier tip among them: nothing, and the close's sentence
 *   names each pull request open into the branch (A5, A13);
 * - the settle's pull request of the tip is open: it waits for the person's
 *   merge, and nothing is pushed or opened again (A4, A9);
 * - the removal removes no directory: the settle's own sentence, which names
 *   each directory of `kept` with the reasons the removal keeps it, since the
 *   close would say that the settle removes them (A7), and goes on to
 *   `personMerges` where it holds one; nothing where `kept` holds none;
 * - the settle's pull request of the tip was closed without a merge: it
 *   stopped for that tip (A11);
 * - that pull request merged: nothing, since the merge moved the tip, which
 *   the next read fetches;
 * - otherwise it starts (A4, A10).
 */
export function settleStep({ branch, openPullRequests, found, removes, kept, personMerges }: { branch: string; openPullRequests: readonly OpenPullRequest[]; found: SettlePullRequest | null; removes: readonly string[]; kept: readonly SettleKept[]; personMerges: string | null }): SettleStep {
  const settling = found?.state === "open" ? found.number : null;
  if (openPullRequests.some(({ number }) => number !== settling)) return { does: "nothing" };
  if (found?.state === "open") return { does: "say", says: settleSays.waits(found.number, branch) };
  if (removes.length === 0) return kept.length === 0 ? { does: "nothing" } : { does: "say", says: settleSays.keeps(kept, personMerges) };
  if (found?.state === "closed") return { does: "say", says: settleSays.closed(found.number) };
  if (found?.state === "merged") return { does: "nothing" };
  return { does: "start" };
}

/** The sentences of a release's settle that the release's row shows in the place of the close's (`frame/design.md` *Scope* item 7). */
export const settleSays = {
  /** The settle's pull request of the tip is open into the release's branch `branch`. Its merge is the person's, since Owlery merges no settle's pull request in this part (`frame/design.md` *Scope*, out item 1). */
  waits: (number: number, branch: string): string => `Owlery opened the pull request #${String(number)} to settle the release, and it waits for your merge into ${codeSpan(branch)}.`,
  /** The settle's pull request of the tip was closed without a merge, so no other opens for that tip (A11). */
  closed: (number: number): string => `The settle's pull request #${String(number)} was closed without a merge, so the settle stopped: reopen it to settle the release, or settle the records by hand.`,
  /**
   * Every directory the close waits for is one the removal keeps, a directory
   * whose `routing.md` declares the release's branch or one the reader cannot
   * read, so no settle starts: each is named with the reasons the removal
   * keeps it (A7). Where `personMerges` is the sentence that the release's
   * pull request waits for the person's merge, the close itself waits for
   * none of them, so the sentence says to mend or remove them before that
   * merge and goes on to `personMerges`.
   */
  keeps: (kept: readonly SettleKept[], personMerges: string | null = null): string => {
    const named = joinedWithAnd(kept.map(({ directory, rows }) => `${directory} (${rows.map(({ why }) => why).join("; ")})`));
    const them = kept.length === 1 ? "it" : "them";
    return personMerges === null
      ? `Owlery's settle keeps ${named}, which the close of the release waits for, so it starts no settle: mend or remove ${them} by hand.`
      : `Owlery's settle keeps ${named}, so it starts no settle: mend or remove ${them} by hand before you merge the release's pull request. ${personMerges}`;
  },
  /** A branch of the settle's name stands on the remote at a commit that is no settle of the tip, and nothing is pushed over it (A10). */
  other: (branch: string, remote: string, commit: string, tip: string): string => `The branch ${codeSpan(branch)} stands on the remote ${remote} at ${commit.slice(0, 7)}, which is no settle of the tip ${tip.slice(0, 7)}, so Owlery pushed nothing over it: remove the branch, or settle the records by hand.`,
  /** A call of the settle that failed, with the call's own words; the next read tries again (A14). */
  failed: (version: string, words: string): string => `Owlery could not start the settle of release ${version}, and tries again at the next read: ${words.replace(/\.+$/u, "")}.`,
};
