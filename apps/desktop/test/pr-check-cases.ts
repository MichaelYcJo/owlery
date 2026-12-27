// What the test files of the pull request check share: the folder Python
// writes the check's bytecode in, whose hooks run in each test file that
// imports this module, the check's script, which each of them names through
// `runsTheCheck`, the records a case writes and commits, the builds of the
// worlds the files copy, the cleanups each file runs after a case, and the
// two ways a case runs the check, `check` and `run`, with the server a
// posting run reaches.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, expect } from "vitest";
import type { Cleanups } from "./chain-work-item";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";

/**
 * The folder Python writes the bytecode of the check's runs in, outside
 * `pr-check/`, made for the file and removed once its cases end. A run
 * after the first reads it and compiles nothing. With `-B` in its place,
 * each run compiled every module it loads, the check's and, where the
 * suite's `python3` keeps no bytecode of its own library, the library's.
 */
export let bytecode = "";
beforeAll(() => {
  bytecode = realpathSync(mkdtempSync(join(tmpdir(), "owlery-bytecode-")));
});
afterAll(() => rmSync(bytecode, { recursive: true, force: true }));

/** The first line of a records root's `README.md`, which the check tells a root by. */
export const MARKER = "# What IADD keeps in agentory/";
/** The first line of a records root's `README.md` in the method's new name, which the check tells a root by beside `MARKER`, and which Owlery's writers write. */
export const AICD_MARKER = "# What AICD keeps in agentory/";

/** Writes a file in a repository, with the folders above it. */
export function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Commits everything in the folder. A commit of a work item names it in the trailer the check reads. */
export function commitAll(repo: string, subject: string, workItem?: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject, ...(workItem === undefined ? [] : ["-m", `IADD-Routing: ${workItem}`]));
}

/** Commits a records root on the checked-out branch: the `README.md` that opens with `marker`, and a `config.json` that names both languages. */
export function commitRoot(repo: string, marker = MARKER): void {
  write(repo, "agentory/README.md", `${marker}\n\nOwlery keeps the work records of this repository here.\n`);
  write(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
  commitAll(repo, "chore: add the place for work records");
}

/** The `routing.md` of a work item that goes through the review chain on a branch, framed and built by the parties named. */
export function routing(workItem: string, branch: string, planning = "the session", implementation = "the session"): string {
  return [
    `# Routing: ${workItem}`,
    "",
    "| Axis | Answer |",
    "|---|---|",
    "| Review | through the review chain |",
    "| Destination | open the pull request |",
    `| Planning | ${planning} |`,
    `| Implementation | ${implementation} |`,
    "| Automation | yes |",
    `| Branch | ${branch} |`,
    "",
    "Answered 2026-11-22 by the session, before the first edit.",
    "",
  ].join("\n");
}

/** The check's script, which `runsTheCheck` names for the test file that runs it. */
let CHAIN_CHECK = "";

/**
 * Names the check's script under the check's folder, reached through
 * `ownPath` for `reader`, the test file that runs it (its `__filename`), so
 * `check` and `run` start it. It throws where `PATH_READERS` of
 * `scripts/suite-reads.mjs` does not name the file among the folder's
 * readers.
 */
export function runsTheCheck(reader: string): void {
  CHAIN_CHECK = join(ownPath("pr-check", reader), "skills", "code-review", "scripts", "chain_check.py");
}

/** What each case pushes to be done at its end; each test file's `afterEach` runs it. */
export const cleanups: Cleanups = [];

/** Builds a temporary repository with one commit on `main`. */
export const bare = (): { base: string; repo: string } => {
  const { base, repo } = temporaryRepository();
  return { base, repo };
};

/** Builds the repository `bare` builds with the records root committed on `main`. */
export const rootedBuild = (marker = MARKER): { base: string; repo: string } => {
  const made = bare();
  commitRoot(made.repo, marker);
  return made;
};

/**
 * Runs the check in the repository against `main`, or the base branch
 * `baseline` names, as a pull request that is ready or a draft. The environment is the few names the run needs and no
 * other, and Python writes its bytecode in the file's folder `bytecode`, not into `pr-check/`.
 * `inspecting` runs it as the broad gate's step does, before the inspector has
 * written: what only the later stages write is then printed and not failed.
 * The payload's body is a line with no inspection section, and with `body` false
 * the payload holds no body: the check reads neither.
 */
export const check = (made: { base: string; repo: string }, state: "ready" | "draft", inspecting = false, body = true, baseline = "main"): { exit: number | null; output: string } => {
  const payload = join(made.base, `${state}.json`);
  writeFileSync(payload, JSON.stringify({ pull_request: { draft: state === "draft", ...(body ? { body: "hello" } : {}) } }));
  const run = spawnSync("python3", [CHAIN_CHECK, "--baseline", baseline, ...(inspecting ? ["--inspecting"] : [])], {
    cwd: made.repo,
    encoding: "utf8",
    env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: made.base, GITHUB_EVENT_PATH: payload, PYTHONPYCACHEPREFIX: bytecode },
  });
  if (run.error) throw run.error;
  return { exit: run.status, output: `${run.stdout}${run.stderr}` };
};

