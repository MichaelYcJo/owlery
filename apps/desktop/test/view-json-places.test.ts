// layer: logic
// Where a key of a JSON text stands, apart from the page
// (`src/renderer/view/json-places.ts`): the line of the key the loaders'
// refusal of a draft names, or of the nearest key above it that the text
// holds, and the span of the value a choice writes over. A key's names and list positions are joined by dots, as
// `src/daemon/workflow.ts#refuse` names one.
import { describe, expect, it } from "vitest";
import { lineOfKey, valueSpan } from "../src/renderer/view/json-places";

const TEAM = `{
  "workflow": "team",
  "stages": {
    "frame": { "model": "opus", "documents": [] },
    "round": {
      "model": "gpt",
      "documents": [
        "a.md", "b, ]}.md",
        "c.md"
      ],
      "note \\"model\\": {": null
    }
  },
  "inspector": "owl-chain"
}
`;

describe("the line of a key of a JSON text", () => {
  it("is the line the key's name stands on, followed name by name through objects and by position through lists, past strings that hold brackets, commas and quotes (S1)", () => {
    expect(["workflow", "stages.frame.model", "stages.round.model", "stages.round.documents.0", "stages.round.documents.1", "stages.round.documents.2", 'stages.round.note "model": {', "inspector"].map((key) => lineOfKey(TEAM, key))).toEqual([2, 4, 6, 8, 8, 9, 11, 14]);
  });

  it("is the same line where the text ends its lines with a carriage return and a line feed, and in a text of one line", () => {
    expect(lineOfKey(TEAM.replaceAll("\n", "\r\n"), "stages.round.model")).toBe(6);
    expect(lineOfKey(JSON.stringify(JSON.parse(TEAM)), "stages.round.model")).toBe(1);
  });

  it("is the line of the nearest key above where the text does not hold the key, a position past a list's end and a name under a value that holds none among them, and none where no key above is held or the key is the top (S3)", () => {
    expect(["stages.build", "stages.round.provider", "stages.round.documents.3", "stages.round.documents.x", "stages.round.documents.01", "stages.round.model.name"].map((key) => lineOfKey(TEAM, key))).toEqual([3, 5, 7, 7, 7, 6]);
    expect(["skeleton", "", "stage", "workflows"].map((key) => lineOfKey(TEAM, key))).toEqual([null, null, null, null]);
    expect(["[]", '"stages"', "3", ""].map((text) => lineOfKey(text, "stages.round"))).toEqual([null, null, null, null]);
  });

  it("takes the longest name of an object that the key opens with, since a name can hold a dot, and the last of two of one name, the one the loaders read (H4)", () => {
    const dotted = '{\n"a": { "b": 1 },\n"a.b": {\n"c": 1 },\n"a.b.cd": 2\n}';
    expect(["a.b", "a.b.c", "a.b.cd", "a.x"].map((key) => lineOfKey(dotted, key))).toEqual([3, 4, 5, 2]);
    expect(lineOfKey('{\n"stages": { "round": 1 },\n"stages": {\n"round": 2 }\n}', "stages.round")).toBe(4);
    expect(lineOfKey('{\n"st\\u0061ges": {\n"\\"": 1 }\n}', 'stages."')).toBe(3);
  });

  it("passes a value nested deeper than a call of itself for each depth could, and gives none for a text that breaks off in a name", () => {
    const deep = 200_000;
    expect(lineOfKey(`{\n"deep": ${"[".repeat(deep)}${"]".repeat(deep)},\n"model": 1\n}`, "model")).toBe(3);
    expect(lineOfKey('{ "mod', "model")).toBeNull();
  });
});

describe("the span a choice writes over", () => {
  /** The text with the value at `names` written as the string `value`, as a choice writes it. */
  const chosen = (text: string, names: readonly string[], value: string): string | null => {
    const span = valueSpan(text, names);
    return span === null ? null : `${text.slice(0, span.from)}${JSON.stringify(value)}${text.slice(span.to)}`;
  };

  it("is the value's own characters, from its first quote to past its last, so nothing else of the text changes, whatever its line breaks and its form (S18)", () => {
    expect(chosen(TEAM, ["stages", "round", "model"], "opus")).toBe(TEAM.replace('"gpt"', '"opus"'));
    expect(chosen(TEAM, ["inspector"], "m")).toBe(TEAM.replace('"owl-chain"', '"m"'));
    const odd = `\uFEFF${TEAM.replace('"model": "gpt",', '"model"\t:\n"g\\"p,t}"  ,').replaceAll("\n", "\r\n")}`;
    expect(chosen(odd, ["stages", "round", "model"], "opus")).toBe(odd.replace('"g\\"p,t}"', '"opus"'));
    expect(lineOfKey(odd, "stages.round.model")).toBe(6);
  });

  it("is the whole of a value that is no string, a list and an object with what they hold among them (S19)", () => {
    for (const held of ["null", "12.5e3", "true", '["opus", { "a": "}" }]', '{ "a": ["]"] }']) expect(chosen(`{ "model": ${held} }`, ["model"], "opus")).toBe('{ "model": "opus" }');
    expect(chosen('{"model":null}', ["model"], "opus")).toBe('{"model":"opus"}');
  });

  it("is each name's whole and no longer name's that holds a dot, and the last of two of one name", () => {
    expect(chosen('{ "stages": { "x": { "model": 1 }, "x.model": { "model": 2 } } }', ["stages", "x", "model"], "opus")).toBe('{ "stages": { "x": { "model": "opus" }, "x.model": { "model": 2 } } }');
    expect(chosen('{ "model": "a", "model": "b" }', ["model"], "opus")).toBe('{ "model": "a", "model": "opus" }');
  });

  it("is none where the text no longer holds a name, holds no object on the way or holds no JSON (S20)", () => {
    for (const names of [["stages", "gone", "model"], ["stages", "round", "provider"], ["stages", "round", "model", "name"], ["stages", "round", "documents", "0"]]) expect(valueSpan(TEAM, names), names.join()).toBeNull();
    for (const text of ["", TEAM.slice(0, -4), TEAM.replace("{", "["), "[]", "null"]) expect(valueSpan(text, ["inspector"]), text.slice(0, 5)).toBeNull();
  });
});
