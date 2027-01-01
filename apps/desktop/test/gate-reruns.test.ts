// layer: process
// The broad gate's second run of the test files that failed in a run, and the
// line of each run (`scripts/gate-course.mjs` and `scripts/gate-record.mjs`,
// which `scripts/gate.mjs` runs; rows R5 to R7 of #1011), and the records of
// the times of its runs of every test file it keeps, with the list of what
// ran slower than usual of each of its runs (H9 and A17 of #1142), and the
// second run of a pull request that no work item names (S15 of #1651). Each case
// takes a copy of one repository built once for the file: a commit on `main`, a
// release branch one commit further on, with remote-tracking branches of
// `origin` for both, and the branch `topic` cut from it, whose working tree
// changes code, so that the gate, with no last run, runs the typecheck and
// every test file. The gate's commands are a stand-in `pnpm` first on PATH:
// the typecheck passes, and the `n`-th run of test files notes the record's
// path it was given, copies the record `PNPM_RECORD_<n>` names to the file
// `OWLERY_TEST_FAILURES` names, copies the records `PNPM_CASE_TIMES_<n>` and
// `PNPM_TEST_TIMES_<n>` name to the files `OWLERY_CASE_TIMES` and
// `OWLERY_TEST_TIMES` name, and exits with `PNPM_EXIT_<n>`.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SHARES } from "../scripts/slowdowns.mjs";
import { CALM, CALM_LOAD } from "./gate-load-lines";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const GATE = ownPath("scripts/gate.mjs", __filename);
const RELEASE = "origin/release/v0.3.2";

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

/**
 * The stand-in `pnpm`: it notes each call, and says on its error output that
 * it was given `OWLERY_GATE_BRANCH`, where it was; the typecheck passes; the `n`-th
 * run of test files notes the record's path it was given, ends the gate by a
 * signal where it is the second and `PNPM_ENDS_GATE` is set, copies the
 * record `PNPM_RECORD_<n>` names where one is named, notes the paths of the
 * records of times it was given where `PNPM_TIMES` names a file, copies the
 * records `PNPM_CASE_TIMES_<n>` and `PNPM_TEST_TIMES_<n>` name to them, and
 * exits with `PNPM_EXIT_<n>`.
 */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ -n "${OWLERY_GATE_BRANCH+given}" ]; then echo "pnpm was given the branch $OWLERY_GATE_BRANCH" >&2; fi',
  'if [ "$4" = "typecheck" ]; then exit 0; fi',
  'n=$(($(wc -l < "$PNPM_RECORDS") + 1))',
  'printf "%s\\n" "${OWLERY_TEST_FAILURES-unset}" >> "$PNPM_RECORDS"',
  'if [ "$n" = 2 ] && [ -n "$PNPM_ENDS_GATE" ]; then kill -TERM "$PPID"; exec sleep 30; fi',
  'eval "record=\\${PNPM_RECORD_$n-}"',
  'eval "code=\\${PNPM_EXIT_$n:-0}"',
  'if [ -n "$record" ]; then cp "$record" "$OWLERY_TEST_FAILURES"; fi',
  'if [ -n "$PNPM_TIMES" ]; then printf "%s %s\\n" "${OWLERY_CASE_TIMES-unset}" "${OWLERY_TEST_TIMES-unset}" >> "$PNPM_TIMES"; fi',
  'eval "caseTimes=\\${PNPM_CASE_TIMES_$n-}"',
  'eval "testTimes=\\${PNPM_TEST_TIMES_$n-}"',
  'if [ -n "$caseTimes" ]; then cp "$caseTimes" "$OWLERY_CASE_TIMES"; fi',
  'if [ -n "$testTimes" ]; then cp "$testTimes" "$OWLERY_TEST_TIMES"; fi',
  'exit "$code"',
].join("\n");

