// layer: logic
// The Owl Chain as data: the role bundle's workflow file and inspector
// module, which the daemon and the chain command read each stage's content
// from, the stages of each skeleton a file names, the loader's refusal of a
// file that does not hold to its skeleton or to the form, and the build's
// step that names a stage's model in its agent's definition. Each case that
// changes a file changes a copy of the bundle in a temporary folder.
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ROLE_STAGES, SETTLER } from "../src/shared/protocol-roles";
import { OWL_CHAIN_SKELETON as SKELETON } from "../src/shared/protocol-skeletons";
import { OWL_CHAIN, checksForm, holdsStage, loadWorkflow, stageFor, withModel, writeDefinitionModels } from "../src/daemon/workflow";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
const WORKFLOW = join("workflows", "owl-chain.json");
const MODULE = join("inspectors", "owl-chain.json");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A copy of the tree's role bundle in a temporary folder of the case's own. */
function bundleCopy(): string {
  const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-workflow-")));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const bundle = join(folder, "bundle");
  cpSync(BUNDLE, bundle, { recursive: true });
  return bundle;
}

/** Rewrites one of a bundle's two files as `change` returns it, given the file as JSON. */
function rewrite(bundle: string, file: string, change: (json: Record<string, unknown>) => unknown): void {
  const json = JSON.parse(readFileSync(join(bundle, file), "utf8")) as Record<string, unknown>;
  writeFileSync(join(bundle, file), `${JSON.stringify(change(json), null, 2)}\n`);
}

/** A copy of a stage's JSON with `changed` laid over it. */
const stage = (json: Record<string, unknown>, kind: string, changed: object): Record<string, unknown> => ({ ...json, stages: { ...(json.stages as object), [kind]: { ...((json.stages as Record<string, object>)[kind] ?? {}), ...changed } } });

