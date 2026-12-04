// layer: process
// The checks of a work item's inspector module at a commit
// (`src/daemon/gate-checks.ts`): which checks the module names, each check's
// command and input as `config.json` holds them, which check the gate's step
// owes (`src/daemon/chain/step.ts#checkOwed`), whether each check's newest
// passed run holds at the head as the chain's standing reads it
// (`src/daemon/chain/standing.ts#standingOf`), and the values of a check the
// branch changed since the commit it last shared with its base. The cases of
// the judgment are values; the others read the commits of a temporary
// repository with git, and no case runs a check's command.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkChanges, checkCommandOf, checkInputOf, checksAt, commandsOf, configPathOf } from "../src/daemon/gate-checks";
import { gateText } from "../src/daemon/inspection-records";
import { standingOf } from "../src/daemon/chain/standing";
import { type CheckStanding, checkOwed } from "../src/daemon/chain/step";
import type { Check } from "../src/daemon/workflow";
import { MARKER } from "../src/shared/protocol-repository";
import { BUNDLE } from "./chain-command-run";
import { type Cleanups, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const NAME = "1796342847-two-checks";
const DIRECTORY = `agentory/threads/${NAME}`;
const GATE = `${DIRECTORY}/trail/gate.md`;
const BROAD: Check = { name: "broad gate", command: { config: "Broad gate" } };
const LINT: Check = { name: "lint", command: { config: "lint" } };

/** The repository's module `m`, whose checks are `checks`, on the bundle's inspector, with no document of its own. */
const moduleOf = (checks: unknown): object => ({ inspector: "m", checks, stage: { role: "inspector", agent: "agents/inspector.md", documents: [], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md" });

/** The config.json of these cases: the broad gate's command and `lint`'s, the broad gate's input `feature.txt` and `lint`'s `src/`, the workflow `mine`, and `more`'s keys besides. */
const configOf = (more: object = {}): string => `${JSON.stringify({ "Broad gate": "true", "Heavy commands": { lint: "true" }, "Check inputs": { "Broad gate": ["feature.txt"], lint: ["src/"] }, Workflow: "mine", ...more }, null, 2)}\n`;

/**
 * A repository whose `main` holds the records root, the workflow `mine`,
 * the Owl Chain's naming the module `m` with the checks `checks`, `lint`
 * and the broad gate where none are given, and the config of `configOf`;
 * and the branch `feat/two`, which adds `feature.txt` and `src/a.ts`. It
 * gives the repository, the work item's directory in it, and the commits.
 */
function twoChecks(checks: unknown = [LINT, BROAD]) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const { repo } = made;
  write(repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
  write(repo, "agentory/config.json", configOf());
  const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
  write(repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
  write(repo, "agentory/inspectors/m.json", JSON.stringify(moduleOf(checks)));
  const main = commitAll(repo, "chore: add the place for work records and the module m");
  git(repo, "checkout", "--quiet", "-b", "feat/two");
  write(repo, "feature.txt", "A greeting\n");
  write(repo, "src/a.ts", "export const a = 1;\n");
  write(repo, `${DIRECTORY}/routing.md`, "# Routing\n");
  const built = commitAll(repo, "feat: greet");
  return { repo, directory: join(repo, DIRECTORY), main, built };
}

/** Commits a passed run of the check `check`, null for the broad gate, on the head against `base`, below the runs the head's gate record holds. */
function recordRun(repo: string, check: string | null, base: string): string {
  const at = head(repo);
  const before = existsSync(join(repo, GATE)) ? readFileSync(join(repo, GATE), "utf8") : null;
  write(repo, GATE, gateText(before, NAME, { head: at, base, check }));
  commitAll(repo, `chore: record ${check ?? "the broad gate"}'s run`);
  return at;
}

/** The checks' part of the chain's standing at the repository's head. */
async function checksStanding(repo: string, directory: string) {
  const { checks, beyond, gateCommit, sinceGate, droppedSinceGate } = await standingOf(repo, directory, head(repo), "main", "head");
  return { checks, beyond, gateCommit, owed: checkOwed({ checks, beyond, gateCommit, sinceGate, droppedSinceGate, directory: DIRECTORY }) };
}

describe("which check the gate's step owes", () => {
  const broadHolds = { gateCommit: "a".repeat(40), sinceGate: [], droppedSinceGate: [], directory: DIRECTORY };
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

describe("the checks of the module a work item runs at a commit", { timeout: 30_000 }, () => {
  it("gives the repository's module's checks in its order, the broad gate's alone under the Owl Chain, and the broad gate's alone where the module does not read, whose step then refuses with the module's sentence (H1 of #768)", async () => {
    const { repo, directory, built } = twoChecks();
    expect(await checksAt(repo, directory, built)).toEqual([LINT, BROAD]);
    write(repo, "agentory/config.json", configOf({ Workflow: "owl-chain" }));
    expect(await checksAt(repo, directory, commitAll(repo, "chore: run the Owl Chain"))).toEqual([BROAD]);
    // The Owl Chain's module is the bundle's, so a file of the repository at its path names no check.
    write(repo, "agentory/inspectors/owl-chain.json", JSON.stringify({ ...moduleOf([LINT, BROAD]), inspector: "owl-chain" }));
    expect(await checksAt(repo, directory, commitAll(repo, "chore: a file at the Owl Chain's module's path"))).toEqual([BROAD]);
    write(repo, "agentory/config.json", configOf());
    write(repo, "agentory/inspectors/m.json", JSON.stringify(moduleOf([LINT])));
    expect(await checksAt(repo, directory, commitAll(repo, "chore: drop the broad gate from m"))).toEqual([BROAD]);
    write(repo, "agentory/inspectors/m.json", "{ not json");
    expect(await checksAt(repo, directory, commitAll(repo, "chore: break m"))).toEqual([BROAD]);
    write(repo, "agentory/config.json", configOf({ Workflow: "gone" }));
    expect(await checksAt(repo, directory, commitAll(repo, "chore: name a workflow with no file"))).toEqual([BROAD]);
  });
});

describe("whether each check's newest run holds at the head", { timeout: 60_000 }, () => {
  it("holds each check by its own newest run and its own input: a change of `lint`'s input alone owes `lint` alone, a change of both inputs owes both, `lint` first, and a change of a closing record alone owes neither (acceptance row 6 of #768)", async () => {
    const { repo, directory, main } = twoChecks();
    expect(await checksStanding(repo, directory)).toEqual({ checks: [LINT, BROAD], beyond: [{ name: "lint", commit: null, holds: false, inputUnread: null }], gateCommit: null, owed: "lint" });
    const linted = recordRun(repo, "lint", main);
    // The broad gate's newest run is the newest block with no `check:` line, and `lint`'s block is no run of it.
    expect(await checksStanding(repo, directory)).toEqual({ checks: [LINT, BROAD], beyond: [{ name: "lint", commit: linted, holds: true, inputUnread: null }], gateCommit: null, owed: "broad gate" });
    const gated = recordRun(repo, null, main);
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ name: "lint", commit: linted, holds: true }], gateCommit: gated, owed: null });

    write(repo, "src/a.ts", "export const a = 2;\n");
    commitAll(repo, "fix: change a");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false }], owed: "lint" });
    recordRun(repo, "lint", main);
    expect((await checksStanding(repo, directory)).owed).toBeNull();

    write(repo, "src/a.ts", "export const a = 3;\n");
    write(repo, "feature.txt", "A greeting, twice\n");
    commitAll(repo, "fix: change both");
    expect((await checksStanding(repo, directory)).owed).toBe("lint");
    recordRun(repo, "lint", main);
    expect((await checksStanding(repo, directory)).owed).toBe("broad gate");
    recordRun(repo, null, main);
    expect((await checksStanding(repo, directory)).owed).toBeNull();

    write(repo, `${DIRECTORY}/inspection.md`, "# Inspection\n");
    commitAll(repo, "chore: a closing record");
    expect((await checksStanding(repo, directory)).owed).toBeNull();

    // A change of `lint`'s input that a later commit takes back still owes `lint`, as the pull request check walks the branch's own commits.
    write(repo, "src/a.ts", "export const a = 4;\n");
    commitAll(repo, "fix: change a");
    write(repo, "src/a.ts", "export const a = 3;\n");
    commitAll(repo, "fix: take the change of a back");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false }], owed: "lint" });
    recordRun(repo, "lint", main);

    // config.json holds every check's command and input, so a change of it owes each check.
    write(repo, "agentory/config.json", configOf({ "Heavy commands": { lint: "eslint ." } }));
    commitAll(repo, "chore: change lint's command");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false }], owed: "lint" });
  });

  it("owes `lint` where a merge of the base left the head without the base's content at a path of its input, and the broad gate too where its input changed by that merge alone", async () => {
    const { repo, directory, main } = twoChecks();
    recordRun(repo, "lint", main);
    recordRun(repo, null, main);
    git(repo, "checkout", "--quiet", "main");
    write(repo, "src/b.ts", "export const b = 1;\n");
    commitAll(repo, "feat: b on the base");
    git(repo, "checkout", "--quiet", "feat/two");
    // The merge keeps the branch's tree, so the head lacks the base's `src/b.ts`.
    git(repo, "merge", "--quiet", "--no-edit", "-s", "ours", "main");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false }], owed: "lint" });
  });

  it("holds a check whose input selects the work item's directory where only a closing record changed after its run, the gate's record its run wrote among them", async () => {
    const { repo, directory, main } = twoChecks();
    write(repo, "agentory/config.json", configOf({ "Check inputs": { "Broad gate": ["feature.txt"], lint: ["."] } }));
    commitAll(repo, "chore: lint reads every path");
    recordRun(repo, "lint", main);
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: true }], owed: "broad gate" });
    write(repo, `${DIRECTORY}/routing.md`, "# Routing, again\n");
    commitAll(repo, "chore: change the routing");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false }], owed: "lint" });
  });

  it("names why it did not read a check's input, and reads every path outside the work item's directory as its input", async () => {
    const { repo, directory, main } = twoChecks();
    write(repo, "agentory/config.json", configOf({ "Check inputs": { "Broad gate": ["feature.txt"], lint: ":(bad)src/" } }));
    commitAll(repo, "chore: a declaration that does not read");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ commit: null, holds: false, inputUnread: "`lint` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone" }], owed: "lint" });
    recordRun(repo, "lint", main);
    write(repo, "README.md", "a repository, read again\n");
    commitAll(repo, "docs: a path outside src/");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ holds: false, inputUnread: "`lint` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone" }], owed: "lint" });
  });
});

