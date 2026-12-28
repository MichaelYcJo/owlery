// The stage of a work item's view, apart from the page that draws it: what
// a pane's tab says and the words of its colours, the choices of the view's
// head that open a pane, a tab's menu, which panes the stage shows and in which grid, and the
// turns of the panes on one terminal screen of the pool. Like every module of
// this folder, it draws nothing.
import { PANES_WITHOUT_CAP, SCROLLBACK_WITHOUT_DAEMON } from "../../shared/machine";
import type { Machine } from "../../shared/protocol-machine";
import { type PaneKind, type PaneKindInfo, type SessionInfo, TAB_COLOURS, type TabColour } from "../../shared/protocol-sessions";
import { stateHeading } from "../../shared/words";
import { type MenuEntry, type MenuItem, type MenuRowItem } from "./menus";

/** The word that names each colour of a tab, in its menu's row, in its tooltip and to a screen reader. */
export const COLOUR_WORDS: Readonly<Record<TabColour, string>> = { green: "Green", blue: "Blue", pink: "Pink" };
/** The word of the row's swatch that takes a tab's colour off. */
export const NO_COLOUR = "No colour";

/** What a pane's tab says to a pointer that rests on it and to a screen reader, and what its item in "More tabs" says: its label, then the word of the working mark where the pane is at work (../../shared/pane-at-work), then its colour's word where it has a colour, as "Claude Code, Working, Blue". */
export function tabSays(label: string, colour: TabColour | null, atWork: boolean): string {
  return [label, ...(atWork ? [stateHeading("working")] : []), ...(colour === null ? [] : [COLOUR_WORDS[colour]])].join(", ");
}

/**
 * The choice of a work item's view's head that opens the list of the
 * conversations the agent's CLI keeps for the repository (#61), after the
 * kinds' own: for the first kind that declares `resumes`, which a
 * bring-in starts a pane of, and none where no kind does, as from a daemon
 * of an earlier build, which sends no `resumes` and answers no list. Its
 * text, the name a screen reader says of the head's icon's button, names no
 * kind, and its tooltip names the kind.
 */
export function conversationsChoice(paneKinds: readonly PaneKindInfo[]): { kind: PaneKind; text: string; hint: string } | null {
  const kind = paneKinds.find((offered) => offered.resumes === true);
  return kind === undefined ? null : { kind: kind.kind, text: "Conversations…", hint: `Bring a conversation ${kind.label} keeps for this repository into this work item` };
}

/** One choice of the head of a work item's view that opens a pane: the button's text, its tooltip where it has one, and what its press starts. */
export interface PaneChoice {
  kind: PaneKind;
  text: string;
  hint: string | null;
  continueLatest: boolean;
}

/**
 * The choices of a work item's view's head that open a pane, in the daemon's order of kinds: each
 * kind's own, and after it, for a kind that declares `continues`, the choice
 * that starts a pane of it on the latest conversation of the worktree. A
 * daemon of an earlier build sends no `continues`, and its kinds get one
 * choice each.
 */
export function paneChoices(paneKinds: readonly PaneKindInfo[]): PaneChoice[] {
  return paneKinds.flatMap(({ kind, label, continues }) => {
    const own: PaneChoice = { kind, text: `+ ${label}`, hint: null, continueLatest: false };
    return continues === true ? [own, { kind, text: `+ ${label} (continue)`, hint: "Start on the latest conversation of this worktree", continueLatest: true }] : [own];
  });
}

/**
 * The menu of a pane's tab, `session` being its pane and `tabs` the panes of
 * its work item in the tabs' order (`paneTabs`), in its order: "Rename…",
 * which opens the dialog that names the pane; the row of colours, Green,
 * Blue, Pink and No colour, which checks the tab's colour, or No colour
 * where it has none; and, under a rule, "Close Pane"; "Close Other Panes",
 * which closes every other pane of the work item, exited ones among them,
 * where the work item has another tab; and "Close Panes to the Right", which
 * closes every pane whose tab stands after this one, where one does.
 * "Rename…" and the row stand only where the session carries a `name`
 * field, null or a name: a daemon of an earlier build sends none, keeps no
 * name and no colour, and would answer no request to set one. An item that
 * would close nothing is left out, since the form of a menu draws no item
 * disabled. Each close item closes its panes through one close, which asks once
 * where any of them is at work (../tabs, `closePanes`).
 */
