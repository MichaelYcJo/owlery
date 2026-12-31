// layer: process
// What a run of the broad gate takes (`scripts/gate-course.mjs`, which
// `scripts/gate.mjs` runs after its documents' leg, its notice and its check
// of the records, which finds no workflow here and so runs nothing), and the
// line it writes of the run into the work item's record
// (`scripts/gate-record.mjs`; rows R1 to R4, R6 to R8 of #1011), and what the
// run of a pull request that no work item names takes, which the job `reading`
// of `check.yml` makes with `--reading` (S10, S11 and S14 of #1651). Each case
// takes a copy of one repository built once for the file: a commit on `main`,
// a release branch one commit further on, with remote-tracking branches of
// `origin` for both, and the branch `topic` cut from it, which the routing of
// the work item `1-x` names. Its test folder holds `a.test.ts` of the layer
// `logic`, which reads `helper.ts` and the product's `src/x.ts`, `b.test.ts`
// of the layer `process`, which reads `src/y.ts`, and the built-app file
// `c.test.ts`; no file reads `src/z.ts`. `Check inputs` gives `test:app` the
// folder `assets/` alone. The gate's commands are a stand-in `pnpm` first on
// PATH, which notes each call and the variable `OWLERY_TEST_SLOW` a run of
// test files was given, writes the reporter's record a case gives, and exits
// with the code a case gives the typecheck and the run. The gate runs
// `scripts/gate.mjs` itself, and its listing of the files that read a change
// is this checkout's, over the copy's tree. The line of the files a run
// skipped whole (`scripts/gate-skipped.mjs`, #1140) is read from that record
// and from the copy's `apps/desktop/package.json`. The cases of a moved
// version (S8 and S9 of #561) give the copy a `version-files.test.ts`, which
// `scripts/suite-reads.mjs` declares a reader of that file.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CALM, CALM_LOAD } from "./gate-load-lines";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const GATE = ownPath("scripts/gate.mjs", __filename);
const RELEASE = "origin/release/v0.5.0";
const RECORD = "agentory/threads/1-x/trail/gate.md";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A document with a heading and a table, which the documents' leg passes beside its twin. */
const DOCUMENT = "# A title\n\n| a | b |\n|---|---|\n";

/** Writes `text` at `path` of the repository, making its folders. */
function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

/** Stages every change and commits it, and gives the commit. */
function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** The stand-in `pnpm`: it notes each call, and for a run of test files the variable of the slowed run, and copies the record `PNPM_RECORD` names, where it names one, to the file `OWLERY_TEST_FAILURES` names. */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ "$4" = "typecheck" ]; then exit "${TYPECHECK_EXIT:-0}"; fi',
  'printf "%s\\n" "${OWLERY_TEST_SLOW-unset}" >> "$PNPM_SLOW"',
  'if [ -n "$PNPM_RECORD" ]; then cp "$PNPM_RECORD" "$OWLERY_TEST_FAILURES"; fi',
  'exit "${TEST_EXIT:-0}"',
].join("\n");

