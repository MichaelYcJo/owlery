// How a case that runs the daemon's chain stands its work item on a later part
// of a work item merged in more than one pull request: `main` holds the
// records of the part before it by a squash, and the branch opens at `main`
// with a change of its own. The histories the chain command and the pull
// request check are read on stand in `merged-parts.ts`.
import { withDecision } from "../src/daemon/decision-record-text";
import { settlementDecided } from "../src/daemon/chain/own-lines";
import { settlementGrounds } from "../src/daemon/chain/settlement";
import { routingText } from "../src/daemon/chain/routing";
import { closedRecord } from "./chain-roles";
import { A, DIRECTORY, NAME, TODAY, commitAll, write } from "./chain-work-item";
import { branchOf, git } from "./repositories";

/**
 * Merges the work item's branch as its first part, with the records of two
 * rounds, of which the second ended in a settlement that rejected its
 * finding, and the further records of `more`, and cuts the later part from
 * the merge in the same worktree, whose one commit changes `feature.txt`.
 */
export function openLaterPart(repo: string, item: { worktree: string; branch: string | null }, more: Record<string, string> = {}): void {
  const { worktree } = item;
  const settled = [{ finding: 1, settles: "reject" as const, grounds: "The code says it does not hold." }];
  const records: Record<string, string> = {
    "routing.md": routingText(NAME, branchOf(item), TODAY),
    "trail/rounds/round-1.md": closedRecord(1, `${A} against main`, { 1: "rejected" }),
    "trail/rounds/round-2.md": closedRecord(2, `${A}, fixes ${A}..${A}`, { 1: "rejected" }),
    "decisions.md": withDecision("", { kind: "route", decided: settlementDecided(2, settled), grounds: settlementGrounds(2, settled), by: "orchestrator" }),
    ...more,
  };
  for (const [path, text] of Object.entries(records)) write(worktree, `${DIRECTORY}/${path}`, text);
  commitAll(worktree, "chore: record the first part");
  git(repo, "merge", "--quiet", "--squash", branchOf(item));
  git(repo, "commit", "--quiet", "-m", "feat: the first part");
  git(worktree, "reset", "--quiet", "--hard", "main");
  write(worktree, "feature.txt", "A greeting of the second part\n");
  commitAll(worktree, "feat: greet again");
}
