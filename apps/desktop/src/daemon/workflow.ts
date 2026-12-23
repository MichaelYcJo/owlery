// The form of a workflow as data, and the Owl Chain's reading of it from the
// role bundle: the workflow file `workflows/owl-chain.json`, which names one
// of the skeletons Owlery holds (`shared/protocol-skeletons.ts#SKELETONS`),
// the content of each of that skeleton's session stages and an inspector
// module, and the module's file `inspectors/owl-chain.json`, which
// names the checks Owlery runs before the inspection, the broad gate but where
// the base names the check on GitHub that runs it, the inspector's own stage
// and the record it answers with. A stage's content is the role it runs
// as, its agent's definition, the documents its launch carries after the two
// of every role, the provider, which is the adapter's name, and its model,
// where null is the CLI's own default. Each path is read from the bundle's
// root.
//
// A repository's own workflow file holds the same form, and
// `workflow-repository.ts` reads it at a commit through `workflowForm`, with
// the three rules where the sources differ: where a stage's agent and its
// documents are read from, and which models a stage may name (`StageReads`).
// A repository's own inspector module holds the module's form too, and
// `inspector-repository.ts` reads it at the same commit through
// `moduleForm`, with the same rules for the documents and the model, and
// carries its record's template
// in the inspection's launch (`Stage.template`). Which module a workflow
// file names is read by the source's `ModuleReads`. Every other rule of
// either form stands here once, for both sources.
//
// What stays code: each skeleton, which is an order
// (`chain/skeletons.ts#stepUnder`) and the pairs of the protocol it runs
// (`shared/protocol-skeletons.ts#SKELETONS`), and each pair's grant
// (`role-grants.ts`), which no file states or widens: a stage's agent is the
// bundle's definition of the stage's role, so a pane's subagent holds the
// tools that definition names, or, in a repository's own workflow, a
// definition of the workflow's own folder (`agent-definition.ts`), which
// states no tool, and whose stage is launched as the bundle's stage agent of
// its pair with the grant's tools (`adapters/claude-stage-agents.ts`). The
// inspection's agent is the bundle's definition of the inspector in every
// inspector module (`moduleForm`). `owl-chain` is the name of the workflow
// and of the module the bundle holds, and the Owl Chain's workflow names the
// Owl Chain's module. The bundle also holds the stage a release's settle runs
// as the settler, in a file of the stage's form (`SETTLE_STAGE_FILE`), which
// the reading of the bundle's workflow holds beside its skeleton's stages
// (`Workflow.settle`), since no work item's chain runs it.
//
// The daemon loads the Owl Chain's workflow at its start, so a file the
// loader refuses stops the start with the file and the key named, and again
// at each role launch, as it reads the bundle's documents again
// (`adapters/claude.ts`). The chain command reads the work item's workflow
// at each step, for the skeleton whose order owes the step and for the
// stage it hands (`workflow-choice.ts#workItemWorkflow`), and the build loads the built bundle's copy to name each stage's model in its
// agent's definition (`writeDefinitionModels`).
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join, normalize, sep } from "node:path";
import { BROAD_GATE } from "../shared/protocol-chain";
import { type RoleStage, type PairKey, SETTLER, pairKey } from "../shared/protocol-roles";
import { INSPECTION_PAIR, SKELETONS, SKELETON_NAMES, type SkeletonName, isSkeletonName } from "../shared/protocol-skeletons";
import { OWL_CHAIN } from "../shared/protocol-workflow-draft";
import { BROAD_GATE_NAME } from "./machine-turns";
import { CHECK_NAME } from "./record-blocks";
import { listedWords } from "./chain/says";

/** The name of the Owl Chain as a workflow and as an inspector module, which a verdict block's `workflow:` line names where the work item runs the Owl Chain and its `inspector:` line where the work item's workflow names the Owl Chain's module. The pull request check titles a block of this workflow by it (`pr-check/skills/code-review/scripts/chain_check.py#OWL_CHAIN`). */
export { OWL_CHAIN };

/** The providers a stage may name, by their adapter's name: the one adapter that launches a role. */
export const PROVIDERS = ["claude"] as const;

