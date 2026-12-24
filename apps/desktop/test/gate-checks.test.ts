// layer: process
// The checks of a work item's inspector module at a commit
// (`src/daemon/gate-checks.ts`): which checks the module names, each check's
// command and input as `config.json` holds them, which check the gate's step
// owes (`src/daemon/chain/step.ts#checkOwed`), whether each check's newest
// passed run holds at the head as the chain's standing reads it
// (`src/daemon/chain/standing.ts#standingOf`), and the values of a check the
// branch changed since the commit it last shared with its base. Each case
// reads the commits of a temporary repository with git, and no case runs a
// check's command. The cases of which check the step owes and of a check's
// command and input, which are values, stand in
// `apps/desktop/test/gate-checks-values.test.ts`.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkChanges, checksAt } from "../src/daemon/gate-checks";
import { failureRecordText } from "../src/daemon/gate-failure-record";
import { gateText } from "../src/daemon/inspection-records";
import { standingOf } from "../src/daemon/chain/standing";
import { checkOwed } from "../src/daemon/chain/step";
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
  const { checks, beyond, testRunner, gateCommit, sinceGate, droppedSinceGate } = await standingOf(repo, directory, head(repo), "main", "head");
  return { checks, beyond, gateCommit, owed: checkOwed({ checks, beyond, testRunner, gateCommit, sinceGate, droppedSinceGate, directory: DIRECTORY }) };
}

describe("the checks of the module a work item runs at a commit", () => {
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

describe("whether each check's newest run holds at the head", () => {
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

  it("holds each check, the broad gate and a failure record of a check where a merge brought a path of their inputs that the base's own commits changed and took back", async () => {
    const { repo, directory, main } = twoChecks();
    const failedOn = recordRun(repo, "lint", main);
    recordRun(repo, null, main);
    write(repo, `${DIRECTORY}/trail/gate-failures/failure-1.md`, failureRecordText({ workItem: NAME, number: 1, check: "lint", head: failedOn, exit: 1 }));
    commitAll(repo, "chore: record failure 1 of a check");
    git(repo, "checkout", "--quiet", "main");
    write(repo, "src/b.ts", "export const b = 1;\n");
    write(repo, "feature.txt", "Another greeting\n");
    commitAll(repo, "feat: b on the base");
    git(repo, "rm", "--quiet", "src/b.ts", "feature.txt");
    commitAll(repo, "revert: b on the base");
    git(repo, "checkout", "--quiet", "feat/two");
    git(repo, "merge", "--quiet", "--no-edit", "main");
    expect(await checksStanding(repo, directory)).toMatchObject({ beyond: [{ name: "lint", holds: true }], owed: null });
    const { sinceGate, failures } = await standingOf(repo, directory, head(repo), "main", "head");
    expect([sinceGate, failures.map(({ holds }) => holds)]).toEqual([[], [true]]);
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

describe("what the branch changed of its checks' commands and inputs", () => {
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