describe("what the branch changed of its checks' commands and inputs", { timeout: 30_000 }, () => {
  it("names each value of config.json a check runs or reads that the target holds differently from the commit it last shared with the base, the check, the key and both values, a key one commit lacks among them, and none where nothing differs (H5 of #768)", async () => {
    const { repo, built } = twoChecks();
    expect(await checkChanges(repo, "agentory/config.json", built, "main", [LINT, BROAD])).toEqual([]);
    write(repo, "agentory/config.json", configOf({ "Broad gate": "pnpm test --bail", "Heavy commands": { lint: "true", other: "x" }, "Check inputs": { "Broad gate": ["feature.txt"], lint: ["src/", "lib/"] } }));
    const changed = commitAll(repo, "chore: weaken the checks");
    expect(await checkChanges(repo, "agentory/config.json", changed, "main", [LINT, BROAD])).toEqual([
      { check: "lint", key: "`lint` of `Check inputs`", before: '["src/"]', after: '["src/","lib/"]' },
      { check: "broad gate", key: "`Broad gate`", before: '"true"', after: '"pnpm test --bail"' },
    ]);
    write(repo, "agentory/config.json", configOf({ "Heavy commands": {}, "Check inputs": { "Broad gate": ["feature.txt"] } }));
    const dropped = commitAll(repo, "chore: drop lint's command and input");
    expect(await checkChanges(repo, "agentory/config.json", dropped, "main", [LINT, BROAD])).toEqual([
      { check: "lint", key: "`lint` of `Heavy commands`", before: '"true"', after: null },
      { check: "lint", key: "`lint` of `Check inputs`", before: '["src/"]', after: null },
    ]);
    // A merge of the base that brings the change moves the commit the two last shared, so the branch changed nothing.
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--no-edit", "feat/two");
    expect(await checkChanges(repo, "agentory/config.json", head(repo), "main", [LINT, BROAD])).toEqual([]);
    // A target that shares no commit with the base has no commit to compare with.
    git(repo, "checkout", "--quiet", "--orphan", "lone");
    write(repo, "agentory/config.json", configOf({ "Broad gate": "false" }));
    expect(await checkChanges(repo, "agentory/config.json", commitAll(repo, "chore: a history of its own"), "main", [LINT, BROAD])).toEqual([]);
  });
});
