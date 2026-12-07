// layer: process
// The broad gate's runs of the test files that failed in the suite's whole
// run, each alone, and its judgment of them (`scripts/gate-reruns.mjs`, which
// `scripts/gate.mjs` calls once the whole run has failed). Each case takes a
// copy of one repository built once for the file: a commit on `main`, a
// release branch one commit further on, with remote-tracking branches of
// `origin` for both, and the branch `topic` cut from it, whose working tree
// changes code so that the gate runs the suite. The suite's command is a
// stand-in `pnpm` first on PATH: its whole run copies the record a case
// gives it to the file `OWLERY_TEST_FAILURES` names and exits with the code
// the case gives it, and a run of one file alone fails where the case names
// the file among those that fail alone.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CALM, withoutLoad } from "./gate-load-lines";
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

/** Stages every change and commits it. */
function commitAll(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

/** The stand-in `pnpm`: it notes each call, and for the whole run the record's path it was given. */
const PNPM = [
  'printf "%s\\n" "$*" >> "$PNPM_CALLS"',
  'if [ "$1" = "-r" ]; then',
  '  printf "%s\\n" "${OWLERY_TEST_FAILURES-unset}" >> "$PNPM_RECORDS"',
  '  if [ -n "$PNPM_RECORD" ]; then cp "$PNPM_RECORD" "$OWLERY_TEST_FAILURES"; fi',
  '  exit "${PNPM_EXIT:-0}"',
  "fi",
  'if [ "$5" = "$PNPM_ENDS_GATE" ]; then kill -TERM "$PPID"; exec sleep 30; fi',
  'case " $PNPM_FAILS_ALONE " in *" $5 "*) exit 1 ;; esac',
  "exit 0",
].join("\n");

function built() {
  const made = temporaryRepository();
  for (const path of ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md"]) write(made.repo, path, DOCUMENT);
  write(made.repo, "CLAUDE.md", "# Notes\n");
  write(made.repo, "agentory/README.md", "# What IADD keeps in agentory/\n");
  write(made.repo, "agentory/config.json", `${JSON.stringify({ "Broad gate": "node scripts/gate.mjs", "Check inputs": { install: [":(glob)**/package.json", "pnpm-lock.yaml"] } })}\n`);
  write(made.repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop" }\n');
  write(made.repo, "apps/desktop/vitest.config.mts", 'export default { test: { include: ["test/**/*.test.ts"] } };\n');
  write(made.repo, "apps/desktop/scripts/tool.mjs", "export {};\n");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 1;\n");
  write(made.repo, "apps/desktop/test/helper.ts", "export const helper = 1;\n");
  write(made.repo, "apps/desktop/test/a.test.ts", 'import { helper } from "./helper";\nexport const a = helper;\n');
  write(made.repo, "apps/desktop/test/b.test.ts", "export const b = 1;\n");
  // The case of the bound on a file's size, which the listing names for a path under the test folder where the suite holds it.
  write(made.repo, "apps/desktop/test/file-sizes.test.ts", "// layer: logic\nexport const sizes = 1;\n");
  commitAll(made.repo, "first documents and code");
  git(made.repo, "update-ref", "refs/remotes/origin/main", "HEAD");
  write(made.repo, "apps/desktop/src/x.ts", "export const x = 2;\n");
  commitAll(made.repo, "the release's code");
  git(made.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
  git(made.repo, "checkout", "--quiet", "-b", "topic");
  const bin = join(made.base, "bin");
  mkdirSync(bin);
  standIn(join(bin, "pnpm"), PNPM);
  return { base: made.base, repo: made.repo, bin };
}

const repository = world(built);

/** A copy whose working tree changes code, so the gate runs the suite. */
async function changed(): Promise<{ base: string; repo: string; bin: string }> {
  const copy = await repository.copy(cleanups);
  write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
  return copy;
}

type Ran = { status: number | null; signal: NodeJS.Signals | null; said: string; stderr: string; pnpm: string[]; records: string[] };

/**
 * Runs the gate in the copy's repository, as `node scripts/gate.mjs` runs at
 * its top, with the whole run's `record` and `env`. `said` is what it printed
 * after the line that started the suite. The variables of this run's vitest
 * are left out, so the listing the gate starts is a vitest of its own.
 */
function gate(copy: { base: string; repo: string; bin: string }, record: unknown, env: Record<string, string> = {}, timeout = 60_000): Ran {
  const calls = join(copy.base, "pnpm-calls");
  const records = join(copy.base, "pnpm-records");
  writeFileSync(calls, "");
  writeFileSync(records, "");
  const given = join(copy.base, "record.json");
  if (record !== undefined) writeFileSync(given, typeof record === "string" ? record : JSON.stringify(record));
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITEST") && name !== "OWLERY_TEST_LAYER" && name !== "NODE_ENV" && name !== "TEST"));
  const ran = spawnSync(process.execPath, [GATE], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...own, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, PNPM_RECORDS: records, PNPM_RECORD: record === undefined ? "" : given, PNPM_EXIT: "3", ...CALM, ...env },
    timeout,
    killSignal: "SIGKILL",
  });
  const lines = (path: string): string[] => readFileSync(path, "utf8").split("\n").filter((line) => line !== "");
  const started = ran.stdout.indexOf("so the suite runs: pnpm -r run check.\n");
  return { status: ran.status, signal: ran.signal, said: withoutLoad(started === -1 ? ran.stdout : ran.stdout.slice(ran.stdout.indexOf("\n", started) + 1)), stderr: ran.stderr, pnpm: lines(calls), records: lines(records) };
}

/** A record of a whole run that failed on `files`, each with the cases that failed in it. */
const failedOn = (files: Record<string, string[]>): object => ({ reason: "failed", unhandled: 0, files: Object.entries(files).map(([file, cases]) => ({ file, cases })) });

/** The call of the stand-in that runs `file`, from the app's folder, alone. */
const alone = (file: string): string => `--filter @owlery/desktop run test ${file}`;

/** The end of each line that stops the reruns. */
const STOP = "so no file runs alone and the gate fails with the whole run's code, 3.";

/** A note line of H2, with each load average as two decimals. */
const note = (head: string, file: string, cases: string): RegExp =>
  new RegExp(`^The gate passed over ${file.replaceAll(".", "\\.")} at ${head.slice(0, 12)}: it failed in the whole run ${cases.replaceAll(".", "\\.")} and passed alone; the 1-minute load was \\d+\\.\\d\\d when the whole run ended and \\d+\\.\\d\\d when its own run ended\\.$`, "u");

describe("a file that failed in the whole run and passes alone (S1, S6)", () => {
  it("runs each failing file alone once, from the app's folder, and with OWLERY_GATE_NOTES set writes the note there alone, prints it, exits 0 and leaves no record behind", async () => {
    const copy = await changed();
    const notes = join(copy.base, "notes.md");
    const ran = gate(copy, failedOn({ "apps/desktop/test/a.test.ts": ["a group > waits"], "apps/desktop/test/b.test.ts": [] }), { OWLERY_GATE_NOTES: notes });
    expect([ran.status, ran.stderr]).toEqual([0, ""]);
    expect(ran.pnpm).toEqual(["-r run check", alone("test/a.test.ts"), alone("test/b.test.ts")]);
    const head = git(copy.repo, "rev-parse", "HEAD").trim();
    const written = readFileSync(notes, "utf8").split("\n");
    expect(written).toHaveLength(3);
    expect(written[0]).toMatch(note(head, "apps/desktop/test/a.test.ts", 'on "a group > waits"'));
    expect(written[1]).toMatch(note(head, "apps/desktop/test/b.test.ts", "outside any case"));
    expect(written[2]).toBe("");
    expect(ran.said).toContain(`${written[0] ?? ""}\n${written[1] ?? ""}\nThe notes stand in ${notes}.\n`);
    expect(ran.said.startsWith(`apps/desktop/test/a.test.ts runs alone: pnpm ${alone("test/a.test.ts")}.\napps/desktop/test/a.test.ts passed alone.\napps/desktop/test/b.test.ts runs alone: pnpm ${alone("test/b.test.ts")}.\napps/desktop/test/b.test.ts passed alone.\n`)).toBe(true);
    // The whole run was given a record's path that stood nowhere before it, and its folder is gone after the gate.
    expect(ran.records).toHaveLength(1);
    expect(existsSync(dirname(ran.records[0] ?? ""))).toBe(false);
    expect(git(copy.repo, "status", "--porcelain")).toBe(" M apps/desktop/src/x.ts\n");
  });

  it("appends the note to the trail/gate.md of the work item whose routing names HEAD's branch, made with its heading where none stands, and below what stands where one does, and otherwise prints it only", async () => {
    const routing = "# Routing: 1-x\n\n| Axis | Answer |\n|---|---|\n| Branch | topic |\n";
    const record = failedOn({ "apps/desktop/test/a.test.ts": ["waits"] });
    const made = await changed();
    write(made.repo, "agentory/threads/1-x/routing.md", routing);
    const first = gate(made, record);
    expect(first.status).toBe(0);
    const text = readFileSync(join(made.repo, "agentory/threads/1-x/trail/gate.md"), "utf8");
    const [heading, blank, line, end, ...rest] = text.split("\n");
    expect([heading, blank, end, rest]).toEqual(["# Broad gate: 1-x", "", "", []]);
    expect(line).toMatch(note(git(made.repo, "rev-parse", "HEAD").trim(), "apps/desktop/test/a.test.ts", 'on "waits"'));
    expect(first.said).toContain(`\nThe notes stand in agentory/threads/1-x/trail/gate.md.\n`);

    const standing = await changed();
    write(standing.repo, "agentory/threads/1-x/routing.md", routing);
    const before = "# Broad gate: 1-x\n\n```iadd\nrun: 0123456789abcdef0123456789abcdef01234567 against 0123456789abcdef0123456789abcdef01234567\n```";
    write(standing.repo, "agentory/threads/1-x/trail/gate.md", before);
    expect(gate(standing, record).status).toBe(0);
    const after = readFileSync(join(standing.repo, "agentory/threads/1-x/trail/gate.md"), "utf8");
    expect(after.startsWith(`${before}\n\nThe gate passed over apps/desktop/test/a.test.ts at `)).toBe(true);
    expect(after.split("\n").length).toBe(before.split("\n").length + 3);

    const unrouted = await changed();
    const printed = gate(unrouted, record);
    expect(printed.status).toBe(0);
    // After the notes, the slowed runs of the gate past its reruns say the change reaches no file of the three layers (`scripts/gate-slowed.mjs`).
    expect(printed.said).toMatch(/\nNo OWLERY_GATE_NOTES was given and no work item's routing names topic, so the notes are printed only\.\nThe change since origin\/release\/v0\.3\.2 at [0-9a-f]{12} reaches no file of the layers process, pty and app under apps\/desktop\/test\/, so no file runs slowed\.\n$/u);
    expect(git(unrouted.repo, "status", "--porcelain")).toBe(" M apps/desktop/src/x.ts\n");
  });
});

describe("a file that fails alone again (S2)", () => {
  it("stops the reruns at the first file that fails alone, runs no later one, writes no note and exits with the whole run's code", async () => {
    const copy = await changed();
    const notes = join(copy.base, "notes.md");
    const ran = gate(copy, failedOn({ "apps/desktop/test/a.test.ts": ["waits"], "apps/desktop/test/b.test.ts": ["waits"] }), { OWLERY_GATE_NOTES: notes, PNPM_FAILS_ALONE: "test/a.test.ts test/b.test.ts" });
    expect([ran.status, ran.pnpm]).toEqual([3, ["-r run check", alone("test/a.test.ts")]]);
    expect(ran.said).toBe(`apps/desktop/test/a.test.ts runs alone: pnpm ${alone("test/a.test.ts")}.\napps/desktop/test/a.test.ts failed again alone, so the gate fails with the whole run's code, 3.\n`);
    expect(existsSync(notes)).toBe(false);
  });
});

describe("a file the work changed (S3)", () => {
  it("runs no file alone where the change holds the failing file, a helper under apps/desktop/test/ it reads, or a path of the harness, and says which", async () => {
    const record = failedOn({ "apps/desktop/test/a.test.ts": ["waits"] });
    const cases: [string, (repo: string) => void, string][] = [
      ["the file", (repo) => write(repo, "apps/desktop/test/a.test.ts", 'import { helper } from "./helper";\nexport const a = helper + 1;\n'), `apps/desktop/test/a.test.ts failed in the whole run, and the change since ${RELEASE} holds it, so the gate fails with the whole run's code, 3.\n`],
      ["a helper it reads", (repo) => write(repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n"), `apps/desktop/test/a.test.ts failed in the whole run, and it reads what the change since ${RELEASE} holds under apps/desktop/test/: apps/desktop/test/helper.ts, so the gate fails with the whole run's code, 3.\n`],
      // Committed with the code, where the other paths stand in the working tree, so both halves of the change are read for the harness alone.
      ["the configuration", (repo) => {
        write(repo, "apps/desktop/vitest.config.mts", "export default {};\n");
        git(repo, "add", "apps/desktop/vitest.config.mts", "apps/desktop/src/x.ts");
        git(repo, "commit", "--quiet", "-m", "test: the configuration");
      }, `The change since ${RELEASE} holds apps/desktop/vitest.config.mts, a path of the suite's harness, ${STOP}\n`],
      ["a fixture a case runs where it stands", (repo) => write(repo, "apps/desktop/test/fixtures/shell.sh", "exit 0\n"), `The change since ${RELEASE} holds apps/desktop/test/fixtures/shell.sh, a path of the suite's harness, ${STOP}\n`],
      ["a script of the app", (repo) => write(repo, "apps/desktop/scripts/tool.mjs", "export const tool = 1;\n"), `The change since ${RELEASE} holds apps/desktop/scripts/tool.mjs, a path of the suite's harness, ${STOP}\n`],
      ["a path of the install entry", (repo) => write(repo, "apps/desktop/package.json", '{ "name": "@owlery/desktop", "private": true }\n'), `The change since ${RELEASE} holds apps/desktop/package.json, a path of the suite's harness, ${STOP}\n`],
    ];
    for (const [name, change, said] of cases) {
      const copy = await changed();
      change(copy.repo);
      const ran = gate(copy, record);
      expect([ran.status, ran.said, ran.pnpm], name).toEqual([3, said, ["-r run check"]]);
    }
  });

  // The real configuration, with the scripts it loads, stands in the copy's base, and the copy's app reaches this checkout's packages.
  it("runs no file alone where the change holds a module the suite's configuration loads from its test folder for a layer, each read from the configuration's projects", async () => {
    const app = join(__dirname, "..");
    const { projectsOf } = await import("../vitest.config.mjs");
    const loaded = projectsOf(app)
      .flatMap(({ test }) => [...[test?.setupFiles ?? []].flat(), ...[test?.globalSetup ?? []].flat(), ...(Array.isArray(test?.alias) ? test.alias.map(({ replacement }: { replacement: string }) => replacement) : Object.values(test?.alias ?? {}))])
      .filter((path): path is string => typeof path === "string" && path.startsWith(join(app, "test", "")))
      .map((path) => `apps/desktop/${relative(app, path)}`);
    // Each kind of module the configuration loads: a setup file, a module an alias gives, and a global setup.
    expect(loaded).toEqual(expect.arrayContaining(["apps/desktop/test/process-guard.ts", "apps/desktop/test/pty-guard.ts", "apps/desktop/test/app-build.ts"]));
    for (const module of loaded) {
      const copy = await changed();
      copyFileSync(ownPath("apps/desktop/vitest.config.mts", __filename), join(copy.repo, "apps/desktop/vitest.config.mts"));
      for (const script of ["layers.mjs", "state-bound.mjs", "test-times.mjs", "test-failures.mjs"]) copyFileSync(ownPath(`apps/desktop/scripts/${script}`, __filename), join(copy.repo, "apps/desktop/scripts", script));
      for (const layer of ["logic", "process", "pty", "app"]) write(copy.repo, `apps/desktop/test/${layer}.test.ts`, `// layer: ${layer}\n`);
      // The real configuration refuses a test file that opens with no layer line, the world's two among them.
      for (const file of ["a", "b"]) write(copy.repo, `apps/desktop/test/${file}.test.ts`, "// layer: logic\n");
      for (const each of loaded) write(copy.repo, each, "export default () => {};\n");
      symlinkSync(join(app, "node_modules"), join(copy.repo, "apps/desktop/node_modules"));
      write(copy.repo, ".git/info/exclude", "node_modules\n");
      git(copy.repo, "add", "--all", "--", "apps/desktop/vitest.config.mts", "apps/desktop/scripts", "apps/desktop/test");
      git(copy.repo, "commit", "--quiet", "-m", "test: the suite's configuration");
      git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
      write(copy.repo, module, "export default () => { return; };\n");
      const ran = gate(copy, failedOn({ "apps/desktop/test/logic.test.ts": ["waits"] }));
      expect([ran.status, ran.said, ran.pnpm], module).toEqual([3, `The change since ${RELEASE} holds ${module}, a path of the suite's harness, ${STOP}\n`, ["-r run check"]]);
    }
  });

  // The size case reads every file under the folders of `scripts/file-sizes.mjs`, which the listing names through its `within`.
  it("runs no file alone where the failing file is the case of the bound on a file's size and the change holds a helper under apps/desktop/test/", async () => {
    const copy = await changed();
    write(copy.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    const ran = gate(copy, failedOn({ "apps/desktop/test/file-sizes.test.ts": ["bounds"] }));
    expect([ran.status, ran.said, ran.pnpm]).toEqual([3, `apps/desktop/test/file-sizes.test.ts failed in the whole run, and it reads what the change since ${RELEASE} holds under apps/desktop/test/: apps/desktop/test/helper.ts, so the gate fails with the whole run's code, 3.\n`, ["-r run check"]]);
  });

  it("runs alone a failing file that reads nothing the change holds under apps/desktop/test/, though the change holds a helper another file reads", async () => {
    const copy = await changed();
    write(copy.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    const ran = gate(copy, failedOn({ "apps/desktop/test/b.test.ts": ["waits"] }));
    expect([ran.status, ran.pnpm]).toEqual([0, ["-r run check", alone("test/b.test.ts")]]);
  });
});

describe("a failure placed on no file (S4) and no base (S5)", () => {
  it("runs no file alone where the record is absent, no JSON, of another shape, interrupted, holds an unhandled error, names no failing file or names a file outside the app, and says why", async () => {
    const cases: [string, unknown, string][] = [
      ["absent", undefined, `The whole run left no record of its failures, ${STOP}`],
      ["no JSON", "{", `The whole run's record of its failures is no JSON, ${STOP}`],
      ["another shape", { reason: "failed", unhandled: 0, files: [{ file: 1, cases: [] }] }, `The whole run's record of its failures is not of the reporter's shape, ${STOP}`],
      ["interrupted", { reason: "interrupted", unhandled: 0, files: [{ file: "apps/desktop/test/a.test.ts", cases: [] }] }, `The whole run was interrupted, ${STOP}`],
      ["an unhandled error", { reason: "failed", unhandled: 2, files: [{ file: "apps/desktop/test/a.test.ts", cases: [] }] }, `The whole run holds 2 unhandled errors, which name no file, ${STOP}`],
      ["no failing file", { reason: "failed", unhandled: 0, files: [] }, `The whole run's record names no failing test file, as after a type error, ${STOP}`],
      ["a file outside the app", failedOn({ "scripts/x.test.ts": [] }), `The whole run's record names scripts/x.test.ts, which is no file of apps/desktop/, ${STOP}`],
    ];
    for (const [name, record, said] of cases) {
      const copy = await changed();
      const ran = gate(copy, record);
      expect([ran.status, ran.said, ran.pnpm], name).toEqual([3, `${said}\n`, ["-r run check"]]);
    }
  });

  it("runs no file alone where the configuration names no install entry, and fails with the whole run's code where the notes cannot be written", async () => {
    const record = failedOn({ "apps/desktop/test/a.test.ts": ["waits"] });
    const unconfigured = await changed();
    write(unconfigured.repo, "agentory/config.json", '{ "Broad gate": "node scripts/gate.mjs" }\n');
    const ran = gate(unconfigured, record);
    expect([ran.status, ran.said, ran.pnpm]).toEqual([3, `The entry install of Check inputs in agentory/config.json names no list of paths, so the suite's harness is not known, ${STOP}\n`, ["-r run check"]]);
    // A configuration vitest cannot load names none of the modules it loads, where the change holds a path of the test folder.
    const unloadable = await changed();
    write(unloadable.repo, "apps/desktop/vitest.config.mts", "export default {\n");
    git(unloadable.repo, "add", "apps/desktop/vitest.config.mts");
    git(unloadable.repo, "commit", "--quiet", "-m", "test: a configuration that does not load");
    git(unloadable.repo, "update-ref", `refs/remotes/${RELEASE}`, "HEAD");
    write(unloadable.repo, "apps/desktop/test/helper.ts", "export const helper = 2;\n");
    const refused = gate(unloadable, record);
    expect([refused.status, refused.pnpm]).toEqual([3, ["-r run check"]]);
    expect(refused.said).toMatch(/^The modules apps\/desktop\/vitest\.config\.mts loads for a layer could not be read: .+, so no file runs alone and the gate fails with the whole run's code, 3\.\n$/su);
    const unwritable = await changed();
    const notes = join(unwritable.base, "no-such-folder", "notes.md");
    const failed = gate(unwritable, record, { OWLERY_GATE_NOTES: notes });
    expect([failed.status, failed.pnpm]).toEqual([3, ["-r run check", alone("test/a.test.ts")]]);
    expect(failed.said).toMatch(/\napps\/desktop\/test\/a\.test\.ts passed alone\.\nThe notes could not be written: ENOENT: .*, so the gate fails with the whole run's code, 3\.\n$/u);
  });

  it("runs no file alone where no remote-tracking branch of main or of a release stands", async () => {
    const copy = await changed();
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", "-d", `refs/remotes/${RELEASE}`);
    const ran = gate(copy, failedOn({ "apps/desktop/test/a.test.ts": ["waits"] }));
    expect([ran.status, ran.said, ran.pnpm]).toEqual([3, `No remote-tracking branch origin/main or origin/release/* stands to read the work's change from, ${STOP}\n`, ["-r run check"]]);
  });
});

describe("a gate ended while a file runs alone (S10)", () => {
  it("ends the file's run with it, by the same signal, writes no note and leaves no record behind", async () => {
    const copy = await changed();
    const notes = join(copy.base, "notes.md");
    // The file's run sleeps 30 s unless the gate sends the signal on to it, and a gate still running after 20 s is killed by SIGKILL.
    const ran = gate(copy, failedOn({ "apps/desktop/test/a.test.ts": ["waits"], "apps/desktop/test/b.test.ts": ["waits"] }), { OWLERY_GATE_NOTES: notes, PNPM_ENDS_GATE: "test/a.test.ts" }, 20_000);
    expect([ran.status, ran.signal, ran.pnpm]).toEqual([null, "SIGTERM", ["-r run check", alone("test/a.test.ts")]]);
    expect(existsSync(notes)).toBe(false);
    expect(ran.records).toHaveLength(1);
    expect(existsSync(dirname(ran.records[0] ?? ""))).toBe(false);
  });
});