function built() {
  const made = temporaryRepository();
  for (const path of ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md"]) write(made.repo, path, DOCUMENT);
  write(made.repo, "CLAUDE.md", "# Notes\n");
  write(made.repo, "agentory/README.md", "# What IADD keeps in agentory/\n");
  write(made.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "node scripts/gate.mjs", "Check inputs": { install: [":(glob)**/package.json", "pnpm-lock.yaml"], "test:app": ["apps/desktop/assets/"] } })}\n`);
  write(made.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
  write(made.repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop" }\n');
  write(made.repo, "apps/desktop/vitest.config.mts", 'export default { test: { include: ["test/**/*.test.ts"] } };\n');
  write(made.repo, "apps/desktop/scripts/tool.mjs", "export {};\n");
  write(made.repo, "apps/desktop/assets/icon.txt", "an icon\n");
  for (const name of ["x", "y", "z"]) write(made.repo, `apps/desktop/src/${name}.ts`, `export const ${name} = 1;\n`);
  write(made.repo, "apps/desktop/test/helper.ts", "export const helper = 1;\n");
  write(made.repo, "apps/desktop/test/a.test.ts", '// layer: logic\nimport { x } from "../src/x";\nimport { helper } from "./helper";\nexport const a = helper + x;\n');
  write(made.repo, "apps/desktop/test/b.test.ts", '// layer: process\nimport { y } from "../src/y";\nexport const b = y;\n');
  write(made.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 1;\n");
  commitAll(made.repo, "first documents and code");
  git(made.repo, "update-ref", "refs/remotes/origin/main", "HEAD");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 2;\n");
  const release = commitAll(made.repo, "the release's code");
  git(made.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
  git(made.repo, "checkout", "--quiet", "-b", "topic");
  const bin = join(made.base, "bin");
  mkdirSync(bin);
  standIn(join(bin, "pnpm"), PNPM);
  return { base: made.base, repo: made.repo, bin, release };
}

const repository = world(built);

type Copy = { base: string; repo: string; bin: string; release: string };
type Ran = { status: number | null; stdout: string; stderr: string; pnpm: string[]; slow: string[] };

/**
 * Runs the gate in the copy's repository, as `node scripts/gate.mjs` runs at
 * its top, on the machine `CALM` gives it, with `env` and `args`. The variables of this
 * run's vitest and of a slowed run are left out, so the listing the gate
 * starts is a vitest of its own and the variable the stand-in notes is the
 * gate's.
 */
function gate(copy: Copy, env: Record<string, string> = {}, args: string[] = []): Ran {
  const calls = join(copy.base, "pnpm-calls");
  const slow = join(copy.base, "pnpm-slow");
  writeFileSync(calls, "");
  writeFileSync(slow, "");
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_TEST_SLOW", "OWLERY_BACKGROUND", "OWLERY_GATE_NOTES", "OWLERY_GATE_BRANCH"].includes(name)));
  const ran = spawnSync(process.execPath, [GATE, ...args], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, PNPM_SLOW: slow, ...CALM, ...env },
    timeout: 60_000,
    killSignal: "SIGKILL",
  });
  const lines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line !== "");
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr, pnpm: lines(calls), slow: lines(slow) };
}

/** The commit HEAD names in the copy. */
const headOf = (copy: Copy): string => git(copy.repo, "rev-parse", "HEAD").trim();

/** A line of the gate's at `head`, as `scripts/gate-record.mjs` writes it. */
const line = (head: string, what: string, range: string, result = "passed", load = CALM_LOAD): string => `The gate at ${head.slice(0, 12)} ran ${what} ${range}: ${result}.${load}`;

/** The range of a change read since the release branch, at its commit. */
const SINCE_RELEASE = (copy: Copy): string => `for the change since ${RELEASE} at ${copy.release.slice(0, 12)}`;

/** The range of a change read since the last run at `commit`. */
const SINCE_RUN = (commit: string): string => `for the change since its last run at ${commit.slice(0, 12)}`;

/** The opening of the line of why, for a change read since the last run at `commit`. */
const CHANGE_SINCE_RUN = (commit: string): string => `The change since the last run of ${RECORD} at ${commit.slice(0, 12)}`;

/** The calls of the stand-in for the typecheck and for a run of `files`, each from the app's folder, or of every file where none is given. */
const TYPECHECK = "--filter @owlery/desktop run typecheck";
const run = (...files: string[]): string => ["--filter @owlery/desktop run test", ...files].join(" ");

/** The line below a run's at `head` where the run's record names no list of the files it skipped whole, for the reason `why`. */
const NO_RECORD = (head: string, why: string): string => `The run at ${head.slice(0, 12)} left no record of the files it skipped whole: ${why}.`;

/** Commits the record with `lines`, below its heading, and gives the commit. */
const recorded = (copy: Copy, lines: string[]): string => {
  write(copy.repo, RECORD, `# Broad gate: 1-x\n\n${lines.join("\n\n")}\n`);
  return commitAll(copy.repo, "chore: the gate's record");
};

describe("a work item's first gate (R1)", () => {
  it("runs the typecheck and every test file, whatever the listing names, sets OWLERY_TEST_SLOW for no run, and writes its line with the base's name and commit into the work item's record", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    write(copy.repo, "apps/desktop/test/b.test.ts", '// layer: process\nimport { y } from "../src/y";\nexport const b = y + 1;\n');
    commitAll(copy.repo, "feat: z and b");
    const ran = gate(copy);
    const head = headOf(copy);
    // The stand-in wrote no record of the run, so the line below the run's says so.
    const written = `${line(head, "the typecheck and every test file", SINCE_RELEASE(copy))}\n${NO_RECORD(head, "the reporter wrote no record of the run")}`;
    expect(ran).toMatchObject({ status: 0, stderr: "", pnpm: [TYPECHECK, run()], slow: ["unset"] });
    expect(ran.stdout).toContain(`The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/z.ts, which is no document, and the gate has no last run in this work item, so the typecheck and every test file run.\n${written}\nThe lines stand in ${RECORD}.\n`);
    expect(readFileSync(join(copy.repo, RECORD), "utf8")).toBe(`# Broad gate: 1-x\n\n${written}\n`);
  });

  it("writes no line and runs no test file where the typecheck fails, and exits with its code", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const ran = gate(copy, { TYPECHECK_EXIT: "2" });
    expect(ran).toMatchObject({ status: 2, pnpm: [TYPECHECK] });
    expect(ran.stdout).toMatch(/\nThe typecheck failed with 2, so no test file runs, and the gate writes no line and fails with its code\.\n$/u);
    expect(existsSync(join(copy.repo, RECORD))).toBe(false);
  });

  it("fails with 1 where its line, with the line of the files the run skipped whole below it, cannot be written (A8 of #1140)", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const ran = gate(copy, { OWLERY_GATE_NOTES: join(copy.base, "no-such-folder", "notes.md") });
    expect(ran).toMatchObject({ status: 1, pnpm: [TYPECHECK, run()] });
    expect(ran.stdout).toMatch(/\nThe run at [0-9a-f]{12} left no record of the files it skipped whole: the reporter wrote no record of the run\.\nThe lines could not be written: ENOENT: .*, so the gate fails with 1\.\n$/u);
  });
});

