// What a role is to the Claude adapter: an agent of the role bundle, the
// plugin folder the app ships (role-bundle/, built to dist/bundle/), and one
// file of rules the adapter appends to the session's system prompt
// (docs/architecture.md, "What each session loads"). The chain command hands
// a pane's session the same file with another head, for the subagent the
// session runs the role as. The protocol's pairs of a role and a stage are
// neutral. A pair's stage in a workflow (`workflow.ts`) names its agent's
// definition and the documents its launch carries, a document of a
// repository's own workflow or inspector module among them with its text as a
// commit holds it, and, for the inspection under a repository's own module,
// the record template the inspector answers with (`Stage.template`). This
// module is where that stage turns into Claude Code's names. The tools come
// from the pair's grant, which is code.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { RoleStage } from "../../shared/protocol-roles";
import { grantOf, type RoleGrant } from "../role-grants";
import type { Stage } from "../workflow";

/** The name of the bundle's plugin, as its manifest states it. Claude Code names a plugin's agent `<plugin>:<agent>`. */
export const PLUGIN_NAME = "owlery";

/** The bundle's documents every role is bound by, which open every rules file. */
const EVERY_ROLE = ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md"];

/**
 * The bundle's documents a role session's rules file holds, by their paths in
 * the bundle, in the order they follow the head: the two of every role, then
 * the ones the stage names, which the role's definition opens and follows
 * first at that stage. The bundle's other documents are read where a step
 * asks for one, in the bundle's folder, so a launch does not carry them.
 */
export function roleDocuments(stage: Stage): string[] {
  return [...EVERY_ROLE, ...stage.documents];
}

/**
 * The built-in tools of Claude Code a role session holds, by the names its
 * `--tools` option takes, in the order a launch passes them: the four that
 * read a file, search and run a command, and the two that write a file where
 * the role's grant names a place to write. No other built-in tool reaches a
 * role session.
 */
export function toolsOf(role: RoleStage): string[] {
  return ["Read", "Glob", "Grep", "Bash", ...(grantOf(role).writes === "nowhere" ? [] : ["Edit", "Write"])];
}

/**
 * The name of the bundle's stage agent of a pair, the definition the build
 * writes into the built bundle for each pair of the protocol
 * (`claude-stage-agents.ts`). It names the stage and no role, so no stage's
 * `agent` can name a stage agent as the definition of its role.
 */
export function stageAgentName(role: RoleStage): string {
  return `stage-${role.stage}`;
}

/**
 * The name Claude Code gives the agent a stage is launched as: the plugin's
 * name and the name the stage's agent definition states, or, where the stage
 * runs a definition of the repository's own workflow, the name of the stage
 * agent of its pair, whose tools are the pair's grant and which reads the
 * definition from the rules file.
 */
export function agentOf(stage: Stage): string {
  return `${PLUGIN_NAME}:${stage.definition === undefined ? stage.agentName : stageAgentName(stage.pair)}`;
}

/** The name of a pair's rules file in a folder of one work item's own, which the chain command writes for a pane's subagent. */
export function rulesFileName(role: RoleStage): string {
  return `${role.role}-${role.stage}.md`;
}

/**
 * The name of a role session's rules file in the daemon's folder of them: the
 * pair's name and a digest of the text the file holds. Two launches of one
 * pair whose stages differ, as two work items under two workflows start them
 * at once, write two files, so no session reads a text another launch wrote.
 * One text is one file.
 */
export function sessionRulesFileName(role: RoleStage, text: string): string {
  return `${role.role}-${role.stage}-${createHash("sha256").update(text).digest("hex").slice(0, 16)}.md`;
}

/**
 * A digest of the rules a role session is launched under: the text of its
 * rules file, its agent's definition and Owlery's version, each apart from
 * the others, so a change of any one gives another digest. A document of the
 * bundle that a step of the session opens later is in none of the three, and
 * the version stands for it.
 */
export function rulesDigest(text: string, definition: string, version: string): string {
  return createHash("sha256").update(JSON.stringify([text, definition, version])).digest("hex").slice(0, 16);
}

/** How a role is launched: as a role session of the daemon, or as a subagent of a pane's session, which the chain command hands its rules. */
export type Launch = "session" | "pane";

/**
 * What a role session's head says of where its commands write, by the place
 * the grant gives them (`RoleGrant.commands`). It names the places the
 * daemon refuses them by name (`daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`) and the bundle's root,
 * which the adapter adds, and the terminal device, which the launch grants
 * no role (`claude.ts#sandboxOf`), and leaves the rest to the sandbox.
 */
