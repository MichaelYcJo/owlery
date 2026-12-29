// The bring-up of a work item's branch to its base, one subject of the daemon
// (`frame/design.md` *Scope* item 3 of #683): at a read of the watch whose
// merge is held on the base's tip, being owed on every other condition or
// lacking also a needed check that GitHub does not list, or both, for a pull
// request in conflict with its base (`chain/pull-request.ts#mergeOwed`), inside that read's turn of the base
// (`merge-turns.ts`), it fetches the base through the daemon's keeper of
// fetches where the base is a remote's branch, asks whether the branch's head
// lacks the commit the clone's ref of the base then holds, and asks git
// whether that commit merges into the head with no conflict
// (`merge-tree.ts#testMerge`), and where it does not, whether the work item's
// chain hands such a merge to its crafter (`daemon-merge-pass.ts#handsMergeAt`,
// #920) and rests on its account's usage limit, during which no such merge is
// handed over (#1738). What that owes, and the sentence the pull
// request carries meanwhile, is `base-bring-up.ts#bringUpOf`'s. Where it owes
// the merge, it starts the work item's chain, whose run merges that commit
// into the branch first (`daemon-chain-start.ts#ChainStartSubject.startBringUp`),
// one work item of a base at a time (H4): the work item it starts the chain
// of takes the base's turn, and so does a work item whose merge Owlery owes
// at the end of its pull request stage, which left its pull request open
// while its checks run (`onStage`, H2 of #1081), or once it sent marks of
// steps taken to the pull request the store holds (#2097), and each other that waits
// says which work item it waits behind, until the watch's reads or the store
// show that the holder freed it (`base-bring-up.ts#turnFreed`), or the reads
// of the holder pass it over, since its checks do not come or do not end, or
// GitHub does not answer for its pull request
// (`base-bring-up.ts#holderRead`, #1903), which its pull request then says
// (`heldAfter`). Where it read the base's commit,
// the pull request also carries, after its sentence, the sentence of the
// order of the merges into the base that leaves the fewest merges git cannot
// make alone, which the act it is given lists
// (`daemon-merge-leaves.ts#MergeLeavesSubject.says`)
// and which changes no turn. It keeps in memory the turns, what the reads of
// each holder gave, which work items were passed over, and
// the head and the commit of each start, so a merge that did not go through
// is not tried again at them until the start is forgotten (`forgetsStart`). It writes nothing to the branch, the worktree or
// the store itself. The root (`daemon.ts#Daemon`) builds it once, and passes
// it by name the acts of other subjects it calls (`BringUpUses`).
import type { PullRequest } from "../shared/protocol-github";
import { BaseTurns, type BringUp, CHECKS_LIMIT_MS, LOCAL_BASE, type HolderFound, type HolderReads, NO_READS, type PassedWhy, type StageReads, type TipReads, type TurnHolder, type TurnRead, behindSays, bringUpOf, conflictHold, heldWith, holderRead, takesAtStage, turnFreed } from "./base-bring-up";
import { commitNamed, holdsCommit } from "./commit-reads";
import { type MergeTest, testMerge } from "./merge-tree";
import { mergeChosen } from "./pull-request-watch";
import type { StoredRepository, StoredWorkItem } from "./repositories";
import { type RefusalEnds, refusalEnds } from "./chain-start-refusal";
import { PR_REST_POLL_MS } from "./github";
import { type TakenBase, fetchForHold } from "./take-base";
import { restsOnLimit } from "./usage-hold";
import { type BaseFetches, baseRef } from "./worktree-bases";