function built() {
  const made = temporaryRepository();
  for (const path of ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md"]) write(made.repo, path, DOCUMENT);
  write(made.repo, "CLAUDE.md", "# Notes\n");
  write(made.repo, "agentory/README.md", "# What IADD keeps in agentory/\n");
  write(made.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "node scripts/gate.mjs", "Check inputs": { install: [":(glob)**/package.json", "pnpm-lock.yaml"], "test:app": ["apps/desktop/src/"] } })}\n`);
  write(made.repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop" }\n');
  write(made.repo, "apps/desktop/vitest.config.mts", 'export default { test: { include: ["test/**/*.test.ts"] } };\n');
  write(made.repo, "apps/desktop/scripts/tool.mjs", "export {};\n");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 1;\n");
  write(made.repo, "apps/desktop/test/helper.ts", "export const helper = 1;\n");
  write(made.repo, "apps/desktop/test/a.test.ts", 'import { helper } from "./helper";\nexport const a = helper;\n');
  write(made.repo, "apps/desktop/test/b.test.ts", "export const b = 1;\n");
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

/** A copy whose working tree changes code, so the gate runs the typecheck and every test file. */
async function changed(): Promise<Copy> {
  const copy = await repository.copy(cleanups);
  write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
  return copy;
}

type Ran = { status: number | null; signal: NodeJS.Signals | null; said: string; stderr: string; pnpm: string[]; records: string[] };

/**
 * Runs the gate in the copy's repository, as `node scripts/gate.mjs` runs at
 * its top, on the machine `CALM` gives it, with the record of each run of
 * test files `records` gives, in their order, `env` and `args`. `said` is what it
 * printed after the line that says what the run takes. The variables of this
 * run's vitest are left out, as the gate's runner leaves them, and so are the
 * records of times a broad gate names to the run of this file, which the gate
 * under test would otherwise hand its own run.
 */
function gate(copy: Copy, records: unknown[], env: Record<string, string> = {}, timeout = 60_000, args: string[] = []): Ran {
  const calls = join(copy.base, "pnpm-calls");
  const paths = join(copy.base, "pnpm-records");
  writeFileSync(calls, "");
  writeFileSync(paths, "");
  const given: Record<string, string> = {};
  records.forEach((record, index) => {
    if (record === undefined) return;
    const file = join(copy.base, `record-${index + 1}.json`);
    writeFileSync(file, typeof record === "string" ? record : JSON.stringify(record));
    given[`PNPM_RECORD_${index + 1}`] = file;
  });
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_GATE_NOTES", "OWLERY_GATE_BRANCH", "OWLERY_TEST_TIMES", "OWLERY_CASE_TIMES"].includes(name)));
  const ran = spawnSync(process.execPath, [GATE, ...args], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, PNPM_RECORDS: paths, PNPM_EXIT_1: "3", ...CALM, ...given, ...env },
    timeout,
    killSignal: "SIGKILL",
  });
  const lines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line !== "");
  const started = ran.stdout.indexOf("so the typecheck and every test file run.\n");
  return { status: ran.status, signal: ran.signal, said: started === -1 ? ran.stdout : ran.stdout.slice(ran.stdout.indexOf("\n", started) + 1), stderr: ran.stderr, pnpm: lines(calls), records: lines(paths) };
}

/** A record of a run that failed on `files`, each with the cases that failed in it. */
const failedOn = (files: Record<string, string[]>): object => ({ reason: "failed", unhandled: 0, files: Object.entries(files).map(([file, cases]) => ({ file, cases })) });

/** The calls of the stand-in for the typecheck and for a run of `files`, each from the app's folder, or of every file where none is given. */
const TYPECHECK = "--filter @owlery/desktop run typecheck";
const run = (...files: string[]): string => ["--filter @owlery/desktop run test", ...files].join(" ");

/** The first run's line at HEAD of `copy`, a first gate's, with its result. */
const firstLine = (copy: Copy, result: string): string => `The gate at ${git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12)} ran the typecheck and every test file for the change since ${RELEASE} at ${copy.release.slice(0, 12)}: ${result}.${CALM_LOAD}`;

/** The second run's line at HEAD of `copy`, of `count` files, with its result. */
const secondLine = (copy: Copy, count: number, result: string): string => `The gate at ${git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12)} ran ${count === 1 ? "1 test file" : `${count} test files`} again, since the run before failed: ${result}.${CALM_LOAD}`;

/** The line below a run's at HEAD of `copy` whose record, as `failedOn` writes it, names no list of the files it skipped whole, as an older reporter's does. */
const OLDER = (copy: Copy): string => `The run at ${git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12)} left no record of the files it skipped whole: the reporter's record of the run holds no list \`skipped\` of paths.`;

/** The line below a second run's at HEAD of `copy` that passed with no record of the stand-in's, as the stand-in writes none where a case gives none. */
const NONE = (copy: Copy): string => `The run at ${git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12)} left no record of the files it skipped whole: the reporter wrote no record of the run.`;

