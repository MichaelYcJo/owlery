// layer: logic
import { describe, expect, it } from "vitest";
import { conversationsChoice, paneCap, paneChoices, paneInFront, paneScrollback, recentKept, replayStep, screenMoves, screenTurns, sideBySideTitle, stageGrid, stageOf, tabMenu, tabSays, tellsSize } from "../src/renderer/view/stage";
import type { PaneKindInfo, TabColour } from "../src/shared/protocol-sessions";
import { EARLIER_MACHINE, KINDS, MACHINE, MARKED_TABS, plain, session, SHELL_TABS } from "./view-fixtures";

describe("tabSays", () => {
  it("names a tab with its colour's word after its label, as its tooltip and a screen reader say it, and by its label alone where it has no colour", () => {
    expect(tabSays("Shell 2", "blue", false)).toBe("Shell 2, Blue");
    expect(tabSays("build", "green", false)).toBe("build, Green");
    expect(tabSays("Claude Code", "pink", false)).toBe("Claude Code, Pink");
    expect(tabSays("Shell 2", null, false)).toBe("Shell 2");
  });

  it("says that a pane is at work before its colour's word (S5 of #2076)", () => {
    expect(tabSays("Claude Code", null, true)).toBe("Claude Code, Working");
    expect(tabSays("build", "green", true)).toBe("build, Working, Green");
  });
});

describe("paneChoices", () => {
  const HINT = "Start on the latest conversation of this worktree";

  it("offers a kind that continues twice, the continuing choice after the kind's own, in the daemon's order of kinds", () => {
    expect(paneChoices(KINDS)).toEqual([
      { kind: "shell", text: "+ Shell", hint: null, continueLatest: false },
      { kind: "claude", text: "+ Claude Code", hint: null, continueLatest: false },
      { kind: "claude", text: "+ Claude Code (continue)", hint: HINT, continueLatest: true },
    ]);
  });

  it("offers a kind that does not continue once, whatever else it declares", () => {
    expect(paneChoices([{ kind: "claude", label: "Agent", reportsState: true, continues: false }])).toEqual([{ kind: "claude", text: "+ Agent", hint: null, continueLatest: false }]);
  });

  it("offers a kind once where the daemon, one of an earlier build, sent no `continues`", () => {
    const earlier = [{ kind: "claude", label: "Claude Code", reportsState: true }] as unknown as PaneKindInfo[];
    expect(paneChoices(earlier)).toEqual([{ kind: "claude", text: "+ Claude Code", hint: null, continueLatest: false }]);
  });
});

describe("conversationsChoice", () => {
  it("offers the list of the repository's conversations for the first kind that resumes, its tooltip naming the kind's label, and nothing where no kind resumes, as from a daemon of an earlier build, which sends no `resumes` (S14)", () => {
    expect(conversationsChoice([...KINDS.map((kind) => ({ ...kind, label: kind.kind === "claude" ? "Agent" : kind.label, resumes: kind.kind === "claude" })), { kind: "claude", label: "Other", reportsState: true, continues: false, resumes: true }])).toEqual({
      kind: "claude",
      text: "Conversations…",
      hint: "Bring a conversation Agent keeps for this repository into this work item",
    });
    expect(conversationsChoice(KINDS)).toBeNull();
  });
});

