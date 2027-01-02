// How the chain command follows a route the person changed in Owlery while a
// pane's session runs the chain. The daemon keeps such a change and commits it
// once nothing works in the worktree, and the session that asks for its next
// step is what works there. So `owed`, `gate` and `body` run inside `atRoute`:
// it asks the daemon on its turn socket (`turn-socket.ts`) whether a change
// waits, has the daemon commit it while the session waits on its own call, and
// only then reads the step, at the new route. Where the change cannot be
// committed, the call starts nothing, and its sentence says why and what the
// session does. Where no daemon answers, or one of an earlier build, the
// command goes on at the route the head holds. This module commits nothing
// itself.
import { ROUTE_OPTIONS, type RouteChoice } from "../shared/protocol-route";
import { chainStoppedSays } from "./chain/says";
import { viewWords } from "./chain/routing";
import { type CommandContext, Refusal, gitSays, here, paneOf, turnSocket } from "./chain-command-here";
import { worktreeHead } from "./commit-reads";
import { DIRECT_SAYS } from "./pane-chain";
import { routeAnswered } from "./turn-socket";

/** How long the command waits for the daemon to say whether a change of the route waits. A daemon that takes the connection and does not answer in that time leaves the route unknown, so no step starts on it. */
export const CHANGE_ASKED_MS = 30_000;

/** How long the commit of a change runs before the command says on its error output that it waits for it. */
export const COMMIT_SAID_MS = 5_000;

/** What the command says then. */
export const COMMITTING_SAYS = "The person changed this work item's route in Owlery, and this call waits until Owlery has committed that change. Another commit in the worktree, or a signature, can hold it for minutes. If the call is ended before it answers, run the same call again.";

/** What a call is refused with where the daemon took the ask and gave no answer. */
export const UNANSWERED_SAYS = `Owlery did not answer within ${String(CHANGE_ASKED_MS / 1000)} seconds whether the person changed this work item's route, so this call started no step. Run the same call again.`;

/** What a call is refused with where the daemon ended while it committed the change. */
export const ENDED_SAYS = "The person changed this work item's route in Owlery, and Owlery ended before it said that the change is committed, so this call started no step. Run `owed` once Owlery runs again.";

/** A route and its destination in the words of Owlery's window, each in double quotes, and the direct route by its label alone. */
function routeWords({ route, destination }: RouteChoice): string {
  if (route === "direct" || destination === null) return `"${ROUTE_OPTIONS.find(({ value }) => value === route)?.label ?? route}"`;
  return viewWords({ route, destination });
}

/** What a call tells the session of a change it had committed, under `routeChanged` of what it prints, and before the sentence of a refusal that follows the commit. */
export const changedSays = (choice: RouteChoice): string => `The person changed this work item's route in Owlery to ${routeWords(choice)}, and Owlery has committed the change. The chain follows this route from now on, in place of any route you were given before. Tell the person which route you go on at.`;

/** What a call is refused with once the change is to the direct route, on which no step is owed. */
export const directSays = (choice: RouteChoice): string => `The person changed this work item's route in Owlery to ${routeWords(choice)}. No chain runs on that route, so call the chain command no more: no review, no broad gate and no inspection is owed. Tell the person so. ${DIRECT_SAYS}`;

/** What a call is refused with where the daemon could not commit the change: `why` holds the daemon's sentences of what holds it (`route-change.ts#heldSays`). */
export const heldRouteSays = (choice: RouteChoice, why: string): string =>
  [
    `The person changed this work item's route in Owlery to ${routeWords(choice)}, and Owlery could not commit the change yet. ${why}`,
    "Until it is committed, start no further step at the old route: no review, no fix pass, no broad gate, no inspection and no pull request.",
    "What is recorded stays recorded. Keep the file of an answer you have not recorded yet.",
    "Run `owed` again once what holds the change is over. Where you cannot bring that about, tell the person what this says and end your turn: Owlery commits the change by itself once nothing holds it, and at the person's next message you go on with `owed`.",
  ].join(" ");

