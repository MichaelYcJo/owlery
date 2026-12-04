// A repository's own workflow, read as a commit holds it: the file
// `agentory/workflows/<name>.json` of the records root, which holds the form
// of the Owl Chain's file (`workflow.ts#workflowForm`), and the documents of
// the folder `agentory/workflows/<name>/` that it names by a path that opens
// with `./`. Each other document it names is the role bundle's. A stage's
// model is one of the aliases a pane's subagent tool takes, and never null,
// since a launch given no model runs the bundle's definition on the Owl
// Chain's model. The file and each document of its folder are held to the
// bound `repository-file.ts` holds a file of a person's repository to, and to
// a plain file at the commit. The name `owl-chain` is the app's alone, and a
// commit that holds `agentory/workflows/owl-chain.json` is refused for every
// stage (`owlChainHeldSays`).
//
// The reads of a file that names documents of a folder of its own
// (`folderReads`, `heldJson`) and of what a commit holds at such a file and
// its folder (`heldWithFolder`) serve a repository's inspector module too,
// which `inspector-repository.ts` reads, and which the workflow's reading is
// given as its `ModuleReads`. The reader of the commit (`heldAt`) and the
// reading of the form (`repositoryWorkflowOf`) stand apart, so a case of the
// form is a call with what a commit holds. Which workflow a work item runs is
// `workflow-choice.ts`'s.
import { posix } from "node:path";
import { isModelChoice, MODEL_CHOICES } from "../shared/stage-models";
import { ROOT } from "../shared/protocol-repository";
import { REPOSITORY_FILE_BYTES } from "./repository-file";
import { listed } from "./stage-models";
import { OWL_CHAIN, type ModuleReads, type Reading, type StageReads, type Workflow, bundleFile, jsonIn, refuse, workflowForm } from "./workflow";
import { git } from "./worktree-git";

/** The folder of the records root that holds a repository's workflows, from the repository's top. */
export const WORKFLOWS_FOLDER = `${ROOT}/workflows`;

/** The grammar of a workflow's name, and of an inspector module's: lower-case letters and digits in parts joined by single hyphens, matched whole. */
export const WORKFLOW_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/u;

/** The file of the workflow `name`, from the repository's top. */
export const workflowFileOf = (name: string): string => `${WORKFLOWS_FOLDER}/${name}.json`;

/** The folder of the documents of the workflow `name`'s own, from the repository's top. */
export const workflowFolderOf = (name: string): string => `${WORKFLOWS_FOLDER}/${name}`;

/** What a commit holds at a path: whether it is a plain file, its size in bytes, and its text where it was read. */
export interface Held {
  plain: boolean;
  bytes: number;
  text: string | null;
}

/** The modes git gives a plain file: one it cannot run, and one it can. A link and a submodule have other modes. */
const PLAIN_MODES = ["100644", "100755"];

/** The reason a refusal gives for a file past the bound. */
const pastBoundSays = (bytes: number): string => `it holds ${String(bytes)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository`;

/** What a file being read is, as a refusal of a document or a model names its source. */
const sourceOf = (at: Reading): string => (at.what === "workflow file" ? "workflow" : at.what);

/**
 * The reads of a repository's file that names documents of its own folder
 * `folder`, from the repository's top: a document that opens with `./` is
 * the commit's file under that folder, held to a plain file and to the
 * bound, and named by its path from the repository's top; any other is a
 * file of the bundle (`workflow.ts#bundleFile`). A model is one of
 * `MODEL_CHOICES`.
 */
export function folderReads(folder: string, held: ReadonlyMap<string, Held>): StageReads {
  return {
    document: (at, value, key) => {
      if (typeof value !== "string" || !value.startsWith("./")) return { path: bundleFile(at, value, key) };
      const rest = value.slice(2);
      if (rest === "" || rest.split("/").includes("..")) refuse(at, key, `${JSON.stringify(value)} is no path inside the ${sourceOf(at)}'s folder ${folder}`);
      const path = posix.join(folder, rest);
      const file = held.get(path);
      if (file === undefined || !file.plain) refuse(at, key, `the commit holds no plain file ${path}`);
      if (file.bytes > REPOSITORY_FILE_BYTES) refuse(at, key, pastBoundSays(file.bytes));
      return { path, text: file.text ?? "" };
    },
    model: (at, value, key) => {
      if (!isModelChoice(value)) refuse(at, key, `it names ${JSON.stringify(value)}, and a stage of a repository's ${sourceOf(at)} runs on ${listed(MODEL_CHOICES, "or")}`);
      return value;
    },
  };
}

/** The JSON of the repository's file `at` names, as the commit holds it in `file`, past a byte order mark an editor wrote. It throws the refusal at the file's top where the commit holds it as no plain file or past the bound, and where it holds no JSON. */
export function heldJson(at: Reading, file: Held): unknown {
  if (!file.plain) refuse(at, "", "the commit holds it as no plain file");
  if (file.bytes > REPOSITORY_FILE_BYTES) refuse(at, "", pastBoundSays(file.bytes));
  return jsonIn(at, (file.text ?? "").replace(/^﻿/u, ""));
}

/**
 * The repository's workflow `name` as `held` gives what a commit holds at
 * its file and under its folder, each by its path from the repository's
 * top, with the bundle at `bundleDir` and the module its `inspector` names
 * read by `modules`. Null where `held` holds no file of the name. It throws a
 * `workflow.ts#WorkflowRefusal`, naming the file by its path from the
 * repository's top and the key, where the file is no plain file, is past the
 * bound or holds no JSON, at each refusal of the form, and at each refusal
 * `modules` throws.
 */
