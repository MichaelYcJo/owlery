// layer: process
// The broad gate's slowed runs of the files of the layers `process`, `pty`
// and `app` a change reaches (`scripts/gate-slowed.mjs`, which
// `scripts/gate.mjs` calls once the suite has passed; issues #970 and #977).
// Each case takes a copy of one repository built once for the file: a commit
// on `main`, a release branch one commit further on, with remote-tracking
// branches of `origin` for both, and the branch `topic` cut from it. Its test
// folder holds the built-app files `a.test.ts`, which reads `helper.ts` and
// the product's `src/x.ts`, and `c.test.ts`, the file `b.test.ts` of the
// layer `logic` and the file `d.test.ts` of the layer `process`, which read
// `helper.ts`, and the file `e.test.ts` of the layer `pty`. The gate's
// commands are a stand-in `pnpm` first on PATH: the suite's whole run exits
// with the code a case gives it, or takes the stand-in away first, and each
// slowed run notes its script and the two variables it was given, and exits
// with the code a case gives that script, after the seconds a case gives it,
// or ends the gate by a signal. The gate runs `scripts/gate.mjs` itself, and
// its listing of the files a change reaches is this checkout's, over the
// copy's test folder.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CALM, withoutLoad } from "./gate-load-lines";
import { ownPath } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

const GATE = ownPath("scripts/gate.mjs", __filename);
const RELEASE = "origin/release/v0.5.0";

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

/** Stages every change and commits it. */
function commitAll(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

/**
 * The stand-in `pnpm`: it notes each call. The suite's whole run removes the
 * stand-in where `SUITE_TAKES_PNPM` is set, and exits with `SUITE_EXIT`. Any
 * other call is a slowed run, `--filter @owlery/desktop run <script> <files>`:
 * it notes its script and the two variables it was given, then ends the gate
 * by a signal where `SLOWED_ENDS_GATE` is set, and otherwise sleeps
 * `SLOWED_SECONDS` and exits with `TEST_EXIT` for the script `test` and
 * `APP_EXIT` for the script `test:app`.
 */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ "$1" = "-r" ]; then',
  '  if [ -n "$SUITE_TAKES_PNPM" ]; then rm "$0"; fi',
  '  exit "${SUITE_EXIT:-0}"',
  "fi",
  'printf "%s %s %s\\n" "$4" "${OWLERY_TEST_SLOW-unset}" "${OWLERY_BACKGROUND-unset}" >> "$PNPM_SLOWED"',
  'if [ -n "$SLOWED_ENDS_GATE" ]; then kill -TERM "$PPID"; exec sleep 30; fi',
  'sleep "${SLOWED_SECONDS:-0}"',
  'if [ "$4" = "test:app" ]; then exit "${APP_EXIT:-0}"; fi',
  'exit "${TEST_EXIT:-0}"',
].join("\n");