/** The acts of other subjects the bring-up calls, each by name. */
export interface BringUpUses {
  /** The daemon's keeper of the fetches of bases, through which a remote's base is fetched (`take-base.ts#fetchForHold`). */
  fetches: Pick<BaseFetches, "fetch">;
  /** Starts the work item's chain for the merge of the base at the commit given, or throws why it did not start (`daemon-chain-start.ts#ChainStartSubject.startBringUp`). */
  start: (workItemId: number, base: TakenBase) => Promise<void>;
  /** What ends the refusal that start would meet now, or null where nothing would refuse it, without starting anything (`daemon-chain-start.ts#ChainStartSubject.bringUpRefused`). */
  refused: (workItemId: number) => Promise<RefusalEnds | null>;
  /** The work item as the store holds it, or undefined where it holds none, read for the turn of a base it holds and for whether its chain rests on its account's usage limit. */
  workItem: (workItemId: number) => Pick<StoredWorkItem, "title" | "archivedAt" | "chain" | "pullRequest" | "route"> | undefined;
  /** Whether the work item's chain hands a merge of the base git cannot make to its crafter at the branch's head given (`daemon-merge-pass.ts#handsMergeAt`), or a rejection where that could not be read. */
  hands: (workItemId: number, head: string) => Promise<boolean>;
  /** The sentence of the order of the merges into `base`, as GitHub names it, of the repository whose folder is `folder`, at the base's commit `commit`, or null where it says none (`daemon-merge-leaves.ts#MergeLeavesSubject.says`). */
  listing: (folder: string, base: string, commit: string) => Promise<string | null>;
  /** Stores the pull request given as the work item's, and sends every client the lists. */
  storeHeld: (workItemId: number, pullRequest: PullRequest) => void;
  /** How long after the first read that found a holder's checks running a read that finds them so passes it over; `base-bring-up.ts#CHECKS_LIMIT_MS` when absent. */
  checksLimitMs?: number;
  /** The least time between two reads that tell that a refused start stays refused; `github.ts#PR_REST_POLL_MS`, the watch's rest wait, when absent. */
  restMs?: number;
}

/** A start of the chain for a merge of the base: the branch's head and the base's commit it was made at. */
interface Tried {
  head: string;
  commit: string;
}

export class BringUpSubject {
  private readonly fetches: BringUpUses["fetches"];
  private readonly start: BringUpUses["start"];
  private readonly workItem: BringUpUses["workItem"];
  private readonly hands: BringUpUses["hands"];
  private readonly listing: BringUpUses["listing"];
  private readonly storeHeld: BringUpUses["storeHeld"];
  // The turn of each base of each repository, which one work item holds at a time (`frame/design.md` H4 of #683), in memory alone.
  private readonly turns = new BaseTurns();
  // The start of a chain for the merge of the base each work item had last, by its id, which the daemon keeps in memory alone: a later read at the same head and the same commit of the base finds the merge not gone through, since the merge would have moved the head, and starts nothing (`frame/design.md` H2's seventh case of #683). A person's start of the chain forgets it, and so does a start of a chain that rested on a hold (`forgetsStart`).
  private readonly tried = new Map<number, Tried>();
  // What the reads of each work item that holds a turn gave since it took it (`base-bring-up.ts#HolderReads`), by its id, in memory alone as the turn is.
  private readonly reads = new Map<number, HolderReads>();
  // Each work item its base's turn passed over, by its id, with the address of the pull request it stored then and why, in memory alone: its pull request says so until `clears`, `takes` or `heldAfter` drops it.
  private readonly passed = new Map<number, { url: string; why: PassedWhy }>();
  // The machine's clock at the first read that found the start of the work item's chain refused for what only the person ends, by its id, in memory alone, until a start goes through or a read finds its merge not held on the base's tip (`callsPerson`).
  private readonly refusals = new Map<number, number>();
  private readonly checksLimitMs: number;
  private readonly restMs: number;
  /** What ends the refusal a start for the merge of the base would meet now (`BringUpUses.refused`), for a hold on such a refusal that a failed read keeps. */
  readonly refused: BringUpUses["refused"];

  constructor(uses: BringUpUses) {
    this.fetches = uses.fetches;
    this.start = uses.start;
    this.workItem = uses.workItem;
    this.hands = uses.hands;
    this.listing = uses.listing;
    this.storeHeld = uses.storeHeld;
    this.refused = uses.refused;
    this.checksLimitMs = uses.checksLimitMs ?? CHECKS_LIMIT_MS;
    this.restMs = uses.restMs ?? PR_REST_POLL_MS;
  }

