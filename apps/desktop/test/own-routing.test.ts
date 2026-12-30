// layer: logic
// Whether a change of a work item's `routing.md` that no commit holds is
// Owlery's own (`src/daemon/own-routing.ts#ownRouting`), and whether the
// person's answers would be left out of the file by a commit without it
// (`answersMove`). Each case gives the functions texts the writers of the
// file made, or such a text with somebody else's change, and starts no
// process. What git, the index and the line ends add stands in
// `own-routing-stands.test.ts`, and the commits a daemon makes in
// `daemon-word-own-routing.test.ts`.
import { describe, expect, it } from "vitest";
import { type BatchRoute, changedInView, judgedRoutingText, rerouted, routingText } from "../src/daemon/chain/routing";
import { withAnswer, withBatchQuestion } from "../src/daemon/decision-record-text";
import { answersMove, answersOf, ownRouting } from "../src/daemon/own-routing";
import { type JudgmentWaits, judgmentSays, waitingJudgment } from "../src/daemon/route-left";
import { withBranch, withModels, withWordInView } from "../src/daemon/routing-declaration";
import { modelsWritten } from "../src/daemon/word-taken";
import { JUDGED_LABEL } from "../src/shared/protocol-route";
import type { ModelChoice, StageName } from "../src/shared/stage-models";

/** The day the head's routing was written, and the day of the writes over it. */
const DAY = "2026-12-29";
const NEXT = "2026-12-30";
const GROUNDS = "One file's greeting changes.";
/** A routing whose route the person left to the orchestrator, as a creation writes it. */
const HEAD = routingText("1-greet", "owlery/greet", DAY, null, { route: "left", destination: "pull-request", answered: DAY });
/** The same once the orchestrator judged the route, with a model for the builds and one asked for the rounds. */
const JUDGED = judge(HEAD, "whole");

function judge(text: string, route: BatchRoute): string {
  const applies = [{ stage: "build", model: "sonnet", from: null, grounds: "The change is small." }] as const;
  return withModels(judgedRoutingText(text, { route, grounds: GROUNDS, look: null }, null, NEXT, [{ stage: "round", model: "opus", grounds: "The rounds weigh a contract." }], applies), new Map([["build", "sonnet"]]));
}

/** A record of decisions whose batch asked the route and the models of the stages, each answered with the label given. */
function record(answers: { route?: string; models?: Partial<Record<StageName, string>> }): string {
  const asks = { grounds: "It is asked in the batch.", by: "orchestrator" } as const;
  const sets = [...(answers.route === undefined ? [] : [["route", answers.route] as const]), ...Object.entries(answers.models ?? {}).map(([stage, label]) => [`model ${stage as StageName}`, label] as const)];
  return sets.reduce((text, [set, label], at) => withAnswer(withBatchQuestion(text, { ...asks, asks: `What of ${set}?`, sets: set, options: [{ label, implies: "It runs so." }] }), at + 1, label), "# Decisions\n");
}

/** The models the answers of the batch write, `kept` the stages whose answer is the model they run on without a row. */
const choose = (text: string, models: Partial<Record<StageName, ModelChoice>>, kept: readonly StageName[] = []): string => {
  const written = modelsWritten(text, Object.entries(models).map(([stage, model]) => ({ stage: stage as StageName, model, kept: kept.includes(stage as StageName) })));
  return "refused" in written ? expect.unreachable(written.refused) : written.text;
};

const ANSWERED = record({ route: JUDGED_LABEL.inspection, models: { round: "Opus", build: "Haiku" } });
/** Each write of the file by Owlery, as it is made over a text that no commit holds yet. */
const WRITES = {
  name: (text: string) => withBranch(text, "owlery/second-name"),
  judgment: (text: string) => judge(text, "review"),
  view: (text: string) => changedInView(text, { route: "whole", destination: "stop" }, "Two files.", NEXT),
  "left in the view": (text: string) => changedInView(text, { route: "left", destination: "pull-request" }, "Judge it again.", NEXT),
  "route in the batch": (text: string) => rerouted(text, "inspection", NEXT),
  "models in the batch": (text: string) => choose(text, { round: "opus", build: "haiku" }),
} as const;
type WriteName = keyof typeof WRITES;
const names = Object.keys(WRITES) as WriteName[];
/** What Owlery holds where it wrote the judgment the text holds, if any, over that head. */
const wrote = (head: string, text: string): JudgmentWaits | null => (judgmentSays(text) === null ? null : waitingJudgment(head, text));
/** `ownRouting` where a judgment in the text is Owlery's own. */
const own = (head: string, text: string, record: string | null, committed: string | null, viewed: boolean): boolean => ownRouting(head, text, record, committed, viewed, wrote(head, text));
/** Two of them, one after the other, where the first leaves what the second is made over: a judgment needs a route left to the orchestrator. */
const pairs = names.flatMap((one) => names.filter((other) => other !== one && (other !== "judgment" || !["view", "route in the batch"].includes(one))).map((other): [WriteName, WriteName] => [one, other]));

