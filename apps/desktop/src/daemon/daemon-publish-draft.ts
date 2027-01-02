// The press that publishes a draft release from the inbox, one subject of the
// daemon (#1259, `frame/design.md` *Scope* item 5): the person's ask for the
// note of a draft (H1) and the person's publish of it (H2), through their
// `gh` and git in the repository's main checkout. Publishing leaves the
// machine and is the person's act, so only a `publishDraftRelease` publishes,
// and no timer, no stage of the chain and no other subject sends one
// (docs/architecture.md, "Code runs the order, the orchestrator judges").
//
// At each press it reads the repository's releases again with the press's
// own call of the drafts' read (`draft-releases.ts#readDrafts` given the
// tag), since the drafts the daemon holds can be fifteen minutes old, which
// also reads the note GitHub holds of the release of the tag. It refuses
// where the person's permission does not push, where GitHub holds no release
// of the tag, and where the release of the tag is no draft. At H1 it fetches
// the tag where the clone does not hold it, from the remote whose URL names
// the repository `nameWithOwner` gives, writing `refs/tags/<tag>` alone and
// moving no tag the clone holds, composes the note (`release-note.ts`) and
// the default of the box "Mark as the latest release" (`release-latest.ts`),
// and answers them with the note the draft holds on GitHub, which the dialog
// opens its field with where it is not empty. At H2 it refuses where the note
// GitHub holds now is not the one H1 answered and the dialog sends back, so
// a press never replaces a note written on GitHub unseen, even one written
// after the dialog opened; otherwise it publishes
// with `gh release edit <tag> --draft=false --latest` or `--latest=false`,
// the note on its standard input (H4), and after a publish GitHub answered it
// asks the drafts' subject for a read of that repository at once
// (`daemon-drafts.ts#DraftsSubject.readNow`), whose read takes the row away.
// The root (`daemon.ts#Daemon`) builds it once and passes it the state it
// reads and the acts of other subjects it calls (`PublishDraftUses`).
//
// The presses of one repository run one at a time. The daemon's close ends
// each git and `gh` call under way, starts none after it, and waits for the
// presses (`close`).
import type { WebSocket } from "ws";
import type { ServerMessage } from "../shared/protocol";
import type { ComposeReleaseNote, PublishDraftRelease } from "../shared/protocol-publish-draft";
import { PUSH_PERMISSIONS, RELEASES_READ, type ReadDrafts, type ReleaseMark, readDrafts } from "./draft-releases";
import { type GitHubCli, runProcess, whyFailed } from "./github";
import { latestDefault } from "./release-latest";
import { composeNote } from "./release-note";
import { releaseGit } from "./release-close-github";
import type { RepositoryStore, StoredRepository } from "./repositories";

/** What the press asks the person's `gh` to do, as the sentence of a `gh` that stands nowhere names it. */
export type PublishDraftDoes = "read the repository's releases" | "publish the release";

/** The state of the daemon the press reads, and the acts of other subjects it calls, each by name. */
export interface PublishDraftUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** The environment the person's `gh` runs with (`daemon-pull-request.ts#PullRequestSubject.commandEnvironment`). */
  commandEnvironment: () => Promise<Record<string, string>>;
  /** The person's `gh` in a folder, or the sentence that says none stands there (`daemon-pull-request.ts#PullRequestSubject.githubCli`). */
  githubCli: (env: Record<string, string>, folder: string, does: PublishDraftDoes) => GitHubCli;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Has the drafts' subject read the repository's drafts at once, in its queue (`daemon-drafts.ts#DraftsSubject.readNow`). */
  readDraftsNow: (repositoryId: number) => void;
}

/** A refusal of the press, whose message is the sentence the window shows. */
class Refused extends Error {}

/** A sentence of `gh`'s, of git's or of the drafts' read, with one full stop at its end and its first letter in capitals, unless it opens with the name of `gh` or of git. */
const sentence = (text: string): string => {
  const said = text.replace(/\.+$/u, "");
  return `${/^(?:gh|git)\b/u.test(said) ? said : `${said.charAt(0).toUpperCase()}${said.slice(1)}`}.`;
};

/** The text of what was thrown. */
const textOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** What each press says it does not do where it is refused. */
const DOES_NOT = { compose: "composes no note", publish: "publishes nothing" } as const;

/**
 * The `<owner>/<name>` of a GitHub repository a remote's URL names, or null
 * for a URL of another host or of a path: `https://github.com/<owner>/<name>`,
 * with a user, a `.git` or a `/` at its end or neither,
 * `git@github.com:<owner>/<name>` and `ssh://git@github.com/<owner>/<name>`,
 * each with or without `.git`.
 */
