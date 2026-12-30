// layer: process
// The repository's broad gate, `scripts/gate.mjs` at its top, which
// `agentory/config.json` names under `Broad gate` and the job `changes` of
// `.github/workflows/check.yml` runs with `--decide` and with `--work-item`, the notice of the files
// past the guide it prints after the documents' leg
// (`scripts/file-sizes-notice.mjs`), and the check of the records it runs
// after that notice (`scripts/records-check.mjs`, #1148). Each case takes a copy
// of one repository built once for the file: a commit on `main` that holds
// documents and code, a release branch one commit further on, which changes
// code, and the branch `topic` cut from it, with remote-tracking branches of
// `origin` for both. Its `agentory/config.json` holds no `Check inputs`, so a
// gate after a run that reads a change of code runs every test file. It holds
// no workflow either, so the check of the records runs nothing but in the
// cases of that check, which commit one and hand the address it names to a
// repository of their own with git's `insteadOf`, so nothing reaches the
// network. The gate's commands are a stand-in `pnpm` first on PATH, which notes its
// arguments and exits with the code a case gives the typecheck and the run of
// test files. It writes no record of its failures, so a run that fails is
// one the gate places on no file and runs no file again; the course's own
// cases stand in `apps/desktop/test/gate-course.test.ts`, and those of the
// second run in `apps/desktop/test/gate-reruns.test.ts`.
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { workflowText } from "../src/daemon/records-place";
import { FOLDERS, GUIDE } from "../../../scripts/file-sizes.mjs";
import { isDocument } from "../../../scripts/gate-course.mjs";
import { PATH_READERS, SUITE_READERS, SUITE_READS, WALK_READERS } from "../../../scripts/suite-reads.mjs";
import { CALM, CALM_LOAD } from "./gate-load-lines";
import { ownFile, ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const GATE = ownPath("scripts/gate.mjs", __filename);
const RELEASE = "origin/release/v0.2.2";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A document with a heading and a table, which the documents' leg passes beside its twin. */
const DOCUMENT = "# A title\n\n| a | b |\n|---|---|\n";

/** The documents the case's repository holds, each beside its Korean twin: `README.md`, `docs/product.md`, which the suite does not read, and each under `docs/` that `scripts/suite-reads.mjs` names. */
const DOCUMENTS = ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md", ...SUITE_READS.filter((read) => read.startsWith("docs/"))];

/** Writes `text` at `path` of the repository, making its folders. */
function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Stages every change and commits it. */
function commitAll(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

function built() {
  const made = temporaryRepository();
  for (const path of DOCUMENTS) write(made.repo, path, DOCUMENT);
  write(made.repo, "CLAUDE.md", "# Notes\n");
  write(made.repo, "agentory/README.md", "# What IADD keeps in agentory/\n");
  write(made.repo, "agentory/config.json", '{ "Broad gate": "node scripts/gate.mjs" }\n');
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 1;\n");
  commitAll(made.repo, "first documents and code");
  git(made.repo, "update-ref", "refs/remotes/origin/main", "HEAD");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 2;\n");
  commitAll(made.repo, "the release's code");
  git(made.repo, "update-ref", "refs/remotes/origin/release/v0.2.2", "HEAD");
  git(made.repo, "checkout", "--quiet", "-b", "topic");
  const bin = join(made.base, "bin");
  mkdirSync(bin);
  standIn(join(bin, "pnpm"), 'printf "%s\\n" "$*" >> "$PNPM_CALLS"\nif [ "$4" = "typecheck" ]; then exit "${TYPECHECK_EXIT:-0}"; fi\nexit "${PNPM_EXIT:-0}"');
  return { base: made.base, repo: made.repo, bin, release: git(made.repo, "rev-parse", "HEAD").trim() };
}

const repository = world(built);

type Ran = { status: number | null; stdout: string; stderr: string; pnpm: string[] };

/**
 * Runs the gate with `args` in the copy's repository, as `node scripts/gate.mjs` runs at its top, on the machine `env` gives it, or on a calm one, and reads what the stand-in `pnpm` noted.
 * A gate still running after 30 s is killed, and the case fails.
 */
function gate(copy: { base: string; repo: string; bin: string }, args: string[] = [], env: Record<string, string> = {}): Ran {
  const calls = join(copy.base, "pnpm-calls");
  writeFileSync(calls, "");
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !["OWLERY_GATE_NOTES", "OWLERY_GATE_BRANCH"].includes(name)));
  const ran = spawnSync(process.execPath, [GATE, ...args], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, ...CALM, ...env },
    timeout: 30_000,
    killSignal: "SIGKILL",
  });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr, pnpm: readFileSync(calls, "utf8").split("\n").filter((line) => line !== "") };
}

/** What the gate says of arguments it does not take. */
const USAGE = "The gate takes no argument, --decide --base <ref>, --work-item --head <commit> --branch <name>, or --reading --base <ref>.\n";

/** The leg's line for the built repository's documents. */
const LEG = `The documents' leg passed: ${String(DOCUMENTS.filter((path) => path.endsWith(".ko.md")).length)} documents, each with its Korean twin.\n`;

/** The course's line where the run of test files failed with the code 3 and wrote no record of its failures (`scripts/gate-course.mjs`). */
const NO_RECORD = "The run left no record of its failures, so no file runs again, and the gate writes no line and fails with the run's code, 3.\n";

/** The calls of the stand-in where the typecheck and every test file run. */
const EVERY = ["--filter @owlery/desktop run typecheck", "--filter @owlery/desktop run test"];