const A = "apps/desktop/test/a.test.ts";
const B = "apps/desktop/test/b.test.ts";

describe("the files that failed pass in the second run (R5, R6)", () => {
  it("runs the files that failed once more, at once, from the app's folder, passes where the work item's change holds none of them, writes the line of each run where OWLERY_GATE_NOTES names, each with the line of the files that run skipped whole right below it, read from that run's own record (A3 of #1140), leaves no record behind, and hands no command of its own the branch it was given (S23 of #2028)", async () => {
    const copy = await changed();
    const notes = join(copy.base, "notes.md");
    const S = "apps/desktop/test/s.test.ts";
    const ran = gate(copy, [{ ...failedOn({ [A]: ["a group > waits"], [B]: [] }), skipped: [S] }, { reason: "passed", unhandled: 0, files: [], skipped: [] }], { OWLERY_GATE_NOTES: notes, OWLERY_GATE_BRANCH: "topic" });
    expect([ran.status, ran.stderr, ran.pnpm]).toEqual([0, "", [TYPECHECK, run(), run("test/a.test.ts", "test/b.test.ts")]]);
    const head = git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12);
    const first = `${firstLine(copy, `failed in \`${A}\`, \`${B}\``)}\nThe run at ${head} skipped 1 test file whole, so what each reaches stays unrun by this run: \`${S}\`, run by no script of \`apps/desktop/package.json\`.`;
    const second = `${secondLine(copy, 2, "passed")}\nThe run at ${head} skipped no test file whole.`;
    expect(readFileSync(notes, "utf8")).toBe(`${first}\n\n${second}\n`);
    expect(ran.said).toBe(
      `${first}\nThe lines stand in ${notes}.\n2 test files, ${A}, ${B}, which failed, run once more: pnpm ${run("test/a.test.ts", "test/b.test.ts")}.\n${second}\nThe lines stand in ${notes}.\nThe files that failed passed in the second run, and the work item's change holds none of them, so the gate passes.\n`,
    );
    // Each run was given a record's path that stood nowhere before it, and their folder is gone after the gate.
    expect(ran.records).toHaveLength(2);
    expect(new Set(ran.records).size).toBe(2);
    for (const path of ran.records) expect(existsSync(dirname(path))).toBe(false);
    expect(git(copy.repo, "status", "--porcelain")).toBe(" M apps/desktop/src/x.ts\n");
  });

  it("appends the two lines to the trail/gate.md of the work item whose routing names HEAD's branch, made with its heading where none stands, and otherwise prints them only", async () => {
    const routed = await changed();
    write(routed.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
    expect(gate(routed, [failedOn({ [A]: ["waits"] })]).status).toBe(0);
    expect(readFileSync(join(routed.repo, "agentory/threads/1-x/trail/gate.md"), "utf8")).toBe(`# Broad gate: 1-x\n\n${firstLine(routed, `failed in \`${A}\``)}\n${OLDER(routed)}\n\n${secondLine(routed, 1, "passed")}\n${NONE(routed)}\n`);
    const unrouted = await changed();
    const printed = gate(unrouted, [failedOn({ [A]: ["waits"] })]);
    expect(printed.status).toBe(0);
    expect(printed.said).toContain(`${secondLine(unrouted, 1, "passed")}\n${NONE(unrouted)}\nNo OWLERY_GATE_NOTES was given and no work item's routing names topic, so the lines are printed only.\n`);
    expect(git(unrouted.repo, "status", "--porcelain")).toBe(" M apps/desktop/src/x.ts\n");
  });

  it("passes where the work item's change holds a helper a failing file reads or a path of the harness, and not the file", async () => {
    const changes = ["apps/desktop/test/helper.ts", "apps/desktop/vitest.config.mts", "apps/desktop/scripts/tool.mjs", "apps/desktop/test/fixtures/shell.sh", "apps/desktop/package.json"];
    for (const path of changes) {
      const copy = await changed();
      write(copy.repo, path, "{}\n");
      const ran = gate(copy, [failedOn({ [A]: ["waits"] })]);
      expect([ran.status, ran.pnpm], path).toEqual([0, [TYPECHECK, run(), run("test/a.test.ts")]]);
    }
  });

  it("runs the files that failed once more where no remote-tracking branch of main or of a release stands", async () => {
    const copy = await changed();
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", "-d", `refs/remotes/${RELEASE}`);
    const ran = gate(copy, [failedOn({ [A]: ["waits"] })]);
    expect([ran.status, ran.pnpm]).toEqual([0, [TYPECHECK, run(), run("test/a.test.ts")]]);
  });
});