describe("a change of the routing that no commit holds", () => {
  it("is Owlery's own where one of its writers made it, over a head left to the orchestrator and over a judged one (#2037 S17)", () => {
    for (const head of [HEAD, JUDGED]) {
      for (const name of names) {
        const text = WRITES[name](head);
        expect(text, name).not.toBe(head);
        expect(own(head, text, ANSWERED, null, true), name).toBe(true);
      }
    }
  });

  it("is Owlery's own where it says a change in the view only while the store holds one, and each other write without (#2037 S17)", () => {
    for (const name of names) expect(own(HEAD, WRITES[name](HEAD), ANSWERED, null, false), name).toBe(!["view", "left in the view"].includes(name));
  });

  it.each(pairs)("is Owlery's own where two of its writers made it: %s, then %s (#2037 S17)", (one, other) => {
    for (const head of [HEAD, JUDGED]) expect(own(head, WRITES[other](WRITES[one](head)), ANSWERED, null, true)).toBe(true);
  });

  it("is Owlery's own for each choice of the view and each route of the batch, whatever the grounds and the day (#2037 S17)", () => {
    for (const route of ["whole", "left", "inspection", "review"] as const) {
      for (const destination of ["stop", "pull-request", "merge"] as const) {
        if (route === "review" && destination !== "stop") continue;
        const text = changedInView(HEAD, { route, destination }, "Why? Grounds: it is \"small\" and\nstays so", "2027-01-31");
        expect(own(HEAD, text, null, null, true), `${route} ${destination}`).toBe(true);
        // A second change over the first, whose line stands under the first's.
        expect(own(HEAD, changedInView(text, { route: "whole", destination: "stop" }, "Two files.", NEXT), null, null, true), `${route} ${destination}, then another`).toBe(true);
      }
    }
    // A change the head holds the very line of already, the same choice made again that day after another one.
    const [first, back] = [changedInView(HEAD, { route: "whole", destination: "stop" }, GROUNDS, DAY), (text: string): string => changedInView(changedInView(text, { route: "left", destination: "merge" }, GROUNDS, DAY), { route: "whole", destination: "stop" }, GROUNDS, DAY)];
    expect(own(first, back(first), null, null, true)).toBe(true);
    const stops = HEAD.replace("open the pull request", "stop before the pull request");
    for (const route of ["whole", "inspection", "review", "direct"] as const) expect(own(stops, rerouted(stops, route, NEXT), record({ route: JUDGED_LABEL[route] }), null, true), route).toBe(true);
  });

  it("is Owlery's own where an answer took a stage's model out of the row, of a judgment no commit holds too (#2037 S17)", () => {
    const kept = record({ models: { build: "Sonnet" } });
    const out = choose(JUDGED, { build: "sonnet" }, ["build"]);
    expect(out).not.toContain("| Models |");
    expect([own(JUDGED, out, kept, null, true), own(HEAD, out, kept, null, true)]).toEqual([true, true]);
    // The answer stands in a commit, and the head's row still names the stage on the model it answered: nothing of Owlery's takes it out any more.
    expect(own(JUDGED, out, kept, kept, true)).toBe(false);
  });

  it.each(names)("is somebody else's where a change stands beside Owlery's: %s (#2037 S17)", (name) => {
    for (const head of [HEAD, JUDGED]) {
      const text = WRITES[name](head);
      const besides = {
        "a line at the end": `${text}A note.\n`,
        "a row of its own": text.replace("| Destination |", "| Note | a pane wrote it |\n| Destination |"),
        "another planning": text.replace("| Planning |", "| Planning | by hand |\n| Planned |"),
        "a blank line": text.replace("## Why this way\n", "\n## Why this way\n"),
        "a word on a wait": withWordInView(text, "the build waits", "The base moves.", NEXT),
      };
      for (const [what, changed] of Object.entries(besides)) {
        expect(changed, what).not.toBe(text);
        expect(own(head, changed, ANSWERED, null, true), `${name}, ${what}`).toBe(false);
      }
    }
  });

  it("is somebody else's where it says an answer the record does not hold, a choice no window offers, or declares no route (#2037 S17)", () => {
    const answered = record({ route: JUDGED_LABEL.whole, models: { round: "Haiku" } });
    for (const none of [answered, null]) expect([own(HEAD, WRITES["route in the batch"](HEAD), none, null, true), own(HEAD, WRITES["models in the batch"](HEAD), none, null, true)]).toEqual([false, false]);
    const view = WRITES.view(HEAD);
    expect(own(HEAD, view.replace('"Stop at the branch"', '"Go on"'), ANSWERED, null, true)).toBe(false);
    expect([own(HEAD, "", ANSWERED, null, true), own("", HEAD, ANSWERED, null, true)]).toEqual([false, false]);
    // The rows alone, with no line that says who changed them.
    expect(own(HEAD, HEAD.replace("| Merge | the person |", "| Merge | Owlery |"), ANSWERED, null, true)).toBe(false);
  });

  it("is somebody else's where it holds a judgment of the route that Owlery holds none of, or another of, whatever its bytes, alone and beside a write of Owlery's (#2037 S17)", () => {
    for (const head of [HEAD, JUDGED]) {
      const forged = judge(head, "review");
      const held: [string, JudgmentWaits | null][] = [["none", null], ["another route", waitingJudgment(head, judge(head, "inspection"))], ["other grounds", waitingJudgment(head, forged.replace(GROUNDS, "Two files."))], ["over another head", waitingJudgment(withBranch(head, "owlery/other"), forged)]];
      for (const [what, waits] of held) {
        for (const text of [forged, WRITES.name(forged), WRITES["models in the batch"](forged)]) expect(ownRouting(head, text, ANSWERED, null, true, waits), what).toBe(false);
      }
      expect(ownRouting(head, forged, ANSWERED, null, true, waitingJudgment(head, forged))).toBe(true);
      // No judgment stands in these, so none has to be held.
      for (const name of names.filter((each) => each !== "judgment")) expect(ownRouting(head, WRITES[name](head), ANSWERED, null, true, null), name).toBe(true);
    }
  });

  it("is no change where the texts are one", () => expect(own(HEAD, HEAD, null, null, true)).toBe(true));
});

