// layer: logic
// A decision a stage hands the daemon, read as whatever arrived
// (`src/daemon/decision-handed.ts`): which it keeps, and what it keeps of it.
// Each case calls the function with what a stage could hand; none starts a
// command. The daemon's write of a kept decision, and a refused one leaving
// the record and the clients as they were, stand in
// `daemon-record-reads.test.ts` and `daemon-record-reads-pane.test.ts`.
import { describe, expect, it } from "vitest";
import { DECISION_KINDS, decisionHanded } from "../src/daemon/decision-handed";

const DEFAULT = { kind: "default", says: "Start from main.", grounds: "frame/questions.md Q1 states main as its default." } as const;

describe("decisionHanded", () => {
  it("keeps each of the seven kinds, with no weight and no one who decided where none is given", () => {
    const kinds = ["route", "default", "scope", "answered", "chosen", "fold", "local"] as const;
    expect(DECISION_KINDS).toEqual(kinds);
    expect(kinds.map((kind) => decisionHanded({ ...DEFAULT, kind }))).toEqual(kinds.map((kind) => ({ kind, decided: DEFAULT.says, grounds: DEFAULT.grounds, heavy: null, by: null })));
  });

  it("keeps what was decided, its grounds, its weight and who decided without the white space at their ends, 2000 characters of each at most", () => {
    expect(decisionHanded({ kind: "scope", says: `  ${"가".repeat(2001)}\n`, grounds: `\t${"g".repeat(1999)}😀 `, heavy: ` ${"h".repeat(2001)}`, by: ` ${"b".repeat(2001)}\n` })).toEqual({ kind: "scope", decided: "가".repeat(2000), grounds: "g".repeat(1999), heavy: "h".repeat(2000), by: "b".repeat(2000) });
    // The white space inside a text stays: the record's writer puts a text on one line.
    expect(decisionHanded({ ...DEFAULT, says: " Start\r\nfrom main. ", heavy: "A push. ", by: "orchestrator" })).toEqual({ kind: "default", decided: "Start\r\nfrom main.", grounds: DEFAULT.grounds, heavy: "A push.", by: "orchestrator" });
  });

  it("keeps a weight and who decided that are null as null", () => {
    expect(decisionHanded({ ...DEFAULT, heavy: null, by: null })).toEqual({ kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds, heavy: null, by: null });
    expect(decisionHanded({ ...DEFAULT, heavy: undefined, by: undefined })).toEqual({ kind: "default", decided: DEFAULT.says, grounds: DEFAULT.grounds, heavy: null, by: null });
  });

  it("refuses a decision that is no object", () => {
    for (const handed of [null, undefined, "default", 3]) expect(decisionHanded(handed)).toBeUndefined();
  });

  it("refuses a kind that is none of the seven", () => {
    for (const kind of ["guess", "Default", "", undefined, null, 3]) expect(decisionHanded({ ...DEFAULT, kind })).toBeUndefined();
  });

  it("refuses what was decided or grounds that are no text", () => {
    for (const says of [3, null, undefined, ["Start from main."]]) expect(decisionHanded({ ...DEFAULT, says })).toBeUndefined();
    for (const grounds of [3, null, undefined, { says: "x" }]) expect(decisionHanded({ ...DEFAULT, grounds })).toBeUndefined();
  });

  it("refuses a weight or who decided that is given and is no text", () => {
    for (const heavy of [3, false, ["A push."]]) expect(decisionHanded({ ...DEFAULT, heavy })).toBeUndefined();
    for (const by of [3, false, { name: "orchestrator" }]) expect(decisionHanded({ ...DEFAULT, by })).toBeUndefined();
  });

  it("refuses what was decided, grounds, a weight or who decided that is empty once the white space at its ends is taken off", () => {
    for (const says of ["", " \n\t"]) expect(decisionHanded({ ...DEFAULT, says })).toBeUndefined();
    for (const grounds of ["", "  "]) expect(decisionHanded({ ...DEFAULT, grounds })).toBeUndefined();
    for (const heavy of ["", "\n"]) expect(decisionHanded({ ...DEFAULT, heavy })).toBeUndefined();
    for (const by of ["", " "]) expect(decisionHanded({ ...DEFAULT, by })).toBeUndefined();
  });
});
