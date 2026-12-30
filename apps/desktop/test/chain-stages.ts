// The waits of a built-app case on a chain it started, one for each stage the
// chain passes, for the cases of the way back. One wait over the whole chain
// has one bound for a gate, a session and the reads between, so on a slow
// machine it runs out with every stage at work, and its message names none
// (#1614). Each wait here has the bound of a single wait and names its stage,
// and each reads what stays once its stage has passed, so a chain faster than
// the page is read passes it too.
import type { BuiltApp } from "./built-app";
import type { RoleStandIn } from "./role-stand-in";
import { until } from "./waits";

/** The page's expression of the state the view's list of the chain says of the check that ran last, or null where it holds none. */
const GATE = `document.querySelector("#view-chain li.gate .state:not(.state-icon)")?.textContent`;
const SAYS = `document.getElementById("inspection-says").textContent`;

/** Waits until the view in front says that the chain's broad gate passed. */
export function gatePassed(app: BuiltApp): Promise<void> {
  return app.until(`${GATE} === "finished"`, "the chain's broad gate finished, in the view's list of the chain");
}

/**
 * Waits for a chain the case started at the view in front to pass the broad
 * gate and an inspector that clears: the gate passed, the inspector's session
 * asked, which is the first the stand-in is asked in each file that waits
 * here, and the inspection read again as cleared. The chain may still run
 * after it, on its way to a pull request or to its rest.
 */
export async function chainClears(app: BuiltApp, roles: RoleStandIn): Promise<void> {
  await gatePassed(app);
  await until(() => roles.prompts.length > 0 || undefined, "the inspector's session asked, once the chain's broad gate passed", { read: () => roles.prompts.length });
  await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ")`, "the inspection read as cleared at the branch's head, at the view's foot");
}

/**
 * Waits for a chain whose route stops before the pull request as
 * `chainClears` does, and then for its rest. The foot's sentence reads the
 * inspector's words only once the chain rested, and the daemon takes the chain
 * off its running ones in the same turn (`daemon-chain-run.ts`, `rest` and its
 * `finally`), so a press that a running chain refuses can run from here on.
 */
export async function chainClearsAndRests(app: BuiltApp, roles: RoleStandIn): Promise<void> {
  await chainClears(app, roles);
  await app.until(`${SAYS}.startsWith("The inspector cleared ")`, "the chain at rest with the inspector's word that it cleared, at the view's foot");
}

/** Waits for a chain the case started at the view in front that passes the broad gate and stops at the inspector's session, which fails: the gate passed, and then the control of the way on, which stands again once the chain stopped. */
export async function chainStopsAtInspector(app: BuiltApp): Promise<void> {
  await gatePassed(app);
  await app.until(`${SAYS} !== "" && !document.querySelector("#view-inspection .new-inspection").hidden`, "the chain stopped at the inspector's session, with its sentence and the control at the view's foot");
}