describe("tabMenu", () => {
  it('holds "Rename…" and the row of colours before the close items, with a rule above "Close Pane", where the daemon keeps a pane\'s name and colour, and the row checks the tab\'s colour, or No colour where it has none', () => {
    const row = (checked: TabColour | null) => [
      { label: "Green", action: { do: "colourPane", id: 5, colour: "green" }, colour: "green", checked: checked === "green" },
      { label: "Blue", action: { do: "colourPane", id: 5, colour: "blue" }, colour: "blue", checked: checked === "blue" },
      { label: "Pink", action: { do: "colourPane", id: 5, colour: "pink" }, colour: "pink", checked: checked === "pink" },
      { label: "No colour", action: { do: "colourPane", id: 5, colour: null }, colour: null, checked: checked === null },
    ];
    expect(plain(tabMenu(MARKED_TABS[1]!, MARKED_TABS))).toEqual([
      { label: "Rename…", action: { do: "renamePane", id: 5 }, divides: false },
      { label: "Colour", row: row(null), divides: false },
      { label: "Close Pane", action: { do: "closePanes", ids: [5] }, divides: true },
      { label: "Close Other Panes", action: { do: "closePanes", ids: [4, 6] }, divides: false },
      { label: "Close Panes to the Right", action: { do: "closePanes", ids: [6] }, divides: false },
    ]);
    const blue = { ...MARKED_TABS[1]!, name: "build", colour: "blue" as const };
    expect(plain(tabMenu(blue, [MARKED_TABS[0]!, blue, MARKED_TABS[2]!]))[1]).toEqual({ label: "Colour", row: row("blue"), divides: false });
  });

  it('holds no "Rename…" and no row of colours, and no rule, for a session with no name field, which a daemon of an earlier build sends', () => {
    expect(plain(tabMenu(SHELL_TABS[1]!, SHELL_TABS)).map(({ label, divides }) => [label, divides])).toEqual([
      ["Close Pane", false],
      ["Close Other Panes", false],
      ["Close Panes to the Right", false],
    ]);
    // A field that is there and null is a daemon that keeps the marks, and a field that is absent is not.
    expect(tabMenu({ ...SHELL_TABS[1]!, name: null }, SHELL_TABS).map(({ label }) => label)).toEqual(["Rename…", "Colour", "Close Pane", "Close Other Panes", "Close Panes to the Right"]);
  });

  it('holds, on a tab with tabs on both sides, "Close Pane", "Close Other Panes" and "Close Panes to the Right", each closing its panes in the tabs\' order', () => {
    expect(plain(tabMenu(SHELL_TABS[1]!, SHELL_TABS))).toEqual([
      { label: "Close Pane", action: { do: "closePanes", ids: [5] }, divides: false },
      { label: "Close Other Panes", action: { do: "closePanes", ids: [4, 6] }, divides: false },
      { label: "Close Panes to the Right", action: { do: "closePanes", ids: [6] }, divides: false },
    ]);
    expect(plain(tabMenu(SHELL_TABS[0]!, SHELL_TABS)).map(({ action }) => action)).toEqual([
      { do: "closePanes", ids: [4] },
      { do: "closePanes", ids: [5, 6] },
      { do: "closePanes", ids: [5, 6] },
    ]);
  });

  it('leaves out "Close Panes to the Right" on the last tab, where no tab stands after it', () => {
    expect(plain(tabMenu(SHELL_TABS[2]!, SHELL_TABS))).toEqual([
      { label: "Close Pane", action: { do: "closePanes", ids: [6] }, divides: false },
      { label: "Close Other Panes", action: { do: "closePanes", ids: [4, 5] }, divides: false },
    ]);
  });

  it('holds "Close Pane" alone on the one tab of a work item, and counts an exited pane among the others', () => {
    expect(plain(tabMenu(SHELL_TABS[0]!, [SHELL_TABS[0]!]))).toEqual([{ label: "Close Pane", action: { do: "closePanes", ids: [4] }, divides: false }]);
    const exited = session(7, { kind: "shell", alive: false });
    expect(tabMenu(exited, [SHELL_TABS[0]!, exited]).map(({ label }) => label)).toEqual(["Close Pane", "Close Other Panes"]);
    expect(plain(tabMenu(SHELL_TABS[0]!, [SHELL_TABS[0]!, exited]))[1]).toEqual({ label: "Close Other Panes", action: { do: "closePanes", ids: [7] }, divides: false });
  });
});

describe("paneInFront", () => {
  it("keeps in front the pane that was last in front, where it is still a tab", () => {
    expect(paneInFront([session(2), session(4), session(6)], 4)).toBe(4);
    expect(paneInFront([session(2, { alive: false }), session(6)], 2)).toBe(2);
  });

  it("gives the live pane with the highest id where the one last in front is no longer a tab, or none was", () => {
    const tabs = [session(2), session(6), session(7, { alive: false })];
    expect(paneInFront(tabs, 9)).toBe(6);
    expect(paneInFront(tabs, undefined)).toBe(6);
  });

  it("gives the tab with the highest id where none is alive", () => {
    expect(paneInFront([session(2, { alive: false }), session(3, { alive: false })], undefined)).toBe(3);
  });

  it("gives nothing where there is no tab", () => {
    expect(paneInFront([], 4)).toBeUndefined();
    expect(paneInFront([], undefined)).toBeUndefined();
  });
});

