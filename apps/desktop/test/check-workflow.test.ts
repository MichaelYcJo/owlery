// layer: logic
// The bound of the install in `.github/workflows/check.yml`: each job that
// runs `pnpm install` runs it in a step named `install` with a
// `timeout-minutes` of its own, under its job's, so a download that stalls
// with its connection open ends the step and not the job (#719). The suite
// holds no YAML parser, so `jobsOf` reads the block style the file is
// written in: a job's name two spaces in, its keys and `steps:` four, each
// step's `- ` six and its keys eight, and a `run: |` block deeper. It refuses
// a step's line that is no key and a `timeout-minutes` that is no whole
// number, and passes over a line at another depth. The case of the tree asks
// for the jobs `unit` and `app` among those that run `pnpm install`, so a
// change of the file's style that hides their steps from the reader fails it.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const CHECK = ownPath(".github/workflows/check.yml", __filename);

/** A step of a job, with the keys the bound reads. */
type Step = { name?: string; run?: string; timeout?: number };
/** A job of the workflow, with its own timeout and its steps. */
type Job = { name: string; timeout?: number; steps: Step[] };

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
      job = { name: named[1] as string, steps: [] };
      jobs.push(job);
      step = undefined;
      inSteps = false;
      continue;
    }
    if (job === undefined) throw new Error(`${where} stands under jobs: before any job: ${JSON.stringify(line)}`);
    if (indent === 4) {
      inSteps = trimmed === "steps:";
      const timeout = /^timeout-minutes:\s*(.*)$/.exec(trimmed);
      if (timeout !== null) job.timeout = minutes(timeout[1] as string, where);
      continue;
    }
    if (!inSteps) continue;
    let pair = trimmed;
    if (indent === 6 && trimmed.startsWith("- ")) {
      step = {};
      job.steps.push(step);
      pair = trimmed.slice(2);
    } else if (indent !== 8) {
      continue;
    }
    if (step === undefined) throw new Error(`${where} stands under steps: of job ${job.name} before any step: ${JSON.stringify(line)}`);
    const key = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(pair);
    if (key === null) throw new Error(`${where} of job ${job.name} is no key of a step: ${JSON.stringify(line)}`);
    const [, name, value] = key as unknown as [string, string, string];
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
