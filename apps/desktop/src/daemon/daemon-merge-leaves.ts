// The daemon's subject of the listing of a base (`frame/design.md` *Scope*
// item 2 of #684): at a read of the bring-up that read the base's commit
// (`daemon-bring-up.ts#BringUpSubject.onTip`), it reads which work items are
// the base's candidates and their heads, gives the listing
// (`merge-leaves.ts#listingOf`) the tree's own acts of git in the
// repository's folder, `commit-reads.ts#holdsCommit` and
// `merge-tree.ts#testMerge`, with the answers it keeps, and gives the
// listing's sentence, which the bring-up adds to the end of the `held` it
// gives. It keeps in memory, for each base of each repository, the answer of
// each act of two commits that both are heads or the base's commit of the
// newest listing of that base, and none that is no answer, so a read at the
// same heads asks git nothing. It stores nothing and writes nothing to a
// branch, a worktree or GitHub. The root (`daemon.ts#Daemon`) builds it once,
// and passes it by name the reads of other subjects it calls
// (`MergeLeavesUses`).
import type { Inspection } from "../shared/protocol-chain";
import { branchHead } from "./branch-since-base";
import { holdsCommit } from "./commit-reads";
import type { BranchReading } from "./daemon-work-items";
import { type Listing, type ListingAsks, listingOf } from "./merge-leaves";
import { type MergeTest, testMerge } from "./merge-tree";
import { owesMerge } from "./pull-request-watch";
import type { StoredRepository, StoredWorkItem } from "./repositories";

/** A work item as the subject reads it for a listing, each member as `repositories.ts#StoredWorkItem` holds it. */
export type LeavesItem = Pick<StoredWorkItem, "id" | "title" | "archivedAt" | "branch" | "pullRequest" | "route">;

/** The reads of other subjects the listing's subject calls, each by name, for work items of the type `I`. */
export interface MergeLeavesUses<I extends LeavesItem> {
  /** Every work item with its repository, as the store holds them (`repositories.ts#RepositoryStore.workItems`). */
  workItems: () => readonly { repository: Pick<StoredRepository, "folder">; item: I }[];
  /** What the daemon last read of the work item's branch, or undefined where it holds no reading (`daemon-parts.ts#Wiring`'s `branches`). */
  reading: (id: number) => Pick<BranchReading, "head" | "inspection" | "route"> | undefined;
  /** The work item's inspection at the head given, or null where it could not be read (`daemon-reads.ts#ReadsSubject.inspectionOf`). */
  inspectionOf: (item: I, head: string) => Promise<Inspection | null>;
}

/** A candidate of a base: its work item's id and title, and its branch's head. */
interface Candidate {
  id: number;
  title: string;
  head: string;
}

/** An answer of an act of git about two commits, kept by them. */
interface Kept {
  commits: [string, string];
  answer: boolean | MergeTest;
}

/** A sentence's reason, with no full stop at its end. */
const unstopped = (text: string): string => text.replace(/\.+$/u, "");

/**
 * The listing's sentence (`frame/design.md` H2 of #684), which stands at the
 * end of `held` after the bring-up's: none where the listing leaves no merge
 * git cannot make alone; where a test gave no answer, that Owlery could not
 * list the order of merges into `base`, with the reason; and otherwise the
 * order that leaves the fewest merges of the base git cannot make alone, by
 * the work items' titles, how many it leaves, each work item it leaves one
 * with each path in conflict, and how many the order they were made in
 * leaves, only where that is more. It says whose such a merge is in no
 * words: the bring-up hands it to the work item's crafter where the route
 * takes review rounds (#920), and leaves it to the person otherwise.
 */