/** The keys of a stage, of a workflow file and of an inspector module, each of which the file holds, and no other. */
const STAGE_KEYS = ["role", "agent", "documents", "provider", "model"] as const;
const WORKFLOW_KEYS = ["workflow", "skeleton", "stages", "inspector"] as const;
const MODULE_KEYS = ["inspector", "checks", "stage", "record"] as const;

/** One stage as a launch reads it: the pair of the protocol it runs as, its agent's definition by its path in the bundle, or, for a definition of a repository's own workflow, by its path from the repository's top, and the agent's name that definition states, the documents its launch carries after the two of every role, each by its path in the bundle or, for a document of a repository's own workflow, by its path from the repository's top, its provider, and its model, null for the CLI's default. */
export interface Stage {
  pair: RoleStage;
  agent: string;
  agentName: string;
  /** The body of the definition of a repository's own workflow that `agent` names, as the commit the workflow was read at holds it, without its frontmatter. Absent where the agent is the bundle's. */
  definition?: string;
  documents: readonly string[];
  /** The text of each document of a repository's own workflow or inspector module, and of the template `template` names where it stands in the module's folder, by the path `documents` names a document by, as the commit the workflow was read at holds it. Absent where every document is the bundle's. */
  own?: ReadonlyMap<string, string>;
  /** The record template the inspection's launch carries whole after the documents, by the path a document is named by, which the inspector answers with in place of the template its definition names: the inspection's stage of a repository's own inspector module alone holds one. */
  template?: string;
  provider: (typeof PROVIDERS)[number];
  model: string | null;
}

/** A check an inspector module names: its name, and a command the repository's `config.json` names under the key `config`, `Broad gate` or an entry of `Heavy commands` (`gate-checks.ts#checkCommandOf`). */
export interface Check {
  name: string;
  command: { config: string };
}

/** The workflow and the inspector module it names as one reading: their names, the skeleton, a stage for each pair the skeleton runs, none for another pair, and the inspection's from the module, the module's checks and the template of the record its inspector answers with, by the path a document is named by. */
export interface Workflow {
  workflow: string;
  skeleton: SkeletonName;
  inspector: string;
  stages: Readonly<Partial<Record<PairKey, Stage>>>;
  checks: readonly Check[];
  record: string;
  /** The stage a release's settle runs as the settler (`shared/protocol-roles.ts#SETTLER`), which the reading of the role bundle's workflow holds alone (`loadWorkflow`), from the bundle's file `SETTLE_STAGE_FILE`: a settle runs for a repository and in no work item's chain, so no skeleton runs it and no workflow file names it, and it runs the bundle's stage whatever workflow the repository names. */
  settle?: Stage;
}

/** The file of the role bundle that holds the settle's stage, in the form of a workflow file's stage, by its path from the bundle's root. */
export const SETTLE_STAGE_FILE = "stages/settle.json";

/** The check of the repository's broad gate (`gate.ts`), which every inspector module names once and the Owl Chain's names alone. A run of it is a block of `trail/gate.md` with no `check:` line, which the pull request check reads. */
export const BROAD_GATE_CHECK: Check = { name: BROAD_GATE, command: { config: BROAD_GATE_NAME } };

/**
 * The refusal of a workflow, whose message is the whole sentence that names
 * the file and the key, or the choice, that does not read. `file` is the path
 * the sentence names the refused file by, and null where it names no file of
 * a form: a row or a key of a choice, a name with no file, and a commit that
 * holds a file of the name `owl-chain`. `key` is the key as the sentence
 * names it, the empty string for the file's top, and null where the sentence
 * names no key, as for a file that cannot be read or holds no JSON, and where
 * `file` is null.
 */
export class WorkflowRefusal extends Error {
  readonly file: string | null;
  readonly key: string | null;

  constructor(says: string, at: { file: string; key: string | null } | null = null) {
    super(says);
    this.file = at?.file ?? null;
    this.key = at?.key ?? null;
  }
}

/** A file being read: what it is, for the refusal's sentence, the path the sentence names it by, and the bundle its bundle's paths are read from. */
export interface Reading {
  what: "workflow file" | "inspector module" | "stage file";
  file: string;
  bundleDir: string;
}