describe("a file the work item's change holds (R5, R6)", () => {
  it("fails with the first run's code where the work item's change holds a file that failed, though it passed in the second run, and the second line names it", async () => {
    const copy = await changed();
    write(copy.repo, A, 'import { helper } from "./helper";\nexport const a = helper + 1;\n');
    const ran = gate(copy, [failedOn({ [A]: ["waits"], [B]: ["waits"] })]);
    expect([ran.status, ran.pnpm]).toEqual([3, [TYPECHECK, run(), run("test/a.test.ts", "test/b.test.ts")]]);
    expect(ran.said).toContain(`${secondLine(copy, 2, `passed, and the gate failed in \`${A}\`, which the work item's change holds`)}\n`);
    expect(ran.said).toMatch(new RegExp(`\\nThe work item's change since ${RELEASE.replaceAll(".", "\\.")} holds ${A.replaceAll(".", "\\.")}, which failed in the first run, so the gate fails with that run's code, 3\\.\\n$`, "u"));
  });

  it("reads the work item's change from the nearest base, though the change since the last run holds none of the files", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
    write(copy.repo, A, 'import { helper } from "./helper";\nexport const a = helper + 1;\n');
    const changedA = commitAll(copy.repo, "test: a");
    write(copy.repo, "agentory/threads/1-x/trail/gate.md", `# Broad gate: 1-x\n\nThe gate at ${changedA.slice(0, 12)} ran the typecheck and every test file for the change since ${RELEASE} at ${copy.release.slice(0, 12)}: failed in \`${A}\`.${CALM_LOAD}\n`);
    commitAll(copy.repo, "chore: the gate's record");
    const ran = gate(copy, [failedOn({ [A]: ["waits"] })]);
    // The change since the last run is the record alone, so the files the last run failed in run, and no typecheck.
    expect([ran.status, ran.pnpm]).toEqual([3, [run("test/a.test.ts"), run("test/a.test.ts")]]);
    const head = git(copy.repo, "rev-parse", "HEAD").trim().slice(0, 12);
    expect(ran.said).toContain(`The gate at ${head} ran 1 test file for the change since its last run at ${changedA.slice(0, 12)}: failed in \`${A}\`.${CALM_LOAD}\n`);
    expect(ran.said).toContain(`${secondLine(copy, 1, `passed, and the gate failed in \`${A}\`, which the work item's change holds`)}\n`);
  });

  it("names a file the work item's change holds that failed in the first run and passed in the second after the files the second run failed in, and no file that failed in both, and fails with the second run's code", async () => {
    const copy = await changed();
    write(copy.repo, A, 'import { helper } from "./helper";\nexport const a = helper + 1;\n');
    write(copy.repo, B, "export const b = 2;\n");
    const ran = gate(copy, [failedOn({ [A]: ["waits"], [B]: ["waits"] }), failedOn({ [B]: ["waits"] })], { PNPM_EXIT_2: "4" });
    expect([ran.status, ran.pnpm]).toEqual([4, [TYPECHECK, run(), run("test/a.test.ts", "test/b.test.ts")]]);
    expect(ran.said).toContain(`${secondLine(copy, 2, `failed in \`${B}\`, and the gate failed in \`${A}\`, which the work item's change holds`)}\n`);
    expect(ran.said).toMatch(/\nThe second run failed, so the gate fails with its code, 4\.\n$/u);
  });
});

describe("the files that fail again (R5, R6)", () => {
  it("fails with the second run's code where a file fails again, and the second line names each file that failed in it", async () => {
    const copy = await changed();
    const ran = gate(copy, [failedOn({ [A]: ["waits"], [B]: ["waits"] }), failedOn({ [B]: ["waits"] })], { PNPM_EXIT_2: "4" });
    expect([ran.status, ran.pnpm]).toEqual([4, [TYPECHECK, run(), run("test/a.test.ts", "test/b.test.ts")]]);
    expect(ran.said).toContain(`${secondLine(copy, 2, `failed in \`${B}\``)}\n`);
    expect(ran.said).toMatch(/\nThe second run failed, so the gate fails with its code, 4\.\n$/u);
  });
});

describe("a pull request that no work item names, whose run fails (S15 of #1651)", () => {
  const READING = ["--reading", "--base", RELEASE];
  const reading = (copy: Copy, records: unknown[], env: Record<string, string> = {}): Ran => gate(copy, records, env, 60_000, READING);

  it("runs the files that failed once more, passes where they pass and its change holds none of them, and names the pull request's change", async () => {
    const copy = await changed();
    write(copy.repo, "apps/desktop/scripts/tool.mjs", "export const tool = 1;\n");
    const ran = reading(copy, [failedOn({ [A]: ["waits"] })]);
    expect([ran.status, ran.pnpm]).toEqual([0, [TYPECHECK, run(), run("test/a.test.ts")]]);
    expect(ran.said).toBe(`${firstLine(copy, `failed in \`${A}\``)}\n${OLDER(copy)}\n1 test file, ${A}, which failed, run once more: pnpm ${run("test/a.test.ts")}.\n${secondLine(copy, 1, "passed")}\n${NONE(copy)}\nThe files that failed passed in the second run, and the pull request's change holds none of them, so the gate passes.\n`);
  });

  it("fails with the first run's code where its change holds a file that failed and then passed, and with the second's where a file fails again, whose line names it", async () => {
    const copy = await changed();
    write(copy.repo, "apps/desktop/scripts/tool.mjs", "export const tool = 1;\n");
    write(copy.repo, A, 'import { helper } from "./helper";\nexport const a = helper + 1;\n');
    const held = reading(copy, [failedOn({ [A]: ["waits"], [B]: ["waits"] })]);
    expect(held.status).toBe(3);
    expect(held.said).toContain(`${secondLine(copy, 2, "passed")}\n${NONE(copy)}\nThe pull request's change since ${RELEASE} holds ${A}, which failed in the first run, so the gate fails with that run's code, 3.\n`);
    const again = reading(copy, [failedOn({ [B]: ["waits"] }), failedOn({ [B]: ["waits"] })], { PNPM_EXIT_2: "4" });
    expect(again.status).toBe(4);
    expect(again.said).toContain(`${secondLine(copy, 1, `failed in \`${B}\``)}\n`);
  });
});

describe("a failure placed on no file, and a line that cannot be written (R7)", () => {
  it("runs no file again and writes no line where the record is absent, no JSON, of another shape, interrupted, holds an unhandled error, names no failing file or names a file outside the app, and says why", async () => {
    const STOP = "so no file runs again, and the gate writes no line and fails with the run's code, 3.";
    const cases: [string, unknown, string][] = [
      ["absent", undefined, `The run left no record of its failures, ${STOP}`],
      ["no JSON", "{", `The run's record of its failures is no JSON, ${STOP}`],
      ["another shape", { reason: "failed", unhandled: 0, files: [{ file: 1, cases: [] }] }, `The run's record of its failures is not of the reporter's shape, ${STOP}`],
      ["interrupted", { reason: "interrupted", unhandled: 0, files: [{ file: A, cases: [] }] }, `The run was interrupted, ${STOP}`],
      ["an unhandled error", { reason: "failed", unhandled: 2, files: [{ file: A, cases: [] }] }, `The run holds 2 unhandled errors, which name no file, ${STOP}`],
      ["no failing file", { reason: "failed", unhandled: 0, files: [] }, `The run's record names no failing test file, as after a type error, ${STOP}`],
      ["a file outside the app", failedOn({ "scripts/x.test.ts": [] }), `The run's record names scripts/x.test.ts, which is no file of apps/desktop/, ${STOP}`],
    ];
    for (const [name, record, said] of cases) {
      const copy = await changed();
      const ran = gate(copy, [record]);
      expect([ran.status, ran.said, ran.pnpm], name).toEqual([3, `${said}\n`, [TYPECHECK, run()]]);
    }
  });

  it("writes no line for a second run whose failure its record places on no file, and fails with its code", async () => {
    const copy = await changed();
    const ran = gate(copy, [failedOn({ [A]: ["waits"] })], { PNPM_EXIT_2: "5" });
    expect([ran.status, ran.pnpm]).toEqual([5, [TYPECHECK, run(), run("test/a.test.ts")]]);
    expect(ran.said).toMatch(/\.\nThe run left no record of its failures, so the gate writes no line for the second run and fails with its code, 5\.\n$/u);
    expect(ran.said).not.toContain("again, since the run before failed");
  });

  it("fails with 1, and runs no file again, where the first run's line cannot be written", async () => {
    const copy = await changed();
    const ran = gate(copy, [failedOn({ [A]: ["waits"] })], { OWLERY_GATE_NOTES: join(copy.base, "no-such-folder", "notes.md") });
    expect([ran.status, ran.pnpm]).toEqual([1, [TYPECHECK, run()]]);
    expect(ran.said).toMatch(/\nThe lines could not be written: ENOENT: .*, so the gate fails with 1\.\n$/u);
  });
});

