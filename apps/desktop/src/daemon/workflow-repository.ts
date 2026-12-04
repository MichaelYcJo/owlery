// A repository's own workflow, read as a commit holds it: the file
// `agentory/workflows/<name>.json` of the records root, which holds the form
// of the Owl Chain's file (`workflow.ts#workflowForm`), and the documents and
// the agent definitions of the folder `agentory/workflows/<name>/` that it
// names by a path that opens with `./`. Each other document or definition it
// names is the role bundle's. A definition of the folder is read as
// `agent-definition.ts` states, and refuses the whole workflow where it holds
// to no form, as a key of the file does. A stage's
// model is one of the aliases a pane's subagent tool takes, and never null,
// since a launch given no model runs the bundle's definition on the Owl
// Chain's model. The file and each document and definition of its folder are held to the
// bound `repository-file.ts` holds a file of a person's repository to, and to
// a plain file at the commit. The name `owl-chain` is the app's alone, and a
// commit that holds `agentory/workflows/owl-chain.json` is refused for every
// stage (`owlChainHeldSays`).
//
// The reader of the commit (`heldAt`) and the reading of the form
// (`repositoryWorkflowOf`) stand apart, so a case of the form is a call with
// what a commit holds. Which workflow a work item runs is
// `workflow-choice.ts`'s.
import { posix } from "node:path";
import { isModelChoice, MODEL_CHOICES } from "../shared/stage-models";
import { ROOT } from "../shared/protocol-repository";
import { REPOSITORY_FILE_BYTES } from "./repository-file";
import { definitionOf } from "./agent-definition";
import { listed } from "./stage-models";
import { OWL_CHAIN, type Reading, type StageReads, type Workflow, bundleAgent, bundleFile, jsonIn, refuse, workflowForm } from "./workflow";
import { git } from "./worktree-git";

/** The folder of the records root that holds a repository's workflows, from the repository's top. */
export const WORKFLOWS_FOLDER = `${ROOT}/workflows`;

/** The grammar of a workflow's name: lower-case letters and digits in parts joined by single hyphens, matched whole. */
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

/**
 * The reads of a repository's workflow `name`: a document or an agent that
 * opens with `./` is the commit's file under the workflow's folder, held to
 * a plain file and to the bound, and named by its path from the repository's
 * top, an agent read as a definition (`agent-definition.ts`); any other is a
 * file of the bundle (`workflow.ts#bundleFile`, `workflow.ts#bundleAgent`). A
 * model is one of `MODEL_CHOICES`.
 */
function repositoryReads(name: string, held: ReadonlyMap<string, Held>): StageReads {
  const folder = workflowFolderOf(name);
  const own = (at: Reading, value: string, key: string): { path: string; text: string } => {
    const rest = value.slice(2);
    if (rest === "" || rest.split("/").includes("..")) refuse(at, key, `${JSON.stringify(value)} is no path inside the workflow's folder ${folder}`);
    const path = posix.join(folder, rest);
    const file = held.get(path);
    if (file === undefined || !file.plain) refuse(at, key, `the commit holds no plain file ${path}`);
    if (file.bytes > REPOSITORY_FILE_BYTES) refuse(at, key, pastBoundSays(file.bytes));
    return { path, text: file.text ?? "" };
  };
  return {
    agent: (at, value, key, pair) => {
      if (typeof value !== "string" || !value.startsWith("./")) return bundleAgent(at, value, key, pair);
      const { path, text } = own(at, value, key);
      const read = definitionOf(text, path, pair.role);
      if ("refusal" in read) refuse(at, key, read.refusal);
      return { path, name: pair.role, definition: read.body };
    },
    document: (at, value, key) => (typeof value !== "string" || !value.startsWith("./") ? { path: bundleFile(at, value, key) } : own(at, value, key)),
    model: (at, value, key) => {
      if (!isModelChoice(value)) refuse(at, key, `it names ${JSON.stringify(value)}, and a stage of a repository's workflow runs on ${listed(MODEL_CHOICES, "or")}`);
      return value;
    },
  };
}

/**
 * The repository's workflow `name` as `held` gives what a commit holds at
 * its file and under its folder, each by its path from the repository's
 * top, with the bundle at `bundleDir`. Null where `held` holds no file of
 * the name. It throws a `workflow.ts#WorkflowRefusal`, naming the file by its
 * path from the repository's top and the key, where the file is no plain
 * file, is past the bound or holds no JSON, and at each refusal of the form.
 */
