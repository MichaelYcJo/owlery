// layer: process
// The reporter `scripts/test-failures.mjs`, which writes after a run which
// test files failed, and which of their cases, and which test files the run
// skipped whole, to the file `OWLERY_TEST_FAILURES` names, for the broad gate
// to run the failed ones once more and name the skipped ones (#1140), and
// keeps the failures of a run the launcher names with their messages in the
// clone's shared git folder (`scripts/kept-failures.mjs`, issue #1517), with
// the branch the run stood on and whether the broad gate ran it (#1587). The
// cases of how it reads a run, which hand the reporter the modules vitest
// would and an environment of their own, stand in
// `apps/desktop/test/test-failures-record.test.ts`. Each group here starts the
// launcher over a tree of its own in a git repository, whose configuration
// names the reporter, and reads the records that run wrote and what a case of
// that run saw.
import { execFile, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { KEPT_FOLDER } from "../scripts/kept-failures.mjs";
import { ownPath } from "./own-repository";
import { git } from "./repositories";

const APP_DIR = realpathSync(join(__dirname, ".."));
// The configuration a run below writes names the reporter by this path, inside its text, so the path is taken from `ownPath`.
const REPORTER = realpathSync(ownPath("apps/desktop/scripts/test-failures.mjs", __filename));
const LAUNCHER = realpathSync(ownPath("apps/desktop/scripts/test-in-electron.mjs", __filename));

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-test-failures-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A tree in a git repository of its own with one commit, which reaches the app's vitest through a link and whose configuration names the reporter, with the test files `files` names, and the repository's commit. */
function treeOf(files: Record<string, string>, top = ""): { tree: string; head: string } {
  const tree = folder();
  git(tree, "init", "--quiet");
  git(tree, "commit", "--quiet", "--allow-empty", "-m", "first");
  mkdirSync(join(tree, "node_modules"));
  symlinkSync(join(APP_DIR, "node_modules", "vitest"), join(tree, "node_modules", "vitest"));
  writeFileSync(join(tree, "vitest.config.mjs"), `export default { test: { include: ["*.test.mjs"], reporters: [[${JSON.stringify(REPORTER)}, { top: ${JSON.stringify(top || tree)} }]] } };\n`);
  for (const [name, text] of Object.entries(files)) writeFileSync(join(tree, name), text);
  return { tree, head: git(tree, "rev-parse", "HEAD").trim() };
}

/** A test file that fails a case inside a group and passes another. */
const FAILING = 'import { describe, expect, it } from "vitest";\ndescribe("a group", () => {\n  it("fails", () => expect(1).toBe(2));\n  it("passes", () => expect(1).toBe(1));\n});\n';
/** A test file that fails at its collection. */
const BROKEN = 'throw new Error("broken at its collection");\n';
/** A test file whose every case a guard skips, as a file run only under its script is skipped in a whole run (#1140). */
const SKIPPED = 'import { describe, it } from "vitest";\ndescribe.skipIf(true)("a guarded group", () => {\n  it("one", () => {});\n  it("two", () => {});\n});\n';
/** A test file with one group that runs and one a guard skips. */
const PARTLY = 'import { describe, it } from "vitest";\ndescribe("a group", () => it("runs", () => {}));\ndescribe.runIf(false)("a guarded group", () => it("skipped", () => {}));\n';
/** A test file whose one case writes to `file` what it saw of the variable `name`. */
const seenFile = (file: string, name: string) => `import { writeFileSync } from "node:fs";\nimport { it } from "vitest";\nit("writes what it saw", () => writeFileSync(${JSON.stringify(file)}, process.env.${name} ?? "no variable"));\n`;

describe("a run the launcher starts", () => {
  // The launcher's run of a tree of the case's own, whose configuration names the reporter alone and a link to the tree as the top: one file
  // fails a case inside a group, one fails at its collection, one is skipped whole, one skips one of its two groups, and one passes and
  // writes what it saw of the variable.
  let tree = "";
  let seenAt = "";
  let record = "";
  let ran: { code: number; output: string } = { code: 0, output: "" };

  beforeAll(async () => {
    // The top is given through a symbolic link to the tree, as a repository reached through one is, and vitest names each module by its real path.
    const top = join(folder(), "top");
    const seen = join(folder(), "seen");
    ({ tree } = treeOf({ "failing.test.mjs": FAILING, "broken.test.mjs": BROKEN, "skipped.test.mjs": SKIPPED, "partly.test.mjs": PARTLY, "seen.test.mjs": seenFile(seen, "OWLERY_TEST_FAILURES") }, top));
    symlinkSync(tree, top);
    seenAt = seen;
    record = join(folder(), "record.json");
    // The case's own environment holds the mark of a held turn, which the run's launcher gave it, so this launcher takes no turn.
    const env = { ...process.env, OWLERY_TEST_FAILURES: record };
    try {
      const { stdout, stderr } = await promisify(execFile)(process.execPath, [LAUNCHER, "--all"], { cwd: tree, env, encoding: "utf8" });
      ran = { code: 0, output: `${stdout}${stderr}` };
    } catch (error) {
      const failed = error as { code?: number; stdout?: string; stderr?: string };
      ran = { code: typeof failed.code === "number" ? failed.code : -1, output: `${failed.stdout ?? ""}${failed.stderr ?? ""}` };
    }
    // The run took about 2 s on the owner's Mac on 2026-12-01; the bound leaves the rest to a busy runner.
  }, 60_000);

  it("writes each test file that failed, with its failed cases, and no file that passed, and each test file whose every case was skipped, and no file that skipped some of its cases (#1140)", () => {
    expect([ran.code, ran.output]).toEqual([1, expect.any(String)]);
    expect(JSON.parse(readFileSync(record, "utf8"))).toEqual({
      reason: "failed",
      unhandled: 0,
      files: [
        { file: "broken.test.mjs", cases: [] },
        { file: "failing.test.mjs", cases: ["a group > fails"] },
      ],
      skipped: ["skipped.test.mjs"],
    });
  });

  it("gives its cases no variable, so a launcher one of them starts writes nothing to the gate's record", () => {
    expect(readFileSync(seenAt, "utf8")).toBe("no variable");
  });

  it("keeps no record of its failures, as a launcher a case of a run starts holds the mark of a held turn", () => {
    expect([ran.output, existsSync(join(tree, ".git", KEPT_FOLDER))]).toEqual([expect.not.stringContaining("The run's failures"), false]);
  });
});

/**
 * The launcher's run of `--all` in `tree` with no held turn and the variables `extra` gives: its exit code, what it printed, its process id
 * and the times before its start and after its end. The case's own environment holds the mark of a held turn, which the run's launcher gave
 * it, so it is taken out, and so is any file of the gate's, and the launcher is given a turn's port that is no port, so it starts at once and
 * takes none of the machine's slots.
 */
async function launch(tree: string, extra: Record<string, string> = {}): Promise<{ code: number; output: string; pid: number; from: number; to: number }> {
  const { OWLERY_TEST_TURN: _held, OWLERY_TEST_FAILURES: _gate, ...env } = process.env;
  const from = Date.now();
  const child = spawn(process.execPath, [LAUNCHER, "--all"], { cwd: tree, env: { ...env, ...extra, OWLERY_TEST_TURN_PORT: "no port" } });
  let output = "";
  child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString("utf8")));
  child.stderr.on("data", (chunk: Buffer) => (output += chunk.toString("utf8")));
  const code = await new Promise<number>((done) => child.on("close", (status) => done(status ?? -1)));
  return { code, output, pid: child.pid ?? 0, from, to: Date.now() };
}

