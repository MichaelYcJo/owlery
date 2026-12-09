// layer: logic
// The choice of a work item's workflow from the names its routing and its
// records root's `config.json` give (`src/daemon/workflow-choice.ts#workflowChosen`):
// the row's name, then the key's, then the Owl Chain, and the refusal of a
// name that does not read. Each case gives the row's values and the config's
// text and starts no process; the reads at a repository's commits are
// `workflow-choice.test.ts`'s.
import { describe, expect, it } from "vitest";
import { workflowChosen } from "../src/daemon/workflow-choice";
import { OWL_CHAIN, WorkflowRefusal } from "../src/daemon/workflow";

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
});