/** Builds a repository with the records root on `main`, and a branch `feature` whose `routing.md` declares a work item through the review chain, with no round record; `files`, each path from the repository's top with its text, stand in the work item's commit too. */
export const declaredBuild = (files: Record<string, string> = {}, marker = MARKER): { base: string; repo: string } => {
  const made = rootedBuild(marker);
  git(made.repo, "checkout", "--quiet", "-b", "feature");
  write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
  write(made.repo, "x", "x\n");
  for (const [path, text] of Object.entries(files)) write(made.repo, path, text);
  commitAll(made.repo, "feat: x", "1-x");
  return made;
};

/** Nine lines, the first and the last as given: git merges a change of the first line and a change of the last as two hunks. */
export const nine = (first: string, last: string): string => `${[first, "two", "three", "four", "five", "six", "seven", "eight", last].join("\n")}\n`;

/** Builds a branch `feature` of the repository `rootedBuild` builds, whose `main` also holds `CLAUDE.md` and `shared.txt` of nine lines, with one commit of `x` and of `shared.txt` with its first line changed, and no records of a work item; `baseCommit` is the commit of `main`. */
export const featureBuild = (): { base: string; repo: string; baseCommit: string } => {
  const made = rootedBuild();
  write(made.repo, "CLAUDE.md", "# Working in this repository\n");
  write(made.repo, "shared.txt", nine("one", "nine"));
  commitAll(made.repo, "docs: the rules and a shared file");
  const baseCommit = git(made.repo, "rev-parse", "HEAD").trim();
  git(made.repo, "checkout", "--quiet", "-b", "feature");
  write(made.repo, "x", "x\n");
  write(made.repo, "shared.txt", nine("one, on the branch", "nine"));
  commitAll(made.repo, "feat: x");
  return { ...made, baseCommit };
};

/**
 * The branch `declared` makes, after one round that left no finding: the
 * round's record, committed, and the gate's commit, which is the head that
 * record leaves. Nothing of the gate or the inspection is written. `files`
 * stand in the work item's commit, as `declaredBuild` writes them.
 */
export const reviewedBuild = (files: Record<string, string> = {}, marker = MARKER): { base: string; repo: string; gate: string } => {
  const made = declaredBuild(files, marker);
  const target = git(made.repo, "rev-parse", "HEAD").trim();
  write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
  commitAll(made.repo, "chore: record review round 1", "1-x");
  return { ...made, gate: git(made.repo, "rev-parse", "HEAD").trim() };
};

/** Commits the gate's record as the daemon writes it: one run block that names the gate's commit against the base's commit. */
export const gated = (made: { repo: string; gate: string }): void => {
  write(made.repo, "agentory/threads/1-x/trail/gate.md", ["# Broad gate: 1-x", "", "```iadd", `run: ${made.gate} against ${git(made.repo, "rev-parse", "main").trim()}`, "```", ""].join("\n"));
  commitAll(made.repo, "chore: record the broad gate's run", "1-x");
};

/** One run's section of an inspection: its heading, and a verdict block that targets the gate's commit and holds the lines given after its verdict. */
export const section = (run: number, gate: string, ...lines: string[]): string => [`## Run ${String(run)}`, "", "```iadd", `target: ${gate} against main`, "Verdict: cleared", ...lines, "```", ""].join("\n");

/** Commits an inspection of the sections given, with whatever else the case wrote. */
export const inspected = (made: { repo: string }, ...sections: string[]): void => {
  write(made.repo, "agentory/threads/1-x/inspection.md", ["# Inspection: 1-x", "", sections.join("\n")].join("\n"));
  commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
};

export const REFUSED_CALLS = ["# Refused calls: 1-x", "", "| Stage | Role | Tool | What the call does | Rule |", "|---|---|---|---|---|", "| inspection 1 | inspector | Write | writes a file | no-write |", ""].join("\n");
export const DAEMONS_LINES = ["built-by: the session, s-1", "inspected-by: s-2", "model: owl-large", "rules: owlery 0.0.2", "workflow: owl-chain", "inspector: owl-chain"];

/** The daemon's lines of a verdict block of the workflow `mine` whose inspector module is `module`, or that holds no `inspector:` line where `module` is null. */
export const moduleLines = (module: string | null): string[] => DAEMONS_LINES.flatMap((line) => (line === "workflow: owl-chain" ? ["workflow: mine"] : line === "inspector: owl-chain" ? (module === null ? [] : [`inspector: ${module}`]) : [line]));

