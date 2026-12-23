// The plan of an adoption and of an update of a shared workflow or inspector
// module, from what a source holds at a commit and what the checkout's
// commit holds (docs/aicd.md, *Where a workflow is stored, and how one is
// shared*): what a source lists, which files a commit adds, changes and
// removes, each refusal, why a plan is blocked, the first part of a path the
// working tree holds as a link where the commit writes, and a copy's state
// against its source. It reads no process and no file of a repository: the
// trees come from `source-reads.ts`, git's status and each `lstat` come from
// the subject (`daemon-adoptions.ts#AdoptionsSubject`) as functions it calls
// at the point the subject reads them, and the loaders read the bundle
// alone.
//
// A copy of the workflow or module `<name>` adopted at a source's commit is
// the file at the same path, holding the source's file's keys and values
// with `source` set to the source's address and that commit, and the folder
// at the same path holding each file of the source's folder at that commit,
// byte for byte and no other file (`copy-source.ts#copyText`). A workflow
// whose `inspector` names a module of its own is adopted with that module,
// from the same commit, in the same commit.
import { createHash } from "node:crypto";
import { posix } from "node:path";
import type { AdoptionFile, CopyState, OwnShared, SharedKind, SharedListed, SharedRead, StatedSource } from "../shared/protocol-adoption";
import { OWL_CHAIN_SKELETON } from "../shared/protocol-skeletons";
import { copyText, statedSource } from "./copy-source";
import { inspectorFileOf, inspectorFolderOf, moduleNamedIn, repositoryModuleOf, repositoryModules } from "./inspector-repository";
import { REPOSITORY_FILE_BYTES } from "./repository-file";
import { PLAIN_MODES, type Tree } from "./source-reads";
import { OWL_CHAIN, WorkflowRefusal } from "./workflow";
import { type Held, WORKFLOW_NAME, repositoryWorkflowOf, workflowFileOf, workflowFolderOf } from "./workflow-repository";

/** The file of the workflow or module `name`, from the repository's top. */
export const fileOf = (kind: SharedKind, name: string): string => (kind === "workflow" ? workflowFileOf(name) : inspectorFileOf(name));

/** The folder of the workflow or module `name`'s own files, from the repository's top. */
export const folderOf = (kind: SharedKind, name: string): string => (kind === "workflow" ? workflowFolderOf(name) : inspectorFolderOf(name));

/** How a person reads a kind: "workflow" or "inspector module". */
const kindSaid = (kind: SharedKind): string => (kind === "workflow" ? "workflow" : "inspector module");

/** A file of a copy: its mode and its bytes. */
interface CopyFile {
  mode: string;
  content: Buffer;
}

/** Each path of `tree` that is the file of the name or stands under its folder, in the order of their paths. */
function pathsOf(tree: Tree, kind: SharedKind, name: string): string[] {
  const folder = `${folderOf(kind, name)}/`;
  return [...tree.keys()].filter((path) => path === fileOf(kind, name) || path.startsWith(folder)).sort();
}

/**
 * Each workflow, then each module, that a tree holds by its file, in the
 * order of their names: a file `<name>.json` directly in the folder of its
 * kind, whose name holds to the grammar and is not `owl-chain`.
 */
export function namesIn(tree: Tree): { kind: SharedKind; name: string }[] {
  const found: { kind: SharedKind; name: string }[] = [];
  for (const kind of ["workflow", "inspector"] as const) {
    const folder = `${folderOf(kind, "x").slice(0, -"/x".length)}/`;
    const names = [...tree.keys()].flatMap((path) => {
      if (!path.startsWith(folder) || !path.endsWith(".json")) return [];
      const name = path.slice(folder.length, -".json".length);
      return WORKFLOW_NAME.test(name) && name !== OWL_CHAIN ? [name] : [];
    });
    found.push(...names.sort().map((name) => ({ kind, name })));
  }
  return found;
}

/** The sentence that refuses the name where its file, or a file of its folder, is no plain file at the source's commit or past the bound, naming the first such path, or null where none is. */
function pastBounds(source: Tree, kind: SharedKind, name: string): string | null {
  for (const path of pathsOf(source, kind, name)) {
    const file = source.get(path);
    if (file === undefined) continue;
    if (!PLAIN_MODES.includes(file.mode)) return `The source's commit holds \`${path}\` as no plain file, a link or a submodule among them, so the ${kindSaid(kind)} \`${name}\` is not adopted.`;
    if (file.bytes > REPOSITORY_FILE_BYTES) return `The source's commit holds \`${path}\` at ${String(file.bytes)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a repository, so the ${kindSaid(kind)} \`${name}\` is not adopted.`;
  }
  return null;
}