const COMMANDS_WRITE: Record<RoleGrant["commands"], string> = {
  worktree: "Write with them only in the worktree your prompt names, in its repository's git folder and in the scratch folder your prompt names: the system refuses their writes to each file that decides what git runs there, such as that git folder's hooks and config, a file that config includes, a `.git` in the worktree and a submodule's own config, so with them you initialize no submodule and make no repository in the worktree, and to the bundle's root, and refuses them a terminal device.",
  scratch: "Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
  nowhere: "Write nothing with them: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
};

/** What every role session's head says of the reads its commands are refused, whatever its grant: the places and the `.env` files the daemon names and the places the person's login shell moves (`../credential-places.ts`), and those of Claude Code's own (`claude-login-places.ts`), with how Yarn runs a script without the file of the home it is refused. */
const COMMANDS_READ = "The system also refuses their reads of the places where the person's credentials stand, such as `.ssh`, `.npmrc` and the `.claude` folder of the home, and of each `.env` file under the home or in a folder Owlery keeps, such as the main checkout, but an example, such as `.env.example`, those of the folder you work in, which is the main checkout itself where your prompt says so, and those of your scratch folder. A link in the folder you work in to a refused file is refused too. Where a step needs a refused file, say in your report which step needed it. Yarn 1 runs no script while the home holds an `.npmrc`: call it as `yarn --no-default-rc`, and where a script calls `yarn` itself, run that script's commands yourself, since the flag does not reach them. Yarn from version 2 on runs none while the home holds a `.yarnrc.yml`: call it with `HOME` set to your scratch folder and `YARN_RC_FILENAME` to the name of a file that does not stand, such as `.owlery-none.yml`. A `yarn` that a script calls itself keeps both, and none of these calls reads the project's own `.yarnrc.yml`.";

/** What every role session's head says of a signature: the launch turns git's signing off (`../role-signing.ts`), and one a command asks for itself needs the key or the agent the system refuses. */
const COMMANDS_SIGN = "Git signs none of your commits or tags, whatever the repository's or the person's settings say: ask for no signature, as `git commit -S` does, and where a rule asks for a signed commit or tag, say in your report which step needed it.";

/** What a crafter's head says of the commits it writes. Claude Code's own request for the line goes with the `git status` a role's launch has it not read (`claude.ts#NO_GIT_STATUS`). */
const COMMITS_CREDIT = " End the message of each commit you write with the line `Co-Authored-By: Claude <noreply@anthropic.com>`.";

/** What a crafter's head says of a file it does not commit, Claude Code's own direction on which goes the same way. */
const COMMITS_NO_SECRET = " Commit no file that likely holds a secret, such as `.env`, and name each you left out in your report.";

/**
 * What a role session's head says of where its file tools write, by the
 * place the grant gives them (`RoleGrant.writes`), where the head says
 * more than the tools it names: a grant that writes the frame holds the two
 * tools that write and lets them write in one folder (`daemon-role-sessions.ts#RoleSessionsSubject.writableOf`).
 */
const FILES_WRITE: Record<RoleGrant["writes"], string> = {
  worktree: "",
  frame: " Your file tools write only in the `frame/` folder of the work item's directory that your prompt names: the daemon refuses their writes anywhere else, a source file of the worktree among them.",
  nowhere: "",
};

/**
 * The head of a rules file: who the session is, where the bundle stands, the
 * definition the stage runs where it is the repository's own, the documents
 * that follow and the record template where the stage carries one, the tools
 * the session holds with what to do where a
 * call is refused, and what to do at a step that names something the bundle
 * does not hold. The taken documents still name AgenticSeal's commands and
 * scripts, which the bundle does not ship, and tools the session does not
 * hold. Two paragraphs say what holds in the launch. A role session of the
 * daemon has the documents in its system prompt, holds the tools its launch
 * names, is answered by the daemon, and runs its commands in the operating
 * system's sandbox, which lets them write where the role's grant names and
 * refuses them the reads of the person's credential places. A
 * subagent of a pane's session reads the file, holds those of the tools its
 * definition names that the session offers, and is answered by the person's
 * own permission settings. Where the stage runs a definition of the
 * repository's own workflow, its launch starts the bundle's stage agent of
 * the pair, so the definition the head names is the first document of the
 * file and the tools are the ones the stage agent names.
 */
