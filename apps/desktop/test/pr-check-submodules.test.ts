// layer: process
// A submodule pointer the branch moved is named by the pull request check as
// Owlery's daemon names it, whatever git's configuration or `.gitmodules`
// says: the option on submodules the check gives each git command
// (`pr-check/lib/gitcmd.py#argv`), by the examples of
// `submodule-pointer-cases.ts`, which `submodule-pointers.test.ts` holds the
// daemon's rule to, and one history whose branch moves the
// pointer after its inspection, read by the check, run as its own process as
// GitHub runs it, and by the daemon's reading of a lapse. What the daemon's
// other reads answer stands in `submodule-pointers.test.ts`.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { check, cleanups, run, runsTheCheck } from "./pr-check-cases";
import { DIRECTORY, lapsedAt } from "./pr-check-lapses";
import { POINTER_EXAMPLES, SETTINGS, SUB, givenOf, checkStartsWith, inspectedPointer, movePointer } from "./submodule-pointer-cases";

const LIBRARY = join(ownPath("pr-check", __filename), "lib");
runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The arguments the check starts git with for each list of `given`, past the keys of git's configuration it holds, which `argv` puts first. */
function checkStarts(given: readonly string[][]): string[][] {
  const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import gitcmd", "held = len(gitcmd.argv())", "json.dump([gitcmd.argv(*args)[held:] for args in json.load(sys.stdin)], sys.stdout)"].join("\n");
  const ran = spawnSync("python3", ["-B", "-I", "-c", script, LIBRARY], { input: JSON.stringify(given), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  expect(ran.status, ran.stderr).toBe(0);
  return JSON.parse(ran.stdout) as string[][];
}

describe("what git is told of submodules (H1)", () => {
  it("is what the examples say of the check: as in the daemon for commits and the index, and otherwise where a command compares with the worktree", () => {
    expect(checkStarts(POINTER_EXAMPLES.map(givenOf))).toEqual(POINTER_EXAMPLES.map(checkStartsWith));
  });
});

describe.each(SETTINGS)("a pointer the branch moved after its inspection, under %s", (setting) => {
  it("lapses the inspection in the daemon, and has the check refuse the ready pull request at the submodule's path, under `--worktree` too (S5, S7)", async () => {
    const made = inspectedPointer(setting);
    expect(await lapsedAt(made)).toEqual([]);
    const before = check(made, "ready", false, false);
    expect(before.exit, before.output).toBe(0);
    const moved = movePointer(made.repo);
    expect(await lapsedAt(made)).toEqual([`${SUB}: head`]);
    for (const args of [[], ["--worktree"]]) {
      const { exit, output } = await run(made, { body: null, args });
      expect(exit, output).toBe(1);
      expect(output).toContain(`${DIRECTORY}/inspection.md:0  the inspection lapsed: \`${SUB}\` changed after the cleared commit \`${made.cleared.slice(0, 7)}\``);
      expect(output).toMatch(new RegExp(`${DIRECTORY}/trail/gate\\.md:0 {2}the newest gate run is behind HEAD: commit ${moved.slice(0, 8)} after it touches \`${SUB}\``, "u"));
    }
  }, 60_000);
});
