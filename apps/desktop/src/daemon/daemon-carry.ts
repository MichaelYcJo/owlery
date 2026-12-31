// The daemon's handling of the carry to an issue of a reversed decision, in a
// repository's main checkout (issue #139) or in the worktree of a merged work
// item whose merged commit does not hold the reversal, or may not hold it
// (issue #1842), and of another row that keeps a directory at a settle, in the
// main checkout alone (issue #2023): the draft of the issue, answered outside
// any queue, and the carry at a person's press. Where a carry is made and whose
// turn it waits for are `carry-place.ts`'s, the draft, the checks and the
// commit `decision-carry-checkout.ts`'s for a decision and `kept-row-act.ts`'s
// for a row, the opening is `issue-opening.ts`'s, the read of an issue that
// exists is `issues.ts#readOpenIssue`, and the read of the repository is
// `origin-repository.ts`'s.
//
// The issue goes to the repository the checkout's remote `origin` names,
// and never to one `gh` picks, which takes `upstream` in a clone that has
// both. The draft reads that repository through `gh`, which answers the
// address it stands at now where it was renamed, the dialog names it before
// the press, and the press sends it back. The press reads it again, since the
// remote can change while the dialog is open, and refuses the carry where it
// is another one. Both calls of `gh` for an issue, the opening and the read of
// one, take it as `--repo`, and the address each answers with is held to it,
// since the record names the issue by its number alone.
//
// An opened issue cannot be taken back. So a carry reads each refusal it can
// know before it starts the `gh` that opens one, and once an issue stands,
// whatever fails after it is answered with the issue's number and address.
// A carry in the main checkout runs in the queue of that checkout's changes,
// behind the creations, the renames of a branch, the deletes and the settle's
// commit, and one in a worktree in the turn of that worktree's commits, so
// the second of two carries of one decision or row in one place meets the first
// one's commit. Where the first opened an issue and made no commit, or its
// opening failed, each carry of the same to a new issue that waited behind it
// opens none and is told how the first ended, before anything of the checkout
// or of `gh` is read for it. A carry to a given number that waited there goes
// on, and where it writes the record, those still waiting are told what the
// checkout says.
// The daemon keeps nothing of a carry once it is answered.
//
// The daemon's close ends the `gh` and the commit under way by the signal
// that ends every commit it makes, and waits for the queue and for the
// worktrees' turns (`daemon.ts#Daemon.close`). A carry starts no `gh` once the
// daemon closed, though the signal has not fired yet, and one whose issue was
// opened by then still makes its commit until it fires.
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Carry, CarryDraft, CarryOf, CarryTo } from "../shared/protocol-carry";
import type { CommitBounds } from "./bounded-git";
import type { CarryPlaces } from "./carry-place";
import { checkCarry, readCarryDraft, writeCarried } from "./decision-carry-checkout";
import type { GitHubCli } from "./github";
import { issueToOpen, openIssue } from "./issue-opening";
import { readOpenIssue } from "./issues";
import { checkRowCarry, readRowDraft, writeRowCarried } from "./kept-row-act";
import { rowCarried } from "./kept-row-ends";
import { originRepository } from "./origin-repository";
import type { UnruledQuestionsSubject } from "./unruled-questions";

/** The state of the daemon the carry reads, and the acts of other subjects it calls, each by name. */
export interface CarryUses {
  /** Where a carry is made, whose turn it waits for, and what is read again after its commit. */
  places: Pick<CarryPlaces, "turn" | "of" | "carried">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Writes a stage's question carried in the main checkout into the work item's own record too (`unruled-questions.ts#UnruledQuestionsSubject.ended`). */
  askEnded: UnruledQuestionsSubject["ended"];
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The bounds of every commit the daemon makes: its limit, and the signal its close fires, which ends the calls of `gh` too. */
  commitBounds: () => CommitBounds;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: "open the issue" | "read the issue" | "read the repository a carry goes to") => GitHubCli;
}

/** A carry that waits for its turn or runs: what it carries, by `keyOf`, and what it is refused with in place of opening an issue, once a carry before it opened one and made no commit, or may have opened one. */
interface Waiting {
  key: string;
  called: string;
  refused: (Error & { mayStand: boolean }) | null;
}

/** The text of what was thrown. */
const textOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The directory and the decision, or the row in its place, a client's message names. It throws where they are none and where the message names both, since a client of any build sent them. */
function carriedOf(message: { directory?: unknown; decision?: unknown; row?: unknown }): { directory: string } & CarryOf {
  const { directory, decision, row } = message;
  if (typeof directory === "string" && decision === undefined && row !== undefined) return { directory, row: rowCarried(row) };
  if (typeof directory !== "string" || row !== undefined || typeof decision !== "number" || !Number.isSafeInteger(decision)) throw new Error("A carry names the work item's directory, and the decision's number or the row that keeps the directory.");
  return { directory, decision };
}

