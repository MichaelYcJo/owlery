// Whose change a work item's `routing.md` holds where its worktree and the
// branch's head hold different texts of it: a judgment of the route Owlery
// wrote and no commit holds, because the daemon ended before the commit or
// because git or a hook refused it, or somebody else's change. It is Owlery's
// where Owlery holds that a judgment of its own waits to be committed over that
// head and says what this one says (`judgment-waits.ts`), and where the writer
// of a judgment (`stages-before-build.ts#recordRouteJudgment`) gives that very
// text from the head's and from what the `route` block says. A judgment nobody
// at Owlery made is somebody else's change in whatever form it stands.
// The module also reads whether a record of decisions holds the step to look
// at the change that such a judgment owes.
//
// The module takes texts and gives values. It reads no file, runs no git and
// writes nothing. `stages-before-build.ts` reads the files and commits what
// is found.
import { createHash } from "node:crypto";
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

/** What Owlery holds of a judgment of the route that waits to be committed (`judgment-waits.ts`): the hash of the head's routing it was written over, and what it says (`judgmentSays`). */
export interface JudgmentWaits {
  over: string;
  says: string;
}

/** What the judgment of a routing says, as one line of JSON: the route its rows name, and its block's day, commit read, grounds and lines of models. Null where the text holds no judgment (`judgmentOf`). The rest of the file is no part of it, so it stays what it was where the branch's name or an answer's model is written into the file after it. */
export function judgmentSays(text: string): string | null {
  const rows = routeRows(text);
  const judgment = rows === null ? null : judgmentOf(rows);
  if (judgment === null) return null;
  const recommends = routeRecommends(text).map(({ stage, model, grounds }) => [stage, model, grounds]);
  const applies = routeApplies(text).map(({ stage, model, from, grounds }) => [stage, model, from, grounds]);
  return JSON.stringify({ ...judgment, day: rows?.left?.judged?.day, recommends, applies });
}

/** What Owlery holds of the judgment it writes over the head's routing, from the head's text and the judged one. It throws where the judged one holds no judgment. */
export function waitingJudgment(head: string, judged: string): JudgmentWaits {
  const says = judgmentSays(judged);
  if (says === null) throw new Error("the routing holds no judgment of the route");
  return { over: hashOf(head), says };
}

/** Whether the judgment in the worktree's text is the one Owlery holds: it waits over the very routing the head holds, and it says the same. */
export function isHeldJudgment(waits: JudgmentWaits | null, head: string, worktree: string): boolean {
  return waits !== null && waits.over === hashOf(head) && waits.says === judgmentSays(worktree);
}

const hashOf = (text: string): string => createHash("sha256").update(text).digest("hex");

/** What the worktree's routing holds beside the head's: the same text, a judgment Owlery left, or somebody else's change. */
export type RoutingLeft = { is: "same" } | { is: "judgment"; judgment: LeftRoute } | { is: "edit" };

/**
 * What the worktree's text of a routing is beside the head's, `waits` being
 * what Owlery holds of a judgment that waits, or null for none. It is a
 * judgment Owlery left where it is the one Owlery holds (`isHeldJudgment`): its
 * `route` block holds that judgment, its `Review`
 * and `Inspection` rows name a route the orchestrator judges, and the whole
 * text equals, byte for byte, the head's with that judgment written in: the
 * block's day, commit read, grounds and `recommends:` lines as it says them,
 * its `applies:` lines after those of the head it keeps, and the models of
 * the lines the judgment added in the `Models` row, which names none of
 * their stages at the head. Every other text that differs from the head's
 * is somebody else's change: a worktree that holds no routing, a judgment
 * Owlery holds none of, and one of Owlery's with a value of it edited, the
 * route in the two rows among them.
 */
export function routingLeft(head: string, worktree: string | null, waits: JudgmentWaits | null): RoutingLeft {
  if (worktree === head) return { is: "same" };
  if (worktree === null || !isHeldJudgment(waits, head, worktree)) return { is: "edit" };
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