function built() {
  const made = temporaryRepository();
  for (const path of ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md"]) write(made.repo, path, DOCUMENT);
  write(made.repo, "CLAUDE.md", "# Notes\n");
  write(made.repo, "agentory/README.md", "# What IADD keeps in agentory/\n");
  write(made.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "node scripts/gate.mjs", "Check inputs": { install: [":(glob)**/package.json", "pnpm-lock.yaml"] } })}\n`);
  write(made.repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop" }\n');
  write(made.repo, "apps/desktop/vitest.config.mts", 'export default { test: { include: ["test/**/*.test.ts"] } };\n');
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 1;\n");
  write(made.repo, "apps/desktop/test/helper.ts", "export const helper = 1;\n");
  write(made.repo, "apps/desktop/test/a.test.ts", '// layer: app\nimport { x } from "../src/x";\nimport { helper } from "./helper";\nexport const a = helper + x;\n');
  write(made.repo, "apps/desktop/test/b.test.ts", '// layer: logic\nimport { helper } from "./helper";\nexport const b = helper;\n');
  write(made.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 1;\n");
  write(made.repo, "apps/desktop/test/d.test.ts", '// layer: process\nimport { helper } from "./helper";\nexport const d = helper;\n');
  write(made.repo, "apps/desktop/test/e.test.ts", "// layer: pty\nexport const e = 1;\n");
  commitAll(made.repo, "first documents and code");
  git(made.repo, "update-ref", "refs/remotes/origin/main", "HEAD");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 2;\n");
  commitAll(made.repo, "the release's code");
  git(made.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
  git(made.repo, "checkout", "--quiet", "-b", "topic");
  const bin = join(made.base, "bin");
  mkdirSync(bin);
  standIn(join(bin, "pnpm"), PNPM);
  return { base: made.base, repo: made.repo, bin, release: git(made.repo, "rev-parse", "HEAD").trim() };
}

const repository = world(built);

type Copy = { base: string; repo: string; bin: string; release: string };
type Ran = { status: number | null; signal: NodeJS.Signals | null; stdout: string; said: string; stderr: string; pnpm: string[]; slowed: string[] };

/**
 * Runs the gate in the copy's repository, as `node scripts/gate.mjs` runs at
 * its top, with `env`. `said` is what it printed after the line that started
 * the suite. The variables of this run's vitest, and the two variables the
 * slowed runs are to be given, are left out, so the listing the gate starts is
 * a vitest of its own and each variable the stand-in notes is the gate's.
 */
function gate(copy: Copy, env: Record<string, string> = {}, timeout = 60_000): Ran {
  const calls = join(copy.base, "pnpm-calls");
  const slowed = join(copy.base, "pnpm-slowed");
  writeFileSync(calls, "");
  writeFileSync(slowed, "");
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && !["OWLERY_TEST_LAYER", "NODE_ENV", "TEST", "OWLERY_TEST_SLOW", "OWLERY_BACKGROUND"].includes(name)));
  const ran = spawnSync(process.execPath, [GATE], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, PNPM_SLOWED: slowed, ...CALM, ...env },
    timeout,
    killSignal: "SIGKILL",
  });
  const lines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line !== "");
  const started = ran.stdout.indexOf("so the suite runs: pnpm -r run check.\n");
  return { status: ran.status, signal: ran.signal, stdout: ran.stdout, said: started === -1 ? "" : withoutLoad(ran.stdout.slice(ran.stdout.indexOf("\n", started) + 1)), stderr: ran.stderr, pnpm: lines(calls), slowed: lines(slowed) };
}

/** The slowed run's call of the stand-in for the script `script` and the files given from the app's folder. */
const slowedCall = (script: "test" | "test:app", ...files: string[]): string => `--filter @owlery/desktop run ${script} ${files.join(" ")}`;

/** What the gate said with the seconds of each slowed run written `<s>`, and those seconds in the order the gate gave them. */
const timed = (said: string): { said: string; seconds: number[] } => ({
  said: said.replace(/ (in|after) \d+\.\d s\b/gu, " $1 <s>"),
  seconds: [...said.matchAll(/ (?:in|after) (\d+\.\d) s\b/gu)].map((found) => Number(found[1])),
});

/** The part of the naming line for the files of the layers `process` and `pty` given from the app's folder. */
const processPart = (files: string[]): string =>
  `${files.length === 1 ? "1 file of the layers process and pty" : `${files.length} files of the layers process and pty`}, ${files.map((file) => `apps/desktop/${file}`).join(", ")}, run with the case's own process slowed, OWLERY_TEST_SLOW=1 as apps/desktop/test/slowed-process.ts reads it, by pnpm ${slowedCall("test", ...files)}`;

/** The part of the naming line for the built-app files given from the app's folder. */
const appPart = (files: string[]): string =>
  `${files.length === 1 ? "1 built-app file" : `${files.length} built-app files`}, ${files.map((file) => `apps/desktop/${file}`).join(", ")}, run with the window's page slowed, OWLERY_TEST_SLOW=1 as apps/desktop/test/slowed-page.ts reads it, by pnpm ${slowedCall("test:app", ...files)}`;

/** The line that names the files of each slowed run, how each runs, and that none runs again. */
const naming = (since: string, parts: string[]): string => `${since} reaches ${parts.join("; and ")}. Each run goes once, in the background, and no file of it runs again.\n`;