  /**
   * What a merge of the work item held on the base's tip owes, and the
   * sentence its pull request carries meanwhile (`base-bring-up.ts#bringUpOf`),
   * `base` as GitHub names it and `tipSays` the tip's sentence, at the
   * branch's head `head`: the work item's stored base
   * is read as `worktree-bases.ts#baseRef` reads it, a local branch is left
   * as it stands, a remote's branch is fetched, and where the head lacks the
   * commit its ref then holds, the merge of that commit into the head is
   * tested in the work item's worktree. A read of git that fails gives the
   * test no answer, with git's words. Where git stops that merge in conflict,
   * whether the work item's chain hands such a merge to its crafter at the
   * head is read (`BringUpUses.hands`). Where that read fails, the pull
   * request says so with no `personHold`, since nothing then says the merge
   * is the person's (#1641). Where the chain hands it over, the merge is owed
   * as one git can make (#920), but for a work item whose chain the store
   * then holds resting on its account's usage limit: nothing starts, and the
   * pull request carries `base-bring-up.ts#limitHoldsSays`, whether or not
   * another work item holds the base's turn (#1738). Where git can merge it, or the chain hands
   * it over, and another
   * work item holds the base's turn, which the store does not show it freed
   * (`turnFreed`), nothing starts, and the pull request carries the tip's
   * sentence and the one that names that work item (`behindSays`). Otherwise
   * the work item's chain starts for the merge of that commit, under the
   * stored name of the base, the work item takes the base's turn, and the
   * pull request carries the tip's sentence; where the start is refused,
   * nothing is merged and the start's sentence follows the tip's, since the
   * first says what keeps the chain from starting and the second what the
   * merge waits for. What ends the refusal is the value the start threw
   * (`chain-start-refusal.ts#refusalEnds`): one that only the person ends is
   * marked as theirs and calls them once it stayed so (`callsPerson`), one
   * that ends by itself carries no mark, and a read that failed counts as one
   * (`read-failures.ts`). Where a start was
   * made at the same head and the same commit and was not forgotten since
   * (`forgetsStart`), nothing starts, and the pull request carries the
   * tip's sentence alone, or, where git stops the merge in conflict, the
   * conflict's sentence as a wait the person ends
   * (`base-bring-up.ts#conflictHold`), since the pass the
   * start handed it to made no merge. Where the base's commit was read, which
   * a local base and a fetch that failed leave unread, the sentence of the
   * order of the merges into the base (`BringUpUses.listing`) follows the
   * pull request's sentence in each of these, separated by one space, where
   * it says one. A base the clone holds no branch of, a start only the person can let go
   * and one made before at the same head and commit are marked as the person's
   * (`BringUp.heldForPerson`), the first with the line's wait for it (`LOCAL_BASE`).
   * Where no work item is named ahead and `unread` says that no
   * read has said what became of a merge Owlery asked for into the base
   * (`merge-turns.ts#unreadSays`), nothing starts either, and the pull request
   * carries the tip's sentence and that one (#1641). A work item for which
   * nothing starts frees each turn it holds.
   */
  async onTip({ repository, item }: { repository: Pick<StoredRepository, "folder">; item: Pick<StoredWorkItem, "id" | "baseBranch" | "worktree"> }, head: string, base: string, tipSays: string, unread: string | null = null): Promise<BringUp> {
    const stored = item.baseBranch;
    if (stored === null) return { merges: false, held: tipSays };
    const ref = await baseRef(repository.folder, stored);
    const local = ref === `refs/heads/${stored}`;
    const fetchFailed = local ? null : ref === null ? `the clone has no branch ${stored}` : await fetchForHold(this.fetches, repository.folder, stored, ref);
    let lacks = false;
    let test: MergeTest | null = null;
    let commit: string | null = null;
    if (!local && fetchFailed === null && ref !== null) {
      try {
        commit = await commitNamed(repository.folder, ref);
        if (commit === null) throw new Error(`git names no commit at ${stored}`);
        lacks = !(await holdsCommit(item.worktree, head, commit));
        if (lacks) test = await testMerge(item.worktree, head, commit);
      } catch (error) {
        test = { merges: null, why: error instanceof Error ? error.message : String(error) };
      }
    }
    let hands: TipReads["hands"] = false;
    if (test?.merges === false) {
      try {
        hands = await this.hands(item.id, head);
      } catch (error) {
        hands = { unread: error instanceof Error ? error.message : String(error) };
      }
    }
    const owed = bringUpOf({ base, tipSays, local, fetchFailed, lacks, test, hands, rests: restsOnLimit(this.workItem(item.id)?.chain) });
    // Nothing fetches a base the clone holds no branch of, so the next read finds none either.
    if (commit === null) return this.leaves(item.id, ref === null ? { merges: false, held: owed.held, ...LOCAL_BASE } : owed);
    const said = await this.listing(repository.folder, base, commit);
    const listed = (held: string): string => (said === null ? held : `${held} ${said}`);
    if (!owed.merges) return this.leaves(item.id, { ...owed, held: listed(owed.held) });
    const ahead = this.ahead(repository.folder, base, item.id);
    if (ahead !== null) {
      this.asks(repository.folder, base);
      return { merges: false, held: listed(`${tipSays} ${behindSays(base, ahead)}`) };
    }
    if (unread !== null) return this.leaves(item.id, { merges: false, held: listed(`${tipSays} ${unread}`) });
    const tried = this.tried.get(item.id);
    if (tried !== undefined && tried.head === head && tried.commit === commit) {
      const stands: BringUp = test?.merges === false ? conflictHold(base, test.paths) : { merges: false, held: tipSays, heldForPerson: true };
      return this.leaves(item.id, { ...stands, held: listed(stands.held) });
    }
    try {
      await this.start(item.id, { name: stored, commit });
    } catch (error) {
      const ends = refusalEnds(error);
      const marks = ends === "read" ? { readFailed: true as const } : ends === "itself" ? {} : { heldForPerson: true as const, ...(this.callsPerson(item.id) ? { personHold: "start" as const } : {}) };
      return this.leaves(item.id, { merges: false, held: listed(`${tipSays} ${error instanceof Error ? error.message : String(error)}`), ...marks });
    }
    this.refusals.delete(item.id);
    this.tried.set(item.id, { head, commit });
    this.takes(repository.folder, base, item.id);
    return { merges: true, held: listed(owed.held) };
  }