/** The decision or the row a client's message names, and its place, as two carries of one are told to be of one: the main checkout and a work item's worktree can hold the decision of one number reversed in other words. */
function keyOf(message: { id?: unknown; workItemId?: unknown; directory?: unknown; decision?: unknown; row?: unknown }): string {
  const { is, id } = (message.row ?? {}) as { is?: unknown; id?: unknown };
  return JSON.stringify([message.id, message.workItemId, message.directory, message.decision, is, id]);
}

/** What a sentence calls that which a carry takes to an issue. */
const calledIn = ({ row }: { row?: unknown }): string => (row === undefined ? "decision" : "row");

/** Where a client's message takes what it carries, with the title and the body as an issue is opened with them. It throws where the message names no such place, or both. */
function placeOf(to: unknown): CarryTo {
  const { title, body, issue } = (typeof to === "object" && to !== null ? to : {}) as { title?: unknown; body?: unknown; issue?: unknown };
  if (issue === undefined && typeof title === "string" && typeof body === "string") return issueToOpen({ title, body });
  if (title === undefined && body === undefined && typeof issue === "number" && Number.isSafeInteger(issue) && issue >= 1) return { issue };
  throw new Error("A carry names a title and a body to open an issue with, or the number of an issue, a whole number from 1.");
}

/** The handlers of a carry. */
export class CarrySubject {
  // Every carry that waits for its turn or runs.
  private readonly waiting = new Set<Waiting>();

  constructor(private readonly uses: CarryUses) {}

