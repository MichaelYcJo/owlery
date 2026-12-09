// layer: logic
// A pane's tab (`src/daemon/pane-tab.ts`): what a client's `setPane` sets, the
// name trimmed and the colour, or the refusal it meets first, every field
// checked before anything is given back. Each case hands the decision a
// stand-in pane and reads what it gives back or the sentence it refuses
// with; none starts a daemon or a pane. The tab set on a pane, its record and
// the lists the daemon sends stand in `daemon-inbox.test.ts`, which holds one
// refusal end to end.
import { describe, expect, it } from "vitest";
import { tabAsked } from "../src/daemon/pane-tab";

const PANE = { info: { workItemId: 4 } };

/** What `setPane` sets for the fields given, or its refusal's sentence, with `none` for a pane the daemon does not list. */
function asked(fields: Record<string, unknown>, pane: { info: { workItemId: number | null } } | "none" = PANE): unknown {
  try {
    return tabAsked({ id: 7, ...fields }, pane === "none" ? undefined : pane);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("a pane's tab at `setPane`", () => {
  it("sets the name trimmed and the colour given, and leaves each field the message does not name as it stands", () => {
    const taken = tabAsked({ id: 7, name: "  review  ", colour: "pink" }, PANE);
    expect(taken).toEqual({ pane: PANE, name: "review", colour: "pink" });
    expect(taken.pane).toBe(PANE);
    expect(asked({ colour: "green" })).toEqual({ pane: PANE, name: undefined, colour: "green" });
    expect(asked({ name: "b".repeat(60) })).toEqual({ pane: PANE, name: "b".repeat(60), colour: undefined });
    expect(asked({ name: `  ${"b".repeat(60)}  ` })).toEqual({ pane: PANE, name: "b".repeat(60), colour: undefined });
  });

  it("takes the name and the colour away at null, and the name at white space alone", () => {
    expect(asked({ name: null, colour: null })).toEqual({ pane: PANE, name: null, colour: null });
    expect(asked({ name: "   " })).toEqual({ pane: PANE, name: null, colour: undefined });
    expect(asked({ name: "" })).toEqual({ pane: PANE, name: null, colour: undefined });
  });

  it("refuses an id the daemon lists no pane under, naming it, before any field", () => {
    expect(asked({ name: 7, colour: 1 }, "none")).toBe("No pane 7 is open.");
  });

  it("refuses a sign-in pane, which has no tab, before any field", () => {
    expect(asked({ name: "kept" }, { info: { workItemId: null } })).toBe("A sign-in pane has no tab to name or colour.");
  });

  it("refuses a name that is no text before its length and the colour", () => {
    for (const name of [7, true, {}]) expect(asked({ name, colour: "orange" }), String(name)).toBe("A pane's name is a text, or null for none.");
  });

  it("refuses a name past 60 characters once trimmed, before the colour", () => {
    expect(asked({ name: "b".repeat(61), colour: "orange" })).toBe("A pane's name is 60 characters at most.");
  });

  it("refuses a colour that is none of the tabs' colours, of any type, though the name is right", () => {
    for (const colour of ["orange", 1, "Green"]) expect(asked({ name: "kept", colour }), String(colour)).toBe("A tab's colour is green, blue or pink, or null for none.");
  });
});
