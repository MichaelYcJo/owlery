// The roles a headless session is launched as, each with its stage, the
// key of a pair, and what the answer of a question of the batch rewrites.

/**
 * The roles a headless session can be launched as, each with the stage it is
 * launched at. The names are neutral: the agent, the documents and the
 * model a pair means are its stage's in the workflow the work item runs
 * (`src/daemon/workflow.ts`), and the options that launch them are its
 * adapter's (docs/architecture.md, "Rules that keep it portable"). A new
 * stage is one pair here, one row of the grants (`src/daemon/role-grants.ts`)
 * and one stage of each skeleton that runs it (`protocol-skeletons.ts#SKELETONS`)
 * and of the workflow files of that skeleton. The settler at the settle runs
 * in no skeleton: it settles a release for a repository and no work item,
 * and its stage is the role bundle's own (`src/daemon/workflow.ts#Workflow.settle`).
 */
export const ROLE_STAGES = [
  { role: "framer", stage: "frame" },
  { role: "crafter", stage: "build" },
  { role: "proofer", stage: "round" },
  { role: "crafter", stage: "fix-pass" },
  { role: "inspector", stage: "inspection" },
  { role: "orchestrator", stage: "judgment" },
  { role: "settler", stage: "settle" },
] as const;

/** One pair of `ROLE_STAGES`. */
export type RoleStage = (typeof ROLE_STAGES)[number];

/** The pair of a release's settle, which writes the released rule changes into the policy documents and decides the open rows of the closing memos, for a repository and no work item. */
export const SETTLER: RoleStage = { role: "settler", stage: "settle" };

/** The pairs a work item's chain runs, in the order of `ROLE_STAGES`: each pair but the settler's, so a work item's routing, its batch and the judgment of its route name no stage of a release's settle. */
export const CHAIN_STAGES: readonly RoleStage[] = ROLE_STAGES.filter((pair) => pair.stage !== SETTLER.stage);

/** A pair of `ROLE_STAGES` as one key of a table that holds a row for each pair, as in "crafter at build". */
export type PairKey = RoleStage extends infer Pair ? (Pair extends { role: infer Role extends string; stage: infer Stage extends string } ? `${Role} at ${Stage}` : never) : never;

/** The key of a pair. */
export function pairKey(role: RoleStage): PairKey {
  // A pair's role and stage are one of the keys together, which the type of their two unions joined cannot say.
  return `${role.role} at ${role.stage}` as PairKey;
}

/** What the answer of a question of the batch rewrites: the work item's route, or the model of one stage of `CHAIN_STAGES` in its routing's `Models` row. */
export type QuestionSets = "route" | `model ${RoleStage["stage"]}`;

/** The pair of `ROLE_STAGES` a value names by its `role` and its `stage`; nothing where it names none. */
export function roleStageOf(value: unknown): RoleStage | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const { role, stage } = value as Record<string, unknown>;
  return ROLE_STAGES.find((pair) => pair.role === role && pair.stage === stage);
}
