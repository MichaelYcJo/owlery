// The daemon's subject that answers a window's ask for a release's proposal
// (issue #1237, `frame/design.md` *Scope* item 7, A9 to A13): at a
// `proposeRelease` it reads, through the person's git and `gh` in the
// repository's main checkout, the clone's remotes, each picked issue in the
// ask's order and the tags of the remote a release is pushed to; it reads the
// versions of the releases the daemon holds for the repository that are not
// closed and the ledger's costs of the repository's earlier work items;
// begins one session of the orchestrator at its judgment for the repository
// and no work item, in a git repository made for it from the main checkout's commit
// (`judgment-worktree.ts#JudgmentWorktrees.begin`);
// and once the session has ended answers the ask with one `releaseProposal`
// read from its answer (`release-proposal.ts#proposalOf`), or with one
// `error` whose sentence says why there is none. It writes nothing to
// GitHub, to the repository or to `releases.json`, and keeps no proposal.
//
// One ask runs for a repository at a time: a newer ask for it takes the
// place of the one that runs, whose session is stopped as a request stops
// one. The ask's withdrawal, its client's closed connection and the
// repository's removal stop its session the same way, and each ask but the
// one whose connection closed is answered with its sentence. The daemon's
// close ends each git and `gh` call of an ask under way, answers no ask and
// waits for each, and leaves its session to the close, which stops every
// headless run and changes no session's state (`daemon.ts#Daemon.close`).
// The root (`daemon.ts#Daemon`) builds the subject once and passes it the
// state it reads and the acts of other subjects it calls
// (`ReleaseProposalUses`).
import type { WebSocket } from "ws";
import type { ServerMessage } from "../shared/protocol";
import type { Release } from "../shared/protocol-release";
import type { ProposeRelease, WithdrawProposal } from "../shared/protocol-release-proposal";
import { NO_WORK_ITEM } from "../shared/protocol-sessions";
import { routeHistory } from "./chain/judgments";
import { wholeFolder } from "./creation-checks";
import { releaseRemoteOf } from "./daemon-releases";
import type { HeadlessSession, RoleSessionsSubject } from "./daemon-role-sessions";
import { type GitHubCli, runProcess, whyFailed } from "./github";
import { readProposedIssue } from "./issues";
import type { JudgmentWorktrees } from "./judgment-worktree";
import type { Ledger } from "./ledger";
import { PROPOSAL_SAYS, PROPOSAL_STOPS, askRefused, changesOf, lastTagOf, proposalOf, proposalPrompt, sessionEndSays, type IssueGiven } from "./release-proposal";
import type { RepositoryStore } from "./repositories";
import { repositoryOf } from "./worktree-repository";

/** What Owlery cannot do without `gh`, as the end of the sentence that says no `gh` stands on the login shell's `PATH`. */
export type ProposalDoes = "propose the release";

/** The state of the daemon the proposals read, and the acts of other subjects they call, each by name. */
export interface ReleaseProposalUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repositories">;
  /** The cost ledger, whose entries of the repository give the judgment its lines of cost. */
  ledger: Pick<Ledger, "ofRepository">;
  /** The releases the daemon keeps (`releases.ts#ReleaseStore.releases`). */
  releases: () => readonly Release[];
  /** The environment the person's git and `gh` run with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: ProposalDoes) => GitHubCli;
  /** The begin of the orchestrator's session in a repository of its own. */
  judgments: Pick<JudgmentWorktrees, "begin">;
  /** The role sessions' stop of a headless session. */
  roleSessions: Pick<RoleSessionsSubject, "stopHeadless">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
}

/** A refusal of an ask, whose message is the sentence the window shows. */
class Refused extends Error {}

/** One ask under way: its client and its request, its place among the asks, the repository once it is known, its session once it began, and what ends it before its answer, which also ends its git and its `gh`. */
interface Ask {
  socket: WebSocket;
  requestId: number;
  /** The ask's place in the order the asks arrived. */
  arrived: number;
  repositoryId: number | null;
  session: HeadlessSession | null;
  cut: AbortController;
}

/** The text of what was thrown. */
const textOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** A promise that settles once the signal has fired. */
const firedOf = (signal: AbortSignal): Promise<void> => (signal.aborted ? Promise.resolve() : new Promise((resolve) => signal.addEventListener("abort", () => resolve(), { once: true })));

/** The handlers of a release's proposal, the stops of its session, and its close. */
export class ReleaseProposalSubject {
  private readonly closing = new AbortController();
  // Every ask under way, in the order it arrived.
  private readonly asks = new Set<Ask>();
  // How many asks have arrived, which numbers each ask's place in that order.
  private arrivals = 0;
  // For each repository an ask has named, the place of the newest such ask, which an older ask whose read of git ended later yields to.
  private readonly newest = new Map<number, number>();
  // What every ask under way settles as, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The clients whose closed connection the subject watches, so each is watched once.
  private readonly watched = new WeakSet<WebSocket>();

