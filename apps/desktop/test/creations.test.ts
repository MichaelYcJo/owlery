// layer: logic
// What the window does with the answer to a creation the "New work item" form
// sent, by the opening of the form that sent it (#2117).
import { describe, expect, it } from "vitest";
import { type BaseAsked, formCreations, handedOverSays, madeSays, notMadeSays } from "../src/renderer/creations";
import { KEEP_FAILED } from "../src/renderer/view/create-choice";
import { lateSays } from "../src/renderer/view/form";
import { NOW } from "./view-fixtures";

const asked = (title: string, more: { issues?: number[]; fetch?: BaseAsked } = {}) => ({ title, issues: more.issues ?? [], fetch: more.fetch });
const KEPT = { base: "origin/main", commit: "a".repeat(40), fetch: "kept" as const, failure: "The remote did not answer.", since: null };

describe("formCreations", () => {
  it("closes the form at the answer of the opening that stands, and shows a refusal in it", () => {
    const form = formCreations();
    form.opens();
    form.sent(1, asked("One"));
    expect(form.refused(1, true, "No room.")).toBe("form");
    form.sent(2, asked("One"));
    expect(form.made(2, true, NOW, "One")).toEqual({ closes: true, shows: true, says: "" });
    // Each answer is taken once.
    expect([form.refused(1, true, "No room."), form.refused(2, true, "No room."), form.made(2, true, NOW)]).toEqual([null, null, null]);
  });

  it("brings the view in front where the person closed the form and opened no other, and says a refusal by the work item's name", () => {
    const form = formCreations();
    form.opens();
    form.sent(1, asked("One"));
    form.sent(2, asked("Two"));
    expect(form.made(1, false, NOW, "One")).toEqual({ closes: false, shows: true, says: "" });
    expect(form.refused(2, false, "No room.")).toEqual({ says: notMadeSays(asked("Two"), "No room.") });
  });

  it("leaves a later opening as it is, and does for each of two creations what its own opening asks, with what was said of the earlier ones said again at the close (S3)", () => {
    const form = formCreations();
    form.opens();
    form.sent(1, asked("One"));
    form.opens();
    form.sent(2, asked("Two"));
    form.opens();
    form.sent(3, asked("Three"));
    expect(form.made(1, true, NOW, "One")).toEqual({ closes: false, shows: false, says: madeSays("One") });
    const refused = notMadeSays(asked("Two"), "No room.");
    expect(form.refused(2, true, "No room.")).toEqual({ says: refused });
    expect(form.made(3, true, NOW, "Three")).toEqual({ closes: true, shows: true, says: `${madeSays("One")} ${refused}` });
    // The opening after it starts with nothing said.
    form.opens();
    form.sent(4, asked("Four"));
    expect(form.made(4, true, NOW, "Four")).toEqual({ closes: true, shows: true, says: "" });
  });

  it("says a fetch that was answered after the press, and a choice the app could not keep, with the creation of their own opening", () => {
    const form = formCreations();
    const awaited = (answer: BaseAsked["answer"]): BaseAsked => ({ base: "origin/main", requestId: 9, answer });
    form.opens();
    const fetch = awaited("awaited");
    form.sent(1, asked("One", { fetch }));
    form.choiceNotKept(1);
    form.opens();
    fetch.answer = KEPT;
    const late = lateSays("origin/main", KEPT, NOW);
    expect(late).not.toBe("");
    expect(form.made(1, true, NOW, "One")?.says).toBe(`${madeSays("One")} ${late} ${KEEP_FAILED}`);
    // A fetch the form showed the answer of before the press is not said again, and one whose wait passed is.
    form.sent(2, asked("Two", { fetch: awaited(KEPT) }));
    expect(form.made(2, true, NOW, "Two")?.says).toBe(`${madeSays("One")} ${late} ${KEEP_FAILED}`);
    form.opens();
    const passed = awaited(null);
    form.sent(3, asked("Three", { fetch: passed }));
    passed.answer = KEPT;
    expect(form.made(3, true, NOW, "Three")?.says).toBe(late);
  });

  it("names a hand-over by its issues once its opening is gone, which opens no view to name it", () => {
    const form = formCreations();
    form.opens();
    form.sent(1, asked("x", { issues: [41] }));
    expect(form.made(1, true, NOW)).toEqual({ closes: true, shows: true, says: "" });
    form.sent(2, asked("x", { issues: [41, 43, 44] }));
    form.sent(3, asked("x", { issues: [41, 43] }));
    expect(form.made(2, false, NOW)?.says).toBe(handedOverSays([41, 43, 44]));
    expect(form.refused(3, false, "No room.")).toEqual({ says: "The hand-over of #41 and #43 was refused: No room." });
    expect([handedOverSays([41]), handedOverSays([41, 43, 44])]).toEqual(["Owlery made the work item of #41.", "Owlery made the work items of #41, #43 and #44."]);
  });

  it("shows the work item of an answer to no creation of the form, except over an open form, and takes no other answer", () => {
    const form = formCreations();
    form.opens();
    expect(form.made(7, false, NOW, "Another")).toEqual({ closes: false, shows: true, says: "" });
    expect(form.made(7, true, NOW, "Another")).toEqual({ closes: false, shows: false, says: madeSays("Another") });
    expect([form.made(7, true, NOW), form.refused(7, true, "No room.")]).toEqual([null, null]);
  });
});