/** The files of the copy of the name at `stated`: its file's text with `source` set, or the source's text where it holds no JSON object, so the loaders refuse it, and each file of its folder as the source holds it. Each path's file is plain and within the bound, as `pastBounds` found. */
function copyOf(source: Tree, kind: SharedKind, name: string, stated: StatedSource): Map<string, CopyFile> {
  const files = new Map<string, CopyFile>();
  for (const path of pathsOf(source, kind, name)) {
    const file = source.get(path);
    if (file === undefined || file.content === null) continue;
    const text = path === fileOf(kind, name) ? copyText(file.content.toString("utf8"), stated) : null;
    files.set(path, { mode: file.mode, content: text === null ? file.content : Buffer.from(text) });
  }
  return files;
}

/** The files of a tree as the loaders read what a commit holds. */
function heldOf(files: ReadonlyMap<string, { mode: string; bytes?: number; content: Buffer | null }>): Map<string, Held> {
  return new Map([...files].map(([path, file]) => [path, { plain: PLAIN_MODES.includes(file.mode), bytes: file.bytes ?? file.content?.length ?? 0, text: file.content?.toString("utf8") ?? null }]));
}

/** What the loaders read of the name in `held`, with the bundle at `bundleDir`, or null where `held` holds no file of the name. It throws their refusal (`workflow.ts#WorkflowRefusal`). A module read alone is read for no workflow, so it is read under the Owl Chain's skeleton, as a work item runs where no workflow was read; the skeleton names only the refusal of its stage's role, and every skeleton runs the inspection as the inspector. */
export function sharedRead(kind: SharedKind, name: string, held: ReadonlyMap<string, Held>, bundleDir: string): SharedRead | null {
  if (kind === "workflow") {
    const workflow = repositoryWorkflowOf(name, held, bundleDir, repositoryModules(held));
    if (workflow === null) return null;
    const stages = Object.values(workflow.stages).map((stage) => ({ stage: stage.pair.stage, role: stage.pair.role, agent: stage.agent, model: stage.model, documents: [...stage.documents] }));
    return { kind, skeleton: workflow.skeleton, inspector: workflow.inspector, stages };
  }
  const module = repositoryModuleOf(name, held, bundleDir, OWL_CHAIN_SKELETON);
  return module === null ? null : { kind, checks: module.checks.map((check) => check.name), stage: { model: module.stage.model, documents: [...module.stage.documents] }, record: module.record };
}

/** What the loaders read of the name in `held` (`sharedRead`), or their sentence where they refuse it. */
function readOf(kind: SharedKind, name: string, held: ReadonlyMap<string, Held>, bundleDir: string): { read: SharedRead } | { refused: string } {
  try {
    const read = sharedRead(kind, name, held, bundleDir);
    return read === null ? { refused: `The commit holds no \`${fileOf(kind, name)}\`.` } : { read };
  } catch (error) {
    if (error instanceof WorkflowRefusal) return { refused: error.message };
    throw error;
  }
}

/**
 * How the checkout's commit holds the name: `free` where it holds nothing
 * at its file, under its folder, at its folder or at a folder above it;
 * `copy` where its file is a copy that names `address`; and otherwise the
 * path that holds it, with how. A write, a read and a change of mode each
 * follow a link, so the commit of a copy would reach through one to a file
 * outside the copy: `folder` is the copy's folder, or a folder above it,
 * held as no folder, a link among them; `plain` is the first path of its
 * file and its folder held as no plain file, a link or a submodule among
 * them; and `other` is its file where the commit holds one that is no copy
 * of this source, or the first path under its folder where it holds none.
 */
function heldAs(checkout: Tree, kind: SharedKind, name: string, address: string): "free" | "copy" | { path: string; as: "folder" | "plain" | "other" } {
  // A tree has no entry of a folder, so an entry at the folder's path or above it is a file, a link or a submodule.
  for (let above = folderOf(kind, name); above !== "."; above = posix.dirname(above)) if (checkout.has(above)) return { path: above, as: "folder" };
  const paths = pathsOf(checkout, kind, name);
  const unplain = paths.find((path) => !PLAIN_MODES.includes(checkout.get(path)?.mode ?? ""));
  if (unplain !== undefined) return { path: unplain, as: "plain" };
  if (paths.length === 0) return "free";
  const file = checkout.get(fileOf(kind, name));
  const stated = file !== undefined && file.content !== null ? statedSource(file.content.toString("utf8")) : null;
  if (stated !== null && "source" in stated && stated.source.repository === address) return "copy";
  return { path: file === undefined ? (paths[0] ?? fileOf(kind, name)) : fileOf(kind, name), as: "other" };
}

