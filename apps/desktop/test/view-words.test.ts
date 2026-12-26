// layer: logic
import { describe, expect, it } from "vitest";
import { ageOf, lastHere } from "../src/renderer/view/words";
import { tabLabel } from "../src/shared/words";
import type { PaneKindInfo } from "../src/shared/protocol-sessions";
import { HOUR, KINDS, MINUTE, NOW, session } from "./view-fixtures";

describe("ageOf", () => {
  it("says how long ago a time is, in the words of the sentence of the last look: minutes, hours and minutes, or days", () => {
    expect(ageOf(NOW - 12 * MINUTE, NOW)).toBe("12 min");
    expect(ageOf(NOW - (2 * HOUR + 40 * MINUTE), NOW)).toBe("2 h 40 min");
    expect(ageOf(NOW - 3 * HOUR, NOW)).toBe("3 h");
    expect(ageOf(NOW - 49 * HOUR, NOW)).toBe("2 days");
    expect(ageOf(NOW - 30_000, NOW)).toBe("less than a minute");
    expect(lastHere(NOW - 12 * MINUTE, NOW)).toBe(`You were last here ${ageOf(NOW - 12 * MINUTE, NOW)} ago.`);
  });

  it("says nothing where there is no time: a pane with no state, and a daemon of an earlier build, which sends none", () => {
    expect(ageOf(null, NOW)).toBe("");
    expect(ageOf(undefined, NOW)).toBe("");
  });
});

describe("lastHere", () => {
  const MINUTE = 60_000;
  const HOUR = 60 * MINUTE;
  const at = 1_000_000_000;

  it("says how long ago the person was last here, in hours and minutes", () => {
    expect(lastHere(at, at + 2 * HOUR + 40 * MINUTE)).toBe("You were last here 2 h 40 min ago.");
    expect(lastHere(at, at + 2 * HOUR + 40 * MINUTE + 59_000)).toBe("You were last here 2 h 40 min ago.");
  });

  it("says minutes alone under an hour, and hours alone where no minute is over", () => {
    expect(lastHere(at, at + 12 * MINUTE)).toBe("You were last here 12 min ago.");
    expect(lastHere(at, at + 59 * MINUTE + 59_000)).toBe("You were last here 59 min ago.");
    expect(lastHere(at, at + 3 * HOUR)).toBe("You were last here 3 h ago.");
  });

  it("says less than a minute under one, and for a look the clock puts after now", () => {
    expect(lastHere(at, at + 59_000)).toBe("You were last here less than a minute ago.");
    expect(lastHere(at, at)).toBe("You were last here less than a minute ago.");
    expect(lastHere(at, at - 5 * MINUTE)).toBe("You were last here less than a minute ago.");
  });

  it("says days from a day on, one and several", () => {
    expect(lastHere(at, at + 23 * HOUR + 59 * MINUTE)).toBe("You were last here 23 h 59 min ago.");
    expect(lastHere(at, at + 24 * HOUR)).toBe("You were last here 1 day ago.");
    expect(lastHere(at, at + 71 * HOUR)).toBe("You were last here 2 days ago.");
  });
});

describe("tabLabel", () => {
  it("labels the one open pane of a kind in a work item with the kind alone, and never with the daemon's id or the work item's title", () => {
    const tabs = [session(3, { workItemId: 2 }), session(4, { kind: "shell", workItemId: 2 })];
    expect(tabLabel(tabs[0]!, tabs, KINDS)).toBe("Claude Code");
    expect(tabLabel(tabs[1]!, tabs, KINDS)).toBe("Shell");
  });

  it("numbers the open panes of a kind 1, 2, 3 in the tabs' order, apart from the other kinds", () => {
    const tabs = [session(3), session(5, { kind: "shell" }), session(8), session(9)];
    expect(tabs.map((tab) => tabLabel(tab, tabs, KINDS))).toEqual(["Claude Code 1", "Shell", "Claude Code 2", "Claude Code 3"]);
  });

  it("numbers the panes again once one of them closes, so the numbers stay 1 to the count", () => {
    const tabs = [session(3), session(9)];
    expect(tabs.map((tab) => tabLabel(tab, tabs, KINDS))).toEqual(["Claude Code 1", "Claude Code 2"]);
  });

  it("reads a kind's label from the daemon's list, whatever the daemon calls it", () => {
    const renamed: PaneKindInfo[] = [{ kind: "claude", label: "Agent", reportsState: true, continues: true }];
    expect(tabLabel(session(6), [session(6)], renamed)).toBe("Agent");
  });

  it("labels a pane of a kind the list does not hold with the kind as the daemon spells it", () => {
    expect(tabLabel(session(7, { kind: "shell" }), [session(7, { kind: "shell" })], [])).toBe("shell");
  });

  it("labels the pane the work item's setup names Setup, and numbers the other panes of its kind without it", () => {
    const tabs = [session(3, { kind: "shell" }), session(4), session(5, { kind: "shell" })];
    expect(tabs.map((tab) => tabLabel(tab, tabs, KINDS, 3))).toEqual(["Setup", "Claude Code", "Shell"]);
    expect(tabs.map((tab) => tabLabel(tab, tabs, KINDS, null))).toEqual(["Shell 1", "Claude Code", "Shell 2"]);
  });

  it("labels a pane with the name a person gave its tab, before Setup and before its kind, and numbers the other panes of its kind as though it had none", () => {
    const tabs = [session(3, { kind: "shell", name: null }), session(4, { kind: "shell", name: "build" }), session(5, { kind: "shell" })];
    expect(tabs.map((tab) => tabLabel(tab, tabs, KINDS))).toEqual(["Shell 1", "build", "Shell 3"]);
    const setup = [session(3, { kind: "shell", name: "deps" }), session(5, { kind: "shell" })];
    expect(setup.map((tab) => tabLabel(tab, setup, KINDS, 3))).toEqual(["deps", "Shell"]);
  });
});
