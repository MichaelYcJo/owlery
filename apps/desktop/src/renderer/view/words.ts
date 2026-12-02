// The words several parts of the window say a value in: how long ago a time
// is, a commit in short, a count with its noun, a stage's failure as a
// sentence, a pane as its tab names it, and when the person was last here.
// Like every module of this folder, it draws nothing.
import type { PaneKindInfo, SessionInfo } from "../../shared/protocol-sessions";

/**
 * How long ago a time is, `at` and `now` being times in milliseconds: in
 * minutes under an hour, in hours and minutes under a day, and in days from
 * then on. Nothing where there is no time, as for a pane with no state and
 * for a daemon of an earlier build, which sends none.
 */
export function ageOf(at: number | null | undefined, now: number): string {
  if (at == null) return "";
  const minutes = Math.floor((now - at) / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return "less than a minute";
  if (hours < 1) return `${minutes} min`;
  if (days < 1) return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/** A commit as a place's words show it: its first seven characters. */
export function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

/** A count with its noun, one or many. */
export function counted(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * A failed stage's failure as the window says it under the places. The
 * daemon writes it as a clause with no capital and no full stop, which its
 * own sentence of the chain wraps, and a CLI's own error can be any text.
 * The first word gains a capital where it is letters alone, with or without
 * marks that end it before a space or the text's end, so a path, a file's
 * name, an address and a number stand as written, and the text gains a full
 * stop where it ends with none.
 */
export function asSentence(failure: string): string {
  const text = failure.trim();
  if (text === "") return text;
  const opened = /^\p{Ll}\p{L}*[,:;.!?]*(?=\s|$)/u.test(text) ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  return /[.?!]$/u.test(opened) ? opened : `${opened}.`;
}

/**
 * A tab's label among `tabs`, the open panes of its work item in the tabs'
 * order: the name a person gave the tab, where it has one; otherwise
 * "Setup" for `setupPane`, the pane the work item's setup record names, and
 * for any other pane its kind, as the daemon labels it, alone where it is
 * the one pane of its kind but the setup pane, and otherwise followed by its
 * place among those panes, from 1. A named pane keeps its place among them,
 * so a name changes no other tab's number. The daemon's id of a pane counts
 * every pane it started, so it is no tab's to show. The work item's title is
 * the view's header's to say.
 */
export function tabLabel(session: SessionInfo, tabs: readonly SessionInfo[], paneKinds: readonly PaneKindInfo[], setupPane: number | null = null): string {
  if (typeof session.name === "string") return session.name;
  if (session.id === setupPane) return SETUP_HEAD;
  const kind = paneKinds.find((offered) => offered.kind === session.kind);
  const name = kind ? kind.label : session.kind;
  const same = tabs.filter((tab) => tab.kind === session.kind && tab.id !== setupPane);
  return same.length > 1 ? `${name} ${same.findIndex((tab) => tab.id === session.id) + 1}` : name;
}

/** The label of the pane a setup runs in, and the head of the section that says the setup. */
export const SETUP_HEAD = "Setup";

/** When the person was last here, in the words of an age. */
export function lastHere(at: number, now: number): string {
  return `You were last here ${ageOf(at, now)} ago.`;
}
