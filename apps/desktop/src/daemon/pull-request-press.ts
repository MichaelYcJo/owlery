// A person's press that opens a work item's pull request, decided from what
// the press's subject (`daemon-open-pull-request.ts#OpenPullRequestSubject`)
// reads: whether the press is refused from what the daemon holds before its
// first read of git, and, from the branch's head, the inspection there and the
// base's hotfix prefix, whether it is refused, or what it sends under and
// which base it reads the branch's commits from. Each function takes what the
// subject read, and each read it takes after a check as a function it calls
// at the point and in the order the subject read it before the decisions
// stood here, so a refused press reads nothing past its refusal. None of them
// pushes, calls `gh`, stores or sends a message: the subject keeps each of
// those acts, and their order.
import { join, relative } from "node:path";
import type { Inspection } from "../shared/protocol-chain";
import { pullRequestOffer } from "../shared/pull-request-offer";
import type { BranchReading } from "./daemon-work-items";
import { ROUTING_FILE } from "./decision-record";
import { type HotfixPrefix, hotfixBranch } from "./hotfix-prefix";
import { declaredBranch } from "./routing-declaration";
import { nameOwed } from "./word-commit";

/** A work item as the press reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface PressedItem {
  id: number;
  branch: string | null;
  worktree: string;
  baseBranch: string | null;
  baseCommit: string | null;
  pullRequest: { number: number; state: string } | null;
}

/** The press's sentence for each refusal of it, the reason given. */
export function pressSays(why: string): string {
  return `The pull request does not open: ${why}.`;
}

/** The press's sentence where git or `gh` refused the send, with the first line their refusal gives and no full stop of its own at its end. */
export function sendFailedSays(error: unknown): string {
  return pressSays((error instanceof Error ? error.message : String(error)).replace(/\.+$/u, ""));
}

/** What the press reads before its first read of git, each where `pressTurn` asks for it. */
export interface TurnReads<H extends { item: PressedItem }> {
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Why no pull request of the work item is sent now, since nothing starts in it or a person is taking it away, or null where one can be (`work-item-writes.ts#WorkItemWrites.held`). */
  whyNoRun: (id: number) => string | null;
  /** Whether the daemon's chain of the work item runs. */
  chainRuns: (id: number) => boolean;
  /** The stage a pane's chain runs in the work item, or null (`daemon-work-items.ts#WorkItemsSubject.paneStageOf`). */
  paneStage: (item: H["item"]) => object | null;
}

/** The press refused with its sentence, or taken with the work item and its branch. */
export type PressTurn<H> = { refused: string } | { held: H; branch: string };

/**
 * Whether the press goes on to read git: refused, with the press's sentence,
 * for a work item the daemon does not keep, one where nothing can run or that
 * a person is taking away (the reason `whyNoRun` gives), one with no branch, one whose daemon's chain runs
 * and one for which a pane's stage stands, since either chain opens the pull
 * request itself; otherwise taken with the work item and its branch.
 */
export function pressTurn<H extends { item: PressedItem }>(workItemId: number, reads: TurnReads<H>): PressTurn<H> {
  const held = reads.workItem(workItemId);
  if (held === undefined) return { refused: pressSays(`no work item ${String(workItemId)}`) };
  const gone = reads.whyNoRun(workItemId);
  if (gone !== null) return { refused: pressSays(gone) };
  const { item } = held;
  if (item.branch === null) return { refused: pressSays(`work item ${String(item.id)} has no branch yet`) };
  if (reads.chainRuns(item.id)) return { refused: pressSays(`the chain of work item ${String(item.id)} runs, and its pull request stage opens the pull request`) };
  if (reads.paneStage(item) !== null) return { refused: pressSays(`a stage of a pane's chain stands in work item ${String(item.id)}, and that chain opens the pull request`) };
  return { held, branch: item.branch };
}

/** The work item as the daemon lists it, which the offer reads, less what the press reads again itself. */
export type ListedItem = Omit<Parameters<typeof pullRequestOffer>[0], "inspection" | "hotfix" | "commitMarks">;

/** What the press reads once `pressTurn` took it, each where `pressPlan` asks for it. */
export interface PlanReads {
  /** The branch's head, or null where the branch is gone (`branch-since-base.ts#branchHead`). */
  head: () => Promise<string | null>;
  /** The inspection the head holds (`daemon-reads.ts#ReadsSubject.inspectionOf`). */
  inspection: (head: string) => Promise<Inspection | null>;
  /** The hotfix prefix as the work item's base holds it (`hotfix-prefix.ts#basePrefix`). */
  prefix: () => Promise<HotfixPrefix>;
  /** What the daemon last read of the branch, or undefined where it holds no reading. */
  reading: () => Pick<BranchReading, "head" | "marks"> | undefined;
  /** The work item as the daemon lists it (`daemon-work-items.ts#WorkItemsSubject.workItemOf`). */
  listed: () => ListedItem;
  /** The one directory of the worktree's records that names the branch, or null (`decision-record.ts#workItemDirectory`). */
  directory: () => string | null;
  /** The text of the directory's `routing.md` as the head holds it, or null where it holds none. It throws git's words where git cannot read the head (`commit-reads.ts#fileReadAt`). */
  routing: (directory: string, head: string) => Promise<string | null>;
  /** The commit the name gives in the worktree, or null where it gives none (`commit-reads.ts#commitNamed`). */
  commitNamed: (name: string) => Promise<string | null>;
}