/** The course's line of why the typecheck and every test file run at a first gate, after the sentence of what the change holds. */
const FIRST = ", and the gate has no last run in this work item, so the typecheck and every test file run.\n";

/** The line of a run at the copy's HEAD (`scripts/gate-record.mjs`). */
const line = (repo: string, what: string, range: string, result = "passed", load = CALM_LOAD): string => `The gate at ${git(repo, "rev-parse", "HEAD").trim().slice(0, 12)} ran ${what} ${range}: ${result}.${load}\n`;

/** The line below a run's of test files at HEAD of `repo`, whose record the stand-in `pnpm` never writes (#1140). */
const NO_SKIPPED = (repo: string): string => `The run at ${git(repo, "rev-parse", "HEAD").trim().slice(0, 12)} left no record of the files it skipped whole: the reporter wrote no record of the run.\n`;

/** What the gate prints after the line of a run of test files at HEAD of `repo` where no record and no notes file names where the lines go. */
const PRINTED_RUN = (repo: string): string => `${NO_SKIPPED(repo)}No OWLERY_GATE_NOTES was given and no work item's routing names topic, so the lines are printed only.\n`;

/** The line that says the gate's line stands nowhere but in its output. */
const PRINTED = "No OWLERY_GATE_NOTES was given and no work item's routing names topic, so the line is printed only.\n";

/** The notice's line where the change since the nearest base grew no file past the guide (`scripts/file-sizes-notice.mjs`). */
const GREW_NONE = `No file under ${FOLDERS.join(" or ")} grew past the guide of ${GUIDE} lines since the merge base with ${RELEASE}.\n`;

/** The line that the records were not checked, where the workflow that names the check's copy does not stand in `where`. */
const unchecked = (where: string): string => `The records were not checked: No workflow stands at .github/workflows/owlery-inspection.yml in ${where}, so no copy of the check is named.\n`;

/** That line in a copy whose HEAD merges with the release branch. */
const UNCHECKED = unchecked(`the merge of HEAD and ${RELEASE}`);

/** What the gate prints before its course where no file grew past the guide and no workflow stands. */
const BEFORE = `${LEG}${GREW_NONE}${UNCHECKED}`;

describe("a change of documents alone", () => {
  it("runs the documents' leg and no typecheck or test file, against the release branch that leaves the fewest commits, and says the base, its commit and the count of paths", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}| 1 | 2 |\n`);
    write(copy.repo, "docs/product.ko.md", `${DOCUMENT}| 1 | 2 |\n`);
    write(copy.repo, "CLAUDE.md", "# Notes, changed\n");
    write(copy.repo, "agentory/follow-up.md", "# Follow-up\n");
    commitAll(copy.repo, "docs: a row");
    write(copy.repo, "agentory/threads/1-a/routing.md", "a work item's record, not committed\n");
    const ran = gate(copy);
    expect(ran).toEqual({
      status: 0,
      stdout: `${BEFORE}The change since ${RELEASE} at ${copy.release.slice(0, 12)} is 5 paths, each a document the suite does not read, so the typecheck does not run, and no test file runs.\n${line(copy.repo, "no test file", `for the change since ${RELEASE} at ${copy.release.slice(0, 12)}`, "passed", "")}${PRINTED}`,
      stderr: "",
      pnpm: [],
    });
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "documents\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} is 5 paths, each a document the suite does not read.\n`, pnpm: [] });
    // Since main the change holds the release's code too.
    const main = gate(copy, ["--decide", "--base", "origin/main"]);
    expect([main.status, main.stdout]).toEqual([0, "suite\n"]);
    expect(main.stderr).toContain("holds apps/desktop/src/x.ts, which is no document.");
  });

  // The base reads the change from where the branch left it, so what the base gained since is no part of it.
  it("reads the change from the merge base, so code the release branch gained after the branch was cut runs no suite", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    git(copy.repo, "checkout", "--quiet", "-b", "moved", RELEASE);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 4;\n");
    commitAll(copy.repo, "the release's next code");
    git(copy.repo, "update-ref", "refs/remotes/origin/release/v0.2.2", "HEAD");
    git(copy.repo, "checkout", "--quiet", "topic");
    const moved = git(copy.repo, "rev-parse", RELEASE).trim();
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "documents\n", stderr: `The change since ${RELEASE} at ${moved.slice(0, 12)} is 1 path, a document the suite does not read.\n`, pnpm: [] });
  });
});