/** The change since the release branch of the copy, as the gate opens its lines with it. */
const sinceRelease = (copy: Copy): string => `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;

describe("a suite that passed, and a change that reaches files of the layers process, pty and app (A2 of #977, A9 of #970)", () => {
  it("runs the process and pty files the change's paths under apps/desktop/test/ reach once, slowed and in the background, in a launcher run of their own, then the built-app files as before, and gives each run's seconds in its last line", async () => {
    const copy = await repository.copy(cleanups);
    // The helper reaches a.test.ts, of the layer app, d.test.ts, of the layer process, and b.test.ts, of the layer logic, which no slowed run takes.
    write(copy.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    write(copy.repo, "apps/desktop/test/e.test.ts", "// layer: pty\nexport const e = 2;\n");
    // Each slowed run takes a second, which the line that ends them gives.
    const ran = gate(copy, { SLOWED_SECONDS: "1" });
    expect([ran.status, ran.signal, ran.stderr]).toEqual([0, null, ""]);
    expect(ran.pnpm).toEqual(["-r run check", slowedCall("test", "test/d.test.ts", "test/e.test.ts"), slowedCall("test:app", "test/a.test.ts", "test/c.test.ts")]);
    expect(ran.slowed).toEqual(["test 1 1", "test:app 1 1"]);
    const { said, seconds } = timed(ran.said);
    expect(said).toBe(
      `${naming(sinceRelease(copy), [processPart(["test/d.test.ts", "test/e.test.ts"]), appPart(["test/a.test.ts", "test/c.test.ts"])])}The slowed run of the process and pty files passed in <s>, and the slowed run of the built-app files passed in <s>, so the gate passes.\n`,
    );
    expect(seconds).toHaveLength(2);
    for (const each of seconds) {
      expect(each).toBeGreaterThanOrEqual(1);
      expect(each).toBeLessThan(10);
    }
  });

  it("waits for a calm machine before each slowed run, and says the load before and after it, between the line that names the runs and the line that ends them (A1 and A5 of #1011)", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/d.test.ts", '// layer: process\nimport { helper } from "./helper";\nexport const d = helper + 1;\n');
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The readings in the order the gate takes them: the whole run's before, after and the note's, then the process and pty run's, over the 4 cores and then under them, and its after, then the built-app run's before and after.
    const ran = gate(copy, { OWLERY_GATE_LOAD: "0.50,0.50,0.50,9.00,2.00,2.00,3.50,1.25", OWLERY_GATE_POLL_MS: "20" });
    expect(ran.status).toBe(0);
    expect(ran.stdout).toContain(
      [
        "The 1-minute load is 9.00 on 4 cores, so the slowed run of the process and pty files waits until it is at or under 4, for 10 minutes at most.",
        "The 1-minute load was 2.00 on 4 cores when the slowed run of the process and pty files started.",
        "The 1-minute load was 2.00 on 4 cores when the slowed run of the process and pty files ended.",
        "The 1-minute load was 3.50 on 4 cores when the slowed run of the built-app files started.",
        "The 1-minute load was 1.25 on 4 cores when the slowed run of the built-app files ended.",
        "The slowed run of the process and pty files passed in",
      ].join("\n"),
    );
    expect(ran.stdout.indexOf("so the suite runs")).toBeLessThan(ran.stdout.indexOf("when the whole run started"));
    expect(ran.stdout.indexOf("when the whole run ended")).toBeLessThan(ran.stdout.indexOf("Each run goes once"));
  });

  it("runs the process and pty files alone where the change reaches no built-app file, and the built-app files alone where it reaches no process or pty file", async () => {
    const daemon = await repository.copy(cleanups);
    write(daemon.repo, "apps/desktop/test/d.test.ts", '// layer: process\nimport { helper } from "./helper";\nexport const d = helper + 1;\n');
    const ran = gate(daemon);
    expect([ran.status, ran.pnpm, ran.slowed]).toEqual([0, ["-r run check", slowedCall("test", "test/d.test.ts")], ["test 1 1"]]);
    expect(timed(ran.said).said).toBe(`${naming(sinceRelease(daemon), [processPart(["test/d.test.ts"])])}The slowed run of the process and pty files passed in <s>, so the gate passes.\n`);
    const app = await repository.copy(cleanups);
    write(app.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const other = gate(app);
    expect([other.status, other.pnpm, other.slowed]).toEqual([0, ["-r run check", slowedCall("test:app", "test/c.test.ts")], ["test:app 1 1"]]);
    expect(timed(other.said).said).toBe(`${naming(sinceRelease(app), [appPart(["test/c.test.ts"])])}The slowed run of the built-app files passed in <s>, so the gate passes.\n`);
  });

  it("fails with the first failed run's code, runs the other run all the same, and runs no file of either again", async () => {
    const both = await repository.copy(cleanups);
    write(both.repo, "apps/desktop/test/e.test.ts", "// layer: pty\nexport const e = 2;\n");
    write(both.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const ran = gate(both, { TEST_EXIT: "5", APP_EXIT: "4", SLOWED_SECONDS: "1" });
    expect([ran.status, ran.pnpm]).toEqual([5, ["-r run check", slowedCall("test", "test/e.test.ts"), slowedCall("test:app", "test/c.test.ts")]]);
    const { said, seconds } = timed(ran.said);
    expect(said).toBe(
      `${naming(sinceRelease(both), [processPart(["test/e.test.ts"]), appPart(["test/c.test.ts"])])}The slowed run of the process and pty files failed with 5 after <s>, and the slowed run of the built-app files failed with 4 after <s>, so the gate fails with 5, the first failed run's code.\n`,
    );
    expect(seconds).toHaveLength(2);
    const app = await repository.copy(cleanups);
    write(app.repo, "apps/desktop/test/e.test.ts", "// layer: pty\nexport const e = 2;\n");
    write(app.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const later = gate(app, { APP_EXIT: "4" });
    expect([later.status, later.pnpm]).toEqual([4, ["-r run check", slowedCall("test", "test/e.test.ts"), slowedCall("test:app", "test/c.test.ts")]]);
    expect(timed(later.said).said).toBe(
      `${naming(sinceRelease(app), [processPart(["test/e.test.ts"]), appPart(["test/c.test.ts"])])}The slowed run of the process and pty files passed in <s>, and the slowed run of the built-app files failed with 4 after <s>, so the gate fails with 4, the first failed run's code.\n`,
    );
  });

  it("reads the change since the work item's newest run where the gate reads it from there", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    commitAll(copy.repo, "test: c");
    const run = git(copy.repo, "rev-parse", "HEAD").trim();
    write(copy.repo, "agentory/threads/1-x/routing.md", "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n");
    write(copy.repo, "agentory/threads/1-x/trail/gate.md", `# Broad gate: 1-x\n\n\`\`\`iadd\nrun: ${run} against ${copy.release}\n\`\`\`\n`);
    write(copy.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    commitAll(copy.repo, "test: the helper, after the run");
    const ran = gate(copy);
    // c.test.ts changed before the run, so only the helper's readers of the layers process and app run slowed.
    expect([ran.status, ran.pnpm]).toEqual([0, ["-r run check", slowedCall("test", "test/d.test.ts"), slowedCall("test:app", "test/a.test.ts")]]);
    expect(timed(ran.said).said).toBe(
      `${naming(`The change since the newest run of agentory/threads/1-x/trail/gate.md at ${run.slice(0, 12)}`, [processPart(["test/d.test.ts"]), appPart(["test/a.test.ts"])])}The slowed run of the process and pty files passed in <s>, and the slowed run of the built-app files passed in <s>, so the gate passes.\n`,
    );
  });
});

