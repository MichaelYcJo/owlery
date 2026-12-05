// The daemon's handling of the calls of GitHub that the dialog of a
// repository's shared workflows asks for (docs/iadd.md, *Where a workflow is
// stored, and how one is shared*): the search of repositories by their mark
// (`shared-search.ts`), the count of a listed source's copies
// (`shared-users.ts`), and the read and the setting of the repository's mark
// (`publish-mark.ts`). Each reaches GitHub through the person's `gh`, found
// as the pull request stage finds it
// (`daemon-pull-request.ts#PullRequestSubject.githubCli`), at a request of
// the dialog alone, and in the repository's main checkout. A search and a
// count asked again within a minute of GitHub's answer are answered from it
// (`github-answers.ts`). The listing, the adoption and the update need none
// of it, and stand in `daemon-adoptions.ts`.
//
// The daemon's close ends each `gh` call under way and waits for it, and a
// call whose turn comes after the close starts none (`close`).
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { FileUsers, FoundSource, PublishMark } from "../shared/protocol-adoption";
import { holdingsOf } from "./adoption";
import { publishedAddressOf } from "./copy-source";
import type { GitHubCli } from "./github";
import { GitHubAnswers } from "./github-answers";
import { MARK_TOPIC, gitHubNameOf, readMark, setMark } from "./publish-mark";
import { git } from "./records-place";
import type { RepositoryStore } from "./repositories";
import { listedFor, searchShared } from "./shared-search";
import { countUsers } from "./shared-users";
import type { SourceReads } from "./source-reads";

/** What Owlery cannot do without `gh`, as the end of the sentence that says no `gh` stands on the login shell's `PATH`. */
export type SharedGitHubDoes = "search GitHub" | "count who uses the source" | "read whether the repository carries the mark" | "set the mark";

/** The options of the daemon the calls read, each as `daemon.ts#DaemonOptions` states it. */
export interface SharedGitHubOptions {
  bundleDir?: string;
  now?: () => number;
}

/** The state of the daemon the calls read, and the acts of other subjects they call, each by name. */
export interface SharedGitHubUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** The read of a checkout's commit, under the daemon's close. */
  reads: Pick<SourceReads, "checkoutTree">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: SharedGitHubDoes) => GitHubCli;
}

/** The handlers of the dialog's calls of GitHub, and their close. */
export class SharedGitHubSubject {
  private readonly closing = new AbortController();
  // Every request under way, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // GitHub's last answer to each search's words, as GitHub gave it, before the repository the dialog is open on is left out.
  private readonly searches: GitHubAnswers<FoundSource[]>;
  // GitHub's last answer to each count, by the source's address.
  private readonly counts: GitHubAnswers<{ users: FileUsers[]; cut: boolean }>;

  constructor(
    private readonly options: SharedGitHubOptions,
    private readonly uses: SharedGitHubUses,
  ) {
    const now = options.now ?? Date.now;
    this.searches = new GitHubAnswers(now);
    this.counts = new GitHubAnswers(now);
  }

  /** Answers a client's `searchShared` with the repositories that carry the mark and match its words, the repository it names left out. */
  searchShared(socket: WebSocket, message: Extract<ClientMessage, { type: "searchShared" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const { words } = message as { words?: unknown };
      if (typeof words !== "string") throw new Error("a search is asked with its words, which may be none");
      const own = await this.publishedAt(folder);
      const given = await this.searches.answer(words, async () => searchShared(await this.cli(folder, "search GitHub"), words));
      this.uses.send(socket, { type: "sharedFound", requestId: message.requestId, id: message.id, search: { words, topic: MARK_TOPIC, ...listedFor(given.answer, own), at: given.at, kept: given.kept } });
    });
  }

  /** Answers a client's `countUsers` with the repositories that hold a copy of each file of the source at its address. */
  countUsers(socket: WebSocket, message: Extract<ClientMessage, { type: "countUsers" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const { address } = message as { address?: unknown };
      if (typeof address !== "string") throw new Error("a count is asked with the address of a source");
      // An address on another host is refused by the count before `gh` runs, and kept nowhere.
      const given = await this.counts.answer(address, async () => countUsers(await this.cli(folder, "count who uses the source"), address));
      this.uses.send(socket, { type: "sourceUsers", requestId: message.requestId, id: message.id, users: { address, ...given.answer, at: given.at, kept: given.kept } });
    });
  }

  /** Answers a client's `readMark` with whether the repository carries the mark, or null where it offers none. */
  readMark(socket: WebSocket, message: Extract<ClientMessage, { type: "readMark" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const repository = await this.markable(folder);
      const mark: PublishMark | null = repository === null ? null : { repository, topic: MARK_TOPIC, marked: await readMark(await this.cli(folder, "read whether the repository carries the mark"), repository) };
      this.uses.send(socket, { type: "publishMark", requestId: message.requestId, id: message.id, mark });
    });
  }

  /** Sets the mark at a client's `setMark`, which the person confirmed, and answers with the mark read again. */
  setMark(socket: WebSocket, message: Extract<ClientMessage, { type: "setMark" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const repository = await this.markable(folder);
      if (repository === null) throw new Error("This repository offers no mark: its origin stands at no GitHub address, or its commit holds no workflow or inspector module of its own.");
      await setMark(await this.cli(folder, "set the mark"), repository);
      const marked = await readMark(await this.cli(folder, "read whether the repository carries the mark"), repository);
      this.uses.send(socket, { type: "publishMark", requestId: message.requestId, id: message.id, mark: { repository, topic: MARK_TOPIC, marked } });
    });
  }

  /** Ends each `gh` call under way, starts none afterwards, and resolves once every request asked before has ended. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /** Runs `work`, and answers the request with an `error` where it throws. The close waits for it. */
  private answer(socket: WebSocket, requestId: number, work: () => Promise<void>): void {
    const running = work().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
    this.underWay.add(running);
    void running.then(() => this.underWay.delete(running));
  }

  private folderOf(id: number): string {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    return repository.folder;
  }

  /** The person's `gh` in the folder, whose calls the close ends. */
  private async cli(folder: string, does: SharedGitHubDoes): Promise<GitHubCli> {
    return { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, does), ended: this.closing.signal };
  }

  /** The address another person adopts the repository's own files by, read from its remote `origin` (`copy-source.ts#publishedAddressOf`). */
  private async publishedAt(folder: string): Promise<string | null> {
    const origin = await git(folder, ["remote", "get-url", "origin"]);
    return publishedAddressOf(origin.code === 0 ? origin.stdout : null);
  }

  /** The `<owner>/<repo>` the repository publishes at on GitHub, where its checkout's commit holds a workflow or module of its own, and null otherwise, so no `gh` runs for it. */
  private async markable(folder: string): Promise<string | null> {
    const address = await this.publishedAt(folder);
    const repository = address === null ? null : gitHubNameOf(address);
    if (repository === null) return null;
    if (this.options.bundleDir === undefined) throw new Error("This daemon was started with no role bundle, so it reads no workflow.");
    const head = await git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"]);
    const checkout = await this.uses.reads.checkoutTree(folder, head.code === 0 ? head.stdout.trim() : null);
    return holdingsOf(checkout, this.options.bundleDir).own.length > 0 ? repository : null;
  }
}
