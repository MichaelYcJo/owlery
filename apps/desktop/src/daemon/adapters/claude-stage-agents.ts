// The bundle's stage agents: one definition for each pair of the protocol,
// which Claude Code starts when a stage runs a definition of a repository's
// own workflow (`agent-definition.ts`). The stage's launch names the stage
// agent of its pair, and the person's definition reaches the session in the
// stage's rules file (`claude-roles.ts#rulesText`), so no frontmatter a
// person wrote reaches Claude Code. A stage agent's `tools:` line is the
// pair's grant as the role launch's `--tools` names it (`claude-roles.ts#toolsOf`),
// which is code, so a definition a person wrote holds the grant's tools and
// no other in a pane's subagent as in a role session. It names no model: a
// stage's launch names its model, which a stage agent shared by no two stages
// would otherwise state a second time.
//
// The tree's bundle holds none. The build writes them into the built bundle
// (`build.mjs`), one for each pair `ROLE_STAGES` holds, so a pair a later
// skeleton adds gets one with no new file.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROLE_STAGES, type RoleStage } from "../../shared/protocol-roles";
import { stageAgentName, toolsOf } from "./claude-roles";

/** The text of the stage agent of `pair`: its frontmatter, with the grant's tools and no model, and a body that states no rule of a role. */
export function stageAgentText(pair: RoleStage): string {
  return [
    "---",
    `name: ${stageAgentName(pair)}`,
    "description: |",
    `  The stage \`${pair.stage}\` of an Owlery workflow, run as a definition the workflow's own folder holds.`,
    "  Owlery starts it for that stage alone, with the prompt and the rules file it names.",
    `tools: ${toolsOf(pair).join(", ")}`,
    "---",
    "",
    `# The stage \`${pair.stage}\``,
    "",
    "This agent states no rule of a role. The definition of the stage you run is in the rules file that your prompt names, after the file's head, and the stage's documents follow it. Read the rules file whole, then the prompt, and do what they say.",
    "",
  ].join("\n");
}

/**
 * Writes the stage agent of each pair of `ROLE_STAGES` into the `agents/` of
 * the bundle at `bundleDir`, the built copy, and gives the files it wrote by
 * their paths in the bundle.
 */
export function writeStageAgents(bundleDir: string): string[] {
  return ROLE_STAGES.map((pair) => {
    const file = `agents/${stageAgentName(pair)}.md`;
    writeFileSync(join(bundleDir, file), stageAgentText(pair));
    return file;
  });
}
