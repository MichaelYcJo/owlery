// layer: logic
import { describe, expect, it } from "vitest";
import { ASK_OPTION, ASK_REFUSAL, choiceOf, HAND_OVER_CHOICE, KEEP_FAILED, openAt, openStays, openWords, REMEMBER_BOX, REMEMBERED_SAYS, refusedForQuestion, rememberedOption, SETTINGS_KEEP_FAILED, SETTINGS_LABEL, SETTINGS_SAYS, settingsChoice, settingsOptions, settingsValue, toKeep } from "../src/renderer/view/create-choice";
import { HAND_OVER_OPTION } from "../src/renderer/view/form";
import type { PaneKindInfo } from "../src/shared/protocol-sessions";

const KINDS: PaneKindInfo[] = [
  { kind: "shell", label: "Shell", reportsState: false, continues: false },
  { kind: "claude", label: "Claude Code", reportsState: true, continues: true },
];

describe("the words the form's question and its remembered choice use", () => {
  it("are the sentences the design gives", () => {
    expect(ASK_OPTION).toEqual({ value: "ask", label: "Choose what Create does", hint: "Choose whether Owlery builds the issue while you are away, or a pane opens for you to work on it." });
    expect([REMEMBER_BOX, REMEMBERED_SAYS, ASK_REFUSAL]).toEqual(["Remember my choice, and don't ask again", "Your remembered choice. Settings changes it.", 'Choose in "Open" what Create does.']);
    expect(KEEP_FAILED).toBe("Owlery could not keep your choice, so the form asks again at the next pick.");
  });
});

describe("rememberedOption", () => {
  it("names the hand-over's option for the hand-over, and the kind of pane for a kind the daemon offers", () => {
    expect(rememberedOption(HAND_OVER_CHOICE, KINDS)).toBe(HAND_OVER_OPTION.value);
    expect(rememberedOption("shell", KINDS)).toBe("shell");
    expect(rememberedOption("claude", KINDS)).toBe("claude");
  });

  it("names none for no choice, a kind of pane the daemon does not offer, and the question's own value (scenario S7)", () => {
    for (const remembered of [null, "gone", "", ASK_OPTION.value, HAND_OVER_OPTION.value]) expect([remembered, rememberedOption(remembered, KINDS)]).toEqual([remembered, null]);
    expect(rememberedOption("shell", [])).toBeNull();
  });
});

describe("openAt, at a change of the pick that leaves one issue picked", () => {
  it("asks where no choice is remembered, standing on the question (scenario S1)", () => {
    expect(openAt(true, null, KINDS)).toEqual({ mode: "asks", value: ASK_OPTION.value });
    expect(openAt(true, "gone", KINDS)).toEqual({ mode: "asks", value: ASK_OPTION.value });
  });

  it("stands on the remembered hand-over (scenario S3) and on the remembered kind of pane (scenario S4)", () => {
    expect(openAt(true, HAND_OVER_CHOICE, KINDS)).toEqual({ mode: "remembered", value: HAND_OVER_OPTION.value });
    expect(openAt(true, "shell", KINDS)).toEqual({ mode: "remembered", value: "shell" });
  });

  it("neither asks nor applies a remembered choice where the form does not offer the hand-over (scenario S8)", () => {
    for (const remembered of [null, HAND_OVER_CHOICE, "shell"]) expect(openAt(false, remembered, KINDS)).toEqual({ mode: "free", value: null });
  });
});

describe("openStays", () => {
  it("keeps the question while the hand-over is offered, whatever option the person chose after it, and ends it where it is not offered (scenarios S2, S8)", () => {
    for (const value of [ASK_OPTION.value, "shell", HAND_OVER_OPTION.value]) expect(openStays("asks", true, value, null, KINDS)).toBe("asks");
    expect(openStays("asks", false, "shell", null, KINDS)).toBe("free");
  });

  it("keeps the remembered choice on the option remembered, and lets it go once the person chose another, which holds for that creation alone (scenario S4)", () => {
    expect(openStays("remembered", true, "shell", "shell", KINDS)).toBe("remembered");
    expect(openStays("remembered", true, HAND_OVER_OPTION.value, HAND_OVER_CHOICE, KINDS)).toBe("remembered");
    expect(openStays("remembered", true, "claude", "shell", KINDS)).toBe("free");
    expect(openStays("remembered", true, HAND_OVER_OPTION.value, "shell", KINDS)).toBe("free");
    expect(openStays("remembered", false, "shell", "shell", KINDS)).toBe("free");
  });

  it("leaves a free form free", () => {
    expect(openStays("free", true, "shell", null, KINDS)).toBe("free");
  });
});

