// A repository's worktree kept ready, as its settings show it apart from the
// page that draws them: whether the row stands, whether its box stands
// ticked and can be ticked, the command a ready worktree runs, what the row
// says of the ready worktree's state, and what the settings dialog sends for
// the switch. Like every module of this folder, it draws nothing.
import type { Repository } from "../../shared/protocol-repository";
import { type PlanAnswered } from "./plan";
import { holdsSetup, type OwnFields } from "./repository-setup";
import { shownText, whoseCommand } from "./shown-command";
import { ageOf, shortCommit } from "./words";

/** What the row says while keeping is off and a new worktree gets a setup. */
export const READY_OFF_SAYS = 'Owlery sets up one worktree of this repository ahead, at the machine\'s lowest priority, and a work item made from "New work item" takes it and starts with its setup done. The worktree holds a place under the cap on worktrees, and its disk, at all times.';

/** What the row says while keeping is off and a new worktree gets no setup, which the daemon would refuse. */
export const READY_NO_SETUP_SAYS = "The main checkout holds neither .worktreeinclude nor .worktreesetup, and you set no setup of your own, so there is no setup to run ahead.";

/** The row of a repository's settings that keeps a worktree ready. */
export interface ReadyRow {
  /** Whether the row stands: a daemon of an earlier build sends no `readyWorktree`, and the settings then show no switch. */
  shown: boolean;
  /** Whether keeping is on, which the box shows ticked as the dialog opens. */
  on: boolean;
  /** Whether the box takes a press: always while keeping is on, so it can be turned off, and otherwise once the plan names a setup or the dialog's fields hold one of the person's own. */
  enabled: boolean;
  /** The command a ready worktree runs, as the window shows one, after whose it is: the one a new worktree runs as the plan read it, or the one kept with the switch until the plan answers, whose source the daemon does not send, and nothing where there is none. */
  command: string;
  /** The sentence under the command: what keeping does while it is off, or the ready worktree's state while it is on. */
  says: string;
}

/** The plan the dialog holds where the daemon answered it, and null while it is asked and where it was refused. */
function answeredOf(plan: PlanAnswered | null): Exclude<PlanAnswered, { error: string }> | null {
  return plan === null || "error" in plan ? null : plan;
}

/**
 * The row of a repository's settings that keeps a worktree ready, given the
 * plan the settings dialog asked for, or null until the daemon answers it.
 * While keeping is on, the row says the state the daemon sent and since when:
 * waiting, being set up, ready at its commit, the failure's sentence, or the
 * hold's. Where a new worktree runs another command than the one kept with
 * the switch, it adds that Save keeps the command shown, and where the setup
 * failed, that Save sets it up again, since a Save with the box ticked sends
 * the switch again (`keepReadyField`). It adds neither where the plan names
 * no setup and the dialog's fields, `own`, hold none, as where the main
 * checkout could not be read, or where the plan has not
 * answered, since a Save then sends no switch.
 */
export function readyRow(repository: Pick<Repository, "readyWorktree">, plan: PlanAnswered | null, now: number, own: OwnFields | null = null): ReadyRow {
  const ready = repository.readyWorktree;
  const answered = answeredOf(plan);
  const names = answered !== null && (answered.setupCommand !== null || answered.includes || holdsSetup(own));
  const runs = answered === null ? (ready?.command ?? null) : answered.setupCommand;
  const whose = answered === null ? "setup command" : whoseCommand(answered.setupCommandFrom);
  const command = runs === null ? "" : `${whose.charAt(0).toUpperCase()}${whose.slice(1)}: ${shownText(runs)}`;
  if (ready === undefined || ready === null) return { shown: ready !== undefined, on: false, enabled: names, command, says: answered === null ? "" : names ? READY_OFF_SAYS : READY_NO_SETUP_SAYS };
  const age = ageOf(ready.since, now);
  const state =
    ready.state === "waiting"
      ? `Waiting to be set up, for ${age}.`
      : ready.state === "setting up"
        ? `Being set up, for ${age}.`
        : ready.state === "ready"
          ? `Ready${ready.commit === null ? "" : ` at ${shortCommit(ready.commit)}`}, for ${age}.`
          : ready.state === "failed"
            ? `The setup failed. ${ready.why ?? ""}`.trim()
            : `Held. ${ready.why ?? ""}`.trim();
  const changed = answered !== null && answered.setupCommand !== ready.command;
  const then = !names ? "" : changed ? " Save keeps it with the command shown." : ready.state === "failed" ? " Save sets it up again." : "";
  return { shown: true, on: true, enabled: true, command, says: state + then };
}

/**
 * What the settings dialog sends for the switch, given whether its box is
 * ticked at Save: nothing where the daemon sends no `readyWorktree`, null
 * where the box turns keeping off, and the command the plan says a new
 * worktree runs where it turns keeping on, where keeping is on with
 * another command than that one, and where the setup failed, which the
 * daemon then begins again. Nothing where the box changes nothing, and
 * nothing to turn on until the daemon has answered the plan, since the
 * window sends only a command it showed. A setup of the person's own the same Save changes
 * takes that command's place in the daemon. Nothing to turn on where the plan
 * names no setup and the dialog's fields, `own`, hold none, as where the main checkout could not be read, whose
 * plan reads no command: a turn-on with the command it shows would keep the
 * ready worktree with none.
 */
export function keepReadyField(repository: Pick<Repository, "readyWorktree">, ticked: boolean, plan: PlanAnswered | null, own: OwnFields | null = null): { keepReady?: { setupCommand: string | null } | null } {
  const ready = repository.readyWorktree;
  if (ready === undefined) return {};
  if (!ticked) return ready === null ? {} : { keepReady: null };
  const answered = answeredOf(plan);
  if (answered === null || (answered.setupCommand === null && !answered.includes && !holdsSetup(own))) return {};
  if (ready !== null && ready.command === answered.setupCommand && ready.state !== "failed") return {};
  return { keepReady: { setupCommand: answered.setupCommand } };
}