describe("a gate after a run (R2, R4, R6)", () => {
  it("reads its last run from the newest line whose commit HEAD holds, past an older line HEAD holds, a line of a commit it does not hold and a line in a fence, and runs the files that read the change since it with the files that line failed in", async () => {
    const copy = await repository.copy(cleanups);
    const older = git(copy.repo, "rev-parse", "origin/main").trim();
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const ran = commitAll(copy.repo, "feat: z");
    const aside = git(copy.repo, "commit-tree", "HEAD^{tree}", "-m", "aside").trim();
    recorded(copy, [
      line(older, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`"),
      line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/c.test.ts`"),
      line(aside, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`"),
      `\`\`\`\n${line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`")}\n\`\`\``,
    ]);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/a.test.ts", "test/c.test.ts")] });
    expect(gated.stdout).toContain(
      `${CHANGE_SINCE_RUN(ran)} holds apps/desktop/src/x.ts, which is no document, so the typecheck runs, and 2 test files, apps/desktop/test/a.test.ts, apps/desktop/test/c.test.ts, which read it or the last run failed in, run.\n${line(headOf(copy), "the typecheck and 2 test files", SINCE_RUN(ran))}\n`,
    );
  });

  it("reads its last run from the run line of the record's last block where an earlier build of the gate left one and no line of the gate's stands, the block opened by `iadd` or by `aicd`, the method's new name, alike (S7 of #1426)", async () => {
    for (const opener of ["iadd", "aicd"]) {
      const copy = await repository.copy(cleanups);
      const ran = headOf(copy);
      recorded(copy, [`\`\`\`${opener}\nrun: ${ran} against ${copy.release}\nplugin: 0.50.0\n\`\`\``]);
      write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
      const gated = gate(copy);
      expect(gated, opener).toMatchObject({ status: 0, pnpm: [TYPECHECK] });
      expect(gated.stdout, opener).toContain(`${CHANGE_SINCE_RUN(ran)} holds apps/desktop/src/z.ts, which is no document, so the typecheck runs, and no test file reads it.\n`);
    }
  });

  it("runs the typecheck alone for a change of code no test file reads, and no typecheck and no file for a change of documents, each with its line and no line of the files skipped whole (A9 of #1140)", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy))]);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const code = gate(copy);
    expect(code).toMatchObject({ status: 0, pnpm: [TYPECHECK] });
    expect(code.stdout).toContain(`${CHANGE_SINCE_RUN(ran)} holds apps/desktop/src/z.ts, which is no document, so the typecheck runs, and no test file reads it.\n${line(headOf(copy), "the typecheck and no test file", SINCE_RUN(ran))}\n`);
    git(copy.repo, "checkout", "--quiet", "--", ".");
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    const documents = gate(copy);
    expect(documents).toMatchObject({ status: 0, pnpm: [] });
    // The record the run before wrote stands in the change too, a document.
    expect(documents.stdout).toContain(`${CHANGE_SINCE_RUN(ran)} is 2 paths, each a document the suite does not read, so the typecheck does not run, and no test file runs.\n${line(headOf(copy), "no test file", SINCE_RUN(ran), "passed", "")}\n`);
    for (const said of [code.stdout, documents.stdout, readFileSync(join(copy.repo, RECORD), "utf8")]) expect(said).not.toContain("The run at ");
  });

  it("runs each file the line of a second run names after `the gate failed in`, and each built-app file where the change holds a path the test:app entry selects", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [
      line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`"),
      line(ran, "1 test file", "again, since the run before failed", "passed, and the gate failed in `apps/desktop/test/b.test.ts`, which the work item's change holds"),
    ]);
    write(copy.repo, "apps/desktop/assets/icon.txt", "another icon\n");
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/b.test.ts", "test/c.test.ts")] });
    expect(gated.stdout).toContain(`${line(headOf(copy), "the typecheck and 2 test files", SINCE_RUN(ran))}\n`);
  });

  it("runs each file the line of a second run that failed names, those after `the gate failed in` among them, though the change since reaches neither, and no file the first run alone failed in", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [
      line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/a.test.ts`, `apps/desktop/test/b.test.ts`, `apps/desktop/test/c.test.ts`"),
      line(ran, "3 test files", "again, since the run before failed", "failed in `apps/desktop/test/b.test.ts`, and the gate failed in `apps/desktop/test/a.test.ts`, which the work item's change holds"),
    ]);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/a.test.ts", "test/b.test.ts")] });
    expect(gated.stdout).toContain(`${line(headOf(copy), "the typecheck and 2 test files", SINCE_RUN(ran))}\n`);
  });

  it("runs the files the last run failed in, and no typecheck, for a change of documents alone", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/a.test.ts`, `apps/desktop/test/gone.test.ts`")]);
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [run("test/a.test.ts")] });
    expect(gated.stdout).toContain(`, so the typecheck does not run, and the files the last run failed in run: apps/desktop/test/a.test.ts.\n${line(headOf(copy), "1 test file", SINCE_RUN(ran))}\n`);
  });

  it("reads the last run of the work item whose branch OWLERY_GATE_BRANCH names where HEAD is on no branch, and runs the files that read the change since it with the one that run failed in, as on that branch; without the variable, or with an empty one, it runs every file there (S23 of #2028)", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`")]);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    commitAll(copy.repo, "feat: x");
    git(copy.repo, "checkout", "--quiet", "--detach");
    // A gate that finds no work item prints its line only, so the record is the same for each run but the last.
    for (const env of [{}, { OWLERY_GATE_BRANCH: "" }] as Record<string, string>[]) {
      const unnamed = gate(copy, env);
      expect(unnamed, JSON.stringify(env)).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
      expect(unnamed.stdout).toContain("and the gate has no last run in this work item, so the typecheck and every test file run.\n");
    }
    const named = gate(copy, { OWLERY_GATE_BRANCH: "topic" });
    expect(named).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/a.test.ts", "test/b.test.ts")] });
    expect(readFileSync(join(copy.repo, RECORD), "utf8")).toContain(line(headOf(copy), "the typecheck and 2 test files", SINCE_RUN(ran)));
  });

  it("reads the work item of the branch OWLERY_GATE_BRANCH names, and not the one HEAD's branch names (S23 of #2028)", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy))]);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    expect(gate(copy, { OWLERY_GATE_BRANCH: "another" })).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(gate(copy)).toMatchObject({ status: 0, pnpm: [TYPECHECK] });
  });
});

