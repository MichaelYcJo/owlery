// layer: logic
// The routing a work item's chain writes at a first start, with the route a
// pane's environment names, the questions of a model in the batch and the
// route question a pane puts. Each case calls the function with the answers
// it is given.
import { describe, expect, it } from "vitest";
import { changedInView, rerouted, routingText, judgedRoutingText, modelQuestions, JUDGED_ROWS, type RouteAnswer, routeAnswerOf, routeQuestions } from "../src/daemon/chain/routing";
import { declaredBranch, routeApplies, routedModelsOf, routeRows, routingAnswer } from "../src/daemon/routing-declaration";
import { DESTINATION_LABELS, ROUTE_OPTIONS, type RouteName } from "../src/shared/protocol-route";
import { OWL_CHAIN_SKELETON, SKELETONS, SKELETON_NAMES } from "../src/shared/protocol-skeletons";
import { NAME } from "./chain-work-item";

const HEAD = "c".repeat(40);

describe("a question of a model in the batch (`modelQuestions`)", () => {
  const left = routingText(NAME, "owlery/cleared-work", "2026-11-29", null, { route: "left", destination: "pull-request", answered: "2026-11-29" });
  const GROUNDS = "The change is one heading's words; the rounds of 2 work items ran on Sonnet.";

  it("keeps each recommendation in the judged block as a `recommends:` line, in its order, where it is given one, and writes none where it is given none (scenario 15)", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [
      { stage: "round", model: "sonnet", grounds: GROUNDS },
      { stage: "inspection", model: "fable", grounds: "It reads the protocol." },
    ]);
    expect(judged).toContain(`\ngrounds: It changes the protocol.\nrecommends: round sonnet: ${GROUNDS}\nrecommends: inspection fable: It reads the protocol.\n\`\`\``);
    expect(routeRows(judged)?.left?.judged?.grounds).toBe("It changes the protocol.");
    expect(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30")).not.toContain("recommends:");
    // The judgment made again writes the block anew, with what it is given.
    expect(judgedRoutingText(judged, { route: "whole", grounds: "Again.", look: null }, null, "2026-12-01")).not.toContain("recommends:");
  });

  it("records each model applied inside a stage's range as an `applies:` line after the recommendations, naming the model it was brought from where the range moved it, reads each back with its line, and keeps each a judgment made again is given (#699, H4, scenarios 7, 8 and 13)", () => {
    const applies = [
      { stage: "round", model: "sonnet", from: null, grounds: GROUNDS },
      { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract." },
    ] as const;
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [{ stage: "inspection", model: "fable", grounds: "It reads the protocol." }], applies);
    expect(judged).toContain(`\ngrounds: It changes the protocol.\nrecommends: inspection fable: It reads the protocol.\napplies: round sonnet: ${GROUNDS}\napplies: judgment opus in place of fable: The rounds weigh a contract.\n\`\`\``);
    const at = judged.split("\n").findIndex((line) => line.startsWith("applies:")) + 1;
    expect(routeApplies(judged)).toEqual([
      { stage: "round", model: "sonnet", from: null, grounds: GROUNDS, line: at },
      { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract.", line: at + 1 },
    ]);
    // The recommendations are asked in the batch, and an applied model is not.
    expect(modelQuestions(judged).map(({ sets }) => sets)).toEqual(["model inspection"]);
    // The judgment made again on the built diff is given the lines it keeps, and writes them anew.
    const again = judgedRoutingText(judged, { route: "inspection", grounds: "Again.", look: null }, HEAD, "2026-12-01", [], routeApplies(judged));
    expect(routeApplies(again).map(({ line, ...kept }) => kept)).toEqual(applies);
    expect(again).not.toContain("recommends:");
    expect(routeApplies(left)).toEqual([]);
  });

  it("gives a work item's view each stage the `Models` row names, in the order of the stages, with the grounds of the `applies:` line that names the stage and the row's model and the model the range brought it from, with none where the row names another model, and none from a route block written twice; nothing where no row stands (#699, H5, scenario 15)", () => {
    const applies = [
      { stage: "build", model: "opus", from: null, grounds: "The person chose another model since." },
      { stage: "round", model: "sonnet", from: null, grounds: GROUNDS },
      { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract." },
    ] as const;
    const rowed = routingText(NAME, "owlery/cleared-work", "2026-11-29", null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, null, new Map([["judgment", "opus"], ["build", "haiku"], ["round", "sonnet"]]));
    const judged = judgedRoutingText(rowed, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [], applies);
    expect(routedModelsOf(judged)).toEqual([
      { stage: "build", model: "haiku", applied: null },
      { stage: "round", model: "sonnet", applied: { grounds: GROUNDS, from: null } },
      { stage: "judgment", model: "opus", applied: { grounds: "The rounds weigh a contract.", from: "fable" } },
    ]);
    expect(routedModelsOf(left)).toBeNull();
    const twice = `${judged}\n${judged.slice(judged.indexOf("```iadd\nroute:"))}`;
    expect(routeApplies(twice)).toEqual([]);
  });

  it("takes out of the `Models` row, with the `route` block and its `applies:` lines, each stage whose model a line names, in the batch's route answer and in the view's change of the route, keeps a model no line names or a line names another model for, and takes the row out where none is left, so the view's fact names the person's own models alone (#699, H4, H5, scenarios 18 and 19)", () => {
    const applies = [
      { stage: "build", model: "opus", from: null, grounds: "The person chose another model since." },
      { stage: "round", model: "sonnet", from: null, grounds: GROUNDS },
      { stage: "judgment", model: "opus", from: "fable", grounds: "The rounds weigh a contract." },
    ] as const;
    const judgedWith = (models: [string, string][]): string => {
      const rowed = routingText(NAME, "owlery/cleared-work", "2026-11-29", null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, null, new Map(models as never));
      return judgedRoutingText(rowed, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [], applies);
    };
    const mixed = judgedWith([["judgment", "opus"], ["build", "haiku"], ["round", "sonnet"]]);
    const batch = rerouted(mixed, "inspection", "2026-12-01");
    const viewed = changedInView(mixed, { route: "whole", destination: "stop" }, "Why.", "2026-12-01");
    for (const after of [batch, viewed]) {
      expect(after).toContain("\n| Models | build: haiku |\n");
      expect([after.includes("applies:"), routeApplies(after)]).toEqual([false, []]);
      expect(routedModelsOf(after)).toEqual([{ stage: "build", model: "haiku", applied: null }]);
    }
    const all = judgedWith([["judgment", "opus"], ["round", "sonnet"]]);
    for (const after of [rerouted(all, "inspection", "2026-12-01"), changedInView(all, { route: "review", destination: "stop" }, "Why.", "2026-12-01")]) {
      expect([after.includes("| Models |"), routedModelsOf(after)]).toEqual([false, null]);
    }
  });

  it("leaves the `Models` row as it stands where a person's route takes out a block that applied no model of it, and where the row does not read (#699, scenarios 18 and 19)", () => {
    const row = (text: string, value: string): string => text.replace(/^\| Models \| .* \|$/mu, `| Models | ${value} |`);
    const rowed = routingText(NAME, "owlery/cleared-work", "2026-11-29", null, { route: "left", destination: "pull-request", answered: "2026-11-29" }, null, new Map([["build", "haiku"], ["round", "sonnet"]]));
    const applies = [{ stage: "round", model: "sonnet", from: null, grounds: GROUNDS }] as const;
    const judged = judgedRoutingText(rowed, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [], applies);
    // No line names a stage of the row, and the row is written in an order of the person's own: it is not rewritten.
    const plain = row(judgedRoutingText(rowed, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30"), "round: sonnet, build: haiku");
    // The row does not read while a line stands, so the person's route takes the block out and leaves the row.
    const unread = row(judged, "build: gpt");
    for (const [text, value] of [[plain, "round: sonnet, build: haiku"], [unread, "build: gpt"]] as const) {
      for (const after of [rerouted(text, "inspection", "2026-12-01"), changedInView(text, { route: "whole", destination: "stop" }, "Why.", "2026-12-01")]) {
        expect([after.includes(`\n| Models | ${value} |\n`), after.includes("```iadd")]).toEqual([true, false]);
      }
    }
  });

  it("asks which model each recommended stage runs on, by its word, with the recommendation's grounds, every choice as an option and the recommended one as the default, and asks none where the block holds no recommendation (scenario 12)", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [{ stage: "round", model: "sonnet", grounds: GROUNDS }]);
    expect(modelQuestions(judged)).toEqual([
      {
        asks: 'Which model does "Review rounds" run on?',
        grounds: GROUNDS,
        by: "orchestrator",
        sets: "model round",
        options: [
          { label: "Fable", implies: "" },
          { label: "Opus", implies: "" },
          { label: "Sonnet", implies: "The orchestrator's recommendation for this work item." },
          { label: "Haiku", implies: "" },
        ],
        default: "Sonnet",
      },
    ]);
    expect(modelQuestions(judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30"))).toEqual([]);
    expect(modelQuestions(left)).toEqual([]);
  });

  it("throws, naming the line, for a hand's line that recommends the frame or no stage, and one that names no model", () => {
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, "2026-11-30", [{ stage: "round", model: "sonnet", grounds: GROUNDS }]);
    const at = judged.split("\n").findIndex((line) => line.startsWith("recommends:")) + 1;
    expect(() => modelQuestions(judged.replace("recommends: round sonnet", "recommends: frame sonnet"))).toThrow(`line ${String(at)} of the routing recommends a model for \`frame\`, and the orchestrator recommends one for a stage of build, round, fix-pass, inspection or judgment`);
    expect(() => modelQuestions(judged.replace("recommends: round sonnet", "recommends: round gpt"))).toThrow(`line ${String(at)} of the routing recommends the model \`gpt\`, and a model is one of fable, opus, sonnet or haiku`);
  });
});

describe("the routing a first start writes", () => {
  it("declares the branch through the review chain, names the session as planner and implementer, and holds no Automation row but where an answer is given, which it holds before the branch's row with a sentence on who gave it", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23");
    expect(declaredBranch(text)).toBe("owlery/cleared-work");
    expect(text.split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | open the pull request |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Branch | owlery/cleared-work |",
      "",
      "Answered 2026-11-23 by Owlery, at the first start of the work item's chain.",
      "",
      "## Why this way",
      "",
      "The branch was built in the person's own session, and its chain was started for an inspection of it.",
      "",
    ]);
    for (const answer of ["yes", "no"] as const) {
      const answered = routingText(NAME, "owlery/cleared-work", "2026-11-23", answer);
      expect(answered.split("\n")).toEqual(text.replace("| Branch |", `| Automation | ${answer} |\n| Branch |`).replace("an inspection of it.", "an inspection of it. The session that started the chain gave the answer on `Automation`.").split("\n"));
      expect([declaredBranch(answered), routingAnswer(answered, "Automation")]).toEqual(["owlery/cleared-work", answer]);
    }
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null)).toBe(text);
    expect(routingAnswer(text, "Automation")).toBeNull();
  });

  it("declares the branch of a work item made from an issue with no route given with the rows a first start writes, no Automation row, and a line that says Owlery answered it at the creation from that issue", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, 7);
    expect(declaredBranch(text)).toBe("owlery/cleared-work");
    expect(text.split("\n").slice(0, 10)).toEqual(routingText(NAME, "owlery/cleared-work", "2026-11-23").split("\n").slice(0, 10));
    expect(text.split("\n").slice(10)).toEqual([
      "Answered 2026-11-23 by Owlery, at the work item's creation from issue #7.",
      "",
      "## Why this way",
      "",
      "The work item was made from issue #7, which `issue.md` beside this file holds as it stood then. The person's own session plans and builds the work, and the work goes through the review chain to a pull request.",
      "",
    ]);
    expect(routingAnswer(text, "Automation")).toBeNull();
  });

  it("answers who implemented as the routing's row says it, which a verdict names as a builder: the session of a routing the daemon wrote, another answer as it stands, and none where no such row stands, where the row is written twice, and where a renderer hides it", () => {
    const text = routingText(NAME, "owlery/cleared-work", "2026-11-23");
    expect(routingAnswer(text, "Implementation")).toBe("the session");
    expect(routingAnswer(text.replace("| Implementation | the session |", "| Implementation | crafter |"), "Implementation")).toBe("crafter");
    expect(routingAnswer(text.replace("| Implementation | the session |\n", ""), "Implementation")).toBeNull();
    expect(routingAnswer(text.replace("| Implementation | the session |", "| Implementation | crafter |\n| Implementation | the session |"), "Implementation")).toBeNull();
    expect(routingAnswer(text.replace("| Implementation | the session |", "<!--\n| Implementation | the session |\n-->"), "Implementation")).toBeNull();
    expect(routingAnswer("", "Implementation")).toBeNull();
  });

  const answer = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]): RouteAnswer => ({ route, destination, answered: "2026-11-29" });

  it("writes the rows of the route and the destination the person chose, as `docs/iadd.md` *A work item's route* gives them, with the day of the answer and the window's words, and today's text where no answer is given", () => {
    const rows = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]) => routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination)));
    // A routing written with no choice of models holds no `Models` row, so it chooses none, and no `Workflow` row, which no code of Owlery writes.
    const whole = { review: "through the review chain", destination: "open the pull request", inspection: "the inspector", merge: "the person", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: null, models: { reads: true, choice: new Map() }, workflow: [] };
    expect(rows("whole", "pull-request")).toEqual(whole);
    expect(rows("whole", "stop")).toEqual({ ...whole, destination: "stop before the pull request" });
    expect(rows("whole", "merge")).toEqual({ ...whole, merge: "Owlery" });
    expect(rows("left", "merge")).toEqual({ ...whole, merge: "Owlery", left: { judged: null } });
    expect(rows("inspection", "pull-request")).toEqual({ ...whole, review: "straight to the PR" });
    expect(rows("inspection", "merge")).toEqual({ ...whole, review: "straight to the PR", merge: "Owlery" });
    expect(rows("review", "stop")).toEqual({ ...whole, destination: "stop before the pull request", inspection: "none" });

    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("review", "stop")).split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | stop before the pull request |",
      "| Inspection | none |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Branch | owlery/cleared-work |",
      "",
      'Answered 2026-11-29 by the person, in the "New work item" form of Owlery\'s window.',
      "",
      "## Why this way",
      "",
      'The person chose the route "Review only" and "Stop at the branch". The person\'s own session plans and builds the work.',
      "",
    ]);
    const merged = routingText(NAME, "owlery/cleared-work", "2026-11-23", "no", answer("inspection", "merge"));
    expect(merged).toContain("| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n| Merge | Owlery |\n| Planning | the session |\n| Implementation | the session |\n| Automation | no |\n| Branch | owlery/cleared-work |\n");
    expect(merged).toContain('The person chose the route "Inspection only" and "Merge into the work item\'s base". The person\'s own session plans and builds the work. The session that started the chain gave the answer on `Automation`.\n');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("whole", "pull-request"))).toContain('\n| Merge | the person |\n');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("whole", "pull-request"))).toContain('The person chose the route "Whole Owl Chain" and "Open the pull request".');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null)).toBe(routingText(NAME, "owlery/cleared-work", "2026-11-23"));
  });

  it("writes the whole Owl Chain's rows and `Automation` `yes` for a route left to the orchestrator, and ends *Why this way* with who judges the route and the `route` block that waits for its judgment", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "pull-request"));
    expect(left.split("\n")).toEqual([
      `# Routing: ${NAME}`,
      "",
      "| Axis | Answer |",
      "|---|---|",
      "| Review | through the review chain |",
      "| Destination | open the pull request |",
      "| Inspection | the inspector |",
      "| Merge | the person |",
      "| Planning | the session |",
      "| Implementation | the session |",
      "| Automation | yes |",
      "| Branch | owlery/cleared-work |",
      "",
      "Answered 2026-11-29 by the person, who left the route to the orchestrator.",
      "",
      "## Why this way",
      "",
      'The person left the route to the orchestrator and chose "Open the pull request". The run goes on without stopping for a question. The person\'s own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.',
      "",
      "```iadd",
      "route: left to the orchestrator",
      "```",
      "",
    ]);
    expect(routeRows(left)?.left).toEqual({ judged: null });
    expect(routingAnswer(left, "Automation")).toBe("yes");
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", "yes", answer("left", "pull-request"))).toBe(left);
    for (const route of ["whole", "inspection", "review"] as const) expect(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, "stop")))?.left, route).toBeNull();
  });

  it("writes for a creation from an issue whose route is left to the orchestrator who judges the route, then the issue it was made from, which closes the prose, then the `route` block that waits for the judgment (*Scope* item 1)", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "pull-request"), 7);
    expect(left).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator.\n");
    expect(left.endsWith("The person's own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain. The work item was made from issue #7, which `issue.md` beside this file holds as it stood then.\n\n```iadd\nroute: left to the orchestrator\n```\n")).toBe(true);
    expect(routeRows(left)?.left).toEqual({ judged: null });
  });

  it("writes each of the four judged routes into a routing left to it as `JUDGED_ROWS` gives its `Review` and `Inspection` rows, with the block's four lines and every other line as it was, `Destination` and `Merge` among them", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "merge"));
    const before = left.split("\n");
    const rows: Record<keyof typeof JUDGED_ROWS, [string, string]> = { whole: ["through the review chain", "the inspector"], inspection: ["straight to the PR", "the inspector"], review: ["through the review chain", "none"], direct: ["straight to the PR", "none"] };
    for (const [route, [review, inspection]] of Object.entries(rows) as [keyof typeof JUDGED_ROWS, [string, string]][]) {
      expect(JUDGED_ROWS[route], route).toEqual({ review, inspection });
      const judged = judgedRoutingText(left, { route, grounds: `Judged ${route}.`, look: route === "direct" ? "Read the hero." : null }, HEAD, "2026-11-30");
      expect(judged.split("\n"), route).toEqual([
        ...before.slice(0, 4),
        `| Review | ${review} |`,
        "| Destination | open the pull request |",
        `| Inspection | ${inspection} |`,
        "| Merge | Owlery |",
        ...before.slice(8, -3),
        "route: left to the orchestrator",
        "judged: 2026-11-30",
        `read: ${HEAD}`,
        "by: orchestrator",
        `grounds: Judged ${route}.`,
        "```",
        "",
      ]);
      expect(routeRows(judged), route).toEqual({ review, destination: "open the pull request", inspection, merge: "Owlery", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: { judged: { day: "2026-11-30", read: HEAD, by: "orchestrator", grounds: `Judged ${route}.` } }, models: { reads: true, choice: new Map() }, workflow: [] });
    }
    // A routing whose `Inspection` row is absent or written twice reads as `the inspector`, so a route that takes no inspection is refused there, and nothing is written.
    const routed = { route: "review" as const, grounds: "Rounds alone.", look: null };
    for (const unread of [left.replace("| Inspection | the inspector |\n", ""), left.replace("| Inspection | the inspector |", "| Inspection | the inspector |\n| Inspection | the inspector |")]) {
      expect(() => judgedRoutingText(unread, routed, null, "2026-11-30")).toThrow("the routing's rows do not read as the route judged, `Review` `through the review chain` with `Inspection` `none`: a row of the two is absent or written twice");
      expect(() => judgedRoutingText(unread, { route: "direct", grounds: "Taste.", look: "Read the hero." }, null, "2026-11-30")).toThrow("the routing's rows do not read as the route judged, `Review` `straight to the PR` with `Inspection` `none`: a row of the two is absent or written twice");
    }
  });

  it("writes the orchestrator's judgment into a routing left to it: the `Review` row of the route judged, `Inspection` `the inspector`, and the block's four lines, with every other line as it was", () => {
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("left", "merge"));
    const grounds = { route: "inspection" as const, grounds: "One heading's words change,\nand nothing a check reads.", look: null };
    const judged = judgedRoutingText(left, grounds, null, "2026-11-30");
    const before = left.split("\n");
    expect(judged.split("\n")).toEqual([
      ...before.slice(0, 4),
      "| Review | straight to the PR |",
      ...before.slice(5, -3),
      "route: left to the orchestrator",
      "judged: 2026-11-30",
      "read: nothing built",
      "by: orchestrator",
      "grounds: One heading's words change, and nothing a check reads.",
      "```",
      "",
    ]);
    expect(routeRows(judged)).toEqual({ review: "straight to the PR", destination: "open the pull request", inspection: "the inspector", merge: "Owlery", branch: "owlery/cleared-work", planning: "the session", implementation: "the session", left: { judged: { day: "2026-11-30", read: null, by: "orchestrator", grounds: "One heading's words change, and nothing a check reads." } }, models: { reads: true, choice: new Map() }, workflow: [] });
    const whole = judgedRoutingText(left.replace("| Inspection | the inspector |", "| Inspection | none |"), { route: "whole", grounds: "It changes the protocol.", look: null }, HEAD, "2026-11-30");
    expect(routeRows(whole)).toMatchObject({ review: "through the review chain", inspection: "the inspector", left: { judged: { read: HEAD, grounds: "It changes the protocol." } } });
    // A row written twice holds no value, which reads as `the inspector`, so the judgment leaves both lines as they stand.
    const twice = left.replace("| Inspection | the inspector |", "| Inspection | none |\n| Inspection | none |");
    expect(judgedRoutingText(twice, grounds, null, "2026-11-30")).toContain("| Inspection | none |\n| Inspection | none |\n");
    // A judgment made again, on the built diff, takes the earlier one's place in the block.
    const again = judgedRoutingText(judged, { route: "whole", grounds: "The build reaches the protocol.", look: null }, HEAD, "2026-12-01");
    expect(again.split("\n")).toEqual([...before.slice(0, -3), "route: left to the orchestrator", "judged: 2026-12-01", `read: ${HEAD}`, "by: orchestrator", "grounds: The build reaches the protocol.", "```", ""]);
    // A routing with no block that leaves the route to the orchestrator takes no judgment: the person's, and one whose two blocks leave it to nobody.
    for (const taken of [routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer("inspection", "merge")), `${left}\n\`\`\`iadd\nroute: left to the orchestrator\n\`\`\`\n`]) expect(() => judgedRoutingText(taken, grounds, null, "2026-11-30")).toThrow("the routing holds no `route` block that leaves the route to the orchestrator");
    // A commit the block does not take is the block reader's refusal.
    expect(() => judgedRoutingText(left, grounds, "c".repeat(64), "2026-11-30")).toThrow("does not read whole as `read: <value>`");
  });

  it("writes the rows of a route the person chose in a Claude Code pane as the form's, with the pane's answered line and *Why this way*", () => {
    const pane = (route: RouteAnswer["route"], destination: RouteAnswer["destination"]): RouteAnswer => ({ ...answer(route, destination), in: "pane" });
    for (const [route, destination] of [["whole", "pull-request"], ["left", "stop"], ["inspection", "stop"], ["review", "stop"]] as const) {
      expect(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane(route, destination))), `${route} ${destination}`).toEqual(routeRows(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination))));
    }
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane("inspection", "stop")).split("\n").slice(-6)).toEqual([
      "Answered 2026-11-29 by the person, in a Claude Code pane of Owlery.",
      "",
      "## Why this way",
      "",
      'The person chose the route "Inspection only" and "Stop at the branch" in a Claude Code pane of Owlery, before its first edit. The person\'s own session plans and builds the work.',
      "",
    ]);
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", "no", pane("review", "stop"))).toContain('\nThe person chose the route "Review only" and "Stop at the branch" in a Claude Code pane of Owlery, before its first edit. The person\'s own session plans and builds the work. The session that started the chain gave the answer on `Automation`.\n');
    const left = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, pane("left", "pull-request"));
    expect(routingAnswer(left, "Automation")).toBe("yes");
    expect(left).toContain("\nAnswered 2026-11-29 by the person, who left the route to the orchestrator in a Claude Code pane of Owlery.\n");
    expect(left).toContain('\nThe person left the route to the orchestrator in a Claude Code pane of Owlery and chose "Open the pull request". The run goes on without stopping for a question. The person\'s own session plans and builds the work. The orchestrator judges the route, and the block below holds its judgment once it is made. Until then the rows hold the whole Owl Chain.\n');
  });

  it("reads who answered from `OWLERY_ROUTE`'s `in`: a pane where it says `pane`, the form where it is absent or says `form`, and no route where it says anything else", () => {
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29","in":"pane"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29", in: "pane" });
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29","in":"form"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29" });
    expect(routeAnswerOf('{"route":"inspection","destination":"stop","answered":"2026-11-29"}')).toStrictEqual({ route: "inspection", destination: "stop", answered: "2026-11-29" });
    expect(routeAnswerOf('{"route":"direct","destination":null,"answered":"2026-11-29","in":"pane"}')).toBe("direct");
    for (const by of ['"window"', '"Pane"', "null", "1", '["pane"]'])
      for (const route of ['"route":"inspection","destination":"stop"', '"route":"direct","destination":null'])
        expect(routeAnswerOf(`{${route},"answered":"2026-11-29","in":${by}}`), `${route} ${by}`).toBeNull();
  });

  it("writes, for a work item made from an issue, the rows and the answer of the route the person chose, and closes its Why this way with the issue that issue.md holds", () => {
    const ISSUE = " The work item was made from issue #7, which `issue.md` beside this file holds as it stood then.";
    for (const [route, destination] of [["whole", "pull-request"], ["whole", "merge"], ["left", "stop"], ["inspection", "pull-request"], ["review", "stop"]] as const) {
      const lines = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination)).split("\n");
      // The prose of Why this way stands two lines under its heading; a route left to the orchestrator keeps its `route` block below that prose.
      const why = lines.indexOf("## Why this way") + 2;
      expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, answer(route, destination), 7).split("\n"), `${route} ${destination}`).toEqual([...lines.slice(0, why), `${lines[why] ?? ""}${ISSUE}`, ...lines.slice(why + 1)]);
    }
  });

  it("names the framer and the crafter in the routing of a hand-over, with no route given and under each route, and says in Why this way that the person handed the work over in the form, in place of the sentence that names the person's own session; every other routing names the session in both rows (#55, Scope item 2)", () => {
    const HANDED = 'Handed over 2026-11-23 by the person, in the "New work item" form of Owlery\'s window.';
    for (const given of [null, answer("whole", "pull-request"), answer("left", "stop"), answer("inspection", "stop"), answer("review", "stop")]) {
      const kept = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7);
      const handed = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7, new Map(), null, true);
      const said = given?.route ?? "none";
      expect([routingAnswer(kept, "Planning"), routingAnswer(kept, "Implementation")], said).toEqual(["the session", "the session"]);
      expect([routeRows(handed)?.planning, routeRows(handed)?.implementation], said).toEqual(["framer", "crafter"]);
      const rows = kept.replace("| Planning | the session |\n| Implementation | the session |", "| Planning | framer |\n| Implementation | crafter |");
      const why = given === null ? rows.replace("The person's own session plans and builds the work, and the work goes", `${HANDED} The work goes`) : rows.replace("The person's own session plans and builds the work.", HANDED);
      expect(handed, said).toBe(why);
      expect(handed, said).not.toContain("own session");
    }
  });

  it("names the dialog \"Open a release\" where a release's hand-over made the routing, in place of the form, under each route, keeps the hand-over's rows, and ends Why this way with the release's sentences, before the block a route left to the orchestrator holds (#919 H5)", () => {
    const SAYS = "The work item belongs to release 0.8.0.";
    for (const given of [null, answer("whole", "pull-request"), answer("left", "stop"), answer("inspection", "stop"), answer("review", "stop")]) {
      const handed = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7, new Map(), null, true);
      const released = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, given, 7, new Map(), null, true, OWL_CHAIN_SKELETON, SAYS);
      const said = given?.route ?? "none";
      // The rows, the line of the answer under them and the hand-over's sentence in the dialog's words, and the release's sentences at the end of Why this way's paragraph, before any block.
      const lines = handed.replaceAll('in the "New work item" form', 'in the dialog "Open a release"').split("\n");
      const why = lines.indexOf("## Why this way") + 2;
      expect(released.split("\n"), said).toEqual([...lines.slice(0, why), `${lines[why] ?? ""} ${SAYS}`, ...lines.slice(why + 1)]);
      expect(released, said).not.toContain('"New work item"');
    }
  });

  it("reads the route a pane's environment names in `OWLERY_ROUTE`: a route with its destination and the day, the direct route, and none for a value that does not read", () => {
    expect(routeAnswerOf('{"route":"review","destination":"stop","answered":"2026-11-29"}')).toEqual({ route: "review", destination: "stop", answered: "2026-11-29" });
    for (const route of ["whole", "left", "inspection"] as const) {
      for (const destination of ["stop", "pull-request", "merge"] as const) expect(routeAnswerOf(JSON.stringify({ route, destination, answered: "2026-11-29" })), `${route} ${destination}`).toEqual({ route, destination, answered: "2026-11-29" });
    }
    expect(routeAnswerOf('{"route":"direct","destination":null,"answered":"2026-11-29"}')).toBe("direct");
    for (const unread of [
      "",
      "review",
      "null",
      "[]",
      '{"route":"review","destination":"pull-request","answered":"2026-11-29"}',
      '{"route":"review","destination":"merge","answered":"2026-11-29"}',
      '{"route":"direct","destination":"stop","answered":"2026-11-29"}',
      '{"route":"whole","destination":null,"answered":"2026-11-29"}',
      '{"route":"whole","destination":"pull-request"}',
      '{"route":"whole","destination":"pull-request","answered":"29 November"}',
      '{"route":"constructor","destination":"pull-request","answered":"2026-11-29"}',
      '{"route":"whole","destination":"toString","answered":"2026-11-29"}',
    ])
      expect(routeAnswerOf(unread), unread).toBeNull();
  });
});