export function tabMenu(session: SessionInfo, tabs: readonly SessionInfo[]): MenuEntry[] {
  const others = tabs.filter((tab) => tab.id !== session.id).map((tab) => tab.id);
  const at = tabs.findIndex((tab) => tab.id === session.id);
  const right = at === -1 ? [] : tabs.slice(at + 1).map((tab) => tab.id);
  const marks = session.name !== undefined;
  const close = (label: string, description: string, ids: number[], divides = false): MenuItem[] => (ids.length === 0 ? [] : [{ label, description, action: { do: "closePanes", ids }, divides }]);
  const held = session.colour ?? null;
  const swatch = (colour: TabColour | null, label: string, description: string): MenuRowItem => ({ label, description, action: { do: "colourPane", id: session.id, colour }, colour, checked: colour === held });
  const named: MenuEntry[] = marks
    ? [
        { label: "Rename…", description: "Give this pane's tab a name of its own, which the window names the pane by everywhere.", action: { do: "renamePane", id: session.id }, divides: false },
        {
          label: "Colour",
          description: "Mark this pane's tab with a colour, which its tooltip names.",
          row: [
            ...TAB_COLOURS.map((colour) => swatch(colour, COLOUR_WORDS[colour], `${COLOUR_WORDS[colour]} draws a ${colour} bar along the bottom of this pane's tab.`)),
            swatch(null, NO_COLOUR, `${NO_COLOUR} takes the colour's bar off this pane's tab.`),
          ],
          divides: false,
        },
      ]
    : [];
  return [
    ...named,
    ...close("Close Pane", "End this pane's process and close its tab. Where its session or an agent it started is working, a dialog asks first.", [session.id], marks),
    ...close("Close Other Panes", "End every other pane of the work item and close their tabs. Where a session among them or an agent one started is working, a dialog asks first.", others),
    ...close("Close Panes to the Right", "End the panes whose tabs stand after this one and close their tabs. Where a session among them or an agent one started is working, a dialog asks first.", right),
  ];
}

/**
 * The pane in front when a view shows `tabs`: the one that was `last` in
 * front in that view where it is still a tab, and otherwise the live pane
 * with the highest id, or the tab with the highest id where none is alive.
 * Nothing where there is no tab.
 */
export function paneInFront(tabs: readonly SessionInfo[], last: number | undefined): number | undefined {
  if (tabs.some((tab) => tab.id === last)) return last;
  const recent = [...tabs].sort((a, b) => b.id - a.id);
  return (recent.find((tab) => tab.alive) ?? recent[0])?.id;
}

/** The most panes a work item's view shows side by side: the cap a person set on panes, the proposal where none is set, and `PANES_WITHOUT_CAP` where the daemon keeps no cap. */
export function paneCap(machine: Machine | null): number {
  return machine === null ? PANES_WITHOUT_CAP : (machine.panes.set ?? machine.panes.proposed);
}

/** The lines of history a pane's terminal holds: the scrollback a person set, its proposal where none is set, and `SCROLLBACK_WITHOUT_DAEMON` where the daemon sends no scrollback, as one of an earlier build or one given no reader of the machine. */
export function paneScrollback(machine: Machine | null): number {
  return machine?.scrollback === undefined ? SCROLLBACK_WITHOUT_DAEMON : (machine.scrollback.set ?? machine.scrollback.proposed);
}

/** The title of "Side by side", which names the cap on the panes it shows. */
export function sideBySideTitle(cap: number): string {
  return cap === 1 ? "Show one of this work item's panes at a time" : `Show up to ${String(cap)} of this work item's panes at once`;
}

/**
 * Where each of `count` tiles stands where "Side by side" lays the stage out:
 * in the tabs' order, row by row, in two columns for 2 to 4 tiles, three for
 * 5 to 9 and four for 10 to 16, the last tile spanning what is left of its
 * row. One tile, or none, is no grid, and has one column.
 */
export function stageGrid(count: number): { columns: number; tiles: { row: number; column: number; span: number }[] } {
  const columns = count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : 4;
  const tiles = Array.from({ length: count }, (_, place) => ({ row: Math.floor(place / columns) + 1, column: (place % columns) + 1, span: place === count - 1 ? columns - (place % columns) : 1 }));
  return { columns, tiles };
}

