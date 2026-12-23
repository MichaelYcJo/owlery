// layer: process
// A repository's own inspector module, read as a commit holds it
// (`src/daemon/inspector-repository.ts`): the file
// `agentory/inspectors/<name>.json` in the form of the Owl Chain's module, the
// documents and the record template of its own folder that it names by `./`,
// a repository's workflow that names it, the refusal of a module that does
// not hold to the form and of a workflow that names no module the commit
// holds, and the judgment of which paths of the module a branch changed. The
// cases of the form call the reader with what a commit holds, and the others
// read the commits of a repository with git.
import { readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import { inspectorFileOf, moduleChanged, moduleChangedPaths, moduleChangedSays, moduleHeldAt, moduleNamedIn, repositoryModuleOf, repositoryModules } from "../src/daemon/inspector-repository";
import { type Held, owlChainHeldSays, repositoryWorkflowOf, workflowFileOf } from "../src/daemon/workflow-repository";
import { OWL_CHAIN_SKELETON as SKELETON } from "../src/shared/protocol-skeletons";
import { OWL_CHAIN, WorkflowRefusal, loadWorkflow, stageFor } from "../src/daemon/workflow";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const INSPECTION = { role: "inspector", stage: "inspection" } as const;
const FILE = "agentory/inspectors/m.json";
const GUIDE = "agentory/inspectors/m/guide.md";
const RECORD = "agentory/inspectors/m/record.md";
const WORKFLOW = "agentory/workflows/mine.json";

/** The module `m`: the inspector's stage with a document of the bundle's and the guide of its folder, on sonnet, and the record template of its folder. */
function module(): Record<string, unknown> {
  return { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md", "./guide.md"], provider: "claude", model: "sonnet" }, record: "./record.md" };
}

/** A copy of the module's JSON with `changed` laid over its stage. */
const staged = (changed: object): Record<string, unknown> => ({ ...module(), stage: { ...(module().stage as object), ...changed } });

/** The Owl Chain's workflow file as the repository's workflow `mine`, which names the module `inspector`. */
function mine(inspector: unknown): string {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  return JSON.stringify({ ...json, workflow: "mine", inspector });
}

/** What a commit holds, as `moduleHeldAt` reads it: each plain file with its text. */
const holding = (files: Record<string, string>): Map<string, Held> => new Map(Object.entries(files).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));

/** A commit that holds the module's file as `json` gives it, its guide and its record template. */
const committed = (json: unknown): Map<string, Held> => holding({ [FILE]: JSON.stringify(json), [GUIDE]: "# The guide of m\n", [RECORD]: "# The record of m\n" });

const refusedAt = (key: string, reason: string): string => `The inspector module ${FILE} is refused at ${key === "" ? "its top" : `\`${key}\``}: ${reason}.`;

describe("a repository's own inspector module", () => {
  it("reads the module as the Owl Chain's is read: the bundle's definition of the inspector on the file's model, a document of its own folder by its path from the repository's top with the commit's text of it, and the record template, which the inspection's launch carries whole, from its folder or from the bundle (H1, H2, H6)", () => {
    const read = repositoryModuleOf("m", committed(module()), BUNDLE, SKELETON);
    expect(read).toEqual({
      inspector: "m",
      checks: [{ name: "broad gate", command: { config: "Broad gate" } }],
      stage: { pair: INSPECTION, agent: "agents/inspector.md", agentName: "inspector", documents: ["skills/verify/SKILL.md", GUIDE], own: new Map([[GUIDE, "# The guide of m\n"], [RECORD, "# The record of m\n"]]), template: RECORD, provider: "claude", model: "sonnet" },
      record: RECORD,
    });
    // A record of the bundle's is carried too, and read from the bundle at the launch.
    const bundled = repositoryModuleOf("m", committed({ ...staged({ documents: [] }), record: "templates/records/sdd-inspection.md" }), BUNDLE, SKELETON);
    expect(bundled?.stage).toEqual({ pair: INSPECTION, agent: "agents/inspector.md", agentName: "inspector", documents: [], template: "templates/records/sdd-inspection.md", provider: "claude", model: "sonnet" });
    expect(repositoryModuleOf("m", holding({ "agentory/inspectors/other.json": "{}" }), BUNDLE, SKELETON)).toBeNull();
    // A repository's module may name checks beyond the broad gate, which it reads in their order (H1 of #768).
    const two = [{ name: "lint", command: { config: "lint" } }, { name: "broad gate", command: { config: "Broad gate" } }];
    expect(repositoryModuleOf("m", committed({ ...module(), checks: two }), BUNDLE, SKELETON)?.checks).toEqual(two);
  });

  it("is the inspection's stage, checks and record of a repository's workflow that names it, and the Owl Chain's module where the workflow names `owl-chain` (H3)", () => {
    const held = new Map([...committed(module()), ...holding({ [WORKFLOW]: mine("m") })]);
    const workflow = repositoryWorkflowOf("mine", held, BUNDLE, repositoryModules(held));
    expect([workflow?.workflow, workflow?.skeleton, workflow?.inspector, workflow?.record]).toEqual(["mine", SKELETON, "m", RECORD]);
    expect(workflow === null ? null : stageFor(workflow, INSPECTION)).toEqual(repositoryModuleOf("m", held, BUNDLE, SKELETON)?.stage);
    const owlChain = new Map([...held, ...holding({ [WORKFLOW]: mine(OWL_CHAIN) })]);
    const named = repositoryWorkflowOf("mine", owlChain, BUNDLE, repositoryModules(owlChain));
    expect([named?.inspector, named === null ? null : stageFor(named, INSPECTION), named?.record]).toEqual([OWL_CHAIN, stageFor(loadWorkflow(BUNDLE), INSPECTION), loadWorkflow(BUNDLE).record]);
  });

  it("refuses a module that does not hold to the form, naming the file by its path from the repository's top and the key (acceptance row 4)", () => {
    const without = (json: Record<string, unknown>, key: string): Record<string, unknown> => Object.fromEntries(Object.entries(json).filter(([name]) => name !== key));
    const past = REPOSITORY_FILE_BYTES + 1;
    const pastSays = `it holds ${String(past)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository`;
    const cases: [Map<string, Held>, string][] = [
      [holding({ [FILE]: "{ not json" }), `The inspector module ${FILE} holds no JSON: `],
      [committed(["m"]), refusedAt("", "it holds no object")],
      [committed({ ...module(), extra: true }), refusedAt("extra", "it is no key of an inspector module")],
      [committed(staged({ modle: "opus" })), refusedAt("stage.modle", "it is no key of a stage")],
      [committed(without(module(), "checks")), refusedAt("checks", "it is missing")],
      [committed({ ...module(), stage: without(module().stage as Record<string, unknown>, "model") }), refusedAt("stage.model", "it is missing")],
      [committed({ ...module(), inspector: "other" }), refusedAt("inspector", 'it names "other", where the file is the module m')],
      [committed({ ...module(), checks: [{ name: "lint", command: { config: "lint" } }] }), refusedAt("checks", 'it holds no check { "name": "broad gate", "command": { "config": "Broad gate" } }, the broad gate, whose run is owed whatever the module names')],
      [committed({ ...module(), checks: [{ name: "Lint", command: { config: "lint" } }, { name: "broad gate", command: { config: "Broad gate" } }] }), refusedAt("checks.0.name", 'it names "Lint", and a check\'s name is lower-case letters and digits in parts joined by single spaces or single hyphens')],
      [committed(staged({ role: "proofer" })), refusedAt("stage.role", `it names "proofer", and the skeleton ${SKELETON} runs the stage inspection as the inspector`)],
      [committed(staged({ agent: "agents/proofer.md" })), refusedAt("stage.agent", "agents/proofer.md is the definition of the proofer, and the stage inspection runs as the inspector, whose definition names the tools of its grant")],
      // A definition of the module's folder runs no inspection, though a workflow's folder may hold one a stage runs (#756): the agent is read in the bundle alone.
      [new Map([...committed(staged({ agent: "./agents/inspector.md" })), ...holding({ "agentory/inspectors/m/agents/inspector.md": "---\nname: inspector\n---\nInspect.\n" })]), refusedAt("stage.agent", "./agents/inspector.md is no definition of the bundle's agents/, where Claude Code finds a plugin's agents")],
      [committed(staged({ documents: "./guide.md" })), refusedAt("stage.documents", "it holds no list of the bundle's documents")],
      [committed(staged({ documents: ["/skills/verify/SKILL.md"] })), refusedAt("stage.documents.0", '"/skills/verify/SKILL.md" is no path inside the bundle')],
      [committed(staged({ documents: ["skills/../skills/verify/SKILL.md"] })), refusedAt("stage.documents.0", '"skills/../skills/verify/SKILL.md" is no path inside the bundle')],
      [committed(staged({ documents: ["./../m.json"] })), refusedAt("stage.documents.0", '"./../m.json" is no path inside the inspector module\'s folder agentory/inspectors/m')],
      [committed(staged({ documents: ["skills/gone.md"] })), refusedAt("stage.documents.0", "the bundle holds no file skills/gone.md")],
      [committed(staged({ documents: ["./gone.md"] })), refusedAt("stage.documents.0", "the commit holds no plain file agentory/inspectors/m/gone.md")],
      [new Map([...committed(module()), [GUIDE, { plain: false, bytes: 8, text: null }]]), refusedAt("stage.documents.1", `the commit holds no plain file ${GUIDE}`)],
      [new Map([...committed(module()), [GUIDE, { plain: true, bytes: past, text: null }]]), refusedAt("stage.documents.1", pastSays)],
      [committed({ ...module(), record: "/templates/records/sdd-inspection.md" }), refusedAt("record", '"/templates/records/sdd-inspection.md" is no path inside the bundle')],
      [committed({ ...module(), record: "./../m.json" }), refusedAt("record", '"./../m.json" is no path inside the inspector module\'s folder agentory/inspectors/m')],
      [committed({ ...module(), record: "templates/records/gone.md" }), refusedAt("record", "the bundle holds no file templates/records/gone.md")],
      [committed({ ...module(), record: "./gone.md" }), refusedAt("record", "the commit holds no plain file agentory/inspectors/m/gone.md")],
      [new Map([...committed(module()), [RECORD, { plain: false, bytes: 8, text: null }]]), refusedAt("record", `the commit holds no plain file ${RECORD}`)],
      [new Map([...committed(module()), [RECORD, { plain: true, bytes: past, text: null }]]), refusedAt("record", pastSays)],
      [new Map([[FILE, { plain: true, bytes: past, text: null }]]), refusedAt("", pastSays)],
      [new Map([[FILE, { plain: false, bytes: 20, text: null }]]), refusedAt("", "the commit holds it as no plain file")],
      [committed(staged({ provider: "codex" })), refusedAt("stage.provider", 'it names "codex", and the one provider of this version is claude')],
      ...[null, "gpt", "claude-opus-4-1", 3].map((model): [Map<string, Held>, string] => [committed(staged({ model })), refusedAt("stage.model", `it names ${JSON.stringify(model)}, and a stage of a repository's inspector module runs on fable, opus, sonnet or haiku`)]),
    ];
    for (const [held, says] of cases) {
      expect(() => repositoryModuleOf("m", held, BUNDLE, SKELETON), says).toThrow(says);
      expect(() => repositoryModuleOf("m", held, BUNDLE, SKELETON), says).toThrow(WorkflowRefusal);
    }
  });

  it("refuses a workflow whose `inspector` is no module's name or names one whose file the commit does not hold, naming the workflow's file, the key and the module's file (acceptance row 5)", () => {
    const workflowAt = (reason: string): string => `The workflow file ${WORKFLOW} is refused at \`inspector\`: ${reason}.`;
    const noName = (value: unknown): string => workflowAt(`it names ${JSON.stringify(value)}, and a workflow names the Owl Chain's module ${OWL_CHAIN} or a repository's own by its name, lower-case letters and digits in parts joined by single hyphens, whose file is agentory/inspectors/<name>.json`);
    const cases: [unknown, string][] = [
      ["M", noName("M")],
      ["m--x", noName("m--x")],
      ["inspectors/m", noName("inspectors/m")],
      [3, noName(3)],
      [null, noName(null)],
      ["gone", workflowAt("it names the module gone, and the commit holds no agentory/inspectors/gone.json")],
    ];
    for (const [inspector, says] of cases) {
      const held = new Map([...committed(module()), ...holding({ [WORKFLOW]: mine(inspector) })]);
      expect(() => repositoryWorkflowOf("mine", held, BUNDLE, repositoryModules(held)), says).toThrow(new WorkflowRefusal(says, { file: WORKFLOW, key: "inspector" }));
    }
    // A module the workflow names is refused as the module's file, at its key.
    const held = new Map([...committed({ ...module(), inspector: "other" }), ...holding({ [WORKFLOW]: mine("m") })]);
    expect(() => repositoryWorkflowOf("mine", held, BUNDLE, repositoryModules(held))).toThrow(refusedAt("inspector", 'it names "other", where the file is the module m'));
  });

  it("names the module's file of `owl-chain` where the commit holds it, or anything under it, as it names the workflow's (acceptance row 6)", () => {
    const files = [workflowFileOf(OWL_CHAIN), inspectorFileOf(OWL_CHAIN)];
    const says = (file: string): string => `The work item's commit holds ${file}, and the name ${OWL_CHAIN} is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.`;
    expect(owlChainHeldSays(holding({ "agentory/inspectors/owl-chain.json": "{}" }), files)).toBe(says("agentory/inspectors/owl-chain.json"));
    expect(owlChainHeldSays(holding({ "agentory/inspectors/owl-chain.json/stray.md": "" }), files)).toBe(says("agentory/inspectors/owl-chain.json"));
    expect(owlChainHeldSays(committed(module()), files)).toBeNull();
    expect(owlChainHeldSays(holding({ "agentory/inspectors/owl-chain/guide.md": "" }), files)).toBeNull();
  });

  it("names the module a workflow file's text names, where it names a repository's by a name of the grammar", () => {
    expect(moduleNamedIn(mine("m"))).toBe("m");
    for (const text of [mine(OWL_CHAIN), mine("M"), mine(3), "{ not json", "[]", null]) expect(moduleNamedIn(text), String(text)).toBeNull();
    expect(moduleNamedIn(`﻿${mine("m")}`)).toBe("m");
  });

  describe("read at a commit", () => {
    /** A repository whose commit holds the module `m`, its guide and its record, a document it names nowhere, a link in its folder, and the module `linked` as a link to `m`'s file. */
    const held = world(() => {
      const made = temporaryRepository();
      write(made.repo, FILE, JSON.stringify(module()));
      write(made.repo, GUIDE, "# The guide of m\n");
      write(made.repo, RECORD, "# The record of m\n");
      write(made.repo, "agentory/inspectors/m/unnamed.md", "# Named nowhere\n");
      symlinkSync("guide.md", join(made.repo, "agentory/inspectors/m/link.md"));
      symlinkSync("m.json", join(made.repo, "agentory/inspectors/linked.json"));
      const commit = commitAll(made.repo, "feat: an inspector module of the repository's own");
      return { base: made.base, repo: made.repo, commit };
    });

    it("gives the module's file, and each document and the template it names, with its text as the commit holds it, every other path of its folder without one, a link as no plain file, and nothing of an edit no commit holds (H4)", async () => {
      const { repo, commit } = await held.copy(cleanups);
      writeFileSync(join(repo, GUIDE), "# An edit no commit holds\n");
      const read = await moduleHeldAt(repo, commit, "m");
      expect([...read.keys()].sort()).toEqual([FILE, "agentory/inspectors/m/guide.md", "agentory/inspectors/m/link.md", RECORD, "agentory/inspectors/m/unnamed.md"]);
      expect([read.get(GUIDE)?.text, read.get(RECORD)?.text, read.get("agentory/inspectors/m/unnamed.md")?.text, read.get("agentory/inspectors/m/link.md")?.plain]).toEqual(["# The guide of m\n", "# The record of m\n", null, false]);
      expect(repositoryModuleOf("m", read, BUNDLE, SKELETON)?.stage.own).toEqual(new Map([[GUIDE, "# The guide of m\n"], [RECORD, "# The record of m\n"]]));
      const linked = await moduleHeldAt(repo, commit, "linked");
      expect(linked.get("agentory/inspectors/linked.json")).toEqual({ plain: false, bytes: 6, text: null });
      expect(() => repositoryModuleOf("linked", linked, BUNDLE, SKELETON)).toThrow("the commit holds it as no plain file");
    });
  });

  describe("what the branch changed of the module", () => {
    it("is each path of the module's file and folder among those given, in their order, none beside the folder and none of the Owl Chain's (acceptance row 8)", () => {
      const paths = ["src/a.ts", "agentory/inspectors/m/guide.md", "agentory/inspectors/m.json", "agentory/inspectors/minefield.json", "agentory/inspectors/m2/guide.md", "agentory/inspectors/owl-chain.json"];
      expect(moduleChangedPaths(paths, "m")).toEqual(["agentory/inspectors/m/guide.md", "agentory/inspectors/m.json"]);
      expect(moduleChangedPaths(paths, OWL_CHAIN)).toEqual([]);
      expect(moduleChangedSays("m", ["agentory/inspectors/m/guide.md"])).toBe("The branch changed the inspector module m that the work item's workflow names, since the commit it last shared with its base: agentory/inspectors/m/guide.md. The module's files are the inspector's rules, so Owlery runs neither the broad gate nor the inspection under a module the branch changed. Merge the module's change on its own, or run the work item under a module its base holds unchanged.");
    });

    /**
     * A branch `feat/greet` off `main`, whose `main` holds the modules `m` and
     * `n`: `main` then changes `m`'s guide, which the branch takes by a merge,
     * and the branch's own commits change `n`'s record, then add a document
     * to `m`'s folder.
     */
    const branch = world(() => {
      const made = temporaryRepository();
      write(made.repo, FILE, JSON.stringify(module()));
      write(made.repo, GUIDE, "# The guide of m\n");
      write(made.repo, "agentory/inspectors/n.json", JSON.stringify({ ...module(), inspector: "n" }));
      write(made.repo, "agentory/inspectors/n/record.md", "# The record of n\n");
      const cut = commitAll(made.repo, "feat: two inspector modules");
      git(made.repo, "checkout", "--quiet", "-b", "feat/greet");
      git(made.repo, "checkout", "--quiet", "main");
      write(made.repo, GUIDE, "# The guide of m, changed on the base\n");
      commitAll(made.repo, "docs: the base changes m's guide");
      git(made.repo, "checkout", "--quiet", "feat/greet");
      git(made.repo, "merge", "--quiet", "--no-edit", "main");
      const merged = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, "agentory/inspectors/n/record.md", "# The record of n, changed by the branch\n");
      const changedN = commitAll(made.repo, "chore: change n");
      write(made.repo, "agentory/inspectors/m/added.md", "# Added by the branch\n");
      const changedM = commitAll(made.repo, "chore: change m");
      return { base: made.base, repo: made.repo, cut, merged, changedN, changedM };
    });

    it("names each path of the module that differs between the head and the commit it last shared with the base, and none a merge of the base alone brought, none of another module, and none of the Owl Chain's, which it reads no commit for", async () => {
      const at = await branch.copy(cleanups);
      expect(await moduleChanged(at.repo, "m", at.merged, "main")).toEqual([]);
      // The branch changed `n`, and a work item whose workflow names `m` runs under `m`, which its base holds unchanged.
      expect(await moduleChanged(at.repo, "m", at.changedN, "main")).toEqual([]);
      expect(await moduleChanged(at.repo, "n", at.changedN, "main")).toEqual(["agentory/inspectors/n/record.md"]);
      expect(await moduleChanged(at.repo, "m", at.changedM, "main")).toEqual(["agentory/inspectors/m/added.md"]);
      // Read against the commit the branch was cut at, the merge's change differs too.
      expect(await moduleChanged(at.repo, "m", at.changedM, at.cut)).toEqual(["agentory/inspectors/m/added.md", GUIDE]);
      expect(await moduleChanged(at.repo, OWL_CHAIN, at.changedM, at.cut)).toEqual([]);
      // The Owl Chain's module stands in the bundle, so no commit is read for it: a base git cannot read refuses nothing.
      expect(await moduleChanged(at.repo, OWL_CHAIN, at.changedM, "no-such-base")).toEqual([]);
      await expect(moduleChanged(at.repo, "m", at.changedM, "no-such-base")).rejects.toThrow();
    });
  });
});