describe("a run the launcher starts with no held turn", () => {
  // The launcher's run of a tree of the case's own on a detached HEAD, whose configuration names the reporter alone, with no file of the
  // gate's named: one file fails a case inside a group, one fails at its collection, one in a group's `beforeAll`, one leaves an error no
  // case awaits, and one passes and writes what it saw.
  let tree = "";
  let head = "";
  let seen = "";
  let ran: { code: number; output: string; pid: number; from: number; to: number } = { code: 0, output: "", pid: 0, from: 0, to: 0 };

  beforeAll(async () => {
    seen = join(folder(), "seen");
    ({ tree, head } = treeOf({
      "failing.test.mjs": FAILING,
      "broken.test.mjs": BROKEN,
      "hook.test.mjs": 'import { beforeAll, describe, it } from "vitest";\ndescribe("a hooked group", () => {\n  beforeAll(() => { throw new Error("its beforeAll failed"); });\n  it("never runs", () => {});\n});\n',
      "unhandled.test.mjs": 'import { it } from "vitest";\nit("leaves an error no case awaits", () => { setTimeout(() => { throw new Error("an error no case awaited"); }, 0); return new Promise((done) => setTimeout(done, 100)); });\n',
      "seen.test.mjs": seenFile(seen, "OWLERY_KEPT_RUN"),
    }));
    git(tree, "checkout", "--quiet", "--detach");
    ran = await launch(tree);
    // The run took about 2 s on the owner's Mac on 2026-12-18; the bound leaves the rest to a busy runner.
  }, 60_000);

  it("keeps the run's failures with their messages in the shared git folder, as <start>-<pid>.json, with no branch on a detached HEAD and no gate's run where no file of the gate's is named, and prints one line that names the record", () => {
    const kept = join(tree, ".git", KEPT_FOLDER);
    const names = readdirSync(kept);
    expect(names).toEqual([expect.stringMatching(new RegExp(`^\\d+-${ran.pid}\\.json$`))]);
    const started = Number(names[0]!.split("-")[0]);
    expect([ran.code, started >= ran.from && started <= ran.to]).toEqual([1, true]);
    expect(ran.output.split("\n").filter((line) => line.startsWith("The run's failures"))).toEqual([`The run's failures are kept in ${join(kept, names[0]!)}`]);
    expect(JSON.parse(readFileSync(join(kept, names[0]!), "utf8"))).toEqual({
      started: new Date(started).toISOString(),
      head,
      branch: null,
      words: ["--all"],
      gate: false,
      reason: "failed",
      unhandled: [expect.stringContaining("an error no case awaited")],
      files: [
        { file: "broken.test.mjs", errors: [expect.stringContaining("broken at its collection")], cases: [] },
        { file: "failing.test.mjs", errors: [], cases: [{ name: "a group > fails", errors: [expect.stringMatching(/^expected 1 to be 2/)] }] },
        { file: "hook.test.mjs", errors: [expect.stringContaining("its beforeAll failed")], cases: [] },
      ],
    });
  });

  it("gives its cases no run of its own, so a launcher one of them starts keeps nothing in this run's record", () => {
    expect(readFileSync(seen, "utf8")).toBe("no variable");
  });
});