/**
 * The panes on the stage of a view that shows `tabs`, in the tabs' order,
 * and the one of them in front, which has the keyboard. `recent` is the panes
 * that were in front in that view, the most recent first. The view's stage
 * order is the panes of `recent` that are still tabs, in that order, and
 * then the tabs that are not in `recent`, which were never in front, the
 * highest id first. The pane in front is `paneInFront`'s for the first of
 * `recent`. Where "Side by side" is not pressed, it is alone on the stage.
 * Where it is pressed, the stage holds up to `most` panes, the cap on panes
 * side by side (`paneCap`): the one in
 * front, then the panes of the stage order. A pressed tab is the first of
 * `recent`, so it takes the place of the shown pane last in the stage order.
 * A closed pane that `recentKept` left first takes no place: the stage holds
 * the first `most` panes of the stage order, and the pane in front is
 * `paneInFront`'s among them. Where fewer than `most` of the tabs
 * were in front, tabs never in front are among them, and one of those can
 * be the pane in front.
 */
export function stageOf(tabs: readonly SessionInfo[], recent: readonly number[], sideBySide: boolean, most: number): { front: number | undefined; shown: number[] } {
  const ids = tabs.map((tab) => tab.id);
  const never = ids.filter((id) => !recent.includes(id)).sort((a, b) => b - a);
  // A set keeps each pane at the first place it is named.
  const byRecency = [...new Set([...recent.filter((id) => ids.includes(id)), ...never])];
  const closedFirst = sideBySide && recent.length > 0 && !ids.includes(recent[0] as number);
  const candidates = closedFirst ? tabs.filter((tab) => byRecency.slice(0, most).includes(tab.id)) : tabs;
  const front = paneInFront(candidates, recent[0]);
  if (front === undefined) return { front, shown: [] };
  if (!sideBySide) return { front, shown: [front] };
  const top = [...new Set([front, ...byRecency])].slice(0, most);
  return { front, shown: ids.filter((id) => top.includes(id)) };
}

/**
 * The panes that were in front in a view, the most recent first, once the
 * daemon lists only `listed`. A pane it no longer lists leaves, except the
 * first one: that one stays as the pane last in front, so `paneInFront`
 * finds it is no tab and gives the live pane with the highest id, which
 * `stageOf` takes from the first panes of its stage order, as many as the cap,
 * where "Side by side" is pressed, tabs never in front among them where
 * fewer of the tabs were in front, or the one of those panes with the
 * highest id where none of them runs. Were it taken out, the pane in front
 * before it would come in front, an exited one included.
 */
export function recentKept(recent: readonly number[], listed: ReadonlySet<number>): number[] {
  return recent.filter((pane, place) => place === 0 || listed.has(pane));
}

/** Whether the window tells a pane's process the size of the pane's screen: only where the daemon lists the pane with its process running. The pseudo-terminal of a process that exited is closed, and a daemon built before it ignored such a size failed on it. */
export function tellsSize(sessions: readonly SessionInfo[], pane: number): boolean {
  return sessions.some((session) => session.id === pane && session.alive);
}

/** A screen of the pool, by its place there, and a pane. */
export interface ScreenAndPane {
  screen: number;
  pane: number;
}

/**
 * What the pool of terminal screens does when the stage shows `stage`,
 * `holds` being the pane each screen holds now, or nothing for a free one. A
 * pane that stays on the stage keeps its screen. The screen of a pane that
 * left is given back, `back`. A pane that comes on takes the first free
 * screen, one given back here among them, and only where none is free a new
 * one, whose place is one past the pool's end, `taken`. `holds` is the pool
 * after both.
 */
export function screenMoves(holds: readonly (number | undefined)[], stage: readonly number[]): { holds: (number | undefined)[]; back: ScreenAndPane[]; taken: ScreenAndPane[] } {
  const after = holds.map((pane) => (pane !== undefined && stage.includes(pane) ? pane : undefined));
  const back = holds.flatMap((pane, screen) => (pane !== undefined && after[screen] === undefined ? [{ screen, pane }] : []));
  const taken: ScreenAndPane[] = [];
  for (const pane of stage) {
    if (after.includes(pane)) continue;
    const free = after.indexOf(undefined);
    const screen = free === -1 ? after.length : free;
    after[screen] = pane;
    taken.push({ screen, pane });
  }
  return { holds: after, back, taken };
}

