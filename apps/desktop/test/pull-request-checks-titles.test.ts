// layer: process
// The titles by which the daemon reads the commit status `inspection` as
// neutral (`src/daemon/pull-request-checks.ts#NEUTRAL_TITLES`), held to the
// check that posts them (`pr-check/skills/code-review/scripts/chain_check.py`):
// Python's own parser lists the title of every `Outcome` the check builds with
// the conclusion `NEUTRAL`, and every other title constant the check names, so
// the daemon's spelling and the check's cannot part (`frame/design.md` H3 of
// #1640).
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { checksOf, inspectedIn, inspectionCheckIn } from "../src/daemon/pull-request-checks";
import { ownPath } from "./own-repository";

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

/** The commit status `inspection` as `gh pr view`'s `statusCheckRollup` gives it, in the state `SUCCESS` with the description given. */
const status = (description: string) => ({ __typename: "StatusContext", context: "inspection", state: "SUCCESS", description, targetUrl: "https://github.com/owner/project/actions/runs/7" });

describe("the titles of the check's results that judged nothing, as the daemon reads the status inspection", () => {
  it("reads the status inspection posted in the state success with the title of each result the check concludes neutral as neutral, and with each other title the check names as passed (A4, H3 of #1640)", () => {
    const { neutral, others, loose } = checkTitles();
    expect(loose, "a read of NEUTRAL outside an Outcome and STATES").toBe(0);
    expect(neutral.length).toBeGreaterThan(0);
    expect(others.length).toBeGreaterThan(0);
    for (const title of neutral) {
      expect(inspectionCheckIn([status(title)])?.state, title).toBe("neutral");
      expect(checksOf([status(title)], new Map()).list[0]?.state, title).toBe("neutral");
      expect(inspectedIn([status(title)]), title).toBe(false);
    }
    for (const title of others) {
      expect(inspectionCheckIn([status(title)])?.state, title).toBe("passed");
      expect(inspectedIn([status(title)]), title).toBe(true);
    }
  });
});
