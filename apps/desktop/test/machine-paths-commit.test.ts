// layer: process
// A chain in a pane whose every record names the person's home and the
// worktree, run through the chain command in a scratch repository under a
// made-up home and read from git (#2163, S26, S27): no record of the head names
// either, the findings keep their places, and the inspection binds the commit
// it judged. The same for a chain of the daemon stands in
// `chain-machine-paths.test.ts`, each reader of a record in
// `machine-paths-readers.test.ts`, and the rule of a text in
// `machine-paths.test.ts`.
import { basename, join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { writeRecord } from "../src/daemon/decision-record";
import { readDecisionRecord, withDecision, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { workItemInspection } from "../src/daemon/inspection-state";
import { readRoundRecord } from "../src/daemon/round-record";
import { commitPaths } from "../src/daemon/worktree-stands";
import { DIRECTORY, cleanups, read, recordOf } from "./chain-command-cases";
import { BRANCH, commandOn } from "./chain-command-run";
import { clean, closesBlock, commitFix, givenInspection, givenRound, leavesBlock, roundRecord, runSection } from "./chain-roles";
import { commitAll, head, status, write } from "./chain-work-item";
import { git } from "./repositories";

const HOME = "/Users/ada.b";
/** A closing memo with no row, whose grounds name the home given. */
const memoIn = (home: string): string => `# Closing memo: greet\n\n\`\`\`aicd\nunverified: none\ngrounds: Every run was taken, and its log stands in ${home}/log.\n\`\`\`\n`;
beforeEach(() => {
  vi.stubEnv("HOME", HOME);
});
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  vi.unstubAllEnvs();
});

it("names neither the home nor the worktree in any record the chain command commits, and an inspection of them binds the head", async () => {
  const on = await commandOn(cleanups, { env: { HOME } });
  const at = (commit: string, path: string): string => git(on.repo, "show", `${commit}:${path}`);
  await on.said(["start"]);
  const first = givenRound(read((await on.said(["owed"])).prompt));
  const found = roundRecord(first.heading, first.target, [1]).replaceAll("`feature.txt:1`", `\`${on.repo}/feature.txt:1\``);
  await on.said(["round", on.answer("round-1.md", `${found}\nRead with ${HOME}/.tool.\n`)]);
  expect(at("HEAD", recordOf(1))).toContain("location: `feature.txt:1`\n");
  await on.said(["owed"]);
  // The session keeps a record of its own in a commit, and leaves the closing memo to Owlery's.
  write(on.repo, `${DIRECTORY}/evidence/run.txt`, `${HOME}/.tool ran in ${on.repo}\n`);
  git(on.repo, "add", "--", DIRECTORY);
  git(on.repo, "commit", "--quiet", "-m", "docs: keep the run");
  write(on.repo, `${DIRECTORY}/gaps.md`, memoIn(HOME));
  const pass = `${closesBlock(1, `fixed ${commitFix(on.repo)}`).replace("The greeting", `The greeting of ${on.repo}/feature.txt`)}\n${leavesBlock("Publish the page.", `\`cp ${on.repo}/page.md ${HOME}/out\``, "It leaves the machine.")}`;
  await on.said(["fix-pass", on.answer("pass.md", pass), "--by", "the session"]);
  const second = givenRound(read((await on.said(["owed"])).prompt));
  await on.said(["round", on.answer("round-2.md", `${clean(second).trimEnd()}\n\n## Confirmations\n\n\`\`\`aicd\nconfirms: round-1#1\n\`\`\`\nRead at \`${on.repo}/feature.txt:1\`.\n`)]);
  const inspected = head(on.repo);
  await on.said(["gate"]);
  const section = runSection(givenInspection(read((await on.said(["owed"])).prompt))).replaceAll("`feature.txt:1`", `\`${on.repo}/feature.txt:1\``);
  await on.said(["inspect", on.answer("inspection.md", section), "--inspected-by", "agent-inspector", "--model", "owl-large"]);

  // Every record, as the system's git holds it at the head.
  const records = git(on.repo, "ls-tree", "-r", "--name-only", "HEAD", "--", DIRECTORY).trim().split("\n");
  expect(records.map((path) => path.slice(DIRECTORY.length + 1))).toEqual(["decisions.md", "evidence/run.txt", "gaps.md", "inspection.md", "routing.md", "trail/gate.md", "trail/rounds/round-1.md", "trail/rounds/round-2.md"]);
  expect(records.filter((path) => [HOME, on.repo].some((folder) => at("HEAD", path).includes(folder)))).toEqual([]);
  expect([at("HEAD", `${DIRECTORY}/evidence/run.txt`), at("HEAD", `${DIRECTORY}/gaps.md`)]).toEqual(["~/.tool ran in .\n", memoIn("~")]);
  expect(readRoundRecord(at("HEAD", recordOf(1)))).toMatchObject({ refusals: [], findings: [{ places: [{ path: "feature.txt", lines: "1" }], close: { verdict: "fixed", answer: "The greeting of feature.txt ends with a full stop." } }] });
  expect(readDecisionRecord(at("HEAD", `${DIRECTORY}/decisions.md`)).steps[0]?.how).toBe("`cp page.md ~/out`");
  expect(await on.said(["owed"])).toMatchObject({ step: "cleared", commit: inspected });
  expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toEqual({ state: "cleared", commit: inspected, why: null });
  expect(status(on.repo)).toEqual([]);
});

it("keeps an inspection standing where a step of a record an earlier build committed, which names the home, is marked taken: the commit changes no line but the mark's", async () => {
  const on = await commandOn(cleanups, { env: { HOME } });
  const decisions = `${DIRECTORY}/decisions.md`;
  await on.said(["start"]);
  write(on.repo, decisions, withStep(withDecision("", { kind: "chosen", decided: `Read ${HOME}/notes.md.`, grounds: "It says so.", by: "crafter" }), { does: "Publish the page.", how: `\`cp page.md ${HOME}/out\``, grounds: "It leaves the machine.", by: "crafter" }));
  commitAll(on.repo, "chore: record a decision of an earlier build");
  const given = givenRound(read((await on.said(["owed"])).prompt));
  await on.said(["round", on.answer("round-1.md", clean(given))]);
  await on.said(["gate"]);
  await on.said(["inspect", on.answer("inspection.md", runSection(givenInspection(read((await on.said(["owed"])).prompt)))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
  const before = git(on.repo, "show", `HEAD:${decisions}`);
  expect(before).toContain(HOME);
  writeRecord(on.repo, join(on.repo, DIRECTORY), (text) => withStepTaken(text, 2));
  await commitPaths(on.repo, BRANCH, [decisions], "chore: record the person's word on a decision, a question or a step", [`AICD-Routing: ${basename(DIRECTORY)}`]);
  expect(git(on.repo, "show", `HEAD:${decisions}`)).toBe(before.replace("state: left", "state: taken"));
  expect(await workItemInspection({ worktree: on.repo, branch: BRANCH, baseBranch: "main", baseCommit: on.main }, head(on.repo))).toMatchObject({ state: "cleared" });
});
