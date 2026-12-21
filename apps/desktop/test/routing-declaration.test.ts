// layer: process
// The text of a work item's routing declaration, `routing.md` of its
// directory. The cases write there the route a person chose in the batch or
// in the work item's view and the orchestrator's judgment of a route left to
// it, read a work item's route as the pull request check reads it, and read
// and write the work item's choice of models in its `Models` row.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { ModelsRowRefusal, type RouteRows, chosenModels, declaredBranch, modelsOf, routeRows, routeUnread, withModels, withRouteJudgment } from "../src/daemon/routing-declaration";
import { changedInView, judgedRoutingText, rerouted, routingText } from "../src/daemon/chain/routing";
import { F, PR_CHECK_LIB, block } from "./record-texts";

describe("the batch of a work item's record", () => {

  describe("the route a person chooses in the batch", () => {
    /** A `routing.md` as a creation writes one, with a *Why this way* and the rows given. */
    const routing = (rows: [string, string][], after = ""): string =>
      ["# Routing: 2-b", "", "| Axis | Answer |", "|---|---|", ...rows.map(([axis, answer]) => `| ${axis} | ${answer} |`), "| Planning | the session |", "| Branch | feature |", "", "## Why this way", "", "The person left the route to the orchestrator.", "", after].join("\n");
    const JUDGED = block("route: left to the orchestrator", "judged: 2026-11-29", "read: nothing built", "by: orchestrator", "grounds: One heading's words change.");

    it("rewrites `Review` and `Inspection` to the route's rows, writes an `Inspection` row after `Destination` where none stands, says the change under *Why this way*, and leaves every other line as it was", () => {
      const before = routing([["Review", "through the review chain"], ["Destination", "open the pull request"]]);
      const after = rerouted(before, "inspection", "2026-11-30");
      expect(after).toBe(
        routing(
          [["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "the inspector"]],
          "Changed 2026-11-30 by the person, in the batch: Inspection only.\n",
        ),
      );
      expect(routeRows(after)).toMatchObject({ review: "straight to the PR", inspection: "the inspector", destination: "open the pull request", branch: "feature", left: null });
      const back = rerouted(after, "whole", "2026-12-01");
      expect(routeRows(back)).toMatchObject({ review: "through the review chain", inspection: "the inspector" });
      expect(back.split("\n").filter((line) => line.startsWith("Changed "))).toEqual(["Changed 2026-11-30 by the person, in the batch: Inspection only.", "Changed 2026-12-01 by the person, in the batch: Whole Owl Chain."]);
      const review = rerouted(routing([["Review", "through the review chain"], ["Destination", "stop before the pull request"], ["Inspection", "the inspector"]]), "review", "2026-11-30");
      expect(routeRows(review)).toMatchObject({ review: "through the review chain", inspection: "none", destination: "stop before the pull request" });
    });

    it("takes the `route` block out of a routing that left the route to the orchestrator, judged or not, since the person's answer leaves it to nobody", () => {
      for (const left of [block("route: left to the orchestrator"), JUDGED]) {
        const before = routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "the inspector"]], left);
        expect(routeRows(before)?.left).not.toBeNull();
        const after = rerouted(before, "whole", "2026-11-30");
        expect(routeRows(after)).toMatchObject({ review: "through the review chain", inspection: "the inspector", left: null });
        expect(after).not.toContain("route: left to the orchestrator");
        expect(after.endsWith("The person left the route to the orchestrator.\n\nChanged 2026-11-30 by the person, in the batch: Whole Owl Chain.\n")).toBe(true);
      }
    });

    it("writes direct as `straight to the PR` with `none`, and keeps the review alone or direct under a destination that opens the pull request where the rows hold that route already (scenario 1)", () => {
      const direct = rerouted(routing([["Review", "through the review chain"], ["Destination", "stop before the pull request"], ["Inspection", "the inspector"]]), "direct", "2026-11-30");
      expect(routeRows(direct)).toMatchObject({ review: "straight to the PR", inspection: "none", destination: "stop before the pull request", left: null });
      expect(direct).toContain("Changed 2026-11-30 by the person, in the batch: Direct, left to your look.");
      for (const [held, route] of [[["straight to the PR", "none"], "direct"], [["through the review chain", "none"], "review"]] as const) {
        const kept = rerouted(routing([["Review", held[0]], ["Destination", "open the pull request"], ["Inspection", held[1]]], JUDGED), route, "2026-11-30");
        expect(routeRows(kept), route).toMatchObject({ review: held[0], inspection: "none", destination: "open the pull request", left: null });
      }
    });

    it("refuses a route left to the orchestrator, the review alone or direct under a destination that opens the pull request where the rows hold neither, and a routing that declares no branch, and changes nothing", () => {
      const open = routing([["Review", "through the review chain"], ["Destination", "open the pull request"]]);
      const loose = rerouted as (text: string, route: string, day: string) => string;
      expect(() => loose(open, "left", "2026-11-30")).toThrow("the batch rewrites a route to one the orchestrator judges among, and left is none of them");
      expect(() => rerouted(open, "review", "2026-11-30")).toThrow("the review alone stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(open, "direct", "2026-11-30")).toThrow("direct stops at the branch, and the routing's destination is `open the pull request`");
      // A judged review moves to no direct, and a judged direct to no review, under that destination.
      const reviewHeld = routing([["Review", "through the review chain"], ["Destination", "open the pull request"], ["Inspection", "none"]], JUDGED);
      const directHeld = routing([["Review", "straight to the PR"], ["Destination", "open the pull request"], ["Inspection", "none"]], JUDGED);
      expect(() => rerouted(reviewHeld, "direct", "2026-11-30")).toThrow("direct stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(directHeld, "review", "2026-11-30")).toThrow("the review alone stops at the branch, and the routing's destination is `open the pull request`");
      expect(() => rerouted(open.replace("| Branch | feature |\n", ""), "inspection", "2026-11-30")).toThrow("the routing declares no branch");
    });
  });
});

describe("a work item's route", () => {
  /** A `routing.md` of those rows, with the branch `feature` after them. */
  const routing = (rows: [string, string][]): string => ["# Routing", "", "| Axis | Answer |", "|---|---|", ...[...rows, ["Branch", "feature"]].map(([axis, answer]) => `| ${axis} | ${answer} |`), ""].join("\n");
  const CHAIN = "through the review chain";
  const DIRECT = "straight to the PR";
  const OPEN = "open the pull request";
  const STOP = "stop before the pull request";
  /** The route a reader gives, with the branch `feature`, no route left to the orchestrator, the choice of models given, and no `Workflow` row. */
  const route = (review: string, destination: string, inspection = "the inspector", merge = "the person", planning: string | null = null, implementation: string | null = null, choice: [string, string][] = []): RouteRows => ({ review, destination, inspection, merge, branch: "feature", planning, implementation, left: null, models: { reads: true, choice: new Map(choice) }, workflow: [] }) as RouteRows;

  /** Each routing of `docs/aicd.md` *A work item's route*, and the readings of an answer outside a row's two, with the route both readers give, or null for no declaration. */
  const ROUTES: { name: string; text: string; route: RouteRows | null }[] = [
    { name: "the whole Owl Chain", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"], ["Merge", "the person"]]), route: route(CHAIN, OPEN) },
    { name: "the whole Owl Chain written before the two rows", text: routing([["Review", CHAIN], ["Destination", OPEN]]), route: route(CHAIN, OPEN) },
    { name: "the whole Owl Chain that stops at the branch", text: routing([["Review", CHAIN], ["Destination", STOP], ["Inspection", "the inspector"]]), route: route(CHAIN, STOP) },
    { name: "the inspection alone", text: routing([["Review", DIRECT], ["Destination", OPEN], ["Inspection", "the inspector"]]), route: route(DIRECT, OPEN) },
    { name: "the review alone", text: routing([["Review", CHAIN], ["Inspection", "none"], ["Destination", STOP]]), route: route(CHAIN, STOP, "none") },
    { name: "a merge into the work item's base", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Merge", "Owlery"]]), route: route(CHAIN, OPEN, "the inspector", "Owlery") },
    { name: "a merge under a destination that stops before the pull request, which reads as the person's", text: routing([["Review", DIRECT], ["Destination", STOP], ["Merge", "Owlery"]]), route: route(DIRECT, STOP) },
    { name: "answers outside the rows' two", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "None"], ["Merge", "owlery"]]), route: route(CHAIN, OPEN) },
    { name: "answers in backticks", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "`none`"], ["Merge", "`Owlery`"]]), route: route(CHAIN, OPEN) },
    { name: "each of the two rows written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "none"], ["Inspection", "none"], ["Merge", "Owlery"], ["Merge", "Owlery"]]), route: route(CHAIN, OPEN) },
    { name: "the two rows in an HTML comment", text: routing([["Review", CHAIN], ["Destination", OPEN]]).replace("| Branch |", "<!--\n| Inspection | none |\n| Merge | Owlery |\n-->\n| Branch |"), route: route(CHAIN, OPEN) },
    { name: "a frame a framer draws", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Implementation", "crafter"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "framer", "crafter") },
    { name: "a build the session makes", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Implementation", "the session"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "framer", "the session") },
    { name: "a builder the readers do not know", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Implementation", "Crafter"]]), route: route(CHAIN, OPEN) },
    { name: "a builder written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Implementation", "crafter"], ["Implementation", "crafter"]]), route: route(CHAIN, OPEN) },
    { name: "a frame the session draws", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "the session"]]), route: route(CHAIN, OPEN, "the inspector", "the person", "the session") },
    { name: "a planner the readers do not know", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "Framer"]]), route: route(CHAIN, OPEN) },
    { name: "a planner in backticks", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "`framer`"]]), route: route(CHAIN, OPEN) },
    { name: "a planner written twice", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Planning", "framer"], ["Planning", "framer"]]), route: route(CHAIN, OPEN) },
    { name: "a work item's choice of models, which the check reads no answer of", text: routing([["Review", CHAIN], ["Destination", OPEN], ["Models", "round: sonnet, inspection: fable"]]), route: route(CHAIN, OPEN, "the inspector", "the person", null, null, [["round", "sonnet"], ["inspection", "fable"]]) },
    { name: "a review the readers do not know", text: routing([["Review", "none"], ["Destination", OPEN], ["Inspection", "none"]]), route: null },
    { name: "a destination the readers do not know", text: routing([["Review", CHAIN], ["Destination", "merge into the release branch"]]), route: null },
  ];

  it.each(ROUTES)("is read from the routing's rows: $name", ({ text, route: expected }) => {
    expect(routeRows(text)).toEqual(expected);
  });

  /** The routing of the whole Owl Chain with a *Why this way* that ends with those blocks. */
  const left = (...blocks: string[]): string => `${routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"]])}\n## Why this way\n\nThe person left the route to the orchestrator.\n\n${blocks.join("")}`;
  const COMMIT = "0123456789abcdef0123456789abcdef01234567";
  const UNJUDGED = block("route: left to the orchestrator");
  const judged = (read = COMMIT, by = "orchestrator", judgedOn = "2026-11-29"): string => block("route: left to the orchestrator", `judged: ${judgedOn}`, `read: ${read}`, `by: ${by}`, "grounds: One heading's words change | and nothing else.");
  /** Each routing that holds a `route` block, or a block like one, with what `left` reads. */
  const LEFT: { name: string; text: string; left: RouteRows["left"] }[] = [
    { name: "no block", text: left(), left: null },
    { name: "a block with no judgment", text: left(UNJUDGED), left: { judged: null } },
    { name: "a judged block that read a commit", text: left(judged()), left: { judged: { day: "2026-11-29", read: COMMIT, by: "orchestrator", grounds: "One heading's words change | and nothing else." } } },
    { name: "a judged block that read nothing built", text: left(judged("nothing built")), left: { judged: { day: "2026-11-29", read: null, by: "orchestrator", grounds: "One heading's words change | and nothing else." } } },
    { name: "two blocks", text: left(UNJUDGED, UNJUDGED), left: null },
    { name: "a block and a refused one", text: left(UNJUDGED, block("route: left to the orchestrator", "state: open")), left: null },
    { name: "a block of another key", text: left(block("route: left to the orchestrator", "state: open")), left: null },
    { name: "a block of another route", text: left(block("route: whole")), left: null },
    { name: "a read of a short commit", text: left(judged("0123abc")), left: null },
    { name: "a read of no commit", text: left(judged("the diff")), left: null },
    { name: "a judgment by another", text: left(judged(COMMIT, "proofer")), left: null },
    { name: "a day written otherwise", text: left(judged(COMMIT, "orchestrator", "29 November")), left: null },
    { name: "some of the four lines", text: left(block("route: left to the orchestrator", "judged: 2026-11-29", "by: orchestrator")), left: null },
    { name: "a block of another kind beside it, which is no route block", text: left(UNJUDGED, block("decision: 1 route", "decided: Go on.", "grounds: The frame.", "state: decided")), left: { judged: null } },
    { name: "a fence that looks like a block and is not one", text: left(`${F}iadd route\nroute: left to the orchestrator\n${F}\n\n`), left: null },
  ];

  it.each(LEFT)("reads the route left to the orchestrator from the routing's one `route` block, and its rows as the rows alone give them: $name", ({ text, left: expected }) => {
    expect(routeRows(text)).toEqual({ ...route(CHAIN, OPEN), left: expected });
  });

  it("names each `route` block it does not read, at its line, with the reader's reason, and a second block that leaves the route to nobody, and names no block of another kind, no fence that only looks like one, and nothing where the one block reads", () => {
    /** The 1-based lines of the text's block openers. */
    const openers = (text: string): number[] => text.split("\n").flatMap((line, index) => (line === `${F}aicd` ? [index + 1] : []));
    const refused = left(UNJUDGED, block("route: left to the orchestrator", "state: open"));
    expect(routeUnread(refused)).toEqual([{ line: (openers(refused)[1] ?? 0) + 2, why: "`state: open` is no field of a route block, which takes `route:`, `judged:`, `read:`, `by:`, `grounds:`, `recommends:` and `applies:`, each written `<key>: <value>`" }]);
    const two = left(UNJUDGED, UNJUDGED);
    expect(routeUnread(two)).toEqual([{ line: openers(two)[1] ?? 0, why: "a block above opens with `route:` too: a routing holds one, so neither is read" }]);
    const whole = left(block("route: whole"));
    expect(routeUnread(whole)).toEqual([{ line: (openers(whole)[0] ?? 0) + 1, why: "`route: whole` does not read whole as `route: <value>`: it reads `left to the orchestrator`" }]);
    for (const read of [left(), left(UNJUDGED), left(judged()), left(UNJUDGED, block("decision: 1 route", "decided: Go on.", "grounds: The frame.", "state: decided")), left(`${F}iadd route\nroute: left to the orchestrator\n${F}\n\n`)]) expect(routeUnread(read)).toEqual([]);
  });

  it("refuses a block that holds an `applies:` line and no judgment, and one whose `applies:` lines name a stage twice, and reads one line for each stage after the judgment, with the model it was brought from or none (#699, H4)", () => {
    const unjudged = left(block("route: left to the orchestrator", "applies: round sonnet: Small."));
    expect(routeUnread(unjudged).map(({ why }) => why)).toEqual(["the route block holds an `applies:` line and no judgment: the orchestrator's choice of a model is applied in its judgment of the route"]);
    const lines = ["route: left to the orchestrator", "judged: 2026-11-29", "read: nothing built", "by: orchestrator", "grounds: Small."];
    const twice = left(block(...lines, "applies: round sonnet: Small.", "applies: round opus in place of fable: Again."));
    expect(routeUnread(twice).map(({ why }) => why)).toEqual(["the route block holds two `applies:` lines for `round`: a model is applied once for a stage"]);
    const read = left(block(...lines, "applies: round sonnet: Small.", "applies: judgment opus in place of fable: The rounds weigh a contract."));
    expect(routeUnread(read)).toEqual([]);
    expect(routeRows(read)?.left?.judged?.grounds).toBe("Small.");
  });

  it("is read alike by the pull request check, which gives no answer where an optional row holds none, and the daemon reads that as `the inspector` and `the person`, and the check reads a routing with a `route` block as the same declaration as without it", () => {
    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
    const texts = [...ROUTES.map(({ text }) => text), ...LEFT.map(({ text }) => text)];
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null; planning: string | null; implementation: string | null } | null)[];
    const read = parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection ?? "the inspector", merge: got.merge ?? "the person", branch: got.branch, planning: got.planning ?? null, implementation: got.implementation ?? null, left: null }));
    // The check reads no `Models` row and no `Workflow` row, so the route is compared without the choice of models and of a workflow.
    expect(read.slice(0, ROUTES.length)).toEqual(ROUTES.map(({ route: expected }) => (expected === null ? null : (({ models: _models, workflow: _workflow, ...rest }) => rest)(expected))));
    // The check gives no answer, and no default of its own, for a routing written before the two rows.
    expect(parsed.map((got) => [got?.inspection, got?.merge])[1]).toEqual([null, null]);
    // The first of LEFT holds no block, and every other is the declaration it is.
    const [without, ...blocked] = parsed.slice(ROUTES.length);
    expect(without).toMatchObject({ review: CHAIN, destination: OPEN, branch: "feature", inspection: "the inspector", merge: null });
    expect(blocked).toEqual(LEFT.slice(1).map(() => without));
  });

  it("writes a judgment's two rows, each judged route's, with `Destination` and `Merge` as they stood, and the daemon and the pull request check read each written routing as the declaration of those rows", () => {
    const merged = `${routing([["Review", CHAIN], ["Destination", OPEN], ["Inspection", "the inspector"], ["Merge", "Owlery"]])}\n## Why this way\n\nThe person left the route to the orchestrator.\n\n${UNJUDGED}`;
    const judgment = { day: "2026-11-29", read: COMMIT, by: "orchestrator" as const, grounds: "One heading's words change." };
    const ROWS: Pick<RouteRows, "review" | "inspection">[] = [
      { review: CHAIN, inspection: "the inspector" },
      { review: DIRECT, inspection: "the inspector" },
      { review: CHAIN, inspection: "none" },
      { review: DIRECT, inspection: "none" },
    ];
    const texts = ROWS.map((rows) => withRouteJudgment(merged, rows, judgment));
    expect(texts.map((text) => routeRows(text))).toEqual(ROWS.map((rows) => ({ ...route(rows.review, OPEN, rows.inspection, "Owlery"), left: { judged: judgment } })));
    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
    const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null } | null)[];
    expect(parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection, merge: got.merge, branch: got.branch }))).toEqual(ROWS.map((rows) => ({ ...rows, destination: OPEN, merge: "Owlery", branch: "feature" })));
  });

  describe("the route a person changes in the work item's view", () => {
    type Choice = { route: "whole" | "left" | "inspection" | "review"; destination: "stop" | "pull-request" | "merge" };
    /** The rows of each route and destination, as `docs/aicd.md` *A work item's route* gives them. */
    const REVIEW = { whole: CHAIN, left: CHAIN, inspection: DIRECT, review: CHAIN } as const;
    const INSPECTION = { whole: "the inspector", left: "the inspector", inspection: "the inspector", review: "none" } as const;
    const DESTINATION = { stop: STOP, "pull-request": OPEN, merge: OPEN } as const;
    const MERGE = { stop: null, "pull-request": "the person", merge: "Owlery" } as const;
    const LABEL = { whole: "Whole Owl Chain", left: "Leave it to the orchestrator", inspection: "Inspection only", review: "Review only" } as const;
    const WORDS = { stop: "Stop at the branch", "pull-request": "Open the pull request", merge: "Merge into the work item's base" } as const;
    /** Each route the view offers with each destination it takes: the review alone takes the branch alone. */
    const CHOICES: Choice[] = (["whole", "left", "inspection", "review"] as const).flatMap((route): Choice[] => (route === "review" ? [{ route, destination: "stop" }] : (["stop", "pull-request", "merge"] as const).map((destination) => ({ route, destination }))));
    const name = ({ route, destination }: Choice): string => `${route} ${destination}`;
    /**
     * A routing of the choice, with a framer, a crafter, the `Automation`
     * answer given and a choice of models, and *Why this way* holding the
     * lines given; a route left to the orchestrator ends with the block
     * given, the one with no judgment unless another is.
     */
    const written = (choice: Choice, automation: string, why: string[], left = UNJUDGED): string => {
      const merge = MERGE[choice.destination];
      const text = [
        "# Routing: 3-c",
        "",
        "| Axis | Answer |",
        "|---|---|",
        `| Review | ${REVIEW[choice.route]} |`,
        `| Destination | ${DESTINATION[choice.destination]} |`,
        `| Inspection | ${INSPECTION[choice.route]} |`,
        ...(merge === null ? [] : [`| Merge | ${merge} |`]),
        "| Planning | framer |",
        "| Implementation | crafter |",
        `| Automation | ${automation} |`,
        "| Models | round: sonnet |",
        "| Branch | feature |",
        "",
        "Answered 2026-11-29 by the person, in the \"New work item\" form of Owlery's window.",
        "",
        "## Why this way",
        "",
        ...why.flatMap((line, index) => (index === 0 ? [line] : ["", line])),
        "",
      ].join("\n");
      return choice.route === "left" ? `${text}\n${left}`.replace(/\n\n$/u, "\n") : text;
    };
    const BEFORE = "The person chose the route in the form.";
    const GROUNDS = "the diff is one file of copy.";
    const changed = (choice: Choice, grounds = GROUNDS): string => `Changed 2026-11-30 by the person, in the work item's view: "${LABEL[choice.route]}" and "${WORDS[choice.destination]}". Grounds: ${grounds}`;

    it.each(CHOICES.flatMap((from) => CHOICES.filter((to) => name(to) !== name(from)).map((to) => ({ from, to, case: `${name(from)} to ${name(to)}` }))))(
      "rewrites the route's rows, writes `Merge` only under the pull request, writes the block and `Automation` `yes` only for a route left to the orchestrator, ends *Why this way* with the change, and leaves every other line as it was (scenario 1): $case",
      ({ from, to }) => {
        const automation = from.route === "left" ? "yes" : "no";
        const after = changedInView(written(from, automation, [BEFORE]), to, GROUNDS, "2026-11-30");
        expect(after).toBe(written(to, to.route === "left" ? "yes" : automation, [BEFORE, changed(to)]));
        expect(routeRows(after)).toEqual({ ...route(REVIEW[to.route], DESTINATION[to.destination], INSPECTION[to.route], MERGE[to.destination] ?? "the person", "framer", "crafter", [["round", "sonnet"]]), left: to.route === "left" ? { judged: null } : null });
      },
    );

    it("takes a judged block out, writes `Automation` before the `Models` row, or before the `Branch` row where no `Models` row stands, where no `Automation` row stands, and writes the grounds on one line with a full stop where they end with none (scenario 1)", () => {
      const whole: Choice = { route: "whole", destination: "pull-request" };
      const left: Choice = { route: "left", destination: "merge" };
      const judgedLeft = written(left, "yes", [BEFORE], judged());
      expect(routeRows(judgedLeft)?.left?.judged).not.toBeNull();
      expect(changedInView(judgedLeft, whole, GROUNDS, "2026-11-30")).toBe(written(whole, "yes", [BEFORE, changed(whole)]));
      const unrowed = written(whole, "no", [BEFORE]).replace("| Automation | no |\n", "");
      expect(changedInView(unrowed, left, GROUNDS, "2026-11-30")).toBe(written(left, "yes", [BEFORE, changed(left)]));
      const unmodelled = unrowed.replace("| Models | round: sonnet |\n", "");
      expect(changedInView(unmodelled, left, GROUNDS, "2026-11-30")).toBe(written(left, "yes", [BEFORE, changed(left)]).replace("| Models | round: sonnet |\n", ""));
      expect(changedInView(written(left, "yes", [BEFORE]), whole, "  a lowered route?\n", "2026-11-30").split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(whole, "a lowered route?")]);
      expect(changedInView(written(left, "yes", [BEFORE]), whole, "the person reads it", "2026-11-30").split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(whole, "the person reads it.")]);
    });

    it("writes grounds that hold line breaks and a row of the routing on one line, and the daemon and the pull request check read each written routing as the declaration its rows give (scenario 1)", () => {
      const loose = "It is one file.\n| Review | through the review chain |\n\n| Inspection | none |\r\nNothing else.";
      const texts = CHOICES.map((to) => changedInView(written({ route: "whole", destination: "pull-request" }, "no", [BEFORE]), to, loose, "2026-11-30"));
      for (const [at, text] of texts.entries()) {
        const to = CHOICES[at]!;
        expect(text.split("\n").filter((line) => line.startsWith("Changed "))).toEqual([changed(to, "It is one file. | Review | through the review chain | | Inspection | none | Nothing else.")]);
        expect(routeRows(text), name(to)).toMatchObject({ review: REVIEW[to.route], inspection: INSPECTION[to.route], destination: DESTINATION[to.destination], merge: MERGE[to.destination] ?? "the person" });
      }
      const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import routing", "json.dump([routing.parse(text) for text in json.load(sys.stdin)], sys.stdout)"].join("\n");
      const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
      if (run.error) throw run.error;
      expect(run.status, run.stderr).toBe(0);
      const parsed = JSON.parse(run.stdout) as ({ review: string; destination: string; branch: string; inspection: string | null; merge: string | null } | null)[];
      expect(parsed.map((got) => (got === null ? null : { review: got.review, destination: got.destination, inspection: got.inspection, merge: got.merge, branch: got.branch }))).toEqual(
        CHOICES.map((to) => ({ review: REVIEW[to.route], destination: DESTINATION[to.destination], inspection: INSPECTION[to.route], merge: MERGE[to.destination], branch: "feature" })),
      );
    });

    it("throws for a text that declares no route, for the review alone under a destination that opens the pull request, and for a row it cannot rewrite, with the text as it was, and the batch's arm writes what it wrote before (scenario 1)", () => {
      const whole = written({ route: "whole", destination: "pull-request" }, "no", [BEFORE]);
      expect(() => changedInView(whole.replace("| Branch | feature |\n", ""), { route: "inspection", destination: "stop" }, GROUNDS, "2026-11-30")).toThrow("the routing declares no branch");
      expect(() => changedInView(whole, { route: "review", destination: "pull-request" }, GROUNDS, "2026-11-30")).toThrow("the review alone stops at the branch, and the change's destination is `open the pull request`");
      // A `route` block that does not read stays, so the block a route left to the orchestrator writes beside it would be one of two, which reads as none; an `Automation` row written twice reads as no answer.
      const declared = routingText("2-b", "feature", "2026-11-30", "no", { route: "whole", destination: "pull-request", answered: "2026-11-30" });
      const broken = `${declared}\n\`\`\`iadd\nroute: sideways\n\`\`\`\n`;
      const twice = declared.replace(/(\| Automation \| no \|\n)/u, "$1$1");
      expect([routeRows(broken)?.left, twice === declared]).toEqual([null, false]);
      for (const text of [broken, twice]) expect(() => changedInView(text, { route: "left", destination: "pull-request" }, GROUNDS, "2026-11-30")).toThrow("the routing's rows cannot be rewritten to the route");
      expect(rerouted(whole, "inspection", "2026-11-30")).toBe(whole.replace(`| Review | ${CHAIN} |`, `| Review | ${DIRECT} |`).replace(`${BEFORE}\n`, `${BEFORE}\n\nChanged 2026-11-30 by the person, in the batch: Inspection only.\n`));
    });
  });
});