describe("the Owl Chain's workflow", () => {
  it("reads from the bundle's two files and its settle's stage each pair of the protocol as a stage: its agent's definition and the agent's name, the documents its launch carries after the two of every role, its provider, and its model, every stage on opus, the shipped default (scenario 1); and the module's one check and record", () => {
    const workflow = loadWorkflow(BUNDLE);
    expect([workflow.workflow, workflow.skeleton, workflow.inspector]).toEqual([OWL_CHAIN, SKELETON, OWL_CHAIN]);
    expect([OWL_CHAIN, SKELETON]).toEqual(["owl-chain", "rounds-then-inspection"]);
    expect(ROLE_STAGES.map((pair) => stageFor(workflow, pair))).toEqual([
      { pair: { role: "framer", stage: "frame" }, agent: "agents/framer.md", agentName: "framer", documents: ["skills/implement/SKILL.md", "skills/implement/framing.md", "docs/forms/the-rule-changes.md"], provider: "claude", model: "opus" },
      // The crafter's build is a stage of its own, apart from its fix pass: the same definition, with no document where the fix pass has its own (scenario 1 of #54; S1 and S2 of #1791).
      { pair: { role: "crafter", stage: "build" }, agent: "agents/crafter.md", agentName: "crafter", documents: [], provider: "claude", model: "opus" },
      { pair: { role: "proofer", stage: "round" }, agent: "agents/proofer.md", agentName: "proofer", documents: ["skills/code-review/SKILL.md"], provider: "claude", model: "opus" },
      { pair: { role: "crafter", stage: "fix-pass" }, agent: "agents/crafter.md", agentName: "crafter", documents: ["skills/implement/fix-pass.md"], provider: "claude", model: "opus" },
      { pair: { role: "inspector", stage: "inspection" }, agent: "agents/inspector.md", agentName: "inspector", documents: [], provider: "claude", model: "opus" },
      { pair: { role: "orchestrator", stage: "judgment" }, agent: "agents/orchestrator.md", agentName: "orchestrator", documents: ["docs/forms/the-round-record.md"], provider: "claude", model: "opus" },
      // The settle's stage stands in a file of its own, and no skeleton runs it (#1633, H1).
      { pair: { role: "settler", stage: "settle" }, agent: "agents/settler.md", agentName: "settler", documents: ["docs/forms/the-rule-changes.md", "skills/implement/SKILL.md"], provider: "claude", model: "opus" },
    ]);
    expect(ROLE_STAGES.filter((pair) => holdsStage(workflow, pair)).map(({ stage }) => stage)).toEqual(["frame", "build", "round", "fix-pass", "inspection", "judgment"]);
    expect(workflow.checks).toEqual([{ name: "broad gate", command: { config: "Broad gate" } }]);
    expect(workflow.record).toBe("templates/records/sdd-inspection.md");
  });

  it("refuses a workflow file that names a stage its skeleton does not hold, lacks one it holds, or names another skeleton or another inspector module, naming the file and the key", () => {
    const file = (bundle: string) => join(bundle, WORKFLOW);
    const cases: [(json: Record<string, unknown>) => unknown, (bundle: string) => string][] = [
      [(json) => ({ ...json, stages: { ...(json.stages as object), review: (json.stages as Record<string, unknown>).round } }), (b) => `The workflow file ${file(b)} is refused at \`stages.review\`: the skeleton ${SKELETON} holds no stage review.`],
      ...["frame", "build", "judgment"].map((kind): [(json: Record<string, unknown>) => unknown, (bundle: string) => string] => [(json) => ({ ...json, stages: Object.fromEntries(Object.entries(json.stages as object).filter(([key]) => key !== kind)) }), (b) => `The workflow file ${file(b)} is refused at \`stages.${kind}\`: it is missing, and the skeleton ${SKELETON} holds the stage ${kind}.`]),
      [(json) => ({ ...json, skeleton: "rounds-alone" }), (b) => `The workflow file ${file(b)} is refused at \`skeleton\`: it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone.`],
      [(json) => ({ ...json, inspector: "another" }), (b) => `The workflow file ${file(b)} is refused at \`inspector\`: it names "another", and the one inspector module the Owl Chain's workflow names is ${OWL_CHAIN}, in ${MODULE}.`],
      [(json) => ({ ...json, workflow: "another" }), (b) => `The workflow file ${file(b)} is refused at \`workflow\`: it names "another", where the file is the workflow ${OWL_CHAIN}.`],
    ];
    for (const [change, says] of cases) {
      const bundle = bundleCopy();
      rewrite(bundle, WORKFLOW, change);
      expect(() => loadWorkflow(bundle)).toThrow(says(bundle));
    }
  });

  it("reads a file whose skeleton is `inspection-alone` as the stages frame, build and judgment, run as the framer, the crafter and the orchestrator, and the inspection, with no stage of a round or a fix pass; and refuses under it a stage `round` or `fix-pass`, a missing frame, build or judgment, and a role other than the skeleton's, naming the file and the key (acceptance row 3)", () => {
    const file = (bundle: string) => join(bundle, WORKFLOW);
    const alone = (json: Record<string, unknown>): Record<string, unknown> => ({ ...json, skeleton: "inspection-alone", stages: Object.fromEntries(Object.entries(json.stages as object).filter(([kind]) => kind !== "round" && kind !== "fix-pass")) });
    const bundle = bundleCopy();
    rewrite(bundle, WORKFLOW, alone);
    const workflow = loadWorkflow(bundle);
    const owlChain = loadWorkflow(BUNDLE);
    expect(workflow.skeleton).toBe("inspection-alone");
    expect(ROLE_STAGES.filter((pair) => holdsStage(workflow, pair))).toEqual([
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "inspector", stage: "inspection" },
      { role: "orchestrator", stage: "judgment" },
    ]);
    for (const pair of ROLE_STAGES.filter((each) => holdsStage(workflow, each))) expect(stageFor(workflow, pair), pair.stage).toEqual(stageFor(owlChain, pair));
    expect(() => stageFor(workflow, { role: "proofer", stage: "round" })).toThrow(`The workflow ${OWL_CHAIN} runs the skeleton inspection-alone, which holds no stage round.`);
    const owlStages = (JSON.parse(readFileSync(join(BUNDLE, WORKFLOW), "utf8")) as { stages: Record<string, unknown> }).stages;
    const cases: [(json: Record<string, unknown>) => unknown, (bundle: string) => string][] = [
      ...["round", "fix-pass"].map((kind): [(json: Record<string, unknown>) => unknown, (bundle: string) => string] => [(json) => { const made = alone(json); return { ...made, stages: { ...(made.stages as object), [kind]: owlStages[kind] } }; }, (b) => `The workflow file ${file(b)} is refused at \`stages.${kind}\`: the skeleton inspection-alone holds no stage ${kind}.`]),
      ...["frame", "build", "judgment"].map((kind): [(json: Record<string, unknown>) => unknown, (bundle: string) => string] => [(json) => { const made = alone(json); return { ...made, stages: Object.fromEntries(Object.entries(made.stages as object).filter(([key]) => key !== kind)) }; }, (b) => `The workflow file ${file(b)} is refused at \`stages.${kind}\`: it is missing, and the skeleton inspection-alone holds the stage ${kind}.`]),
      [(json) => stage(alone(json), "judgment", { role: "proofer" }), (b) => `The workflow file ${file(b)} is refused at \`stages.judgment.role\`: it names "proofer", and the skeleton inspection-alone runs the stage judgment as the orchestrator.`],
    ];
    for (const [change, says] of cases) {
      const refused = bundleCopy();
      rewrite(refused, WORKFLOW, change);
      expect(() => loadWorkflow(refused)).toThrow(says(refused));
    }
  });

  it("refuses a stage that does not hold to the form, naming the file and the key: a key it does not know or lacks, a role other than the one the skeleton runs the stage as, a path outside the bundle, with a `..` part or of a file it does not hold, an agent whose definition names no agent or another role's, another provider, and a model that is neither a name nor null", () => {
    const file = (bundle: string) => join(bundle, WORKFLOW);
    const cases: [(json: Record<string, unknown>) => unknown, (bundle: string) => string][] = [
      [(json) => stage(json, "round", { modle: "opus" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.modle\`: it is no key of a stage.`],
      [(json) => ({ ...json, stages: { ...(json.stages as object), round: { role: "proofer", agent: "agents/proofer.md", documents: [], provider: "claude" } } }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.model\`: it is missing.`],
      [(json) => stage(json, "round", { role: "crafter" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.role\`: it names "crafter", and the skeleton ${SKELETON} runs the stage round as the proofer.`],
      [(json) => stage(json, "round", { agent: "../agents/proofer.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.agent\`: "../agents/proofer.md" is no path inside the bundle.`],
      [(json) => stage(json, "round", { agent: "/agents/proofer.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.agent\`: "/agents/proofer.md" is no path inside the bundle.`],
      // A `..` part is refused where the path it makes stays inside the bundle too, as in a repository's workflow file (H2 of #347).
      [(json) => stage(json, "round", { documents: ["skills/../skills/code-review/SKILL.md"] }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.documents.0\`: "skills/../skills/code-review/SKILL.md" is no path inside the bundle.`],
      // The definition names the tools a pane's subagent holds, so a stage's agent is its role's definition (acceptance row 6 of #347).
      [(json) => stage(json, "round", { agent: "agents/crafter.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.agent\`: agents/crafter.md is the definition of the crafter, and the stage round runs as the proofer, whose definition names the tools of its grant.`],
      [(json) => stage(json, "fix-pass", { documents: ["skills/implement/SKILL.md", "skills/implement/gone.md"] }), (b) => `The workflow file ${file(b)} is refused at \`stages.fix-pass.documents.1\`: the bundle holds no file skills/implement/gone.md.`],
      [(json) => stage(json, "fix-pass", { documents: "skills/implement/SKILL.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.fix-pass.documents\`: it holds no list of the bundle's documents.`],
      [(json) => stage(json, "judgment", { agent: "skills/core/SKILL.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.judgment.agent\`: skills/core/SKILL.md is no definition of the bundle's agents/, where Claude Code finds a plugin's agents.`],
      [(json) => stage(json, "judgment", { agent: "agents/README.md" }), (b) => `The workflow file ${file(b)} is refused at \`stages.judgment.agent\`: agents/README.md is no agent's definition, since its frontmatter names no agent on a line \`name:\`.`],
      [(json) => stage(json, "round", { provider: "codex" }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.provider\`: it names "codex", and the one provider of this version is claude.`],
      ...[3, "", "two words", "opus\nname: x"].map((model): [(json: Record<string, unknown>) => unknown, (bundle: string) => string] => [(json) => stage(json, "round", { model }), (b) => `The workflow file ${file(b)} is refused at \`stages.round.model\`: it is neither a model's name with no white space nor null.`]),
      [(json) => ({ ...json, stages: { ...(json.stages as object), round: ["proofer"] } }), (b) => `The workflow file ${file(b)} is refused at \`stages.round\`: it holds no object.`],
      [() => ["owl-chain"], (b) => `The workflow file ${file(b)} is refused at its top: it holds no object.`],
    ];
    for (const [change, says] of cases) {
      const bundle = bundleCopy();
      // A file under agents/ whose frontmatter names no agent.
      writeFileSync(join(bundle, "agents", "README.md"), "---\ndescription: no agent\n---\n\n# Not a definition\n");
      rewrite(bundle, WORKFLOW, change);
      expect(() => loadWorkflow(bundle)).toThrow(says(bundle));
    }
  });

  it("refuses an inspector module that does not hold to the form, naming the file and the key: another name, checks that do not hold to their form, a second check in the Owl Chain's module, a stage of another role, a record the bundle does not hold, and a module that does not stand (H1 of #768)", () => {
    const file = (bundle: string) => join(bundle, MODULE);
    const cases: [(json: Record<string, unknown>) => unknown, (bundle: string) => string][] = [
      [(json) => ({ ...json, inspector: "another" }), (b) => `The inspector module ${file(b)} is refused at \`inspector\`: it names "another", where the file is the module ${OWL_CHAIN}.`],
      [(json) => ({ ...json, checks: [] }), (b) => `The inspector module ${file(b)} is refused at \`checks\`: it holds no list of one check or more, in the order they run.`],
      [(json) => ({ ...json, checks: [{ name: "lint", command: { config: "lint" } }] }), (b) => `The inspector module ${file(b)} is refused at \`checks\`: it holds no check { "name": "broad gate", "command": { "config": "Broad gate" } }, the broad gate, whose run is owed whatever the module names.`],
      // A repository's own module may name more checks, and the Owl Chain's runs the broad gate alone.
      [(json) => ({ ...json, checks: [{ name: "lint", command: { config: "lint" } }, { name: "broad gate", command: { config: "Broad gate" } }] }), (b) => `The inspector module ${file(b)} is refused at \`checks\`: the Owl Chain's module runs the broad gate alone, so the list holds { "name": "broad gate", "command": { "config": "Broad gate" } } and no other check.`],
      [(json) => ({ ...json, stage: { ...(json.stage as object), role: "proofer" } }), (b) => `The inspector module ${file(b)} is refused at \`stage.role\`: it names "proofer", and the skeleton ${SKELETON} runs the stage inspection as the inspector.`],
      [(json) => ({ ...json, stage: { ...(json.stage as object), model: null, extra: true } }), (b) => `The inspector module ${file(b)} is refused at \`stage.extra\`: it is no key of a stage.`],
      [(json) => ({ ...json, record: "templates/records/sdd-guarantee.md" }), (b) => `The inspector module ${file(b)} is refused at \`record\`: the bundle holds no file templates/records/sdd-guarantee.md.`],
      [(json) => ({ ...json, record: 3 }), (b) => `The inspector module ${file(b)} is refused at \`record\`: it names no path of the bundle.`],
      [(json) => ({ ...json, inspectors: "owl-chain" }), (b) => `The inspector module ${file(b)} is refused at \`inspectors\`: it is no key of an inspector module.`],
    ];
    for (const [change, says] of cases) {
      const bundle = bundleCopy();
      rewrite(bundle, MODULE, change);
      expect(() => loadWorkflow(bundle)).toThrow(says(bundle));
    }
    const bundle = bundleCopy();
    rmSync(join(bundle, MODULE));
    expect(() => loadWorkflow(bundle)).toThrow(`The workflow file ${join(bundle, WORKFLOW)} is refused at \`inspector\`: it names "${OWL_CHAIN}", and the bundle holds no module ${MODULE}.`);
  });

  it("reads an inspector module's checks in their order, and refuses each that does not hold to the form at the key of its first defect, naming the file (H1 and acceptance row 5 of #768)", () => {
    const at = { what: "inspector module", file: "agentory/inspectors/m.json", bundleDir: "" } as const;
    const broad = { name: "broad gate", command: { config: "Broad gate" } };
    const lint = { name: "lint", command: { config: "lint" } };
    expect(checksForm(at, [lint, broad])).toEqual([lint, broad]);
    expect(checksForm(at, [broad, { name: "type-check 2", command: { config: "types" } }])).toEqual([broad, { name: "type-check 2", command: { config: "types" } }]);
    expect(checksForm(at, [broad])).toEqual([broad]);
    const refusedAt = (key: string, reason: string): string => `The inspector module agentory/inspectors/m.json is refused at \`${key}\`: ${reason}.`;
    const cases: [unknown, string][] = [
      [{ name: "broad gate" }, refusedAt("checks", "it holds no list of one check or more, in the order they run")],
      [[], refusedAt("checks", "it holds no list of one check or more, in the order they run")],
      [["lint", broad], refusedAt("checks.0", "it holds no object")],
      [[{ command: { config: "lint" } }, broad], refusedAt("checks.0.name", "it is missing")],
      [[{ name: "lint" }, broad], refusedAt("checks.0.command", "it is missing")],
      [[{ ...lint, run: "eslint ." }, broad], refusedAt("checks.0.run", "it is no key of a check")],
      ...["Lint", "lint  fast", "lint-", "-lint", "lint_fast", "lint\nfast", "", 3].map((name): [unknown, string] => [[{ name, command: { config: "lint" } }, broad], refusedAt("checks.0.name", `it names ${JSON.stringify(name)}, and a check's name is lower-case letters and digits in parts joined by single spaces or single hyphens`)]),
      [[lint, { name: "lint", command: { config: "lint fast" } }, broad], refusedAt("checks.1.name", 'another check of the list is named "lint", and each check\'s name is its own')],
      [[{ name: "lint", command: "lint" }, broad], refusedAt("checks.0.command", "it holds no object")],
      [[{ name: "lint", command: { config: "lint", run: "x" } }, broad], refusedAt("checks.0.command.run", "it is no key of a check's command")],
      [[{ name: "lint", command: { config: 3 } }, broad], refusedAt("checks.0.command.config", "it names no key of config.json, as a text that is not empty")],
      [[{ name: "lint", command: { config: " " } }, broad], refusedAt("checks.0.command.config", "it names no key of config.json, as a text that is not empty")],
      [[lint, { name: "lint again", command: { config: "lint" } }, broad], refusedAt("checks.1.command.config", 'another check of the list runs "lint", and each check runs a command of its own')],
      [[lint], refusedAt("checks", 'it holds no check { "name": "broad gate", "command": { "config": "Broad gate" } }, the broad gate, whose run is owed whatever the module names')],
      [[lint, { name: "broad gate", command: { config: "test" } }], refusedAt("checks.1.command.config", 'it names "test", and the check "broad gate" runs the command config.json names under "Broad gate"')],
      [[lint, { name: "suite", command: { config: "Broad gate" } }], refusedAt("checks.1.name", 'it names "suite", and the check that runs "Broad gate" is named "broad gate"')],
      // A second broad gate is refused by the rule of one name, before the rule of one command.
      [[broad, broad], refusedAt("checks.1.name", 'another check of the list is named "broad gate", and each check\'s name is its own')],
    ];
    for (const [value, says] of cases) expect(() => checksForm(at, value), JSON.stringify(value)).toThrow(says);
  });

  it("refuses a settle's stage that does not hold to a stage's form, a role other than the settler or another role's definition, or that it cannot read, naming the file and the key; and gives no settle's stage of a workflow that holds none, as a repository's own does not (#1633, H1)", () => {
    const SETTLE = join("stages", "settle.json");
    const other = bundleCopy();
    rewrite(other, SETTLE, (json) => ({ ...json, role: "crafter" }));
    expect(() => loadWorkflow(other)).toThrow(`The stage file ${join(other, SETTLE)} is refused at \`role\`: it names "crafter", and the role bundle runs the stage settle as the settler.`);
    const borrowed = bundleCopy();
    rewrite(borrowed, SETTLE, (json) => ({ ...json, agent: "agents/crafter.md" }));
    expect(() => loadWorkflow(borrowed)).toThrow(`The stage file ${join(borrowed, SETTLE)} is refused at \`agent\`: agents/crafter.md is the definition of the crafter, and the stage settle runs as the settler`);
    const more = bundleCopy();
    rewrite(more, SETTLE, (json) => ({ ...json, skeleton: "rounds-then-inspection" }));
    expect(() => loadWorkflow(more)).toThrow(`The stage file ${join(more, SETTLE)} is refused at \`skeleton\`: it is no key of a stage.`);
    const gone = bundleCopy();
    rmSync(join(gone, SETTLE));
    expect(() => loadWorkflow(gone)).toThrow(`The stage file ${join(gone, SETTLE)} cannot be read: `);
    const { settle: _settle, ...own } = loadWorkflow(BUNDLE);
    expect(() => stageFor(own, SETTLER)).toThrow("The workflow owl-chain holds no stage settle: a release's settle runs the role bundle's own.");
  });

  it("refuses a file it cannot read or that holds no JSON, naming the file, which the refusal carries with no key (H1 of #350)", () => {
    const gone = bundleCopy();
    rmSync(join(gone, WORKFLOW));
    expect(() => loadWorkflow(gone)).toThrow(`The workflow file ${join(gone, WORKFLOW)} cannot be read: `);
    expect(() => loadWorkflow(gone)).toThrow(expect.objectContaining({ file: join(gone, WORKFLOW), key: null }));
    const broken = bundleCopy();
    writeFileSync(join(broken, MODULE), "{ not json\n");
    expect(() => loadWorkflow(broken)).toThrow(`The inspector module ${join(broken, MODULE)} holds no JSON: `);
    expect(() => loadWorkflow(broken)).toThrow(expect.objectContaining({ file: join(broken, MODULE), key: null }));
  });
});

describe("the build's model of a stage in its agent's definition", () => {
  it("writes into the frontmatter of each stage's definition that names a model the line `model:` with that model, as the frontmatter's last line: every stage of the Owl Chain names opus, so every definition ends its frontmatter with it (scenario 1)", () => {
    const bundle = bundleCopy();
    const before = Object.fromEntries(ROLE_STAGES.map(({ role }) => [role, readFileSync(join(bundle, "agents", `${role}.md`), "utf8")]));
    expect(writeDefinitionModels(bundle)).toEqual(["agents/framer.md", "agents/crafter.md", "agents/proofer.md", "agents/orchestrator.md", "agents/inspector.md", "agents/settler.md"]);
    for (const { role } of ROLE_STAGES) {
      const text = before[role] ?? "";
      const end = text.indexOf("\n---\n", 4);
      expect(readFileSync(join(bundle, "agents", `${role}.md`), "utf8"), role).toBe(`${text.slice(0, end)}\nmodel: opus${text.slice(end)}`);
    }
  });

  it("writes the model a stage's file names, and nothing where it names null", () => {
    const bundle = bundleCopy();
    rewrite(bundle, WORKFLOW, (json) => stage(stage(stage(stage(json, "round", { model: "sonnet" }), "build", { model: null }), "fix-pass", { model: null }), "judgment", { model: null }));
    rewrite(bundle, MODULE, (json) => ({ ...json, stage: { ...(json.stage as object), model: null } }));
    const inspector = readFileSync(join(bundle, "agents", "inspector.md"), "utf8");
    expect(writeDefinitionModels(bundle)).toEqual(["agents/framer.md", "agents/proofer.md", "agents/settler.md"]);
    expect(readFileSync(join(bundle, "agents", "proofer.md"), "utf8")).toContain("\ntools: Read, Glob, Grep, Bash\nmodel: sonnet\n---\n");
    expect(readFileSync(join(bundle, "agents", "inspector.md"), "utf8")).toBe(inspector);
  });

  it("refuses a definition that names a model of its own, or opens with no frontmatter, since a stage's model stands in its workflow's file or its module's alone", () => {
    expect(() => withModel("---\nname: inspector\nmodel: opus\n---\n\n# inspector\n", "opus", "agents/inspector.md")).toThrow("The agent definition agents/inspector.md names a model of its own, and a stage's model stands in its workflow's file or its inspector module's alone.");
    expect(() => withModel("# inspector\n", "opus", "agents/inspector.md")).toThrow("The agent definition agents/inspector.md opens with no frontmatter, so the build has nowhere to write its stage's model.");
    expect(withModel("---\nname: inspector\ntools: Read\n---\n\n# inspector\n\n---\nmodel: a rule's own line\n", "opus", "agents/inspector.md")).toBe("---\nname: inspector\ntools: Read\nmodel: opus\n---\n\n# inspector\n\n---\nmodel: a rule's own line\n");
  });

  it("writes a definition that two stages share once, with the model both name, and refuses stages that share a definition and name two models, a model and null among them, naming the stages, the definition and the models (scenario 1 of #54)", () => {
    const bundle = bundleCopy();
    const crafter = readFileSync(join(bundle, "agents", "crafter.md"), "utf8");
    rewrite(bundle, WORKFLOW, (json) => stage(stage(json, "build", { model: "opus" }), "fix-pass", { model: "opus" }));
    expect(writeDefinitionModels(bundle)).toEqual(["agents/framer.md", "agents/crafter.md", "agents/proofer.md", "agents/orchestrator.md", "agents/inspector.md", "agents/settler.md"]);
    const end = crafter.indexOf("\n---\n", 4);
    expect(readFileSync(join(bundle, "agents", "crafter.md"), "utf8")).toBe(`${crafter.slice(0, end)}\nmodel: opus${crafter.slice(end)}`);
    for (const [build, fix, says] of [
      ["opus", "sonnet", "the models opus and sonnet"],
      [null, "opus", "the CLI's default and the model opus"],
      ["opus", null, "the model opus and the CLI's default"],
    ] as const) {
      const two = bundleCopy();
      rewrite(two, WORKFLOW, (json) => stage(stage(json, "build", { model: build }), "fix-pass", { model: fix }));
      expect(() => writeDefinitionModels(two), says).toThrow(`The stages build and fix-pass share the agent definition agents/crafter.md and name ${says}: a pane's subagent runs on the one model its definition names, so stages that share a definition name one model.`);
      expect(readFileSync(join(two, "agents", "crafter.md"), "utf8"), says).toBe(crafter);
    }
  });

  it("refuses to build a bundle whose workflow the loader refuses, naming the file and the key", () => {
    const bundle = bundleCopy();
    rewrite(bundle, WORKFLOW, (json) => ({ ...json, skeleton: "rounds-alone" }));
    expect(() => writeDefinitionModels(bundle)).toThrow(`The workflow file ${join(bundle, WORKFLOW)} is refused at \`skeleton\`: `);
  });
});
