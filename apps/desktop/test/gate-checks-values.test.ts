// layer: logic
// The judgments of the gate's checks that are values: which check the gate's
// step owes (`src/daemon/chain/step.ts#checkOwed`), and each check's command
// and input as `config.json` holds them (`src/daemon/gate-checks.ts`). Each
// case calls the function with values and starts no process; the cases that
// read the commits of a temporary repository with git stand in
// `apps/desktop/test/gate-checks.test.ts`.
import { describe, expect, it } from "vitest";
import { checkCommandOf, checkInputOf, commandsOf, configPathOf } from "../src/daemon/gate-checks";
import { type CheckStanding, checkOwed } from "../src/daemon/chain/step";
import type { Check } from "../src/daemon/workflow";

const NAME = "1796342847-two-checks";
const DIRECTORY = `agentory/threads/${NAME}`;
const BROAD: Check = { name: "broad gate", command: { config: "Broad gate" } };
const LINT: Check = { name: "lint", command: { config: "lint" } };

/** The config.json of these cases: the broad gate's command and `lint`'s, the broad gate's input `feature.txt` and `lint`'s `src/`, the workflow `mine`, and `more`'s keys besides. */
const configOf = (more: object = {}): string => `${JSON.stringify({ "Broad gate": "true", "Heavy commands": { lint: "true" }, "Check inputs": { "Broad gate": ["feature.txt"], lint: ["src/"] }, Workflow: "mine", ...more }, null, 2)}\n`;

describe("which check the gate's step owes", () => {
  const broadHolds = { testRunner: null, gateCommit: "a".repeat(40), sinceGate: [], droppedSinceGate: [], directory: DIRECTORY };
  const broadOwed = { ...broadHolds, sinceGate: ["feature.txt"] };
  const lint = (holds: boolean): CheckStanding => ({ name: "lint", commit: holds ? "b".repeat(40) : null, holds, inputUnread: null });

  it("owes the first check of the module's list that does not hold, and none where every check holds (H4 of #768)", () => {
    expect(checkOwed({ ...broadOwed, checks: [LINT, BROAD], beyond: [lint(false)] })).toBe("lint");
    expect(checkOwed({ ...broadOwed, checks: [LINT, BROAD], beyond: [lint(true)] })).toBe("broad gate");
    expect(checkOwed({ ...broadHolds, checks: [LINT, BROAD], beyond: [lint(false)] })).toBe("lint");
    expect(checkOwed({ ...broadHolds, checks: [LINT, BROAD], beyond: [lint(true)] })).toBeNull();
    // The module's order decides, the broad gate first where the list names it first.
    expect(checkOwed({ ...broadOwed, checks: [BROAD, LINT], beyond: [lint(false)] })).toBe("broad gate");
    expect(checkOwed({ ...broadHolds, checks: [BROAD, LINT], beyond: [lint(false)] })).toBe("lint");
    // A broad gate whose newest run a merge of the base left without the base's content is owed, and so is one with no run.
    expect(checkOwed({ ...broadHolds, droppedSinceGate: ["feature.txt"], checks: [LINT, BROAD], beyond: [lint(true)] })).toBe("broad gate");
    expect(checkOwed({ ...broadHolds, gateCommit: null, checks: [BROAD], beyond: [] })).toBe("broad gate");
    // A change of a closing record alone owes no check.
    expect(checkOwed({ ...broadHolds, sinceGate: [`${DIRECTORY}/trail/gate.md`, `${DIRECTORY}/inspection.md`], checks: [BROAD], beyond: [] })).toBeNull();
  });

  it("owes the broad gate where it does not hold, whatever the list names, so no inspection is owed while its run does not hold", () => {
    expect(checkOwed({ ...broadOwed, checks: [LINT], beyond: [lint(true)] })).toBe("broad gate");
    expect(checkOwed({ ...broadHolds, checks: [LINT], beyond: [lint(true)] })).toBeNull();
  });

  it("owes no run of the broad gate where the base names the check that runs it, whatever its runs, and the module's other checks as without the name (acceptance rows 24 and 25 of #1795)", () => {
    const named = { ...broadOwed, testRunner: "suite" };
    for (const broad of [named, { ...named, gateCommit: null }, { ...named, droppedSinceGate: ["feature.txt"] }]) {
      expect(checkOwed({ ...broad, checks: [BROAD], beyond: [] })).toBeNull();
      expect(checkOwed({ ...broad, checks: [BROAD, LINT], beyond: [lint(false)] })).toBe("lint");
      expect(checkOwed({ ...broad, checks: [LINT, BROAD], beyond: [lint(true)] })).toBeNull();
    }
  });
});