export function gitHubRepositoryOf(url: string): string | null {
  const match = /^(?:https:\/\/(?:[^@/]+@)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com(?::[0-9]+)?\/)([^/]+\/[^/]+?)(?:\.git)?\/?$/iu.exec(url.trim());
  return match?.[1] ?? null;
}

/** The remotes of the clone and the URL each holds, from what `git config --get-regexp` printed for `^remote\..*\.url$`: the URL as the configuration holds it, before any `insteadOf`. */
export function remotesOf(printed: string): { remote: string; url: string }[] {
  return printed.split("\n").flatMap((line) => {
    const match = /^remote\.(.+)\.url (.*)$/u.exec(line);
    return match === null ? [] : [{ remote: match[1] ?? "", url: match[2] ?? "" }];
  });
}

/** The handler of the press, and its close. */
export class PublishDraftSubject {
  private readonly closing = new AbortController();
  // Every press under way, which the close waits for.
  private readonly underWay = new Set<Promise<void>>();
  // The last press of each repository, by the repository's id: the next press of that repository starts once it has ended.
  private readonly lastPress = new Map<number, Promise<void>>();

  constructor(private readonly uses: PublishDraftUses) {}

  /** Answers a client's `composeReleaseNote`, after every earlier press of the same repository has ended: a `releaseNoteComposed`, or an `error` with the press's sentence. */
  composeReleaseNote(socket: WebSocket, message: ComposeReleaseNote): void {
    const { requestId, repositoryId, tag } = message;
    this.inTurn(socket, requestId, repositoryId, async () => {
      const { repository, read, release } = await this.readRelease(repositoryId, tag, "compose");
      const missing = await this.tagHeld(repository.folder, read.nameWithOwner, tag);
      const composed = missing === null ? await composeNote(releaseGit(repository.folder, await this.cli(repository.folder, "read the repository's releases")), tag) : { note: "", since: null, fragments: 0, leftOut: 0, unread: missing };
      this.uses.send(socket, { type: "releaseNoteComposed", requestId, repositoryId, tag, ...composed, body: read.body, latest: latestDefault(tag, release.prerelease, read.releases), prerelease: release.prerelease });
    });
  }

  /** Answers a client's `publishDraftRelease`, after every earlier press of the same repository has ended: a `draftReleasePublished`, then a read of the repository's drafts at once, or an `error` with the press's sentence. */
  publishDraftRelease(socket: WebSocket, message: PublishDraftRelease): void {
    const { requestId, repositoryId, tag, note, body, latest } = message;
    this.inTurn(socket, requestId, repositoryId, async () => {
      const { repository, read } = await this.readRelease(repositoryId, tag, "publish");
      // A note written on GitHub after the dialog opened is one the person has not read, so the press replaces none.
      if (read.body !== body) throw new Refused(`The note of the release ${tag} on GitHub changed since the dialog opened, so Owlery publishes nothing: open the dialog again to read it.`);
      const cli = await this.cli(repository.folder, "publish the release");
      const [command, ...first] = cli.gh;
      const ended = await runProcess(command, [...first, "release", "edit", tag, "--draft=false", latest ? "--latest" : "--latest=false", "--notes-file", "-"], { cwd: cli.cwd, env: cli.env, limitMs: cli.limitMs, ended: cli.ended, input: note });
      if (this.closing.signal.aborted) throw new Refused("The daemon closed before GitHub answered the publish.");
      const why = whyFailed("gh release edit", ended, cli.limitMs);
      if (why !== null) {
        const said = [ended.err, ended.out].flatMap((text) => text.split("\n")).map((line) => line.trim()).find((line) => line !== "");
        throw new Refused(ended.stopped || ended.error !== null || ended.signal !== null || said === undefined ? sentence(why) : said);
      }
      this.uses.send(socket, { type: "draftReleasePublished", requestId, repositoryId, tag });
      this.uses.readDraftsNow(repositoryId);
    });
  }

  /** Ends each git and `gh` call under way, starts none afterwards, and resolves once every press asked before has ended. */
  async close(): Promise<void> {
    this.closing.abort();
    await Promise.all(this.underWay);
  }