describe("the run of a pull request that no work item names (#1651)", () => {
  /** The arguments the job `reading` gives the gate, for a pull request into the release branch. */
  const READING = ["--reading", "--base", RELEASE];

  /** Commits the change `write` makes on `topic`, then, as GitHub gives a job its pull request, stands on no branch at the merge of `topic` into a base that went on by a change of `src/y.ts`, while the base's branch has gone on past that merge. */
  function merged(copy: Copy, path: string, text: string): string {
    write(copy.repo, path, text);
    const topic = commitAll(copy.repo, "the pull request's change");
    git(copy.repo, "checkout", "--quiet", "--detach", RELEASE);
    write(copy.repo, "apps/desktop/src/y.ts", "export const y = 2;\n");
    const base = commitAll(copy.repo, "another pull request's change");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, git(copy.repo, "commit-tree", "HEAD^{tree}", "-p", base, "-m", "a later pull request").trim());
    git(copy.repo, "merge", "--quiet", "--no-edit", topic);
    return base;
  }

  it("runs the typecheck and the files that read its change alone, and no file another change of the base reaches, says which and why, and writes no record, though no last run stands (S10, S11)", async () => {
    const copy = await repository.copy(cleanups);
    const base = merged(copy, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const ran = gate(copy, {}, READING);
    expect(ran).toMatchObject({ status: 0, stderr: "", pnpm: [TYPECHECK, run("test/a.test.ts")] });
    expect(ran.stdout).toBe(
      `The change since ${RELEASE} at ${base.slice(0, 12)} holds apps/desktop/src/x.ts, which is no document, so the typecheck runs, and 1 test file, apps/desktop/test/a.test.ts, which read it, run.\n` +
        `${line(headOf(copy), "the typecheck and 1 test file", `for the change since ${RELEASE} at ${base.slice(0, 12)}`)}\n${NO_RECORD(headOf(copy), "the reporter wrote no record of the run")}\n`,
    );
    expect(git(copy.repo, "status", "--porcelain", "--untracked-files=all")).toBe("");
    expect(existsSync(join(copy.repo, ".git", "owlery-run-times"))).toBe(false);
  });

  it("runs the files that read a moved version and the built-app files the entry test:app selects, and not every file, for a move of the version alone, as after a last run (S10)", async () => {
    const copy = await repository.copy(cleanups);
    const config = JSON.parse(readFileSync(join(copy.repo, "agentory/config.json"), "utf8")) as { "Check inputs": Record<string, string[]> };
    config["Check inputs"]["test:app"] = ["apps/desktop/package.json"];
    write(copy.repo, "agentory/config.json", `${JSON.stringify(config)}\n`);
    write(copy.repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop", "version": "0.1.0" }\n');
    write(copy.repo, "apps/desktop/test/version-files.test.ts", "// layer: logic\nexport const v = 1;\n");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, commitAll(copy.repo, "a version"));
    merged(copy, "apps/desktop/package.json", '{ "name": "@owlery/desktop", "version": "0.2.0" }\n');
    const ran = gate(copy, { TEST_EXIT: "3" }, READING);
    expect(ran).toMatchObject({ status: 3, pnpm: [TYPECHECK, run("test/c.test.ts", "test/version-files.test.ts")] });
    expect(ran.stdout).toContain("and of apps/desktop/package.json the top-level version alone differs, so the typecheck runs, and 2 test files, apps/desktop/test/c.test.ts, apps/desktop/test/version-files.test.ts, which read it, run.\n");
  });

  it("runs every test file where its change holds a path of the harness, and where the listing fails, and says which (S14)", async () => {
    const harness = await repository.copy(cleanups);
    merged(harness, "apps/desktop/scripts/tool.mjs", "export const tool = 1;\n");
    const ran = gate(harness, {}, READING);
    expect(ran).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(ran.stdout).toContain(", and it holds apps/desktop/scripts/tool.mjs, a path of the suite's harness, so the typecheck and every test file run.\n");
    const failing = await repository.copy(cleanups);
    write(failing.repo, "apps/desktop/vitest.config.mts", "export default {\n");
    git(failing.repo, "update-ref", `refs/remotes/${RELEASE}`, commitAll(failing.repo, "a configuration that does not load"));
    merged(failing, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const unlisted = gate(failing, {}, READING);
    expect(unlisted).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(unlisted.stdout).toContain("; the listing of the test files that read it failed: ");
  });

  it("fails with the typecheck's code and runs no test file where the typecheck fails, and passes with the typecheck alone where no file reads the change", async () => {
    const copy = await repository.copy(cleanups);
    merged(copy, "apps/desktop/src/z.ts", "export const z = 2;\n");
    expect(gate(copy, { TYPECHECK_EXIT: "2" }, READING)).toMatchObject({ status: 2, pnpm: [TYPECHECK] });
    expect(gate(copy, {}, READING)).toMatchObject({ status: 0, pnpm: [TYPECHECK] });
  });
});

describe("a change the listing cannot answer for (R3)", () => {
  it("runs the typecheck and every test file where the change since the last run holds a path of the harness, and where Check inputs does not read, and says which", async () => {
    const harness = ["apps/desktop/scripts/tool.mjs", "apps/desktop/test/fixtures/shell.sh", "apps/desktop/vitest.config.mts", "apps/desktop/package.json"];
    for (const path of harness) {
      const copy = await repository.copy(cleanups);
      const ran = headOf(copy);
      recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy))]);
      write(copy.repo, path, "{}\n");
      const gated = gate(copy);
      expect(gated, path).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
      expect(gated.stdout, path).toContain(`, and it holds ${path}, a path of the suite's harness, so the typecheck and every test file run.\n${line(headOf(copy), "the typecheck and every test file", SINCE_RUN(ran))}\n`);
    }
    const unread = await repository.copy(cleanups);
    const ran = headOf(unread);
    recorded(unread, [line(ran, "the typecheck and every test file", SINCE_RELEASE(unread))]);
    write(unread.repo, "agentory/config.json", '{ "Broad gate": "node scripts/gate.mjs", "Check inputs": { "install": ["pnpm-lock.yaml"] } }\n');
    const gated = gate(unread);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(gated.stdout).toContain(`${CHANGE_SINCE_RUN(ran)} holds agentory/config.json, which the suite reads (scripts/suite-reads.mjs); the entry test:app of Check inputs in agentory/config.json names no list of paths, which the built-app files a change reaches are read from, so the typecheck and every test file run.\n`);
  });

  it("runs the typecheck and every test file where the listing fails, and says so", async () => {
    const copy = await repository.copy(cleanups);
    // A configuration vitest cannot load stands before the last run, so the change holds no path of the harness.
    write(copy.repo, "apps/desktop/vitest.config.mts", "export default {\n");
    const ran = commitAll(copy.repo, "test: a configuration that does not load");
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy))]);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(gated.stdout).toMatch(new RegExp(`holds apps/desktop/src/x\\.ts, which is no document; the listing of the test files that read it failed: .+, so the typecheck and every test file run\\.\\n${line(headOf(copy), "the typecheck and every test file", SINCE_RUN(ran)).replaceAll(".", "\\.")}\\n`, "u"));
  });
});

