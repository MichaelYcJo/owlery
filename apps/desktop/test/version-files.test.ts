// layer: logic
// Where a repository's version stands and how a file names it
// (`src/daemon/version-files.ts`, #1698): the key `Version files` of the
// records root's `config.json` read from a text, the version a named file
// holds by each form its path and its text give, the text a move writes, what
// a file owes against a release's number, and what the key and the files owe
// together. One case reads this repository's own three files in the tree.
// `version-files-git.test.ts` holds the reads at a commit.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { workflowText } from "../src/daemon/records-place";
import { type FileAt, VERSION_FILES_KEY, fileVersion, movedText, owes, stopsSays, versionFilesKey, versionOwed } from "../src/daemon/version-files";
import { ownFile, ownPath } from "./own-repository";

/** A `config.json` that holds the key with the value given beside another key. */
const keyed = (value: unknown): string => `${JSON.stringify({ "Record language": "English", [VERSION_FILES_KEY]: value })}\n`;

/** A file a commit holds, at a mode and with a text. */
const file = (text: string, mode = "100644"): FileAt => ({ is: "file", mode, text });

const WHAT = "and its value is an array of paths from the repository's top, one for each file that holds the version, or null for none";

describe("the key that names the files a repository's version stands in (#1698, H1, V1)", () => {
  it("names the paths of an array in their order, and no file for no text, no key, null and an empty array", () => {
    expect(versionFilesKey(keyed(["apps/desktop/package.json", "VERSION"]))).toEqual({ is: "named", paths: ["apps/desktop/package.json", "VERSION"] });
    expect(versionFilesKey(`﻿${keyed(["VERSION"])}`)).toEqual({ is: "named", paths: ["VERSION"] });
    const none = [versionFilesKey(null), versionFilesKey('{"Record language": "English"}'), versionFilesKey(keyed(null)), versionFilesKey(keyed([])), versionFilesKey(JSON.stringify({ other: { [VERSION_FILES_KEY]: ["VERSION"] } }))];
    expect(none).toEqual(Array.from({ length: none.length }, () => ({ is: "none" })));
  });

  it("refuses each other value with a sentence that names the file and the key, and the first fault it meets", () => {
    const where = "`Version files` of `agentory/config.json`";
    const unread = [
      { text: "{", unread: "parse", says: "`agentory/config.json` does not parse as JSON, so `Version files` cannot be read" },
      { text: "[]", unread: "object", says: "`agentory/config.json` holds a JSON array where the config is one object of keys, so `Version files` cannot be read" },
      { text: `{"${VERSION_FILES_KEY}": ["a"], "${VERSION_FILES_KEY}": []}`, unread: "twice", says: "`Version files` is written 2 times in `agentory/config.json`, and it holds one list" },
      { text: keyed("VERSION"), unread: "value", says: `${where} holds a JSON string, ${WHAT}` },
      { text: keyed({ path: "VERSION" }), unread: "value", says: `${where} holds a JSON object, ${WHAT}` },
      { text: keyed(["VERSION", 7]), unread: "element", says: `${where} holds a JSON number at its place 2, ${WHAT}` },
      { text: keyed([null]), unread: "element", says: `${where} holds a JSON null at its place 1, ${WHAT}` },
      { text: keyed(["VERSION", ""]), unread: "element", says: `${where} holds an empty string at its place 2, ${WHAT}` },
      { text: keyed(["/VERSION"]), unread: "path", says: `${where} holds \`/VERSION\` at its place 1, which opens with \`/\`, and a path of the key is written from the repository's top as git names it` },
      { text: keyed(["VERSION", "a\\b"]), unread: "path", says: `${where} holds \`a\\b\` at its place 2, which holds \`\\\`, and a path of the key is written from the repository's top as git names it` },
      { text: keyed(["a/"]), unread: "path", says: `${where} holds \`a/\` at its place 1, which ends with \`/\`, and a path of the key is written from the repository's top as git names it` },
      { text: keyed(["./VERSION"]), unread: "path", says: `${where} holds \`./VERSION\` at its place 1, which holds a segment \`.\` or \`..\`, and a path of the key is written from the repository's top as git names it` },
      { text: keyed(["a/../VERSION"]), unread: "path", says: `${where} holds \`a/../VERSION\` at its place 1, which holds a segment \`.\` or \`..\`, and a path of the key is written from the repository's top as git names it` },
      { text: keyed(["VERSION", "a", "VERSION"]), unread: "repeated", says: `${where} holds \`VERSION\` at its places 1 and 3, and it names each file once` },
    ];
    expect(unread.map(({ text }) => versionFilesKey(text))).toEqual(unread.map(({ unread: kind, says }) => ({ is: "unread", unread: kind, says })));
  });
});