  /** Answers a client's `draftCarry` with the draft of the issue and the repository it goes to. A draft writes nothing, so it is answered while a creation, a delete or a commit is under way. `gh` is asked for the repository only where the checkout blocks nothing, and a repository that cannot be read or takes no issues blocks the draft (`frame/design.md` A14). */
  draftCarry(socket: WebSocket, message: Extract<ClientMessage, { type: "draftCarry" }>): void {
    const { requestId, id } = message;
    const read = async (): Promise<void> => {
      const carried = carriedOf(message);
      const { folder, worktree } = await this.uses.places.of(message, carried);
      const draft = carried.row === undefined ? await readCarryDraft(folder, carried.directory, carried.decision, worktree) : await readRowDraft(folder, carried.directory, carried.row);
      this.uses.send(socket, { type: "carryDraft", requestId, id, draft: draft.blocked === null ? { ...draft, ...(await this.goesTo(folder)) } : draft });
    };
    void read().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: textOf(error) }));
  }

  /** Carries a decision or a row at a client's `carryDecision`, in its place's turn, and answers with a `carried` once an issue was opened or an open one read, and with an `error` otherwise, which carries `mayStand` where GitHub holds an issue of it, or may. */
  carryDecision(socket: WebSocket, message: Extract<ClientMessage, { type: "carryDecision" }>): void {
    const { requestId } = message;
    const own: Waiting = { key: keyOf(message), called: calledIn(message), refused: null };
    this.waiting.add(own);
    const carry = async (): Promise<void> => {
      try {
        const carried = await this.carry(message, own);
        // The answer first, so the client that asked knows its request was carried out when the inbox carries the decision's state.
        this.uses.send(socket, { type: "carried", requestId, ...carried });
        if (carried.unwritten !== null) return;
        this.uses.places.carried(message);
        // The checkout's queue does not wait for the worktree's turn, whose commit may take minutes.
        const { row, directory } = message;
        if (row?.is === "ask") void this.uses.askEnded(message.id, directory, { is: "ask", id: row.id, issue: carried.issue });
      } catch (error) {
        // The mark of an issue GitHub holds, or may, which the window says again at each opening of its dialog.
        const mayStand = error instanceof Error && "mayStand" in error && error.mayStand === true;
        this.uses.send(socket, { type: "error", requestId, message: textOf(error), ...(mayStand ? { mayStand } : {}) });
      }
    };
    void this.uses.places.turn(message, carry).finally(() => this.waiting.delete(own));
  }

  /** The carry, in its turn: the issue that holds what was carried, and why its commit was not made, or null. It throws where no issue was opened and none was read. */
  private async carry(message: Extract<ClientMessage, { type: "carryDecision" }>, own: Waiting): Promise<{ issue: number; title: string; url: string; unwritten: string | null }> {
    const { commit, repository, branch } = message as { commit?: unknown; repository?: unknown; branch?: unknown };
    if (typeof commit !== "string") throw new Error("A carry names the commit its draft was read at.");
    if (typeof repository !== "string" || !/^https?:\/\/[^/\s]+\/[^/\s]+\/[^/\s]+$/u.test(repository)) throw new Error("A carry names the repository its draft gave, by its web address.");
    const carried = carriedOf(message);
    if (carried.row !== undefined && typeof branch !== "string") throw new Error("A carry of a row names the branch its draft was read on.");
    const carry: Carry = { ...carried, commit, ...(typeof branch === "string" ? { branch } : {}) };
    const to = placeOf(message.to);
    // Read before anything of the checkout or of `gh`: a carry to a new issue that waited behind one that opened an issue and made no commit, or whose opening failed, is told how that one ended, whatever the checkout holds by now.
    if (!("issue" in to) && own.refused !== null) throw own.refused;
    const { folder, worktree } = await this.uses.places.of(message, carry);
    const bounds = this.uses.commitBounds();
    // The login shell can take seconds to answer the environment, so it is asked before the checkout is read.
    const cli: GitHubCli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, "issue" in to ? "read the issue" : "open the issue"), ended: bounds.ended };
    const check = (): Promise<unknown> => (carry.row === undefined ? checkCarry(folder, carry, worktree) : checkRowCarry(folder, carry, carry.row));
    await check();
    this.stillOpen(carry);
    // The remote can have changed since the draft, and the record names the issue by its number in the repository `origin` names.
    const now = await this.goesTo(folder);
    if (now.blocked !== null) throw new Error(now.blocked);
    if (now.repository?.toLowerCase() !== repository.toLowerCase()) throw new Error(`This checkout's remote \`origin\` names ${String(now.repository)} now, and the draft named ${repository}, so the ${calledIn(carry)} was not carried. Open this again to read the repository again.`);
    // The checkout can have moved while `gh` answered, so it is read again, and nothing waits between this read and the `gh` that opens the issue.
    await check();
    this.stillOpen(carry);
    const { number, title, url } = "issue" in to ? await readOpenIssue(cli, repository, to.issue) : await this.open(cli, repository, to, own);
    let unwritten: string | null = null;
    try {
      if (!url.toLowerCase().startsWith(`${repository.toLowerCase()}/`)) throw new Error(`GitHub opened it outside ${repository}, where the record would name another issue by that number. Open this again to read the repository again.`);
      if (carry.row === undefined) await writeCarried(folder, carry, number, bounds, worktree);
      else await writeRowCarried(folder, carry, carry.row, number, bounds);
      this.takeBack(own);
    } catch (error) {
      unwritten = textOf(error);
      if (!("issue" in to)) this.refuseBehind(own, `the first opened issue #${String(number)}, ${url}, and its commit was not made. Carry to #${String(number)}.`, true);
    }
    return { issue: number, title, url, unwritten };
  }

  /** Opens the issue, and tells the carries of the same decision or row that wait behind this one where GitHub may hold it all the same. */
  private async open(cli: GitHubCli, repository: string, to: { title: string; body: string }, own: Waiting): Promise<{ number: number; title: string; url: string }> {
    try {
      return await openIssue(cli, repository, to);
    } catch (error) {
      this.refuseBehind(own, textOf(error), error instanceof Error && "mayStand" in error && error.mayStand === true);
      throw error;
    }
  }

  /** Has every carry of the same decision or row that waits behind this one open no issue, and say how this one ended, with the mark of an issue GitHub holds, or may. */
  private refuseBehind(own: Waiting, ended: string, mayStand: boolean): void {
    for (const each of this.waiting) if (each !== own && each.key === own.key) each.refused = Object.assign(new Error(`Another carry of this ${own.called} ran first, so this one opened no issue: ${ended}`), { mayStand });
  }

  /** Takes back from every carry of the same decision or row that waits behind this one what `refuseBehind` gave it, since this one wrote the record: what those are told is what the checkout says. */
  private takeBack(own: Waiting): void {
    for (const each of this.waiting) if (each !== own && each.key === own.key) each.refused = null;
  }

  /** The repository an issue of the checkout goes to, which a draft asks and a press again (`origin-repository.ts#originRepository`). */
  private goesTo(folder: string): Promise<Pick<CarryDraft, "repository" | "blocked">> {
    return originRepository(folder, async () => ({ ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, "read the repository a carry goes to"), ended: this.uses.commitBounds().ended }));
  }

  /** Throws where the daemon closed, before a carry starts a `gh`: the close waits for the commits under way in the worktrees before its signal fires, and an issue opened in that time would be told to nobody. */
  private stillOpen(carry: Carry): void {
    if (this.uses.isClosed()) throw new Error(`The daemon closed, so the ${calledIn(carry)} was not carried.`);
  }
}