  constructor(private readonly uses: ReleaseProposalUses) {}

  /**
   * Answers a client's `proposeRelease` once: an ask whose `issues` A1
   * refuses is answered at once, with nothing read. Otherwise the ask runs
   * (`run`), and a newer ask for the same repository, its withdrawal, its
   * client's closed connection and the repository's removal end it.
   */
  proposeRelease(socket: WebSocket, message: ProposeRelease): void {
    // A daemon that closed starts no ask, and answers none.
    if (this.closing.signal.aborted) return;
    const { requestId } = message;
    const refused = askRefused((message as { issues?: unknown }).issues);
    if (refused !== null) {
      this.uses.send(socket, { type: "error", requestId, message: refused });
      return;
    }
    const ask: Ask = { socket, requestId, arrived: this.arrivals++, repositoryId: null, session: null, cut: new AbortController() };
    this.asks.add(ask);
    if (!this.watched.has(socket)) {
      this.watched.add(socket);
      socket.once("close", () => this.left(socket));
    }
    const running = this.run(ask, message)
      .catch((error: unknown) => {
        if (!ask.cut.signal.aborted) this.uses.send(socket, { type: "error", requestId, message: error instanceof Refused ? error.message : PROPOSAL_SAYS.failed(textOf(error)) });
      })
      .finally(() => this.asks.delete(ask));
    this.underWay.add(running);
    void running.then(() => this.underWay.delete(running));
  }

  /** Answers a client's `withdrawProposal`: with `done`, then the ask it names with its sentence, its session stopped, or with an `error` where no ask of that client and that id runs. */
  withdrawProposal(socket: WebSocket, message: WithdrawProposal): void {
    const ask = [...this.asks].find((each) => each.socket === socket && each.requestId === message.asked && !each.cut.signal.aborted);
    if (ask === undefined) {
      this.uses.send(socket, { type: "error", requestId: message.requestId, message: PROPOSAL_SAYS.noSuchAsk(message.asked) });
      return;
    }
    this.uses.send(socket, { type: "done", requestId: message.requestId });
    this.cut(ask, PROPOSAL_SAYS.withdrawn, PROPOSAL_STOPS.withdrawn);
  }

  /** Ends each ask of the repository, at its removal: each is answered with its sentence, and its session stopped. */
  dropped(repositoryId: number): void {
    for (const ask of this.asks) if (ask.repositoryId === repositoryId) this.cut(ask, PROPOSAL_SAYS.removed, PROPOSAL_STOPS.removed);
  }

  /** Ends each git and `gh` call of an ask under way, answers none, and resolves once every ask has settled. The daemon's close stops the sessions. */
  async close(): Promise<void> {
    this.closing.abort();
    for (const ask of this.asks) ask.cut.abort();
    await Promise.all(this.underWay);
  }

  /** Ends each ask of a client whose connection closed, with no answer to send. */
  private left(socket: WebSocket): void {
    for (const ask of this.asks) if (ask.socket === socket) this.cut(ask, null, PROPOSAL_STOPS.left);
  }

  /** Ends an ask before its answer, once: it ends its git and its `gh`, answers it with `says` where it is given, and stops its session where it works or waits for the machine, as a request stops one, with the clause `why`. */
  private cut(ask: Ask, says: string | null, why: string): void {
    if (ask.cut.signal.aborted) return;
    ask.cut.abort();
    if (says !== null) this.uses.send(ask.socket, { type: "error", requestId: ask.requestId, message: says });
    const session = ask.session;
    if (session !== null && (session.info.state === "working" || session.info.state === "queued")) void this.uses.roleSessions.stopHeadless(session, why, "request");
  }

