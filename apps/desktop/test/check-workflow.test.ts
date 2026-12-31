// layer: logic
// The bound of the install in `.github/workflows/check.yml`: each job that
// runs `pnpm install` runs it in a step named `install` with a
// `timeout-minutes` of its own, under its job's, so a download that stalls
// with its connection open ends the step and not the job (#719). The workflow
// is read by `check-workflow-reader.ts`. The case of the tree asks for the
// jobs `unit`, `app` and `reading` among those that run `pnpm install`, so a change of
// the file's style that hides their steps from the reader fails it. The
// cases of the times records and the deal of the shards (issue #1030) and of
// where the suite runs (issue #1334), and of the job of a pull request that no
// work item names (issue #1651), read the same jobs.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHECK, jobOf, jobsOf, stepOf, type Job } from "./check-workflow-reader";

/** Each job whose steps run `pnpm install`, by its name. */
const installing = (jobs: Job[]): string[] => jobs.filter((job) => job.steps.some((step) => step.run?.includes("pnpm install") === true)).map((job) => job.name);

/** A line for each step that runs `pnpm install` and is not a step named `install` with a timeout of its own under its job's. */
function unbounded(jobs: Job[]): string[] {
  const lines: string[] = [];
  for (const job of jobs) {
    for (const step of job.steps) {
      if (step.run?.includes("pnpm install") !== true) continue;
      if (step.name !== "install") lines.push(`job ${job.name} runs pnpm install in a step named ${JSON.stringify(step.name ?? "")}, not install`);
      else if (step.timeout === undefined) lines.push(`job ${job.name}'s step install has no timeout-minutes of its own`);
      else if (job.timeout === undefined) lines.push(`job ${job.name} has no timeout-minutes for its step install to stand under`);
      else if (step.timeout >= job.timeout) lines.push(`job ${job.name}'s step install has timeout-minutes ${step.timeout}, not under its job's ${job.timeout}`);
    }
  }
  return lines;
}

describe("the install's own bound", () => {
  it("each job of check.yml in the tree that runs pnpm install runs it in a step named install whose timeout-minutes stands under its job's (A17)", () => {
    const jobs = jobsOf(readFileSync(CHECK, "utf8"));
    expect(installing(jobs)).toEqual(expect.arrayContaining(["unit", "app", "reading"]));
    expect(unbounded(jobs)).toEqual([]);
  });

  it("names a step install with no timeout of its own, one at its job's, a job with no timeout, and a pnpm install in a step of another name or of none, and reads a pnpm install in a run block, the key after the block, and no job past the jobs", () => {
    const workflow = [
      "name: check",
      "jobs:",
      "  bounded:",
      "    runs-on: macos-latest",
      "    timeout-minutes: 30",
      "    steps:",
      "      - uses: actions/checkout@v4",
      "      - name: install",
      "        timeout-minutes: 10",
      "        run: pnpm install --frozen-lockfile",
      "  open:",
      "    timeout-minutes: 30",
      "    steps:",
      "      - name: install",
      "        run: pnpm install --frozen-lockfile",
      "  equal:",
      "    timeout-minutes: 30",
      "    steps:",
      "      - name: install",
      "        timeout-minutes: 30",
      "        run: pnpm install",
      "  unjobbed:",
      "    steps:",
      "      - name: install",
      "        timeout-minutes: 10",
      "        run: pnpm install",
      "  renamed:",
      "    timeout-minutes: 30",
      "    steps:",
      "      - name: dependencies",
      "        timeout-minutes: 10",
      "        run: pnpm install",
      "  unnamed:",
      "    timeout-minutes: 30",
      "    steps:",
      "      - run: pnpm install",
      "  block:",
      "    timeout-minutes: 30",
      "    steps:",
      "      - name: install",
      "        run: |",
      "          corepack enable",
      "          pnpm install --frozen-lockfile",
      "        timeout-minutes: 10",
      "defaults:",
      "  run:",
      "    shell: bash",
      "",
    ].join("\n");
    const jobs = jobsOf(workflow);
    expect(jobs.map((job) => job.name)).toEqual(["bounded", "open", "equal", "unjobbed", "renamed", "unnamed", "block"]);
    expect(installing(jobs)).toEqual(["bounded", "open", "equal", "unjobbed", "renamed", "unnamed", "block"]);
    expect(unbounded(jobs)).toEqual([
      "job open's step install has no timeout-minutes of its own",
      "job equal's step install has timeout-minutes 30, not under its job's 30",
      "job unjobbed has no timeout-minutes for its step install to stand under",
      'job renamed runs pnpm install in a step named "dependencies", not install',
      'job unnamed runs pnpm install in a step named "", not install',
    ]);
  });

  it("refuses a timeout that is no whole number of minutes, and a step's line that is no key", () => {
    expect(() => jobsOf("jobs:\n  app:\n    timeout-minutes: ${{ inputs.minutes }}\n")).toThrow("line 3: timeout-minutes is");
    expect(() => jobsOf("jobs:\n  app:\n    steps:\n      - pnpm install\n")).toThrow("line 4 of job app is no key of a step");
  });
});