describe("a change the suite reads", () => {
  it("runs the typecheck and every test file at a first gate where the change holds a document the suite reads, and exits with the run's code", async () => {
    const copy = await repository.copy(cleanups);
    for (const read of SUITE_READS) {
      git(copy.repo, "checkout", "--quiet", "-B", "topic", RELEASE);
      write(copy.repo, read, `${readFileSync(join(copy.repo, read), "utf8")}\n`);
      commitAll(copy.repo, `docs: ${read}`);
      expect(gate(copy, ["--decide", "--base", RELEASE]), read).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds ${read}, which the suite reads (scripts/suite-reads.mjs).\n`, pnpm: [] });
    }
    // The branch now changes the list's last document alone.
    const ran = gate(copy, [], { PNPM_EXIT: "3" });
    expect(ran).toEqual({ status: 3, stdout: `${BEFORE}The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds ${SUITE_READS.at(-1) ?? ""}, which the suite reads (scripts/suite-reads.mjs)${FIRST}${NO_RECORD}`, stderr: "", pnpm: EVERY });
  });

  it("runs the typecheck and every test file at a first gate where the change holds a path outside the documents, committed, staged, changed in the working tree or not tracked, and prints its line", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    const outside = (path: string): string => `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds ${path}, which is no document.\n`;
    expect(gate(copy, ["--decide", "--base", RELEASE]).stdout).toBe("documents\n");
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "suite\n", stderr: outside("apps/desktop/src/x.ts"), pnpm: [] });
    git(copy.repo, "add", "apps/desktop/src/x.ts");
    expect(gate(copy, ["--decide", "--base", RELEASE]).stderr).toBe(outside("apps/desktop/src/x.ts"));
    git(copy.repo, "reset", "--quiet", "--hard");
    write(copy.repo, "scripts/new.mjs", "export {};\n");
    expect(gate(copy, ["--decide", "--base", RELEASE]).stderr).toBe(outside("scripts/new.mjs"));
    const ran = gate(copy);
    const since = `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
    expect([ran.status, ran.stdout, ran.pnpm]).toEqual([0, `${BEFORE}${since} holds scripts/new.mjs, which is no document${FIRST}${line(copy.repo, "the typecheck and every test file", `for the change since ${RELEASE} at ${copy.release.slice(0, 12)}`)}${PRINTED_RUN(copy.repo)}`, EVERY]);
  });

  // Git names a moved file by its new path alone unless told otherwise, and the new path here is a document.
  it("runs the suite where a file outside the documents moved into them, committed or staged", async () => {
    const copy = await repository.copy(cleanups);
    git(copy.repo, "mv", "apps/desktop/src/x.ts", "docs/x.ts");
    expect(gate(copy, ["--decide", "--base", RELEASE]).stderr).toBe(`The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/x.ts, which is no document.\n`);
    commitAll(copy.repo, "docs: move x");
    expect(gate(copy, ["--decide", "--base", RELEASE]).stderr).toBe(`The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/x.ts, which is no document.\n`);
  });

  it("runs the suite where the change is empty", async () => {
    const copy = await repository.copy(cleanups);
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} is empty.\n`, pnpm: [] });
  });

  // A branch below main's name is no branch of main, though for-each-ref's pattern for main takes it.
  it("runs the typecheck and every test file where no remote-tracking branch of main or of a release stands, and its line says it had no base", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    git(copy.repo, "update-ref", "refs/remotes/origin/feature", RELEASE);
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", "refs/remotes/origin/main/old", RELEASE);
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/release/v0.2.2");
    const ran = gate(copy);
    expect(ran).toEqual({
      status: 0,
      stdout: `${LEG}No remote-tracking branch origin/main or origin/release/* stands, so the notice names no file past the guide and the records are not checked.\nNo remote-tracking branch origin/main or origin/release/* stands and the gate has no last run to read a change from, so the typecheck and every test file run.\n${line(copy.repo, "the typecheck and every test file", "with no base to read a change from")}${PRINTED_RUN(copy.repo)}`,
      stderr: "",
      pnpm: EVERY,
    });
  });
});

describe("a change since the work item's last run", () => {
  const RUN_AT = "agentory/threads/1-x/trail/gate.md";
  /** Commits the work item's `routing.md`, whose `Branch` row names `branch` in the template's spelling. */
  const routed = (repo: string, branch = "topic"): void => {
    write(repo, "agentory/threads/1-x/routing.md", `# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${branch} |\n`);
    commitAll(repo, "docs: route the work item");
  };
  /** Commits the gate's record with one run block naming `commit`, as the daemon writes it, or with a `plugin:` line below the run line where `plugin` is given, as AgenticSeal 0.50.0's gate writes it, and gives the commit it names. */
  const ranAt = (repo: string, commit = git(repo, "rev-parse", "HEAD").trim(), plugin: string | null = null): string => {
    write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${commit} against ${git(repo, "rev-parse", RELEASE).trim()}\n${plugin === null ? "" : `plugin: ${plugin}\n`}\`\`\`\n`);
    commitAll(repo, "chore: record the broad gate's run");
    return commit;
  };
  /** Has the release branch gain what `gain` writes, in a commit of its own, and merges it into `topic`. */
  const mergedRelease = (repo: string, gain: (repo: string) => void): void => {
    git(repo, "checkout", "--quiet", "-b", "moving", RELEASE);
    gain(repo);
    commitAll(repo, "the release moves");
    git(repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
    git(repo, "checkout", "--quiet", "topic");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", RELEASE);
  };
  const SINCE_RUN = (run: string): string => `The change since the last run of ${RUN_AT} at ${run.slice(0, 12)}`;
  /** The range of a line of a run that read the change since the last run at `run`. */
  const RANGE = (run: string): string => `for the change since its last run at ${run.slice(0, 12)}`;
  /** The lines of a gate after a run at `run` whose change holds documents alone: what it runs, its line, and where the line stands. */
  const DOCUMENTS = (repo: string, run: string, count: string): string =>
    `${SINCE_RUN(run)} is ${count} the suite does not read, so the typecheck does not run, and no test file runs.\n${line(repo, "no test file", RANGE(run), "passed", "")}The line stands in ${RUN_AT}.\n`;

  it("runs no typecheck and no test file where a merge of the base after the run brought documents alone, though the branch changed code before the run, names the run's commit as the base, and appends its line to the record", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    mergedRelease(copy.repo, (repo) => write(repo, "CLAUDE.md", "# Notes\n\nA heavy check runs where its input changed.\n"));
    const before = readFileSync(join(copy.repo, RUN_AT), "utf8");
    expect(gate(copy)).toEqual({ status: 0, stdout: `${BEFORE}${DOCUMENTS(copy.repo, run, "2 paths, each a document")}`, stderr: "", pnpm: [] });
    expect(readFileSync(join(copy.repo, RUN_AT), "utf8")).toBe(`${before}\n${line(copy.repo, "no test file", RANGE(run), "passed", "")}`);
    // `--decide`, which `check.yml` runs, still reads from the base it is given.
    expect(gate(copy, ["--decide", "--base", RELEASE]).stdout).toBe("suite\n");
  });

  it("names the run's commit as the base where its run block holds the plugin line AgenticSeal 0.50.0's gate writes, so a merge of the base that brought documents alone runs no test file (#734)", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo, undefined, "0.50.0");
    mergedRelease(copy.repo, (repo) => write(repo, "CLAUDE.md", "# Notes\n\nA heavy check runs where its input changed.\n"));
    expect(gate(copy)).toEqual({ status: 0, stdout: `${BEFORE}${DOCUMENTS(copy.repo, run, "2 paths, each a document")}`, stderr: "", pnpm: [] });
  });

  it("reads the change since the run where a merge of the base after the run brought a code file, though the branch changed documents alone, and runs every test file where Check inputs does not read", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    const run = ranAt(copy.repo);
    mergedRelease(copy.repo, (repo) => write(repo, "apps/desktop/src/y.ts", "export const y = 1;\n"));
    expect(gate(copy)).toEqual({
      status: 0,
      stdout: `${BEFORE}${SINCE_RUN(run)} holds apps/desktop/src/y.ts, which is no document; the entry install of Check inputs in agentory/config.json names no list of paths, which the suite's harness is read from, so the typecheck and every test file run.\n${line(copy.repo, "the typecheck and every test file", RANGE(run))}${NO_SKIPPED(copy.repo)}The lines stand in ${RUN_AT}.\n`,
      stderr: "",
      pnpm: EVERY,
    });
  });

  it("reads from the nearest base, as a first gate, where no run stands, where the run names a commit HEAD does not hold or none of the repository, where the run line stands in no block, where no routing names HEAD's branch or two do, and where HEAD is on no branch", async () => {
    const histories: [string, (repo: string) => void][] = [
      ["a run of a commit HEAD does not hold", (repo) => void ranAt(repo, git(repo, "commit-tree", "HEAD^{tree}", "-m", "aside").trim())],
      ["a run of no commit of the repository", (repo) => void ranAt(repo, "f".repeat(40))],
      ["a run line outside a block", (repo) => {
        write(repo, RUN_AT, `# Broad gate: 1-x\n\nrun: ${git(repo, "rev-parse", "HEAD").trim()} against ${git(repo, "rev-parse", RELEASE).trim()}\n`);
        commitAll(repo, "chore: a run written by hand");
      }],
      ["a run block that holds a second line", (repo) => {
        write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${git(repo, "rev-parse", "HEAD").trim()} against ${git(repo, "rev-parse", RELEASE).trim()}\nby: a person\n\`\`\`\n`);
        commitAll(repo, "chore: a run block written by hand");
      }],
      ["a run block whose plugin line names no release", (repo) => void ranAt(repo, undefined, "v0.50.0")],
      ["a run block whose plugin line stands twice", (repo) => {
        write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${git(repo, "rev-parse", "HEAD").trim()} against ${git(repo, "rev-parse", RELEASE).trim()}\nplugin: 0.50.0\nplugin: 0.50.0\n\`\`\`\n`);
        commitAll(repo, "chore: a run block with two plugin lines");
      }],
      ["a run block whose plugin line stands above its run line", (repo) => {
        write(repo, RUN_AT, `# Broad gate: 1-x\n\n\`\`\`iadd\nplugin: 0.50.0\nrun: ${git(repo, "rev-parse", "HEAD").trim()} against ${git(repo, "rev-parse", RELEASE).trim()}\n\`\`\`\n`);
        commitAll(repo, "chore: a run block with its plugin line first");
      }],
      ["a fence left open below the run block", (repo) => {
        ranAt(repo);
        write(repo, RUN_AT, `${readFileSync(join(repo, RUN_AT), "utf8")}\n\`\`\`iadd\nrun: ${"e".repeat(40)} against ${"e".repeat(40)}\n`);
        commitAll(repo, "chore: a block left open");
      }],
      ["a routing whose Branch row stands twice", (repo) => {
        write(repo, "agentory/threads/1-x/routing.md", `${readFileSync(join(repo, "agentory/threads/1-x/routing.md"), "utf8")}| Branch | topic |\n`);
        commitAll(repo, "docs: a second Branch row");
        ranAt(repo);
      }],
      ["a routing of another branch", (repo) => {
        routed(repo, "another");
        ranAt(repo);
      }],
      ["two routings that name the branch", (repo) => {
        ranAt(repo);
        write(repo, "agentory/threads/2-y/routing.md", readFileSync(join(repo, "agentory/threads/1-x/routing.md"), "utf8"));
        commitAll(repo, "docs: a second routing of the branch");
      }],
      ["a detached HEAD", (repo) => {
        ranAt(repo);
        git(repo, "checkout", "--quiet", "--detach");
      }],
    ];
    for (const [name, make] of histories) {
      const copy = await repository.copy(cleanups);
      routed(copy.repo);
      write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
      commitAll(copy.repo, "feat: the branch's code");
      make(copy.repo);
      const ran = gate(copy);
      const since = `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
      expect([ran.status, ran.pnpm], name).toEqual([0, EVERY]);
      const before = `${LEG}${GREW_NONE}${name === "a detached HEAD" ? "The records were not checked: HEAD stands on no branch, and the check reads the work item from the branch's name.\n" : UNCHECKED}`;
      expect(ran.stdout.startsWith(`${before}${since} holds apps/desktop/src/x.ts, which is no document${FIRST}${line(copy.repo, "the typecheck and every test file", `for the change since ${RELEASE} at ${copy.release.slice(0, 12)}`)}`), name).toBe(true);
    }
  });

  it("names the run's commit as the base where only the run's record followed it, and the commit of the line its own run wrote once the working tree changes code after that run", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    // The run's record is the one commit after the run, so the change is the record alone.
    expect(gate(copy).stdout).toBe(`${BEFORE}${DOCUMENTS(copy.repo, run, "1 path, a document")}`);
    // That gate's line names HEAD, the record's commit, which is now the last run.
    const recordedAt = git(copy.repo, "rev-parse", "HEAD").trim();
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 6;\n");
    expect(gate(copy).stdout).toBe(
      `${BEFORE}${SINCE_RUN(recordedAt)} holds apps/desktop/src/x.ts, which is no document; the entry install of Check inputs in agentory/config.json names no list of paths, which the suite's harness is read from, so the typecheck and every test file run.\n${line(copy.repo, "the typecheck and every test file", RANGE(recordedAt))}${NO_SKIPPED(copy.repo)}The lines stand in ${RUN_AT}.\n`,
    );
  });

  // The notice reads the nearest base though the run decides the suite, so a notice that fails there must change nothing the run decides.
  it("says in one line that the notice failed and goes on to the gate's own reading with its exit code, where the nearest base shares no history with HEAD and where no base can be read for a HEAD with no commit (S13 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    const decided = DOCUMENTS(copy.repo, run, "1 path, a document");
    const aside = git(copy.repo, "commit-tree", "HEAD^{tree}", "-m", "aside").trim();
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, aside);
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}The notice of the files past the guide against ${RELEASE} failed: git merge-base ${aside} HEAD exited 1.\n${unchecked("HEAD")}${decided}`, stderr: "", pnpm: [] });
    // A HEAD with no commit stops the reading of the nearest base itself, and then the gate's own reading of it, at the code it ends with without the notice.
    const unborn = await repository.copy(cleanups);
    git(unborn.repo, "checkout", "--quiet", "--orphan", "unborn");
    const ran = gate(unborn);
    const failed = ran.stderr.trim();
    expect(failed).toMatch(/^git rev-list --count refs\/remotes\/origin\/main\.\.HEAD exited 128: \S/u);
    expect(ran).toEqual({ status: 1, stdout: `${LEG}No base could be read, so the notice names no file past the guide and the records are not checked: ${failed.split("\n").join(" ")}\n`, stderr: `${failed}\n`, pnpm: [] });
  });
});

describe("the notice of the files past the guide", () => {
  it("prints after the documents' leg each file past the guide that the change since the nearest base grew, and exits with the run's code, and prints no notice with --decide (S13 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/big.ts", "export {};\n".repeat(GUIDE + 1));
    const ran = gate(copy, [], { PNPM_EXIT: "3" });
    expect(ran).toEqual({
      status: 3,
      stdout: `${LEG}apps/desktop/src/big.ts: ${GUIDE + 1} lines, past the guide of ${GUIDE}, and no file at this path at the merge base with ${RELEASE}.\n${UNCHECKED}The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/big.ts, which is no document${FIRST}${NO_RECORD}`,
      stderr: "",
      pnpm: EVERY,
    });
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/big.ts, which is no document.\n`, pnpm: [] });
  });

  // Mode 000 stops a read only for a user who is not root, as the runner of `check` and a person's session are.
  it("says in one line that the notice failed where a file under the folders cannot be read, naming the file, and exits with the run's code (S13 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/locked.ts", "export {};\n");
    const locked = join(copy.repo, "apps/desktop/src/locked.ts");
    chmodSync(locked, 0o000);
    cleanups.push(() => chmodSync(locked, 0o644));
    const ran = gate(copy, [], { PNPM_EXIT: "3" });
    const [leg, said, ...rest] = ran.stdout.split("\n");
    expect(`${leg}\n`).toBe(LEG);
    expect(said).toMatch(new RegExp(`^The notice of the files past the guide against ${RELEASE.replaceAll(".", "\\.")} failed: apps/desktop/src/locked\\.ts could not be read: EACCES: `, "u"));
    expect({ ...ran, stdout: rest.join("\n") }).toEqual({
      status: 3,
      stdout: `${UNCHECKED}The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/locked.ts, which is no document${FIRST}${NO_RECORD}`,
      stderr: "",
      pnpm: EVERY,
    });
  });
});

