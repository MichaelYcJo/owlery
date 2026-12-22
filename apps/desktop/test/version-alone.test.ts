// layer: logic
// Whether a `package.json` moved its version and nothing else
// (`scripts/version-alone.mjs`), the question the broad gate asks before it
// runs fewer than every test file for one (S8 and S9 of #561). The gate's own
// runs over such a change stand in `gate-course.test.ts`.
import { describe, expect, it } from "vitest";
import { versionAloneMoved } from "../../../scripts/version-alone.mjs";

const FIELDS = { name: "x", version: "1.0.0", dependencies: { a: "1.0.0", version: "2.0.0" }, files: ["b", "c"], exports: { import: "./i.js", default: "./d.js" } };
const BEFORE = JSON.stringify(FIELDS);
/** The text of `FIELDS` with the version moved and `fields` beside it. */
const moved = (fields: object = {}): string => JSON.stringify({ ...FIELDS, version: "1.0.1", ...fields });

describe("a package.json whose top-level version alone moved (#561)", () => {
  it("says so where the two texts parse to objects that differ in that field alone, whatever their white space and the field's place", () => {
    const { version: _, ...rest } = FIELDS;
    expect(versionAloneMoved(BEFORE, moved())).toBe(true);
    expect(versionAloneMoved(moved(), BEFORE)).toBe(true);
    expect(versionAloneMoved(BEFORE, `${JSON.stringify(JSON.parse(moved()), null, 2)}\n`)).toBe(true);
    expect(versionAloneMoved(BEFORE, JSON.stringify({ ...rest, version: "1.0.1" }))).toBe(true);
  });

  it("says no where anything else differs beside the version, or the version does not", () => {
    const others: [string, string][] = [
      ["a dependency's version", moved({ dependencies: { a: "1.0.1", version: "2.0.0" } })],
      ["a nested field named version", moved({ dependencies: { a: "1.0.0", version: "2.0.1" } })],
      ["a field more", moved({ type: "module" })],
      ["a field less", moved({ files: undefined })],
      ["a field renamed", moved().replace('"files"', '"file"')],
      ["a dependency renamed", moved({ dependencies: { b: "1.0.0", version: "2.0.0" } })],
      ["an entry of a list", moved({ files: ["b"] })],
      ["the order of a list", moved({ files: ["c", "b"] })],
      ["the order of an object's fields", moved({ exports: { default: "./d.js", import: "./i.js" } })],
      ["a list for an object with the same entries", moved({ files: { 0: "b", 1: "c" } })],
      ["null for an object", moved({ exports: null })],
      ["the nested version alone", JSON.stringify({ ...FIELDS, dependencies: { a: "1.0.0", version: "2.0.1" } })],
      ["white space alone", `${BEFORE}\n`],
      ["nothing", BEFORE],
    ];
    for (const [name, after] of others) expect(versionAloneMoved(BEFORE, after), name).toBe(false);
    // A number JSON.parse reads as infinite is no null, as a comparison of the texts written back would hold.
    expect(versionAloneMoved('{"version":"1","a":1e999}', '{"version":"2","a":null}')).toBe(false);
  });

  it("says no where a side is absent, does not parse, or holds no object or no string version, on either side", () => {
    const unread: [string, string | null][] = [
      ["absent", null],
      ["empty", ""],
      ["no JSON", moved().slice(0, -1)],
      ["null", "null"],
      ["a list", '["1.0.1"]'],
      ["a string", '"1.0.1"'],
      ["no version", "{}"],
      ["a version that is no string", '{"version":2}'],
    ];
    for (const [name, text] of unread) {
      // The second side holds the version and no other field, so no other field tells the two apart.
      for (const read of [BEFORE, '{"version":"1.0.0"}']) {
        expect(versionAloneMoved(read, text), name).toBe(false);
        expect(versionAloneMoved(text, read), name).toBe(false);
      }
      expect(versionAloneMoved(text, text), name).toBe(false);
    }
  });
});