/** Throws the refusal of a file at a key, the key written as its path of names and list positions joined by dots, or the file's top where it is empty. */
export function refuse(at: Reading, key: string, reason: string): never {
  throw new WorkflowRefusal(`The ${at.what} ${at.file} is refused at ${key === "" ? "its top" : `\`${key}\``}: ${reason}.`, { file: at.file, key });
}

const message = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The JSON a file's text holds. It throws the refusal where it holds none. */
export function jsonIn(at: Reading, text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw new WorkflowRefusal(`The ${at.what} ${at.file} holds no JSON: ${message(error)}.`, { file: at.file, key: null });
  }
}

/** The JSON a file of the bundle holds. It throws the refusal where the file cannot be read or holds no JSON. */
function jsonOf(at: Reading): unknown {
  let text: string;
  try {
    text = readFileSync(at.file, "utf8");
  } catch (error) {
    throw new WorkflowRefusal(`The ${at.what} ${at.file} cannot be read: ${message(error)}.`, { file: at.file, key: null });
  }
  return jsonIn(at, text);
}

/**
 * The object a key holds, which holds each of `keys` and no other. `missing`
 * and `unknown` give the reason a refusal says for a key it lacks and for a
 * key it holds that is none of them.
 */
function objectAt(at: Reading, value: unknown, key: string, keys: readonly string[], why: { missing: (name: string) => string; unknown: (name: string) => string }): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) refuse(at, key, "it holds no object");
  const object = value as Record<string, unknown>;
  const path = (name: string) => (key === "" ? name : `${key}.${name}`);
  for (const name of Object.keys(object)) if (!keys.includes(name)) refuse(at, path(name), why.unknown(name));
  for (const name of keys) if (!(name in object)) refuse(at, path(name), why.missing(name));
  return object;
}

/** The reasons of a form whose keys are fixed: a missing key is missing, and another key is no key of the form. */
const formOf = (form: string) => ({ missing: () => "it is missing", unknown: () => `it is no key of ${form}` });

/** Whether a path names a file that stands. */
function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

/** The path of a file of the bundle a key names, relative to the bundle's root and inside it, with no `..` part. */
export function bundleFile(at: Reading, value: unknown, key: string): string {
  if (typeof value !== "string" || value === "") refuse(at, key, "it names no path of the bundle");
  if (isAbsolute(value) || value.split("/").includes("..") || normalize(value).split(sep).includes("..")) refuse(at, key, `${JSON.stringify(value)} is no path inside the bundle`);
  if (!isFile(join(at.bundleDir, value))) refuse(at, key, `the bundle holds no file ${value}`);
  return value;
}

/** The frontmatter of a definition, the lines between a first line `---` and the next. */
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/u;

/** The agent a definition's frontmatter names on its line `name:`, as Claude Code names an agent of a plugin's `agents/`; null where it names none. */
function agentNameOf(text: string): string | null {
  const head = FRONTMATTER.exec(text)?.[1] ?? "";
  return /^name: *(\S+) *$/mu.exec(head)?.[1] ?? null;
}

/** The agent of a stage as a launch reads it: the path of its definition, the name the definition states, and the body of a definition of a repository's own workflow. */
export interface AgentRead {
  path: string;
  name: string;
  definition?: string;
}

/**
 * How a source of a workflow reads a stage's agent, its document and its
 * model, the three rules where the Owl Chain's file and a repository's
 * differ. `agent` gives the definition a stage runs as `pair`; `document`
 * gives the path a launch names the document by, with its text where the
 * document is no file of the bundle; `model` gives the model a stage names.
 * Each throws the refusal at the key it is given.
 */
export interface StageReads {
  agent(at: Reading, value: unknown, key: string, pair: RoleStage): AgentRead;
  document(at: Reading, value: unknown, key: string): { path: string; text?: string };
  model(at: Reading, value: unknown, key: string): string | null;
}

/**
 * The bundle's definition a stage's `agent` names, at `key`, for a stage that
 * runs as `pair`: a definition of the bundle's `agents/` whose frontmatter
 * names the stage's role, since the definition names the tools a pane's
 * subagent holds, so a stage runs as its role's alone and no file widens the
 * stage's grant.
 */
export function bundleAgent(at: Reading, value: unknown, key: string, pair: RoleStage): AgentRead {
  const agent = bundleFile(at, value, key);
  if (!/^agents\/[^/]+\.md$/u.test(agent)) refuse(at, key, `${agent} is no definition of the bundle's agents/, where Claude Code finds a plugin's agents`);
  const name = agentNameOf(readFileSync(join(at.bundleDir, agent), "utf8"));
  if (name === null) refuse(at, key, `${agent} is no agent's definition, since its frontmatter names no agent on a line \`name:\``);
  if (name !== pair.role) refuse(at, key, `${agent} is the definition of the ${name}, and the stage ${pair.stage} runs as the ${pair.role}, whose definition names the tools of its grant`);
  return { path: agent, name };
}

