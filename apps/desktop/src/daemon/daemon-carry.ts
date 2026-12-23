// The daemon's handling of the carry of a reversed decision to an issue, from
// the dialog of a repository's settle (issue #139, `frame/design.md` H2 and
// H3): the draft of the issue, answered outside the queue, and the carry at a
// person's press. The draft, the checks and the commit are
// `decision-carry-checkout.ts`'s, the opening is `issue-opening.ts`'s, and the
// read of an issue that exists is `issues.ts#readOpenIssue`.
//
// The issue goes to the repository the main checkout's remote `origin` names,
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
// A carry runs in the queue of the main checkout's changes, behind the
// creations, the renames of a branch, the deletes and the settle's commit, so
// the second of two carries of one decision meets the first one's commit.
// Where the first opened an issue, or may have, and made no commit, each
// carry of that decision that waited behind it opens none and is told of it,
// but for one whose checkout can take no carry by then: it is told of the
// checkout alone, and its next press can open a second issue (#1859).
// The daemon keeps nothing of a carry once it is answered.
//
// The daemon's close ends the `gh` and the commit under way by the signal
// that ends every commit it makes, starts neither after it, and waits for the
// queue (`daemon.ts#Daemon.close`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Carry, CarryDraft, CarryTo } from "../shared/protocol-carry";
import { checkCarry, readCarryDraft, writeCarried } from "./decision-carry-checkout";
import { type GitHubCli, ghCall } from "./github";
import { issueToOpen, openIssue } from "./issue-opening";
import { readOpenIssue } from "./issues";
import { git } from "./records-place";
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
  githubCli: (env: Record<string, string>, folder: string, does: "open the issue" | "read the issue" | "read the repository a carry goes to") => GitHubCli;
}

/** A carry that waits in the queue or runs: the decision it carries, and what it is refused with in place of opening an issue, once a carry before it opened one and made no commit, or may have opened one. */
interface Waiting {
  key: string;
  refused: (Error & { mayStand: boolean }) | null;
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

