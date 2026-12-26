// The words that both a notice (`notices.ts`) and a part of the window say: a
// line's state as its heading, a lapsed and a cleared inspection, a check that
// failed, and a pane as its tab names it. The words the window alone says
// stand in its own `src/renderer/view/words.ts`. Like every module of this
// folder, it draws nothing.
import type { PaneKindInfo, SessionInfo } from "./protocol-sessions";
import type { LineIs } from "./protocol-work-item";

/** What a lapsed inspection is called, in two words: on the inspector's place, in a notification, in a line's second row and at the head of the inspection's place. */
export const INSPECTION_LAPSED = "Inspection lapsed";

/** What an inspection that holds says in the second row of a line that holds no pull request. */
export const CLEARED_LINE = "Cleared";

/** A line's state in words: the heading of its group in the inbox, which the preview and a view say as well, with the state's age. */
export function stateHeading(state: LineIs | null): string {
  if (state === null) return "Asleep";
  return { waiting: "Needs you", lapsed: INSPECTION_LAPSED, working: "Working", cleared: CLEARED_LINE, finished: "Finished" }[state];
}

/** The words that name a check that failed at a pull request's head, as a line's second row and a notification of its failure say them: "Check failed:" and the check's name. Where the check is `inspection` and the two answers stand apart (`inspection-apart.ts#inspectionApart`), both say `APART_LINE` in their place. */
export function checkFailedSays(name: string): string {
  return `Check failed: ${name}`;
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