/** The Owl Chain's reads: an agent and a document are files of the bundle, and a model is a name with no white space, or null for the CLI's default. */
const BUNDLE_READS: StageReads = {
  agent: bundleAgent,
  document: (at, value, key) => ({ path: bundleFile(at, value, key) }),
  model: (at, value, key) => {
    // A model reaches a role session as one argument and a definition's frontmatter as one line, so it holds no white space.
    if (value !== null && (typeof value !== "string" || !/^\S+$/u.test(value))) refuse(at, key, "it is neither a model's name with no white space nor null");
    return value as string | null;
  },
};

/** A stage of the file at a key, which `runner`, as a refusal names what runs the stage, such as "the skeleton rounds-then-inspection", runs as `pair`, its agent, its documents and its model read by `reads`. */
function stageAt(at: Reading, value: unknown, key: string, pair: RoleStage, reads: StageReads, runner: string): Stage {
  const stage = objectAt(at, value, key, STAGE_KEYS, formOf("a stage"));
  const sub = (name: string): string => (key === "" ? name : `${key}.${name}`);
  if (stage.role !== pair.role) refuse(at, sub("role"), `it names ${JSON.stringify(stage.role)}, and ${runner} runs the stage ${pair.stage} as the ${pair.role}`);
  const { path: agent, name: agentName, definition } = reads.agent(at, stage.agent, sub("agent"), pair);
  if (!Array.isArray(stage.documents)) refuse(at, sub("documents"), "it holds no list of the bundle's documents");
  const read = (stage.documents as unknown[]).map((document, index) => reads.document(at, document, sub(`documents.${String(index)}`)));
  const provider = PROVIDERS.find((name) => name === stage.provider);
  if (provider === undefined) refuse(at, sub("provider"), `it names ${JSON.stringify(stage.provider)}, and the one provider of this version is ${PROVIDERS.join(", ")}`);
  const model = reads.model(at, stage.model, sub("model"));
  const own = new Map(read.flatMap(({ path, text }) => (text === undefined ? [] : [[path, text] as const])));
  return { pair, agent, agentName, ...(definition === undefined ? {} : { definition }), documents: read.map(({ path }) => path), ...(own.size === 0 ? {} : { own }), provider, model };
}

/**
 * The checks an inspector module's `checks` holds, `value`, in the order
 * they run: a list of one check or more, each an object of the keys `name`
 * and `command` alone, whose `name` holds to `CHECK_NAME` and whose
 * `command` holds the key `config` alone, a text that is not empty. No two
 * checks share a name or a `config`, and the list holds the broad gate's
 * check (`BROAD_GATE_CHECK`) once: its run is owed whatever the module
 * names, by Owlery or by the check on GitHub that the base names in `Test
 * runner`, and no other check is named `broad gate` or
 * has the `config` `Broad gate`. It throws the refusal at the key of the
 * first defect, the checks read in the list's order and each check's keys
 * in the order above.
 */
