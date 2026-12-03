// layer: logic
import { describe, expect, it } from "vitest";
import { paneTabs } from "../src/renderer/view/work-item";
import type { SessionInfo } from "../src/shared/protocol-sessions";
import { LOGIN, session } from "./view-fixtures";

describe("paneTabs", () => {
  function ids(tabs: readonly SessionInfo[]): number[] {
    return tabs.map((tab) => tab.id);
  }

  it("gives the work item's live panes, of whatever kind, in the order of their ids", () => {
    const sessions = [session(6, { kind: "shell" }), session(2), session(4)];
    expect(ids(paneTabs(LOGIN, sessions))).toEqual([2, 4, 6]);
  });

  it("gives no tab for another work item's pane or a pane without a work item", () => {
    const sessions = [session(2), session(9, { workItemId: 2 }), session(4, { workItemId: null })];
    expect(ids(paneTabs(LOGIN, sessions))).toEqual([2]);
  });

  it("gives an exited pane its tab for as long as the daemon lists it, whatever the window holds", () => {
    const sessions = [session(5), session(3, { alive: false }), session(2, { alive: false })];
    expect(ids(paneTabs(LOGIN, sessions))).toEqual([2, 3, 5]);
  });

  it("gives no tab where the work item has no pane, so opening its view starts none", () => {
    expect(paneTabs(LOGIN, [session(3, { workItemId: 2 })])).toEqual([]);
    expect(paneTabs(LOGIN, [])).toEqual([]);
  });
});