export function rulesHead(bundleDir: string, stage: Stage, launch: Launch = "session"): string {
  const role = stage.pair;
  const own = stage.definition !== undefined;
  return [
    `# Owlery role session: ${role.role}, ${role.stage}`,
    "",
    own
      ? `You are the ${role.role} of the Owlery role bundle, at the stage \`${role.stage}\`. Your definition is \`${stage.agent}\`, a file of the repository's own workflow as the work item's commit holds it, and it is the first of the documents below.`
      : `You are the ${role.role} of the Owlery role bundle, at the stage \`${role.stage}\`. Your definition is \`${stage.agent}\` of the bundle.`,
    "",
    `The bundle's root is \`${bundleDir}\`. Every \`agents/\`, \`skills/\`, \`docs/\` and \`templates/\` path that your definition and the rules below cite is a path under that root, and you read it there.`,
    "",
    launch === "pane" ? "The documents below follow this head whole, in this order, so do not open them again in the bundle:" : "The documents below follow this head whole, in this order. Each is in your context already, so do not open it again:",
    "",
    // A definition or a document of the repository's own workflow or module is named by its path from the worktree's top, which the bundle's root does not hold.
    ...(own ? [`- \`${stage.agent}\`, your definition, the repository's own, as the work item's commit holds it`] : []),
    ...roleDocuments(stage).map((document) => documentLine(stage, document)),
    ...(stage.template === undefined ? [] : [`${documentLine(stage, stage.template)}, the template of your answer`]),
    "",
    launch === "pane"
      ? `You hold, of the tools ${own ? "the stage agent that started you names" : "your definition names"}, those the session that started you offers, and that session's tools where ${own ? "it names" : "your definition names"} none. The person's own permission settings answer every call that asks for permission. Where a call is refused, do not work around it: say in your report which step needed the call.`
      : `You hold these tools and no other: ${toolsOf(role).join(", ")}. The daemon answers every call that asks for permission by the rule of your role, and no person is asked.${FILES_WRITE[grantOf(role).writes]} Your commands run in the operating system's sandbox. ${COMMANDS_WRITE[grantOf(role).commands]} ${COMMANDS_READ} ${COMMANDS_SIGN}${grantOf(role).commands === "worktree" ? `${COMMITS_CREDIT}${COMMITS_NO_SECRET}` : ""} Where the daemon or the system refuses a call, do not work around it: say in your report which step needed the call.`,
    "",
    "Those four directories hold documents only. A path under them that the bundle does not hold is not shipped, and neither is any command line of AgenticSeal's CLI or any script. Where a step needs one of them, do not look for it elsewhere and do not put another in its place: say in your report which step needed it.",
    "",
  ].join("\n");
}

/** The head's line of one document of a stage: its path, and where the stage holds its text, that it is the repository's own. */
function documentLine(stage: Stage, document: string): string {
  return stage.own?.has(document) === true ? `- \`${document}\`, the repository's own, as the work item's commit holds it` : `- \`${document}\``;
}

/** The line before the template a repository's inspector module names, which says what it stands in place of. */
export const TEMPLATE_SAYS = "The template below is the record template of the inspector module the work item's workflow names. Write your answer in its form, in place of the template your definition names. Your run's heading and your verdict block keep the form your prompt gives them, whatever the template says.";

/** A document without its frontmatter, the lines between a first line `---` and the next, which is for the harness that lists a skill or an agent and no rule. */
function withoutFrontmatter(text: string): string {
  return text.replace(/^---\n[\s\S]*?\n---\n+/, "");
}

/**
 * The text of a stage's rules file: the head of the launch, then the
 * definition of the repository's own workflow that the stage runs, where it
 * runs one, then each of the stage's documents whole, without its
 * frontmatter, after a line that names it, then, where the stage carries a
 * record template (`Stage.template`), the line `TEMPLATE_SAYS` and the
 * template whole after the line that names it. The definition's body is the
 * stage's prompt, so it follows the head before the core
 * (`Stage.definition`). A document or a template of a repository's own
 * workflow or module is the text the stage holds of it, as the commit the
 * workflow was read at holds it (`Stage.own`), and every other is read from
 * the bundle. It throws, naming the document, where the bundle lacks one.
 */
export function rulesText(bundleDir: string, stage: Stage, launch: Launch = "session"): string {
  const definition = stage.definition === undefined ? [] : [`===== ${stage.agent} =====\n\n${stage.definition}`];
  const whole = (document: string): string => {
    let text: string | undefined = stage.own?.get(document);
    if (text === undefined) {
      try {
        text = readFileSync(join(bundleDir, document), "utf8");
      } catch {
        throw new Error(`the role bundle lacks ${document} (${bundleDir})`);
      }
    }
    return `===== ${document} =====\n\n${withoutFrontmatter(text)}`;
  };
  const documents = roleDocuments(stage).map(whole);
  const template = stage.template === undefined ? [] : [`${TEMPLATE_SAYS}\n`, whole(stage.template)];
  return [rulesHead(bundleDir, stage, launch), ...definition, ...documents, ...template].join("\n");
}
