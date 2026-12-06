// layer: process
// The broad gate's slowed run of the built-app files a change reaches
// (`scripts/gate-slowed.mjs`, which `scripts/gate.mjs` calls once the suite
// has passed; issue #970). Each case takes a copy of one repository built
// once for the file: a commit on `main`, a release branch one commit further
// on, with remote-tracking branches of `origin` for both, and the branch
// `topic` cut from it. Its test folder holds the built-app files `a.test.ts`,
// which reads `helper.ts` and the product's `src/x.ts`, and `c.test.ts`, and
// the file `b.test.ts` of the layer `logic`. The gate's commands are a
// stand-in `pnpm` first on PATH: the suite's whole run exits with the code a
// case gives it, or takes the stand-in away first, and the slowed run
// notes the two variables it was given, and exits with the code a
// case gives it, after the seconds a case gives it, or ends the gate by a
// signal. The gate runs `scripts/gate.mjs`
// itself, and its listing of the files a change reaches is this checkout's,
// over the copy's test folder.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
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
 * other call is the slowed run: it notes the two variables
 * it was given, then ends the gate by a signal where
 * `SLOWED_ENDS_GATE` is set, and otherwise sleeps `SLOWED_SECONDS` and exits
 * with `SLOWED_EXIT`.
 */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ "$1" = "-r" ]; then',
  '  if [ -n "$SUITE_TAKES_PNPM" ]; then rm "$0"; fi',
  '  exit "${SUITE_EXIT:-0}"',
  "fi",
  'printf "%s %s\\n" "${OWLERY_TEST_SLOW-unset}" "${OWLERY_BACKGROUND-unset}" >> "$PNPM_SLOWED"',
  'if [ -n "$SLOWED_ENDS_GATE" ]; then kill -TERM "$PPID"; exec sleep 30; fi',
  'sleep "${SLOWED_SECONDS:-0}"',
  'exit "${SLOWED_EXIT:-0}"',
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
 * slowed run is to be given, are left out, so the listing the gate starts is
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
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, PNPM_SLOWED: slowed, ...env },
    timeout,
    killSignal: "SIGKILL",
  });
  const lines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line !== "");
  const started = ran.stdout.indexOf("so the suite runs: pnpm -r run check.\n");
  return { status: ran.status, signal: ran.signal, stdout: ran.stdout, said: started === -1 ? "" : ran.stdout.slice(ran.stdout.indexOf("\n", started) + 1), stderr: ran.stderr, pnpm: lines(calls), slowed: lines(slowed) };
}

/** The slowed run's call of the stand-in for the files given from the app's folder. */
const slowedCall = (...files: string[]): string => `--filter @owlery/desktop run test:app ${files.join(" ")}`;

/** What the gate said with the seconds of its line that ends the slowed run written `<s>`, and those seconds. */
const timed = (said: string): { said: string; seconds: number } => ({ said: said.replace(/ (in|after) \d+\.\d s\b/u, " $1 <s>"), seconds: Number(/ (?:in|after) (\d+\.\d) s\b/u.exec(said)?.[1] ?? Number.NaN) });

/** The line that names the files the slowed run runs, and how. */
const naming = (since: string, files: string[]): string =>
  `${since} reaches ${files.length === 1 ? "1 built-app file" : `${files.length} built-app files`}, ${files.map((file) => `apps/desktop/${file}`).join(", ")}, so ${files.length === 1 ? "it runs" : "they run"} once with the window's page slowed, OWLERY_TEST_SLOW=1 as apps/desktop/test/slowed-page.ts reads it, and no file of the run runs again: pnpm ${slowedCall(...files)}.\n`;

