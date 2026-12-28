// layer: logic
// The openings of a closing memo's row (`src/daemon/memo-openings.ts`): what
// the `answerer:` line of an open row and the `closure:` line of a closed row
// open with, on values each case gives, and that the reader of a memo takes a
// row in that form as it takes any text. How the role bundle's texts spell the
// openings is a case of `role-bundle-frame.test.ts`.
import { describe, expect, it } from "vitest";
import { readClosingMemo } from "../src/daemon/closing-memo";
import { answererOpening, closureOpening, PERSON_CLOSES } from "../src/daemon/memo-openings";

describe("the opening of a closing memo's row", () => {
  it("reads each kind of open row with its coordinate, where the `answerer:` ends at its opening or goes on with a colon and any text, and drops the white space at its ends (H1 of #1792, S23 of #2010)", () => {
    const read: [string, ReturnType<typeof answererOpening>][] = [
      ["the broad gate", { kind: "broadGate" }],
      ["the broad gate: the file the sandbox refused", { kind: "broadGate" }],
      ["a later act, phase 1", { kind: "laterAct", phase: 1 }],
      ["a later act, phase 20: the settle, which the daemon takes", { kind: "laterAct", phase: 20 }],
      ["a later part", { kind: "laterPart" }],
      ["a later part: the pull request that adds the farewell", { kind: "laterPart" }],
      ["the pull request checks, `.github/workflows/test.yml`", { kind: "pullRequestChecks", path: ".github/workflows/test.yml" }],
      ["the pull request checks, `ci/on a mac.yml`: the job `macos`", { kind: "pullRequestChecks", path: "ci/on a mac.yml" }],
      ["the person", { kind: "person" }],
      ["the person:it starts an agent", { kind: "person" }],
      ["before the inspection: phase 2", { kind: "beforeInspection" }],
      ["\t the person \u00a0", { kind: "person" }],
    ];
    for (const [value, opening] of read) expect(answererOpening(value), value).toEqual(opening);
  });

  it("reads no opening from an `answerer:` in free text, in another case, with two spaces, with a word or a comma after the opening, or with a coordinate the form does not take (H1 of #1792, S23 of #2010)", () => {
    const none = [
      ["free text", "the orchestrator, at the pull request's checks"],
      ["an opening further in", "it is the person"],
      ["another case", "The person"],
      ["two spaces", "the  person"],
      ["a longer word", "the persons"],
      ["words with no colon", "the broad gate answers it"],
      ["a space before the colon", "the person : the run"],
      ["no phase", "a later act: the settle"],
      ["phase 0", "a later act, phase 0"],
      ["a leading zero", "a later act, phase 02"],
      ["a phase that is no number", "a later act, phase two"],
      ["the form's own place", "a later act, phase <N>"],
      ["words after the phase", "a later act, phase 2, the settle"],
      ["a phase after a later part, which names none", "a later part, phase 2"],
      ["a longer word after a later part", "a later parts"],
      ["no path", "the pull request checks"],
      ["a path with no backticks", "the pull request checks, .github/workflows/test.yml"],
      ["an empty path", "the pull request checks, ``"],
      ["a path between two backticks", "the pull request checks, ``test.yml``"],
      ["nothing", ""],
    ];
    for (const [shape, value] of none) expect(answererOpening(value ?? ""), shape).toBeNull();
  });

  it("reads the run or the record that closed a row with its coordinate, and nothing after the opening, so a `closure:` that ends there holds its opening too (H2 of #1792)", () => {
    const read: [string, ReturnType<typeof closureOpening>][] = [
      ["ran `pnpm run test` at `0123abc`: 3 passed", { kind: "ran", command: "pnpm run test", commit: "0123abc" }],
      [` ran \`make\` at \`${"a1".repeat(20)}\` `, { kind: "ran", command: "make", commit: "a1".repeat(20) }],
      ["recorded in `trail/rounds/round-1.md`: seen on screen", { kind: "recorded", path: "trail/rounds/round-1.md" }],
      ["recorded in `trail/gate.md` and nothing more", { kind: "recorded", path: "trail/gate.md" }],
    ];
    for (const [value, opening] of read) expect(closureOpening(value), value).toEqual(opening);
  });

  it("reads no opening from a `closure:` in free text, in another case, with two spaces, or with a commit, a command or a path the form does not take (H2 of #1792)", () => {
    const none = [
      ["free text", "seen on screen, session of 2026-08-25"],
      ["an opening further in", "I ran `make` at `0123abc`: passed"],
      ["another case", "Ran `make` at `0123abc`: passed"],
      ["two spaces", "ran `make`  at `0123abc`: passed"],
      ["no commit", "ran `make`: passed"],
      ["a commit of 6 digits", "ran `make` at `0123ab`: passed"],
      ["a commit of 41 digits", `ran \`make\` at \`${"a".repeat(41)}\`: passed`],
      ["a commit in capitals", "ran `make` at `0123ABC`: passed"],
      ["a commit's name", "ran `make` at `HEAD`: passed"],
      ["no command", "ran `` at `0123abc`: passed"],
      ["a command that holds backticks", "ran ``echo `date` `` at `0123abc`: passed"],
      ["a path with no backticks", "recorded in trail/gate.md: passed"],
      ["a path between two backticks", "recorded in ``trail/gate.md``: passed"],
      ["a second backtick after the path", "recorded in `trail/gate.md``: passed"],
      ["a kind of open row", "the person"],
      ["a close by the person at a settle, whatever the person's words (#2023)", `${PERSON_CLOSES}ran \`make\` at \`0123abc\`: passed`],
    ];
    for (const [shape, value] of none) expect(closureOpening(value ?? ""), shape).toBeNull();
  });

  it("stands inside the block grammar as it was: the reader of a memo gives a row in the form of the openings as it gives any row (S9 of #1792)", () => {
    const answerer = "the pull request checks, `.github/workflows/test.yml`: the job `macos`";
    const closure = "ran `node dist/cli.js list` at `0123abc`: it exited 1";
    const memo = ["```aicd", "unverified: 1", "item: The run.", `answerer: ${answerer}`, "state: open", "```", "", "```aicd", "unverified: 2", "item: The other run.", "answerer: before the inspection", "state: closed", `closure: ${closure}`, "```"].join("\n");
    expect(readClosingMemo(memo)).toEqual({
      is: "rows",
      rows: [
        { id: 1, item: "The run.", answerer, state: "open", closure: null, line: 1 },
        { id: 2, item: "The other run.", answerer: "before the inspection", state: "closed", closure, line: 8 },
      ],
    });
  });
});