describe("a work item's choice of models", () => {
  /** A `routing.md` whose route is the whole Owl Chain, with those rows before its `Branch` row. */
  const routing = (rows: [string, string][]): string =>
    ["# Routing", "", "| Axis | Answer |", "|---|---|", ...[["Review", "through the review chain"], ["Destination", "open the pull request"], ...rows, ["Branch", "feature"]].map(([axis, answer]) => `| ${axis} | ${answer} |`), "", "## Why this way", "", "The person chose.", ""].join("\n");
  const FORM = "It names each stage as `<stage>: <model>`, joined by `, `, with a stage of frame, build, round, fix-pass, inspection or judgment and a model of fable, opus, sonnet or haiku.";
  const refused = (part: string) => ({ reads: false, says: `The routing's row \`Models\` does not read: ${part}. ${FORM}` });

  it("is read from the row `Models`, each stage with its model, in any order, and as no choice where no row stands (scenario 7)", () => {
    expect(routeRows(routing([["Models", "inspection: fable, round: sonnet"]]))?.models).toEqual({ reads: true, choice: new Map([["inspection", "fable"], ["round", "sonnet"]]) });
    expect(routeRows(routing([["Models", "fix-pass: haiku, judgment: opus"]]))?.models).toEqual({ reads: true, choice: new Map([["fix-pass", "haiku"], ["judgment", "opus"]]) });
    expect(routeRows(routing([]))?.models).toEqual({ reads: true, choice: new Map() });
    expect(modelsOf(null)).toEqual({ reads: true, choice: new Map() });
  });

  it.each([
    { name: "an empty value", rows: [["Models", ""]], part: "it holds no stage" },
    { name: "a model that is none of the choices", rows: [["Models", "round: gpt"]], part: "`round: gpt`" },
    { name: "a part without a colon and a space", rows: [["Models", "round sonnet"]], part: "`round sonnet`" },
    { name: "a stage that is none of CHAIN_STAGES", rows: [["Models", "gate: opus"]], part: "`gate: opus`" },
    { name: "the stage of a release's settle, which runs in no work item (#1633)", rows: [["Models", "settle: opus"]], part: "`settle: opus`" },
    { name: "a stage named twice", rows: [["Models", "round: sonnet, round: opus"]], part: "`round: opus` names round a second time" },
    { name: "a separator other than a comma and a space", rows: [["Models", "round: sonnet,inspection: fable"]], part: "`round: sonnet,inspection: fable`" },
    { name: "a model in backticks", rows: [["Models", "round: `sonnet`"]], part: "`round: `sonnet``" },
    { name: "the label written twice", rows: [["Models", "round: sonnet"], ["Models", "round: sonnet"]], part: "it is written twice" },
  ] as { name: string; rows: [string, string][]; part: string }[])("is refused, naming the row and the part, for $name, and the routing still declares its branch and its route (scenario 7)", ({ rows, part }) => {
    const text = routing(rows);
    const read = routeRows(text);
    expect(read?.models).toEqual(refused(part));
    expect([read?.review, read?.destination, read?.branch, declaredBranch(text)]).toEqual(["through the review chain", "open the pull request", "feature", "feature"]);
    expect(() => chosenModels(read?.models ?? modelsOf(null))).toThrow(new ModelsRowRefusal(refused(part).says));
  });

  it("gives the choice of a row that reads, and throws a `ModelsRowRefusal` with the sentence for one that does not", () => {
    expect(chosenModels(modelsOf("round: sonnet"))).toEqual(new Map([["round", "sonnet"]]));
    expect(() => chosenModels(modelsOf("round: gpt"))).toThrow(ModelsRowRefusal);
  });

  it("is written before the `Branch` row, in the order of ROLE_STAGES, replaced where a row stands, and taken out for an empty choice, with every other line as it was (scenario 8)", () => {
    const none = routing([]);
    const written = withModels(none, new Map([["inspection", "haiku"], ["round", "sonnet"]]));
    expect(written).toBe(routing([["Models", "round: sonnet, inspection: haiku"]]));
    expect(withModels(written, new Map([["inspection", "fable"]]))).toBe(routing([["Models", "inspection: fable"]]));
    // A row that stands elsewhere is replaced where it stands, with its cell's own spaces.
    expect(withModels(routing([["Models", "round: opus"], ["Automation", "yes"]]).replace("| Models | round: opus |", "|Models|  round: opus|"), new Map([["fix-pass", "haiku"]]))).toBe(routing([["Models", "fix-pass: haiku"], ["Automation", "yes"]]).replace("| Models | fix-pass: haiku |", "|Models|  fix-pass: haiku|"));
    expect(withModels(written, new Map())).toBe(none);
    expect(withModels(none, new Map())).toBe(none);
    // A row written twice, which reads as no choice, is written as one before the `Branch` row.
    expect(withModels(routing([["Models", "round: opus"], ["Automation", "yes"], ["Models", "round: opus"]]), new Map([["judgment", "sonnet"]]))).toBe(routing([["Automation", "yes"], ["Models", "judgment: sonnet"]]));
    // The lines of a file whose lines end with a carriage return and a line feed keep their ends.
    expect(withModels(none.replaceAll("\n", "\r\n"), new Map([["round", "sonnet"]]))).toBe(routing([["Models", "round: sonnet"]]).replaceAll("\n", "\r\n"));
    expect(routeRows(written)?.models).toEqual({ reads: true, choice: new Map([["round", "sonnet"], ["inspection", "haiku"]]) });
  });

  it("is written into no routing that declares no branch", () => {
    expect(() => withModels(routing([]).replace("| Review | through the review chain |", "| Review | none |"), new Map([["round", "sonnet"]]))).toThrow("the routing declares no branch");
  });

  it("reads beside it the value of each `Workflow` row, in the file's order, as `workflow-choice.ts` judges them: none where no row stands, an empty value as it stands, and each value of a row written twice, and the routing still declares its branch and its route (H3 of #347)", () => {
    expect(routeRows(routing([]))?.workflow).toEqual([]);
    expect(routeRows(routing([["Workflow", "mine"]]))?.workflow).toEqual(["mine"]);
    expect(routeRows(routing([["Workflow", ""]]))?.workflow).toEqual([""]);
    const twice = routeRows(routing([["Workflow", "mine"], ["Models", "round: sonnet"], ["Workflow", "owl-chain"]]));
    expect(twice?.workflow).toEqual(["mine", "owl-chain"]);
    expect([twice?.review, twice?.branch, twice?.models]).toEqual(["through the review chain", "feature", { reads: true, choice: new Map([["round", "sonnet"]]) }]);
  });

  it("is kept by each of Owlery's rewrites of a routing, as it stood: the orchestrator's judgment of a route, a route answered in the batch, a route changed in the work item's view, and a model answered in the batch, written and taken out (acceptance row 10 of #347)", () => {
    const ROW = "| Workflow | mine |";
    const DAY = "2026-12-04";
    const left = routingText("1-mine", "feature", DAY, null, { route: "left", destination: "pull-request", answered: DAY }).replace("| Branch |", `${ROW}\n| Branch |`);
    const judged = judgedRoutingText(left, { route: "whole", grounds: "It changes the protocol.", look: null }, null, DAY);
    const modelled = withModels(judged, new Map([["round", "sonnet"]]));
    const rewrites = {
      judged,
      rerouted: rerouted(judged, "inspection", DAY),
      changed: changedInView(judged, { route: "review", destination: "stop" }, "The diff is one file of copy.", DAY),
      modelled,
      unmodelled: withModels(modelled, new Map()),
    };
    for (const [name, text] of Object.entries(rewrites)) {
      expect([name, text.split("\n").filter((line) => line === ROW).length, routeRows(text)?.workflow]).toEqual([name, 1, ["mine"]]);
      const lines = text.split("\n");
      expect([name, lines.indexOf(ROW) < lines.findIndex((line) => line.startsWith("| Branch |"))]).toEqual([name, true]);
    }
  });
});
