// The daemon's handling of the carry of a reversed decision to an issue, from
// the dialog of a repository's settle (issue #139, `frame/design.md` H2 and
// H3): the draft of the issue, answered at once, and the carry at a person's
// press. The draft, the checks and the commit are `decision-carry-checkout.ts`'s,
// the opening is `issue-opening.ts`'s, and the read of an issue that exists is
// `issues.ts#readOpenIssue`.
//
// An opened issue cannot be taken back. So a carry reads each refusal it can
// know before it starts the `gh` that opens one, and once an issue stands,
// whatever fails after it is answered with the issue's number and address.
// A carry runs in the queue of the main checkout's changes, behind the
// creations, the renames of a branch, the deletes and the settle's commit, so
// the second of two carries of one decision meets the first one's commit.
// Where the first opened an issue, or may have, and made no commit, each
// carry of that decision that waited behind it opens none and is told of it.
// The daemon keeps nothing of a carry once it is answered.
//
// The daemon's close ends the `gh` and the commit under way by the signal
// that ends every commit it makes, starts neither after it, and waits for the
// queue (`daemon.ts#Daemon.close`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Carry, CarryTo } from "../shared/protocol-carry";
import { checkCarry, readCarryDraft, writeCarried } from "./decision-carry-checkout";
import type { GitHubCli } from "./github";
import { issueToOpen, openIssue } from "./issue-opening";
import { readOpenIssue } from "./issues";
import type { RepositoryStore } from "./repositories";
import type { CommitBounds } from "./worktree-stands";

/** The state of the daemon the carry reads, and the acts of other subjects it calls, each by name. */
export interface CarryUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Queues a step behind the creations, the renames of a branch and the deletes, which change the main checkout too. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** The bounds of every commit the daemon makes: its limit, and the signal its close fires, which ends the calls of `gh` too. */
  commitBounds: () => CommitBounds;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: "open the issue" | "read the issue") => GitHubCli;
}

/** A carry that waits in the queue or runs: the decision it carries, and why it opens no issue, once a carry before it opened one and made no commit. */
interface Waiting {
  key: string;
  refused: string | null;
}

/** The text of what was thrown. */
const textOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The directory and the decision a client's message names. It throws where they are none, since a client of any build sent them. */
function decisionOf(message: { directory?: unknown; decision?: unknown }): Pick<Carry, "directory" | "decision"> {
  const { directory, decision } = message;
  if (typeof directory !== "string" || typeof decision !== "number" || !Number.isSafeInteger(decision)) throw new Error("A carry names the work item's directory and the decision's number.");
  return { directory, decision };
}

/** Where a client's message takes the decision, with the title and the body as an issue is opened with them. It throws where the message names no such place, or both. */
function placeOf(to: unknown): CarryTo {
  const { title, body, issue } = (typeof to === "object" && to !== null ? to : {}) as { title?: unknown; body?: unknown; issue?: unknown };
  if (issue === undefined && typeof title === "string" && typeof body === "string") return issueToOpen({ title, body });
  if (title === undefined && body === undefined && typeof issue === "number" && Number.isSafeInteger(issue) && issue >= 1) return { issue };
  throw new Error("A carry names a title and a body to open an issue with, or the number of an issue, a whole number from 1.");
}

/** The handlers of a carry. */
export class CarrySubject {
  // Every carry that waits in the queue or runs.
  private readonly waiting = new Set<Waiting>();

  constructor(private readonly uses: CarryUses) {}

  /** Answers a client's `draftCarry` with the draft of the issue. A draft writes nothing, so it is answered while a creation, a delete or a commit is under way. */
  draftCarry(socket: WebSocket, message: Extract<ClientMessage, { type: "draftCarry" }>): void {
    const { requestId, id } = message;
    const read = async (): Promise<void> => {
      const { directory, decision } = decisionOf(message);
      this.uses.send(socket, { type: "carryDraft", requestId, id, draft: await readCarryDraft(this.folderOf(id), directory, decision) });
    };
    void read().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: textOf(error) }));
  }

  /** Carries a decision at a client's `carryDecision`, in the queue, and answers with a `carried` once an issue was opened or an open one read, and with an `error` otherwise. */
  carryDecision(socket: WebSocket, message: Extract<ClientMessage, { type: "carryDecision" }>): void {
    const { requestId } = message;
    const own: Waiting = { key: JSON.stringify([message.id, message.directory, message.decision]), refused: null };
    this.waiting.add(own);
    const carry = async (): Promise<void> => {
      try {
        this.uses.send(socket, { type: "carried", requestId, ...(await this.carry(message, own)) });
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId, message: textOf(error) });
      }
    };
    void this.uses.queueChange(carry).finally(() => this.waiting.delete(own));
  }

  /** The carry, in its turn: the issue that holds the decision, and why its commit was not made, or null. It throws where no issue was opened and none was read. */
  private async carry(message: Extract<ClientMessage, { type: "carryDecision" }>, own: Waiting): Promise<{ issue: number; title: string; url: string; unwritten: string | null }> {
    const folder = this.folderOf(message.id);
    const { commit } = message as { commit?: unknown };
    if (typeof commit !== "string") throw new Error("A carry names the commit its draft was read at.");
    const carry: Carry = { ...decisionOf(message), commit };
    const to = placeOf(message.to);
    const bounds = this.uses.commitBounds();
    // The login shell can take seconds to answer the environment, so it is asked before the checkout is read, and nothing waits between that read and `gh`.
    const cli: GitHubCli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, "issue" in to ? "read the issue" : "open the issue"), ended: bounds.ended };
    await checkCarry(folder, carry);
    const { number, title, url } = "issue" in to ? await readOpenIssue(cli, to.issue) : await this.open(cli, to, own);
    let unwritten: string | null = null;
    try {
      await writeCarried(folder, carry, number, bounds);
    } catch (error) {
      unwritten = textOf(error);
      if (!("issue" in to)) this.refuseBehind(own, `the first opened issue #${String(number)}, ${url}, and its commit was not made. Carry to #${String(number)}.`);
    }
    return { issue: number, title, url, unwritten };
  }

  /** Opens the issue, unless a carry this one waited behind opened one, or may have, and made no commit. */
  private async open(cli: GitHubCli, to: { title: string; body: string }, own: Waiting): Promise<{ number: number; title: string; url: string }> {
    if (own.refused !== null) throw new Error(own.refused);
    try {
      return await openIssue(cli, to);
    } catch (error) {
      this.refuseBehind(own, textOf(error));
      throw error;
    }
  }

  /** Has every carry of the same decision that waits behind this one open no issue, and say how this one ended. */
  private refuseBehind(own: Waiting, ended: string): void {
    for (const each of this.waiting) if (each !== own && each.key === own.key) each.refused = `Another carry of this decision ran first, so this one opened no issue: ${ended}`;
  }

  private folderOf(id: number): string {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    return repository.folder;
  }
}