describe("a change that reaches no file of the three layers, and a gate that runs none (A2 of #977, A9 of #970)", () => {
  it("says the change reaches no file of the layers process, pty and app and runs none, for a change of the product's code alone and for one that reaches a test file of the layer logic alone", async () => {
    const none = (copy: Copy): string => `${sinceRelease(copy)} reaches no file of the layers process, pty and app under apps/desktop/test/, so no file runs slowed.\n`;
    // a.test.ts imports src/x.ts, and the slowed runs read the change's paths under apps/desktop/test/ alone.
    const code = await repository.copy(cleanups);
    write(code.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const ran = gate(code);
    expect([ran.status, ran.pnpm, ran.said]).toEqual([0, ["-r run check"], none(code)]);
    const logic = await repository.copy(cleanups);
    write(logic.repo, "apps/desktop/test/b.test.ts", '// layer: logic\nimport { helper } from "./helper";\nexport const b = helper + 1;\n');
    const other = gate(logic);
    expect([other.status, other.pnpm, other.said]).toEqual([0, ["-r run check"], none(logic)]);
  });

  it("starts no slowed run where the suite failed, or where the change holds documents alone", async () => {
    const failed = await repository.copy(cleanups);
    write(failed.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    write(failed.repo, "apps/desktop/test/d.test.ts", '// layer: process\nimport { helper } from "./helper";\nexport const d = helper + 1;\n');
    const ran = gate(failed, { SUITE_EXIT: "3" });
    expect([ran.status, ran.pnpm, ran.slowed]).toEqual([3, ["-r run check"], []]);
    expect(ran.stdout).not.toContain("slowed");
    const documents = await repository.copy(cleanups);
    write(documents.repo, "docs/product.md", `${DOCUMENT}| 1 | 2 |\n`);
    write(documents.repo, "docs/product.ko.md", `${DOCUMENT}| 1 | 2 |\n`);
    const skipped = gate(documents);
    expect([skipped.status, skipped.pnpm, skipped.slowed]).toEqual([0, [], []]);
  });

  it("fails with a line that says so where it cannot list the files: the listing failed, or no remote-tracking branch stands to read the change from", async () => {
    const unloadable = await repository.copy(cleanups);
    write(unloadable.repo, "apps/desktop/vitest.config.mts", "export default {\n");
    commitAll(unloadable.repo, "test: a configuration that does not load");
    git(unloadable.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
    write(unloadable.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const refused = gate(unloadable);
    expect([refused.status, refused.pnpm]).toEqual([1, ["-r run check"]]);
    expect(refused.said).toMatch(/^The listing of the files of the layers process, pty and app the change since origin\/release\/v0\.5\.0 at [0-9a-f]{12} reaches under apps\/desktop\/test\/ failed: .+, so no file runs slowed and the gate fails\.\n$/su);
    const unbased = await repository.copy(cleanups);
    git(unbased.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(unbased.repo, "update-ref", "-d", `refs/remotes/${RELEASE}`);
    write(unbased.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const ran = gate(unbased);
    expect([ran.status, ran.pnpm, ran.said]).toEqual([1, ["-r run check"], "No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, so the files of the layers process, pty and app it reaches cannot be listed, no file runs slowed and the gate fails.\n"]);
  });

  it("fails with a line that says so where a slowed run could not start", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The suite's run takes the stand-in away, and the folders left on PATH hold git and no pnpm.
    const ran = gate(copy, { SUITE_TAKES_PNPM: "1", PATH: `${copy.bin}:/usr/bin:/bin` });
    expect([ran.status, ran.pnpm]).toEqual([1, ["-r run check"]]);
    expect(ran.said).toBe(`${naming(sinceRelease(copy), [appPart(["test/c.test.ts"])])}The slowed run of the built-app files could not start: spawn pnpm ENOENT, so the gate fails with 1, the first failed run's code.\n`);
  });
});

describe("a gate ended during its slowed run (A4 of #977, A11 of #970)", () => {
  it("ends the slowed run with it, starts no later run, and ends by the same signal", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/d.test.ts", '// layer: process\nimport { helper } from "./helper";\nexport const d = helper + 1;\n');
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The slowed run sleeps 30 s unless the gate sends the signal on to it, and a gate still running after 20 s is killed by SIGKILL.
    const ran = gate(copy, { SLOWED_ENDS_GATE: "1" }, 20_000);
    expect([ran.status, ran.signal, ran.pnpm]).toEqual([null, "SIGTERM", ["-r run check", slowedCall("test", "test/d.test.ts")]]);
    expect(ran.stdout).not.toContain("passed in");
  });
});