  /** Answers a client's `draftCarry` with the draft of the issue and the repository it goes to. A draft writes nothing, so it is answered while a creation, a delete or a commit is under way. `gh` is asked for the repository only where the checkout blocks nothing, and a repository that cannot be read or takes no issues blocks the draft (`frame/design.md` A14). */
  draftCarry(socket: WebSocket, message: Extract<ClientMessage, { type: "draftCarry" }>): void {
    const { requestId, id } = message;
    const read = async (): Promise<void> => {
      const { directory, decision } = decisionOf(message);
      const folder = this.folderOf(id);
      const draft = await readCarryDraft(folder, directory, decision);
      this.uses.send(socket, { type: "carryDraft", requestId, id, draft: draft.blocked === null ? { ...draft, ...(await this.goesTo(folder)) } : draft });
    };
    void read().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: textOf(error) }));
  }

  /** Carries a decision at a client's `carryDecision`, in the queue, and answers with a `carried` once an issue was opened or an open one read, and with an `error` otherwise, which carries `mayStand` where GitHub holds an issue of the decision, or may. */
  carryDecision(socket: WebSocket, message: Extract<ClientMessage, { type: "carryDecision" }>): void {
    const { requestId } = message;
    const own: Waiting = { key: JSON.stringify([message.id, message.directory, message.decision]), refused: null };
    this.waiting.add(own);
    const carry = async (): Promise<void> => {
      try {
        this.uses.send(socket, { type: "carried", requestId, ...(await this.carry(message, own)) });
      } catch (error) {
        // The mark of an issue GitHub holds, or may, which the window says again at each opening of its dialog.
        const mayStand = error instanceof Error && "mayStand" in error && error.mayStand === true;
        this.uses.send(socket, { type: "error", requestId, message: textOf(error), ...(mayStand ? { mayStand } : {}) });
      }
    };
    void this.uses.queueChange(carry).finally(() => this.waiting.delete(own));
  }

  /** The carry, in its turn: the issue that holds the decision, and why its commit was not made, or null. It throws where no issue was opened and none was read. */
  private async carry(message: Extract<ClientMessage, { type: "carryDecision" }>, own: Waiting): Promise<{ issue: number; title: string; url: string; unwritten: string | null }> {
    const folder = this.folderOf(message.id);
    const { commit, repository } = message as { commit?: unknown; repository?: unknown };
    if (typeof commit !== "string") throw new Error("A carry names the commit its draft was read at.");
    if (typeof repository !== "string" || !/^https?:\/\/[^/\s]+\/[^/\s]+\/[^/\s]+$/u.test(repository)) throw new Error("A carry names the repository its draft gave, by its web address.");
    const carry: Carry = { ...decisionOf(message), commit };
    const to = placeOf(message.to);
    const bounds = this.uses.commitBounds();
    // The login shell can take seconds to answer the environment, so it is asked before the checkout is read.
    const cli: GitHubCli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, "issue" in to ? "read the issue" : "open the issue"), ended: bounds.ended };
    await checkCarry(folder, carry);
    // A carry that waited behind one that opened an issue, or may have, is told of that issue whatever the repository reads as.
    if (!("issue" in to) && own.refused !== null) throw own.refused;
    // The remote can have changed since the draft, and the record names the issue by its number in the repository `origin` names.
    const now = await this.goesTo(folder);
    if (now.blocked !== null) throw new Error(now.blocked);
    if (now.repository?.toLowerCase() !== repository.toLowerCase()) throw new Error(`This checkout's remote \`origin\` names ${String(now.repository)} now, and the draft named ${repository}, so the decision was not carried. Open this again to read the repository again.`);
    // The checkout can have moved while `gh` answered, so it is read again, and nothing waits between this read and the `gh` that opens the issue.
    await checkCarry(folder, carry);
    const { number, title, url } = "issue" in to ? await readOpenIssue(cli, repository, to.issue) : await this.open(cli, repository, to, own);
    let unwritten: string | null = null;
    try {
      if (!url.toLowerCase().startsWith(`${repository.toLowerCase()}/`)) throw new Error(`GitHub opened it outside ${repository}, where the record would name another issue by that number. Open this again to read the repository again.`);
      await writeCarried(folder, carry, number, bounds);
    } catch (error) {
      unwritten = textOf(error);
      if (!("issue" in to)) this.refuseBehind(own, `the first opened issue #${String(number)}, ${url}, and its commit was not made. Carry to #${String(number)}.`, true);
    }
    return { issue: number, title, url, unwritten };
  }

  /** Opens the issue, and tells the carries of the decision that wait behind this one where GitHub may hold it all the same. */
  private async open(cli: GitHubCli, repository: string, to: { title: string; body: string }, own: Waiting): Promise<{ number: number; title: string; url: string }> {
    try {
      return await openIssue(cli, repository, to);
    } catch (error) {
      this.refuseBehind(own, textOf(error), error instanceof Error && "mayStand" in error && error.mayStand === true);
      throw error;
    }
  }

  /** Has every carry of the same decision that waits behind this one open no issue, and say how this one ended, with the mark of an issue GitHub holds, or may. */
  private refuseBehind(own: Waiting, ended: string, mayStand: boolean): void {
    for (const each of this.waiting) if (each !== own && each.key === own.key) each.refused = Object.assign(new Error(`Another carry of this decision ran first, so this one opened no issue: ${ended}`), { mayStand });
  }

  /** The repository an issue of the checkout goes to, which its remote `origin` names, as `gh` answers it now, and why it takes no issue, or null. A draft asks it, and a press again. */
  private async goesTo(folder: string): Promise<Pick<CarryDraft, "repository" | "blocked">> {
    const no = (blocked: string): Pick<CarryDraft, "repository" | "blocked"> => ({ repository: null, blocked });
    const origin = await git(folder, ["remote", "get-url", "origin"]);
    if (origin.code !== 0) return no("This checkout has no remote `origin`, and a carry's issue goes to the repository it names. Add it with `git remote add origin`, and open this again.");
    // A login in the address reaches neither the arguments of `gh`, which other processes can read, nor the window.
    const address = origin.stdout.trim().replace(/^(https?:\/\/)[^/]*@/iu, "$1");
    // `gh` reads a path such as `team/project` as a repository on GitHub, so a remote in a folder is told apart here.
    if (!/^[^-/\s:][^/\s:]*:/u.test(address)) return no(`This checkout's remote \`origin\` is ${address}, which is no repository on GitHub, so there is no place to open the issue in.`);
    try {
      const cli = { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, "read the repository a carry goes to"), ended: this.uses.commitBounds().ended };
      const { url, hasIssuesEnabled } = JSON.parse(await ghCall(cli, "repo", "view", [address, "--json", "url,hasIssuesEnabled"])) as { url?: unknown; hasIssuesEnabled?: unknown };
      if (typeof url !== "string" || typeof hasIssuesEnabled !== "boolean") throw new Error("gh repo view printed no address, or not whether its issues are on");
      return { repository: url, blocked: hasIssuesEnabled ? null : `${url} has its issues turned off, so no issue can be opened there. Turn them on in the repository's settings on GitHub, and open this again.` };
    } catch (error) {
      return no(`Owlery could not read ${address}, the repository this checkout's remote \`origin\` names, so it cannot carry the decision there: ${textOf(error).replace(/\.+$/u, "")}.`);
    }
  }

  private folderOf(id: number): string {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    return repository.folder;
  }
}