describe("a package.json moved since the last run (#561)", () => {
  const APP_PACKAGE = "apps/desktop/package.json";
  const READER = "apps/desktop/test/version-files.test.ts";
  const FIXTURE = "apps/desktop/test/fixtures/package.json";
  const PATCH = "patches/a-package.json";

  /** The text of a `package.json` at `version`, with `fields` beside it. */
  const packageAt = (version: string, fields: object = {}): string => `${JSON.stringify({ name: "x", version, dependencies: { a: "1.0.0" }, ...fields }, null, 2)}\n`;

  /** A copy whose last run, which failed in `failed`, read three `package.json` files and a file of the `install` entry named otherwise, each at the version 1.0.0, a lock file and a reader of the app's, with `app` as the `test:app` entry, and that run's commit. */
  async function versioned(app: string[], failed: string[] = []): Promise<{ copy: Copy; ran: string }> {
    const copy = await repository.copy(cleanups);
    for (const path of ["package.json", APP_PACKAGE, FIXTURE, PATCH]) write(copy.repo, path, packageAt("1.0.0"));
    write(copy.repo, "pnpm-lock.yaml", "a: 1.0.0\n");
    write(copy.repo, READER, "// layer: logic\nexport const v = 1;\n");
    write(copy.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "node scripts/gate.mjs", "Check inputs": { install: [":(glob)**/package.json", "pnpm-lock.yaml", "patches/"], "test:app": app } })}\n`);
    const ran = commitAll(copy.repo, "chore: the version");
    recorded(copy, [line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), failed.length === 0 ? "passed" : `failed in ${failed.map((file) => `\`${file}\``).join(", ")}`)]);
    return { copy, ran };
  }

  it("runs the typecheck, the files that read it, each built-app file where the test:app entry selects it and the files the last run failed in, for a committed move of the version alone, and says so (S8)", async () => {
    const { copy, ran } = await versioned([APP_PACKAGE], ["apps/desktop/test/b.test.ts"]);
    write(copy.repo, APP_PACKAGE, packageAt("1.0.1"));
    commitAll(copy.repo, "chore: move the version");
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/b.test.ts", "test/c.test.ts", "test/version-files.test.ts")] });
    expect(gated.stdout).toContain(`${CHANGE_SINCE_RUN(ran)} holds ${APP_PACKAGE}, which is no document, and of ${APP_PACKAGE} the top-level version alone differs, so the typecheck runs, and 3 test files, `);
    expect(gated.stdout).toContain(`${line(headOf(copy), "the typecheck and 3 test files", SINCE_RUN(ran))}\n`);
  });

  it("runs the files that read them alone for a move of two files' versions in the working tree, and names both files (S8)", async () => {
    const { copy, ran } = await versioned(["apps/desktop/assets/"]);
    for (const path of ["package.json", APP_PACKAGE]) write(copy.repo, path, packageAt("1.0.1"));
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [TYPECHECK, run("test/version-files.test.ts")] });
    expect(gated.stdout).toContain(`${CHANGE_SINCE_RUN(ran)} holds ${APP_PACKAGE}, which is no document, and of ${APP_PACKAGE} and package.json the top-level version alone differs, so the typecheck runs, and 1 test file, ${READER}, which read it, run.\n`);
  });

  it("runs every test file, and names the path, where a package.json changed in more than its version, stands or reads on one side alone, is a link, or is one of the fixtures, where a file of the install entry is no package.json, and where another path of the harness changed beside the moved version (S9)", async () => {
    const cases: [string, string, (repo: string) => void][] = [
      ["a dependency", APP_PACKAGE, (repo) => write(repo, APP_PACKAGE, packageAt("1.0.1", { dependencies: { a: "1.0.1" } }))],
      ["a file taken out", "package.json", (repo) => rmSync(join(repo, "package.json"))],
      ["a file added", "apps/desktop/extra/package.json", (repo) => write(repo, "apps/desktop/extra/package.json", packageAt("1.0.1"))],
      ["a file that does not parse", APP_PACKAGE, (repo) => write(repo, APP_PACKAGE, packageAt("1.0.1").slice(0, 20))],
      ["a link", APP_PACKAGE, (repo) => {
        write(repo, APP_PACKAGE, packageAt("1.0.1"));
        renameSync(join(repo, APP_PACKAGE), join(repo, "apps/desktop/linked.json"));
        symlinkSync("linked.json", join(repo, APP_PACKAGE));
      }],
      ["a fixture", FIXTURE, (repo) => write(repo, FIXTURE, packageAt("1.0.1"))],
      ["a file of another name", PATCH, (repo) => write(repo, PATCH, packageAt("1.0.1"))],
      ["a lock file", "pnpm-lock.yaml", (repo) => {
        write(repo, APP_PACKAGE, packageAt("1.0.1"));
        write(repo, "pnpm-lock.yaml", "a: 1.0.1\n");
      }],
    ];
    for (const [name, path, change] of cases) {
      const { copy } = await versioned([APP_PACKAGE]);
      change(copy.repo);
      const gated = gate(copy);
      expect(gated, name).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
      expect(gated.stdout, name).toContain(`, and it holds ${path}, a path of the suite's harness, so the typecheck and every test file run.\n`);
    }
  });
});