describe("stageOf", () => {
  const six = [session(1), session(2), session(3), session(4), session(5), session(6)];

  it("puts the pane in front alone on the stage where \"Side by side\" is not pressed, and nothing where the view has no tab", () => {
    expect(stageOf([session(2), session(4), session(6)], [4, 6], false, 4)).toEqual({ front: 4, shown: [4] });
    // Pane 9 was in front and is closed, so the live pane of the view with the highest id follows it, whichever were in front before.
    expect(stageOf(six, [9, 2, 1, 3, 4], false, 4)).toEqual({ front: 6, shown: [6] });
    expect(stageOf([], [4], false, 4)).toEqual({ front: undefined, shown: [] });
    expect(stageOf([], [4], true, 4)).toEqual({ front: undefined, shown: [] });
  });

  it("puts every pane of a view of up to as many tabs as the cap, here four, on the stage where \"Side by side\" is pressed, in the tabs' order, the one last in front having the keyboard", () => {
    expect(stageOf([session(2), session(4)], [4, 2], true, 4)).toEqual({ front: 4, shown: [2, 4] });
    expect(stageOf([session(2), session(4), session(6)], [4], true, 4)).toEqual({ front: 4, shown: [2, 4, 6] });
    expect(stageOf([session(2), session(4), session(6), session(7)], [6, 2, 7, 4], true, 4)).toEqual({ front: 6, shown: [2, 4, 6, 7] });
    expect(stageOf([session(2)], [2], true, 4)).toEqual({ front: 2, shown: [2] });
  });

  it("puts the pane in front and then the panes of the stage order, up to the cap, here four, on the stage of a view with more tabs, in the tabs' order, so a pressed tab that was not shown takes the place of the shown pane last in the stage order", () => {
    // Panes 3, 5, 2 and 6 are on the stage, and the tab of pane 1 is pressed.
    expect(stageOf(six, [1, 3, 5, 2, 6], true, 4)).toEqual({ front: 1, shown: [1, 2, 3, 5] });
  });

  it("fills the stage with the tabs that were never in front, the highest id first, after the ones that were", () => {
    // After a load no pane was in front, so the live pane with the highest id is.
    expect(stageOf(six, [], true, 4)).toEqual({ front: 6, shown: [3, 4, 5, 6] });
    expect(stageOf(six, [2], true, 4)).toEqual({ front: 2, shown: [2, 4, 5, 6] });
    // No pane was in front and the four tabs with the highest ids have exited, so the live pane is in front and on the stage.
    const oneLive = [session(1), session(2, { alive: false }), session(3, { alive: false }), session(4, { alive: false }), session(5, { alive: false })];
    expect(stageOf(oneLive, [], true, 4)).toEqual({ front: 1, shown: [1, 3, 4, 5] });
  });

  it("gives a pane no longer among the tabs no place on the stage, so where the pane in front closed the first panes of the stage order, as many as the cap, here four, stand on the stage, tabs never in front among them where fewer than the cap of the tabs were in front, and the live one of the four with the highest id has the keyboard, or the one of them with the highest id where none runs, and counts a pane named twice once", () => {
    expect(stageOf(six, [9, 2, 9, 2, 1, 3, 4], true, 4)).toEqual({ front: 4, shown: [1, 2, 3, 4] });
    // Pane 4 has exited, so pane 3, the live one of the four with the highest id, has the keyboard, and not pane 2, the last in front before pane 9.
    const exited = [session(1), session(2), session(3), session(4, { alive: false }), session(5), session(6)];
    expect(stageOf(exited, [9, 2, 1, 3, 4], true, 4)).toEqual({ front: 3, shown: [1, 2, 3, 4] });
    // Panes 1 to 4 have exited, so pane 4, the highest id of the four, has the keyboard, and not pane 1, the last in front before pane 9, nor panes 5 and 6, which run off the stage.
    const fourExited = [session(1, { alive: false }), session(2, { alive: false }), session(3, { alive: false }), session(4, { alive: false }), session(5), session(6)];
    expect(stageOf(fourExited, [9, 1, 2, 3, 4], true, 4)).toEqual({ front: 4, shown: [1, 2, 3, 4] });
    // Only pane 6 was in front besides pane 2, which closed, so pane 3, never in front and not on the stage before, takes pane 2's place, and where pane 6 has exited pane 5, never in front, has the keyboard.
    const twoInFront = [session(1), session(3), session(4), session(5), session(6)];
    expect(stageOf(twoInFront, [2, 6], true, 4)).toEqual({ front: 6, shown: [3, 4, 5, 6] });
    expect(stageOf([session(1), session(3), session(4), session(5), session(6, { alive: false })], [2, 6], true, 4)).toEqual({ front: 5, shown: [3, 4, 5, 6] });
  });

  it("puts as many panes on the stage as the cap on panes side by side gives, and leaves the other panes tabs (scenario 14)", () => {
    expect(stageOf(six, [], true, 6)).toEqual({ front: 6, shown: [1, 2, 3, 4, 5, 6] });
    expect(stageOf(six, [], true, 2)).toEqual({ front: 6, shown: [5, 6] });
    expect(stageOf(six, [2, 1], true, 2)).toEqual({ front: 2, shown: [1, 2] });
    // A cap of 1 shows the pane in front alone, as where "Side by side" is not pressed.
    expect(stageOf(six, [2, 1], true, 1)).toEqual({ front: 2, shown: [2] });
    // Pane 9, in front, closed: the pane in front is the live one with the highest id of the first two of the stage order.
    expect(stageOf(six, [9, 2, 1, 3, 4], true, 2)).toEqual({ front: 2, shown: [1, 2] });
  });
});

