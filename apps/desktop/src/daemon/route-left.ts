// Whose change a work item's `routing.md` holds where its worktree and the
// branch's head hold different texts of it: a judgment of the route Owlery
// wrote and no commit holds, because the daemon ended before the commit or
// because git or a hook refused it, or a person's edit. The text alone
// decides. It is Owlery's where the writer of a judgment
// (`stages-before-build.ts#recordRouteJudgment`) gives that very text from
// the head's and from what the `route` block says, and a person's otherwise.
// The module also reads whether a record of decisions holds the step to look
// at the change that such a judgment owes.
//
// The module takes texts and gives values. It reads no file, runs no git and
// writes nothing. `stages-before-build.ts` reads the files and commits what
// is found.
import { type OrchestratorRoute, lookStep } from "./chain/judgments";
import { JUDGED_ROWS, judgedRoutingText, modelQuestions } from "./chain/routing";
import { oneLine, readDecisionRecord } from "./decision-record-text";
import { type RouteRows, routeApplies, routeRecommends, routeRows, withModels } from "./routing-declaration";
import type { LeftStep } from "../shared/protocol-decisions";
import { type ModelChoice, type StageName, isChainStageName, isModelChoice } from "../shared/stage-models";

/** A judgment of the route left in a worktree: the route it names, its grounds, and the commit it read, or null where it was made with nothing built. */
export interface LeftRoute {
  route: OrchestratorRoute["route"];
  grounds: string;
  read: string | null;
}

/** What the worktree's routing holds beside the head's: the same text, a judgment Owlery left, or a person's change. */
export type RoutingLeft = { is: "same" } | { is: "judgment"; judgment: LeftRoute } | { is: "edit" };

/**
 * What the worktree's text of a routing is beside the head's. It is a
 * judgment Owlery left where its `route` block holds a judgment, its `Review`
 * and `Inspection` rows name a route the orchestrator judges, and the whole
 * text equals, byte for byte, the head's with that judgment written in: the
 * block's day, commit read, grounds and `recommends:` lines as it says them,
 * its `applies:` lines after those of the head it keeps, and the models of
 * the lines the judgment added in the `Models` row, which names none of
 * their stages at the head. Every other text that differs from the head's
 * is a person's change, a worktree that holds no routing among them.
 *
 * Those values are read back from the worktree's own text, the route from
 * its two rows, since the block does not name it. So a person's edit of such
 * a value alone in a judgment left there, to one the writer could have
 * written, as of the two rows to another route or of the grounds, reads as
 * the judgment Owlery left, with the person's value.
 */
export function routingLeft(head: string, worktree: string | null): RoutingLeft {
  if (worktree === head) return { is: "same" };
  if (worktree === null) return { is: "edit" };
  const rows = routeRows(worktree);
  const judgment = rows === null ? null : judgmentOf(rows);
  if (judgment === null) return { is: "edit" };
  try {
    return judgmentWritten(head, worktree, judgment, rows?.left?.judged?.day ?? "", choiceOf(worktree)) === worktree ? { is: "judgment", judgment } : { is: "edit" };
  } catch {
    // What the writers refuse to write, Owlery did not leave.
    return { is: "edit" };
  }
}

/** The judgment of the route a routing holds, or null where its `route` block holds none or its `Review` and `Inspection` rows name no route the orchestrator judges. The route is read from the two rows, since the block does not name it. */
export function judgmentOf({ review, inspection, left }: Pick<RouteRows, "review" | "inspection" | "left">): LeftRoute | null {
  const judged = left?.judged ?? null;
  const route = (["whole", "inspection", "review", "direct"] as const).find((each) => review === JUDGED_ROWS[each].review && inspection === JUDGED_ROWS[each].inspection);
  return judged === null || route === undefined ? null : { route, grounds: judged.grounds, read: judged.read };
}

/** The text the writer of a judgment gives from the head's routing and what the worktree's block says, where the worktree's `Models` row names the stages of `named`. It throws where the writer gives none: where the head's holds no block to judge, or a line of the block names a stage or a model the writer does not write there. */
export function judgmentWritten(head: string, worktree: string, { route, grounds, read }: LeftRoute, day: string, named: Pick<ReadonlySet<StageName>, "has">): string {
  const held = routeApplies(head);
  const routed = choiceOf(head);
  // This judgment's lines are those of the stages whose model it put into the row: the head's row names none for them, and the worktree's does. A stage the head's row names keeps its model there, and the judgment applies none to it.
  const chosen = routeApplies(worktree).flatMap((line) => {
    const { stage, model } = line;
    return isChainStageName(stage) && isModelChoice(model) && !routed.has(stage) && named.has(stage) ? [{ ...line, stage, model }] : [];
  });
  const kept = held.filter(({ stage }) => !chosen.some((each) => each.stage === stage));
  const recommends = routeRecommends(worktree).map(({ stage, model, grounds: why }) => {
    if (!isChainStageName(stage) || !isModelChoice(model)) throw new Error("the writer names no such stage or model");
    return { stage, model, grounds: why };
  });
  const text = judgedRoutingText(head, { route, grounds, look: null }, read, day, recommends, [...kept, ...chosen]);
  // The batch asks each recommendation, so a line it could not ask is none the writer leaves.
  modelQuestions(text);
  return chosen.length === 0 ? text : withModels(text, new Map([...routed, ...chosen.map(({ stage, model }): [StageName, ModelChoice] => [stage, model])]));
}

/** The models a routing's `Models` row chooses, and none where the row does not read: a judgment that applies no model leaves such a row as it stands. */
function choiceOf(text: string): ReadonlyMap<StageName, ModelChoice> {
  const models = routeRows(text)?.models;
  return models?.reads === true ? models.choice : new Map();
}

/** How the person looks at the change where the judgment's own words for it were lost: they stand in the step alone, which was not written. */
const LOOK_AT_THE_DIFF = "Read what the branch changes against its base, as the work item's Changes tab shows it. The orchestrator's own words for how to look were lost before Owlery wrote them here.";

/**
 * The step that asks the person to look at the change, where a judgment an
 * earlier run left owes one, in the worktree or at the head, and the text of the record of decisions holds
 * none, and otherwise null. A judgment of direct made on a built branch owes
 * it (`stages-before-build.ts#recordRouteJudgment`). The record holds it where
 * a step by the orchestrator says what that step does on the judgment's own
 * grounds, whether or not the person marked it taken. The step says to read
 * the branch's change against its base.
 */
export function lookOwed({ route, grounds, read }: LeftRoute, record: string): Omit<LeftStep, "id" | "state"> | null {
  if (route !== "direct" || read === null) return null;
  const step = lookStep({ route, grounds, look: LOOK_AT_THE_DIFF });
  return readDecisionRecord(record).steps.some((each) => each.by === step.by && each.does === step.does && each.grounds === oneLine(step.grounds)) ? null : step;
}