describe("a check's command and input in config.json", () => {
  it("reads a check's command from `Broad gate` for the broad gate and from its entry of `Heavy commands` for another, and none from a key that holds no command (H2 of #768)", () => {
    const config = configOf({ "Heavy commands": { lint: "eslint .", blank: "  ", number: 3 } });
    expect(checkCommandOf(config, BROAD)).toBe("true");
    expect(checkCommandOf(config, LINT)).toBe("eslint .");
    for (const config of ["blank", "number", "gone", "Broad gate"]) expect(checkCommandOf(configOf({ "Heavy commands": { blank: " ", number: 3, "Broad gate": "x" } }), { name: "x", command: { config } }), config).toBe(config === "Broad gate" ? "true" : null);
    expect(checkCommandOf(configOf({ "Broad gate": " " }), BROAD)).toBeNull();
    expect(checkCommandOf(null, LINT)).toBeNull();
    expect(checkCommandOf("{ not json", BROAD)).toBeNull();
  });

  it("reads the command of every check of the list before it gives any, and names the first check whose command is missing and its key, whichever check is owed; for the broad gate in the words a run of it alone has said (acceptance row 4 of #768)", () => {
    expect(commandsOf(configOf(), [LINT, BROAD])).toEqual(new Map([["lint", "true"], ["broad gate", "true"]]));
    const noLint = configOf({ "Heavy commands": { test: "pnpm test" } });
    // The broad gate stands first and is the check owed, and the step still stops on `lint`'s missing command.
    expect(() => commandsOf(noLint, [BROAD, LINT])).toThrow(`the worktree's config.json names no command under "lint" of "Heavy commands", which the check lint of the inspector module runs`);
    expect(() => commandsOf(configOf({ "Heavy commands": { lint: "" } }), [LINT, BROAD])).toThrow(`the worktree's config.json names no command under "lint" of "Heavy commands", which the check lint of the inspector module runs`);
    expect(() => commandsOf(configOf({ "Broad gate": "" }), [LINT, BROAD])).toThrow(`the worktree's config.json names no command under "Broad gate"`);
    expect(() => commandsOf(configOf({ "Broad gate": "" }), [LINT, BROAD])).not.toThrow("which the check");
  });

  it("reads a check's input from its entry of `Check inputs`, as the broad gate's is read, and every path outside the work item's directory where no entry stands or it does not read", () => {
    expect(checkInputOf(configOf(), DIRECTORY, LINT)).toEqual({ pathspecs: ["src/"], unread: null });
    expect(checkInputOf(configOf(), DIRECTORY, BROAD)).toEqual({ pathspecs: ["feature.txt"], unread: null });
    const none = checkInputOf(configOf({ "Check inputs": { "Broad gate": ["feature.txt"] } }), DIRECTORY, LINT);
    expect([none.unread, none.pathspecs.some((spec) => spec.includes(DIRECTORY))]).toEqual([null, true]);
    const unread = checkInputOf(configOf({ "Check inputs": { lint: "src/" } }), DIRECTORY, LINT);
    expect(unread.unread).toBe("`lint` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone");
    expect(configPathOf(DIRECTORY)).toBe("agentory/config.json");
  });
});
