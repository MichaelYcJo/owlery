// layer: process
// A role's rules file (`src/daemon/adapters/claude-roles.ts`): the agent and
// the file each role is named by, the head, and the documents of the role
// bundle the file holds.
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { TEMPLATE_SAYS, agentOf, roleDocuments, rulesFileName, rulesHead, rulesText, stageAgentName, toolsOf } from "../src/daemon/adapters/claude-roles";
import { ROLE_STAGES, type RoleStage } from "../src/shared/protocol-roles";
import { cleanups, scratchBundle, stageOf, temporaryFolder } from "./claude-adapter-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("a role's rules file", () => {
  const PROOFER: RoleStage = { role: "proofer", stage: "round" };

  it("names each role's agent as the bundle's plugin names it, and its file by the role and the stage", () => {
    expect(ROLE_STAGES.map((pair) => agentOf(stageOf(pair)))).toEqual(["owlery:framer", "owlery:crafter", "owlery:proofer", "owlery:crafter", "owlery:inspector", "owlery:orchestrator", "owlery:settler"]);
    // The agent is the one the stage's definition names, and the head names that definition, whatever the role.
    expect(agentOf({ ...stageOf(PROOFER), agentName: "reviewer" })).toBe("owlery:reviewer");
    expect(rulesHead("/b", { ...stageOf(PROOFER), agent: "agents/reviewer.md" })).toContain("You are the proofer of the Owlery role bundle, at the stage `round`. Your definition is `agents/reviewer.md` of the bundle.\n");
    expect(ROLE_STAGES.map(rulesFileName)).toEqual(["framer-frame.md", "crafter-build.md", "proofer-round.md", "crafter-fix-pass.md", "inspector-inspection.md", "orchestrator-judgment.md", "settler-settle.md"]);
  });

  it("holds the core and the agent contract for every pair, then the documents the role opens first at its stage", () => {
    expect(ROLE_STAGES.map((pair) => [pair.role, roleDocuments(stageOf(pair))])).toEqual([
      // The framer follows a first frame's method, which cites the implement skill's sections, and writes the design's rule changes, so the method and then their form follow the implement skill.
      ["framer", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "skills/implement/SKILL.md", "skills/implement/framing.md", "docs/forms/the-rule-changes.md"]],
      // A session pays on every turn for what its launch carries, so the crafter opens a part of the implement and verify skills at the step that names it: its build carries nothing after the two, and its fix pass the fix pass's document alone (S1 and S2 of #1791).
      ["crafter", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md"]],
      ["proofer", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "skills/code-review/SKILL.md"]],
      ["crafter", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "skills/implement/fix-pass.md"]],
      ["inspector", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md"]],
      // The orchestrator reads every round record for its judgment, so the record's form follows the two.
      ["orchestrator", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "docs/forms/the-round-record.md"]],
      // The settler writes the released rule changes, so their form comes first, then the implement skill, which holds the closing memo's form (#1633).
      ["settler", ["skills/core/SKILL.md", "skills/agent-contract/SKILL.md", "docs/forms/the-rule-changes.md", "skills/implement/SKILL.md"]],
    ]);
  });

  it("opens with a head that names the role, the stage, the bundle's root, the documents, the session's tools and where its commands write in the operating system's sandbox, a crafter's scratch folder among those places, that the system refuses them a terminal device and the reads of the person's credential places, how Yarn 1 and a later Yarn run a script without them, that git signs nothing of its, and that a crafter's commits name Claude as their co-author with no model, and says what to do where a call is refused and where a step names what the bundle does not hold (scenario 6 of #127, scenario 5 of #310, C9 of #285, S6 of #2008, S8 of #2011)", () => {
    expect(rulesHead("/app/dist/bundle", stageOf(PROOFER))).toBe(
      [
        "# Owlery role session: proofer, round",
        "",
        "You are the proofer of the Owlery role bundle, at the stage `round`. Your definition is `agents/proofer.md` of the bundle.",
        "",
        "The bundle's root is `/app/dist/bundle`. Every `agents/`, `skills/`, `docs/` and `templates/` path that your definition and the rules below cite is a path under that root, and you read it there.",
        "",
        "The documents below follow this head whole, in this order. Each is in your context already, so do not open it again:",
        "",
        "- `skills/core/SKILL.md`",
        "- `skills/agent-contract/SKILL.md`",
        "- `skills/code-review/SKILL.md`",
        "",
        "You hold these tools and no other: Read, Glob, Grep, Bash. The daemon answers every call that asks for permission by the rule of your role, and no person is asked. Your commands run in the operating system's sandbox. Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device. The system also refuses their reads of the places where the person's credentials stand, such as `.ssh`, `.npmrc` and the `.claude` folder of the home, and of each `.env` file under the home or in a folder Owlery keeps, such as the main checkout, but an example, such as `.env.example`, those of the folder you work in, which is the main checkout itself where your prompt says so, and those of your scratch folder. A link in the folder you work in to a refused file is refused too. Where a step needs a refused file, say in your report which step needed it. Yarn 1 runs no script while the home holds an `.npmrc`: call it as `yarn --no-default-rc`, and where a script calls `yarn` itself, run that script's commands yourself, since the flag does not reach them. Yarn from version 2 on runs none while the home holds a `.yarnrc.yml`: call it with `HOME` set to your scratch folder and `YARN_RC_FILENAME` to the name of a file that does not stand, such as `.owlery-none.yml`. A `yarn` that a script calls itself keeps both, and none of these calls reads the project's own `.yarnrc.yml`. Git signs none of your commits or tags, whatever the repository's or the person's settings say: ask for no signature, as `git commit -S` does, and where a rule asks for a signed commit or tag, say in your report which step needed it. Where the daemon or the system refuses a call, do not work around it: say in your report which step needed the call.",
        "",
        "Those four directories hold documents only. A path under them that the bundle does not hold is not shipped, and neither is any command line of AgenticSeal's CLI or any script. Where a step needs one of them, do not look for it elsewhere and do not put another in its place: say in your report which step needed it.",
        "",
      ].join("\n"),
    );
    const head = rulesHead("/elsewhere", stageOf({ role: "crafter", stage: "fix-pass" }));
    for (const named of ["# Owlery role session: crafter, fix-pass\n", "the crafter of the Owlery role bundle, at the stage `fix-pass`", "`agents/crafter.md`", "`/elsewhere`", "- `skills/implement/fix-pass.md`\n"]) expect(head, named).toContain(named);
    const build = rulesHead("/elsewhere", stageOf({ role: "crafter", stage: "build" }));
    for (const named of ["# Owlery role session: crafter, build\n", "the crafter of the Owlery role bundle, at the stage `build`", "`agents/crafter.md`", "- `skills/agent-contract/SKILL.md`\n"]) expect(build, named).toContain(named);
    for (const gone of ["fix-pass.md", "- `skills/implement/SKILL.md`", "- `skills/verify/SKILL.md`"]) expect(build, gone).not.toContain(gone);
    // Each pair's head names the tools of its own launch, in the launch's order, where its grant lets its file tools write where that is one folder, and where it lets its commands write.
    const files: Record<RoleStage["role"], string> = {
      framer: " Your file tools write only in the `frame/` folder of the work item's directory that your prompt names: the daemon refuses their writes anywhere else, a source file of the worktree among them.",
      proofer: "",
      inspector: "",
      crafter: "",
      orchestrator: "",
      settler: "",
    };
    const writes: Record<RoleStage["role"], string> = {
      framer: "Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
      proofer: "Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
      inspector: "Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
      crafter: "Write with them only in the worktree your prompt names, in its repository's git folder and in the scratch folder your prompt names: the system refuses their writes to each file that decides what git runs there, such as that git folder's hooks and config, a file that config includes, a `.git` in the worktree and a submodule's own config, so with them you initialize no submodule and make no repository in the worktree, and to the bundle's root, and refuses them a terminal device.",
      orchestrator: "Write nothing with them: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
      settler: "Write with them only in the scratch folder your prompt names: the system refuses their writes to the worktree, to its repository's git folder and to the bundle's root, and refuses them a terminal device.",
    };
    // The crafter alone writes commits, and Claude Code's own directions on them are turned off at the launch (S49 of #314, #2207).
    const commits = (pair: RoleStage): string => (pair.role === "crafter" ? " End the message of each commit you write with the line `Co-Authored-By: Claude <noreply@anthropic.com>`. Commit no file that likely holds a secret, such as `.env`, and name each you left out in your report." : "");
    for (const pair of ROLE_STAGES) {
      expect(rulesHead("/elsewhere", stageOf(pair)), pair.role).toContain(
        `\n\nYou hold these tools and no other: ${toolsOf(pair).join(", ")}. The daemon answers every call that asks for permission by the rule of your role, and no person is asked.${files[pair.role]} Your commands run in the operating system's sandbox. ${writes[pair.role]} The system also refuses their reads of the places where the person's credentials stand, such as \`.ssh\`, \`.npmrc\` and the \`.claude\` folder of the home, and of each \`.env\` file under the home or in a folder Owlery keeps, such as the main checkout, but an example, such as \`.env.example\`, those of the folder you work in, which is the main checkout itself where your prompt says so, and those of your scratch folder. A link in the folder you work in to a refused file is refused too. Where a step needs a refused file, say in your report which step needed it. Yarn 1 runs no script while the home holds an \`.npmrc\`: call it as \`yarn --no-default-rc\`, and where a script calls \`yarn\` itself, run that script's commands yourself, since the flag does not reach them. Yarn from version 2 on runs none while the home holds a \`.yarnrc.yml\`: call it with \`HOME\` set to your scratch folder and \`YARN_RC_FILENAME\` to the name of a file that does not stand, such as \`.owlery-none.yml\`. A \`yarn\` that a script calls itself keeps both, and none of these calls reads the project's own \`.yarnrc.yml\`. Git signs none of your commits or tags, whatever the repository's or the person's settings say: ask for no signature, as \`git commit -S\` does, and where a rule asks for a signed commit or tag, say in your report which step needed it.${commits(pair)} Where the daemon or the system refuses a call, do not work around it: say in your report which step needed the call.\n\n`,
      );
    }
  });

  it("opens the rules of a pane's subagent with a head that differs from a role session's in two paragraphs: the documents are not said to be in its context, and it holds those of the tools its definition names that the session offers, under the person's own permission settings, with no word of the daemon", () => {
    for (const pair of ROLE_STAGES) {
      const session = rulesHead("/app/dist/bundle", stageOf(pair)).split("\n");
      const pane = rulesHead("/app/dist/bundle", stageOf(pair), "pane").split("\n");
      expect(rulesHead("/app/dist/bundle", stageOf(pair), "session").split("\n"), pair.role).toEqual(session);
      expect(pane.length, pair.role).toBe(session.length);
      expect(pane.flatMap((line, index) => (line === session[index] ? [] : [line])), pair.role).toEqual([
        "The documents below follow this head whole, in this order, so do not open them again in the bundle:",
        "You hold, of the tools your definition names, those the session that started you offers, and that session's tools where your definition names none. The person's own permission settings answer every call that asks for permission. Where a call is refused, do not work around it: say in your report which step needed the call.",
      ]);
      expect(pane.join("\n"), pair.role).not.toContain("daemon");
    }
    const bundle = scratchBundle(temporaryFolder());
    expect(rulesText(bundle, stageOf(PROOFER), "pane").startsWith(`${rulesHead(bundle, stageOf(PROOFER), "pane")}\n===== skills/core/SKILL.md =====\n`)).toBe(true);
    expect(rulesText(bundle, stageOf(PROOFER), "pane").slice(rulesHead(bundle, stageOf(PROOFER), "pane").length)).toBe(rulesText(bundle, stageOf(PROOFER)).slice(rulesHead(bundle, stageOf(PROOFER)).length));
  });

  it("holds the head, then each document after a line that names it, whole and without its frontmatter, in the table's order", () => {
    const bundle = scratchBundle(temporaryFolder());
    for (const pair of ROLE_STAGES) {
      const body = (document: string) => `===== ${document} =====\n\n# The body of ${document}\n\n---\n\nIts last line.\n`;
      expect(rulesText(bundle, stageOf(pair)), pair.role).toBe([rulesHead(bundle, stageOf(pair)), ...roleDocuments(stageOf(pair)).map(body)].join("\n"));
    }
    expect(rulesText(bundle, stageOf(PROOFER))).not.toContain("Read by the harness.");
  });

  it("takes a document that opens with no frontmatter as it is", () => {
    const bundle = scratchBundle(temporaryFolder());
    writeFileSync(join(bundle, "skills/code-review/SKILL.md"), "# No frontmatter\n\n---\nname: a rule's own lines\n---\n");
    expect(rulesText(bundle, stageOf(PROOFER)).endsWith("===== skills/code-review/SKILL.md =====\n\n# No frontmatter\n\n---\nname: a rule's own lines\n---\n")).toBe(true);
  });

  it("names the document a bundle lacks", () => {
    const bundle = scratchBundle(temporaryFolder());
    rmSync(join(bundle, "skills/agent-contract/SKILL.md"));
    expect(() => rulesText(bundle, stageOf(PROOFER))).toThrow(`the role bundle lacks skills/agent-contract/SKILL.md (${bundle})`);
  });

  it("holds a document of a repository's own workflow by the text the stage holds of it, named by its path from the repository's top and said in the head to be the repository's, in the list's order after the bundle's, in a role session's file and a pane's alike (acceptance row 4 of #347)", () => {
    const bundle = scratchBundle(temporaryFolder());
    const own = "agentory/workflows/mine/guide.md";
    const stage = { ...stageOf(PROOFER), documents: ["skills/code-review/SKILL.md", own], own: new Map([[own, "---\nname: not read\n---\n# The repository's guide\n"]]) };
    // The bundle holds no file at the document's path, so a read of the bundle would throw.
    for (const launch of ["session", "pane"] as const) {
      const text = rulesText(bundle, stage, launch);
      expect(text, launch).toContain("\n- `skills/code-review/SKILL.md`\n- `agentory/workflows/mine/guide.md`, the repository's own, as the work item's commit holds it\n");
      expect(text.endsWith("===== skills/code-review/SKILL.md =====\n\n# The body of skills/code-review/SKILL.md\n\n---\n\nIts last line.\n\n===== agentory/workflows/mine/guide.md =====\n\n# The repository's guide\n"), launch).toBe(true);
    }
  });

  it("holds, after the documents of a repository's own inspector module, the line that says what its record template stands in place of, then the template whole, named in the head as the template of the answer, from the text the stage holds or from the bundle, in a role session's file and a pane's alike, and no template where the stage carries none (acceptance row 3, H6 of #348)", () => {
    const bundle = scratchBundle(temporaryFolder());
    const INSPECTOR: RoleStage = { role: "inspector", stage: "inspection" };
    const guide = "agentory/inspectors/m/guide.md";
    const record = "agentory/inspectors/m/record.md";
    const stage = { ...stageOf(INSPECTOR), documents: ["skills/code-review/SKILL.md", guide], own: new Map([[guide, "# The guide of m\n"], [record, "# The record of m\n"]]), template: record };
    expect(TEMPLATE_SAYS).toBe("The template below is the record template of the inspector module the work item's workflow names. Write your answer in its form, in place of the template your definition names. Your run's heading and your verdict block keep the form your prompt gives them, whatever the template says.");
    for (const launch of ["session", "pane"] as const) {
      const text = rulesText(bundle, stage, launch);
      expect(text, launch).toContain("\n- `skills/code-review/SKILL.md`\n- `agentory/inspectors/m/guide.md`, the repository's own, as the work item's commit holds it\n- `agentory/inspectors/m/record.md`, the repository's own, as the work item's commit holds it, the template of your answer\n\n");
      expect(text.endsWith(`===== agentory/inspectors/m/guide.md =====\n\n# The guide of m\n\n${TEMPLATE_SAYS}\n\n===== agentory/inspectors/m/record.md =====\n\n# The record of m\n`), launch).toBe(true);
    }
    // A template of the bundle's is read from the bundle, without its frontmatter.
    const bundled = rulesText(bundle, { ...stage, own: undefined, documents: [], template: "skills/code-review/SKILL.md" }, "pane");
    expect(bundled).toContain("\n- `skills/agent-contract/SKILL.md`\n- `skills/code-review/SKILL.md`, the template of your answer\n\n");
    expect(bundled.endsWith(`${TEMPLATE_SAYS}\n\n===== skills/code-review/SKILL.md =====\n\n# The body of skills/code-review/SKILL.md\n\n---\n\nIts last line.\n`)).toBe(true);
    expect(rulesText(bundle, stageOf(INSPECTOR), "pane")).not.toContain(TEMPLATE_SAYS);
  });

  /** The round's stage of the Owl Chain, as a repository's workflow gives it a definition of its own. */
  const DEFINITION = "agentory/workflows/mine/agents/reviewer.md";
  const ownRound = (pair: RoleStage = PROOFER): ReturnType<typeof stageOf> => ({ ...stageOf(pair), agent: DEFINITION, definition: "# The reviewer\n\nOpen the record with a word.\n" });

  it("names the bundle's stage agent of the pair for a stage that runs a definition of its own, whose name is no role's and stands once for each pair, and the stage's own agent for any other stage (H4 and H5 of #756, acceptance rows 1 and 7)", () => {
    expect(ROLE_STAGES.map(stageAgentName)).toEqual(["stage-frame", "stage-build", "stage-round", "stage-fix-pass", "stage-inspection", "stage-judgment", "stage-settle"]);
    expect(ROLE_STAGES.map((pair) => agentOf({ ...ownRound(pair), agentName: pair.role }))).toEqual(ROLE_STAGES.map((pair) => `owlery:${stageAgentName(pair)}`));
    for (const pair of ROLE_STAGES) expect(ROLE_STAGES.map((other) => other.role), pair.stage).not.toContain(stageAgentName(pair));
    expect(agentOf(stageOf(PROOFER))).toBe("owlery:proofer");
  });

  it("holds a definition of the stage's own after the head and before the core, in a role session's file and a pane's alike: the head names its path from the repository's top and says it is the repository's own, and the body follows whole without its frontmatter, and the stage's tools are the ones its pair's grant names (H5 of #756, acceptance row 1)", () => {
    const bundle = scratchBundle(temporaryFolder());
    const stage = ownRound();
    for (const launch of ["session", "pane"] as const) {
      const head = rulesHead(bundle, stage, launch);
      expect(head, launch).toContain(`You are the proofer of the Owlery role bundle, at the stage \`round\`. Your definition is \`${DEFINITION}\`, a file of the repository's own workflow as the work item's commit holds it, and it is the first of the documents below.\n`);
      expect(head, launch).not.toContain("of the bundle.");
      expect(head, launch).toContain(`\n- \`${DEFINITION}\`, your definition, the repository's own, as the work item's commit holds it\n- \`skills/core/SKILL.md\`\n`);
      const text = rulesText(bundle, stage, launch);
      expect(text.startsWith(`${head}\n===== ${DEFINITION} =====\n\n# The reviewer\n\nOpen the record with a word.\n\n===== skills/core/SKILL.md =====\n`), launch).toBe(true);
      expect(text, launch).not.toContain("name: proofer");
    }
    expect(rulesHead(bundle, stage, "session")).toContain(`You hold these tools and no other: ${toolsOf(PROOFER).join(", ")}.`);
    expect(rulesHead(bundle, stage, "pane")).toContain("You hold, of the tools the stage agent that started you names, those the session that started you offers, and that session's tools where it names none.");
    expect(rulesHead(bundle, stage, "pane")).not.toContain("your definition names");
    // A stage that runs the bundle's definition is written as before: no section of a definition, and the head's sentence as it stood.
    expect(rulesText(bundle, stageOf(PROOFER))).not.toContain("your definition, the repository's own");
  });
});