  /**
   * The end of the work item's pull request stage at `cleared` that ended
   * well (`daemon-pull-request-stage.ts#PullRequestStage.runPullRequest`), or a
   * send of marks of steps taken (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), with
   * the `Merge` and `Destination` rows of the routing at the head it sent:
   * where `base-bring-up.ts#takesAtStage` gives
   * the work item the turn of the base of the pull request the store then
   * holds, as GitHub names it, the work item takes it, so no other work item
   * of that base is brought up while that pull request waits on its checks
   * (H2 of #1081). The store is read for that pull request, and the work
   * item's stored base is read as `worktree-bases.ts#baseRef` reads it. A
   * turn the store shows the work item freeing, as where the person's choice
   * does not give Owlery its merge or its pull request is not open, is free
   * at the next read of it (`base-bring-up.ts#turnFreed`). A work item that
   * takes none frees no turn it holds.
   */
  async onStage({ repository, item }: { repository: Pick<StoredRepository, "folder">; item: Pick<StoredWorkItem, "id" | "baseBranch"> }, stage: Pick<StageReads, "merge" | "destination">): Promise<void> {
    const stored = item.baseBranch;
    const ref = stored === null ? null : await baseRef(repository.folder, stored);
    const base = this.workItem(item.id)?.pullRequest?.base;
    if (base === undefined) return;
    const reads: StageReads = { ...stage, remote: ref !== null && ref !== `refs/heads/${stored ?? ""}`, ahead: this.ahead(repository.folder, base, item.id) !== null };
    if (takesAtStage(reads)) this.takes(repository.folder, base, item.id);
    else if (takesAtStage({ ...reads, ahead: false })) this.asks(repository.folder, base);
  }