describe("the times records and the deal of the shards", () => {
  it("each shard of unit and the job app names a times record for its test step, and keeps it as an artifact of the run's attempt whether the step passed or failed (A7)", () => {
    const kept = (jobName: string, stepName: string): unknown => {
      const job = jobOf(jobName);
      const upload = job.steps.find((step) => step.values.uses?.startsWith("actions/upload-artifact@") === true);
      return { record: stepOf(job, stepName).values["env.OWLERY_TEST_TIMES"], if: upload?.values.if, name: upload?.values["with.name"], path: upload?.values["with.path"] };
    };
    const record = "${{ runner.temp }}/test-times.json";
    expect([kept("unit", "the layers before the built app"), kept("app", "the built-app files")]).toEqual([
      { record, if: "always()", name: "test-times-unit-${{ matrix.shard }}-${{ github.run_attempt }}", path: record },
      { record, if: "always()", name: "test-times-app-${{ github.run_attempt }}", path: record },
    ]);
  });

  it("each shard of unit and the job app names a record of each case's, hook's and wait's time for its test step, and keeps it as an artifact of its own for the run's attempt whether the step passed or failed, apart from the times artifact the deal reads (H2 of #1141)", () => {
    const kept = (jobName: string, stepName: string): unknown => {
      const job = jobOf(jobName);
      const uploads = job.steps.filter((step) => step.values.uses?.startsWith("actions/upload-artifact@") === true && step.values["with.name"]?.startsWith("case-times-") === true);
      return {
        record: stepOf(job, stepName).values["env.OWLERY_CASE_TIMES"],
        uploads: uploads.map((upload) => ({ if: upload.values.if, name: upload.values["with.name"], path: upload.values["with.path"], missing: upload.values["with.if-no-files-found"] })),
      };
    };
    const record = "${{ runner.temp }}/case-times.json";
    expect([kept("unit", "the layers before the built app"), kept("app", "the built-app files")]).toEqual([
      { record, uploads: [{ if: "always()", name: "case-times-unit-${{ matrix.shard }}-${{ github.run_attempt }}", path: record, missing: "ignore" }] },
      { record, uploads: [{ if: "always()", name: "case-times-app-${{ github.run_attempt }}", path: record, missing: "ignore" }] },
    ]);
  });

  it("changes deals the files at the matrix's count with read access to the runs' artifacts, a deal that fails or stalls leaves the job to go on, each shard runs the files dealt to it, or vitest's slice at the same count where none were dealt (A8, A9)", () => {
    const [changes, unit] = [jobOf("changes"), jobOf("unit")];
    const shardsOf = (job: Job): number => (job.values["strategy.matrix.shard"] ?? "").replace(/[[\]\s]/g, "").split(",").length;
    const count = shardsOf(unit);
    const deal = changes.steps.find((step) => step.values.id === "deal");
    const test = stepOf(unit, "the layers before the built app");
    expect(count).toBeGreaterThan(1);
    // A deal whose gh stalls ends at its own timeout, under the job's, and a deal that fails or ends there writes no list, so each shard runs vitest's slice.
    expect([deal?.values["continue-on-error"], deal?.values["timeout-minutes"], changes.timeout]).toEqual(["true", "2", 5]);
    expect([changes.values["permissions.contents"], changes.values["permissions.actions"], changes.values["outputs.shards"]]).toEqual(["read", "read", "${{ steps.deal.outputs.shards }}"]);
    expect(deal?.run).toContain(`node apps/desktop/scripts/shards.mjs --deal --count=${count} `);
    expect(test.values["env.SHARDS"]).toBe("${{ needs.changes.outputs.shards }}");
    expect(test.run).toContain("node apps/desktop/scripts/shards.mjs --pick=${{ matrix.shard }} --root=apps/desktop");
    expect(test.run).toContain(`pnpm --filter @owlery/desktop run test:unit --shard=\${{ matrix.shard }}/${count}`);
  });

  it("the job app runs the typecheck before its files, with the memory it needs, and no shard of unit does, since each shard takes nearly all of its limit (#2073)", () => {
    const app = jobOf("app");
    const typecheck = stepOf(app, "typecheck");
    expect(typecheck.run).toBe("pnpm --filter @owlery/desktop run typecheck");
    expect(typecheck.values["env.NODE_OPTIONS"]).toBe("--max-old-space-size=4096");
    expect(app.steps.indexOf(typecheck)).toBeLessThan(app.steps.indexOf(stepOf(app, "the built-app files")));
    expect(jobOf("unit").steps.filter((step) => step.run?.includes("typecheck") === true)).toEqual([]);
  });

  it("the job slowdowns runs after unit and app whatever they gave, where the suite runs, on Linux with read access to the runs' artifacts, installs nothing, downloads this run's records and lists them against earlier runs' into the summary in steps that fail it not, and the job check waits for it not (A15 of #1142)", () => {
    const job = jobOf("slowdowns");
    const download = job.steps.find((step) => step.values.uses?.startsWith("actions/download-artifact@") === true);
    const list = stepOf(job, "what ran slower than usual");
    expect([job.values.needs, job.values.if, job.values["runs-on"], job.values["permissions.contents"], job.values["permissions.actions"], job.timeout]).toEqual(["[changes, unit, app]", "always() && needs.changes.outputs.decision == 'suite' && github.base_ref == 'main'", "ubuntu-latest", "read", "read", 5]);
    expect([download?.values["continue-on-error"], download?.values["with.pattern"], download?.values["with.path"]]).toEqual(["true", '"*-times-*"', "${{ runner.temp }}/this-run"]);
    expect([list.values["continue-on-error"], list.values["timeout-minutes"], list.values["env.GH_TOKEN"], list.values["env.REPO"], list.values["env.RUN"]]).toEqual(["true", "3", "${{ github.token }}", "${{ github.repository }}", "${{ github.run_id }}"]);
    expect(list.run).toBe('node apps/desktop/scripts/slowdowns.mjs --hosted --current="$RUNNER_TEMP/this-run" --records="$RUNNER_TEMP/earlier-runs" --repo="$REPO" --run="$RUN" --summary="$GITHUB_STEP_SUMMARY"');
    expect(job.steps.some((step) => step.run?.includes("install") === true || step.values.uses?.startsWith("pnpm/") === true)).toBe(false);
    expect(jobOf("check").values.needs).toBe("[changes, unit, app, reading]");
  });

  it("keeps each key of a job outside its steps and of a step by its path, and a run block's lines apart from them", () => {
    const workflow = ["jobs:", "  one:", "    permissions:", "      actions: read", "    strategy:", "      matrix:", "        shard: [1, 2]", "    steps:", "      - name: keep", "        if: always()", "        with:", "          name: kept", "      - id: block", "        run: |", "          a: b", "        env:", "          SHARDS: x", ""].join("\n");
    const [job] = jobsOf(workflow);
    expect([job?.values, job?.steps.map((step) => step.values), job?.steps[1]?.run]).toEqual([
      { permissions: "", "permissions.actions": "read", strategy: "", "strategy.matrix": "", "strategy.matrix.shard": "[1, 2]" },
      [{ name: "keep", if: "always()", with: "", "with.name": "kept" }, { id: "block", run: "|", env: "", "env.SHARDS": "x" }],
      "a: b\n",
    ]);
  });
});