describe("the version a named file holds, and the text a move writes (#1698, H2, V2, V3)", () => {
  const json = '{\n  "name": "@owlery/desktop",\n  "dependencies": { "version": "9.9.9" },\n  "version": "0.15.1-next",\n  "private": true\n}\n';

  it("reads a `.json` file's top-level `version` and writes the number into that string alone, keeping every other byte, as an escaped key, a nested `version` and a file with no line end all hold", () => {
    expect(fileVersion("package.json", file(json))).toEqual({ is: "version", kind: "json", version: "0.15.1-next" });
    expect(movedText("package.json", json, "0.16.0")).toBe(json.replace('"0.15.1-next"', '"0.16.0"'));
    const escaped = '{"vers\\u0069on":"1.0.0","a":["version","x"]}';
    expect(fileVersion("x.json", file(escaped))).toEqual({ is: "version", kind: "json", version: "1.0.0" });
    expect(movedText("x.json", escaped, "1.1.0")).toBe('{"vers\\u0069on":"1.1.0","a":["version","x"]}');
    for (const text of [json, escaped, '{"version":"1.0.0"}']) {
      const moved = movedText("v.json", text, "2.0.0") ?? "";
      expect(fileVersion("v.json", file(moved))).toEqual({ is: "version", kind: "json", version: "2.0.0" });
      expect(JSON.parse(moved)).toEqual({ ...(JSON.parse(text) as object), version: "2.0.0" });
    }
  });

  it("reads the workflow Owlery's setup writes by the version its clone step pins, and writes the workflow the setup writes for the number", () => {
    const text = workflowText("0.15.1-next");
    expect(fileVersion(".github/workflows/owlery-inspection.yml", file(text))).toEqual({ is: "version", kind: "workflow", version: "0.15.1-next" });
    expect(movedText(".github/workflows/owlery-inspection.yml", text, "0.16.0")).toBe(workflowText("0.16.0"));
    const rewritten = text.replace("--depth 1 --branch v0.15.1-next", "--depth 1 --branch v0.15.0");
    expect(fileVersion("w.yml", file(rewritten)).is).toBe("unread");
    expect(movedText("w.yml", rewritten, "0.16.0")).toBeNull();
    expect(fileVersion("w.yml", file(`${text}# a line a person added\n`)).is).toBe("unread");
  });

  it("reads a file of one word and writes the number with the line end the file had, none, a line feed or a carriage return and a line feed", () => {
    for (const end of ["", "\n", "\r\n"]) {
      expect(fileVersion("VERSION", file(`0.15.1-next${end}`))).toEqual({ is: "version", kind: "word", version: "0.15.1-next" });
      expect(movedText("VERSION", `0.15.1-next${end}`, "0.16.0")).toBe(`0.16.0${end}`);
    }
  });

  it("does not read a path that names no file, a text of no form and a `.json` file of the wrong shape, each with a sentence that names the path and why, and writes nothing for it", () => {
    const named = (path: string, why: string): { is: "unread"; says: string } => ({ is: "unread", says: `\`${path}\` is named in \`Version files\` of \`agentory/config.json\` and does not read: ${why}` });
    const form = "it is no `.json` file with a top-level `version`, no workflow Owlery's setup writes, and no file that holds one word";
    const cases: { path: string; at: FileAt; says: ReturnType<typeof named> }[] = [
      { path: "VERSION", at: { is: "absent" }, says: named("VERSION", "the commit holds no object at that path") },
      { path: "VERSION", at: { is: "other", what: "directory" }, says: named("VERSION", "the commit holds a directory there and no file") },
      { path: "VERSION", at: { is: "other", what: "link" }, says: named("VERSION", "the commit holds a link there and no file") },
      { path: "VERSION", at: { is: "other", what: "submodule" }, says: named("VERSION", "the commit holds a submodule there and no file") },
      { path: "VERSION", at: file("0.1.0 and more\n"), says: named("VERSION", form) },
      { path: "VERSION", at: file(""), says: named("VERSION", form) },
      { path: "VERSION", at: file("0.1.0\n\n"), says: named("VERSION", form) },
      { path: "a.json", at: file("{"), says: named("a.json", "it does not parse as JSON") },
      { path: "a.json", at: file("[1]"), says: named("a.json", "it holds a JSON array where a version file is one object with the key `version`") },
      { path: "a.json", at: file('{"version":"1","version":"2"}'), says: named("a.json", "it names the key `version` 2 times") },
      { path: "a.json", at: file("{}"), says: named("a.json", "it holds no top-level key `version`") },
      { path: "a.json", at: file('{"version":1}'), says: named("a.json", "its key `version` holds a JSON number where a string is read") },
      { path: "a.json", at: file('{"a":{"version":"1.0.0"}}'), says: named("a.json", "it holds no top-level key `version`") },
    ];
    expect(cases.map(({ path, at }) => fileVersion(path, at))).toEqual(cases.map(({ says }) => says));
    expect(movedText("a.json", "{}", "1.0.0")).toBeNull();
    expect(movedText("VERSION", "two words", "1.0.0")).toBeNull();
  });
});