/**
 * What the window does with a `replay` or an `output` of a pane, `awaited`
 * being the replays it asked for with an `attach` and has not received: the
 * count after the message, and whether the message is written into the
 * pane's screen. The last replay asked for is written and no other, since it
 * holds what the earlier ones held. Output before it is dropped, since the
 * replay holds that too.
 */
export function replayStep(awaited: number, kind: "replay" | "output"): { awaited: number; write: boolean } {
  if (kind === "output") return { awaited, write: awaited === 0 };
  return { awaited: Math.max(0, awaited - 1), write: awaited === 1 };
}

/** What a screen's turns need of its terminal: a piece it is handed is drawn later, in the order the pieces were handed, and `drawn` runs once the terminal has drawn that piece. */
export interface TerminalWrites {
  write(data: string, drawn?: () => void): void;
}

/** Whose a terminal screen is: the pane on it, and the pane that what its terminal hands the window goes to. */
export interface ScreenTurns {
  /** The pane on the screen, or nothing while the screen is free. */
  readonly pane: number | undefined;
  /** Puts `pane` on the screen. Where `drawnBefore` holds, the window drew the pane before, and nothing is sent in this turn until the terminal has drawn a piece written in it with `answered` false, which is the pane's replay. */
  take(pane: number, drawnBefore?: boolean): void;
  /** Takes the screen back from the pane on it, and empties the terminal after what it has still to draw. */
  giveBack(): void;
  /** Hands the terminal what the pane on the screen printed. Where `answered` is false, nothing is sent until the terminal has drawn it, and once it is drawn a pane that came back is sent what it is sent again. */
  write(data: string, answered: boolean): void;
  /** The pane that what the terminal hands the window now goes to, or nothing where it is sent to nobody. */
  receiver(): number | undefined;
}

/**
 * The turns of the panes on one terminal screen, kept in the order of the
 * terminal's writes. A terminal hands the window what a person types and
 * what it answers a program's question with through one path. A person's
 * keys arrive at once. An answer arrives when the terminal draws the
 * question, which can be after the screen passed to another pane. So nothing
 * is sent until the terminal has drawn everything it was handed before the
 * pane on the screen took it, and what a person types in that span is not
 * sent either. Nothing is sent while the terminal draws a piece written
 * with `answered` false, and nothing from a free screen.
 *
 * A pane the window drew before and that takes the screen again is sent
 * nothing from its take until the terminal has drawn its replay. The screen
 * was emptied when the pane before it left, so until then the terminal
 * holds none of the modes the pane's program set, such as pastes in
 * brackets, and would encode a paste or a key without them. What a person
 * types or pastes in that span is dropped. A pane the window draws for the
 * first time is sent what it is sent before its replay: the terminal's
 * answers to that replay's questions must reach its program, and they leave
 * by the same path as a person's keys.
 */
export function screenTurns(term: TerminalWrites): ScreenTurns {
  let pane: number | undefined;
  // The turns the screen has had, and the turn whose output the terminal has reached.
  let turn = 0;
  let reached = 0;
  // The pieces the terminal is drawing whose answers are not sent.
  let muted = 0;
  // Whether the pane on the screen came back, and the terminal has not yet drawn the replay written in this turn.
  let unreplayed = false;
  return {
    get pane() {
      return pane;
    },
    take(next, drawnBefore = false) {
      pane = next;
      turn += 1;
      unreplayed = drawnBefore;
      const taken = turn;
      // An empty piece is drawn in its place among the others, so its callback runs once the terminal has drawn everything handed to it before this turn.
      term.write("", () => {
        reached = taken;
      });
    },
    giveBack() {
      pane = undefined;
      // The reset is handed to the terminal as output is, so what it has still to draw of the pane that leaves is drawn before the reset and not into the next pane's screen.
      term.write("\u001bc");
    },
    write(data, answered) {
      if (answered) {
        term.write(data);
        return;
      }
      muted += 1;
      const written = turn;
      term.write(data, () => {
        muted -= 1;
        // A replay written in an earlier turn says nothing of the modes of the pane on the screen now.
        if (written === turn) unreplayed = false;
      });
    },
    receiver: () => (reached === turn && muted === 0 && !unreplayed ? pane : undefined),
  };
}
