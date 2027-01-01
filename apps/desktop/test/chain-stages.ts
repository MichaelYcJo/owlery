// The waits of a case on a chain, one for each stage or step the chain
// passes: of a built-app case on a chain it started, for the cases of the way
// back, and of a client of a daemon on a chain that daemon starts. One bound
// over the whole chain holds for a gate, a session and the reads between, so
// on a slow machine it runs out with every stage at work, and its message
// names none (#1614). A wait here that names its stages has the bound of a
// single wait for each, and reads what stays once its stage has passed, so a
// chain faster than the page or the lists are read passes it too. A wait that
// names none counts that bound anew at each step a chain takes
// (`acrossSteps`), which `chainEnds`, each wait of `chain-run.ts`'s client and
// of `daemon-run.ts`'s that names no bound (`listWaits`), and a wait of a case
// that has no client connected (`untilStored`) go through (#2221). `standsAt`
// says what a step is.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Daemon } from "../src/daemon/daemon";
import type { ServerMessage } from "../src/shared/protocol";
import type { Chain, ChainStageKind } from "../src/shared/protocol-chain";
import type { WorkItem } from "../src/shared/protocol-work-item";
import type { BuiltApp } from "./built-app";
import type { client } from "./chain-run";
import type { RoleStandIn } from "./role-stand-in";
import { holding, until } from "./waits";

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
 * Where a chain stands, in the words a wait's message names it with, and the
 * one statement of a step: a chain took a step where it stands elsewhere than
 * it stood, at the begin or the end of a stage or in another state. What the
 * chain says meanwhile is no step, and neither is the start of a chain that
 * has begun no stage.
 */
export function standsAt(chain: Chain | null | undefined): string {
  const last = chain?.stages.at(-1);
  const at = last === undefined ? "its start" : `stage ${String(chain?.stages.length)}, \`${last.kind}\`, ${last.state}`;
  return chain == null || chain.state === "running" ? at : `${at}, with the chain ${chain.state}`;
}

/** A work item as a wait over the steps of its chain reads it. */
type Stepping = { id: number; chain?: Chain | null };

/**
 * Waits until `find` gives a value, with the bound of a single wait counted
 * anew at each step that a chain of `items` takes, so a chain whose steps each
 * come within it never runs it out, however many they are, and one that stands
 * still runs it out after its last step. A
 * chain the items first show with a stage or at an end counts as a step too,
 * and a work item or a chain that goes does not. The read that sees a step has
 * the rest any other has (`waits.ts#REST_RATIO`), so a `find` that reads git
 * is not read twice at once there. `what` words what the wait
 * waits for, given the ids of the work items whose chains took the last step,
 * none before the first; its message names those words, and so does the one of
 * a case Vitest ends at its limit, which alone ends a wait under a chain that
 * takes steps for ever.
 */
export async function acrossSteps<T>(find: () => T | undefined, { items, what, read }: { items: () => readonly Stepping[]; what: (stepped: readonly number[]) => string; read: () => unknown }): Promise<T> {
  const standing = (): Map<number, string> => new Map(items().flatMap(({ id, chain }) => (chain == null ? [] : [[id, standsAt(chain)] as const])));
  let stepped: number[] = [];
  let heldMs: number | undefined;
  for (;;) {
    const before = standing();
    const looked = (): { value: T } | { stepped: number[] } | undefined => {
      const value = find();
      if (value !== undefined) return { value };
      const moved = [...standing()].filter(([id, at]) => at !== (before.get(id) ?? standsAt(null))).map(([id]) => id);
      return moved.length > 0 ? { stepped: moved } : undefined;
    };
    const next = (): ReturnType<typeof looked> => {
      const look = holding(looked);
      heldMs = look.heldMs;
      return look.given;
    };
    const came = await until(next, what(stepped), { read, heldMs });
    if ("value" in came) return came.value;
    stepped = came.stepped;
  }
}

/** What a wait waits for, with the last step of the chain of each work item of `ids` in `items`, after which it waits. */
function afterSteps(what: string, items: readonly Stepping[], ids: readonly number[]): string {
  const steps = ids.map((of) => `work item ${String(of)}'s chain, ${standsAt(items.find(({ id }) => id === of)?.chain)}`);
  return steps.length === 0 ? what : `${what}, after the last step of ${steps.join(", and of ")}`;
}

/**
 * The waits of a client of a daemon that keeps its messages in `messages`,
 * with the work item as its newest lists hold it. A wait whose caller names a
 * bound has that bound for the whole of it. One whose caller names none has
 * `state-bound.mjs#STATE_MS` and counts it anew at each step of a chain the
 * lists hold (`acrossSteps`, #2221): of any chain, since a find names no work
 * item and a second chain's stages take the machine from the first. Its
 * message then names the chain that stepped last, and a wait for the chain of
 * the work item `of` names that chain's last step from the start. `read` gives
 * what a message names as the last value read.
 */
export function listWaits(messages: readonly ServerMessage[], read: () => unknown) {
  /** The work items the newest `inbox` or `ready` lists, and none before the first of them. */
  const listed = (): WorkItem[] => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (message?.type === "inbox" || message?.type === "ready") return [...message.workItems, ...message.archived];
    }
    return [];
  };
  /** The work item as the newest `inbox` or `ready` lists it. */
  const workItem = (id: number): WorkItem | undefined => listed().find((item) => item.id === id);
  const waited = <T>(find: () => T | undefined, what: string, ms: number | undefined, of?: number): Promise<T> => {
    if (ms !== undefined) return until(find, what, { ms, read });
    const own = (): number[] => (of === undefined || workItem(of)?.chain == null ? [] : [of]);
    return acrossSteps(find, { items: listed, what: (stepped) => afterSteps(what, listed(), [...new Set([...own(), ...stepped])]), read });
  };
  return { workItem, waited };
}

/**
 * Waits until `find` gives a value, for a case with no client connected, such
 * as one that waits for the daemon's request to exit: the bound counts anew at
 * each step of a chain that the daemon's store holds, as `listWaits` counts it
 * over a client's lists. `from` is the daemon, where it runs in the case's own
 * process, or the run folder of one that runs in another, whose stored file is
 * then read. The message names the chains as the store holds them where the
 * caller gives no `read`.
 */
export function untilStored<T>(from: Daemon | string, find: () => T | undefined, what: string, read?: () => unknown): Promise<T> {
  const stored = (): readonly Stepping[] =>
    typeof from === "string"
      ? (JSON.parse(readFileSync(join(from, "repositories.json"), "utf8")) as { repositories: { workItems: Stepping[] }[] }).repositories.flatMap(({ workItems }) => workItems)
      : from["parts"].store.workItems().map(({ item }) => item);
  const items = (): Stepping[] => stored().map(({ id, chain }) => ({ id, chain: chain ?? null }));
  return acrossSteps(find, { items, what: (stepped) => afterSteps(what, items(), stepped), read: read ?? items });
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
  const now = (): Chain | null | undefined => c.workItem(id)?.chain;
  const ended = (): Chain | undefined => {
    const chain = now();
    return chain != null && chain.state !== "running" && reached(chain) ? chain : undefined;
  };
  const chain = await acrossSteps(ended, { items: () => [{ id, chain: now() ?? null }], what: () => `work item ${String(id)}'s chain: what comes after ${standsAt(now())}`, read: now });
  if (state !== undefined && chain.state !== state) throw new Error(`work item ${String(id)}'s chain ended ${chain.state} and not ${state}, after ${standsAt(chain)}: ${chain.says}`);
  return chain;
}
