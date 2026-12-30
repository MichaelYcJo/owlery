// layer: logic
// Whose change a worktree's `routing.md` holds beside the text of the
// branch's head (`src/daemon/route-left.ts`): a judgment of the route Owlery
// wrote and did not commit, by what Owlery holds of one that waits, or
// somebody else's change; and whether a record of
// decisions holds the step to look at the change that such a judgment owes.
// Each case gives the functions texts, and starts no process. The commit of
// a judgment that is found stands in `stages-before-build.test.ts`, and the
// chain that goes on from one in `chain-route-left.test.ts`.
import { describe, expect, it } from "vitest";
import { lookStep } from "../src/daemon/chain/judgments";
import { judgedRoutingText, rerouted, routingText } from "../src/daemon/chain/routing";
import { withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { judgmentSays, lookOwed, routingLeft, waitingJudgment } from "../src/daemon/route-left";
import { withBranch, withModels } from "../src/daemon/routing-declaration";

const DAY = "2026-12-24";
const READ = "a".repeat(40);
const GROUNDS = "One file's greeting changes.";
/** A routing whose route the person left to the orchestrator, as a creation writes it. */
const HEAD = routingText("1-greet", "owlery/greet", DAY, null, { route: "left", destination: "pull-request", answered: DAY });
const judged = (head: string, route: "whole" | "inspection" | "review" | "direct" = "inspection", read: string | null = READ, ...lines: [Parameters<typeof judgedRoutingText>[4]?, Parameters<typeof judgedRoutingText>[5]?]): string => judgedRoutingText(head, { route, grounds: GROUNDS, look: null }, read, DAY, ...lines);
/** The text with `from` once in it written as `to`. */
const edited = (text: string, from: string, to: string): string => {
  expect(text.split(from)).toHaveLength(2);
  return text.replace(from, () => to);
};
const EDIT = { is: "edit" };
/** `routingLeft` where Owlery holds that the judgment the text holds, if any, waits over that head. */
const looked = (head: string, text: string | null) => routingLeft(head, text, text === null || judgmentSays(text) === null ? null : waitingJudgment(head, text));

/** A routing as a build before this one wrote it, whose route the person left to the orchestrator, and the same file once that build judged the route. */
const lines = (review: string, inspection: string, models: string, block: string): string => `# Routing: 1-greet

| Axis | Answer |
|---|---|
| Review | ${review} |
| Destination | open the pull request |
| Inspection | ${inspection} |
| Merge | the person |
| Planning | the session |
| Implementation | the session |
| Automation | yes |
${models}| Branch | owlery/greet |

Answered 2026-12-24 by the person.

## Why this way

The orchestrator judges the route, and the block below holds its judgment once it is made.

\`\`\`iadd
route: left to the orchestrator
${block}\`\`\`
`;
const EARLIER_HEAD = lines("through the review chain", "the inspector", "", "");
const EARLIER_JUDGED = lines("straight to the PR", "the inspector", "| Models | fix-pass: sonnet |\n", `judged: 2026-12-24\nread: nothing built\nby: orchestrator\ngrounds: ${GROUNDS}\nrecommends: round opus: The rounds weigh a contract.\napplies: fix-pass sonnet in place of haiku: The fixes are small.\n`);

describe("the worktree's routing beside the head's", () => {
  it("is a judgment Owlery left for each route the orchestrator judges, made on a build or with nothing built, with its route, its grounds and the commit it read, and is no change where the texts are the same", () => {
    expect(looked(HEAD, HEAD)).toEqual({ is: "same" });
    for (const route of ["whole", "inspection", "review", "direct"] as const) {
      for (const read of [READ, null]) expect(looked(HEAD, judged(HEAD, route, read)), route).toEqual({ is: "judgment", judgment: { route, grounds: GROUNDS, read } });
    }
  });

  it("is a judgment Owlery left in the text an earlier build wrote, with the models it recommends and applies (S13)", () => {
    expect(looked(EARLIER_HEAD, EARLIER_JUDGED)).toEqual({ is: "judgment", judgment: { route: "inspection", grounds: GROUNDS, read: null } });
  });

  it("is a judgment Owlery left where it was made again on the built diff over one the head holds, and keeps the lines and the row of the models that one applied, or applies another in place of a line whose model the row lost", () => {
    const line = { stage: "build", model: "sonnet", from: null, grounds: "The change is small." } as const;
    const before = withModels(judged(HEAD, "whole", null, [{ stage: "round", model: "opus", grounds: "The rounds weigh a contract." }], [line]), new Map([["build", "sonnet"]]));
    const again = { is: "judgment", judgment: { route: "review", grounds: GROUNDS, read: READ } };
    expect(looked(before, judged(before, "review", READ, [], [line]))).toEqual(again);
    const lost = withModels(before, new Map());
    expect(looked(lost, judged(lost, "review", READ, [], [line]))).toEqual(again);
    expect(looked(lost, withModels(judged(lost, "review", READ, [], [line]), new Map([["build", "sonnet"]])))).toEqual(again);
    const other = { ...line, model: "opus" as const };
    expect(looked(lost, withModels(judged(lost, "review", READ, [], [other]), new Map([["build", "opus"]])))).toEqual(again);
  });

  it("is a judgment Owlery left over a `Models` row that does not read, which a judgment that applies no model leaves as it stands", () => {
    const unread = edited(HEAD, "| Branch |", "| Models | round: owl |\n| Branch |");
    expect(looked(unread, judged(unread))).toMatchObject({ is: "judgment" });
  });

  it("is a person's edit where any byte differs from what Owlery writes: a row, the grounds' line, the prose, a line's end, a line of a model or the block, beside a judgment or alone (S4)", () => {
    const left = judged(HEAD);
    const branch = withBranch(left, "owlery/other");
    const rows: [string, string][] = [
      ["a row the judgment does not write", edited(left, "| Merge | the person |", "| Merge | Owlery |")],
      ["an answer no route holds", edited(left, "| Inspection | the inspector |", "| Inspection | nobody |")],
      ["a cell's spaces", edited(left, "| Review | straight to the PR |", "| Review | straight to the PR  |")],
      ["the prose", edited(left, "## Why this way\n", "## Why this way\n\nThe person's words.\n")],
      ["the text's end", `${left}\n`],
      ["the block's spaces", edited(left, `grounds: ${GROUNDS}`, `grounds: ${GROUNDS} `)],
      ["the maker", edited(left, "by: orchestrator", "by: person")],
      ["the branch's name", branch],
      ["a judgment taken out by the route's change", rerouted(left, "whole", DAY)],
      ["a row alone", edited(HEAD, "| Review | through the review chain |", "| Review | straight to the PR |")],
      ["a model's row the judgment does not give", withModels(left, new Map([["round", "opus"]]))],
      ["no file", ""],
    ];
    for (const [name, text] of rows) expect(looked(HEAD, text), name).toEqual(EDIT);
    expect(looked(HEAD, null)).toEqual(EDIT);
    expect(looked(left, HEAD)).toEqual(EDIT);
  });

  it("is somebody else's change where Owlery holds no judgment that waits, holds one that says something else, or holds one over another routing of the head: the route in its two rows, the grounds, the day, the commit it read or a line of the models (#2037 S17)", () => {
    const line = { stage: "build", model: "sonnet", from: null, grounds: "The change is small." } as const;
    const asks = { stage: "round", model: "opus", grounds: "The rounds weigh a contract." } as const;
    const made = judged(HEAD, "direct", READ, [asks], [line]);
    const text = withModels(made, new Map([["build", "sonnet"]]));
    const waits = waitingJudgment(HEAD, text);
    expect(routingLeft(HEAD, text, waits)).toEqual({ is: "judgment", judgment: { route: "direct", grounds: GROUNDS, read: READ } });
    const others: [string, string][] = [
      ["the route", edited(text, "| Inspection | none |", "| Inspection | the inspector |")],
      ["the grounds", edited(text, `grounds: ${GROUNDS}`, "grounds: The person's.")],
      ["the day", edited(text, `judged: ${DAY}`, "judged: 2026-12-25")],
      ["the commit read", edited(text, `read: ${READ}`, "read: nothing built")],
      ["what a recommendation says", edited(text, asks.grounds, "Another reason.")],
      ["what an applied model says", edited(text, line.grounds, "Another reason.")],
    ];
    for (const [name, other] of others) {
      expect(looked(HEAD, other), name).toMatchObject({ is: "judgment" });
      expect(routingLeft(HEAD, other, waits), name).toEqual(EDIT);
    }
    expect(routingLeft(HEAD, text, null)).toEqual(EDIT);
    expect(routingLeft(HEAD, text, waitingJudgment(withBranch(HEAD, "owlery/other"), text))).toEqual(EDIT);
    expect(() => waitingJudgment(HEAD, HEAD)).toThrow("the routing holds no judgment of the route");
  });

  it("is a person's edit where a line of a model names no stage or no model Owlery asks or applies, where the row lost the model a line applies, and where a line applies one to a stage the head's row names", () => {
    const applies = "applies: fix-pass sonnet in place of haiku: The fixes are small.";
    const recommends = "recommends: round opus: The rounds weigh a contract.";
    for (const [from, to] of [
      [recommends, recommends.replace("round", "rounds")],
      [recommends, recommends.replace("round", "frame")],
      [recommends, recommends.replace("opus", "owl")],
      [applies, applies.replace("fix-pass", "fixes")],
      [applies, applies.replace("sonnet", "owl")],
      [applies, applies.replace("sonnet", "opus")],
      ["| Models | fix-pass: sonnet |\n", ""],
    ] as const) expect(looked(EARLIER_HEAD, edited(EARLIER_JUDGED, from, to)), to).toEqual(EDIT);
    const named = withModels(EARLIER_HEAD, new Map([["fix-pass", "haiku"]]));
    expect(looked(named, EARLIER_JUDGED)).toEqual(EDIT);
  });
});

describe("the step to look at the change a judgment left owes", () => {
  const DIRECT = { route: "direct", grounds: GROUNDS, read: READ } as const;

  it("is owed by a judgment of direct made on a build whose record holds none, and says to read the branch's change against its base on the judgment's grounds", () => {
    const step = lookOwed(DIRECT, "");
    expect(step).toMatchObject({ does: lookStep({ route: "direct", grounds: "", look: null }).does, grounds: GROUNDS, by: "orchestrator" });
    expect(step?.how).toContain("Read what the branch changes against its base");
    expect([lookOwed({ ...DIRECT, read: null }, ""), lookOwed({ ...DIRECT, route: "review" }, "")]).toEqual([null, null]);
  });

  it("is not owed where the record holds it, left or taken, with the orchestrator's own words, and is where a step of the record is another judgment's or another maker's", () => {
    const own = lookStep({ route: "direct", grounds: GROUNDS, look: "Open the page." });
    const held = withStep("", own);
    expect([lookOwed(DIRECT, held), lookOwed(DIRECT, withStepTaken(held, 1))]).toEqual([null, null]);
    for (const other of [{ ...own, grounds: "Another judgment's." }, { ...own, by: "owlery" }, { ...own, does: "Push the branch." }]) expect(lookOwed(DIRECT, withStep("", other))).not.toBeNull();
  });
});
