// layer: process
// The result of the job `check` of `.github/workflows/check.yml` (H2 of issue
// #1334): the case runs the step of the job as the tree's file holds it,
// under a shell, for each combination of the results it reads, so it starts a
// process and stands in a file of its own, apart from the cases of the
// workflow's text, which start none.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { jobOf, stepOf } from "./check-workflow-reader";

describe("the result of the job check (issue #1334)", () => {
  it("the job check succeeds for exactly the combinations of changes, decision, base, unit and app that H2 lists, and its line names each of them where it fails", () => {
    const step = stepOf(jobOf("check"), "every job the change needs succeeded");
    const run = (changes: string, decision: string, base: string, unit: string, app: string): { status: number | null; out: string } => {
      const done = spawnSync("bash", ["-c", step.run ?? ""], { encoding: "utf8", env: { PATH: process.env.PATH ?? "", CHANGES: changes, DECISION: decision, BASE: base, UNIT: unit, APP: app } });
      return { status: done.status, out: done.stdout };
    };
    expect(Object.keys(step.values).filter((key) => key.startsWith("env.")).sort()).toEqual(["env.APP", "env.BASE", "env.CHANGES", "env.DECISION", "env.UNIT"]);
    const results = ["success", "failure", "cancelled", "skipped"];
    const passing = new Set([
      "success documents main skipped skipped",
      "success documents release/v0.9.0 skipped skipped",
      "success suite main success success",
      "success suite release/v0.9.0 skipped skipped",
    ]);
    const seen: string[] = [];
    for (const changes of results) {
      for (const decision of ["documents", "suite", ""]) {
        for (const base of ["main", "release/v0.9.0"]) {
          for (const unit of results) {
            for (const app of results) {
              const key = [changes, decision, base, unit, app].join(" ");
              const done = run(changes, decision, base, unit, app);
              if (done.status === 0) seen.push(key);
            }
          }
        }
      }
    }
    expect(new Set(seen)).toEqual(passing);
    const failed = spawnSync("bash", ["-c", step.run ?? ""], { encoding: "utf8", env: { PATH: process.env.PATH ?? "", CHANGES: "success", DECISION: "suite", BASE: "main", UNIT: "skipped", APP: "success" } });
    expect(failed.status).toBe(1);
    expect(failed.stdout).toContain("changes: success, its decision: suite, its base: main, unit: skipped, app: success.");
  });
});
