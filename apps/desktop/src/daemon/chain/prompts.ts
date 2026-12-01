// What a stage's agent is launched as. `chain.ts` re-exports each name.
import type { RoleStage } from "../../shared/protocol";

/** The role and the stage the inspector is launched as. */
export const INSPECTOR: RoleStage = { role: "inspector", stage: "inspection" };
