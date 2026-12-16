// The reader of the workflow's block style that the cases of
// `check-workflow.test.ts` and `check-workflow-result.test.ts` share. The
// suite holds no YAML parser, so `jobsOf` reads the block style the file is
// written in: a job's name two spaces in, its keys and `steps:` four, each
// step's `- ` six and its keys eight, and a `run: |` block deeper. It refuses
// a step's line that is no key and a `timeout-minutes` that is no whole
// number, and passes over a line at another depth. It also keeps each key of
// a job outside its steps, and each key of a step, by its path, as
// `permissions.actions` or `with.name`.
import { readFileSync } from "node:fs";
import { ownPath } from "./own-repository";

export const CHECK = ownPath(".github/workflows/check.yml", __filename);

/** A step of a job, with the keys the bound reads, and the value of each of its keys by its path. */
export type Step = { name?: string; run?: string; timeout?: number; values: Record<string, string> };
/** A job of the workflow, with its own timeout, its steps, and the value of each key outside its steps by its path. */
export type Job = { name: string; timeout?: number; steps: Step[]; values: Record<string, string> };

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
export function jobsOf(text: string): Job[] {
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

/** The job of that name in the tree's `check.yml`. */
export function jobOf(name: string): Job {
  const job = jobsOf(readFileSync(CHECK, "utf8")).find((one) => one.name === name);
  if (job === undefined) throw new Error(`check.yml holds no job ${name}.`);
  return job;
}

/** The step of `job` whose name opens with `name`. */
export function stepOf(job: Job, name: string): Step {
  const step = job.steps.find((one) => one.name?.startsWith(name) === true);
  if (step === undefined) throw new Error(`job ${job.name} holds no step named ${name}.`);
  return step;
}

