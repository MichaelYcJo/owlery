// What the cases of the chain command's test files share beside
// `chain-command-run.ts`: the cleanups each file runs after a case, the work
// item's directory, a proofer's answer that raises a finding and the fix
// pass that closes it, the run of a chain to a round through them, and a
// daemon's turn socket that keeps each stage line the command tells it or
// keeps the work item's route and commits a change of it.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import type { DestinationChoice, RouteName } from "../src/shared/protocol-route";
import { changedInView } from "../src/daemon/chain/routing";
import { MachineTurns } from "../src/daemon/machine-turns";
import { type RouteLine, type RouteReply, type StageLine, type StoredAnswer, TURN_SOCKET, TurnServer, turnGiver } from "../src/daemon/turn-socket";
import { closesBlock, commitFix, givenRound, roundRecord } from "./chain-roles";
import { type Cleanups, TODAY, commitAll } from "./chain-work-item";
import { until } from "./waits";
import type { commandOn } from "./chain-command-run";

export const cleanups: Cleanups = [];

/** The subject of the commit of the person's change of the route, as the daemon makes it. */
export const CHANGED = "chore: record the person's change of the work item's route";

/** The directory the command declares for the cases' branch, from the daemon's clock in the cases. */
export const DIRECTORY = "agentory/threads/1795388700-greet";

export const read = (file: string | undefined): string => readFileSync(file ?? "", "utf8");

/** A round record of the cases' work item, by its path from the repository's top. */
export const recordOf = (round: number): string => `${DIRECTORY}/trail/rounds/round-${String(round)}.md`;

/** A proofer's answer that raises one finding, and after round 1 confirms the fix of the round before. */
export const finds = (given: { round: number; heading: string; target: string }): string => roundRecord(given.heading, given.target, [1], given.round === 1 ? [] : [`round-${String(given.round - 1)}#1`]);

/** A fix pass on a round's record in a pane: a commit of the fix, and the answer that closes the record's one finding `fixed` with it, written to a file outside the worktree as a pane's session writes its subagent's answer, whose path it gives for `fix-pass`. */
export const closesFixed = (on: Awaited<ReturnType<typeof commandOn>>, round: number): string => on.answer(`fix-pass-${String(round)}.md`, closesBlock(1, `fixed ${commitFix(on.repo)}`));

/** Runs the chain through the command to the record of round `last`, each round raising one finding and each fix pass before it, which `owed` hands with no word, closing that finding and recorded by the session. `start` takes `options`. */
export async function findingTo(on: Awaited<ReturnType<typeof commandOn>>, last: number, options: string[] = []): Promise<void> {
  await on.said(["start", ...options]);
  for (let round = 1; ; round += 1) {
    const owed = await on.said(["owed"]);
    await on.said(["round", on.answer(`round-${String(round)}.md`, finds(givenRound(read(owed.prompt))))]);
    if (round === last) return;
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass", round, open: [1] });
    await on.said(["fix-pass", closesFixed(on, round), "--by", "the session"]);
  }
}

/** A daemon's turn socket in the run folder of the command's repository, which gives each ask its turn and keeps each stage line the command tells it, in the order it read them; `count` waits until it has read that many. */
export async function stagesTold(on: Awaited<ReturnType<typeof commandOn>>): Promise<{ told: StageLine[]; count: (lines: number) => Promise<StageLine[]> }> {
  const told: StageLine[] = [];
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(new MachineTurns({ limit: 1 }), { cores: null }), (line) => told.push(line));
  cleanups.push(() => server.close());
  return { told, count: (lines) => until(() => (told.length >= lines ? told : undefined), `${lines} stage lines the command told the turn socket`, { read: () => told }) };
}

/** What the daemon of `routesKept` keeps, which a case sets: the route it stores, the change of the route that waits for its commit, what holds that commit, and the sentence every ask is refused with, each null where there is none. */
export interface Keeper {
  stored: StoredAnswer | null;
  change: { grounds: string } | null;
  held: string | null;
  refuses: string | null;
}

/** Sets the person's change of the route in the work item's view in the keeper, as the daemon stores it: the stored route is the new one at once, and its commit waits. */
export function changed(keeper: Keeper, route: RouteName, destination: DestinationChoice | null, grounds: string): void {
  keeper.stored = { route, destination, answered: TODAY, in: "form" };
  keeper.change = { grounds };
}

/**
 * A daemon's turn socket in the run folder of the command's repository that
 * keeps the work item's route as the daemon's store does: it answers `route`
 * with what `keeper.stored` holds, `stored` to begin with, and that a change
 * waits where `keeper.change` holds one, keeps a pane's answer once where it
 * holds none, and refuses with `keeper.refuses` where that names a sentence.
 * At `commit-route` it commits the change into the head's routing with the
 * daemon's own writer, unless `keeper.held` says what holds it; `committing`
 * runs first, for what a case has happen during the commit. `kept` holds each
 * `keep-route` and `commit-route` line it read, and `asked` runs at each
 * `route` line, before it is answered, with how many came until then, this
 * one counted. The turns are those of `turns`, on a machine of `cores`.
 */
export async function routesKept(
  on: Awaited<ReturnType<typeof commandOn>>,
  stored: StoredAnswer | null = null,
  { committing, asked, turns = new MachineTurns({ limit: 1 }), cores = null }: { committing?: () => void | Promise<void>; asked?: (nth: number) => void; turns?: MachineTurns; cores?: number | null } = {},
): Promise<{ kept: RouteLine[]; keeper: Keeper; told: StageLine[] }> {
  const kept: RouteLine[] = [];
  const told: StageLine[] = [];
  const keeper: Keeper = { stored, change: null, held: null, refuses: null };
  let asks = 0;
  const server = await TurnServer.listen(join(on.runDir, TURN_SOCKET), turnGiver(turns, { cores }), (line) => told.push(line), {
    asked: (): RouteReply => {
      asks += 1;
      asked?.(asks);
      return keeper.refuses === null ? { is: "route", stands: keeper.stored, ...(keeper.change === null ? {} : { waits: true }) } : { is: "refused", why: keeper.refuses };
    },
    kept: (line): RouteReply => {
      kept.push(line);
      if (keeper.refuses !== null) return { is: "refused", why: keeper.refuses };
      if (keeper.stored !== null) return { is: "refused", why: "The work item's route stands." };
      keeper.stored = { route: line.route as RouteName, destination: line.destination as DestinationChoice | null, answered: TODAY, in: "pane" };
      return { is: "route", stands: keeper.stored };
    },
    commits: async (line): Promise<RouteReply> => {
      kept.push(line);
      const { change, stored: chosen } = keeper;
      if (change === null || chosen === null) return { is: "route-stands" };
      const { route, destination } = chosen;
      if (keeper.held !== null) return { is: "route-held", route, destination, why: keeper.held };
      await committing?.();
      if (route === "direct" || destination === null) {
        keeper.change = null;
        return { is: "route-committed", route, destination, ...change, commit: null };
      }
      const file = join(on.repo, DIRECTORY, "routing.md");
      writeFileSync(file, changedInView(readFileSync(file, "utf8"), { route, destination }, change.grounds, TODAY));
      const commit = commitAll(on.repo, CHANGED);
      // A change stored while this one was committed outlives its commit, as in the daemon.
      if (keeper.change === change) keeper.change = null;
      return { is: "route-committed", route, destination, ...change, commit };
    },
  });
  cleanups.push(() => server.close());
  return { kept, keeper, told };
}