describe("stageGrid", () => {
  it("lays out 2 to 4 tiles in two columns, 5 to 9 in three and 10 to 16 in four, row by row, the last tile spanning what is left of its row (scenario 14)", () => {
    const placed = (count: number) => stageGrid(count).tiles.map(({ row, column, span }) => `${String(row)}.${String(column)}${span > 1 ? `+${String(span)}` : ""}`);
    expect(stageGrid(1)).toEqual({ columns: 1, tiles: [{ row: 1, column: 1, span: 1 }] });
    expect(stageGrid(0)).toEqual({ columns: 1, tiles: [] });
    expect(stageGrid(2).columns).toBe(2);
    expect(placed(2)).toEqual(["1.1", "1.2"]);
    expect(placed(3)).toEqual(["1.1", "1.2", "2.1+2"]);
    expect(placed(4)).toEqual(["1.1", "1.2", "2.1", "2.2"]);
    expect(stageGrid(5).columns).toBe(3);
    expect(placed(5)).toEqual(["1.1", "1.2", "1.3", "2.1", "2.2+2"]);
    expect(placed(6)).toEqual(["1.1", "1.2", "1.3", "2.1", "2.2", "2.3"]);
    expect(placed(7).at(-1)).toBe("3.1+3");
    expect(stageGrid(9).columns).toBe(3);
    expect(stageGrid(10).columns).toBe(4);
    expect(placed(10).slice(-2)).toEqual(["3.1", "3.2+3"]);
    expect(stageGrid(16).columns).toBe(4);
    expect(placed(16).at(-1)).toBe("4.4");
  });
});

describe("paneCap", () => {
  it("is the cap a person set on panes side by side, the proposal where none is set, and 4 where the daemon keeps no cap (scenario 10)", () => {
    expect(paneCap(MACHINE)).toBe(8);
    expect(paneCap({ ...MACHINE, panes: { proposed: 8, set: 12 } })).toBe(12);
    expect(paneCap(null)).toBe(4);
  });

  it("gives a pane's terminal the scrollback a person set, the default of 5,000 lines where none is set, and 1,000 where the daemon sends none (scenarios B1, B2 and B3)", () => {
    expect(paneScrollback(MACHINE)).toBe(5000);
    expect(paneScrollback({ ...MACHINE, scrollback: { proposed: 5000, set: 20_000 } })).toBe(20_000);
    expect(paneScrollback(EARLIER_MACHINE)).toBe(1000);
    expect(paneScrollback(null)).toBe(1000);
  });

  it("names the cap in the title of \"Side by side\"", () => {
    expect(sideBySideTitle(4)).toBe("Show up to 4 of this work item's panes at once");
    expect(sideBySideTitle(16)).toBe("Show up to 16 of this work item's panes at once");
    expect(sideBySideTitle(1)).toBe("Show one of this work item's panes at a time");
  });
});

