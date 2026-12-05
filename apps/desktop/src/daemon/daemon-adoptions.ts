// The daemon's handling of a repository's shared workflows and inspector
// modules (docs/iadd.md, *Where a workflow is stored, and how one is
// shared*): the listing of a source by its address, with what the
// repository's list of accepted inspectors says of each entry's module
// (`accepted-inspectors.ts#acceptedNote`), the listing of the
// repository's own files and copies with each copy's state against its
// source, the plan of an adoption or an update, and its commit, which the
// person reads before it is made. A source is read with the person's git
// through `source-reads.ts#SourceReads`, whose close the daemon's close
// waits for, and the plan is `adoption.ts`'s. The commit lands on the branch
// the repository's main checkout stands at, as the setup of the records
// place commits there (`records-place.ts#setUpRecords`): those paths alone,
// with the repository's hooks, and nothing is pushed.
import { type Stats, chmodSync, lstatSync, mkdirSync, readFileSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { WebSocket } from "ws";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { AdoptionPlan, CopyState, ListedCopy, SharedKind, StatedSource } from "../shared/protocol-adoption";
import { acceptedAt, acceptedNote } from "./accepted-inspectors";
import { type PlannedFile, copyStateOf, holdingsOf, listingOf, planOf, stampOf, subjectOf } from "./adoption";
import { addressOf, ownerOf, publishedAddressOf } from "./copy-source";
import { git } from "./records-place";
import type { RepositoryStore } from "./repositories";
import { SourceUnread, type SourceReads, type Tree } from "./source-reads";
import { WORKFLOW_NAME } from "./workflow-repository";
import { commitRunner } from "./worktree-stands";

/** The options of the daemon the adoptions read, each as `daemon.ts#DaemonOptions` states it. */
export interface AdoptionsOptions {
  bundleDir?: string;
  commitLimitMs?: number;
}

/** The state of the daemon the adoptions read, and the acts of other subjects they call, each by name. */
export interface AdoptionsUses {
  /** The repositories, each with its main checkout's folder. */
  store: Pick<RepositoryStore, "repository">;
  /** The reads of sources and of a checkout's commit, under the daemon's close. */
  reads: SourceReads;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Queues a step behind the creations, the renames of a branch and the deletes, which commit in the main checkout too. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
}

/** The sentence an adoption whose plan changed since the person read it is refused with. */
export const CHANGED_SAYS = "The repository or the source changed since the plan was read. Read the plan again.";

/** The names in a sentence: one, two with "and", or more with commas and "and". */
function named(names: readonly string[]): string {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** The mode a file of a copy is written with: one git runs, and one it does not. */
const fileMode = (mode: string | null): number => (mode === "100755" ? 0o755 : 0o644);

/** Whether anything stands at a path of the repository, a link that leads nowhere among it. */
function stands(folder: string, path: string): boolean {
  try {
    lstatSync(join(folder, path));
    return true;
  } catch {
    return false;
  }
}

/** The kind and the name of a message, or the sentence that refuses them. */
function nameOf(message: { kind?: unknown; name?: unknown }): { kind: SharedKind; name: string } {
  if (message.kind !== "workflow" && message.kind !== "inspector") throw new Error('a shared file is a "workflow" or an "inspector" module');
  if (typeof message.name !== "string" || !WORKFLOW_NAME.test(message.name)) throw new Error("a shared file is named by lower-case letters and digits in parts joined by single hyphens");
  return { kind: message.kind, name: message.name };
}

/** The address a message gives, in the stated form, or the sentence `copy-source.ts#addressOf` refuses it with. */
function givenAddress(message: { address?: unknown }): string {
  if (typeof message.address !== "string") throw new Error("a source is named by its address");
  const read = addressOf(message.address);
  if ("refusal" in read) throw new Error(read.refusal);
  return read.address;
}

/** The handlers of the dialog of a repository's shared workflows, and the commit it makes. */
export class AdoptionsSubject {
  constructor(
    private readonly options: AdoptionsOptions,
    private readonly uses: AdoptionsUses,
  ) {}

  /** Answers a client's `listSource` with what the source holds at the commit its `HEAD` names, each entry with what the repository's list of accepted inspectors, at the checkout's commit, says of the module it brings. */
  listSource(socket: WebSocket, message: Extract<ClientMessage, { type: "listSource" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const address = givenAddress(message);
      const bundleDir = this.bundleDir();
      const { head } = await this.checkoutAt(folder);
      const [checkout, list] = await Promise.all([this.uses.reads.checkoutTree(folder, head), acceptedAt(folder, head)]);
      const { commit, source } = await this.sourceAtHead(address);
      // A module's entry brings that module, and a workflow's the module it names, which its read gives where the loaders read it.
      const listed = listingOf(source, checkout, { repository: address, commit }, bundleDir).map((entry) => ({ ...entry, accepted: acceptedNote(list, entry.kind === "inspector" ? entry.name : entry.read?.kind === "workflow" ? entry.read.inspector : entry.module) }));
      this.uses.send(socket, { type: "sourceListing", requestId: message.requestId, id: message.id, listing: { address, owner: ownerOf(address), commit, listed } });
    });
  }

  /** Answers a client's `readAdoptions` with the repository's own files, the address they are adopted by, and its copies, each with its state against its source. */
  readAdoptions(socket: WebSocket, message: Extract<ClientMessage, { type: "readAdoptions" }>): void {
    this.answer(socket, message.requestId, async () => {
      const folder = this.folderOf(message.id);
      const bundleDir = this.bundleDir();
      const checkout = await this.uses.reads.checkoutTree(folder, (await this.checkoutAt(folder)).head);
      const { own, copies } = holdingsOf(checkout, bundleDir);
      const origin = await git(folder, ["remote", "get-url", "origin"]);
      const bySource = new Map<string, typeof copies>();
      for (const copy of copies) bySource.set(copy.source.repository, [...(bySource.get(copy.source.repository) ?? []), copy]);
      const states = await Promise.all([...bySource].map(([address, held]) => this.statesOf(address, held)));
      const listed: ListedCopy[] = states.flat();
      this.uses.send(socket, { type: "adoptions", requestId: message.requestId, id: message.id, adoptions: { address: publishedAddressOf(origin.code === 0 ? origin.stdout : null), own, copies: listed } });
    });
  }

  /** Answers a client's `planAdoption` with what the commit of the adoption or the update would write. Nothing is written. */
  planAdoption(socket: WebSocket, message: Extract<ClientMessage, { type: "planAdoption" }>): void {
    this.answer(socket, message.requestId, async () => {
      const { plan } = await this.planned(this.folderOf(message.id), givenAddress(message), nameOf(message));
      this.uses.send(socket, { type: "adoptionPlan", requestId: message.requestId, id: message.id, plan });
    });
  }

  /** Makes the commit of an adoption or an update at a client's `adopt`, after the person read its plan, and answers with `done`. It waits behind the creations, the renames of a branch and the deletes. */
  adopt(socket: WebSocket, message: Extract<ClientMessage, { type: "adopt" }>): void {
    const adopting = async (): Promise<void> => {
      try {
        const folder = this.folderOf(message.id);
        if (typeof message.stamp !== "string") throw new Error("an adoption carries the stamp of the plan the person read");
        await this.commit(folder, givenAddress(message), nameOf(message), message.stamp);
        this.uses.send(socket, { type: "done", requestId: message.requestId });
      } catch (error) {
        this.uses.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    void this.uses.queueChange(adopting);
  }

  /** Runs `work`, and answers the request with an `error` where it throws. A read writes nothing, so it is answered while a creation or a delete is under way. */
  private answer(socket: WebSocket, requestId: number, work: () => Promise<void>): void {
    void work().catch((error: unknown) => this.uses.send(socket, { type: "error", requestId, message: error instanceof Error ? error.message : String(error) }));
  }

  private folderOf(id: number): string {
    const repository = this.uses.store.repository(id);
    if (!repository) throw new Error(`no repository ${String(id)}`);
    return repository.folder;
  }

  private bundleDir(): string {
    if (this.options.bundleDir === undefined) throw new Error("This daemon was started with no role bundle, so it reads no workflow.");
    return this.options.bundleDir;
  }

  /** The commit the checkout stands at, null where it has none, and its branch, null where it stands on none. */
  private async checkoutAt(folder: string): Promise<{ head: string | null; branch: string | null }> {
    const inside = await git(folder, ["rev-parse", "--is-inside-work-tree"]);
    if (inside.code !== 0 || inside.stdout.trim() !== "true") throw new Error(inside.stderr.trim() || `\`${folder}\` is no checkout of a repository`);
    const [atHead, onBranch] = await Promise.all([git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"]), git(folder, ["symbolic-ref", "--quiet", "--short", "HEAD"])]);
    return { head: atHead.code === 0 ? atHead.stdout.trim() : null, branch: onBranch.code === 0 ? onBranch.stdout.trim() : null };
  }

  /** The commit the source's `HEAD` names, and what it holds there with the bytes of each file within the bound. It throws a `SourceUnread` where the source cannot be read. */
  private sourceAtHead(address: string): Promise<{ commit: string; source: Tree }> {
    return this.uses.reads.read(async (store) => {
      const commit = await store.head(address);
      await store.fetch(address, [commit]);
      return { commit, source: await store.tree(address, commit, true) };
    });
  }

  /** The state of each copy that names `address`, read with one read of the source: its `HEAD`'s commit and tree, and the tree of each commit a copy names. */
  private async statesOf(address: string, held: readonly { kind: SharedKind; name: string; file: string; source: StatedSource }[]): Promise<ListedCopy[]> {
    const unread = (says: string): ListedCopy[] => held.map((copy) => ({ ...copy, state: { state: "unread", says } }));
    try {
      return await this.uses.reads.read(async (store) => {
        const head = await store.head(address);
        await store.fetch(address, [head]);
        const headTree = await store.tree(address, head, false);
        const trees = new Map<string, Tree | null>([[head, headTree]]);
        for (const commit of new Set(held.map((copy) => copy.source.commit))) {
          if (trees.has(commit)) continue;
          try {
            await store.fetch(address, [commit]);
            trees.set(commit, await store.tree(address, commit, false));
          } catch (error) {
            // A fetch git gave an answer to, where the fetch of the head had just been answered, is the source's refusal of the commit; one git did not answer is no answer of the source's.
            if (!(error instanceof SourceUnread) || error.ended) throw error;
            trees.set(commit, null);
          }
        }
        return held.map((copy): ListedCopy => {
          const state: CopyState = copyStateOf(copy.kind, copy.name, { head, headTree, copyTree: trees.get(copy.source.commit) ?? null });
          return { ...copy, state };
        });
      });
    } catch (error) {
      return unread(error instanceof Error ? error.message : String(error));
    }
  }

  /**
   * The plan of the adoption or the update of the name from the source at
   * `address`, read at the commit its `HEAD` names, against the checkout's
   * commit, with the files it writes. It is `blocked` by the listing's
   * refusal, by a path it writes at which the checkout differs from its
   * commit, which git's status reports, and where it writes a file and no
   * branch is checked out.
   */
  private async planned(folder: string, address: string, { kind, name }: { kind: SharedKind; name: string }): Promise<{ plan: AdoptionPlan; files: PlannedFile[] }> {
    const bundleDir = this.bundleDir();
    const { head, branch } = await this.checkoutAt(folder);
    const checkout = await this.uses.reads.checkoutTree(folder, head);
    const { commit, source } = await this.sourceAtHead(address);
    const stated = { repository: address, commit };
    const made = planOf(source, checkout, kind, name, stated, bundleDir);
    let blocked = made.refused;
    const paths = made.files.map((file) => file.path);
    if (blocked === null && paths.length > 0) {
      const status = await git(folder, ["--no-optional-locks", "status", "--porcelain=v1", "-z", "--no-renames", "--ignored", "--untracked-files=all", "--", ...paths]);
      if (status.code !== 0) throw new Error(status.stderr.trim() || "git could not say how the checkout differs from its commit");
      const differing = [...new Set(status.stdout.split("\0").filter((entry) => entry.length > 3).map((entry) => entry.slice(3)))];
      if (differing.length > 0) blocked = `This checkout does not hold ${named(differing.map((path) => `\`${path}\``))} as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.`;
      else if (branch === null) blocked = "No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and read the plan again.";
    }
    const subject = subjectOf(made.offer ?? "adopt", kind, name, made.module, address);
    return { plan: { kind, name, source: stated, branch, subject, files: made.files.map(({ path, action, before, after }) => ({ path, action, before, after })), blocked, stamp: stampOf(head, branch, stated, made.files) }, files: made.files };
  }

  /**
   * The commit of an adoption or an update: the plan is made again, and the
   * commit is refused where its stamp is not `stamp`, so a commit of the
   * checkout, a move of its branch or of the source's `HEAD`, or a change of
   * a file since the person read the plan refuses it, and where it is
   * blocked. A plan that writes no file makes no commit. Each path is
   * written, or removed, where the working tree holds no link at it or at a
   * folder above it and no file where a folder above it stands, and the
   * commit is refused at the first path where it does, so nothing is written
   * through a link; then those paths alone are staged and committed,
   * on the branch the checkout stands on, with the person's git identity and
   * the repository's hooks, under `commitLimitMs` as
   * `worktree-stands.ts#commitRunner` states, and nothing is pushed. Where a
   * write or the commit fails, those paths leave the index, each file this
   * call created is removed with each folder it created that holds nothing
   * then, and each file it changed or removed is written back as it stood,
   * except where a link has come to stand at the path or above it, and the
   * error holds git's words, a hook's output among them.
   */
  private async commit(folder: string, address: string, which: { kind: SharedKind; name: string }, stamp: string): Promise<void> {
    const { plan, files } = await this.planned(folder, address, which);
    if (plan.stamp !== stamp) throw new Error(CHANGED_SAYS);
    if (plan.blocked !== null) throw new Error(plan.blocked);
    if (files.length === 0) return;
    const paths = files.map((file) => file.path);
    const madeFiles: string[] = [];
    const madeFolders: string[] = [];
    const replaced: { path: string; bytes: Buffer; mode: number }[] = [];
    let staged = false;
    // A write, a read, a removal and a change of mode each follow a link at the path or at a folder above it, so none is made through one. The plan refuses what the checkout's commit holds so (`adoption.ts#heldAs`); this finds what the working tree holds so, which git's status does not report above a path the commit does not hold: the first path from the repository's top down to `path` that is a link, or that stands above it as no folder, or null where none is.
    const throughLink = (path: string): string | null => {
      const parts = path.split("/");
      for (let depth = 1; depth <= parts.length; depth++) {
        const at = parts.slice(0, depth).join("/");
        let held: Stats;
        try {
          held = lstatSync(join(folder, at));
        } catch {
          // Nothing stands there, so nothing stands under it.
          return null;
        }
        if (held.isSymbolicLink() || (depth < parts.length && !held.isDirectory())) return at;
      }
      return null;
    };
    try {
      for (const file of files) {
        const at = join(folder, file.path);
        const link = throughLink(file.path);
        if (link !== null) throw new Error(`This checkout holds \`${link}\` as a link, or as no folder where the commit writes under it, so the commit would write through it to wherever it leads. Remove it, or put it back as the commit has it, and read the plan again.`);
        if (file.action !== "add") {
          replaced.push({ path: file.path, bytes: readFileSync(at), mode: lstatSync(at).mode & 0o777 });
          if (file.action === "remove") rmSync(at);
          else {
            writeFileSync(at, file.content ?? Buffer.alloc(0));
            chmodSync(at, fileMode(file.mode));
          }
          continue;
        }
        // The folders above the file that do not stand yet, the highest first, so a failure removes them and no other.
        const missing: string[] = [];
        for (let above = dirname(file.path); above !== "." && !stands(folder, above); above = dirname(above)) missing.unshift(above);
        for (const made of missing) {
          mkdirSync(join(folder, made));
          madeFolders.push(made);
        }
        // `wx` refuses a path at which something stands, so nothing of the person's is written over.
        writeFileSync(at, file.content ?? Buffer.alloc(0), { flag: "wx" });
        chmodSync(at, fileMode(file.mode));
        madeFiles.push(file.path);
      }
      staged = true;
      const bounded = commitRunner({ limitMs: this.options.commitLimitMs });
      const added = await bounded(folder, ["add", "--all", "--", ...paths]);
      if (added.ended !== null) throw new Error(added.ended);
      if (added.code !== 0) throw new Error(added.said || "git add failed");
      const committed = await bounded(folder, ["commit", "-m", plan.subject, "--", ...paths]);
      if (committed.ended !== null) {
        // A commit ended in a hook that runs after it, such as `post-commit`, was made: the index then holds each path as the commit does.
        if ((await git(folder, ["diff", "--cached", "--quiet", "--", ...paths])).code !== 0) throw new Error(committed.ended);
      } else if (committed.code !== 0) throw new Error(committed.said || "git commit failed");
    } catch (error) {
      // A checkout with no commit has no state to reset a path to, so the paths leave the index by name.
      if (staged) await git(folder, (await git(folder, ["rev-parse", "--verify", "--quiet", "HEAD"])).code === 0 ? ["reset", "--quiet", "--", ...paths] : ["rm", "--cached", "--quiet", "--ignore-unmatch", "--", ...paths]).catch(() => undefined);
      // What came to stand as a link since a path was written is left as it stands, so the cleanup writes and removes nothing through it either.
      for (const path of madeFiles) if (throughLink(path) === null) rmSync(join(folder, path), { force: true });
      for (const { path, bytes, mode } of replaced) {
        if (throughLink(path) !== null) continue;
        writeFileSync(join(folder, path), bytes);
        chmodSync(join(folder, path), mode);
      }
      for (const made of madeFolders.reverse()) {
        if (throughLink(made) !== null) continue;
        try {
          // Only an empty folder goes: one that gained a file meanwhile stays.
          rmdirSync(join(folder, made));
        } catch {
          // The refusal of the adoption is what the person is told.
        }
      }
      throw error;
    }
  }
}