describe("the check of the records (H3 of #1148)", () => {
  const RECORD = "agentory/threads/1-x/trail/gate.md";
  type Checked = { base: string; repo: string; bin: string; env: Record<string, string>; before: string };

  /**
   * A copy whose release branch holds the workflow and whose `topic` holds a
   * work item with a gate record and a change of code. The version's tag at the
   * address the workflow names holds `check` as the check, and `before` is what
   * the gate prints before that check's own lines.
   */
  async function checked(check: string): Promise<Checked> {
    const copy = await repository.copy(cleanups);
    write(copy.repo, ".github/workflows/owlery-inspection.yml", workflowText("9.9.9"));
    commitAll(copy.repo, "chore: the workflow of the check");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
    write(copy.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
    write(copy.repo, RECORD, "# Broad gate: 1-x\n");
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    commitAll(copy.repo, "feat: x");
    const { repo: owlery } = temporaryRepository("owlery.git", join(copy.base, "github"));
    write(owlery, "pr-check/skills/code-review/scripts/chain_check.py", check);
    commitAll(owlery, "the check");
    git(owlery, "tag", "v9.9.9");
    const short = (name: string, at = copy.repo): string => git(at, "rev-parse", name).trim();
    const before = `${LEG}${GREW_NONE}The records check judges topic at ${short("HEAD").slice(0, 12)} against ${RELEASE} at ${short(RELEASE).slice(0, 12)}, as a ready pull request.\nThe run differs from the job's: it was given no body with --body <file>, so the pull request's body is not read.\nThe check is the one at v9.9.9 of https://github.com/MichaelYcJo/owlery.git, commit ${short("HEAD", owlery)}.\n`;
    return { ...copy, env: insteadOf(join(copy.base, "github")), before };
  }

  /** Git's `insteadOf`, which hands the address the workflow names to the folder `at`. */
  const insteadOf = (at: string): Record<string, string> => ({ GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: `url.file://${at}/.insteadOf`, GIT_CONFIG_VALUE_0: "https://github.com/MichaelYcJo/" });

  it("stops with 1 where the check refuses, handed --inspecting and the nearest base, after the notice, with the refusal printed, no typecheck, no test file and no line in the record, and runs no check with --decide (S10, S11)", async () => {
    const copy = await checked("import sys\nprint('refused', *sys.argv[1:])\nsys.exit(1)\n");
    expect(gate(copy, [], copy.env)).toEqual({
      status: 1,
      stdout: `${copy.before}refused --baseline ${git(copy.repo, "rev-parse", RELEASE).trim()} --inspecting\nThe check refuses these records, and the job would refuse the pull request.\nSo the typecheck does not run, no test file runs, and the gate writes no line and fails with 1.\n`,
      stderr: "",
      pnpm: [],
    });
    expect(git(copy.repo, "status", "--porcelain")).toBe("");
    expect(gate(copy, ["--decide", "--base", RELEASE], copy.env)).toMatchObject({ status: 0, stdout: "suite\n", pnpm: [] });
  });

  it("runs against the release branch where it and origin/main leave HEAD as many commits, so the check its workflow names judges and not the released one (H3)", async () => {
    const copy = await checked("import sys\nprint('the released check')\nsys.exit(1)\n");
    const cut = git(copy.repo, "rev-parse", RELEASE).trim();
    git(copy.repo, "update-ref", "refs/remotes/origin/main", cut);
    git(copy.repo, "checkout", "--quiet", "-b", "moving", RELEASE);
    write(copy.repo, ".github/workflows/owlery-inspection.yml", workflowText("9.9.10"));
    commitAll(copy.repo, "chore: the version moves on the release branch");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
    git(copy.repo, "checkout", "--quiet", "topic");
    const owlery = join(copy.base, "github", "owlery.git");
    write(owlery, "pr-check/skills/code-review/scripts/chain_check.py", "print('the newer check')\n");
    commitAll(owlery, "the newer check");
    git(owlery, "tag", "v9.9.10");
    const counts = ["origin/main", RELEASE].map((ref) => git(copy.repo, "rev-list", "--count", `${ref}..HEAD`).trim());
    expect(counts).toEqual(["1", "1"]);
    const ran = gate(copy, [], copy.env);
    expect(ran.stdout).toContain(` against ${RELEASE} at ${git(copy.repo, "rev-parse", RELEASE).trim().slice(0, 12)}, as a ready pull request.\n`);
    expect(ran.stdout).toContain("\nthe newer check\n");
    expect([ran.status, ran.pnpm]).toEqual([0, EVERY]);
  });

  it("goes on to its course, with the exit code the course gives, where the check refuses nothing, where its address does not answer and where it stopped at an error, each said in one line (S11)", async () => {
    const passing = await checked("print('passed')\n");
    const course = `The change since ${RELEASE} at ${git(passing.repo, "rev-parse", RELEASE).trim().slice(0, 12)} holds apps/desktop/src/x.ts, which is no document${FIRST}${NO_RECORD}`;
    const passed = gate(passing, [], { ...passing.env, PNPM_EXIT: "3" });
    expect([passed.status, passed.pnpm]).toEqual([3, EVERY]);
    expect(passed.stdout).toBe(`${passing.before}passed\nThe check refuses nothing that stands before the inspection.\n${course}`);

    const away = gate(passing, [], { ...insteadOf(join(passing.base, "nowhere")), PNPM_EXIT: "3" });
    expect([away.status, away.pnpm]).toEqual([3, EVERY]);
    expect(away.stdout).toMatch(/\nThe records were not checked: The check's copy could not be taken from https:\/\/github\.com\/MichaelYcJo\/owlery\.git: fatal: .+\nThe change since /u);
    expect(away.stdout.endsWith(course)).toBe(true);

    const faulty = await checked("raise ValueError('a fault')\n");
    const stopped = gate(faulty, [], { ...faulty.env, PNPM_EXIT: "3" });
    expect([stopped.status, stopped.pnpm]).toEqual([3, EVERY]);
    expect(stopped.stdout).toMatch(/\nThe records were not checked: The check stopped before it had judged the records: Traceback .* ValueError: a fault\nThe change since /u);
  });

  it("judges the branch OWLERY_GATE_BRANCH names where HEAD is on none, and hands it to the check as a job of a pull request does (S23 of #2028)", async () => {
    const copy = await checked("import os\nimport sys\nprint('refused', os.environ.get('GITHUB_HEAD_REF'))\nsys.exit(1)\n");
    git(copy.repo, "checkout", "--quiet", "--detach");
    const ran = gate(copy, [], { ...copy.env, OWLERY_GATE_BRANCH: "topic" });
    expect(ran).toMatchObject({ status: 1, pnpm: [] });
    expect(ran.stdout.startsWith(`${copy.before}refused topic\nThe check refuses these records`)).toBe(true);
  });
});

describe("the load in the gate's line (R8 of #1011)", () => {
  /** The first gate's lines once the change holds apps/desktop/src/x.ts, with the load `load` gives, and where the line stands. */
  const ran = (repo: string, release: string, load: string): string =>
    `The change since ${RELEASE} at ${release.slice(0, 12)} holds apps/desktop/src/x.ts, which is no document${FIRST}${line(repo, "the typecheck and every test file", `for the change since ${RELEASE} at ${release.slice(0, 12)}`, "passed", load)}${PRINTED_RUN(repo)}`;

  it("starts the run at once where the load is over the cores, and its line says the load when the run started and when it ended", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const over = gate(copy, [], { OWLERY_GATE_LOAD: "9.00" });
    expect([over.status, over.stdout, over.pnpm]).toEqual([0, `${BEFORE}${ran(copy.repo, copy.release, " The 1-minute load was 9.00 when the run started and 9.00 when it ended, on 4 cores.")}`, EVERY]);
    // The first reading is the start's and the second the end's.
    const eased = gate(copy, [], { OWLERY_GATE_LOAD: "9.00,2.50" });
    expect(eased.stdout).toBe(`${BEFORE}${ran(copy.repo, copy.release, " The 1-minute load was 9.00 when the run started and 2.50 when it ended, on 4 cores.")}`);
  });

  it("says in its line that the load was not read where the machine gives no load or no count of cores", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    for (const env of [{ OWLERY_GATE_LOAD: "none" }, { OWLERY_GATE_CORES: "none" }] as Record<string, string>[]) {
      const loaded = gate(copy, [], env);
      expect([loaded.status, loaded.stdout, loaded.pnpm], JSON.stringify(env)).toEqual([0, `${BEFORE}${ran(copy.repo, copy.release, " The machine's load was not read.")}`, EVERY]);
    }
  });

  it("reads no load and writes no line with --decide", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const decided = gate(copy, ["--decide", "--base", RELEASE], { OWLERY_GATE_LOAD: "9.00" });
    expect(decided).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/x.ts, which is no document.\n`, pnpm: [] });
  });
});

describe("the gate's refusals", () => {
  it("stops at the documents' leg where it fails, with its lines and its code, and runs no typecheck and no test file", async () => {
    const copy = await repository.copy(cleanups);
    rmSync(join(copy.repo, "docs/product.ko.md"));
    expect(gate(copy)).toEqual({ status: 1, stdout: "", stderr: "docs/product.md has no Korean twin docs/product.ko.md.\n", pnpm: [] });
  });

  it("says with --work-item, of the pull request's head and its branch, named where one routing.md at that commit names the branch in its one Branch row, and none where the base alone holds it, where no one or two do, where the row stands twice or in another spelling, and where the name is a piece of another's or holds what a pattern or a shell reads (S12, S16 of #1651)", async () => {
    const copy = await repository.copy(cleanups);
    const routing = (item: string, ...branches: string[]): void => write(copy.repo, `agentory/threads/${item}/routing.md`, `# Routing\n\n| Axis | Answer |\n|---|---|\n${branches.map((branch) => `| Branch | ${branch} |\n`).join("")}`);
    const asked = (branch: string, head = "HEAD"): Ran => gate(copy, ["--work-item", "--head", head, "--branch", branch]);
    routing("1-x", "topic");
    routing("2-x", "fix/$(touch made)`touch made`;.*");
    routing("3-x", "shared");
    routing("4-x", "shared");
    routing("5-x", "twice", "twice");
    write(copy.repo, "agentory/threads/6-x/routing.md", "|Branch|spelt|\n");
    write(copy.repo, "agentory/threads/7-x/frame/routing.md", "| Branch | deeper |\n");
    commitAll(copy.repo, "docs: route");
    const head = git(copy.repo, "rev-parse", "HEAD").trim();
    // What the job checks out is the merge into a base that holds more: the head alone is read.
    routing("8-x", "later");
    commitAll(copy.repo, "the base's work item");
    expect(asked("topic", head)).toEqual({ status: 0, stdout: "named\n", stderr: `agentory/threads/1-x/routing.md at the head ${head.slice(0, 12)} names the branch topic in its one Branch row, so its work item's broad gate runs the test files.\n`, pnpm: [] });
    expect(asked("fix/$(touch made)`touch made`;.*", head).stdout).toBe("named\n");
    expect(asked("later", head)).toEqual({ status: 0, stdout: "none\n", stderr: `No routing.md of agentory/threads/ at the head ${head.slice(0, 12)} names the branch later in its one Branch row, so no record of a broad gate stands for this pull request.\n`, pnpm: [] });
    expect(asked("shared", head)).toEqual({ status: 0, stdout: "none\n", stderr: `agentory/threads/3-x/routing.md and agentory/threads/4-x/routing.md at the head ${head.slice(0, 12)} each name the branch shared, which is not one work item, so no record of a broad gate stands for this pull request.\n`, pnpm: [] });
    for (const branch of ["twice", "spelt", "deeper", "topi", "opic", "t.pic", ".*", "fix/x", "docs/settle-release-1.0.0"]) expect(asked(branch, head).stdout, branch).toBe("none\n");
    expect(existsSync(join(copy.repo, "made"))).toBe(false);
  });

  it("refuses with --work-item a head that names no commit, with --reading a base that names none, and either with an argument missing, and starts nothing (S16 of #1651)", async () => {
    const copy = await repository.copy(cleanups);
    expect(gate(copy, ["--work-item", "--head", "", "--branch", "topic"])).toEqual({ status: 1, stdout: "", stderr: "--head  names no commit of this repository.\n", pnpm: [] });
    expect(gate(copy, ["--reading", "--base", "origin/gone"])).toEqual({ status: 1, stdout: "", stderr: "--base origin/gone names no commit of this repository.\n", pnpm: [] });
    for (const args of [["--work-item", "--head", "HEAD"], ["--work-item", "--head", "HEAD", "topic"], ["--reading"], ["--reading", "--base"]]) expect(gate(copy, args), args.join(" ")).toEqual({ status: 1, stdout: "", stderr: USAGE, pnpm: [] });
  });

  it("refuses with --decide a base that names no commit, and a --decide with no base or with more arguments", async () => {
    const copy = await repository.copy(cleanups);
    expect(gate(copy, ["--decide", "--base", "origin/gone"])).toEqual({ status: 1, stdout: "", stderr: "--base origin/gone names no commit of this repository.\n", pnpm: [] });
    expect(gate(copy, ["--decide"])).toEqual({ status: 1, stdout: "", stderr: USAGE, pnpm: [] });
    expect(gate(copy, ["--decide", "--base", RELEASE, "--again"])).toEqual({ status: 1, stdout: "", stderr: USAGE, pnpm: [] });
  });
});