export function repositoryWorkflowOf(name: string, held: ReadonlyMap<string, Held>, bundleDir: string, modules: ModuleReads): Workflow | null {
  const file = held.get(workflowFileOf(name));
  if (file === undefined) return null;
  const at: Reading = { what: "workflow file", file: workflowFileOf(name), bundleDir };
  return workflowForm(at, heldJson(at, file), name, folderReads(workflowFolderOf(name), held), modules);
}

/**
 * The sentence that refuses every stage of a work item whose commit holds a
 * file of the name `owl-chain`, naming the first of `files` that `held`
 * holds, or anything under it, or null where it holds none of them.
 */
export function owlChainHeldSays(held: ReadonlyMap<string, Held>, files: readonly string[]): string | null {
  const file = files.find((each) => [...held.keys()].some((path) => path === each || path.startsWith(`${each}/`)));
  if (file === undefined) return null;
  return `The work item's commit holds ${file}, and the name ${OWL_CHAIN} is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.`;
}

/** The paths of a text of `git ls-tree -r -l -z`, each with its mode, its object and its size. */
function treeEntries(printed: string): { path: string; mode: string; object: string; bytes: number }[] {
  return printed.split("\0").flatMap((line) => {
    const match = /^(\d+) \S+ (\S+) +(\S+)\t(.+)$/su.exec(line.replace(/^\n+/u, ""));
    if (match === null) return [];
    const [, mode = "", object = "", size = "", path = ""] = match;
    return [{ path, mode, object, bytes: /^\d+$/u.test(size) ? Number(size) : 0 }];
  });
}

/** Each path after `./` among `values`, the documents a file names, that holds no `..` part: the form's reading refuses the rest. */
export function ownPathsAmong(values: readonly unknown[]): string[] {
  return values.flatMap((value) => (typeof value === "string" && value.startsWith("./") && !value.slice(2).split("/").includes("..") ? [value.slice(2)] : []));
}

/** The JSON a file's text holds, past a byte order mark, or null where it holds none. */
export function jsonOrNull(text: string): unknown {
  try {
    return JSON.parse(text.replace(/^﻿/u, "")) as unknown;
  } catch {
    return null;
  }
}

/**
 * What the commit holds at each of `also`, and, where `own` is given, at its
 * `file` and under its `folder`: each by its path from the repository's top.
 * The text of `file` is read where it is a plain file within the bound, and
 * so is the text of each path of the folder that `named` gives from that
 * text, after `./`, so a form is read with no read of git after this one. It
 * throws git's words where git cannot read the commit.
 */
export async function heldWithFolder(worktree: string, commit: string, also: readonly string[], own: { file: string; folder: string; named: (text: string) => string[] } | null): Promise<Map<string, Held>> {
  const paths = [...also, ...(own === null ? [] : [own.file, `${own.folder}/`])];
  const entries = treeEntries(await git(worktree, ["ls-tree", "-r", "-l", "-z", commit, "--", ...paths]));
  const readable = (entry: (typeof entries)[number]): boolean => PLAIN_MODES.includes(entry.mode) && entry.bytes <= REPOSITORY_FILE_BYTES;
  const text = (entry: (typeof entries)[number]): Promise<string> => git(worktree, ["cat-file", "blob", entry.object], REPOSITORY_FILE_BYTES + 1);
  const held = new Map(entries.map((entry) => [entry.path, { plain: PLAIN_MODES.includes(entry.mode), bytes: entry.bytes, text: null as string | null }]));
  const fileEntry = own === null ? undefined : entries.find((entry) => entry.path === own.file);
  if (own === null || fileEntry === undefined || !readable(fileEntry)) return held;
  const fileText = await text(fileEntry);
  held.set(fileEntry.path, { plain: true, bytes: fileEntry.bytes, text: fileText });
  const named = new Set(own.named(fileText).map((rest) => posix.join(own.folder, rest)));
  const documents = entries.filter((entry) => named.has(entry.path) && readable(entry));
  const texts = await Promise.all(documents.map(text));
  documents.forEach((entry, index) => held.set(entry.path, { plain: true, bytes: entry.bytes, text: texts[index] ?? "" }));
  return held;
}

/**
 * What the commit holds at the file of `owl-chain` and at each of `also`,
 * and, where `name` is another, at the file of `name` and under its folder:
 * each by its path from the repository's top, read as `heldWithFolder`
 * reads, with the text of each document of the folder that the file names
 * as a stage's by a path that opens with `./`. It throws git's words where
 * git cannot read the commit.
 */
export async function heldAt(worktree: string, commit: string, name: string, also: readonly string[] = []): Promise<Map<string, Held>> {
  return heldWithFolder(worktree, commit, [workflowFileOf(OWL_CHAIN), ...also], name === OWL_CHAIN ? null : { file: workflowFileOf(name), folder: workflowFolderOf(name), named: stagePathsNamed });
}

/** Each path after `./` that a workflow file's text names as a stage's document, where the text holds that much of the form: the form's reading refuses the rest. */
function stagePathsNamed(text: string): string[] {
  const stages = (jsonOrNull(text) as { stages?: unknown } | null)?.stages;
  if (typeof stages !== "object" || stages === null) return [];
  return Object.values(stages).flatMap((stage: unknown) => {
    const documents = (stage as { documents?: unknown } | null)?.documents;
    return Array.isArray(documents) ? ownPathsAmong(documents) : [];
  });
}