describe("a run the broad gate starts on a branch", () => {
  // The launcher's run of a tree of the case's own on a branch whose name holds a slash, with no held turn and the file of the gate's
  // record named, as the broad gate names it: one file fails a case inside a group.
  let tree = "";
  let head = "";
  let ran: { code: number; output: string; pid: number; from: number; to: number } = { code: 0, output: "", pid: 0, from: 0, to: 0 };

  beforeAll(async () => {
    ({ tree, head } = treeOf({ "failing.test.mjs": FAILING }));
    git(tree, "checkout", "--quiet", "-b", "feat/1587-a-work-item");
    ran = await launch(tree, { OWLERY_TEST_FAILURES: join(folder(), "record.json") });
    // The run took about 2 s on the owner's Mac on 2026-12-19; the bound leaves the rest to a busy runner.
  }, 60_000);

  it("keeps a record that names the branch HEAD named and says the broad gate ran the run (issue #1587)", () => {
    const kept = join(tree, ".git", KEPT_FOLDER);
    const names = readdirSync(kept);
    expect([ran.code, names]).toEqual([1, [expect.stringMatching(new RegExp(`^\\d+-${ran.pid}\\.json$`))]]);
    expect(JSON.parse(readFileSync(join(kept, names[0]!), "utf8"))).toMatchObject({ head, branch: "feat/1587-a-work-item", gate: true, reason: "failed", files: [{ file: "failing.test.mjs", cases: [{ name: "a group > fails" }] }] });
  });
});
