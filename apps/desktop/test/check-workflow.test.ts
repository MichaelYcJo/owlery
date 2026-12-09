// layer: logic
// The bound of the install in `.github/workflows/check.yml`: each job that
// runs `pnpm install` runs it in a step named `install` with a
// `timeout-minutes` of its own, under its job's, so a download that stalls
// with its connection open ends the step and not the job (#719). The suite
// holds no YAML parser, so `jobsOf` reads the block style the file is
// written in: a job's name two spaces in, its keys and `steps:` four, each
// step's `- ` six and its keys eight, and a `run: |` block deeper. It refuses
// a step's line that is no key and a `timeout-minutes` that is no whole
// number, and passes over a line at another depth. It also keeps each key of
// a job outside its steps, and each key of a step, by its path, as
// `permissions.actions` or `with.name`. The case of the tree asks for the
// jobs `unit` and `app` among those that run `pnpm install`, so a change of
// the file's style that hides their steps from the reader fails it. The
// cases of the times records and the deal of the shards (issue #1030) read
// the same jobs.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const CHECK = ownPath(".github/workflows/check.yml", __filename);

/** A step of a job, with the keys the bound reads, and the value of each of its keys by its path. */
type Step = { name?: string; run?: string; timeout?: number; values: Record<string, string> };
/** A job of the workflow, with its own timeout, its steps, and the value of each key outside its steps by its path. */
type Job = { name: string; timeout?: number; steps: Step[]; values: Record<string, string> };

/** The key and the value of a line `<key>: <value>`, or null where the line is no key. */
const keyOf = (text: string): [string, string] | null => {
  const key = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(text);
  return key === null ? null : [key[1] as string, key[2] as string];
};

/** The value of a key `timeout-minutes`, refused where it is no whole number of minutes. */
function minutes(value: string, where: string): number {
  if (!/^[1-9][0-9]*$/.test(value)) throw new Error(`${where}: timeout-minutes is ${JSON.stringify(value)}, which is no whole number of minutes.`);
  return Number(value);
}

/** The jobs under `jobs:` of a workflow's text, read by the indentation of its block style. */
function jobsOf(text: string): Job[] {
  const lines = text.split("\n");
  const start = lines.indexOf("jobs:");
  if (start === -1) throw new Error("The workflow holds no line `jobs:`.");
  const jobs: Job[] = [];
  let job: Job | undefined;
  let step: Step | undefined;
  let inSteps = false;
  // The keys of the job, outside its steps, that the line read last stands under, by its depth.
  let jobPath: string[] = [];
  // The key of the step a line two spaces deeper stands under.
  let stepParent: string | undefined;
  // The indentation a `run: |` block's lines stand deeper than, while one is read.
  let block: number | undefined;
  for (const [index, line] of lines.slice(start + 1).entries()) {
    const where = `line ${start + 2 + index}`;
    const trimmed = line.trim();
    if (trimmed === "" || trimmed.startsWith("#")) continue;
    const indent = line.length - line.trimStart().length;
    if (indent === 0) break;
    if (block !== undefined && step !== undefined && indent > block) {
      step.run = `${step.run ?? ""}${trimmed}\n`;
      continue;
    }
    block = undefined;
    const named = /^ {2}([A-Za-z0-9_-]+):$/.exec(line);
    if (named !== null) {
      job = { name: named[1] as string, steps: [], values: {} };
      jobs.push(job);
      step = undefined;
      inSteps = false;
      jobPath = [];
      continue;
    }
    if (job === undefined) throw new Error(`${where} stands under jobs: before any job: ${JSON.stringify(line)}`);
    if (indent === 4) {
      inSteps = trimmed === "steps:";
      const timeout = /^timeout-minutes:\s*(.*)$/.exec(trimmed);
      if (timeout !== null) job.timeout = minutes(timeout[1] as string, where);
    }
    if (!inSteps) {
      const key = keyOf(trimmed);
      if (key !== null && indent % 2 === 0) {
        jobPath = [...jobPath.slice(0, (indent - 4) / 2), key[0]];
        job.values[jobPath.join(".")] = key[1];
      }
      continue;
    }
    if (indent === 10 && step !== undefined && stepParent !== undefined) {
      const key = keyOf(trimmed);
      if (key !== null) step.values[`${stepParent}.${key[0]}`] = key[1];
      continue;
    }
    let pair = trimmed;
    if (indent === 6 && trimmed.startsWith("- ")) {
      step = { values: {} };
      job.steps.push(step);
      pair = trimmed.slice(2);
    } else if (indent !== 8) {
      continue;
    }
    if (step === undefined) throw new Error(`${where} stands under steps: of job ${job.name} before any step: ${JSON.stringify(line)}`);
    const key = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(pair);
    if (key === null) throw new Error(`${where} of job ${job.name} is no key of a step: ${JSON.stringify(line)}`);
    const [, name, value] = key as unknown as [string, string, string];
    step.values[name] = value;
    stepParent = value === "" ? name : undefined;
    if (name === "name") step.name = value;
    if (name === "timeout-minutes") step.timeout = minutes(value, where);
    if (name === "run") {
      if (value === "|" || value === ">") {
        step.run = "";
        block = 8;
      } else {
        step.run = value;
      }
    }
  }
  return jobs;
}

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
    expect(installing(jobs)).toEqual(expect.arrayContaining(["unit", "app"]));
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

