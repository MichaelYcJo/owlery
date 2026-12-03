// layer: process
// Which workflow a work item runs (`src/daemon/workflow-choice.ts`): the row
// `Workflow` of its routing, then the key `Workflow` of the records root's
// `config.json`, then the Owl Chain, and the refusal of a choice that does not
// read. The cases of the choice call it with the row's values and the
// config's text, and one case reads the work item's workflow at the commits of
// a repository with git.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { workItemWorkflow, workflowChosen } from "../src/daemon/workflow-choice";
import { OWL_CHAIN, WorkflowRefusal, loadWorkflow, stageFor } from "../src/daemon/workflow";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { temporaryRepository } from "./repositories";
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
  });
});