describe("where the suite runs (issue #1334)", () => {
  it("the shards of unit, the job app, the job slowdowns and the step that deals the shards run where changes printed suite and the pull request's base is main, and no other job carries that condition (H1)", () => {
    const suiteIntoMain = "needs.changes.outputs.decision == 'suite' && github.base_ref == 'main'";
    const jobs = jobsOf(readFileSync(CHECK, "utf8"));
    const deal = jobOf("changes").steps.find((step) => step.values.id === "deal");
    expect([jobOf("unit").values.if, jobOf("app").values.if, jobOf("slowdowns").values.if, deal?.values.if]).toEqual([
      suiteIntoMain,
      suiteIntoMain,
      `always() && ${suiteIntoMain}`,
      "steps.decide.outputs.decision == 'suite' && github.base_ref == 'main'",
    ]);
    // Only the jobs of the suite are skipped by the base: the documents' leg and the one result run on every pull request.
    expect(jobs.filter((job) => job.values.if?.includes("base_ref") === true).map((job) => job.name)).toEqual(["unit", "app", "reading", "slowdowns"]);
    expect(jobOf("changes").values.if).toBeUndefined();
    expect(jobOf("check").values.if).toBe("always()");
  });
});

describe("a pull request that no work item names (issue #1651)", () => {
  it("the job reading runs where changes printed suite, the base is not main and changes did not say that a work item names the pull request, so one it said nothing of runs too, and no pull request asks for more than five macOS jobs (S12, S13, S16, S20)", () => {
    expect(jobOf("reading").values.if).toBe("needs.changes.outputs.decision == 'suite' && github.base_ref != 'main' && needs.changes.outputs.work-item != 'named'");
    const shards = (job: Job): number => job.values["strategy.matrix.shard"]?.split(",").length ?? 1;
    const macOS = jobsOf(readFileSync(CHECK, "utf8")).filter((job) => job.values["runs-on"] === "macos-latest");
    const [intoMain, elsewhere] = [macOS.filter((job) => job.values.if?.includes("github.base_ref == 'main'")), macOS.filter((job) => job.values.if?.includes("github.base_ref != 'main'"))];
    // Each macOS job names the base it runs for, so the jobs of one pull request are those of one side. GitHub runs at most five at once for the repository's plan, and every run of check shares them (issue #1030).
    expect(intoMain.length + elsewhere.length).toBe(macOS.length);
    expect(intoMain.reduce((sum, job) => sum + shards(job), 0), "the macOS jobs of a pull request into main").toBeLessThanOrEqual(5);
    expect(elsewhere.map((job) => job.name)).toEqual(["reading"]);
    expect(shards(jobOf("reading"))).toBe(1);
  });

  it("changes says whether a work item names the pull request, from its head commit and its branch's name, which reach the step as variables, and a step that fails fails the job (S12, S16)", () => {
    const changes = jobOf("changes");
    const step = stepOf(changes, "whether a work item names the pull request");
    expect(changes.values["outputs.work-item"]).toBe("${{ steps.work-item.outputs.work-item }}");
    expect([step.values.id, step.values.if, step.values["env.HEAD_BRANCH"], step.values["env.HEAD_SHA"], step.values["continue-on-error"]]).toEqual(["work-item", "github.base_ref != 'main'", "${{ github.head_ref }}", "${{ github.event.pull_request.head.sha }}", undefined]);
    expect(step.run).toBe('word=$(node scripts/gate.mjs --work-item --head "$HEAD_SHA" --branch "$HEAD_BRANCH")\necho "work-item=$word" >> "$GITHUB_OUTPUT"\n');
  });

  it("no script of check.yml holds the text of an expression that a pull request's author writes: a branch's name, a title or a body reaches a step in a variable or not at all", () => {
    const named = jobsOf(readFileSync(CHECK, "utf8")).flatMap((job) => job.steps.flatMap((step) => [...(step.run ?? "").matchAll(/\$\{\{\s*(.*?)\s*\}\}/gu)].map((found) => `${job.name}: ${found[1] ?? ""}`)));
    // The number of a shard is the workflow's own.
    expect(named.filter((expression) => expression !== "unit: matrix.shard")).toEqual([]);
  });

  it("the job reading checks out the whole history with no credential kept, installs, sets the Python of the check's cases, runs the gate's reading of the change since the base within its limit, holds no permission of its own and keeps no artifact (S10, S18, S19)", () => {
    const job = jobOf("reading");
    const [checkout, , , python] = job.steps;
    expect([job.values.needs, job.values["runs-on"], job.timeout]).toEqual(["changes", "macos-latest", 150]);
    expect(Object.keys(job.values).filter((key) => key.startsWith("permissions"))).toEqual([]);
    expect([checkout?.values.uses, checkout?.values["with.fetch-depth"], checkout?.values["with.persist-credentials"]]).toEqual(["actions/checkout@v4", "0", "false"]);
    expect([python?.values.uses, python?.values["with.python-version"]]).toEqual(["actions/setup-python@v5", '"3.12"']);
    const step = stepOf(job, "the typecheck and the test files that read the change");
    expect([step.values["env.BASE"], step.run]).toEqual(["${{ github.base_ref }}", 'node scripts/gate.mjs --reading --base "origin/$BASE"']);
    expect(job.steps.map((one) => one.values.uses ?? "").filter((uses) => uses.includes("artifact"))).toEqual([]);
    expect(job.steps.map((one) => one.values["continue-on-error"])).toEqual(job.steps.map(() => undefined));
  });
});