  /**
   * Runs an ask that A1 took: the repository the folder is inside, which
   * takes the place of an ask that runs for it; the clone's remotes, each
   * picked issue in the ask's order, and the remote's tags; the session,
   * given the prompt of those with the held releases and the costs; and the
   * answer, sent after the `headless` message that carries the finished
   * session. Each refusal throws its sentence. Once the ask is cut, each
   * read of git and `gh` it starts or runs fails at once, so no session
   * begins for it, and what it throws is answered by nobody. So does the
   * making of the session's repository, and one that cannot be made is the
   * reason of a session that did not start.
   */
  private async run(ask: Ask, message: ProposeRelease): Promise<void> {
    let checkout: string;
    try {
      checkout = await repositoryOf(wholeFolder(message.repo));
    } catch (error) {
      throw new Refused(PROPOSAL_SAYS.failed(textOf(error)));
    }
    // An ask cut while git named its repository takes no other ask's place.
    if (ask.cut.signal.aborted) return;
    const repository = this.uses.store.repositories().find(({ folder }) => folder === checkout);
    if (repository === undefined) throw new Refused(PROPOSAL_SAYS.noRepository(checkout));
    // The ask that arrived last takes the place of every other ask for the repository, whichever read of git ended first. An ask
    // that a newer one already named the repository for is cut itself, though that newer ask has ended; otherwise every ask that
    // runs for the repository arrived before it, and is cut before anything more of it is read.
    if ((this.newest.get(repository.id) ?? -1) > ask.arrived) {
      this.cut(ask, PROPOSAL_SAYS.replaced, PROPOSAL_STOPS.replaced);
      return;
    }
    this.newest.set(repository.id, ask.arrived);
    for (const other of this.asks) if (other !== ask && other.repositoryId === repository.id) this.cut(other, PROPOSAL_SAYS.replaced, PROPOSAL_STOPS.replaced);
    ask.repositoryId = repository.id;
    const env = await this.uses.commandEnvironment();
    const remote = await this.remoteOf(ask, repository.folder, env);
    let cli: GitHubCli;
    try {
      cli = { ...this.uses.githubCli(env, repository.folder, "propose the release"), ended: ask.cut.signal };
    } catch (error) {
      throw new Refused(PROPOSAL_SAYS.failed(textOf(error)));
    }
    const issues: IssueGiven[] = [];
    for (const number of message.issues) {
      try {
        issues.push(await readProposedIssue(cli, number));
      } catch (error) {
        throw new Refused(PROPOSAL_SAYS.issueUnread(number, textOf(error)));
      }
    }
    const lastTag = await this.lastTag(ask, repository.folder, remote, env, cli.limitMs);
    const changes = changesOf(issues);
    const held = this.uses
      .releases()
      .filter((release) => release.repositoryId === repository.id && release.state !== "closed")
      .map(({ version }) => version);
    const costs = routeHistory(this.uses.ledger.ofRepository(repository.folder), repository.folder, NO_WORK_ITEM);
    const session = await this.uses.judgments
      .begin(repository, {
        prompt: (checkout) => proposalPrompt({ checkout, changes, lastTag, held, costs }).shown,
        releaseId: null,
        env,
        ended: ask.cut.signal,
        // The ask holds its session from the turn it began in, so a cut stops it.
        begun: (begun) => (ask.session = begun),
      })
      .catch((error: unknown) => {
        throw new Refused(sessionEndSays({ error: textOf(error), stopped: null }, false));
      });
    // A proposal is owed until its ask is cut, which throws above.
    if (session === null) return;
    // The daemon's close leaves the session working, so the wait ends at the ask's cut too.
    await Promise.race([session.ended, firedOf(ask.cut.signal)]);
    if (session.info.state !== "finished") throw new Refused(sessionEndSays(session.info, (await session.started) !== undefined));
    const read = proposalOf(session.info.answer, { changes, lastTag, held });
    if ("says" in read) throw new Refused(read.says);
    this.uses.send(ask.socket, { type: "releaseProposal", requestId: ask.requestId, ...read.proposal, lastTag, session: session.info.id });
  }

  /** The remote a release is pushed to (`daemon-releases.ts#releaseRemoteOf`), or the sentence of a clone with none, or with several and none named origin. */
  private async remoteOf(ask: Ask, folder: string, env: Record<string, string>): Promise<string> {
    let printed: string;
    try {
      printed = await this.git(ask, folder, env, ["remote"], 60_000);
    } catch (error) {
      throw new Refused(PROPOSAL_SAYS.failed(textOf(error)));
    }
    const names = printed.split("\n").filter((name) => name !== "");
    if (names.length === 0) throw new Refused(PROPOSAL_SAYS.noRemote);
    try {
      return releaseRemoteOf(names);
    } catch {
      throw new Refused(PROPOSAL_SAYS.noOrigin(names));
    }
  }

  /** The last release's tag of the remote (`release-proposal.ts#lastTagOf`), or the sentence of a remote whose tags git cannot read. */
  private async lastTag(ask: Ask, folder: string, remote: string, env: Record<string, string>, limitMs: number): Promise<string | null> {
    let printed: string;
    try {
      printed = await this.git(ask, folder, env, ["ls-remote", "--tags", remote], limitMs);
    } catch (error) {
      throw new Refused(PROPOSAL_SAYS.tagsUnread(remote, textOf(error)));
    }
    return lastTagOf(printed);
  }

  /** The person's git in the folder, with no prompt, ended where the ask is: what it printed, or a throw of its clause where it did not end well. */
  private async git(ask: Ask, folder: string, env: Record<string, string>, args: readonly string[], limitMs: number): Promise<string> {
    const ended = await runProcess("git", args, { cwd: folder, env: { ...env, GIT_TERMINAL_PROMPT: "0" }, limitMs, ended: ask.cut.signal });
    const why = whyFailed(`git ${args[0] ?? ""}`, ended, limitMs);
    if (why !== null) throw new Error(why);
    return ended.out;
  }
}