export function checksForm(at: Reading, value: unknown): Check[] {
  if (!Array.isArray(value) || value.length === 0) refuse(at, "checks", "it holds no list of one check or more, in the order they run");
  const checks: Check[] = [];
  for (const [index, each] of (value as unknown[]).entries()) {
    const key = `checks.${String(index)}`;
    const check = objectAt(at, each, key, ["name", "command"], formOf("a check"));
    const { name } = check;
    if (typeof name !== "string" || !new RegExp(`^${CHECK_NAME}$`, "u").test(name)) refuse(at, `${key}.name`, `it names ${JSON.stringify(name)}, and a check's name is lower-case letters and digits in parts joined by single spaces or single hyphens`);
    if (checks.some((earlier) => earlier.name === name)) refuse(at, `${key}.name`, `another check of the list is named "${name}", and each check's name is its own`);
    const { config } = objectAt(at, check.command, `${key}.command`, ["config"], formOf("a check's command"));
    if (typeof config !== "string" || config.trim() === "") refuse(at, `${key}.command.config`, "it names no key of config.json, as a text that is not empty");
    if (checks.some((earlier) => earlier.command.config === config)) refuse(at, `${key}.command.config`, `another check of the list runs "${config}", and each check runs a command of its own`);
    if (name === BROAD_GATE_CHECK.name && config !== BROAD_GATE_NAME) refuse(at, `${key}.command.config`, `it names "${config}", and the check "${BROAD_GATE_CHECK.name}" runs the command config.json names under "${BROAD_GATE_NAME}"`);
    if (config === BROAD_GATE_NAME && name !== BROAD_GATE_CHECK.name) refuse(at, `${key}.name`, `it names "${name}", and the check that runs "${BROAD_GATE_NAME}" is named "${BROAD_GATE_CHECK.name}"`);
    checks.push({ name, command: { config } });
  }
  if (!checks.some(({ name }) => name === BROAD_GATE_CHECK.name)) refuse(at, "checks", `it holds no check { "name": "${BROAD_GATE_CHECK.name}", "command": { "config": "${BROAD_GATE_NAME}" } }, the broad gate, whose run is owed whatever the module names`);
  return checks;
}

/** An inspector module as one reading: its name, its checks, the inspector's stage and the template of the record it answers with, by the path a document is named by. */
export interface Module {
  inspector: string;
  checks: readonly Check[];
  stage: Stage;
  record: string;
}

/**
 * The module `name` from the JSON its file holds, read for a workflow of the
 * skeleton `skeleton`, as `at` names the
 * file, its stage's documents and model and its record by `reads`, the record
 * read as a document is, and its stage's agent as the bundle's definition of
 * the inspector (`bundleAgent`) whatever `reads` reads an agent as. Where `carries` is true, as it is for a repository's
 * own module, the inspection's stage carries the record's template whole
 * (`Stage.template`), with its text where `reads` gave one. It throws a
 * `WorkflowRefusal`, naming the file and the key, where the file names
 * another module, checks that do not hold to their form (`checksForm`), a
 * stage of another role or agent, or a key or a value the form does not
 * hold.
 */
export function moduleForm(at: Reading, json: unknown, name: string, reads: StageReads, carries: boolean, skeleton: SkeletonName): Module {
  const top = objectAt(at, json, "", MODULE_KEYS, formOf("an inspector module"));
  if (top.inspector !== name) refuse(at, "inspector", `it names ${JSON.stringify(top.inspector)}, where the file is the module ${name}`);
  const checks = checksForm(at, top.checks);
  // The inspection's agent is the bundle's definition of the inspector under every module, so no definition of a module's folder runs the inspection.
  const stage = stageAt(at, top.stage, "stage", INSPECTION_PAIR, { ...reads, agent: bundleAgent }, `the skeleton ${skeleton}`);
  const record = reads.document(at, top.record, "record");
  if (!carries) return { inspector: name, checks, stage, record: record.path };
  const own = new Map(stage.own ?? []);
  if (record.text !== undefined) own.set(record.path, record.text);
  return { inspector: name, checks, stage: { ...stage, ...(own.size === 0 ? {} : { own }), template: record.path }, record: record.path };
}

/** The Owl Chain's inspector module, `inspectors/<OWL_CHAIN>.json` of the bundle at `bundleDir`, read for a workflow of the skeleton `skeleton`, whose launch carries no template: the inspector's definition names its own. Its checks are the broad gate's alone, so a repository on the Owl Chain runs the one check its `config.json` names under `Broad gate`. */
function owlChainModule(bundleDir: string, skeleton: SkeletonName): Module {
  const at: Reading = { what: "inspector module", file: join(bundleDir, "inspectors", `${OWL_CHAIN}.json`), bundleDir };
  const module = moduleForm(at, jsonOf(at), OWL_CHAIN, BUNDLE_READS, false, skeleton);
  if (module.checks.length !== 1) refuse(at, "checks", `the Owl Chain's module runs the broad gate alone, so the list holds { "name": "${BROAD_GATE_CHECK.name}", "command": { "config": "${BROAD_GATE_NAME}" } } and no other check`);
  return module;
}

