// layer: logic
// The units of `src/daemon/stages-before-build.ts` that read text alone: the
// framer's mark at a design's foot (`frameMarkOf`, which reads the foot as
// `chain/record-names.ts#frameFoot` does) and the batch a frame leaves in the
// record of decisions (`batchAtFrame`). Each case calls the unit with the
// text it is given, and starts no process. The units of the module that read
// a repository stand in `stages-before-build.test.ts`, and the frame stage the
// daemon runs in `chain-frame.test.ts`.
import { describe, expect, it } from "vitest";
import { frameFoot } from "../src/daemon/chain/record-names";
import { judgedRoutingText, routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { batchAtFrame, frameMarkOf } from "../src/daemon/stages-before-build";
import { NAME, TODAY } from "./chain-work-item";

/** The design a framer writes, with its mark as its last line unless `mark` gives another. */
const design = (mark = "Framed 2026-11-29 by framer, before the build."): string => `# Design: cleared work\n\n## Rule changes\n\n- nothing\n  why: the work changes no rule.\n\n${mark}\n`;

describe("the framer's mark and the foot of a design", () => {
  it("reads the framer's mark as the pull request check reads it: the last line that is not empty and no Reframed line", () => {
    expect(frameMarkOf(design())).toEqual({ when: "2026-11-29", who: "framer" });
    expect(frameMarkOf(`${design()}\r\nReframed 2026-11-30 by framer, after round 2.\r\n\r\n`)).toEqual({ when: "2026-11-29", who: "framer" });
    expect(frameMarkOf("  Framed 2026-11-29   by   framer,   before the build.  ")).toEqual({ when: "2026-11-29", who: "framer" });
    for (const text of ["", "\n\n", design("Framed 2026-11-29 by framer."), design("Framed by framer, before the build."), `${design()}\nA line after the mark.\n`]) expect(frameMarkOf(text), JSON.stringify(text)).toBeNull();
  });

  it("reads the foot of a design as the pull request check does: the framer's mark, and each `Reframed` line under it with its round, the first first, and none above the mark (#55, Scope item 7)", () => {
    const design = ["# Design", "", "Reframed 2026-11-01 by framer, after round 9.", "", "Framed 2026-11-30 by framer, before the build.", "Reframed 2026-12-01 by framer, after round 1.", "", "Reframed 2026-12-02 by framer, after round 3.", ""].join("\n");
    expect(frameFoot(design)).toEqual({
      mark: { when: "2026-11-30", who: "framer" },
      reframes: [
        { when: "2026-12-01", who: "framer", round: "1" },
        { when: "2026-12-02", who: "framer", round: "3" },
      ],
    });
    expect(frameFoot("# Design\n\nReframed 2026-12-01 by framer, after round 1.\n")).toEqual({ mark: null, reframes: [{ when: "2026-12-01", who: "framer", round: "1" }] });
  });
});

describe("the batch a frame leaves", () => {
  it("writes under a workflow of the skeleton inspection-alone the frame's batch with the route question of the routes the skeleton holds alone (acceptance row 5)", () => {
    // The routing of a work item made from issue #52 whose route was left to the orchestrator, which judged the inspection alone.
    const left = routingText(NAME, "owlery/cleared-work", TODAY, null, { route: "left", destination: "stop", answered: TODAY }, 52).replace("| Planning | the session |", "| Planning | framer |");
    const routing = judgedRoutingText(left, { route: "inspection", grounds: "One file's greeting changes.", look: null }, null, TODAY);
    const questions = "# Questions for the planner: cleared work\n";
    const labels = (skeleton?: "inspection-alone"): string[][] => readDecisionRecord(batchAtFrame("", questions, routing, skeleton) ?? "").questions.map(({ options }) => options.map(({ label }) => label));
    expect(labels("inspection-alone")).toEqual([["Inspection only"]]);
    // The Owl Chain's skeleton offers more routes than the inspection alone, so the skeleton is what the question's options stand on.
    expect(labels()).not.toEqual([["Inspection only"]]);
  });
});