/** The sentence that refuses the name where the checkout's commit holds `path` of it as `heldAs` names it: as no folder, as no plain file, or other than as a copy of this source. */
function heldSays(kind: SharedKind, name: string, { path, as }: { path: string; as: "folder" | "plain" | "other" }): string {
  if (as === "folder") return `This repository's commit holds \`${path}\` as no folder, a link among them, where the copy of the ${kindSaid(kind)} \`${name}\` writes into a folder, so it is not adopted: a write would follow a link to wherever it leads. Remove it in a commit, and read the source again.`;
  if (as === "plain") return `This repository's commit holds \`${path}\` as no plain file, a link or a submodule among them, so the ${kindSaid(kind)} \`${name}\` is not adopted over it: a copy is written as plain files, and a write would follow a link to wherever it leads. Remove it in a commit, and read the source again.`;
  return `This repository's commit holds \`${path}\`, which is no copy of this source, so the ${kindSaid(kind)} \`${name}\` is not adopted over it. Rename or remove it in a commit, and read the source again.`;
}

/** One name a source holds, as `listingOf` reads it, with the files its adoption writes where it offers one. */
interface Reading {
  listed: SharedListed;
  copy: Map<string, CopyFile>;
}

/** The name of a source, as `listingOf` states it, with the files of its copy and its workflow's module. */
function readName(source: Tree, checkout: Tree, kind: SharedKind, name: string, stated: StatedSource, bundleDir: string): Reading {
  const file = fileOf(kind, name);
  const listed = (read: SharedRead | null, refused: string | null, offer: SharedListed["offer"], module: string | null): SharedListed => ({ kind, name, file, read, refused, offer, module });
  const bounds = pastBounds(source, kind, name);
  if (bounds !== null) return { listed: listed(null, bounds, null, null), copy: new Map() };
  const copy = copyOf(source, kind, name, stated);
  const module = kind === "workflow" ? moduleNamedIn(source.get(file)?.content?.toString("utf8") ?? null) : null;
  let refused: string | null = null;
  if (module !== null) {
    if (!source.has(inspectorFileOf(module))) refused = `The workflow \`${name}\` names the inspector module \`${module}\`, and the source's commit holds no \`${inspectorFileOf(module)}\`, so the workflow is not adopted.`;
    else refused = pastBounds(source, "inspector", module);
    if (refused === null) for (const [path, each] of copyOf(source, "inspector", module, stated)) copy.set(path, each);
  }
  const loaded = readOf(kind, name, heldOf(copy), bundleDir);
  const read = "read" in loaded ? loaded.read : null;
  if (refused !== null) return { listed: listed(read, refused, null, module), copy: new Map() };
  const held = heldAs(checkout, kind, name, stated.repository);
  const heldModule = module === null ? "free" : heldAs(checkout, "inspector", module, stated.repository);
  if (typeof held === "object") return { listed: listed(read, heldSays(kind, name, held), null, module), copy: new Map() };
  if (typeof heldModule === "object" && module !== null) return { listed: listed(read, heldSays("inspector", module, heldModule), null, module), copy: new Map() };
  if ("refused" in loaded) return { listed: listed(null, loaded.refused, null, module), copy: new Map() };
  return { listed: listed(read, null, held === "copy" ? "update" : "adopt", module), copy };
}

/**
 * Each workflow, then each module, that `source` holds at the commit
 * `stated` names, as the dialog lists it (`protocol-adoption.ts#SharedListed`):
 * what the loaders read of each as its copy would stand, with the bundle at
 * `bundleDir`, and the sentence of the first refusal that holds: a file of
 * the name past the bounds, a workflow's module the source does not hold or
 * holds past the bounds, the folder of the name or of its module, or a
 * folder above it, that the checkout's commit holds as no folder, a path of
 * either that it holds as no plain file, a link among them, or other than
 * as a copy of this source, and the loaders' sentence. A name the checkout holds as a copy of this source
 * offers its update.
 */