describe("the documents the suite reads and the places it reaches by their paths", () => {
  const top = join(__dirname, "..", "..", "..");
  /** A map of `scripts/suite-reads.mjs` as its entries, each path with its readers. */
  const entries = (map: object): [string, readonly string[]][] => Object.entries(map as Record<string, readonly string[]>);

  it("gives each document by its path under the repository's top to a test file the list names among its readers, and throws for a path the list does not name and for a reader it does not name", () => {
    expect(entries(SUITE_READERS).map(([read, readers]) => ownFile(read, join(top, readers[0] ?? "")))).toEqual(SUITE_READS.map((read) => join(top, read)));
    expect(() => ownFile("docs/product.md", __filename)).toThrow("The suite reads docs/product.md of this repository, which scripts/suite-reads.mjs does not name. Add it there, so a change of it alone runs the suite.");
    expect(() => ownFile("docs/design.md", __filename)).toThrow("apps/desktop/test/repository-gate.test.ts opens docs/design.md, and SUITE_READERS of scripts/suite-reads.mjs does not name it among the readers of docs/design.md. Add it there, so the listing of the test files that read given paths names it.");
  });

  it("gives each place, a file or a folder, by its path under the repository's top to a reader the map names among its readers, and each place a case reads whole to that case, and throws for a place neither map names and for a reader neither names (S7)", () => {
    expect(entries(PATH_READERS).map(([place, readers]) => ownPath(place, join(top, readers[0] ?? "")))).toEqual(Object.keys(PATH_READERS).map((place) => join(top, place)));
    const walked = entries(WALK_READERS).flatMap(([place, readers]) => readers.map((reader) => [place, reader] as const));
    expect(walked.map(([place, reader]) => ownPath(place, join(top, reader)))).toEqual(walked.map(([place]) => join(top, place)));
    expect(() => ownPath("scripts/new.mjs", __filename)).toThrow("A case reaches scripts/new.mjs of this repository by its path, which PATH_READERS of scripts/suite-reads.mjs does not name. Add it there with the files that reach it, so the listing of the test files that read given paths names them.");
    expect(() => ownPath("scripts/documents-check.mjs", __filename)).toThrow("apps/desktop/test/repository-gate.test.ts reaches scripts/documents-check.mjs, and PATH_READERS of scripts/suite-reads.mjs does not name it among the readers of scripts/documents-check.mjs. Add it there, so the listing of the test files that read given paths names it.");
    // A path under a folder the map names is no place of it: a case reaches the folder and joins the rest.
    expect(() => ownPath("pr-check/lib", __filename)).toThrow("A case reaches pr-check/lib of this repository by its path, which PATH_READERS");
  });

  it("names in the three maps only files and folders the tree holds, each place with no trailing `/` and no document or folder of documents among them, whose change alone would run no reader, and each reader under `apps/desktop/test/`, so a path moved or removed fails here and not as a listing that names nothing (S7)", () => {
    for (const [path, readers] of [...entries(SUITE_READERS), ...entries(PATH_READERS), ...entries(WALK_READERS)]) for (const file of [path, ...readers]) expect(existsSync(join(top, file)), file).toBe(true);
    for (const [place, readers] of entries(PATH_READERS)) {
      expect(place.endsWith("/"), place).toBe(false);
      expect(isDocument(place) || isDocument(`${place}/`), `${place} is a document, whose readers stand in SUITE_READERS`).toBe(false);
      for (const reader of readers) expect(reader.startsWith("apps/desktop/test/"), reader).toBe(true);
    }
  });
});