describe("the line of the test files a run skipped whole (#1140)", () => {
  /** A package whose scripts run test files through the launcher, as `apps/desktop/package.json` does, and one that names a file without it. */
  const PACKAGE = {
    name: "@owlery/desktop",
    scripts: {
      test: "node scripts/test-in-electron.mjs --all",
      "measure:launch": "OWLERY_MEASURE_LAUNCH=1 node scripts/test-in-electron.mjs test/launch.test.ts",
      "role:run": "OWLERY_ROLE_RUN=1 node scripts/test-in-electron.mjs test/role-session.test.ts",
      "role:refusal:framer": "OWLERY_ROLE_REFUSAL=framer OWLERY_PANE_ACCOUNT=a node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default",
      "korean:typed": "OWLERY_KOREAN_TYPED=1 node scripts/test-in-electron.mjs test/korean-input.test.ts && OWLERY_KOREAN_TYPED=1 OWLERY_FILE_EDIT=1 node scripts/test-in-electron.mjs test/korean-file-edit.test.ts",
      plain: "node scripts/test-in-electron.mjs test/plain.test.ts",
      names: "echo test/orphan.test.ts",
    },
  };

  /** A copy whose working tree changes code, so the gate, at a work item's first gate, runs the typecheck and every test file. */
  async function first(): Promise<Copy> {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    return copy;
  }

  /** The variable that has the stand-in write `record`, as text or as JSON, as the reporter's record of the run. */
  function recording(copy: Copy, record: unknown): Record<string, string> {
    const path = join(copy.base, "record.json");
    writeFileSync(path, typeof record === "string" ? record : JSON.stringify(record));
    return { PNPM_RECORD: path };
  }

  /** The record of a run that passed and skipped `skipped` whole. */
  const passedSkipping = (skipped: string[]): object => ({ reason: "passed", unhandled: 0, files: [], skipped });

  /** The first gate's line of the run at HEAD of `copy`, a run that passed. */
  const runLine = (copy: Copy): string => line(headOf(copy), "the typecheck and every test file", SINCE_RELEASE(copy));

  it("names below the run's line each file the run skipped whole, in the order of the paths, each with every script of apps/desktop/package.json whose command, cut at each `&&`, names it after the launcher, and the variables that command sets, or with no script, and writes the two lines together into the work item's record (A1, A5)", async () => {
    const copy = await first();
    write(copy.repo, "apps/desktop/package.json", `${JSON.stringify(PACKAGE)}\n`);
    const skipped = ["role-session", "launch", "korean-file-edit", "plain", "orphan"].map((name) => `apps/desktop/test/${name}.test.ts`);
    const ran = gate(copy, recording(copy, passedSkipping(skipped)));
    const below = [
      `The run at ${headOf(copy).slice(0, 12)} skipped 5 test files whole, so what each reaches stays unrun by this run: `,
      "`apps/desktop/test/korean-file-edit.test.ts`, run by `korean:typed` with `OWLERY_KOREAN_TYPED=1` and `OWLERY_FILE_EDIT=1`; ",
      "`apps/desktop/test/launch.test.ts`, run by `measure:launch` with `OWLERY_MEASURE_LAUNCH=1`; ",
      "`apps/desktop/test/orphan.test.ts`, run by no script of `apps/desktop/package.json`; ",
      "`apps/desktop/test/plain.test.ts`, run by `plain` with no variable; ",
      "`apps/desktop/test/role-session.test.ts`, run by `role:run` with `OWLERY_ROLE_RUN=1`, `role:refusal:framer` with `OWLERY_ROLE_REFUSAL=framer` and `OWLERY_PANE_ACCOUNT=a`.",
    ].join("");
    expect(ran).toMatchObject({ status: 0, pnpm: [TYPECHECK, run()] });
    expect(ran.stdout).toContain(`\n${runLine(copy)}\n${below}\nThe lines stand in ${RECORD}.\n`);
    expect(readFileSync(join(copy.repo, RECORD), "utf8")).toBe(`# Broad gate: 1-x\n\n${runLine(copy)}\n${below}\n`);
  });

  it("says the run skipped no test file whole where its record names none, below the run's line in the file OWLERY_GATE_NOTES names (A2)", async () => {
    const copy = await first();
    const notes = join(copy.base, "notes.md");
    const ran = gate(copy, { ...recording(copy, passedSkipping([])), OWLERY_GATE_NOTES: notes });
    expect(ran.status).toBe(0);
    expect(readFileSync(notes, "utf8")).toBe(`${runLine(copy)}\nThe run at ${headOf(copy).slice(0, 12)} skipped no test file whole.\n`);
  });

  it("says the run left no record of the files it skipped whole, and why, where its record is no JSON or holds no list `skipped`, as an older reporter's does, and passes as before (A4)", async () => {
    const cases: [string, unknown, string][] = [
      ["no JSON", "{", "the reporter's record of the run is no JSON"],
      ["an older reporter's", { reason: "passed", unhandled: 0, files: [] }, "the reporter's record of the run holds no list `skipped` of paths"],
      ["a list of no paths", { reason: "passed", unhandled: 0, files: [], skipped: [1] }, "the reporter's record of the run holds no list `skipped` of paths"],
    ];
    for (const [name, record, why] of cases) {
      const copy = await first();
      const ran = gate(copy, recording(copy, record));
      expect(ran.status, name).toBe(0);
      expect(readFileSync(join(copy.repo, RECORD), "utf8"), name).toBe(`# Broad gate: 1-x\n\n${runLine(copy)}\n${NO_RECORD(headOf(copy), why)}\n`);
    }
  });

  it("names each skipped file alone and says why no script was read where apps/desktop/package.json is absent, no JSON or holds `scripts` that is no object, and passes as before (A5)", async () => {
    const cases: [string, string | null, string][] = [
      ["absent", null, "`apps/desktop/package.json` could not be read"],
      ["no JSON", "{", "`apps/desktop/package.json` is no JSON"],
      ["scripts no object", '{ "scripts": "node x" }', "the key `scripts` of `apps/desktop/package.json` holds no object"],
    ];
    for (const [name, text, why] of cases) {
      const copy = await first();
      if (text === null) rmSync(join(copy.repo, "apps/desktop/package.json"));
      else write(copy.repo, "apps/desktop/package.json", text);
      const ran = gate(copy, recording(copy, passedSkipping(["apps/desktop/test/launch.test.ts", "apps/desktop/test/b.test.ts"])));
      expect(ran.status, name).toBe(0);
      expect(ran.stdout, name).toContain(`\n${runLine(copy)}\nThe run at ${headOf(copy).slice(0, 12)} skipped 2 test files whole, so what each reaches stays unrun by this run: \`apps/desktop/test/b.test.ts\`; \`apps/desktop/test/launch.test.ts\`. No script that runs a file was read, since ${why}.\n`);
    }
  });

  it("reads its last run from the run's line and not from the line of the skipped files below it, so the files that run failed in run again (A6)", async () => {
    const copy = await repository.copy(cleanups);
    const ran = headOf(copy);
    recorded(copy, [`${line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/b.test.ts`")}\nThe run at ${ran.slice(0, 12)} skipped 1 test file whole, so what each reaches stays unrun by this run: \`apps/desktop/test/c.test.ts\`, run by no script of \`apps/desktop/package.json\`.`]);
    const gated = gate(copy);
    expect(gated).toMatchObject({ status: 0, pnpm: [run("test/b.test.ts")] });
    expect(gated.stdout).toContain(`, so the typecheck does not run, and the files the last run failed in run: apps/desktop/test/b.test.ts.\n${line(headOf(copy), "1 test file", SINCE_RUN(ran))}\n`);
  });
});