export function repositoryWorkflowOf(name: string, held: ReadonlyMap<string, Held>, bundleDir: string): Workflow | null {
  const file = held.get(workflowFileOf(name));
  if (file === undefined) return null;
  const at: Reading = { what: "workflow file", file: workflowFileOf(name), bundleDir };
  if (!file.plain) refuse(at, "", "the commit holds it as no plain file");
  if (file.bytes > REPOSITORY_FILE_BYTES) refuse(at, "", pastBoundSays(file.bytes));
  return workflowForm(at, jsonIn(at, (file.text ?? "").replace(/^﻿/u, "")), name, repositoryReads(name, held));
}

/**
 * The sentence that refuses every stage of a work item whose commit holds
 * the file of the name `owl-chain`, or null where `held` holds nothing at
 * that file or under it.
 */
export function owlChainHeldSays(held: ReadonlyMap<string, Held>): string | null {
  const file = workflowFileOf(OWL_CHAIN);
  if (![...held.keys()].some((path) => path === file || path.startsWith(`${file}/`))) return null;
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

/**
 * What the commit holds at the file of `owl-chain`, and, where `name` is
 * another, at the file of `name` and under its folder: each by its path from
 * the repository's top. The text of the file of `name` is read where it is a
 * plain file within the bound, and so is the text of each document and each
 * agent definition of its folder that the file names by a path that opens
 * with `./`, so the form is
 * read with no read of git after this one. It throws git's words where git
 * cannot read the commit.
 */
export async function heldAt(worktree: string, commit: string, name: string): Promise<Map<string, Held>> {
  const paths = [workflowFileOf(OWL_CHAIN), ...(name === OWL_CHAIN ? [] : [workflowFileOf(name), `${workflowFolderOf(name)}/`])];
  const entries = treeEntries(await git(worktree, ["ls-tree", "-r", "-l", "-z", commit, "--", ...paths]));
  const readable = (entry: (typeof entries)[number]): boolean => PLAIN_MODES.includes(entry.mode) && entry.bytes <= REPOSITORY_FILE_BYTES;
  const text = (entry: (typeof entries)[number]): Promise<string> => git(worktree, ["cat-file", "blob", entry.object], REPOSITORY_FILE_BYTES + 1);
  const held = new Map(entries.map((entry) => [entry.path, { plain: PLAIN_MODES.includes(entry.mode), bytes: entry.bytes, text: null as string | null }]));
  const fileEntry = entries.find((entry) => entry.path === workflowFileOf(name) && name !== OWL_CHAIN);
  if (fileEntry === undefined || !readable(fileEntry)) return held;
  const fileText = await text(fileEntry);
  held.set(fileEntry.path, { plain: true, bytes: fileEntry.bytes, text: fileText });
  const named = new Set(ownPathsNamed(fileText).map((rest) => posix.join(workflowFolderOf(name), rest)));
  const documents = entries.filter((entry) => named.has(entry.path) && readable(entry));
  const texts = await Promise.all(documents.map(text));
  documents.forEach((entry, index) => held.set(entry.path, { plain: true, bytes: entry.bytes, text: texts[index] ?? "" }));
  return held;
}

/** Each path after `./` that a workflow file's text names as a stage's document or agent, where the text holds that much of the form: the form's reading refuses the rest. */
function ownPathsNamed(text: string): string[] {
  let json: unknown;
  try {
    json = JSON.parse(text.replace(/^﻿/u, ""));
  } catch {
    return [];
  }
  const stages = (json as { stages?: unknown } | null)?.stages;
  if (typeof stages !== "object" || stages === null) return [];
  const ownRest = (value: unknown): string[] => (typeof value === "string" && value.startsWith("./") && !value.slice(2).split("/").includes("..") ? [value.slice(2)] : []);
  return Object.values(stages).flatMap((stage: unknown) => {
    const { agent, documents } = (stage ?? {}) as { agent?: unknown; documents?: unknown };
    return [...ownRest(agent), ...(Array.isArray(documents) ? documents.flatMap(ownRest) : [])];
  });
}