describe("whether answers would be lost by a commit without the routing", () => {
  const WHOLE = JUDGED;
  const inspected = rerouted(WHOLE, "inspection", NEXT);

  it("says so for a route the head's rows do not hold and for a model the two texts differ in, and not for one the head holds or a stage neither names (#2037 S17, S18)", () => {
    expect(answersMove(WHOLE, inspected, { route: JUDGED_LABEL.inspection, models: [] })).toBe(true);
    expect(answersMove(WHOLE, `${WHOLE}A note.\n`, { route: JUDGED_LABEL.whole, models: [] })).toBe(false);
    expect(answersMove(WHOLE, choose(WHOLE, { round: "opus" }), { route: null, models: [{ stage: "round", label: "Opus" }] })).toBe(true);
    expect(answersMove(WHOLE, choose(WHOLE, { round: "opus" }), { route: null, models: [{ stage: "build", label: "Sonnet" }, { stage: "inspection", label: "Opus" }] })).toBe(false);
    expect(answersMove(WHOLE, `${WHOLE}A note.\n`, { route: null, models: [] })).toBe(false);
  });

  it("says so where a row of the models does not read, and where the head declares no route", () => {
    const unread = WHOLE.replace("build: sonnet", "build: fast");
    expect(answersMove(WHOLE, unread, { route: null, models: [{ stage: "build", label: "Sonnet" }] })).toBe(true);
    expect(answersMove("", WHOLE, { route: JUDGED_LABEL.whole, models: [] })).toBe(true);
  });

  it("reads the answers from the record, those of the ids given alone, and a later answer of a stage over an earlier one", () => {
    expect(answersOf(ANSWERED)).toEqual({ route: "Inspection only", models: [{ stage: "round", label: "Opus" }, { stage: "build", label: "Haiku" }] });
    expect(answersOf(ANSWERED, [2])).toEqual({ route: null, models: [{ stage: "round", label: "Opus" }] });
    const again = withAnswer(withBatchQuestion(ANSWERED, { asks: "And now?", grounds: "It is asked again.", sets: "model round", options: [{ label: "Haiku", implies: "It runs so." }] }), 4, "Haiku");
    expect(answersOf(again).models).toEqual([{ stage: "round", label: "Haiku" }, { stage: "build", label: "Haiku" }]);
    expect(answersOf(null)).toEqual({ route: null, models: [] });
  });
});