/** Has `main` gain a commit whose `agentory/config.json` is `text`, the base the check reads the list of accepted inspectors at, and checks out `branch` again, which does not merge it. */
export const configOnMain = (repo: string, text: string, branch = "feature"): void => {
  git(repo, "checkout", "--quiet", "main");
  write(repo, "agentory/config.json", text);
  commitAll(repo, "chore: the base's config");
  git(repo, "checkout", "--quiet", branch);
};

/** Builds the branch `reviewedBuild` builds with `files`, gated, and cleared by one verdict block with the daemon's lines; `block` is that block's lines between its fences. */
export const clearedBuild = (files: Record<string, string> = {}, marker = MARKER): { base: string; repo: string; gate: string; block: string[] } => {
  const made = reviewedBuild(files, marker);
  gated(made);
  inspected(made, section(1, made.gate, ...DAEMONS_LINES));
  return { ...made, block: [`target: ${made.gate} against main`, "Verdict: cleared", ...DAEMONS_LINES] };
};

/** An inspection section written by hand in the form the daemon writes (`github.ts#inspectionSection`): its two marker lines around a heading, a sentence and an `iadd` block of the lines given. */
export const bodySection = (...block: string[]): string[] => [
  "<!-- owlery:inspection -->",
  "## Inspection",
  "",
  "The newest verdict of `agentory/threads/1-x/inspection.md`. An inspection binds the commit it names, and the check `inspection` says whether it holds at this pull request's head commit:",
  "",
  "```iadd",
  ...block,
  "```",
  "<!-- /owlery:inspection -->",
];

/** What the check sent a server: each request's method, path, two of its headers and its JSON body, a commit status. */
export type Sent = { method: string; url: string; authorization: string; accept: string; body: { context: string; state: string; description: string; target_url?: string } };

/** A server on the loopback address that notes each request and answers it with `status`, closed when the case ends. */
export const server = async (status = 201): Promise<{ url: string; sent: Sent[] }> => {
  const sent: Sent[] = [];
  const listening = createServer((request, response) => {
    let text = "";
    request.setEncoding("utf8");
    request.on("data", (chunk: string) => {
      text += chunk;
    });
    request.on("end", () => {
      sent.push({ method: request.method ?? "", url: request.url ?? "", authorization: request.headers.authorization ?? "", accept: request.headers.accept ?? "", body: JSON.parse(text) as Sent["body"] });
      response.writeHead(status, { "content-type": "application/json" });
      response.end(status < 300 ? '{"id": 1}' : '{"message": "Resource not accessible by integration"}');
    });
  });
  await new Promise<void>((resolve) => listening.listen(0, "127.0.0.1", resolve));
  cleanups.push(() => new Promise<void>((resolve) => listening.close(() => resolve())));
  return { url: `http://127.0.0.1:${String((listening.address() as AddressInfo).port)}`, sent };
};

/** The names a run of the workflow hands the check, with the API at `url`. */
export const posting = (url: string): Record<string, string> => ({ GITHUB_TOKEN: "t0ken", GITHUB_REPOSITORY: "owner/project", GITHUB_API_URL: url });

/**
 * Runs the check as `check` does, without blocking the server a case
 * started. The payload holds `draft`, the head commit as `head.sha`, and
 * `body`, a line with no inspection section where none is given and no body
 * where it is null. `payload` sets fields of the payload's `pull_request`
 * last, as GitHub's `null` for an empty body. The run's step summary is a
 * file of its own, `summary`, empty where the run wrote none.
 */
export const run = (made: { base: string; repo: string }, options: { draft?: boolean; body?: string | null; payload?: Record<string, unknown>; baseline?: string; args?: string[]; env?: Record<string, string> } = {}): Promise<{ exit: number | null; output: string; summary: string }> => {
  const payload = join(made.base, "event.json");
  const stepSummary = join(made.base, "step-summary.md");
  rmSync(stepSummary, { force: true });
  const head = git(made.repo, "rev-parse", "HEAD").trim();
  writeFileSync(payload, JSON.stringify({ pull_request: { draft: options.draft ?? false, head: { sha: head }, ...(options.body === null ? {} : { body: options.body ?? "hello" }), ...options.payload } }));
  return new Promise((resolve, reject) => {
    const child = spawn("python3", [CHAIN_CHECK, "--baseline", options.baseline ?? "main", ...(options.args ?? [])], {
      cwd: made.repo,
      env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: made.base, GITHUB_EVENT_PATH: payload, GITHUB_STEP_SUMMARY: stepSummary, PYTHONPYCACHEPREFIX: bytecode, ...options.env },
    });
    let output = "";
    const take = (chunk: string): void => {
      output += chunk;
    };
    child.stdout.setEncoding("utf8").on("data", take);
    child.stderr.setEncoding("utf8").on("data", take);
    child.on("error", reject);
    child.on("close", (exit) => resolve({ exit, output, summary: existsSync(stepSummary) ? readFileSync(stepSummary, "utf8") : "" }));
  });
};