describe("what a file owes against the release's number (#1698, H3, V4)", () => {
  it("holds for the number, moves for an older version, and stops for every other version and each text that is no version", () => {
    expect(owes("0.16.0", "0.16.0")).toBe("holds");
    expect(["0.15.1-next", "0.15.9", "0.9.0", "0.16.0-next"].map((version) => owes(version, "0.16.0"))).toEqual(["moves", "moves", "moves", "moves"]);
    expect(["0.16.1", "1.0.0", "0.16.0-rc", "0.16.0-next", "latest", ""].map((version) => owes(version, "0.16.0-next"))).toEqual(["stops", "stops", "stops", "holds", "stops", "stops"]);
    expect(owes("latest", "0.16.0")).toBe("stops");
    expect(owes("0.16.0", "next")).toBe("stops");
    expect(stopsSays("VERSION", "1.0.0", "0.16.0")).toBe("`VERSION` names the version `1.0.0`, which is not older than the release's number `0.16.0`, and Owlery moves no version that is not older");
  });

  it("gives no file named, every file holding the number, each file that moves with its text and mode, or the first refusal of the key, of a file that does not read and of a file that stops", () => {
    const named = (...paths: string[]) => versionFilesKey(keyed(paths));
    const at = (path: string, version: string, mode = "100644") => ({ path, at: file(`${version}\n`, mode) });
    expect(versionOwed(versionFilesKey(null), [], "0.16.0")).toEqual({ is: "none" });
    expect(versionOwed(named("A", "B"), [at("A", "0.16.0"), at("B", "0.16.0")], "0.16.0")).toEqual({ is: "holds" });
    expect(versionOwed(named("A", "B", "C"), [at("A", "0.15.1-next", "100755"), at("B", "0.16.0"), at("C", "0.14.0")], "0.16.0")).toEqual({
      is: "moves",
      moves: [
        { path: "A", version: "0.15.1-next", mode: "100755", text: "0.16.0\n" },
        { path: "C", version: "0.14.0", mode: "100644", text: "0.16.0\n" },
      ],
    });
    const unreadKey = versionFilesKey(keyed("VERSION"));
    expect(versionOwed(unreadKey, [], "0.16.0")).toEqual({ is: "refused", says: unreadKey.is === "unread" ? unreadKey.says : "" });
    const refused = versionOwed(named("A", "B", "C"), [at("A", "0.15.1-next"), { path: "B", at: { is: "absent" } }, at("C", "1.0.0")], "0.16.0");
    expect(refused).toEqual({ is: "refused", says: "`B` is named in `Version files` of `agentory/config.json` and does not read: the commit holds no object at that path" });
    expect(versionOwed(named("A", "C"), [at("A", "0.15.1-next"), at("C", "1.0.0")], "0.16.0")).toEqual({ is: "refused", says: stopsSays("C", "1.0.0", "0.16.0") });
  });
});

describe("this repository's own version files (#1698, V6)", () => {
  it("names apps/desktop/package.json and its own workflow under the key, and each reads the one version the package.json holds", () => {
    const key = versionFilesKey(readFileSync(ownFile("agentory/config.json", __filename), "utf8"));
    expect(key).toEqual({ is: "named", paths: ["apps/desktop/package.json", ".github/workflows/owlery-inspection.yml"] });
    const reads = (key.is === "named" ? key.paths : []).map((path) => fileVersion(path, file(readFileSync(ownPath(path, __filename), "utf8"))));
    const [first] = reads;
    expect(first?.is).toBe("version");
    expect(reads.map((read) => (read.is === "version" ? read.version : read.says))).toEqual(reads.map(() => (first?.is === "version" ? first.version : "")));
    expect(reads.map((read) => (read.is === "version" ? read.kind : ""))).toEqual(["json", "workflow"]);
  });
});
