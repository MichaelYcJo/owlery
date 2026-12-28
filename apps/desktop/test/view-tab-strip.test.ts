// layer: logic
// The strip of a work item's tabs apart from the page
// (`src/renderer/view/tab-strip.ts`): which of the panes' tabs stand out of
// sight in their part, the scroll that brings a tab whole into it, whether
// the tabs overflow it, how far a wheel's turn scrolls it, and the items of
// "More tabs"' menu.
import { describe, expect, it } from "vitest";
import { inSight, moreTabsMenu, outOfSight, overflows, scrollIntoSight, sidewaysScroll } from "../src/renderer/view/tab-strip";

/** The panes' part of the strip, 300 px wide from 100, and five tabs of 80 px laid from its left edge at a scroll of 0. */
const PART = { left: 100, right: 400 };
const tabsAt = (scroll: number): { left: number; right: number }[] => [0, 1, 2, 3, 4].map((place) => ({ left: 100 + place * 80 - scroll, right: 180 + place * 80 - scroll }));

describe("the strip of a work item's tabs", () => {
  it("names out of sight each tab cut at the part's right edge or wholly past it, and each cut at its left edge or wholly before it, and none within a pixel of an edge", () => {
    // At a scroll of 0 the fourth tab is cut at the right edge, 340 to 420, and the fifth stands wholly past it.
    expect(outOfSight(PART, tabsAt(0))).toEqual([3, 4]);
    // At a scroll of 50 the first tab is cut at the left edge, 50 to 130, and the fifth at the right edge, 370 to 450.
    expect(outOfSight(PART, tabsAt(50))).toEqual([0, 4]);
    // At a scroll of 100 the first tab stands wholly before the left edge, and the second is cut there, 80 to 160.
    expect(outOfSight(PART, tabsAt(100))).toEqual([0, 1]);
    // Near the end of the scroll the last tab's edge stands a fraction of a pixel past the part's, 400.6, and counts in sight.
    expect(outOfSight(PART, tabsAt(99.4))).toEqual([0, 1]);
    expect(inSight(PART, { left: 99.2, right: 400.8 })).toBe(true);
    expect(inSight(PART, { left: 98.8, right: 200 })).toBe(false);
    expect(inSight(PART, { left: 300, right: 401.2 })).toBe(false);
  });

  it("scrolls a tab cut at the right edge until its right edge meets the part's, a tab cut at the left edge until its left edge meets the part's, and leaves the scroll of a tab in sight", () => {
    // The fourth tab, 340 to 420 at a scroll of 0, needs 20 px more.
    expect(scrollIntoSight(PART, tabsAt(0)[3] as { left: number; right: number }, 0)).toBe(20);
    // The fifth, 420 to 500, needs 100.
    expect(scrollIntoSight(PART, tabsAt(0)[4] as { left: number; right: number }, 0)).toBe(100);
    // At a scroll of 100 the second tab, 80 to 160, needs 20 px less.
    expect(scrollIntoSight(PART, tabsAt(100)[1] as { left: number; right: number }, 100)).toBe(80);
    expect(scrollIntoSight(PART, tabsAt(100)[2] as { left: number; right: number }, 100)).toBe(100);
    // A tab wider than the part comes to its start.
    expect(scrollIntoSight(PART, { left: 150, right: 500 }, 40)).toBe(90);
  });

  it("says the tabs overflow their part where they are wider than its room by more than a pixel", () => {
    expect(overflows(400, 300)).toBe(true);
    expect(overflows(301.5, 300)).toBe(true);
    expect(overflows(300.8, 300)).toBe(false);
    expect(overflows(120, 300)).toBe(false);
  });

  it("scrolls the part sideways by a wheel's vertical turn, in pixels, lines or pages, and leaves a turn as sideways as vertical, or more, to scroll it on its own", () => {
    expect(sidewaysScroll({ deltaX: 0, deltaY: 100, deltaMode: 0 }, 300)).toBe(100);
    expect(sidewaysScroll({ deltaX: 0, deltaY: -53, deltaMode: 0 }, 300)).toBe(-53);
    expect(sidewaysScroll({ deltaX: 10, deltaY: 30, deltaMode: 0 }, 300)).toBe(30);
    expect(sidewaysScroll({ deltaX: 0, deltaY: 3, deltaMode: 1 }, 300)).toBe(120);
    expect(sidewaysScroll({ deltaX: 0, deltaY: 1, deltaMode: 2 }, 300)).toBe(300);
    expect(sidewaysScroll({ deltaX: 100, deltaY: 0, deltaMode: 0 }, 300)).toBe(0);
    expect(sidewaysScroll({ deltaX: -40, deltaY: 40, deltaMode: 0 }, 300)).toBe(0);
  });

  it('lists in "More tabs"\' menu the tabs out of sight, in the strip\'s order, by their labels with the word of a pane at work and a colour\'s word, each putting its pane in front', () => {
    const tabs = [
      { id: 4, label: "Shell 1", colour: null, atWork: false },
      { id: 7, label: "build", colour: "blue" as const, atWork: false },
      { id: 9, label: "Shell 2", colour: null, atWork: false },
      { id: 12, label: "Claude Code", colour: null, atWork: true },
    ];
    expect(moreTabsMenu(tabs, [3, 1])).toEqual([
      { label: "build, Blue", description: "Put build in front.", action: { do: "frontPane", id: 7 }, divides: false },
      { label: "Claude Code, Working", description: "Put Claude Code in front.", action: { do: "frontPane", id: 12 }, divides: false },
    ]);
    expect(moreTabsMenu(tabs, [])).toEqual([]);
  });
});