/** The job of that name in the tree's `check.yml`. */
function jobOf(name: string): Job {
  const job = jobsOf(readFileSync(CHECK, "utf8")).find((one) => one.name === name);
  if (job === undefined) throw new Error(`check.yml holds no job ${name}.`);
  return job;
}

/** The step of `job` whose name opens with `name`. */
function stepOf(job: Job, name: string): Step {
  const step = job.steps.find((one) => one.name?.startsWith(name) === true);
  if (step === undefined) throw new Error(`job ${job.name} holds no step named ${name}.`);
  return step;
}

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

  it("changes deals the files at the matrix's count with read access to the runs' artifacts, a deal that fails or stalls leaves the job to go on, each shard runs the files dealt to it, or vitest's slice at the same count where none were dealt, and the shards and the job app make at most five macOS jobs (A8, A9)", () => {
    const jobs = jobsOf(readFileSync(CHECK, "utf8"));
    const [changes, unit] = [jobOf("changes"), jobOf("unit")];
    const shardsOf = (job: Job): number => (job.values["strategy.matrix.shard"] ?? "").replace(/[[\]\s]/g, "").split(",").length;
    const count = shardsOf(unit);
    const deal = changes.steps.find((step) => step.values.id === "deal");
    const test = stepOf(unit, "the layers before the built app");
    expect(count).toBeGreaterThan(1);
    // GitHub runs at most five macOS jobs at once for the repository's plan, and every run of check shares them (issue #1030).
    const macOS = jobs.filter((job) => job.values["runs-on"] === "macos-latest").reduce((sum, job) => sum + (job.values["strategy.matrix.shard"] === undefined ? 1 : shardsOf(job)), 0);
    expect(macOS, "the macOS jobs of one run of check").toBeLessThanOrEqual(5);
    // A deal whose gh stalls ends at its own timeout, under the job's, and a deal that fails or ends there writes no list, so each shard runs vitest's slice.
    expect([deal?.values["continue-on-error"], deal?.values["timeout-minutes"], changes.timeout]).toEqual(["true", "2", 5]);
    expect([changes.values["permissions.contents"], changes.values["permissions.actions"], changes.values["outputs.shards"], deal?.values.if]).toEqual(["read", "read", "${{ steps.deal.outputs.shards }}", "steps.decide.outputs.decision == 'suite'"]);
    expect(deal?.run).toContain(`node apps/desktop/scripts/shards.mjs --deal --count=${count} `);
    expect(test.values["env.SHARDS"]).toBe("${{ needs.changes.outputs.shards }}");
    expect(test.run).toContain("node apps/desktop/scripts/shards.mjs --pick=${{ matrix.shard }} --root=apps/desktop");
    expect(test.run).toContain(`pnpm --filter @owlery/desktop run test:unit --shard=\${{ matrix.shard }}/${count}`);
  });

  it("the job slowdowns runs after unit and app whatever they gave, where the suite runs, on Linux with read access to the runs' artifacts, installs nothing, downloads this run's records and lists them against earlier runs' into the summary in steps that fail it not, and the job check waits for it not (A15 of #1142)", () => {
    const job = jobOf("slowdowns");
    const download = job.steps.find((step) => step.values.uses?.startsWith("actions/download-artifact@") === true);
    const list = stepOf(job, "what ran slower than usual");
    expect([job.values.needs, job.values.if, job.values["runs-on"], job.values["permissions.contents"], job.values["permissions.actions"], job.timeout]).toEqual(["[changes, unit, app]", "always() && needs.changes.outputs.decision == 'suite'", "ubuntu-latest", "read", "read", 5]);
    expect([download?.values["continue-on-error"], download?.values["with.pattern"], download?.values["with.path"]]).toEqual(["true", '"*-times-*"', "${{ runner.temp }}/this-run"]);
    expect([list.values["continue-on-error"], list.values["timeout-minutes"], list.values["env.GH_TOKEN"], list.values["env.REPO"], list.values["env.RUN"]]).toEqual(["true", "3", "${{ github.token }}", "${{ github.repository }}", "${{ github.run_id }}"]);
    expect(list.run).toBe('node apps/desktop/scripts/slowdowns.mjs --hosted --current="$RUNNER_TEMP/this-run" --records="$RUNNER_TEMP/earlier-runs" --repo="$REPO" --run="$RUN" --summary="$GITHUB_STEP_SUMMARY"');
    expect(job.steps.some((step) => step.run?.includes("install") === true || step.values.uses?.startsWith("pnpm/") === true)).toBe(false);
    expect(jobOf("check").values.needs).toBe("[changes, unit, app]");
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