  /** Runs a press after every earlier press of the repository has ended, and answers its refusal with an `error`. */
  private inTurn(socket: WebSocket, requestId: number, repositoryId: number, press: () => Promise<void>): void {
    const before = this.lastPress.get(repositoryId) ?? Promise.resolve();
    const running = before.then(async () => {
      try {
        await press();
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId, message: error instanceof Refused ? error.message : sentence(textOf(error)) });
      }
    });
    this.lastPress.set(repositoryId, running);
    this.underWay.add(running);
    void running.then(() => {
      this.underWay.delete(running);
      if (this.lastPress.get(repositoryId) === running) this.lastPress.delete(repositoryId);
    });
  }

  /** The person's `gh` in the folder, whose calls the close ends. It throws the sentence of a `gh` that stands nowhere. */
  private async cli(folder: string, does: PublishDraftDoes): Promise<GitHubCli> {
    return { ...this.uses.githubCli(await this.uses.commandEnvironment(), folder, does), ended: this.closing.signal };
  }

  /**
   * The repository, its releases as GitHub gives them now with the note
   * GitHub holds of the release of the tag (the press's own read,
   * `draft-releases.ts#readDrafts` given the tag), and the release of the
   * tag. It refuses, with a sentence, where the daemon keeps no
   * repository of that id, `gh` stands nowhere, the read fails, the person's
   * permission does not push, GitHub holds no release of the tag, and the
   * release of the tag is no draft.
   */
  private async readRelease(repositoryId: number, tag: string, press: keyof typeof DOES_NOT): Promise<{ repository: StoredRepository; read: ReadDrafts; release: ReleaseMark }> {
    const repository = this.uses.store.repository(repositoryId);
    if (repository === undefined) throw new Refused(`Owlery keeps no repository ${String(repositoryId)}, so it ${DOES_NOT[press]}.`);
    let read: ReadDrafts;
    try {
      read = await readDrafts(await this.cli(repository.folder, "read the repository's releases"), tag);
    } catch (error) {
      throw new Refused(sentence(textOf(error)));
    }
    const name = read.nameWithOwner ?? "the repository";
    if (read.permission === null || !PUSH_PERMISSIONS.includes(read.permission)) throw new Refused(`Your permission on ${name} is ${read.permission ?? "none"}, which does not push, so GitHub shows you no draft and Owlery ${DOES_NOT[press]}.`);
    const release = read.releases.find((mark) => mark.tag === tag);
    if (release === undefined) throw new Refused(`GitHub holds no release of the tag ${tag} among the newest ${String(RELEASES_READ)} releases of ${name} now, so it was deleted or is older than those, and Owlery ${DOES_NOT[press]}.`);
    if (!release.draft) throw new Refused(`The release ${tag} of ${name} is published already, so Owlery ${DOES_NOT[press]}.`);
    return { repository, read, release };
  }

  /**
   * Makes sure the clone holds the tag: where it does not, fetches that one
   * tag from the first remote whose URL names `nameWithOwner`, into
   * `refs/tags/<tag>` alone and with no other tag, never by force. It gives
   * null where the clone holds the tag, and the sentence of `unread`
   * otherwise: no remote names the repository, or the fetch failed. A
   * refusal of `gh` that stands nowhere it throws.
   */
  private async tagHeld(folder: string, nameWithOwner: string | null, tag: string): Promise<string | null> {
    const git = releaseGit(folder, await this.cli(folder, "read the repository's releases"));
    const ref = `refs/tags/${tag}`;
    try {
      await git(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
      return null;
    } catch {
      // The clone does not hold the tag: it is fetched below.
    }
    let remotes: { remote: string; url: string }[];
    try {
      remotes = remotesOf(await git(["config", "--get-regexp", "^remote\\..*\\.url$"]));
    } catch {
      // git config exits 1 where no remote stands.
      remotes = [];
    }
    const wanted = nameWithOwner?.toLowerCase();
    const remote = remotes.find(({ url }) => wanted !== undefined && gitHubRepositoryOf(url)?.toLowerCase() === wanted)?.remote;
    if (remote === undefined) return `The clone does not hold the tag ${tag}, and none of its remotes names ${nameWithOwner ?? "the repository"} on GitHub, so Owlery fetched nothing and composed no note.`;
    try {
      await git(["fetch", "--no-tags", "--no-write-fetch-head", "--no-recurse-submodules", remote, `${ref}:${ref}`]);
    } catch (error) {
      return `The clone does not hold the tag ${tag}, and Owlery could not fetch it from ${remote}, so it composed no note: ${textOf(error).replace(/\.+$/u, "")}.`;
    }
    return null;
  }
}