  /**
   * What a read of the watch found of the work item's merge, or that it could
   * not judge it (`daemon-pull-request.ts#PullRequestSubject.mergeRead`): where the work item holds
   * a base's turn, and that read or what the store holds of it frees the turn
   * (`base-bring-up.ts#turnFreed`), the turn is free for the next work item
   * that waits, and a work item passed over before is no longer named so.
   * Otherwise the read counts among the holder's reads
   * (`base-bring-up.ts#holderRead`), which may pass it over. `at` gives the
   * head GitHub gave the checks at, and reads whether a workflow run of it has
   * not ended (`head-runs.ts#readRunUnended`), which is asked only where the
   * holder lists no check. It is null where the read's merge is held on the
   * base's tip: that read counts for nothing, since `onTip` follows it, and
   * either takes the turn anew or frees it.
   */
  async onRead(workItemId: number, read: TurnRead, at: { head: string; unended: () => Promise<boolean> } | null = null): Promise<void> {
    if (at !== null) this.refusals.delete(workItemId);
    if (this.clears(workItemId, read) || !read.given || at === null || !this.turns.holds(workItemId)) return;
    this.counts(workItemId, read.checks === "pending" || (await at.unended()) ? { is: "running", head: at.head } : { is: "none" });
  }

  /** A read of the work item's pull request to which GitHub gave no answer that reads. Where the work item holds a base's turn, it counts among the holder's reads as `onRead`'s do. */
  onUnanswered(workItemId: number): void {
    if (!this.clears(workItemId, null)) this.counts(workItemId, { is: "unanswered" });
  }

  /** The end of Owlery's merge of the work item that the read after it did not say (`merge-end.ts`), in that merge's turn of `base`: the work item keeps the base's turn, or takes it where none holds it, and no unanswered read passes it over until a read answers (#1641's M6), so no other work item is brought up to a tip that merge may still move. */
  onUnread(folder: string, base: string, workItemId: number): void {
    const holder = this.turns.holder(folder, base);
    if (holder !== null && holder !== workItemId) return;
    this.takes(folder, base, workItemId);
    this.reads.set(workItemId, { ...NO_READS, unread: true });
  }

  /** The pull request a read of the watch gave for the work item, with the hold it stores (`base-bring-up.ts#heldWith`): the sentence that its base's turn passed it over stands after the hold while the work item stands passed over at the same open pull request, once, and at no other time. */
  heldAfter(workItemId: number, read: PullRequest): PullRequest {
    const passed = this.passed.get(workItemId);
    if (passed !== undefined && (read.state !== "open" || read.url !== passed.url)) this.passed.delete(workItemId);
    else this.clears(workItemId, null);
    const before = read.held ?? null;
    const held = read.base === undefined ? before : heldWith(before, read.base, this.passed.get(workItemId)?.why ?? null);
    if (held === before) return read;
    if (held !== null) return { ...read, held };
    const { held: _, ...rest } = read;
    return rest;
  }

  /**
   * Whether a start of the work item's chain that was just refused, for what
   * only the person ends, calls them: once a read at least the watch's rest
   * wait after the first that found it so finds it so still, or at once where
   * the pull request carries that hold already, as after the daemon started
   * again. The person may be working in that worktree, where a file is loose
   * for as long as they write and a rebase is under way while they run it, so
   * one read says nothing yet, and the wait costs them those minutes alone. A
   * chain that stands stopped is asked of them by its own row of the line and
   * its own notification, so its refusal calls nobody a second time.
   */
  private callsPerson(workItemId: number): boolean {
    const item = this.workItem(workItemId);
    if (item?.chain?.state === "stopped") return false;
    const now = Date.now();
    const first = this.refusals.get(workItemId);
    // A clock set back counts from where it stands now.
    if (first === undefined || first > now) this.refusals.set(workItemId, now);
    return item?.pullRequest?.personHold === "start" || (first !== undefined && now - first >= this.restMs);
  }

