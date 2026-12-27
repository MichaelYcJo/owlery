// The reads of GitHub of the issues a build waits for (#2017,
// `frame/design.md` *Scope* items 1 and 3): the calls of the person's `gh`,
// what they gave, and when an issue is asked for again. The hold's subject
// (`daemon-prerequisites.ts#PrerequisitesSubject`) builds it once, and asks for
// each issue that holds a build with what git says of the base of that build.
// What one page of an answer says is `issue-done.ts`'s. No call writes
// anything, and nothing kept here outlives the daemon, since the next one's
// start reads the hold.
import { type GitHubCli, ghCall } from "./github";
import { type Closing, type IssueDone, type IssuePage, MENTIONS_PAGE, issueDoneArgs, issuePageOf } from "./issue-done";

/** What the reads take of the daemon, each by name. */
export interface IssueDoneUses {
  /** The person's `gh` in the repository's folder, whose calls the daemon's close ends. It throws where none stands. */
  cli: (folder: string) => Promise<GitHubCli>;
  /** How long an answer or a failure is kept before the issue is asked for again. */
  restMs: () => number;
}

/** A page of an issue's mentions, or why it was not read. */
type Page = IssuePage | { unread: string };

/** One read of an issue: each page asked for so far, in the order of the read, and when the read first gave an answer or a failure, on the system's clock, or null while it has not. A build on another base takes the same pages, and asks for the older ones the builds before it did not need. */
interface Read {
  pages: Promise<Page>[];
  gaveAt: number | null;
}

export class IssueDoneReads {
  // The read of each issue, by its repository's id and its number.
  private kept = new Map<string, Read>();

  constructor(private readonly uses: IssueDoneUses) {}

  /** Forgets what every read gave, so each issue is asked for again: a window connected, or a person has the lists read again. A read under way ends as it was asked, and is not kept. */
  forget(): void {
    this.kept = new Map();
  }

  /** When the first of the issues is asked for again, on the system's clock, or null where no read of any of them has ended. */
  dueAt(repositoryId: number, issues: readonly number[]): number | null {
    const gave = issues.flatMap((issue) => this.kept.get(`${String(repositoryId)}#${String(issue)}`)?.gaveAt ?? []);
    return gave.length === 0 ? null : Math.min(...gave) + this.uses.restMs();
  }

  /**
   * What GitHub gives of the issue against a base, whose hold of a commit
   * `holds` asks git. The mentions are read from the newest back, a page of
   * `MENTIONS_PAGE` at a time, and each page's closing commits are asked of
   * the base before the next page is read. The read ends at the first closing
   * commit the base holds, or once the mentions end, and takes no more pages
   * than hold the mentions the first page counted, so those written meanwhile
   * do not lengthen it. A page that was not read, and a page GitHub gives
   * again, end it with why. GitHub is asked only for what no read younger than
   * the rest wait gave (`Read`), and git each time, since the base moves.
   */
  async read(repository: { id: number; folder: string }, issue: number, holds: (commit: string) => Promise<boolean>): Promise<IssueDone> {
    const read = this.readOf(`${String(repository.id)}#${String(issue)}`);
    try {
      return await this.walk(read, (cursor) => this.page(repository.folder, issue, cursor), holds);
    } finally {
      read.gaveAt ??= Date.now();
    }
  }

  /** The kept read under the key given, where it is under way or its answer is younger than the rest wait, and otherwise a new one in its place. Each kept one that is older goes. */
  private readOf(key: string): Read {
    const now = Date.now();
    for (const [at, { gaveAt }] of this.kept) if (gaveAt !== null && now - gaveAt >= this.uses.restMs()) this.kept.delete(at);
    const read = this.kept.get(key) ?? { pages: [], gaveAt: null };
    this.kept.set(key, read);
    return read;
  }

  /** Reads the pages of one read against a base (`read`), asking `ask` for each page no build before this one asked for. */
  private async walk(read: Read, ask: (cursor: string | null) => Promise<Page>, holds: (commit: string) => Promise<boolean>): Promise<IssueDone> {
    const cursors = new Set<string | null>([null]);
    let unheld: Closing | undefined;
    let first: IssuePage | undefined;
    for (let cursor: string | null = null; ; ) {
      const page: Page = await (read.pages[cursors.size - 1] ??= ask(cursor));
      if ("unread" in page) return { is: "unread", why: page.unread };
      first ??= page;
      if (page.cursor !== null && cursors.has(page.cursor)) return { is: "unread", why: "GitHub gave a page of the issue's mentions it had given before" };
      for (const closing of [...(page === first && page.closer !== null ? [page.closer] : []), ...page.closings]) {
        if (closing.commit !== null && (await holds(closing.commit))) return { is: "done", commit: closing.commit };
        unheld ??= closing;
      }
      if (!page.older || cursors.size * MENTIONS_PAGE >= first.mentions) break;
      cursor = page.cursor;
      cursors.add(cursor);
    }
    if (unheld !== undefined) return { is: "unheld", by: unheld };
    return { is: first.closed ? "closed" : "open" };
  }

  /** One page of the issue's mentions before the cursor given, through one call of `gh api graphql` in the repository's folder, or why it was not read, with no full stop at its end. It never rejects. */
  private async page(folder: string, issue: number, cursor: string | null): Promise<Page> {
    try {
      return issuePageOf(await ghCall(await this.uses.cli(folder), "api", "graphql", issueDoneArgs(issue, cursor)), issue);
    } catch (error) {
      return { unread: (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "") };
    }
  }
}