describe("recentKept", () => {
  it("keeps a closed pane that was the most recent, so the live pane with the highest id comes in front and not the pane in front before it", () => {
    // Panes 1 and 3 run and pane 2 has exited. Pane 2 was in front, then pane 3, which is closed.
    const kept = recentKept([3, 2, 1], new Set([1, 2]));
    expect(kept).toEqual([3, 2, 1]);
    expect(stageOf([session(1), session(2, { alive: false })], kept, false, 4)).toEqual({ front: 1, shown: [1] });
  });

  it("takes out every other pane the daemon no longer lists", () => {
    expect(recentKept([3, 9, 2, 8, 1], new Set([1, 2, 3]))).toEqual([3, 2, 1]);
    expect(recentKept([], new Set([1]))).toEqual([]);
  });
});

describe("tellsSize", () => {
  it("tells a size to a pane whose process runs", () => {
    expect(tellsSize([session(2), session(3, { alive: false })], 2)).toBe(true);
  });

  it("tells no size to a pane whose process exited, or to a pane the daemon does not list", () => {
    expect(tellsSize([session(2), session(3, { alive: false })], 3)).toBe(false);
    expect(tellsSize([session(2)], 5)).toBe(false);
  });
});

describe("screenMoves", () => {
  it("gives a pane that comes onto the stage a free screen, the first of them, before it asks for a new one", () => {
    expect(screenMoves([undefined], [4])).toEqual({ holds: [4], back: [], taken: [{ screen: 0, pane: 4 }] });
    expect(screenMoves([undefined, 3, undefined], [3, 7])).toEqual({ holds: [7, 3, undefined], back: [], taken: [{ screen: 0, pane: 7 }] });
  });

  it("asks for a new screen, one past the pool's end, only where none is free", () => {
    expect(screenMoves([], [4])).toEqual({ holds: [4], back: [], taken: [{ screen: 0, pane: 4 }] });
    expect(screenMoves([2], [2, 5])).toEqual({ holds: [2, 5], back: [], taken: [{ screen: 1, pane: 5 }] });
  });

  it("keeps a pane that stays on the stage on the screen it has, in whatever order the stage names it", () => {
    expect(screenMoves([2, 3], [3, 2])).toEqual({ holds: [2, 3], back: [], taken: [] });
  });

  it("names the screen of each pane that left the stage to give back, and hands it to a pane that comes on", () => {
    expect(screenMoves([2], [5])).toEqual({ holds: [5], back: [{ screen: 0, pane: 2 }], taken: [{ screen: 0, pane: 5 }] });
    expect(screenMoves([2, undefined, 3], [])).toEqual({
      holds: [undefined, undefined, undefined],
      back: [
        { screen: 0, pane: 2 },
        { screen: 2, pane: 3 },
      ],
      taken: [],
    });
  });
});

describe("replayStep", () => {
  it("drops output that arrives before the last replay asked for, writes that replay alone, and writes the output after it, where a pane was attached, detached and attached again before either replay arrived", () => {
    const first = replayStep(2, "replay");
    expect(first).toEqual({ awaited: 1, write: false });
    const between = replayStep(first.awaited, "output");
    expect(between).toEqual({ awaited: 1, write: false });
    const second = replayStep(between.awaited, "replay");
    expect(second).toEqual({ awaited: 0, write: true });
    expect(replayStep(second.awaited, "output")).toEqual({ awaited: 0, write: true });
  });

  it("writes no replay the window did not ask for", () => {
    expect(replayStep(0, "replay")).toEqual({ awaited: 0, write: false });
  });
});

