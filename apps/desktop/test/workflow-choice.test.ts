// layer: process
// Which workflow a work item runs (`src/daemon/workflow-choice.ts`): the row
// `Workflow` of its routing, then the key `Workflow` of the records root's
// `config.json`, then the Owl Chain, and the refusal of a choice that does not
// read, and the files of the chosen workflow a branch changed. The cases of
// the choice call it with the row's values and the config's text, and the
// others read the work item's workflow and its changes at the commits of a
// repository with git.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { inspectorChoiceAt, workItemWorkflow, workflowChanged, workflowChoiceAt, workflowChosen } from "../src/daemon/workflow-choice";
import { OWL_CHAIN, WorkflowRefusal, loadWorkflow, stageFor } from "../src/daemon/workflow";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const ROUTING = "agentory/threads/1795388700-greet/routing.md";
const ROW = `the row \`Workflow\` of ${ROUTING}`;
const KEY = "the key `Workflow` of agentory/config.json";
const NAME_SAYS = "It holds one workflow's name, lower-case letters and digits in parts joined by single hyphens, as `owl-chain` or the name of a file of agentory/workflows/.";

/** A `config.json` whose key `Workflow` holds `value`, beside the keys every root holds. */
const config = (value: unknown): string => JSON.stringify({ "Broad gate": "true", Workflow: value });