export function listingSays(base: string, listing: Listing<Candidate>): string | null {
  if (listing.order === null) return `Owlery could not list the order of merges into ${base}, as git gave a test no answer: ${unstopped(listing.why)}.`;
  if (listing.leaves === 0) return null;
  const count = (merges: number): string => `${String(merges)} ${merges === 1 ? "merge" : "merges"}`;
  const byHand = listing.byHand.map(({ candidate, paths }) => (paths.length === 0 ? candidate.title : `${candidate.title} at ${paths.map((path) => `\`${path}\``).join(", ")}`)).join("; ");
  const made = listing.madeOrderLeaves > listing.leaves ? ` Merged in the order they were made, they would leave ${count(listing.madeOrderLeaves)} git cannot make alone.` : "";
  return `The order of merges into ${base} that leaves the fewest merges of the base git cannot make alone is ${listing.order.map(({ title }) => title).join(", ")}, which leaves ${count(listing.leaves)} git cannot make alone: ${byHand}.${made}`;
}

export class MergeLeavesSubject<I extends LeavesItem> {
  private readonly workItems: MergeLeavesUses<I>["workItems"];
  private readonly reading: MergeLeavesUses<I>["reading"];
  private readonly inspectionOf: MergeLeavesUses<I>["inspectionOf"];
  // The answers kept for each base of each repository, by the repository's folder and the base, and inside one by the act and its two commits, in memory alone.
  private readonly kept = new Map<string, Map<string, Kept>>();

  constructor(uses: MergeLeavesUses<I>) {
    this.workItems = uses.workItems;
    this.reading = uses.reading;
    this.inspectionOf = uses.inspectionOf;
  }

  /**
   * The listing's sentence (`listingSays`) for the base `base`, as GitHub
   * names it, of the repository whose folder is `folder`, at the base's
   * commit `commit` the bring-up read: none where the base has fewer than two
   * candidates, of which the listing asks git no test. Before the listing,
   * the answers kept for the base are cut to those whose two commits are both
   * heads of its candidates or `commit`, and the listing asks git only what
   * they do not hold; an answer it gives is kept, and no answer is not.
   */
  async says(folder: string, base: string, commit: string): Promise<string | null> {
    const candidates = await this.candidatesOf(folder, base);
    const key = JSON.stringify([folder, base]);
    const live = new Set([commit, ...candidates.map(({ head }) => head)]);
    const kept = new Map([...(this.kept.get(key) ?? [])].filter(([, { commits }]) => commits.every((each) => live.has(each))));
    this.kept.set(key, kept);
    const asks: ListingAsks = {
      holds: async (holder, held) => {
        const asked = `holds ${holder} ${held}`;
        const known = kept.get(asked);
        if (known !== undefined) return known.answer as boolean;
        const answer = await holdsCommit(folder, holder, held);
        kept.set(asked, { commits: [holder, held], answer });
        return answer;
      },
      merges: async (into, other) => {
        const asked = `merges ${into} ${other}`;
        const known = kept.get(asked);
        if (known !== undefined) return known.answer as MergeTest;
        const answer = await testMerge(folder, into, other);
        if (answer.merges !== null) kept.set(asked, { commits: [into, other], answer });
        return answer;
      },
    };
    return listingSays(base, await listingOf(candidates, commit, asks));
  }

  /**
   * The candidates of `base` in the repository whose folder is `folder`
   * (`frame/design.md` A9 of #684): each work item of the repository that is
   * not archived, whose stored pull request is open and names that base,
   * that owes Owlery its merge as the watch reads it
   * (`pull-request-watch.ts#owesMerge`), whose branch has a head, and whose
   * inspection reads cleared at that head: the one the daemon's last reading
   * of the branch holds where that reading stands at the head, and otherwise
   * the one read at the head. A work item whose head or inspection could not
   * be read is none.
   */
  private async candidatesOf(folder: string, base: string): Promise<Candidate[]> {
    const items = this.workItems()
      .filter(({ repository, item }) => repository.folder === folder && item.archivedAt === null && item.pullRequest?.state === "open" && item.pullRequest.base === base && owesMerge(item, { reading: this.reading }))
      .map(({ item }) => item);
    const read = await Promise.all(
      items.map(async (item): Promise<Candidate | null> => {
        if (item.branch === null) return null;
        const head = await branchHead(folder, item.branch);
        if (head === null) return null;
        const reading = this.reading(item.id);
        const inspection = reading?.head === head ? reading.inspection : await this.inspectionOf(item, head);
        return inspection?.state === "cleared" ? { id: item.id, title: item.title, head } : null;
      }),
    );
    return read.filter((candidate) => candidate !== null);
  }
}