export function listingOf(source: Tree, checkout: Tree, stated: StatedSource, bundleDir: string): SharedListed[] {
  return namesIn(source).map(({ kind, name }) => readName(source, checkout, kind, name, stated, bundleDir).listed);
}

/** The files of a plan, each with its mode and bytes where the commit writes it, as `planOf` gives them. */
export interface PlannedFile extends AdoptionFile {
  mode: string | null;
  content: Buffer | null;
}

/** The text of a file's bytes for the person to read, or null where there are none. */
const textOf = (content: Buffer | null | undefined): string | null => (content === null || content === undefined ? null : content.toString("utf8"));

/**
 * What the commit of the adoption or the update of the name writes, from
 * what `source` holds at the commit `stated` names and what the checkout's
 * commit holds: each path of the copy, and of its workflow's module, that
 * the checkout does not hold with the same mode and bytes, added or
 * changed, and each path under the copy's folder, or its module's, that
 * the copy does not hold, removed, in the order of their paths, with each
 * path's text before and after. Where the listing refuses the name the
 * plan writes nothing and `refused` is its sentence, as it is where the
 * source holds no such name.
 */
export function planOf(source: Tree, checkout: Tree, kind: SharedKind, name: string, stated: StatedSource, bundleDir: string): { files: PlannedFile[]; refused: string | null; module: string | null; offer: SharedListed["offer"] } {
  if (!namesIn(source).some((each) => each.kind === kind && each.name === name)) return { files: [], refused: `The source's commit holds no ${kindSaid(kind)} \`${name}\`.`, module: null, offer: null };
  const { listed, copy } = readName(source, checkout, kind, name, stated, bundleDir);
  if (listed.refused !== null) return { files: [], refused: listed.refused, module: listed.module, offer: null };
  const current = new Set([...pathsOf(checkout, kind, name), ...(listed.module === null ? [] : pathsOf(checkout, "inspector", listed.module))]);
  const files: PlannedFile[] = [];
  for (const [path, file] of copy) {
    const held = checkout.get(path);
    if (held !== undefined && held.mode === file.mode && held.content !== null && held.content.equals(file.content)) continue;
    files.push({ path, action: held === undefined ? "add" : "change", before: textOf(held?.content), after: textOf(file.content), mode: file.mode, content: file.content });
  }
  for (const path of current) if (!copy.has(path)) files.push({ path, action: "remove", before: textOf(checkout.get(path)?.content), after: null, mode: null, content: null });
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return { files, refused: null, module: listed.module, offer: listed.offer };
}

/** The subject of the commit that adopts or updates the name, with its workflow's module where it takes one, from `address`. */
export function subjectOf(offer: "adopt" | "update", kind: SharedKind, name: string, module: string | null, address: string): string {
  const what = module === null ? `the ${kindSaid(kind)} ${name}` : `the workflow ${name} and its inspector module ${module}`;
  return `chore: ${offer} ${what} from ${address}`;
}

/** The names in a sentence: one, two with "and", or more with commas and "and". */
function named(names: readonly string[]): string {
  return names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

/** What a plan reads to know whether it is blocked, each where `planBlocked` asks for it. */
export interface BlockReads {
  /** The paths of those given at which the checkout differs from its commit, each once, as git's status names them. */
  differing: (paths: readonly string[]) => Promise<string[]>;
}

/** Why a plan that writes a file is blocked where no branch is checked out. */
export const NO_BRANCH_SAYS = "No branch is checked out in this repository, so the commit has no branch to land on. Check a branch out and read the plan again.";

/**
 * Why the plan of an adoption or an update is blocked, or null where it is
 * not, from the listing's refusal, the paths the plan writes and the branch
 * the checkout stands on. The listing's refusal blocks it, and a plan that
 * writes no path is blocked by nothing more; neither reads git's status.
 * Otherwise it asks git's status of the paths, and is blocked first where the
 * checkout differs from its commit at one of them, naming each, and then
 * where no branch is checked out.
 */
export async function planBlocked(refused: string | null, paths: readonly string[], branch: string | null, reads: BlockReads): Promise<string | null> {
  if (refused !== null || paths.length === 0) return refused;
  const differing = await reads.differing(paths);
  if (differing.length > 0) return `This checkout does not hold ${named(differing.map((path) => `\`${path}\``))} as the commit it stands at does, and the commit writes there. Commit what is named or put it back as the commit has it, and read the plan again.`;
  if (branch === null) return NO_BRANCH_SAYS;
  return null;
}

/** What an `lstat` of a path of the working tree answers, as the link check reads it: whether the path is a link, and whether it is a folder; null where nothing stands there. */
export type Lstated = { link: boolean; folder: boolean } | null;

/**
 * The first path from the repository's top down to `path` that the working
 * tree holds as a link, or that stands above `path` as no folder, or null
 * where none is. A write, a read, a removal and a change of mode each follow
 * a link at the path or at a folder above it, so the commit refuses to make
 * one there. It asks `lstat` of each part in that order, and stops at the
 * first part where nothing stands, since nothing stands under it.
 */
export function linkAbove(path: string, lstat: (at: string) => Lstated): string | null {
  const parts = path.split("/");
  for (let depth = 1; depth <= parts.length; depth++) {
    const at = parts.slice(0, depth).join("/");
    const held = lstat(at);
    if (held === null) return null;
    if (held.link || (depth < parts.length && !held.folder)) return at;
  }
  return null;
}

/** The sentence a commit is refused with where the working tree holds `link` as `linkAbove` names it. */
export function linkSays(link: string): string {
  return `This checkout holds \`${link}\` as a link, or as no folder where the commit writes under it, so the commit would write through it to wherever it leads. Remove it, or put it back as the commit has it, and read the plan again.`;
}