describe("a suite that passed, and a change that reaches built-app files (A9)", () => {
  it("runs the built-app files the change's paths under apps/desktop/test/ reach, once, slowed and in the background, through the app's test:app, and passes where that run passed", async () => {
    const copy = await repository.copy(cleanups);
    // The helper reaches a.test.ts, of the layer app, and b.test.ts, of the layer logic, which the slowed run leaves out.
    write(copy.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The slowed run takes a second, which the line that ends it gives.
    const ran = gate(copy, { SLOWED_SECONDS: "1" });
    const since = `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
    expect([ran.status, ran.signal, ran.stderr]).toEqual([0, null, ""]);
    expect(ran.pnpm).toEqual(["-r run check", slowedCall("test/a.test.ts", "test/c.test.ts")]);
    expect(ran.slowed).toEqual(["1 1"]);
    const { said, seconds } = timed(ran.said);
    expect(said).toBe(`${naming(since, ["test/a.test.ts", "test/c.test.ts"])}The slowed run passed in <s>.\n`);
    expect(seconds).toBeGreaterThanOrEqual(1);
    expect(seconds).toBeLessThan(10);
  });

  it("fails with the slowed run's code where it failed, and runs none of its files again", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const ran = gate(copy, { SLOWED_EXIT: "4", SLOWED_SECONDS: "1" });
    expect([ran.status, ran.pnpm]).toEqual([4, ["-r run check", slowedCall("test/c.test.ts")]]);
    const { said, seconds } = timed(ran.said);
    expect(said).toBe(`${naming(`The change since ${RELEASE} at ${copy.release.slice(0, 12)}`, ["test/c.test.ts"])}The slowed run failed with 4 after <s>, so the gate fails with that code and runs no file of it again.\n`);
    expect(seconds).toBeGreaterThanOrEqual(1);
    expect(seconds).toBeLessThan(10);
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
    // c.test.ts changed before the run, so only the helper's reader runs slowed.
    expect([ran.status, ran.pnpm]).toEqual([0, ["-r run check", slowedCall("test/a.test.ts")]]);
    expect(timed(ran.said).said).toBe(`${naming(`The change since the newest run of agentory/threads/1-x/trail/gate.md at ${run.slice(0, 12)}`, ["test/a.test.ts"])}The slowed run passed in <s>.\n`);
  });
});

describe("a change that reaches no built-app file, and a gate that runs none (A9)", () => {
  it("says the change reaches no built-app file and runs none, for a change of the product's code alone and for one that reaches a test file of another layer alone", async () => {
    const since = (copy: Copy): string => `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
    // a.test.ts imports src/x.ts, and the slowed run reads the change's paths under apps/desktop/test/ alone.
    const code = await repository.copy(cleanups);
    write(code.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const ran = gate(code);
    expect([ran.status, ran.pnpm, ran.said]).toEqual([0, ["-r run check"], `${since(code)} reaches no built-app file under apps/desktop/test/, so no file runs slowed.\n`]);
    const logic = await repository.copy(cleanups);
    write(logic.repo, "apps/desktop/test/b.test.ts", '// layer: logic\nimport { helper } from "./helper";\nexport const b = helper + 1;\n');
    const other = gate(logic);
    expect([other.status, other.pnpm, other.said]).toEqual([0, ["-r run check"], `${since(logic)} reaches no built-app file under apps/desktop/test/, so no file runs slowed.\n`]);
  });

  it("starts no slowed run where the suite failed, or where the change holds documents alone", async () => {
    const failed = await repository.copy(cleanups);
    write(failed.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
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
    expect(refused.said).toMatch(/^The listing of the built-app files the change since origin\/release\/v0\.5\.0 at [0-9a-f]{12} reaches under apps\/desktop\/test\/ failed: .+, so no file runs slowed and the gate fails\.\n$/su);
    const unbased = await repository.copy(cleanups);
    git(unbased.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(unbased.repo, "update-ref", "-d", `refs/remotes/${RELEASE}`);
    write(unbased.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    const ran = gate(unbased);
    expect([ran.status, ran.pnpm, ran.said]).toEqual([1, ["-r run check"], "No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, so the built-app files it reaches cannot be listed, no file runs slowed and the gate fails.\n"]);
  });

  it("fails with a line that says so where the slowed run could not start", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The suite's run takes the stand-in away, and the folders left on PATH hold git and no pnpm.
    const ran = gate(copy, { SUITE_TAKES_PNPM: "1", PATH: `${copy.bin}:/usr/bin:/bin` });
    expect([ran.status, ran.pnpm]).toEqual([1, ["-r run check"]]);
    expect(ran.said).toBe(`${naming(`The change since ${RELEASE} at ${copy.release.slice(0, 12)}`, ["test/c.test.ts"])}The slowed run could not start: spawn pnpm ENOENT, so the gate fails.\n`);
  });
});

describe("a gate ended during its slowed run (A11)", () => {
  it("ends the slowed run with it and ends by the same signal", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/test/c.test.ts", "// layer: app\nexport const c = 2;\n");
    // The slowed run sleeps 30 s unless the gate sends the signal on to it, and a gate still running after 20 s is killed by SIGKILL.
    const ran = gate(copy, { SLOWED_ENDS_GATE: "1" }, 20_000);
    expect([ran.status, ran.signal, ran.pnpm]).toEqual([null, "SIGTERM", ["-r run check", slowedCall("test/c.test.ts")]]);
    expect(ran.stdout).not.toContain("The slowed run passed");
  });
});