/**
 * Has `main` gain what `gain` writes, in a commit of its own, and merges
 * `main` into `feature` with git's options given: `resolve` writes what
 * the merge commit itself changes, before it is made.
 */
export const mergeMain = (repo: string, gain: (repo: string) => void, options: string[] = [], resolve?: (repo: string) => void): void => {
  git(repo, "checkout", "--quiet", "main");
  gain(repo);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--allow-empty", "-m", "feat: the base moves");
  git(repo, "checkout", "--quiet", "feature");
  git(repo, "merge", "--quiet", "--no-ff", "--no-commit", ...options, "main");
  resolve?.(repo);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
  expect(git(repo, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
};

/** One finding of a fix pass's round: where its defect shows, and how its close reads. A `fixed` close names the commit of `commits` at `by`, the first where it is left out. */
export type PassFinding = { at: string; close: "fixed" | "rejected" | "deferred"; by?: number };

/** What `fixPassBuild` builds. `commits` are the commits the fix pass made, each the files it wrote, and every one of them is after the round's `target:`. */
export type FixPass = {
  commits: Record<string, string>[];
  findings: PassFinding[];
  /** Commits made after the round record, outside what a finding names. */
  tail?: Record<string, string>[];
  /** Runs after the tail, before the gate: a merge of the base, for one. */
  between?: (repo: string) => void;
  /** The values of the `confirms:` lines the newest verdict block holds, in order. */
  confirms?: string[];
  /** Writes an earlier round first, which found one finding the work item deferred, so the fix pass is round 2. */
  earlier?: boolean;
};

/**
 * The branch `declaredBuild` builds, a copy of which `made` is, after a fix
 * pass and the records a chain writes about it: the pass's commits, the
 * round record that names them, the tail, the gate's run at the head, and
 * one cleared verdict block with the daemon's lines whose `confirms:` lines
 * stand between `target:` and `Verdict:`. Gives the round's number.
 */
export function fixPassBuild(made: { repo: string }, pass: FixPass): number {
  const { repo } = made;
  const head = (): string => git(repo, "rev-parse", "HEAD").trim();
  const round = (number: number, target: string, findings: string[][]): void => {
    const body = findings.flatMap((lines, index) => [`### ${String(index + 1)}. A symptom`, "", "```iadd", ...lines.slice(0, 3), "```", "", "```iadd", ...lines.slice(3), "```", ""]);
    write(repo, `agentory/threads/1-x/trail/rounds/round-${String(number)}.md`, [`# Review round ${String(number)}: 1-x`, "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", ...body, "## Confirmations", ""].join("\n"));
    commitAll(repo, `chore: record review round ${String(number)}`, "1-x");
  };
  const lines = (at: string, verdict: string): string[] => ["severity: should", `location: \`${at}\``, `evidence: read \`${at}\``, `verdict: ${verdict}`, "answer: Done."];
  let number = 1;
  if (pass.earlier) {
    round(1, head(), [lines("x", "deferred #41")]);
    number = 2;
  }
  const target = head();
  const made_ = pass.commits.map((files, index) => {
    for (const [path, text] of Object.entries(files)) write(repo, path, text);
    commitAll(repo, `fix: the fix pass, part ${String(index + 1)}`, "1-x");
    return head();
  });
  round(
    number,
    target,
    pass.findings.map((finding) => lines(finding.at, finding.close === "fixed" ? `fixed ${made_[finding.by ?? 0] ?? ""}` : finding.close === "rejected" ? "rejected" : "deferred #42")),
  );
  for (const files of pass.tail ?? []) {
    for (const [path, text] of Object.entries(files)) write(repo, path, text);
    commitAll(repo, "fix: a commit after the record", "1-x");
  }
  pass.between?.(repo);
  const gate = head();
  gated({ repo, gate });
  const block = [`target: ${gate} against main`, ...(pass.confirms ?? []).map((value) => `confirms: ${value}`), "Verdict: cleared", ...DAEMONS_LINES];
  write(repo, "agentory/threads/1-x/inspection.md", ["# Inspection: 1-x", "", "## Run 1", "", "```iadd", ...block, "```", ""].join("\n"));
  commitAll(repo, "chore: record the inspector's verdict", "1-x");
  return number;
}

/** `count` lines, each different, for a file a fix pass changes by that many lines. */
export const manyLines = (count: number, word = "line"): string => `${Array.from({ length: count }, (_, index) => `${word} ${String(index)}`).join("\n")}\n`;