/** A text that differs wherever the checkout's commit, its branch, the source's commit, or a path, an action, a mode or the bytes of a file of the plan differ. */
export function stampOf(head: string | null, branch: string | null, stated: StatedSource, files: readonly PlannedFile[]): string {
  const hash = createHash("sha256").update(JSON.stringify([head, branch, stated.repository, stated.commit]));
  for (const file of files) hash.update(JSON.stringify([file.path, file.action, file.mode])).update(file.content ?? Buffer.alloc(0));
  return hash.digest("hex");
}

/** Whether two commits' trees differ at the file of the name or at any path under its folder, by each path's mode and object. */
export function differsAt(first: Tree, second: Tree, kind: SharedKind, name: string): boolean {
  const entries = (tree: Tree): string => JSON.stringify(pathsOf(tree, kind, name).map((path) => [path, tree.get(path)?.mode, tree.get(path)?.object]));
  return entries(first) !== entries(second);
}

/**
 * A copy's state against its source (`protocol-adoption.ts#CopyState`), from
 * what the read of the source gave: the sentence of a source that could not
 * be read; or the commit its `HEAD` names with that commit's tree, and the
 * tree of the copy's commit, null where the source no longer holds it. A copy
 * has a newer version where the two trees differ at its file or under its
 * folder, whatever else differs.
 */
export function copyStateOf(kind: SharedKind, name: string, read: { unread: string } | { head: string; headTree: Tree; copyTree: Tree | null }): CopyState {
  if ("unread" in read) return { state: "unread", says: read.unread };
  const headHolds = read.headTree.has(fileOf(kind, name));
  if (read.copyTree === null) return { state: "commit-gone", commit: headHolds ? read.head : null };
  if (!headHolds) return { state: "gone-at-head", commit: read.head };
  return differsAt(read.copyTree, read.headTree, kind, name) ? { state: "newer", commit: read.head } : { state: "current" };
}

/**
 * The repository's own workflows and modules, and its copies, as the
 * checkout's commit holds them: each name of `checkout` whose file states a
 * source is a copy, and each other is the repository's own, listed with
 * what the loaders read of it or their sentence, with the bundle at
 * `bundleDir`. A file whose `source` does not read is listed as the
 * repository's own, with the loaders' sentence at `source`.
 */
export function holdingsOf(checkout: Tree, bundleDir: string): { own: OwnShared[]; copies: { kind: SharedKind; name: string; file: string; source: StatedSource }[] } {
  const held = heldOf(checkout);
  const own: OwnShared[] = [];
  const copies: { kind: SharedKind; name: string; file: string; source: StatedSource }[] = [];
  for (const { kind, name } of namesIn(checkout)) {
    const file = fileOf(kind, name);
    const stated = statedSource(textOf(checkout.get(file)?.content));
    if ("source" in stated) {
      copies.push({ kind, name, file, source: stated.source });
      continue;
    }
    const loaded = readOf(kind, name, held, bundleDir);
    own.push({ kind, name, file, read: "read" in loaded ? loaded.read : null, refused: "refused" in loaded ? loaded.refused : null });
  }
  return { own, copies };
}