/** What the press sends: the head it read, the base it reads the branch's commits from, and the cleared head with its records' directory or the hotfix branch with its prefix. */
export type PressSends = { head: string; from: string } & ({ under: "cleared"; directory: string } | { under: "hotfix"; prefix: string });

/** What `pressPlan` answers a press with: what it sends, or the refusal, with `nameWaits` where the branch's new name is in no commit, so the press's subject has that commit tried at once. */
export type PressPlan = PressSends | { refused: string; nameWaits?: true };

/**
 * Whether the press sends, and what, once `pressTurn` took it. It reads the
 * branch's head and refuses a branch that is gone; then reads the inspection
 * at that head and the base's hotfix prefix, and asks `pullRequestOffer` of
 * the work item as the daemon lists it, with that inspection, the hotfix
 * reading of the branch under that prefix, and the commits the daemon's last
 * reading of the branch names only where that reading stands at the same
 * head. It refuses where the offer gives nothing, naming the stored pull
 * request where one stands open or merged and otherwise that the work item
 * offers none, as where it offers its stopped pull request stage again, and
 * where the offer refuses, with the offer's sentence; and refuses a cleared
 * head whose worktree holds no one directory of its records for the branch.
 * Where the worktree holds that directory and its `routing.md` at the head
 * names another branch (`word-commit.ts#nameOwed`), a branch's new name waits
 * for its commit. The pull request's check finds the routing by the branch's
 * name and would find none at that head, so the press is refused, and refused
 * with git's reason where git cannot read that file. The refusal says what
 * opens the pull request once the name is committed: the next press on a
 * hotfix branch, whatever the head holds, and a new inspection elsewhere.
 * It sends from the base branch where git names a commit for it, otherwise
 * from the base commit, otherwise from the head.
 */
export async function pressPlan(item: PressedItem, branch: string, reads: PlanReads): Promise<PressPlan> {
  const head = await reads.head();
  if (head === null) return { refused: pressSays(`the branch ${branch} is gone`) };
  const [inspection, prefix] = await Promise.all([reads.inspection(head), reads.prefix()]);
  const reading = reads.reading();
  const hotfix = hotfixBranch(prefix, branch);
  const offer = pullRequestOffer({ ...reads.listed(), inspection, hotfix, commitMarks: reading?.head === head ? reading.marks : [] });
  // The press read the inspection, and the work item stands, not archived, with its branch, so the offer gives nothing here for a stored pull request that is open or merged, and where the work item offers its stopped pull request stage again, with no pull request stored or a closed one.
  if (offer === null) return { refused: pressSays(item.pullRequest === null || item.pullRequest.state === "closed" ? `work item ${String(item.id)} offers no pull request` : `pull request #${String(item.pullRequest.number)} of work item ${String(item.id)} is ${item.pullRequest.state}`) };
  if (offer.offers === "refused") return { refused: offer.says };
  const directory = reads.directory();
  const under = offer.offers === "hotfix" ? ({ under: "hotfix", prefix: offer.prefix } as const) : directory === null ? null : ({ under: "cleared", directory } as const);
  if (under === null) return { refused: pressSays(`work item ${String(item.id)}'s worktree holds no directory of its records for the branch ${branch}`) };
  if (directory !== null) {
    let routing: string | null;
    try {
      routing = await reads.routing(directory, head);
    } catch (error) {
      return { refused: sendFailedSays(error) };
    }
    if (nameOwed(routing, branch)) {
      // The name's commit lapses a cleared inspection, and a hotfix branch then opens with none.
      const lets = hotfix !== null ? "press again once a commit holds it" : "that commit lapses the cleared inspection, so the pull request opens after a new inspection";
      return { refused: pressSays(`${relative(item.worktree, join(directory, ROUTING_FILE))} at the branch's head still names the old branch ${declaredBranch(routing ?? "") ?? ""}. Owlery now tries to commit the new name: ${lets}`), nameWaits: true };
    }
  }
  const from = item.baseBranch !== null && (await reads.commitNamed(item.baseBranch)) !== null ? item.baseBranch : (item.baseCommit ?? head);
  return { head, from, ...under };
}