describe("the route question a pane puts (`routeQuestions`)", () => {
  const offered = (value: RouteName) => {
    const option = ROUTE_OPTIONS.find((route) => route.value === value);
    return { label: option?.label, description: option?.hint };
  };

  it("asks the route and where the run ends in one call, and the two routes outside IADD in a second, with the form's labels and hints, and no merge", () => {
    const { ask, apart } = routeQuestions();
    expect(ask).toEqual({
      questions: [
        {
          header: "Route",
          question: "Which route does this work take?",
          multiSelect: false,
          options: [offered("whole"), offered("left"), offered("inspection"), { label: "Review only, or direct", description: "A route outside IADD, which you alone choose: review rounds with no inspection, or one agent with no records. The next question chooses one." }],
        },
        {
          header: "Done",
          question: 'Where does the run end? Owlery merges a pull request only where the person chose it in Owlery\'s window, so this pane offers no merge. The answer is not read under "Review only", which stops at the branch, or under "Direct, no records".',
          multiSelect: false,
          options: [
            { label: "Open the pull request", description: "This session opens the pull request once the inspection is cleared." },
            { label: "Stop at the branch", description: "The branch stays where the chain leaves it." },
          ],
        },
      ],
    });
    expect(apart).toEqual({ questions: [{ header: "Route", question: "Which route outside IADD does this work take?", multiSelect: false, options: [offered("review"), offered("direct")] }] });
  });

  it("offers under the skeleton inspection-alone the inspection alone and direct as options of their own in the first call, no route left to the orchestrator and no second call, and says in the second question that only direct ignores it (acceptance row 5)", () => {
    const { ask, apart } = routeQuestions("inspection-alone");
    expect(apart).toBeUndefined();
    expect(ask.questions.map(({ header }) => header)).toEqual(["Route", "Done"]);
    expect(ask.questions[0]?.options).toEqual([offered("inspection"), offered("direct")]);
    expect(ask.questions[1]?.question).toBe('Where does the run end? Owlery merges a pull request only where the person chose it in Owlery\'s window, so this pane offers no merge. The answer is not read under "Direct, no records".');
    expect(ask.questions[1]?.options).toEqual(routeQuestions().ask.questions[1]?.options);
    // The Owl Chain's skeleton, named, asks what it asked before.
    expect(routeQuestions("rounds-then-inspection")).toEqual(routeQuestions());
  });

  it("offers within each skeleton only the routes it holds, and a route left to the orchestrator only where it holds the whole Owl Chain", () => {
    for (const name of SKELETON_NAMES) {
      const { ask, apart } = routeQuestions(name);
      const labels = [...ask.questions.slice(0, 1), ...(apart?.questions ?? [])].flatMap(({ options }) => options.map(({ label }) => label)).filter((label) => label !== "Review only, or direct");
      const held = SKELETONS[name].routes.filter((route) => route !== "left" || SKELETONS[name].routes.includes("whole")).map((route) => ROUTE_OPTIONS.find(({ value }) => value === route)?.label);
      expect(labels, name).toEqual(held);
    }
  });

  it("writes where nobody chose a route the rows of the route the skeleton writes then: the whole Owl Chain's with no `Inspection` row under the Owl Chain's skeleton, and the inspection alone's under inspection-alone, with a sentence that names the skeleton and no review chain (acceptance row 5)", () => {
    const alone = routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, null, new Map(), null, false, "inspection-alone");
    expect(alone).toContain("\n| Review | straight to the PR |\n| Destination | open the pull request |\n| Inspection | the inspector |\n");
    expect(alone).toContain("\nThe branch was built in the person's own session, and its chain was started for an inspection of it. The work item's workflow runs the skeleton inspection-alone, which runs no review round, so the routing holds the inspection alone.\n");
    expect(alone).not.toContain("review chain");
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, null, new Map(), null, false, "rounds-then-inspection")).toBe(routingText(NAME, "owlery/cleared-work", "2026-11-23"));
    // A work item made from an issue says the same, in the words of its hand-over, and a person's answer is written as before whatever the skeleton.
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, 7, new Map(), null, true, "inspection-alone")).toContain(' Handed over 2026-11-23 by the person, in the "New work item" form of Owlery\'s window. The work item\'s workflow runs the skeleton inspection-alone, which runs no review round, so the routing holds the inspection alone. The work goes to a pull request once the inspection is cleared.\n');
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, null, 7, new Map(), null, false, "inspection-alone")).toContain(" The person's own session plans and builds the work. The work item's workflow runs the skeleton inspection-alone, which runs no review round, so the routing holds the inspection alone. The work goes to a pull request once the inspection is cleared.\n");
    const chosen: RouteAnswer = { route: "whole", destination: "pull-request", answered: "2026-11-29" };
    expect(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, chosen, null, new Map(), null, false, "inspection-alone")).toBe(routingText(NAME, "owlery/cleared-work", "2026-11-23", null, chosen));
  });

  it("offers each of the form's routes once across the two calls, and each destination of `DESTINATION_LABELS`, within the two to four options `AskUserQuestion` takes a question", () => {
    const { ask, apart } = routeQuestions();
    const [route, done] = ask.questions;
    expect([...(route?.options.slice(0, 3) ?? []), ...(apart?.questions[0]?.options ?? [])].map(({ label }) => label)).toEqual(ROUTE_OPTIONS.map(({ label }) => label));
    expect(done?.options.map(({ label }) => label)).toEqual([DESTINATION_LABELS["pull-request"], DESTINATION_LABELS.stop]);
    for (const question of [...ask.questions, ...(apart?.questions ?? [])]) {
      expect(question.options.length, question.header).toBeGreaterThanOrEqual(2);
      expect(question.options.length, question.header).toBeLessThanOrEqual(4);
      expect(question.header.length, question.header).toBeLessThanOrEqual(12);
      expect(question.options.filter(({ label }) => /merge/iu.test(label)), question.header).toEqual([]);
    }
  });
});
