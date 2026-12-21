// layer: process
// The bundle's stage agents (`src/daemon/adapters/claude-stage-agents.ts`):
// one definition for each pair of the protocol, which the build writes into
// the built bundle and the tree's bundle holds none of (H4 of #756,
// acceptance rows 2 and 8). A case of the text calls the unit with a pair;
// the cases of the build's step write into a copy of the bundle.
import { cpSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { stageAgentName, toolsOf } from "../src/daemon/adapters/claude-roles";
import { stageAgentText, writeStageAgents } from "../src/daemon/adapters/claude-stage-agents";
import { BUNDLE_MODULES, WorkflowRefusal, loadWorkflow } from "../src/daemon/workflow";
import { repositoryWorkflowOf } from "../src/daemon/workflow-repository";
import { ROLE_STAGES } from "../src/shared/protocol-roles";
import { BUNDLE } from "./chain-command-run";
import { cleanups, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** The frontmatter of a definition's text and its body. */
function parts(text: string): { head: Map<string, string>; body: string } {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/u.exec(text);
  // A line that opens with white space continues the value above it.
  const lines = (match?.[1] ?? "").split("\n").filter((line) => !/^\s/u.test(line)).map((line) => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim()] as const);
  return { head: new Map(lines), body: match?.[2] ?? "" };
}

describe("the bundle's stage agents", () => {
  it("names the tools of its pair's grant as the role launch's `--tools` names them, a name that is no role's and no model, and a body that states no rule of a role and says that the session's definition is the one its rules file carries after the head (H4, acceptance row 2)", () => {
    const roles = new Set<string>(ROLE_STAGES.map(({ role }) => role));
    for (const pair of ROLE_STAGES) {
      const { head, body } = parts(stageAgentText(pair));
      expect([...head.keys()], pair.stage).toEqual(["name", "description", "tools"]);
      expect(head.get("name"), pair.stage).toBe(stageAgentName(pair));
      expect(roles.has(head.get("name") ?? ""), pair.stage).toBe(false);
      expect(head.get("tools"), pair.stage).toBe(toolsOf(pair).join(", "));
      expect(head.get("description")?.length, pair.stage).toBeGreaterThan(0);
      expect(body, pair.stage).toContain("The definition of the stage you run is in your rules file, after the file's head");
      expect(body, pair.stage).toContain("Where Owlery launched your session, the rules file is in your context already");
      expect(body, pair.stage).toContain(`stage \`${pair.stage}\``);
      for (const role of roles) expect(body.includes(` ${role} `), `${pair.stage} names ${role}`).toBe(false);
    }
    // The grants as the tools a person can read: the framer, the crafter and the settler write, and no other pair does.
    expect(ROLE_STAGES.map((pair) => [pair.stage, parts(stageAgentText(pair)).head.get("tools")])).toEqual([
      ["frame", "Read, Glob, Grep, Bash, Edit, Write"],
      ["build", "Read, Glob, Grep, Bash, Edit, Write"],
      ["round", "Read, Glob, Grep, Bash"],
      ["fix-pass", "Read, Glob, Grep, Bash, Edit, Write"],
      ["inspection", "Read, Glob, Grep, Bash"],
      ["judgment", "Read, Glob, Grep, Bash"],
      ["settle", "Read, Glob, Grep, Bash, Edit, Write"],
    ]);
  });

  it("is written into a bundle's `agents/` for each pair of the protocol and no other file, so a bundle the tree holds gains one file for each pair and keeps every other byte (acceptance rows 2 and 7)", () => {
    const folder = temporaryFolder();
    const bundle = join(folder, "bundle");
    cpSync(BUNDLE, bundle, { recursive: true });
    const before = readdirSync(join(bundle, "agents")).sort();
    expect(before.some((file) => file.startsWith("stage-"))).toBe(false);
    const written = writeStageAgents(bundle);
    expect(written).toEqual(ROLE_STAGES.map((pair) => `agents/${stageAgentName(pair)}.md`));
    expect(readdirSync(join(bundle, "agents")).sort()).toEqual([...before, ...written.map((file) => file.slice("agents/".length))].sort());
    for (const pair of ROLE_STAGES) expect(readFileSync(join(bundle, "agents", `${stageAgentName(pair)}.md`), "utf8"), pair.stage).toBe(stageAgentText(pair));
    // The tree's own bundle is untouched.
    expect(readdirSync(join(BUNDLE, "agents")).filter((file) => file.startsWith("stage-"))).toEqual([]);
  });

  it("is no stage's agent: a workflow file that names a stage agent's path in the bundle is refused at `stages.<kind>.agent`, since its `name:` line names no role (acceptance row 8)", () => {
    const folder = temporaryFolder();
    const bundle = join(folder, "bundle");
    cpSync(BUNDLE, bundle, { recursive: true });
    writeStageAgents(bundle);
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
    // The inspection's stage stands in the module, and the settle's in the bundle's own file, so no workflow file names either.
    for (const pair of ROLE_STAGES.filter(({ stage }) => stage !== "inspection" && stage !== "settle")) {
      const file = { ...owlChain, workflow: "mine", stages: { ...owlChain.stages, [pair.stage]: { ...owlChain.stages[pair.stage], agent: `agents/${stageAgentName(pair)}.md` } } };
      const held = new Map([["agentory/workflows/mine.json", { plain: true, bytes: 1, text: JSON.stringify(file) }]]);
      expect(() => repositoryWorkflowOf("mine", held, bundle, BUNDLE_MODULES), pair.stage).toThrow(WorkflowRefusal);
      expect(() => repositoryWorkflowOf("mine", held, bundle, BUNDLE_MODULES), pair.stage).toThrow(`The workflow file agentory/workflows/mine.json is refused at \`stages.${pair.stage}.agent\`: agents/${stageAgentName(pair)}.md is the definition of the ${stageAgentName(pair)}, and the stage ${pair.stage} runs as the ${pair.role}, whose definition names the tools of its grant.`);
    }
    // The Owl Chain's own file loads from the bundle with the stage agents beside its definitions.
    expect(() => loadWorkflow(bundle)).not.toThrow();
  });
});
