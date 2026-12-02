// The connection to the daemon, apart from the page that shows it: the
// notice of a daemon of another build, the sentence of a refusal, the waits
// on the daemon's answers, the lists a `ready` or an `inbox` carries, and the
// status line. Like every module of this folder, it draws nothing.
import type { ClientMessage, ServerMessage } from "../../shared/protocol";
import type { Machine } from "../../shared/protocol-machine";
import type { Repository } from "../../shared/protocol-repository";
import type { PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";

/**
 * What the status line says of the daemon in place of its state: that the
 * daemon is of another build than the one the app would start, with the
 * menu's entry that replaces it, or nothing. `otherBuild` is the main
 * process's answer (src/shared/ipc.ts, `DaemonConnection`), the sentence's
 * one source.
 */
export function daemonNotice(otherBuild: boolean): string {
  return otherBuild ? `Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it.` : "";
}

/** What the window shows where a request's refusal goes, in place of the daemon's sentence, where the daemon does not know the request. The daemon's own sentence names the request's type and no entry of a menu, since the phone speaks the same protocol. */
export const UNKNOWN_REQUEST_SAYS = `Owlery's background process is from another build and does not know this request. Choose "Restart Daemon…" from the menu to replace it.`;
/** What the window shows where a request's refusal goes, once the wait of `answerWaits` ended a request the daemon has not answered. */
export const NOT_ANSWERED_SAYS = `Owlery's background process is from another build and has not answered. Choose "Restart Daemon…" from the menu to replace it.`;
/** How long the window waits for the answer to a request, against a daemon whose `ready` holds no `answersUnknown`. It is the time the daemon gives a silent pane before the window says it waits (src/daemon/daemon-panes.ts, `SILENT_START_MS`). */
export const ANSWER_WAIT_MS = 10_000;

/** The sentence the window shows for a refusal: its own, which names "Restart Daemon…", where the daemon said it does not know the request (`unknown`), and the daemon's otherwise. */
export function refusalSays(refusal: { message: string; unknown?: true }): string {
  return refusal.unknown === true ? UNKNOWN_REQUEST_SAYS : refusal.message;
}

/** What the waits of `answerWaits` do in the window around them. */
export interface AnswerWaitsWorld {
  /** Runs `run` after `ms`, and gives what stops it. */
  after(ms: number, run: () => void): () => void;
  /** Takes the refusal a wait that ended made, which the window hands on as the daemon's own (src/renderer/renderer.ts, `onMessage`). */
  refuse(error: Extract<ServerMessage, { type: "error" }>): void;
}

/** The waits on the daemon's answers, told of each request the window sends and of each message the daemon sends. */
export interface AnswerWaits {
  /** Takes the daemon's `ready`. Against one that holds no `answersUnknown`, each request sent from then on but a creation has a wait. */
  ready(message: { answersUnknown?: true }): void;
  /** Takes a message the window sent. A request is one that carries a numeric `requestId`. */
  sent(message: ClientMessage): void;
  /** Takes a message of the daemon. One that names a request with a wait ends that wait. */
  answered(message: ServerMessage): void;
}

/**
 * The waits that end a request a daemon of an earlier build leaves open. A
 * daemon whose `ready` holds `answersUnknown` answers each request, a
 * refusal among the answers, so against it no request has a wait. Against
 * one whose `ready` holds none, each request but a creation has a wait of
 * `ANSWER_WAIT_MS`: an answer that names the request before it is over
 * ends it, and otherwise it ends the request as a refusal that says
 * `NOT_ANSWERED_SAYS`, once. An answer that comes after it is the window's
 * to take as an answer to a request it no longer waits for. A creation
 * (`createWorkItem`) has no wait: every daemon from 0.0.2 on knows it and
 * answers it by its id, after a fetch of the base and a copy of the included
 * paths that can outlast the wait, and a refusal before that answer would
 * turn the form's Create button back on while the daemon still creates, so
 * a second press would make a second work item. Nothing is armed before
 * the daemon's `ready`.
 */
export function answerWaits(world: AnswerWaitsWorld): AnswerWaits {
  let armed = false;
  /** What stops each wait under way, by its request's id. */
  const open = new Map<number, () => void>();
  const requestOf = (message: object): number | undefined => {
    const { requestId } = message as { requestId?: unknown };
    return typeof requestId === "number" ? requestId : undefined;
  };
  return {
    ready(message) {
      armed = message.answersUnknown !== true;
    },
    sent(message) {
      const requestId = requestOf(message);
      if (!armed || requestId === undefined || message.type === "createWorkItem" || open.has(requestId)) return;
      const stop = world.after(ANSWER_WAIT_MS, () => {
        if (!open.delete(requestId)) return;
        world.refuse({ type: "error", requestId, message: NOT_ANSWERED_SAYS });
      });
      open.set(requestId, stop);
    },
    answered(message) {
      const requestId = requestOf(message);
      if (requestId === undefined) return;
      open.get(requestId)?.();
      open.delete(requestId);
    },
  };
}

/**
 * What the status line says in place of the daemon's state, or nothing: the
 * window's own notice first, then what there is to say of the daemon
 * (`daemonNotice`), then what the daemon said of a `repositories.json` it
 * could not read and kept aside, then what the daemon's adapter said of its
 * agent, such as that the installed one is older than the oldest version
 * checked. The kept file stands before the agent's notice because it names a
 * loss a person can still undo, and after the other build's because the
 * restart that notice asks for changes which daemon reads the file. `store`
 * is null where the daemon read its file, and `agent` where the adapter said
 * nothing.
 */
export function statusNotice(own: string, daemon: string, store: string | null, agent: string | null): string {
  return own || daemon || store || agent || "";
}

/**
 * The repositories and the archived work items of a `ready` or an `inbox`.
 * A daemon of a build before the repositories sends neither list and
 * answers none of the messages that came with them: the window then holds
 * no repository. Such a daemon wrote no build into its `daemon.json`
 * either, so the main process answers that it is of another build, and
 * `daemonNotice` gives the sentence for it.
 */
export function daemonLists(message: { repositories?: Repository[]; archived?: WorkItem[] }): { repositories: Repository[]; archived: WorkItem[] } {
  if (message.repositories === undefined) return { repositories: [], archived: [] };
  return { repositories: message.repositories, archived: message.archived ?? [] };
}

/**
 * The status line where the window has nothing else to say: that the daemon
 * runs, how many agents do, and that the daemon keeps the Mac awake where
 * `keepsAwake` says its hold stands. Against a daemon that keeps no cap an
 * agent is a live pane of a kind that reports its state. Where the daemon
 * keeps the caps, the count is the daemon's, which holds its working
 * headless sessions too, it is said against the cap, and the sessions that
 * wait for the machine are counted after it. Where nothing runs and nothing
 * waits the line says "no agent" either way.
 */
export function daemonStatus(sessions: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], keepsAwake: boolean, machine: Machine | null = null): string {
  const agents = machine ? machine.agents.running : sessions.filter((session) => session.alive && paneKinds.some((offered) => offered.kind === session.kind && offered.reportsState)).length;
  const waiting = machine?.agents.queue.length ?? 0;
  const counted = agents === 0 && waiting === 0 ? "no agent" : `${agents === 1 ? "1 agent" : `${agents} agents`}${machine ? ` of ${machine.agents.set ?? machine.agents.proposed}` : ""}`;
  return `Daemon running, ${counted}${waiting > 0 ? `, ${waiting} waiting` : ""}${keepsAwake ? ", keeping the Mac awake" : ""}`;
}

/** What the status line tells once `taken` is taken back: nothing where it still told `taken`, and any other notice as it stands. */
export function noticeWithout(notice: string, taken: string): string {
  return notice === taken ? "" : notice;
}
