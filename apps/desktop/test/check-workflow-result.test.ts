// layer: process
// The result of the job `check` of `.github/workflows/check.yml` (H2 of issue
// #1334, and S10 to S13, S16 and S18 of #1651): the case runs the step of the job as the tree's file holds it,
// under a shell, for each combination of the results it reads, so it starts a
// process and stands in a file of its own, apart from the cases of the
// workflow's text, which start none.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { jobOf, stepOf } from "./check-workflow-reader";

describe("the result of the job check (issue #1334)", () => {
  it("the job check succeeds for exactly the combinations of changes, decision, base, unit, app, reading and the work item listed here, a skipped reading among them only where a work item is named or the change is of documents, and its line names each of them where it fails", () => {
    const step = stepOf(jobOf("check"), "every job the change needs succeeded");
    // A shell whose input is a socket, as Node hands it one, reads the `~/.bashrc` of whoever runs the suite, and GitHub's runner has one that prints an error: `--norc` keeps it out.
    // Every combination goes through one shell, which runs the step's text in a subshell for each, so the case starts one process and not one for each.
    const script = `while IFS=, read -r CHANGES DECISION BASE UNIT APP READING WORK_ITEM; do ( set -e\n${step.run ?? ""} ) > /dev/null && echo "$CHANGES $DECISION $BASE $UNIT $APP $READING $WORK_ITEM"; done; true`;
    expect(Object.keys(step.values).filter((key) => key.startsWith("env.")).sort()).toEqual(["env.APP", "env.BASE", "env.CHANGES", "env.DECISION", "env.READING", "env.UNIT", "env.WORK_ITEM"]);
    const results = ["success", "failure", "cancelled", "skipped"];
    const over = (lists: string[][]): string[][] => lists.reduce<string[][]>((made, list) => made.flatMap((one) => list.map((value) => [...one, value])), [[]]);
    const combinations = over([results, ["documents", "suite", ""], ["main", "release/next"], results, results, results, ["named", "none", ""]]);
    const passing = over([["success documents"], ["main", "release/next"], ["skipped skipped skipped"], ["named", "none", ""]])
      .concat(over([["success suite main success success skipped"], ["named", "none", ""]]))
      .concat(over([["success suite release/next"], ["skipped skipped skipped named", "skipped skipped success named", "skipped skipped success none", "skipped skipped success "]]))
      .map((words) => words.join(" "));
    const ran = spawnSync("bash", ["--norc", "-c", script], { encoding: "utf8", input: combinations.map((words) => `${words.join(",")}\n`).join(""), env: { PATH: process.env.PATH ?? "" } });
    expect([ran.status, ran.stderr]).toEqual([0, ""]);
    expect(ran.stdout.split("\n").filter((line) => line !== "").sort()).toEqual([...passing].sort());
    const failed = spawnSync("bash", ["--norc", "-c", step.run ?? ""], { encoding: "utf8", env: { PATH: process.env.PATH ?? "", CHANGES: "success", DECISION: "suite", BASE: "release/next", UNIT: "skipped", APP: "skipped", READING: "cancelled", WORK_ITEM: "none" } });
    expect(failed.status).toBe(1);
    expect(failed.stdout).toContain("changes: success, its decision: suite, its base: release/next, the work item: none, unit: skipped, app: skipped, reading: cancelled.");
  });
});
