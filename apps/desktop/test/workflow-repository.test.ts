// layer: process
// A repository's own workflow, read as a commit holds it
// (`src/daemon/workflow-repository.ts`): the file `agentory/workflows/<name>.json`
// in the form of the Owl Chain's file, the documents of its own folder that it
// names by `./`, the refusal of a file that does not hold to the form, and the
// refusal of a commit that holds the file of the name `owl-chain`. The cases
// of the form call the reader with what a commit holds, and one case reads a
// commit with git.
import { readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { REPOSITORY_FILE_BYTES } from "../src/daemon/repository-file";
import type { RoleStage } from "../src/shared/protocol-roles";
import { type Held, heldAt, owlChainHeldSays, repositoryWorkflowOf as workflowOf, workflowFileOf } from "../src/daemon/workflow-repository";
import { repositoryModules } from "../src/daemon/inspector-repository";
import { OWL_CHAIN_SKELETON as SKELETON } from "../src/shared/protocol-skeletons";
import { OWL_CHAIN, type Workflow, WorkflowRefusal, loadWorkflow, stageFor } from "../src/daemon/workflow";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const FILE = "agentory/workflows/mine.json";
const GUIDE = "agentory/workflows/mine/guide.md";
const REVIEWER = "agentory/workflows/mine/agents/reviewer.md";
const REVIEWER_TEXT = "---\nname: proofer\ndescription: reads a round\n---\n\n# The reviewer\n\nRead the round.\n";

/** The Owl Chain's file as the repository's workflow `mine`: the round names the code review skill and the guide of the workflow's folder, on sonnet. */
function mine(): Record<string, unknown> {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  return stage({ ...json, workflow: "mine" }, "round", { documents: ["skills/code-review/SKILL.md", "./guide.md"], model: "sonnet" });
}

/** A copy of a workflow file's JSON with `changed` laid over one stage. */
const stage = (json: Record<string, unknown>, kind: string, changed: object): Record<string, unknown> => ({ ...json, stages: { ...(json.stages as object), [kind]: { ...((json.stages as Record<string, object>)[kind] ?? {}), ...changed } } });

/** What a commit holds, as `heldAt` reads it: each plain file with its text. */
const holding = (files: Record<string, string>): Map<string, Held> => new Map(Object.entries(files).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));

/** A commit that holds the workflow file as `json` gives it, the guide and the reviewer's definition. */
const committed = (json: unknown): Map<string, Held> => holding({ [FILE]: JSON.stringify(json), [GUIDE]: "# The guide\n", [REVIEWER]: REVIEWER_TEXT });