describe("a gate ended while its second run runs (R7)", () => {
  it("ends that run with it, by the same signal, writes no second line and leaves no record behind", async () => {
    const copy = await changed();
    const notes = join(copy.base, "notes.md");
    // The second run sleeps 30 s unless the gate sends the signal on to it, and a gate still running after 20 s is killed by SIGKILL.
    const ran = gate(copy, [failedOn({ [A]: ["waits"] })], { OWLERY_GATE_NOTES: notes, PNPM_ENDS_GATE: "1" }, 20_000);
    expect([ran.status, ran.signal, ran.pnpm]).toEqual([null, "SIGTERM", [TYPECHECK, run(), run("test/a.test.ts")]]);
    expect(readFileSync(notes, "utf8")).toBe(`${firstLine(copy, `failed in \`${A}\``)}\n${OLDER(copy)}\n`);
    expect(ran.records).toHaveLength(2);
    for (const path of ran.records) expect(existsSync(dirname(path))).toBe(false);
  });
});

describe("the records of the runs' times and the list of what ran slower than usual (H9, A17 of #1142)", () => {
  /** A record of the cases' times in which `test/a.test.ts > one` took `ms`, and one of the files' times in which `test/a.test.ts` took `ms`. */
  const times = (ms: number) => ({
    cases: { ended: "passed", loadAtStart: 1, loadAtEnd: 1, cases: [{ file: "test/a.test.ts", name: "one", ms, limitMs: 60_000, state: "passed" }], hooks: [], waits: [], readings: [] },
    files: { wallMs: ms, files: [{ file: "test/a.test.ts", layer: "process", ms }] },
  });
  /** The gate's run of `copy` whose first run of test files passes and writes the records of `ms`, with the paths of the records each run was given. */
  function timed(copy: Copy, ms: number): Ran & { given: string[] } {
    const record = times(ms);
    writeFileSync(join(copy.base, "case-times.json"), JSON.stringify(record.cases));
    writeFileSync(join(copy.base, "test-times.json"), JSON.stringify(record.files));
    const given = join(copy.base, "times-given");
    writeFileSync(given, "");
    const ran = gate(copy, [], { PNPM_EXIT_1: "0", PNPM_TIMES: given, PNPM_CASE_TIMES_1: join(copy.base, "case-times.json"), PNPM_TEST_TIMES_1: join(copy.base, "test-times.json") });
    return { ...ran, given: readFileSync(given, "utf8").split("\n").filter((line) => line !== "") };
  }

  it("keeps the records of a run of every test file in the clone's shared git folder, prints after the run the list of the run against the earlier runs kept there, keeps the newest eight runs' records, and exits as before", async () => {
    const copy = await changed();
    const folder = join(copy.repo, ".git", "owlery-run-times");
    mkdirSync(folder);
    for (let run = 1; run <= 9; run += 1) {
      const record = times(1000);
      writeFileSync(join(folder, `2026120${String(run)}T000000Z-1-case-times.json`), JSON.stringify(record.cases));
      writeFileSync(join(folder, `2026120${String(run)}T000000Z-1-test-times.json`), JSON.stringify(record.files));
    }
    // A hundred times the usual time, past any share the Mac's runs give.
    const ran = timed(copy, 100_000);
    expect([ran.status, ran.pnpm]).toEqual([0, [TYPECHECK, run()]]);
    const [caseTimes, testTimes] = (ran.given[0] ?? "").split(" ");
    expect([caseTimes, testTimes]).toEqual([expect.stringMatching(new RegExp(`^${folder}/[0-9]{8}T[0-9]{6}Z-[0-9]+-case-times\\.json$`, "u")), (caseTimes ?? "").replace(/case-times\.json$/u, "test-times.json")]);
    expect(ran.said).toContain(
      [`slower than usual on mac, past a share of ${String(SHARES.mac.percent)} %, against 8 earlier runs`, "slower\ttest/a.test.ts\t-\t100000\t1000\t8\t9900", "slower\ttest/a.test.ts\tone\t100000\t1000\t8\t9900", firstLine(copy, "passed")].join("\n"),
    );
    expect(readdirSync(folder).filter((name) => name.endsWith("-case-times.json")).sort()).toEqual([...[3, 4, 5, 6, 7, 8, 9].map((run) => `2026120${String(run)}T000000Z-1-case-times.json`), (caseTimes ?? "").slice(folder.length + 1)]);
  });

  /** A copy whose change since the gate's last run is that run's line alone, so the gate runs the file that run failed in, and not every test file. */
  async function partial(): Promise<Copy> {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
    const routed = commitAll(copy.repo, "chore: the work item's routing");
    write(copy.repo, "agentory/threads/1-x/trail/gate.md", `# Broad gate: 1-x\n\nThe gate at ${routed.slice(0, 12)} ran the typecheck and every test file for the change since ${RELEASE} at ${copy.release.slice(0, 12)}: failed in \`${A}\`.${CALM_LOAD}\n`);
    commitAll(copy.repo, "chore: the gate's record");
    return copy;
  }

  /** Writes into `folder` the records of the kept runs of every test file that started on the days `days` of December 2026, in each of which `test/a.test.ts > one` took 1000 ms. */
  function kept(folder: string, days: number[]): void {
    mkdirSync(folder, { recursive: true });
    for (const day of days) {
      const record = times(1000);
      writeFileSync(join(folder, `2026120${String(day)}T000000Z-1-case-times.json`), JSON.stringify(record.cases));
      writeFileSync(join(folder, `2026120${String(day)}T000000Z-1-test-times.json`), JSON.stringify(record.files));
    }
  }

  it("lists a run of the files that read a change against the kept runs of every test file and keeps it nowhere, its records standing in the gate's own folder, which goes at the gate's end", async () => {
    const copy = await partial();
    const folder = join(copy.repo, ".git", "owlery-run-times");
    kept(folder, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const ran = timed(copy, 100_000);
    expect([ran.status, ran.pnpm]).toEqual([0, [run("test/a.test.ts")]]);
    const [caseTimes = "", testTimes = ""] = (ran.given[0] ?? "").split(" ");
    expect([dirname(testTimes) === dirname(caseTimes), dirname(caseTimes) === folder, existsSync(dirname(caseTimes))]).toEqual([true, false, false]);
    expect(ran.said).toContain([`slower than usual on mac, past a share of ${String(SHARES.mac.percent)} %, against 8 earlier runs`, "slower\ttest/a.test.ts\t-\t100000\t1000\t8\t9900", "slower\ttest/a.test.ts\tone\t100000\t1000\t8\t9900", "The gate at "].join("\n"));
    // The kept runs are the newest eight runs of every test file, and none of this run.
    expect(readdirSync(folder).filter((name) => name.endsWith("-case-times.json")).sort()).toEqual([2, 3, 4, 5, 6, 7, 8, 9].map((day) => `2026120${String(day)}T000000Z-1-case-times.json`));
  });

  it("names nothing where fewer than three runs of every test file are kept, and says against how many it compared", async () => {
    const copy = await partial();
    kept(join(copy.repo, ".git", "owlery-run-times"), [1, 2]);
    const ran = timed(copy, 100_000);
    expect(ran.status).toBe(0);
    expect(ran.said).toContain(`slower than usual on mac, past a share of ${String(SHARES.mac.percent)} %, against 2 earlier runs\nThe gate at `);
  });

  it("says that it compared nothing where no earlier run's records stand, and where it cannot make the folder says so, names no record to the run and exits as before", async () => {
    const first = await changed();
    const ran = timed(first, 20_000);
    expect(ran.status).toBe(0);
    expect(ran.said).toContain(`slower than usual on mac: no earlier run's records, so nothing is compared\n${firstLine(first, "passed")}`);
    const blocked = await changed();
    writeFileSync(join(blocked.repo, ".git", "owlery-run-times"), "a file where the folder would stand\n");
    const refused = timed(blocked, 20_000);
    expect([refused.status, refused.given]).toEqual([0, ["unset unset"]]);
    expect(refused.said).toMatch(new RegExp(`^The run's records could not be kept in ${join(blocked.repo, ".git", "owlery-run-times")}: .+, so the gate lists nothing slower than usual\\.\n${firstLine(blocked, "passed").replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\n`, "u"));
  });
});