describe("screenTurns", () => {
  /**
   * A terminal as xterm.js is one: it draws what it was handed later, in
   * order, and runs a piece's callback once the piece is drawn. A piece that
   * holds "?" is a question a program asks, which the terminal answers while
   * it draws it. `sent` is each answer and each key with the pane it went to.
   */
  function screen() {
    const handed: { data: string; drawn?: () => void }[] = [];
    const sent: [number, string][] = [];
    const turns = screenTurns({ write: (data, drawn) => handed.push({ data, drawn }) });
    const hands = (data: string): void => {
      const to = turns.receiver();
      if (to !== undefined) sent.push([to, data]);
    };
    return {
      turns,
      sent,
      /** What the terminal has still to draw. */
      waiting: () => handed.map((piece) => piece.data),
      /** A person presses a key in the terminal. */
      types: hands,
      /** The terminal draws the next `count` pieces, or all of them. */
      draws(count = handed.length): void {
        for (const piece of handed.splice(0, count)) {
          if (piece.data.includes("?")) hands(`answer to ${piece.data}`);
          piece.drawn?.();
        }
      },
    };
  }

  it("sends what a person types and what the terminal answers to the pane on the screen, and nothing from a free screen", () => {
    const { turns, sent, types, draws } = screen();
    types("a");
    turns.take(4);
    draws();
    expect(turns.pane).toBe(4);
    types("b");
    turns.write("where?", true);
    draws();
    turns.giveBack();
    expect(turns.pane).toBeUndefined();
    types("c");
    draws();
    types("d");
    expect(sent).toEqual([
      [4, "b"],
      [4, "answer to where?"],
    ]);
  });

  it("sends no pane the answer to a question of the pane that held the screen before it, which the terminal draws after the screen passed on", () => {
    const { turns, sent, draws } = screen();
    turns.take(4);
    draws();
    turns.write("where?", true);
    // The press that hands the screen from pane 4 to pane 5 comes before the terminal has drawn pane 4's question.
    turns.giveBack();
    turns.take(5);
    draws();
    expect(sent).toEqual([]);
    turns.write("which?", true);
    draws();
    expect(sent).toEqual([[5, "answer to which?"]]);
  });

  it("sends nothing a person types until the terminal has drawn what it was handed before the pane on the screen took it", () => {
    const { turns, sent, types, draws } = screen();
    turns.take(4);
    draws();
    turns.write("a long piece", true);
    turns.giveBack();
    turns.take(5);
    types("a");
    // The piece of pane 4 and the reset are drawn, and the screen has not reached pane 5's turn yet.
    draws(2);
    types("b");
    draws();
    types("c");
    expect(sent).toEqual([[5, "c"]]);
  });

  it("sends a pane no answer to what it or another pane printed in an earlier turn on the screen, where it took the screen again before the terminal drew that", () => {
    const { turns, sent, draws } = screen();
    turns.take(4);
    draws();
    turns.write("where?", true);
    turns.giveBack();
    turns.take(5);
    turns.write("which?", true);
    turns.giveBack();
    turns.take(4);
    draws();
    expect(sent).toEqual([]);
    turns.write("what?", true);
    draws();
    expect(sent).toEqual([[4, "answer to what?"]]);
  });

  it("sends nothing while the terminal draws a piece whose answers are not sent, and sends again once it is drawn", () => {
    const { turns, sent, types, draws } = screen();
    turns.take(4);
    draws();
    turns.write("where?", false);
    types("a");
    draws();
    types("b");
    expect(sent).toEqual([[4, "b"]]);
  });

  it("sends a pane that comes back onto the screen nothing a person types until the terminal has drawn its replay, and sends it what is typed after that", () => {
    const { turns, sent, types, draws } = screen();
    turns.take(4, true);
    // The terminal has reached pane 4's turn, and its replay has not come.
    draws();
    types("a");
    turns.write("replay of 4", false);
    draws();
    types("b");
    expect(sent).toEqual([[4, "b"]]);
  });

  it("keeps a pane that comes back silent where the replay the terminal draws was written in an earlier turn", () => {
    const { turns, sent, types, draws } = screen();
    turns.take(4, true);
    draws();
    turns.write("replay of 4", false);
    turns.giveBack();
    turns.take(5, true);
    // The replay of pane 4, the reset and pane 5's turn are drawn, and pane 5's replay has not come.
    draws();
    types("a");
    turns.write("replay of 5", false);
    draws();
    types("b");
    expect(sent).toEqual([[5, "b"]]);
  });

  it("leaves no silence behind a pane that came back and left before its replay came: the next pane, drawn for the first time, is sent keys as a first pane is", () => {
    const { turns, sent, types, draws } = screen();
    turns.take(4, true);
    draws();
    turns.giveBack();
    turns.take(5);
    draws();
    types("a");
    expect(sent).toEqual([[5, "a"]]);
  });

  it("empties the terminal after what the pane that leaves has still to draw, and before what the next pane prints", () => {
    const { turns, waiting, draws } = screen();
    turns.take(4);
    draws();
    turns.write("of pane 4", true);
    turns.giveBack();
    turns.take(5);
    turns.write("of pane 5", true);
    expect(waiting()).toEqual(["of pane 4", "\u001bc", "", "of pane 5"]);
  });
});
