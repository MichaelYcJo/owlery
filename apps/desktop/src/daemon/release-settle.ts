// The decisions of a release's settle that read no git, no `gh` and no store
// (issue #239, `frame/design.md` *Scope* item 8, H2 and H4): the name of the
// settle's branch, and the title and the body of its pull request into the
// release's branch. The settle's commit and its pull request are made through
// the person's git and `gh` (`release-settle-github.ts`), and what the commit
// removes is the removal's own rule (`settle-removal.ts#readRemoval`).
import type { SettleKept } from "../shared/protocol-settle";
import { RECORD_FILE } from "./decision-record";
import { codeSpan } from "./release-close";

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