const refusedAt = (key: string, reason: string): string => `The workflow file ${FILE} is refused at ${key === "" ? "its top" : `\`${key}\``}: ${reason}.`;

/** The repository's workflow `name` as `held` gives it, with the modules a repository's workflow names read from the same commit. */
const repositoryWorkflowOf = (name: string, held: ReadonlyMap<string, Held>, bundleDir: string): Workflow | null => workflowOf(name, held, bundleDir, repositoryModules(held));

describe("a repository's own workflow", () => {
  it("reads each stage of the file as the Owl Chain's file is read, a document of its own folder by its path from the repository's top with the commit's text of it, the bundle's documents as the bundle holds them, the stage's model from the file, and the inspection's stage from the Owl Chain's module (acceptance rows 2 and 4 of #347)", () => {
    const workflow = repositoryWorkflowOf("mine", committed(mine()), BUNDLE);
    const owlChain = loadWorkflow(BUNDLE);
    expect([workflow?.workflow, workflow?.skeleton, workflow?.inspector]).toEqual(["mine", SKELETON, OWL_CHAIN]);
    const round = stageFor(workflow ?? owlChain, { role: "proofer", stage: "round" });
    expect(round).toEqual({ pair: { role: "proofer", stage: "round" }, agent: "agents/proofer.md", agentName: "proofer", documents: ["skills/code-review/SKILL.md", GUIDE], own: new Map([[GUIDE, "# The guide\n"]]), provider: "claude", model: "sonnet" });
    expect(stageFor(workflow ?? owlChain, { role: "inspector", stage: "inspection" })).toEqual(stageFor(owlChain, { role: "inspector", stage: "inspection" }));
    expect([workflow?.checks, workflow?.record]).toEqual([owlChain.checks, owlChain.record]);
  });

  it("reads a stage's `agent` that opens with `./` as the definition of the workflow's own folder: its path from the repository's top, the stage's role as its name and its body whole without its frontmatter, at each stage kind that runs a role (H1 and H2 of #756, acceptance row 1)", () => {
    const owlChain = loadWorkflow(BUNDLE);
    const pairs: RoleStage[] = [
      { role: "framer", stage: "frame" },
      { role: "crafter", stage: "build" },
      { role: "proofer", stage: "round" },
      { role: "crafter", stage: "fix-pass" },
      { role: "orchestrator", stage: "judgment" },
    ];
    for (const pair of pairs) {
      const { role, stage: kind } = pair;
      const path = `agentory/workflows/mine/agents/${kind}.md`;
      const held = holding({ [FILE]: JSON.stringify(stage(mine(), kind, { agent: `./agents/${kind}.md` })), [GUIDE]: "# The guide\n", [path]: `---\nname: ${role}\n---\nThe ${kind} of this workflow.\n` });
      const read = stageFor(repositoryWorkflowOf("mine", held, BUNDLE) ?? owlChain, pair);
      expect([read.agent, read.agentName, read.definition], kind).toEqual([path, role, `The ${kind} of this workflow.\n`]);
    }
    const round = stageFor(repositoryWorkflowOf("mine", committed(stage(mine(), "round", { agent: "./agents/reviewer.md" })), BUNDLE) ?? owlChain, { role: "proofer", stage: "round" });
    expect(round).toEqual({ pair: { role: "proofer", stage: "round" }, agent: REVIEWER, agentName: "proofer", definition: "# The reviewer\n\nRead the round.\n", documents: ["skills/code-review/SKILL.md", GUIDE], own: new Map([[GUIDE, "# The guide\n"]]), provider: "claude", model: "sonnet" });
    // The stages that name the bundle's definitions are read as before, with no definition of their own.
    expect(stageFor(repositoryWorkflowOf("mine", committed(stage(mine(), "round", { agent: "./agents/reviewer.md" })), BUNDLE) ?? owlChain, { role: "framer", stage: "frame" }).definition).toBeUndefined();
  });

  it("refuses a definition of the workflow's own that does not hold to the form, naming the workflow file and `stages.<kind>.agent` and the definition and its key, and the workflow whole where any one stage's definition is refused (H3, acceptance rows 5 and 6)", () => {
    const named = (text: string, kind = "round", file = "agents/reviewer.md"): Map<string, Held> => holding({ [FILE]: JSON.stringify(stage(mine(), kind, { agent: `./${file}` })), [GUIDE]: "# The guide\n", [`agentory/workflows/mine/${file}`]: text });
    const cases: [Map<string, Held>, string, string][] = [
      [named("---\nname: proofer\ntools: Read, Glob, Grep, Bash\n---\nBody\n"), "stages.round.agent", `${REVIEWER} states the key \`tools\``],
      [named("---\nname: proofer\ntools: Read, Glob, Grep, Bash, Edit\n---\nBody\n"), "stages.round.agent", `${REVIEWER} states the key \`tools\``],
      [named("---\nname: proofer\nmodel: opus\n---\nBody\n"), "stages.round.agent", `${REVIEWER} states the key \`model\``],
      [named("---\nname: crafter\n---\nBody\n"), "stages.round.agent", `the key \`name\` of ${REVIEWER} is "crafter", and the stage runs as the proofer`],
      [named("---\ndescription: none\n---\nBody\n"), "stages.round.agent", `${REVIEWER} states no key \`name\``],
      [named("# No frontmatter\n"), "stages.round.agent", `${REVIEWER} opens with no frontmatter`],
      [named("---\nname: proofer\nBody\n---\n"), "stages.round.agent", `${REVIEWER} holds the frontmatter line "Body"`],
      [named("---\nname: crafter\n---\n", "judgment"), "stages.judgment.agent", `the key \`name\` of ${REVIEWER} is "crafter", and the stage runs as the orchestrator`],
      [named("---\nname: proofer\n---\n", "fix-pass"), "stages.fix-pass.agent", `the key \`name\` of ${REVIEWER} is "proofer", and the stage runs as the crafter`],
    ];
    for (const [held, key, says] of cases) {
      expect(() => repositoryWorkflowOf("mine", held, BUNDLE), says).toThrow(WorkflowRefusal);
      expect(() => repositoryWorkflowOf("mine", held, BUNDLE), says).toThrow(`The workflow file ${FILE} is refused at \`${key}\`: ${says}`);
    }
    // The refusal reaches every stage: the build and the frame read through the same file, and the one that fails is the one the file names.
    const refusedReview = named("---\nname: proofer\ntools: Read\n---\n");
    expect(() => repositoryWorkflowOf("mine", refusedReview, BUNDLE)).toThrow("stages.round.agent");
    expect(repositoryWorkflowOf("mine", committed(mine()), BUNDLE)).not.toBeNull();
  });

  it("refuses a `./` agent that is no path of the workflow's folder, names no plain file at the commit or names one past the bound, as it refuses a document, at `stages.<kind>.agent` (H1, acceptance row 5)", () => {
    /** A commit whose workflow file gives the round the agent `agent`, with `files` laid over the guide. */
    const naming = (agent: string, files: Record<string, { plain: boolean; bytes: number; text: string | null }> = {}): Map<string, Held> => new Map([...holding({ [FILE]: JSON.stringify(stage(mine(), "round", { agent })), [GUIDE]: "# The guide\n" }), ...Object.entries(files)]);
    const cases: [Map<string, Held>, string][] = [
      [naming("./../mine.json"), '"./../mine.json" is no path inside the workflow\'s folder agentory/workflows/mine'],
      [naming("./"), '"./" is no path inside the workflow\'s folder agentory/workflows/mine'],
      [naming("./agents/../../mine.json"), '"./agents/../../mine.json" is no path inside the workflow\'s folder agentory/workflows/mine'],
      [naming("./agents/gone.md"), "the commit holds no plain file agentory/workflows/mine/agents/gone.md"],
      [naming("./agents/reviewer.md", { [REVIEWER]: { plain: false, bytes: 8, text: null } }), `the commit holds no plain file ${REVIEWER}`],
      [naming("./agents/reviewer.md", { [REVIEWER]: { plain: true, bytes: REPOSITORY_FILE_BYTES + 1, text: null } }), `it holds ${String(REPOSITORY_FILE_BYTES + 1)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository`],
    ];
    for (const [held, says] of cases) expect(() => repositoryWorkflowOf("mine", held, BUNDLE), says).toThrow(`The workflow file ${FILE} is refused at \`stages.round.agent\`: ${says}`);
    // An absolute path, and a path that opens with no `./`, name the bundle, which holds no such file.
    expect(() => repositoryWorkflowOf("mine", naming("/agents/reviewer.md"), BUNDLE)).toThrow('"/agents/reviewer.md" is no path inside the bundle');
    expect(() => repositoryWorkflowOf("mine", naming("agents/reviewer.md"), BUNDLE)).toThrow("the bundle holds no file agents/reviewer.md");
  });

  it("is none where the commit holds no file of the name", () => {
    expect(repositoryWorkflowOf("mine", holding({ "agentory/workflows/other.json": JSON.stringify(mine()) }), BUNDLE)).toBeNull();
  });

  it("refuses a file that does not hold to the form, naming the file by its path from the repository's top and the key (acceptance row 6 of #347)", () => {
    const top = (changed: object): Record<string, unknown> => ({ ...mine(), ...changed });
    const without = (json: Record<string, unknown>, key: string): Record<string, unknown> => Object.fromEntries(Object.entries(json).filter(([name]) => name !== key));
    const MODELS = "and a stage of a repository's workflow runs on fable, opus, sonnet or haiku";
    const cases: [Map<string, Held>, string][] = [
      [holding({ [FILE]: "{ not json" }), `The workflow file ${FILE} holds no JSON: `],
      [committed(["mine"]), refusedAt("", "it holds no object")],
      [committed(top({ extra: true })), refusedAt("extra", "it is no key of a workflow file")],
      [committed(stage(mine(), "round", { modle: "opus" })), refusedAt("stages.round.modle", "it is no key of a stage")],
      [committed(without(mine(), "inspector")), refusedAt("inspector", "it is missing")],
      [committed(top({ workflow: "other" })), refusedAt("workflow", 'it names "other", where the file is the workflow mine')],
      [committed(top({ skeleton: "rounds-alone" })), refusedAt("skeleton", 'it names "rounds-alone", and the skeletons of this version are rounds-then-inspection and inspection-alone')],
      [committed(top({ stages: { ...(mine().stages as object), review: {} } })), refusedAt("stages.review", `the skeleton ${SKELETON} holds no stage review`)],
      [committed(top({ stages: without(mine().stages as Record<string, unknown>, "build") })), refusedAt("stages.build", `it is missing, and the skeleton ${SKELETON} holds the stage build`)],
      [committed(stage(mine(), "round", { role: "crafter" })), refusedAt("stages.round.role", `it names "crafter", and the skeleton ${SKELETON} runs the stage round as the proofer`)],
      [committed(stage(mine(), "round", { agent: "agents/crafter.md" })), refusedAt("stages.round.agent", "agents/crafter.md is the definition of the crafter, and the stage round runs as the proofer, whose definition names the tools of its grant")],
      [committed(stage(mine(), "round", { documents: "./guide.md" })), refusedAt("stages.round.documents", "it holds no list of the bundle's documents")],
      [committed(stage(mine(), "round", { documents: ["/skills/code-review/SKILL.md"] })), refusedAt("stages.round.documents.0", '"/skills/code-review/SKILL.md" is no path inside the bundle')],
      [committed(stage(mine(), "round", { documents: ["skills/../skills/code-review/SKILL.md"] })), refusedAt("stages.round.documents.0", '"skills/../skills/code-review/SKILL.md" is no path inside the bundle')],
      [committed(stage(mine(), "round", { documents: ["./../mine.json"] })), refusedAt("stages.round.documents.0", '"./../mine.json" is no path inside the workflow\'s folder agentory/workflows/mine')],
      [committed(stage(mine(), "round", { documents: ["skills/gone.md"] })), refusedAt("stages.round.documents.0", "the bundle holds no file skills/gone.md")],
      [committed(stage(mine(), "round", { documents: ["./gone.md"] })), refusedAt("stages.round.documents.0", "the commit holds no plain file agentory/workflows/mine/gone.md")],
      [new Map([...committed(mine()), [GUIDE, { plain: false, bytes: 8, text: null }]]), refusedAt("stages.round.documents.1", `the commit holds no plain file ${GUIDE}`)],
      [new Map([...committed(mine()), [GUIDE, { plain: true, bytes: REPOSITORY_FILE_BYTES + 1, text: null }]]), refusedAt("stages.round.documents.1", `it holds ${String(REPOSITORY_FILE_BYTES + 1)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository`)],
      [new Map([[FILE, { plain: true, bytes: REPOSITORY_FILE_BYTES + 1, text: null }]]), refusedAt("", `it holds ${String(REPOSITORY_FILE_BYTES + 1)} bytes, and Owlery reads at most ${String(REPOSITORY_FILE_BYTES)} of a file of a person's repository`)],
      [new Map([[FILE, { plain: false, bytes: 20, text: null }]]), refusedAt("", "the commit holds it as no plain file")],
      [committed(stage(mine(), "round", { provider: "codex" })), refusedAt("stages.round.provider", 'it names "codex", and the one provider of this version is claude')],
      ...[null, "gpt", "claude-opus-4-1", 3].map((model): [Map<string, Held>, string] => [committed(stage(mine(), "round", { model })), refusedAt("stages.round.model", `it names ${JSON.stringify(model)}, ${MODELS}`)]),
    ];
    for (const [held, says] of cases) {
      expect(() => repositoryWorkflowOf("mine", held, BUNDLE), says).toThrow(says);
      expect(() => repositoryWorkflowOf("mine", held, BUNDLE), says).toThrow(WorkflowRefusal);
    }
  });

  it("names the file of `owl-chain` where the commit holds it, or anything under it, and nothing otherwise (acceptance row 7 of #347)", () => {
    const says = `The work item's commit holds ${workflowFileOf(OWL_CHAIN)}, and the name ${OWL_CHAIN} is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.`;
    const files = [workflowFileOf(OWL_CHAIN)];
    expect(owlChainHeldSays(holding({ "agentory/workflows/owl-chain.json": "{}" }), files)).toBe(says);
    expect(owlChainHeldSays(holding({ "agentory/workflows/owl-chain.json/stray.md": "" }), files)).toBe(says);
    expect(owlChainHeldSays(committed(mine()), files)).toBeNull();
    expect(owlChainHeldSays(holding({ "agentory/workflows/owl-chain.json.bak": "{}", "agentory/workflows/owl-chain/guide.md": "" }), files)).toBeNull();
  });

  describe("read at a commit", () => {
    /** A repository whose commit holds the workflow `mine`, its guide, a document it names in no stage, a link in its folder, the workflow `linked` as a link to `mine`'s file, and the file of `owl-chain`. */
    const held = world(() => {
      const made = temporaryRepository();
      write(made.repo, FILE, `﻿${JSON.stringify(mine())}`);
      write(made.repo, GUIDE, "# The guide\n");
      write(made.repo, "agentory/workflows/mine/unnamed.md", "# Named in no stage\n");
      write(made.repo, "agentory/workflows/owl-chain.json", "{}\n");
      write(made.repo, "agentory/workflows/theirs.json", JSON.stringify({ ...stage(mine(), "round", { agent: "./agents/reviewer.md", documents: [] }), workflow: "theirs" }));
      write(made.repo, "agentory/workflows/theirs/agents/reviewer.md", REVIEWER_TEXT);
      write(made.repo, "agentory/workflows/theirs/agents/unnamed.md", REVIEWER_TEXT);
      symlinkSync("guide.md", join(made.repo, "agentory/workflows/mine/link.md"));
      symlinkSync("mine.json", join(made.repo, "agentory/workflows/linked.json"));
      const commit = commitAll(made.repo, "feat: a workflow of the repository's own");
      return { base: made.base, repo: made.repo, commit };
    });

    it("gives the file and each document the file names with its text as the commit holds it, every other path of its folder and the file of `owl-chain` without one, a link as no plain file, and nothing of an edit no commit holds (acceptance row 4 of #347, H4)", async () => {
      const { repo, commit } = await held.copy(cleanups);
      writeFileSync(join(repo, GUIDE), "# An edit no commit holds\n");
      const read = await heldAt(repo, commit, "mine");
      expect([...read.keys()].sort()).toEqual(["agentory/workflows/mine.json", "agentory/workflows/mine/guide.md", "agentory/workflows/mine/link.md", "agentory/workflows/mine/unnamed.md", "agentory/workflows/owl-chain.json"]);
      expect(read.get(GUIDE)).toEqual({ plain: true, bytes: 12, text: "# The guide\n" });
      expect(read.get("agentory/workflows/mine/unnamed.md")).toEqual({ plain: true, bytes: 20, text: null });
      expect(read.get("agentory/workflows/mine/link.md")?.plain).toBe(false);
      expect(read.get("agentory/workflows/owl-chain.json")?.text).toBeNull();
      // The file opens with a byte order mark an editor wrote, which the reader passes.
      expect(stageFor(repositoryWorkflowOf("mine", read, BUNDLE) ?? loadWorkflow(BUNDLE), { role: "proofer", stage: "round" }).own).toEqual(new Map([[GUIDE, "# The guide\n"]]));
      expect([...(await heldAt(repo, commit, OWL_CHAIN)).keys()]).toEqual(["agentory/workflows/owl-chain.json"]);
    });

    it("gives the text of the definition a stage's `agent` names by `./`, as the commit holds it and nothing of an edit no commit holds, and none of another file of the folder (H1, acceptance row 9)", async () => {
      const { repo, commit } = await held.copy(cleanups);
      writeFileSync(join(repo, "agentory/workflows/theirs/agents/reviewer.md"), "---\nname: crafter\n---\nAn edit no commit holds\n");
      const read = await heldAt(repo, commit, "theirs");
      expect(read.get("agentory/workflows/theirs/agents/reviewer.md")).toEqual({ plain: true, bytes: Buffer.byteLength(REVIEWER_TEXT), text: REVIEWER_TEXT });
      expect(read.get("agentory/workflows/theirs/agents/unnamed.md")?.text).toBeNull();
      const round = stageFor(repositoryWorkflowOf("theirs", read, BUNDLE) ?? loadWorkflow(BUNDLE), { role: "proofer", stage: "round" });
      expect([round.agent, round.definition]).toEqual(["agentory/workflows/theirs/agents/reviewer.md", "# The reviewer\n\nRead the round.\n"]);
    });

    it("reads no text of a workflow's file the commit holds as a link, and the form is refused as no plain file", async () => {
      const { repo, commit } = await held.copy(cleanups);
      const read = await heldAt(repo, commit, "linked");
      expect(read.get("agentory/workflows/linked.json")).toEqual({ plain: false, bytes: 9, text: null });
      expect(() => repositoryWorkflowOf("linked", read, BUNDLE)).toThrow("the commit holds it as no plain file");
    });
  });
});