describe("the choice of a work item's workflow", () => {
  it("is the row's name whatever the key says, the key's where no row stands, and the Owl Chain where neither names one, a `config.json` that holds no JSON object holding no key; `owl-chain` names the Owl Chain in either (acceptance row 3 of #347)", () => {
    expect(workflowChosen(["mine"], ROUTING, config("other"))).toEqual({ name: "mine", namedBy: ROW });
    expect(workflowChosen([], ROUTING, config("mine-2"))).toEqual({ name: "mine-2", namedBy: KEY });
    expect(workflowChosen([], ROUTING, JSON.stringify({ "Broad gate": "true" }))).toEqual({ name: OWL_CHAIN, namedBy: null });
    expect(workflowChosen([OWL_CHAIN], ROUTING, config("mine"))).toEqual({ name: OWL_CHAIN, namedBy: ROW });
    expect(workflowChosen([], ROUTING, config(OWL_CHAIN))).toEqual({ name: OWL_CHAIN, namedBy: KEY });
    for (const text of [null, "{ not json", "[]", '"mine"', "null"]) expect(workflowChosen([], ROUTING, text), String(text)).toEqual({ name: OWL_CHAIN, namedBy: null });
    // A byte order mark an editor wrote is read past, as every reader of the config reads it.
    expect(workflowChosen([], ROUTING, `﻿${config("mine")}`)).toEqual({ name: "mine", namedBy: KEY });
  });

  it("refuses a row written twice, with no name or a value outside the name's grammar, naming the routing and the row, and a key that holds no string, an empty one or no name, naming `config.json` and the key, whatever the other holds (acceptance row 5 of #347)", () => {
    const row = (part: string): string => `The row \`Workflow\` of ${ROUTING} does not read: ${part}. ${NAME_SAYS}`;
    const key = (part: string): string => `The key \`Workflow\` of agentory/config.json does not read: ${part}. ${NAME_SAYS}`;
    const cases: [readonly string[], string | null, string][] = [
      [["mine", "mine"], config("mine"), row("it is written twice")],
      [[""], config("mine"), row("it holds no name")],
      [["Mine"], null, row("`Mine` is no workflow's name")],
      [["mine--two"], null, row("`mine--two` is no workflow's name")],
      [["`mine`"], null, row("``mine`` is no workflow's name")],
      [[], config(3), key("it holds 3, which is no string")],
      [[], config(null), key("it holds null, which is no string")],
      [[], config(""), key("it holds an empty string")],
      [[], config("my workflow"), key('"my workflow" is no workflow\'s name')],
      [[], config("-mine"), key('"-mine" is no workflow\'s name')],
    ];
    for (const [rows, text, says] of cases) {
      expect(() => workflowChosen(rows, ROUTING, text), says).toThrow(says);
      expect(() => workflowChosen(rows, ROUTING, text), says).toThrow(WorkflowRefusal);
    }
  });

  describe("read at the work item's commit", () => {
    /** A repository whose commits each change the choice or the files: the key naming `mine` with its file, the key naming a workflow with no file, the row naming the Owl Chain, and the file of `owl-chain` beside the row. */
    const commits = world(() => {
      const made = temporaryRepository();
      const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
      const mine = { ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, documents: ["./guide.md"], model: "sonnet" } } };
      const routing = (rows: string[]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", ...rows, "| Branch | feat/greet |", ""].join("\n");
      write(made.repo, ROUTING, routing([]));
      write(made.repo, "agentory/config.json", config("mine"));
      write(made.repo, "agentory/workflows/mine.json", JSON.stringify(mine));
      write(made.repo, "agentory/workflows/mine/guide.md", "# The guide\n");
      const byKey = commitAll(made.repo, "feat: the repository runs its own workflow");
      write(made.repo, "agentory/config.json", config("gone"));
      const noFile = commitAll(made.repo, "chore: name a workflow with no file");
      write(made.repo, ROUTING, routing(["| Workflow | owl-chain |"]));
      const byRow = commitAll(made.repo, "chore: run the Owl Chain");
      write(made.repo, "agentory/workflows/owl-chain.json", "{}\n");
      const owlChainHeld = commitAll(made.repo, "chore: commit a file of the Owl Chain's name");
      return { base: made.base, repo: made.repo, byKey, noFile, byRow, owlChainHeld };
    });

    it("reads the row, the key and the workflow's files as each commit holds them, and refuses a name whose file the commit does not hold and a commit that holds the file of `owl-chain`, whichever workflow the row and the key name (acceptance rows 3, 5 and 7 of #347, H4)", async () => {
      const at = await commits.copy(cleanups);
      const directory = join(at.repo, "agentory/threads/1795388700-greet");
      // An edit no commit holds chooses nothing.
      writeFileSync(join(at.repo, "agentory/config.json"), config(OWL_CHAIN));
      const mine = await workItemWorkflow(at.repo, directory, at.byKey, BUNDLE);
      expect([mine.workflow, stageFor(mine, { role: "proofer", stage: "round" }).model, stageFor(mine, { role: "proofer", stage: "round" }).own]).toEqual(["mine", "sonnet", new Map([["agentory/workflows/mine/guide.md", "# The guide\n"]])]);
      // A work item with no directory holds no routing, and the key alone chooses.
      expect((await workItemWorkflow(at.repo, null, at.byKey, BUNDLE)).workflow).toBe("mine");
      await expect(workItemWorkflow(at.repo, directory, at.noFile, BUNDLE)).rejects.toThrow(new WorkflowRefusal(`The workflow gone that ${KEY} names has no file: the work item's commit holds no agentory/workflows/gone.json.`));
      expect(await workItemWorkflow(at.repo, directory, at.byRow, BUNDLE)).toEqual(loadWorkflow(BUNDLE));
      const owlChainSays = "The work item's commit holds agentory/workflows/owl-chain.json, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.";
      await expect(workItemWorkflow(at.repo, directory, at.owlChainHeld, BUNDLE)).rejects.toThrow(new WorkflowRefusal(owlChainSays));
      // With no routing the key names `gone`, and the file of `owl-chain` is refused before the name is looked for.
      await expect(workItemWorkflow(at.repo, null, at.owlChainHeld, BUNDLE)).rejects.toThrow(new WorkflowRefusal(owlChainSays));
    });

    it("gives the choice a commit holds, whatever files it holds, and refuses one that does not read with its sentence (H6)", async () => {
      const at = await commits.copy(cleanups);
      const directory = join(at.repo, "agentory/threads/1795388700-greet");
      expect(await workflowChoiceAt(at.repo, directory, at.byKey)).toEqual({ name: "mine", namedBy: KEY });
      expect(await workflowChoiceAt(at.repo, directory, at.byRow)).toEqual({ name: OWL_CHAIN, namedBy: ROW });
      // The choice is a name: a name whose file the commit does not hold is the launch's refusal.
      expect(await workflowChoiceAt(at.repo, null, at.noFile)).toEqual({ name: "gone", namedBy: KEY });
      write(at.repo, "agentory/config.json", config(""));
      const refused = commitAll(at.repo, "chore: empty the key");
      await expect(workflowChoiceAt(at.repo, null, refused)).rejects.toThrow(new WorkflowRefusal(`The key \`Workflow\` of agentory/config.json does not read: it holds an empty string. ${NAME_SAYS}`));
    });
  });

  describe("the inspector module of the work item's workflow, read at the work item's commit", () => {
    /** A repository whose key names `mine`, which names the module `m` with a guide and a record of its folder, then commits that change the module's guide, name the Owl Chain beside a module file of its name, and name a module by no name. */
    const commits = world(() => {
      const made = temporaryRepository();
      const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
      const module = { inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["./guide.md"], provider: "claude", model: "haiku" }, record: "./record.md" };
      write(made.repo, "agentory/config.json", config("mine"));
      write(made.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
      write(made.repo, "agentory/inspectors/m.json", JSON.stringify(module));
      write(made.repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
      write(made.repo, "agentory/inspectors/m/record.md", "# The record of m\n");
      const named = commitAll(made.repo, "feat: the repository's workflow names its own module");
      write(made.repo, "agentory/inspectors/m/guide.md", "# The guide of m, changed\n");
      const changed = commitAll(made.repo, "docs: change m's guide");
      write(made.repo, "agentory/config.json", config(OWL_CHAIN));
      write(made.repo, "agentory/inspectors/owl-chain.json", "{}\n");
      const owlChainHeld = commitAll(made.repo, "chore: run the Owl Chain beside a module file of its name");
      write(made.repo, "agentory/config.json", config("mine"));
      write(made.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "M" }));
      git(made.repo, "rm", "--quiet", "agentory/inspectors/owl-chain.json");
      const noName = commitAll(made.repo, "chore: name a module by no name");
      return { base: made.base, repo: made.repo, named, changed, owlChainHeld, noName };
    });

    it("reads the module the workflow names, its documents and its template as each commit holds them, so a commit that changes them is followed from the next read, and refuses every work item whose commit holds the module file of `owl-chain`, whichever workflow it runs (acceptance rows 6 and 12, H3, H4 of #348)", async () => {
      const at = await commits.copy(cleanups);
      writeFileSync(join(at.repo, "agentory/inspectors/m/guide.md"), "# An edit no commit holds\n");
      const inspection = async (commit: string) => stageFor(await workItemWorkflow(at.repo, null, commit, BUNDLE), { role: "inspector", stage: "inspection" });
      expect(await workItemWorkflow(at.repo, null, at.named, BUNDLE)).toMatchObject({ workflow: "mine", inspector: "m", record: "agentory/inspectors/m/record.md" });
      expect(await inspection(at.named)).toMatchObject({ agent: "agents/inspector.md", documents: ["agentory/inspectors/m/guide.md"], template: "agentory/inspectors/m/record.md", model: "haiku", own: new Map([["agentory/inspectors/m/guide.md", "# The guide of m\n"], ["agentory/inspectors/m/record.md", "# The record of m\n"]]) });
      expect((await inspection(at.changed)).own?.get("agentory/inspectors/m/guide.md")).toBe("# The guide of m, changed\n");
      const owlChainSays = "The work item's commit holds agentory/inspectors/owl-chain.json, and the name owl-chain is the Owl Chain's, which Owlery ships, so Owlery starts no stage of the work item while that file stands. Rename the file or remove it, and commit the change.";
      await expect(workItemWorkflow(at.repo, null, at.owlChainHeld, BUNDLE)).rejects.toThrow(new WorkflowRefusal(owlChainSays));
      await expect(workItemWorkflow(at.repo, null, at.noName, BUNDLE)).rejects.toThrow("The workflow file agentory/workflows/mine.json is refused at `inspector`: it names \"M\"");
    });

    it("gives the names a verdict block holds: the workflow the commit chooses and the module it names there, the Owl Chain's under the Owl Chain, and refuses a module by no name, a workflow file that holds no JSON object and a name whose file the commit does not hold (acceptance row 10, H7 of #348)", async () => {
      const at = await commits.copy(cleanups);
      expect(await inspectorChoiceAt(at.repo, null, at.named)).toEqual({ workflow: "mine", inspector: "m" });
      expect(await inspectorChoiceAt(at.repo, null, at.owlChainHeld)).toEqual({ workflow: OWL_CHAIN, inspector: OWL_CHAIN });
      await expect(inspectorChoiceAt(at.repo, null, at.noName)).rejects.toThrow(new WorkflowRefusal("The workflow file agentory/workflows/mine.json is refused at `inspector`: it names \"M\", and a workflow names the Owl Chain's module owl-chain or a repository's own by its name, lower-case letters and digits in parts joined by single hyphens, whose file is agentory/inspectors/<name>.json."));
      write(at.repo, "agentory/workflows/mine.json", "[]\n");
      const listed = commitAll(at.repo, "chore: make the workflow file a list");
      await expect(inspectorChoiceAt(at.repo, null, listed)).rejects.toThrow(new WorkflowRefusal("The workflow file agentory/workflows/mine.json holds no JSON object, so no inspector module is named in it."));
      git(at.repo, "rm", "--quiet", "agentory/workflows/mine.json");
      const removed = commitAll(at.repo, "chore: remove the workflow file");
      await expect(inspectorChoiceAt(at.repo, null, removed)).rejects.toThrow(new WorkflowRefusal("The workflow mine that the key `Workflow` of agentory/config.json names has no file: the work item's commit holds no agentory/workflows/mine.json."));
    });
  });

  describe("what the branch changed of the work item's workflow", () => {
    /**
     * A branch `feat/greet` off `main` whose key names `mine`: `main` holds the
     * workflow's file and a document of its folder, then gains a second
     * document that the branch takes by a merge, and the branch's own commit
     * then changes the file, adds a document, and adds a file beside the
     * folder whose name opens with `mine` and a file outside the records root.
     * A later commit names the Owl Chain and adds a file of its name, which
     * the launch refuses and the prompts do not name.
     */
    const branch = world(() => {
      const made = temporaryRepository();
      const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as { stages: Record<string, object> };
      const mine = (model: string): string => JSON.stringify({ ...owlChain, workflow: "mine", stages: { ...owlChain.stages, round: { ...owlChain.stages.round, model } } });
      write(made.repo, "agentory/config.json", config("mine"));
      write(made.repo, "agentory/workflows/mine.json", mine("sonnet"));
      write(made.repo, "agentory/workflows/mine/guide.md", "# The guide\n");
      const cut = commitAll(made.repo, "feat: the repository runs its own workflow");
      git(made.repo, "checkout", "--quiet", "-b", "feat/greet");
      git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: start the work");
      const forked = git(made.repo, "rev-parse", "HEAD").trim();
      git(made.repo, "checkout", "--quiet", "main");
      write(made.repo, "agentory/workflows/mine/base.md", "# The base's document\n");
      commitAll(made.repo, "docs: a document of the base's");
      git(made.repo, "checkout", "--quiet", "feat/greet");
      git(made.repo, "merge", "--quiet", "--no-edit", "main");
      const merged = git(made.repo, "rev-parse", "HEAD").trim();
      write(made.repo, "agentory/workflows/mine.json", mine("haiku"));
      write(made.repo, "agentory/workflows/mine/added.md", "# Added by the branch\n");
      write(made.repo, "agentory/workflows/minefield.json", "{}\n");
      write(made.repo, "src/a.ts", "export {};\n");
      const changed = commitAll(made.repo, "chore: change the workflow mine");
      write(made.repo, "agentory/config.json", config(OWL_CHAIN));
      write(made.repo, "agentory/workflows/owl-chain.json", "{}\n");
      const owlChainRun = commitAll(made.repo, "chore: run the Owl Chain beside a file of its name");
      write(made.repo, "agentory/config.json", config("Mine"));
      const refused = commitAll(made.repo, "chore: name no workflow");
      return { base: made.base, repo: made.repo, cut, forked, merged, changed, owlChainRun, refused };
    });

    it("names each path of the file and the folder of the workflow the head chooses that differs between the head and the commit it last shared with the base, a file the branch added among them, and none a merge of the base alone brought, none beside the folder, none for the Owl Chain, though the branch added a file of its name, and none where the choice does not read (acceptance row 15 of #347, H8)", async () => {
      const at = await branch.copy(cleanups);
      expect(await workflowChanged(at.repo, null, at.forked, "main")).toBeNull();
      // The merge brought `base.md`, which no commit of the branch's own changed.
      expect(await workflowChanged(at.repo, null, at.merged, "main")).toBeNull();
      expect(await workflowChanged(at.repo, null, at.changed, "main")).toEqual({ workflow: "mine", paths: ["agentory/workflows/mine.json", "agentory/workflows/mine/added.md"] });
      // Read against the commit the branch was cut at, the merge's document differs too.
      expect(await workflowChanged(at.repo, null, at.changed, at.cut)).toEqual({ workflow: "mine", paths: ["agentory/workflows/mine.json", "agentory/workflows/mine/added.md", "agentory/workflows/mine/base.md"] });
      expect(await workflowChanged(at.repo, null, at.owlChainRun, "main")).toBeNull();
      // A choice that does not read is the launch's refusal, which names it.
      expect(await workflowChanged(at.repo, null, at.refused, "main")).toBeNull();
    });
  });
});
