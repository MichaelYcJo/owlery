// How a process ended, and what Owlery says of it: the last line of a pane,
// and the sentence of a role session or of a refresh of an account's usage
// that ended with no result. A process a signal ended gave no code, so none
// is said of it. The module starts no process and reads none.
import { constants } from "node:os";

/** How a process ended: with the code it gave, or by the signal of this name, and then it gave none. */
export type ProcessEnd = { exitCode: number; signal?: undefined } | { exitCode: null; signal: string };

/** The end Node reports of a child process, whose `code` is null exactly where `signal` names one. */
export function childEnd(code: number | null, signal: string | null): ProcessEnd {
  return signal === null ? { exitCode: code! } : { exitCode: null, signal };
}

/** The name the system gives a signal's number, as "SIGTERM", or `signal <number>` where it names none. */
export function signalName(signal: number): string {
  return Object.entries(constants.signals).find(([, number]) => number === signal)?.[0] ?? `signal ${String(signal)}`;
}

/**
 * The line an ended pane's output closes with. `exitCode` and `signal` are
 * the terminal's (`pty.ts#TerminalSession.onExit`), whose code reads 0 where
 * a signal, which is 0 where none did, ended the process. `killed` says
 * that Owlery had told the process to end, which a program that catches the
 * signal answers with a code of its own.
 */
export function paneEnded(exitCode: number, signal: number, killed: boolean): string {
  if (signal !== 0) return `[process ended by ${signalName(signal)}]`;
  return `[process exited with code ${String(exitCode)}${killed ? " after Owlery ended it" : ""}]`;
}

/** Why a role session whose process ended before it gave a result failed. */
export function sessionEnded(end: ProcessEnd): string {
  return end.exitCode === null ? `the signal ${end.signal} ended the session before it gave a result` : `the session exited with code ${String(end.exitCode)} and gave no result`;
}

/** Why a refresh of an account's usage failed whose session's process ended before it gave a result. */
export function refreshEnded(end: ProcessEnd): string {
  return end.exitCode === null ? `The signal ${end.signal} ended the refresh's session before it gave a result.` : `The refresh's session exited with code ${String(end.exitCode)} and gave no result.`;
}