describe("openWords", () => {
  it("gives the question's sentence under the question and the box, and nothing of the remembered choice (scenario S1)", () => {
    expect(openWords("asks", ASK_OPTION.value, false)).toEqual({ hint: ASK_OPTION.hint, remembered: "", box: true });
  });

  it("gives the hand-over's sentence for a hand-over chosen after the question, and the box still (scenario S2)", () => {
    expect(openWords("asks", HAND_OVER_OPTION.value, true)).toEqual({ hint: HAND_OVER_OPTION.hint, remembered: "", box: true });
    expect(openWords("asks", "shell", false)).toEqual({ hint: "", remembered: "", box: true });
  });

  it("gives the remembered sentence after the hand-over's, and no box (scenarios S3, S4)", () => {
    expect(openWords("remembered", HAND_OVER_OPTION.value, true)).toEqual({ hint: HAND_OVER_OPTION.hint, remembered: REMEMBERED_SAYS, box: false });
    expect(openWords("remembered", "shell", false)).toEqual({ hint: "", remembered: REMEMBERED_SAYS, box: false });
  });

  it("gives no question, no box and no remembered sentence for a free form (scenario S8)", () => {
    expect(openWords("free", "shell", false)).toEqual({ hint: "", remembered: "", box: false });
  });
});

describe("choiceOf, toKeep and refusedForQuestion", () => {
  it("reads the hand-over's option as the hand-over, a kind of pane as itself, and the question as no choice", () => {
    expect(choiceOf(HAND_OVER_OPTION.value)).toBe(HAND_OVER_CHOICE);
    expect(choiceOf("shell")).toBe("shell");
    expect(choiceOf(ASK_OPTION.value)).toBeNull();
  });

  it("keeps the choice Open holds only where the form asks and the box is checked (scenario S5)", () => {
    expect(toKeep("asks", "shell", true)).toBe("shell");
    expect(toKeep("asks", HAND_OVER_OPTION.value, true)).toBe(HAND_OVER_CHOICE);
    expect(toKeep("asks", "shell", false)).toBeNull();
    expect(toKeep("remembered", "shell", true)).toBeNull();
    expect(toKeep("free", "shell", true)).toBeNull();
    expect(toKeep("asks", ASK_OPTION.value, true)).toBeNull();
  });

  it("refuses Create only while the form asks and Open stands on the question (scenario S2)", () => {
    expect(refusedForQuestion("asks", ASK_OPTION.value)).toBe(true);
    expect(refusedForQuestion("asks", "shell")).toBe(false);
    expect(refusedForQuestion("remembered", "shell")).toBe(false);
    expect(refusedForQuestion("free", "shell")).toBe(false);
  });
});

describe("the Settings field \"Open, with one issue picked\" (scenario S6)", () => {
  it("has the words the design gives", () => {
    expect([SETTINGS_LABEL, SETTINGS_SAYS]).toEqual(["Open, with one issue picked", 'What Create does in the "New work item" form with one issue picked. "Ask each time" forgets a remembered choice.']);
    expect(SETTINGS_KEEP_FAILED).toBe('Owlery could not keep the choice of "Open, with one issue picked".');
  });

  it("offers \"Ask each time\" first, then the kinds of pane the daemon offers by their labels, then the hand-over", () => {
    expect(settingsOptions(KINDS)).toEqual([
      { value: ASK_OPTION.value, label: "Ask each time" },
      { value: "shell", label: "Shell" },
      { value: "claude", label: "Claude Code" },
      { value: HAND_OVER_OPTION.value, label: HAND_OVER_OPTION.label },
    ]);
    expect(settingsOptions([]).map((option) => option.value)).toEqual([ASK_OPTION.value, HAND_OVER_OPTION.value]);
  });

  it("stands on the remembered choice, and on \"Ask each time\" where none is remembered or the remembered one is no option (scenario S7)", () => {
    expect(settingsValue(HAND_OVER_CHOICE, KINDS)).toBe(HAND_OVER_OPTION.value);
    expect(settingsValue("claude", KINDS)).toBe("claude");
    for (const remembered of [null, "gone", ""]) expect([remembered, settingsValue(remembered, KINDS)]).toEqual([remembered, ASK_OPTION.value]);
  });

  it("keeps the field's choice only where the person changed it, and forgets with \"Ask each time\"", () => {
    expect(settingsChoice(false, "shell")).toBeUndefined();
    expect(settingsChoice(false, ASK_OPTION.value)).toBeUndefined();
    expect(settingsChoice(true, "shell")).toBe("shell");
    expect(settingsChoice(true, HAND_OVER_OPTION.value)).toBe(HAND_OVER_CHOICE);
    expect(settingsChoice(true, ASK_OPTION.value)).toBeNull();
  });
});