/** A change of the route that a call had committed, as it prints it under `routeChanged`: the route and the destination the person chose, their grounds, the commit's full id, and what the session does with it. */
export type RouteChanged = RouteChoice & { grounds: string; commit: string; says: string };

/** Thrown out of a call whose step was read at a route the person has changed meanwhile, so `atRoute` reads the step again. */
class RouteMoved extends Error {}

/** Looks, right before a call hands or runs its step, whether the step was read at the route that stands: it throws `RouteMoved` where a change of the route waits, and, where `head` names the commit the step was read at, where the worktree's head is another one by now, as where the daemon committed a change meanwhile. */
export type RouteLook = (head?: string) => Promise<void>;

/** Whether the daemon holds a change of the route that no commit holds yet for the work item of the worktree. False too where no daemon answers, where the daemon keeps no such work item, and for a daemon of an earlier build. */
async function changeWaits(context: CommandContext, worktree: string): Promise<boolean> {
  const reply = await routeAnswered(turnSocket(context), { is: "route", folder: worktree }, context.routeWaits?.askedMs ?? CHANGE_ASKED_MS);
  if (reply === "late") throw new Refusal(UNANSWERED_SAYS);
  return reply?.is === "route" && reply.waits === true;
}

/** Has the daemon commit the change that waits and gives it, or null where none waited any more once the commit's turn came. It throws a `Refusal` where the worktree takes no commit (`chain-command-here.ts#here`), where the daemon could not commit the change, where it ended, and where the change is to the direct route. */
async function changeCommitted(context: CommandContext, worktree: string): Promise<RouteChanged | null> {
  await here(context);
  const slow = setTimeout(() => context.say(COMMITTING_SAYS), context.routeWaits?.saidMs ?? COMMIT_SAID_MS);
  const reply = await routeAnswered(turnSocket(context), { is: "commit-route", folder: worktree, pane: paneOf(context) }, null);
  clearTimeout(slow);
  if (reply === null || reply === "late") throw new Refusal(ENDED_SAYS);
  if (reply.is === "refused") throw new Refusal(`Owlery could not commit the person's change of this work item's route, so this call started no step: ${reply.why}`);
  if (reply.is === "route-held") throw new Refusal(heldRouteSays(reply, reply.why));
  if (reply.is !== "route-committed") return null;
  const { route, destination, grounds, commit } = reply;
  if (route === "direct" || commit === null) throw new Refusal(directSays({ route, destination }));
  return { route, destination, grounds, commit, says: changedSays({ route, destination }) };
}

/**
 * Runs `call`, which reads the step the records owe and hands or runs it, at
 * the route the person chose last. Before it, a change of the route that
 * waits is committed (`changeCommitted`), a second one made during that
 * commit among them. `call` is handed a look it takes once its step is read
 * and before anything starts (`RouteLook`): where the route changed in
 * between, the change is committed and `call` runs again from its start. What
 * `call` prints gains `routeChanged` with the last change this call had
 * committed, and a refusal after such a commit opens with its sentence, since
 * no later call names the change.
 */
export async function atRoute(context: CommandContext, call: (look: RouteLook) => Promise<object>): Promise<object> {
  const worktree = (await gitSays(context.cwd, ["rev-parse", "--show-toplevel"])) ?? "";
  // A folder in no worktree is the call's own refusal.
  if (worktree === "") return call(() => Promise.resolve());
  const look: RouteLook = async (head) => {
    if ((await changeWaits(context, worktree)) || (head !== undefined && (await worktreeHead(worktree)) !== head)) throw new RouteMoved();
  };
  let changed: RouteChanged | null = null;
  try {
    for (;;) {
      while (await changeWaits(context, worktree)) changed = (await changeCommitted(context, worktree)) ?? changed;
      try {
        const printed = await call(look);
        return changed === null ? printed : { ...printed, routeChanged: changed };
      } catch (error) {
        if (!(error instanceof RouteMoved)) throw error;
      }
    }
  } catch (error) {
    if (changed === null) throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new Refusal(`${changed.says}\n${error instanceof Refusal ? message : chainStoppedSays(message)}`);
  }
}
