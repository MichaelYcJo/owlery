// layer: process
// What a run of the broad gate takes (`scripts/gate-course.mjs`, which
// `scripts/gate.mjs` runs after its documents' leg and its notice), and the
// line it writes of the run into the work item's record
// (`scripts/gate-record.mjs`; rows R1 to R4, R6 to R8 of #1011). Each case
// takes a copy of one repository built once for the file: a commit on `main`,
// a release branch one commit further on, with remote-tracking branches of
// `origin` for both, and the branch `topic` cut from it, which the routing of
// the work item `1-x` names. Its test folder holds `a.test.ts` of the layer
// `logic`, which reads `helper.ts` and the product's `src/x.ts`, `b.test.ts`
// of the layer `process`, which reads `src/y.ts`, and the built-app file
// `c.test.ts`; no file reads `src/z.ts`. `Check inputs` gives `test:app` the
// folder `assets/` alone. The gate's commands are a stand-in `pnpm` first on
// PATH, which notes each call and the variable `OWLERY_TEST_SLOW` a run of
// test files was given, and exits with the code a case gives the typecheck
// and the run. The gate runs `scripts/gate.mjs` itself, and its listing of
// the files that read a change is this checkout's, over the copy's tree.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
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

/** The stand-in `pnpm`: it notes each call, and for a run of test files the variable of the slowed run. */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ "$4" = "typecheck" ]; then exit "${TYPECHECK_EXIT:-0}"; fi',
  'printf "%s\\n" "${OWLERY_TEST_SLOW-unset}" >> "$PNPM_SLOW"',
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
 * its top, on the machine `CALM` gives it, with `env`. The variables of this
 * run's vitest and of a slowed run are left out, so the listing the gate
 * starts is a vitest of its own and the variable the stand-in notes is the
 * gate's.
 */
function gate(copy: Copy, env: Record<string, string> = {}): Ran {
  const calls = join(copy.base, "pnpm-calls");
  const slow = join(copy.base, "pnpm-slow");
  writeFileSync(calls, "");
  writeFileSync(slow, "");
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_TEST_SLOW", "OWLERY_BACKGROUND", "OWLERY_GATE_NOTES"].includes(name)));
  const ran = spawnSync(process.execPath, [GATE], {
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
    const written = line(head, "the typecheck and every test file", SINCE_RELEASE(copy));
    expect(ran).toMatchObject({ status: 0, stderr: "", pnpm: [TYPECHECK, run()], slow: ["unset"] });
    expect(ran.stdout).toContain(`The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/z.ts, which is no document, and the gate has no last run in this work item, so the typecheck and every test file run.\n${written}\nThe line stands in ${RECORD}.\n`);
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

  it("fails with 1 where its line cannot be written", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/z.ts", "export const z = 2;\n");
    const ran = gate(copy, { OWLERY_GATE_NOTES: join(copy.base, "no-such-folder", "notes.md") });
    expect(ran).toMatchObject({ status: 1, pnpm: [TYPECHECK, run()] });
    expect(ran.stdout).toMatch(/\nThe line could not be written: ENOENT: .*, so the gate fails with 1\.\n$/u);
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

  it("runs the typecheck alone for a change of code no test file reads, and no typecheck and no file for a change of documents, each with its line", async () => {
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
