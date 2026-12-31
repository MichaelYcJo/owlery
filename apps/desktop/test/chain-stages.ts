// The waits of a case on a chain, one for each stage the chain passes: of a
// built-app case on a chain it started, for the cases of the way back, and of
// a client of a daemon on a chain that daemon starts. One wait over the whole chain
// has one bound for a gate, a session and the reads between, so on a slow
// machine it runs out with every stage at work, and its message names none
// (#1614). Each wait here has the bound of a single wait and names its stage,
// and each reads what stays once its stage has passed, so a chain faster than
// the page or the lists are read passes it too.
import type { Chain, ChainStageKind } from "../src/shared/protocol-chain";
import type { BuiltApp } from "./built-app";
import type { client } from "./chain-run";
import type { RoleStandIn } from "./role-stand-in";
import { until } from "./waits";

/** The page's expression of the state the view's list of the chain says of the check that ran last, or null where it holds none. */
const GATE = `document.querySelector("#view-chain li.gate .state:not(.state-icon)")?.textContent`;
const SAYS = `document.getElementById("inspection-says").textContent`;

/** Waits until the view in front says that the chain's broad gate passed. */
function gatePassed(app: BuiltApp): Promise<void> {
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

/**
 * Waits, at a client of a daemon, for a chain that daemon starts to pass
 * `kinds`, the stages it runs from its first on in their order, and then for
 * its rest, and gives the chain at rest. The chain's start is a wait of its
 * own, and so are the begin and the end of each stage, since the daemon's
 * reads before a stage can take longer than the stage. A
 * chain the store held as running reads as stopped, with no stage begun, until
 * the daemon starts it (`cut-stages.ts#ownStartEnded`), so the start's sign is
 * the first stage or a chain that runs.
 */
export async function chainPasses(c: Awaited<ReturnType<typeof client>>, id: number, kinds: readonly ChainStageKind[]): Promise<Chain> {
  const chain = (): Chain | null | undefined => c.workItem(id)?.chain;
  const waited = (find: () => boolean, what: string): Promise<true> => until(() => find() || undefined, `work item ${String(id)}'s chain: ${what}`, { read: chain });
  await waited(() => chain()?.state === "running" || (chain()?.stages.length ?? 0) > 0, "its start");
  for (const [at, kind] of kinds.entries()) {
    const named = `stage ${String(at + 1)}, \`${kind}\`,`;
    const stage = () => chain()?.stages[at];
    await waited(() => stage()?.kind === kind, `${named} begun`);
    await waited(() => stage()?.kind === kind && stage()?.state === "finished", `${named} finished`);
  }
  return c.chain(id, "rested");
}

/**
 * Waits, at a client of a daemon, for a chain that runs to run no more, and
 * gives it. Where the chain comes to rest or stops on its way too, or already
 * did as the wait begins, `reached` tells the end the case waits for from
 * those. A chain at that end in another state than `state`, where the case
 * names one, fails with what the chain says. Each wait is for the chain's
 * next step alone, the begin or the end of a stage or the chain's end, so a
 * wait that runs out names the step after which nothing came. It is for a
 * case that names the stages in what it reads of the chain; `chainPasses`
 * names them in its call. `c` is the client, or whatever else gives the work
 * item, such as the store of a daemon the case gives no client.
 */
export async function chainEnds(c: { workItem: (id: number) => { chain?: Chain | null } | undefined }, id: number, state?: Exclude<Chain["state"], "running">, reached: (chain: Chain) => boolean = () => true): Promise<Chain> {
  const step = (chain: Chain | null | undefined): string => {
    const last = chain?.stages.at(-1);
    const at = last === undefined ? "its start" : `stage ${String(chain?.stages.length)}, \`${last.kind}\`, ${last.state}`;
    return chain == null || chain.state === "running" ? at : `${at}, with the chain ${chain.state}`;
  };
  const ends = (chain: Chain): boolean => chain.state !== "running" && reached(chain);
  for (;;) {
    const seen = step(c.workItem(id)?.chain);
    const next = (): Chain | undefined => {
      const chain = c.workItem(id)?.chain;
      return chain != null && (ends(chain) || step(chain) !== seen) ? chain : undefined;
    };
    const chain = await until(next, `work item ${String(id)}'s chain: what comes after ${seen}`, { read: () => c.workItem(id)?.chain });
    if (!ends(chain)) continue;
    if (state !== undefined && chain.state !== state) throw new Error(`work item ${String(id)}'s chain ended ${chain.state} and not ${state}, after ${step(chain)}: ${chain.says}`);
    return chain;
  }
}
