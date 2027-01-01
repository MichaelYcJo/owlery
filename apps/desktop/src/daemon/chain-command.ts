// The chain command: what a pane's session calls to run the owl chain on the
// branch it built. It is Owlery's code, built from the daemon's own modules
// into `dist/chain.js`: it reads the worktree it is run in, says which stage
// the records owe (`chain/step.ts#stepOwed`), or that the ceiling of rounds
// stops the chain for the person before a fix pass, by the order's own rule
// for a run that does not settle (`chain/step.ts#gateBefore`), where the
// daemon's chain settles the round's open findings instead, hands the session that stage's
// prompt, and turns each role's answer into a committed record through the
// modules the daemon's chain writes its records with
// (`stages-before-build.ts`, `build-stages.ts` and `stage-records.ts`, which
// commit through `stage-commit.ts`). So the order stays code, a judging role
// writes no record, and a gate is an
// exit code Owlery's code read, in a pane as in the daemon's chain
// (docs/architecture.md, "Code runs the order, the orchestrator judges"). On
// the daemon's turn socket (`turn-socket.ts`) it asks for a turn on the
// machine before `gate` runs the broad gate and before `run` runs a heavy
// command, and runs the command at once where no daemon answers; and it tells
// the daemon the stage `owed` handed the pane's session, and that the stage
// ended once `round`, `fix-pass` or `inspect` recorded the role's answer or
// `owed` handed no stage, which the daemon carries as the work item's
// `paneStage`. It waits for no answer to that, and prints the same where no
// daemon listens. `choose-route`, `start` and `ask` ask the daemon there the
// route the work item stores, before they read the one the pane's environment
// names, and `choose-route` has it keep the route the person answered in the
// pane. `owed`, `gate` and `body` ask it whether a change of the route waits,
// and have it committed before they read their step.
// `drops` names, before the session commits a merge it resolved, each run of
// lines the merged side inserted that what is staged does not hold
// (`merge-drops.ts`). It reads a worktree in which a merge is under way,
// which the read of `chain-command-here.ts#here` that most subcommands take
// refuses.
//
// Each subcommand but `ask` and `run` prints one JSON object on its first
// line and exits with 0, or writes a sentence to its error output and exits
// with 1, with nothing of its own committed. The session runs each role as a subagent of
// the bundle, the orchestrator's for the judgment of a route left to it, and
// judges itself the convergence and the questions the daemon asks its
// orchestrator agent: this command starts no session and judges nothing. `ask` is the subcommand the
// bundle's hook on `AskUserQuestion` runs (role-bundle/hooks/hooks.json): it
// prints no JSON, and its exit code tells Claude Code whether the call goes
// through. `run` is the runner of heavy commands, which the launcher
// `OWLERY_RUN` names starts (`pane-chain.ts#writeRunner`): it prints no JSON,
// and exits with the command's exit code.
//
// This module holds the table that maps a subcommand to its run
// (`chainCommand`). What the command reads of where it runs stands in
// `chain-command-here.ts`, the subcommands that set a work item up in
// `chain-command-setup.ts`, the stages' subcommands in
// `chain-command-stages.ts`, how these follow a route the person changed in
// `chain-command-route.ts`, `comments` in `chain-command-comments.ts`, what
// these do with the steps an answer leaves in `chain-command-left.ts`,
// `drops` in `chain-command-drops.ts`, and `ask` and `run` in
// `chain-command-own-ends.ts`.
import { chainStoppedSays, passOverAsked } from "./chain/says";
import { type CommandContext, type CommandEnd, Refusal, USAGE } from "./chain-command-here";
import { chooseRoute, migrate, models, start } from "./chain-command-setup";
import { body, fixPass, gate, inspect, owed, round, route } from "./chain-command-stages";
import { ask, run } from "./chain-command-own-ends";
import { comments } from "./chain-command-comments";
import { drops } from "./chain-command-drops";

/** The subcommands, in the order the usage names them. */
export const SUBCOMMANDS = ["owed", "choose-route", "models", "start", "route", "round", "fix-pass", "comments", "gate", "inspect", "body", "migrate", "drops", "ask", "run"] as const;

const RUNS: Record<Exclude<(typeof SUBCOMMANDS)[number], "ask" | "run">, (context: CommandContext, args: readonly string[]) => Promise<object>> = { owed, "choose-route": chooseRoute, models, start, route, round, "fix-pass": fixPass, comments, gate, inspect, body, migrate, drops };

/** The subcommands that end in their own way, each as its own comment says. */
const OWN_ENDS: Record<"ask" | "run", (context: CommandContext, args: readonly string[]) => Promise<CommandEnd>> = { ask, run };

/**
 * Runs one subcommand. Each but `ask` and `run` answers with exit code 0 and
 * one JSON object on the first line of its output, or with exit code 1 and
 * a sentence on its error output, with nothing committed but the person's
 * change of the route, which that sentence then names
 * (`chain-command-route.ts#atRoute`): a refusal's, or, for what a reader or git
 * threw, the chain's sentence of a stop. Each goes through
 * `chain/says.ts#passOverAsked`. `ask` and `run` answer as their own
 * comments say. A line said while the run goes on reaches the error output
 * at once, through `chain-command-here.ts#CommandContext.say`.
 */
export async function chainCommand(args: readonly string[], context: CommandContext): Promise<CommandEnd> {
  const [name = "", ...rest] = args;
  const printed = (subcommand: (typeof RUNS)[keyof typeof RUNS]) => async (context: CommandContext, args: readonly string[]): Promise<CommandEnd> => ({ code: 0, out: `${JSON.stringify(await subcommand(context, args))}\n`, err: "" });
  const subcommand = name === "ask" || name === "run" ? OWN_ENDS[name] : (SUBCOMMANDS as readonly string[]).includes(name) ? printed(RUNS[name as keyof typeof RUNS]) : undefined;
  if (subcommand === undefined) return { code: 1, out: "", err: `${name === "" ? "The chain command takes a subcommand." : `The chain command has no subcommand ${name}.`}\n${USAGE}` };
  try {
    return await subcommand(context, rest);
  } catch (error) {
    const says = error instanceof Refusal ? error.message.replace(/\n+$/u, "") : chainStoppedSays(error instanceof Error ? error.message : String(error));
    return { code: 1, out: "", err: `${passOverAsked(says)}\n` };
  }
}