/** How a source of a workflow reads the module the workflow file's `inspector` holds, `value`, for a workflow of the skeleton `skeleton`: the module, or the refusal at the key `inspector` of the file `at` names. */
export type ModuleReads = (at: Reading, value: unknown, skeleton: SkeletonName) => Module;

/** The Owl Chain's read of a workflow's module: the bundle's module `owl-chain`, and no other. A repository's workflow that names `owl-chain` reads it the same way. */
export const BUNDLE_MODULES: ModuleReads = (at, value, skeleton) => {
  const module = join("inspectors", `${OWL_CHAIN}.json`);
  if (value !== OWL_CHAIN) refuse(at, "inspector", `it names ${JSON.stringify(value)}, and the one inspector module the Owl Chain's workflow names is ${OWL_CHAIN}, in ${module}`);
  if (!isFile(join(at.bundleDir, module))) refuse(at, "inspector", `it names "${OWL_CHAIN}", and the bundle holds no module ${module}`);
  return owlChainModule(at.bundleDir, skeleton);
};

/**
 * The workflow `name` from the JSON its file holds, read as `at` names the
 * file, each stage's documents and model by `reads`, and the inspector module
 * its `inspector` names by `modules`, read for the file's skeleton. It
 * throws a `WorkflowRefusal`, naming the file and the key, where the file
 * names another workflow, a skeleton none of `SKELETONS`, a stage the
 * skeleton does not hold or lacks one it holds, a role other than the one
 * the skeleton runs a stage as, or a key or a value the form does not hold,
 * and each refusal `modules` throws of the module.
 */
export function workflowForm(at: Reading, json: unknown, name: string, reads: StageReads, modules: ModuleReads): Workflow {
  const top = objectAt(at, json, "", WORKFLOW_KEYS, formOf("a workflow file"));
  if (top.workflow !== name) refuse(at, "workflow", `it names ${JSON.stringify(top.workflow)}, where the file is the workflow ${name}`);
  const skeleton = top.skeleton;
  if (!isSkeletonName(skeleton)) refuse(at, "skeleton", `it names ${JSON.stringify(skeleton)}, and the skeletons of this version are ${listedWords(SKELETON_NAMES)}`);
  const pairs = SKELETONS[skeleton].stages;
  const kinds = pairs.map(({ stage }) => stage);
  const stages = objectAt(at, top.stages, "stages", kinds, { missing: (kind) => `it is missing, and the skeleton ${skeleton} holds the stage ${kind}`, unknown: (kind) => `the skeleton ${skeleton} holds no stage ${kind}` });
  const read = pairs.map((pair) => stageAt(at, stages[pair.stage], `stages.${pair.stage}`, pair, reads, `the skeleton ${skeleton}`));
  const { inspector, checks, stage, record } = modules(at, top.inspector, skeleton);
  const byPair = Object.fromEntries([...read, stage].map((each) => [pairKey(each.pair), each])) as Partial<Record<PairKey, Stage>>;
  return { workflow: name, skeleton, inspector, stages: byPair, checks, record };
}

/**
 * The Owl Chain's workflow, read from the bundle at `bundleDir`: its file
 * and the inspector module it names (`workflowForm`, `BUNDLE_MODULES`). It
 * throws a `WorkflowRefusal`, naming the file, where a file cannot be read or
 * holds no JSON, and each refusal of the form.
 */
export function loadWorkflow(bundleDir: string): Workflow {
  const at: Reading = { what: "workflow file", file: join(bundleDir, "workflows", `${OWL_CHAIN}.json`), bundleDir };
  return { ...workflowForm(at, jsonOf(at), OWL_CHAIN, BUNDLE_READS, BUNDLE_MODULES), settle: settleStage(bundleDir) };
}

/**
 * The settle's stage of the bundle at `bundleDir`, read from its file
 * `SETTLE_STAGE_FILE` as a stage of a workflow file is read, its agent the
 * bundle's definition of the settler. It throws a `WorkflowRefusal`, naming
 * the file and the key, where the file cannot be read, holds no JSON or
 * does not hold to a stage's form.
 */
function settleStage(bundleDir: string): Stage {
  const at: Reading = { what: "stage file", file: join(bundleDir, SETTLE_STAGE_FILE), bundleDir };
  return stageAt(at, jsonOf(at), "", SETTLER, BUNDLE_READS, "the role bundle");
}