  /** Whether the read given, or what the store holds, frees each turn the work item would hold (`base-bring-up.ts#turnFreed`): where it does, the turn is free, and the work item no longer stands passed over. */
  private clears(workItemId: number, read: TurnRead | null): boolean {
    if (!turnFreed(this.holderOf(workItemId, read))) return false;
    this.frees(workItemId);
    this.passed.delete(workItemId);
    return true;
  }

  /** Adds what a read of the work item found to the reads of the turn it holds, where it holds one, and frees the turn where they pass it over (`base-bring-up.ts#holderRead`), on the machine's clock. */
  private counts(workItemId: number, found: HolderFound): void {
    const url = this.workItem(workItemId)?.pullRequest?.url;
    if (url === undefined || !this.turns.holds(workItemId)) return;
    const { reads, passes } = holderRead(this.reads.get(workItemId) ?? NO_READS, found, Date.now(), this.checksLimitMs);
    this.reads.set(workItemId, reads);
    if (passes === null) return;
    this.frees(workItemId);
    this.passed.set(workItemId, { url, why: passes });
  }

  /** Notes, on the reads of the work item that holds the turn of `base`, that another asked for it, at a read or a stage GitHub had answered. */
  private asks(folder: string, base: string): void {
    const holder = this.turns.holder(folder, base);
    if (holder !== null) this.reads.set(holder, { ...(this.reads.get(holder) ?? NO_READS), asked: true });
  }

  /** Gives the work item the turn of `base`, with none of its earlier reads counted, and not passed over. Where the pull request it stores says that it was, that sentence goes here, since the read that starts the chain stores nothing. */
  private takes(folder: string, base: string, workItemId: number): void {
    this.turns.take(folder, base, workItemId);
    this.reads.delete(workItemId);
    this.passed.delete(workItemId);
    const stored = this.workItem(workItemId)?.pullRequest;
    if (stored?.held == null || stored.base === undefined) return;
    const held = heldWith(stored.held, stored.base, null);
    if (held !== stored.held) this.storeHeld(workItemId, { ...stored, held });
  }

  /** Frees each turn the work item holds, and forgets its reads. */
  private frees(workItemId: number): void {
    this.turns.free(workItemId);
    this.reads.delete(workItemId);
  }

  /** The title of the work item other than `workItemId` that holds the turn of `base` in the repository whose folder is `folder`, or null where none does, after the turn of a holder the store shows freed it is freed. */
  private ahead(folder: string, base: string, workItemId: number): string | null {
    const holder = this.turns.holder(folder, base);
    if (holder === null || holder === workItemId) return null;
    if (turnFreed(this.holderOf(holder, null))) {
      this.frees(holder);
      return null;
    }
    return this.workItem(holder)?.title ?? null;
  }

  /** What the store holds of the work item that holds a turn, with the read given (`base-bring-up.ts#TurnHolder`). */
  private holderOf(workItemId: number, read: TurnRead | null): TurnHolder {
    const item = this.workItem(workItemId);
    return { stands: item !== undefined && item.archivedAt === null, chain: item?.chain?.state ?? null, pullRequest: item?.pullRequest?.state ?? null, chosen: item !== undefined && mergeChosen(item), read };
  }

  /** Frees each turn the work item holds, for which nothing starts, and gives what it owes. */
  private leaves(workItemId: number, owed: BringUp): BringUp {
    this.frees(workItemId);
    return owed;
  }

  /** Forgets the start of the chain for a merge of the base the work item had, so a later read tries the merge again: at a person's start of its chain (`daemon-chain-start.ts#ChainStartSubject.beginChain`), and at each start asked for a chain that rested on a hold, one that is refused among them (`daemon-chain-start.ts#ChainStartSubject.startResting`), since a merge pass the usage limit held or ended is no failed try (#1738). */
  forgetsStart(workItemId: number): void {
    this.tried.delete(workItemId);
  }
}
