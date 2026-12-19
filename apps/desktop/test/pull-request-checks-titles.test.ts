// layer: process
// The titles by which the daemon reads the commit status `inspection` as
// neutral (`src/daemon/pull-request-checks.ts#NEUTRAL_TITLES`), held to the
// check that posts them (`pr-check/skills/code-review/scripts/chain_check.py`):
// Python's own parser lists the title of every `Outcome` the check builds with
// the conclusion `NEUTRAL`, and every other title constant the check names, so
// the daemon's spelling and the check's cannot part (`frame/design.md` H3 of
// #1640). Each title is read as a person's daemon reads it, through
// `github.ts#viewPullRequest` against a stand-in `gh` that prints the rollup in
// the shape `gh pr view` prints it, with no description, and the head's
// statuses in the shape GitHub's REST answer gives them.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { viewPullRequest } from "../src/daemon/github";
import { ownPath } from "./own-repository";
import { standIn } from "./stand-ins";

const CHAIN_CHECK = ownPath("pr-check/skills/code-review/scripts/chain_check.py", __filename);

/**
 * Prints, as JSON, the titles of the check's results that conclude `NEUTRAL`:
 * each constant named `*_TITLE` that the third argument of an
 * `Outcome(exit, NEUTRAL, title)` names; every other such constant; and how
 * many times the check reads `NEUTRAL` anywhere but in such a call and as a
 * key of `STATES`, which would be a neutral result this list does not reach.
 */
const SCRIPT = [
  "import ast, json, sys",
  "tree = ast.parse(open(sys.argv[1], encoding='utf-8').read())",
  "consts = {}",
  "for node in tree.body:",
  "    if isinstance(node, ast.Assign) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str):",
  "        for target in node.targets:",
  "            if isinstance(target, ast.Name) and target.id.endswith('_TITLE'):",
  "                consts[target.id] = node.value.value",
  "placed, neutral = set(), set()",
  "for node in ast.walk(tree):",
  "    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == 'Outcome' and len(node.args) == 3 and isinstance(node.args[1], ast.Name) and node.args[1].id == 'NEUTRAL':",
  "        placed.add(id(node.args[1]))",
  "        neutral.update(consts[name.id] for name in ast.walk(node.args[2]) if isinstance(name, ast.Name) and name.id in consts)",
  "    if isinstance(node, ast.Assign) and any(isinstance(target, ast.Name) and target.id == 'STATES' for target in node.targets) and isinstance(node.value, ast.Dict):",
  "        placed.update(id(key) for key in node.value.keys)",
  "loose = sum(1 for node in ast.walk(tree) if isinstance(node, ast.Name) and node.id == 'NEUTRAL' and isinstance(node.ctx, ast.Load) and id(node) not in placed)",
  "json.dump({'neutral': sorted(neutral), 'others': sorted(set(consts.values()) - neutral), 'loose': loose}, sys.stdout)",
].join("\n");

/** What `SCRIPT` prints of the check in the tree. */
function checkTitles(): { neutral: string[]; others: string[]; loose: number } {
  const ran = spawnSync("python3", ["-B", "-I", "-c", SCRIPT, CHAIN_CHECK], { encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  expect(ran.status, ran.stderr).toBe(0);
  return JSON.parse(ran.stdout) as { neutral: string[]; others: string[]; loose: number };
}

const FOLDER = mkdtempSync(join(tmpdir(), "owlery-titles-"));
afterAll(() => rmSync(FOLDER, { recursive: true, force: true }));

/** The commit status `inspection` as `gh pr view`'s `statusCheckRollup` prints it, in the state `SUCCESS`, with no description. */
const STATUS = { __typename: "StatusContext", context: "inspection", state: "SUCCESS", startedAt: "2026-12-20T10:00:00Z", targetUrl: "https://github.com/owner/project/actions/runs/7" };

/** The pull request as a stand-in `gh` gives it whose head's statuses hold the status `inspection` with the description given: `gh pr view` prints `STATUS`, and `gh api` the combined statuses. */
function viewed(description: string): ReturnType<typeof viewPullRequest> {
  writeFileSync(join(FOLDER, "view.json"), JSON.stringify({ number: 3, url: "https://github.com/owner/project/pull/3", state: "OPEN", isDraft: false, headRefOid: "c".repeat(40), baseRefName: "release/x", mergedAt: null, statusCheckRollup: [STATUS] }));
  writeFileSync(join(FOLDER, "status.json"), JSON.stringify({ state: "success", statuses: [{ context: "inspection", state: "success", description, target_url: STATUS.targetUrl }] }));
  const gh = standIn(join(FOLDER, "gh"), `if [ "$1" = api ]; then cat '${join(FOLDER, "status.json")}'; exit 0; fi\ncat '${join(FOLDER, "view.json")}'`);
  return viewPullRequest({ gh: [gh], env: { PATH: process.env.PATH ?? "/usr/bin:/bin" }, cwd: FOLDER, limitMs: 10_000 }, "https://github.com/owner/project/pull/3");
}

describe("the titles of the check's results that judged nothing, as the daemon reads the status inspection", () => {
  it("reads the status inspection posted in the state success with the title of each result the check concludes neutral as neutral, and with each other title the check names as passed, from the description it reads from the head's statuses (A4, H3 of #1640)", async () => {
    const { neutral, others, loose } = checkTitles();
    expect(loose, "a read of NEUTRAL outside an Outcome and STATES").toBe(0);
    expect(neutral.length).toBeGreaterThan(0);
    expect(others.length).toBeGreaterThan(0);
    for (const title of neutral) {
      const read = await viewed(title);
      expect([read.inspectionCheck?.state, read.list[0]?.state, read.inspected], title).toEqual(["neutral", "neutral", false]);
    }
    for (const title of others) {
      const read = await viewed(title);
      expect([read.inspectionCheck?.state, read.list[0]?.state, read.inspected], title).toEqual(["passed", "passed", true]);
    }
  });
});
