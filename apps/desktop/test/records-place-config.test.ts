// layer: process
// What the daemon reads of a records root's `config.json`
// (`src/daemon/records-place.ts`): the heavy commands, the inputs of `Check
// inputs`, the command that lists the test files reading given paths, and
// the broad gate it proposes from a `package.json`. The cases that read this
// repository's own declarations open `agentory/config.json` and
// `agentory/README.md` through `ownFile`.
import { readFileSync } from "node:fs";
import { dirname } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { fastChecksOf, gateInputOf, heavyCommandsFrom, heavyInputsOf, proposedBroadGate, readHeavyCommands, testsReadingOf } from "../src/daemon/records-place";
import { MARKER } from "../src/shared/protocol-repository";
import { heavyCommandsOf } from "../src/daemon/records-migration";
import { ownFile } from "./own-repository";
import { cleanups, repository, write } from "./records-place-cases";

describe("the records place", () => {
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  it("reads the heavy commands a root's config.json names, each by its name with its command line, and none from a value that is no object, from an entry that holds no text or an empty one, from a config.json that is no JSON, and where no root stands, and reads this repository's own from its root, so its runner keeps its turn", () => {
    const repo = repository();
    write(repo, "agentory/README.md", `${MARKER}\n`);
    write(repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "pnpm test", "Heavy commands": { test: "pnpm --filter @owlery/desktop run test", install: "pnpm install", count: 3, blank: "  ", list: ["pnpm"] } })}\n`);
    expect(readHeavyCommands(repo)).toEqual({ test: "pnpm --filter @owlery/desktop run test", install: "pnpm install" });
    for (const value of ["pnpm test", ["pnpm test"], null, 3]) {
      write(repo, "agentory/config.json", JSON.stringify({ "Heavy commands": value }));
      expect(readHeavyCommands(repo), JSON.stringify(value)).toEqual({});
    }
    // A byte order mark an editor wrote reads, as the broad gate's input reads past it.
    write(repo, "agentory/config.json", `\uFEFF${JSON.stringify({ "Heavy commands": { test: "pnpm test" } })}`);
    expect(readHeavyCommands(repo)).toEqual({ test: "pnpm test" });
    write(repo, "agentory/config.json", '{ "Broad gate": "pnpm test" }');
    expect(readHeavyCommands(repo)).toEqual({});
    write(repo, "agentory/config.json", "{ not json");
    expect(readHeavyCommands(repo)).toEqual({});
    // A config.json beside no root's README.md names nothing.
    const rootless = repository();
    write(rootless, "agentory/config.json", JSON.stringify({ "Heavy commands": { test: "pnpm test" } }));
    expect(readHeavyCommands(rootless)).toEqual({});
    // This repository's own root names the suite's runs. The read opens the root's README.md and config.json, which scripts/suite-reads.mjs names.
    const own = dirname(dirname(ownFile("agentory/README.md", __filename)));
    ownFile("agentory/config.json", __filename);
    const held = heavyCommandsOf(own);
    expect(held.root).not.toBeNull();
    const stated = (JSON.parse(readFileSync(ownFile(`${held.root ?? ""}/config.json`, __filename), "utf8")) as { "Heavy commands": Record<string, string> })["Heavy commands"];
    expect(held.commands).toEqual(stated);
    expect(Object.keys(held.commands)).toContain("test");
  });

  it("reads the broad gate's input from the `Broad gate` entry of `Check inputs` as written, every path outside the work item's directory where none is declared, and the same where the declaration does not read, naming the value it did not read (S6)", () => {
    const directory = "agentory/threads/1-x";
    const outside = [":(top,exclude,literal)agentory/threads/1-x"];
    const config = (inputs: unknown): string => JSON.stringify({ "Broad gate": "pnpm test", ...(inputs === undefined ? {} : { "Check inputs": inputs }) });
    expect(gateInputOf(config({ "Broad gate": ["src/", ":(exclude)src/generated/"], test: ["apps/"] }), directory)).toEqual({ pathspecs: ["src/", ":(exclude)src/generated/"], unread: null });
    // A byte order mark an editor wrote reads.
    expect(gateInputOf(`﻿${config({ "Broad gate": ["src/"] })}`, directory)).toEqual({ pathspecs: ["src/"], unread: null });
    for (const none of [null, config(undefined), config({ test: ["apps/"] })]) expect(gateInputOf(none, directory), String(none)).toEqual({ pathspecs: outside, unread: null });
    // A directory as a path may end with a slash.
    expect(gateInputOf(null, `${directory}/`).pathspecs).toEqual(outside);
    for (const text of ["{ not json", "[1]", "null"]) expect(gateInputOf(text, directory), text).toEqual({ pathspecs: outside, unread: "config.json does not read as one JSON object" });
    for (const [inputs, type] of [[["src/"], "array"], ["src/", "string"], [null, "null"], [3, "number"]] as const) expect(gateInputOf(config(inputs), directory), type).toEqual({ pathspecs: outside, unread: `\`Check inputs\` holds a JSON ${type}, and its value is an object` });
    for (const entry of ["src/", [], ["src/", ""], ["  "], ["src/", 3], [["src/"]], {}, null]) {
      expect(gateInputOf(config({ "Broad gate": entry }), directory), JSON.stringify(entry)).toEqual({ pathspecs: outside, unread: "`Broad gate` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone" });
    }
  });

  it("reads each heavy command's input from its entry of `Check inputs` as written, and names each entry it did not read: one whose key names neither the broad gate nor a heavy command, which no command takes, and one that holds no list of pathspecs, whose command then takes no input of its own (S6 of #472)", () => {
    const heavy = { screenshots: "pnpm run screenshots", "test:app": "pnpm run test:app" };
    const config = (inputs: unknown): string => JSON.stringify({ "Heavy commands": heavy, ...(inputs === undefined ? {} : { "Check inputs": inputs }) });
    expect(heavyInputsOf(config({ "Broad gate": ["src/"], screenshots: ["src/renderer/", ":(exclude)src/renderer/old/"], "test:app": ["src/"] }), heavy)).toEqual({
      inputs: [
        { name: "screenshots", pathspecs: ["src/renderer/", ":(exclude)src/renderer/old/"], unread: null },
        { name: "test:app", pathspecs: ["src/"], unread: null },
      ],
      unread: [],
    });
    // A byte order mark an editor wrote reads.
    expect(heavyInputsOf(`\uFEFF${config({ screenshots: ["src/"] })}`, heavy).inputs).toEqual([{ name: "screenshots", pathspecs: ["src/"], unread: null }]);
    // No declaration names nothing, and leaves nothing unread.
    for (const none of [null, config(undefined), config({ "Broad gate": ["src/"] })]) expect(heavyInputsOf(none, heavy), String(none)).toEqual({ inputs: [], unread: [] });
    // A key that names no heavy command is named, and no command takes its paths.
    expect(heavyInputsOf(config({ lint: ["src/"], screenshots: ["src/"] }), heavy)).toEqual({ inputs: [{ name: "screenshots", pathspecs: ["src/"], unread: null }], unread: ["`lint` of `Check inputs` names neither `Broad gate` nor a command of `Heavy commands`, so no command takes its paths"] });
    for (const entry of ["src/", [], ["src/", ""], ["  "], ["src/", 3], [["src/"]], {}, null]) {
      expect(heavyInputsOf(config({ screenshots: entry }), heavy), JSON.stringify(entry)).toEqual({ inputs: [{ name: "screenshots", pathspecs: null, unread: "`screenshots` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone" }], unread: [] });
    }
    for (const text of ["{ not json", "[1]", "null"]) expect(heavyInputsOf(text, heavy), text).toEqual({ inputs: [], unread: ["config.json does not read as one JSON object"] });
    for (const [inputs, type] of [[["src/"], "array"], ["src/", "string"], [null, "null"], [3, "number"]] as const) expect(heavyInputsOf(config(inputs), heavy), type).toEqual({ inputs: [], unread: [`\`Check inputs\` holds a JSON ${type}, and its value is an object`] });
    // The heavy commands are read from the same text.
    expect(heavyCommandsFrom(config(undefined))).toEqual(heavy);
    for (const text of [null, "{ not json", JSON.stringify({ "Heavy commands": ["pnpm"] })]) expect(heavyCommandsFrom(text), String(text)).toEqual({});
  });

  it("reads the command that lists the test files reading given paths from `Tests reading paths`, none where the key is absent or the text is none, and names a value that is no command line (S5 of #472)", () => {
    expect(testsReadingOf(JSON.stringify({ "Tests reading paths": "node scripts/tests-reading.mjs" }))).toEqual({ command: "node scripts/tests-reading.mjs" });
    for (const none of [null, "{ not json", JSON.stringify({ "Broad gate": "pnpm test" })]) expect(testsReadingOf(none), String(none)).toBeNull();
    for (const value of ["", "  ", 3, ["node"], null, {}]) expect(testsReadingOf(JSON.stringify({ "Tests reading paths": value })), JSON.stringify(value)).toEqual({ unread: "`Tests reading paths` holds no command line, a text that is not white space alone" });
  });

  it("reads the command of the fast checks from `Fast checks`, none where the key is absent or the text is none, and names a value that is no command line (S2 and S3 of #1796)", () => {
    expect(fastChecksOf(JSON.stringify({ "Fast checks": "node scripts/documents-check.mjs" }))).toEqual({ command: "node scripts/documents-check.mjs" });
    for (const none of [null, "{ not json", JSON.stringify({ "Broad gate": "pnpm test" })]) expect(fastChecksOf(none), String(none)).toBeNull();
    for (const value of ["", "  ", 3, ["node"], null, {}]) expect(fastChecksOf(JSON.stringify({ "Fast checks": value })), JSON.stringify(value)).toEqual({ unread: "`Fast checks` holds no command line, a text that is not white space alone" });
  });

  it("reads this repository's own declaration of the broad gate's input as written, so a change of it that does not read fails here and not as a gate run nobody asked for", () => {
    // The read opens the root's config.json, which scripts/suite-reads.mjs names.
    const own = readFileSync(ownFile("agentory/config.json", __filename), "utf8");
    const declared = (JSON.parse(own) as { "Check inputs"?: { "Broad gate"?: unknown } })["Check inputs"]?.["Broad gate"];
    expect(gateInputOf(own, "agentory/threads/1-x")).toEqual({ pathspecs: declared, unread: null });
  });

  it("reads this repository's own declaration of each heavy command's input and of its listing with nothing unread, so a change of it that does not read fails here and not as a prompt that names it (S10 of #472)", () => {
    // The read opens the root's config.json, which scripts/suite-reads.mjs names.
    const own = readFileSync(ownFile("agentory/config.json", __filename), "utf8");
    const inputs = (JSON.parse(own) as { "Check inputs"?: Record<string, unknown> })["Check inputs"] ?? {};
    const heavy = heavyCommandsFrom(own);
    const read = heavyInputsOf(own, heavy);
    expect(read.unread).toEqual([]);
    expect(read.inputs).toEqual(Object.entries(inputs).flatMap(([name, pathspecs]) => (name === "Broad gate" ? [] : [{ name, pathspecs, unread: null }])));
    // Each heavy command but `test` names its input: the suite's narrow runs are by file, which the listing names, and its whole run is the broad gate's.
    expect(read.inputs.map(({ name }) => name).sort()).toEqual(Object.keys(heavy).filter((name) => name !== "test").sort());
    expect(testsReadingOf(own)).toEqual({ command: "node apps/desktop/scripts/tests-reading.mjs" });
    expect(fastChecksOf(own)).toEqual({ command: "node scripts/documents-check.mjs" });
  });

  it("proposes a broad gate command from the package.json of the repository: its check script before its test script, run by the package manager whose lock file stands, and none where it reads neither", () => {
    const repo = repository();
    expect(proposedBroadGate(repo)).toBeNull();
    write(repo, "package.json", '{ "scripts": { "test": "vitest", "check": "tsc && vitest" } }');
    expect(proposedBroadGate(repo)).toBe("npm run check");
    write(repo, "pnpm-lock.yaml", "");
    expect(proposedBroadGate(repo)).toBe("pnpm run check");
    write(repo, "package.json", '{ "scripts": { "test": "vitest" } }');
    expect(proposedBroadGate(repo)).toBe("pnpm run test");
    write(repo, "package.json", '{ "scripts": { "build": "tsc" } }');
    expect(proposedBroadGate(repo)).toBeNull();
    write(repo, "package.json", "{ not json");
    expect(proposedBroadGate(repo)).toBeNull();
  });
});