/** Whether a workflow's skeleton runs a pair of the protocol, so the workflow holds a stage for it. */
export function holdsStage(workflow: Pick<Workflow, "stages">, pair: RoleStage): boolean {
  return workflow.stages[pairKey(pair)] !== undefined;
}

/** The stage of a workflow that runs as a pair of the protocol: the settle's of the role bundle for the settler (`Workflow.settle`), and the stage the skeleton runs for each other pair. It throws where the workflow's skeleton runs no such stage (`holdsStage`), which no step a skeleton owes asks for, and for the settler where the workflow is no reading of the role bundle's. */
export function stageFor(workflow: Workflow, pair: RoleStage): Stage {
  if (pair.stage === SETTLER.stage) {
    if (workflow.settle === undefined) throw new Error(`The workflow ${workflow.workflow} holds no stage ${pair.stage}: a release's settle runs the role bundle's own.`);
    return workflow.settle;
  }
  const stage = workflow.stages[pairKey(pair)];
  if (stage === undefined) throw new Error(`The workflow ${workflow.workflow} runs the skeleton ${workflow.skeleton}, which holds no stage ${pair.stage}.`);
  return stage;
}

/**
 * A definition's text with its stage's model as the last line of its
 * frontmatter. It throws, naming the definition by `agent`, where the text
 * opens with no frontmatter, and where the frontmatter names a model of its
 * own, since a stage's model stands in its workflow's file or its module's
 * alone.
 */
export function withModel(text: string, model: string, agent: string): string {
  const head = FRONTMATTER.exec(text);
  if (head === null) throw new Error(`The agent definition ${agent} opens with no frontmatter, so the build has nowhere to write its stage's model.`);
  if (/^model:/mu.test(head[1] ?? "")) throw new Error(`The agent definition ${agent} names a model of its own, and a stage's model stands in its workflow's file or its inspector module's alone.`);
  return `---\n${head[1] ?? ""}\nmodel: ${model}\n---\n${text.slice(head[0].length)}`;
}

/**
 * The build's step for a pane's subagent: in the bundle at `bundleDir`, the
 * built copy, it writes into the definition of each stage that names a model,
 * the settle's among them (`Workflow.settle`), that model (`withModel`), so a pane's session that starts the stage's
 * subagent with no model still runs it on the stage's. A role session of the
 * daemon is given the model on its command line as well. A definition that
 * two stages share, as the crafter's build and fix pass share theirs, is
 * written once, and the build refuses stages that share a definition and
 * name two models, a model and null among them, since a subagent started
 * from the definition runs on the one model it names. It loads the
 * workflow from that bundle first, so a file the loader refuses stops the
 * build, checks every shared definition before it writes one, and gives
 * the definitions it wrote, by their paths in the bundle.
 */
export function writeDefinitionModels(bundleDir: string): string[] {
  const workflow = loadWorkflow(bundleDir);
  const byAgent = new Map<string, Stage>();
  for (const stage of [...Object.values(workflow.stages), workflow.settle].filter((each) => each !== undefined)) {
    const first = byAgent.get(stage.agent);
    if (first === undefined) byAgent.set(stage.agent, stage);
    else if (first.model !== stage.model) throw new Error(`The stages ${first.pair.stage} and ${stage.pair.stage} share the agent definition ${stage.agent} and name ${modelsSaid(first.model, stage.model)}: a pane's subagent runs on the one model its definition names, so stages that share a definition name one model.`);
  }
  const written: string[] = [];
  for (const stage of byAgent.values()) {
    if (stage.model === null) continue;
    const file = join(bundleDir, stage.agent);
    writeFileSync(file, withModel(readFileSync(file, "utf8"), stage.model, stage.agent));
    written.push(stage.agent);
  }
  return written;
}

/** Two models that stages sharing a definition name, as the build's refusal says them: "the models opus and sonnet", or "the CLI's default" for null. */
function modelsSaid(first: string | null, second: string | null): string {
  if (first !== null && second !== null) return `the models ${first} and ${second}`;
  const said = (model: string | null): string => (model === null ? "the CLI's default" : `the model ${model}`);
  return `${said(first)} and ${said(second)}`;
}
