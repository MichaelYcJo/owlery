// layer: process
// The repository's broad gate, `scripts/gate.mjs` at its top, which
// `agentory/config.json` names under `Broad gate` and the job `changes` of
// `.github/workflows/check.yml` runs with `--decide`, and the notice of the
// files past the guide it prints after the documents' leg
// (`scripts/file-sizes-notice.mjs`). Each case takes a copy
// of one repository built once for the file: a commit on `main` that holds
// documents and code, a release branch one commit further on, which changes
// code, and the branch `topic` cut from it, with remote-tracking branches of
// `origin` for both. The suite's command is a stand-in `pnpm` first on PATH,
// which notes its arguments and exits with the code a case gives it. It
// writes no record of its failures, so a suite that fails reaches the gate's
// reruns (`scripts/gate-reruns.mjs`), which say that no file runs alone; the
// reruns' own cases stand in `apps/desktop/test/gate-reruns.test.ts`. A suite
// that passes reaches the gate's slowed run (`scripts/gate-slowed.mjs`), and
// since no change here reaches a built-app file, it says that it runs none;
// its own cases stand in `apps/desktop/test/gate-slowed.test.ts`.
import { spawn, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FOLDERS, GUIDE } from "../../../scripts/file-sizes.mjs";
import { PATH_READERS, SUITE_READERS, SUITE_READS, WALK_READERS } from "../../../scripts/suite-reads.mjs";
import { CALM, withoutLoad } from "./gate-load-lines";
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
  for (const path of ["README.md", "README.ko.md", "docs/product.md", "docs/product.ko.md", ...SUITE_READS.filter((read) => read.startsWith("docs/"))]) write(made.repo, path, DOCUMENT);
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
  standIn(join(bin, "pnpm"), 'printf "%s\\n" "$*" >> "$PNPM_CALLS"\nexit "${PNPM_EXIT:-0}"');
  return { base: made.base, repo: made.repo, bin, release: git(made.repo, "rev-parse", "HEAD").trim() };
}

const repository = world(built);

type Ran = { status: number | null; stdout: string; stderr: string; pnpm: string[] };

/**
 * Runs the gate with `args` in the copy's repository, as `node scripts/gate.mjs` runs at its top, on a calm machine, and reads what the stand-in `pnpm` noted.
 * Its `stdout` leaves out the gate's lines on the load, which `loaded` keeps.
 */
function gate(copy: { base: string; repo: string; bin: string }, args: string[] = [], env: Record<string, string> = {}): Ran {
  const ran = loaded(copy, args, env);
  return { ...ran, stdout: withoutLoad(ran.stdout) };
}

/** The same run with the gate's output whole, on the machine `env` gives it, or on a calm one. */
function loaded(copy: { base: string; repo: string; bin: string }, args: string[] = [], env: Record<string, string> = {}): Ran {
  const calls = join(copy.base, "pnpm-calls");
  writeFileSync(calls, "");
  const ran = spawnSync(process.execPath, [GATE, ...args], {
    cwd: copy.repo,
    encoding: "utf8",
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, ...CALM, ...env },
  });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr, pnpm: readFileSync(calls, "utf8").split("\n").filter((line) => line !== "") };
}

/** The leg's line for the built repository's three documents. */
const LEG = "The documents' leg passed: 3 documents, each with its Korean twin.\n";

/** The reruns' line where the suite failed with the code 3 and wrote no record of its failures (`scripts/gate-reruns.mjs`). */
const NO_RECORD = "The whole run left no record of its failures, so no file runs alone and the gate fails with the whole run's code, 3.\n";

/** The slowed runs' line where the change that `since` opens with reaches no file of the layers process, pty and app (`scripts/gate-slowed.mjs`). */
const NONE_SLOWED = (since: string): string => `${since} reaches no file of the layers process, pty and app under apps/desktop/test/, so no file runs slowed.\n`;

/** The notice's line where the change since the nearest base grew no file past the guide (`scripts/file-sizes-notice.mjs`). */
const GREW_NONE = `No file under ${FOLDERS.join(" or ")} grew past the guide of ${GUIDE} lines since the merge base with ${RELEASE}.\n`;

describe("a change of documents alone", () => {
  it("runs the documents' leg and no suite, against the release branch that leaves the fewest commits, and says the base, its commit and the count of paths", async () => {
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
      stdout: `${LEG}${GREW_NONE}The change since ${RELEASE} at ${copy.release.slice(0, 12)} is 5 paths, each a document the suite does not read, so the suite did not run.\n`,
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
  it("runs the suite where the change holds a document the suite reads, and exits with the suite's code", async () => {
    const copy = await repository.copy(cleanups);
    for (const read of SUITE_READS) {
      git(copy.repo, "checkout", "--quiet", "-B", "topic", RELEASE);
      write(copy.repo, read, `${readFileSync(join(copy.repo, read), "utf8")}\n`);
      commitAll(copy.repo, `docs: ${read}`);
      expect(gate(copy, ["--decide", "--base", RELEASE]), read).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds ${read}, which the suite reads (scripts/suite-reads.mjs).\n`, pnpm: [] });
    }
    // The branch now changes the list's last document alone.
    const ran = gate(copy, [], { PNPM_EXIT: "3" });
    expect(ran).toEqual({ status: 3, stdout: `${LEG}${GREW_NONE}The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds ${SUITE_READS.at(-1) ?? ""}, which the suite reads (scripts/suite-reads.mjs), so the suite runs: pnpm -r run check.\n${NO_RECORD}`, stderr: "", pnpm: ["-r run check"] });
  });

  it("runs the suite where the change holds a path outside the documents, committed, staged, changed in the working tree or not tracked", async () => {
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
    expect([ran.status, ran.stdout, ran.pnpm]).toEqual([0, `${LEG}${GREW_NONE}${since} holds scripts/new.mjs, which is no document, so the suite runs: pnpm -r run check.\n${NONE_SLOWED(since)}`, ["-r run check"]]);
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
  it("runs the suite where no remote-tracking branch of main or of a release stands, and fails after it passed, since it read no change to list the files of its slowed run from", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    git(copy.repo, "update-ref", "refs/remotes/origin/feature", RELEASE);
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", "refs/remotes/origin/main/old", RELEASE);
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/release/v0.2.2");
    const ran = gate(copy);
    expect(ran).toEqual({
      status: 1,
      stdout: `${LEG}No remote-tracking branch origin/main or origin/release/* stands, so the notice names no file past the guide.\nNo remote-tracking branch origin/main or origin/release/* stands, so the suite runs: pnpm -r run check.\nNo remote-tracking branch origin/main or origin/release/* stands to read the work's change from, so the files of the layers process, pty and app it reaches cannot be listed, no file runs slowed and the gate fails.\n`,
      stderr: "",
      pnpm: ["-r run check"],
    });
  });
});

describe("a change since the work item's newest run", () => {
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
  const SINCE_RUN = (run: string): string => `The change since the newest run of ${RUN_AT} at ${run.slice(0, 12)}`;

  it("runs no suite where a merge of the base after the run brought documents alone, though the branch changed code before the run, and names the run's commit as the base", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    mergedRelease(copy.repo, (repo) => write(repo, "CLAUDE.md", "# Notes\n\nA heavy check runs where its input changed.\n"));
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}${GREW_NONE}${SINCE_RUN(run)} is 2 paths, each a document the suite does not read, so the suite did not run.\n`, stderr: "", pnpm: [] });
    // `--decide`, which `check.yml` runs, still reads from the base it is given.
    expect(gate(copy, ["--decide", "--base", RELEASE]).stdout).toBe("suite\n");
  });

  it("names the run's commit as the base where its run block holds the plugin line AgenticSeal 0.50.0's gate writes, so a merge of the base that brought documents alone runs no suite (#734)", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo, undefined, "0.50.0");
    mergedRelease(copy.repo, (repo) => write(repo, "CLAUDE.md", "# Notes\n\nA heavy check runs where its input changed.\n"));
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}${GREW_NONE}${SINCE_RUN(run)} is 2 paths, each a document the suite does not read, so the suite did not run.\n`, stderr: "", pnpm: [] });
  });

  it("runs the suite where a merge of the base after the run brought a code file, though the branch changed documents alone", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    const run = ranAt(copy.repo);
    mergedRelease(copy.repo, (repo) => write(repo, "apps/desktop/src/y.ts", "export const y = 1;\n"));
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}${GREW_NONE}${SINCE_RUN(run)} holds apps/desktop/src/y.ts, which is no document, so the suite runs: pnpm -r run check.\n${NONE_SLOWED(SINCE_RUN(run))}`, stderr: "", pnpm: ["-r run check"] });
  });

  it("reads from the nearest base, as where no run stands, where the run names a commit HEAD does not hold or none of the repository, where the run line stands in no block, where no routing names HEAD's branch or two do, and where HEAD is on no branch", async () => {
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
      expect([ran.status, ran.stdout, ran.pnpm], name).toEqual([0, `${LEG}${GREW_NONE}${since} holds apps/desktop/src/x.ts, which is no document, so the suite runs: pnpm -r run check.\n${NONE_SLOWED(since)}`, ["-r run check"]]);
    }
  });

  it("names the run's commit as the base where only the run's record followed it, and runs the suite once the working tree changes code after the run", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    // The run's record is the one commit after the run, so the change is the record alone.
    expect(gate(copy).stdout).toBe(`${LEG}${GREW_NONE}${SINCE_RUN(run)} is 1 path, a document the suite does not read, so the suite did not run.\n`);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 6;\n");
    expect(gate(copy).stdout).toBe(`${LEG}${GREW_NONE}${SINCE_RUN(run)} holds apps/desktop/src/x.ts, which is no document, so the suite runs: pnpm -r run check.\n${NONE_SLOWED(SINCE_RUN(run))}`);
  });

  // The notice reads the nearest base though the run decides the suite, so a notice that fails there must change nothing the run decides.
  it("says in one line that the notice failed and goes on to the gate's own reading with its exit code, where the nearest base shares no history with HEAD and where no base can be read for a HEAD with no commit (S13 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    routed(copy.repo);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 5;\n");
    commitAll(copy.repo, "feat: the branch's code");
    const run = ranAt(copy.repo);
    const decided = `${SINCE_RUN(run)} is 1 path, a document the suite does not read, so the suite did not run.\n`;
    const aside = git(copy.repo, "commit-tree", "HEAD^{tree}", "-m", "aside").trim();
    git(copy.repo, "update-ref", "-d", "refs/remotes/origin/main");
    git(copy.repo, "update-ref", `refs/remotes/${RELEASE}`, aside);
    expect(gate(copy)).toEqual({ status: 0, stdout: `${LEG}The notice of the files past the guide against ${RELEASE} failed: git merge-base ${aside} HEAD exited 1.\n${decided}`, stderr: "", pnpm: [] });
    // A HEAD with no commit stops the reading of the nearest base itself, and then the gate's own reading of it, at the code it ends with without the notice.
    const unborn = await repository.copy(cleanups);
    git(unborn.repo, "checkout", "--quiet", "--orphan", "unborn");
    const ran = gate(unborn);
    const failed = ran.stderr.trim();
    expect(failed).toMatch(/^git rev-list --count refs\/remotes\/origin\/main\.\.HEAD exited 128: \S/u);
    expect(ran).toEqual({ status: 1, stdout: `${LEG}The notice of the files past the guide could not take a base: ${failed.split("\n").join(" ")}\n`, stderr: `${failed}\n`, pnpm: [] });
  });
});

describe("the notice of the files past the guide", () => {
  it("prints after the documents' leg each file past the guide that the change since the nearest base grew, and exits with the suite's code, and prints no notice with --decide (S13 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/big.ts", "export {};\n".repeat(GUIDE + 1));
    const ran = gate(copy, [], { PNPM_EXIT: "3" });
    expect(ran).toEqual({
      status: 3,
      stdout: `${LEG}apps/desktop/src/big.ts: ${GUIDE + 1} lines, past the guide of ${GUIDE}, and no file at this path at the merge base with ${RELEASE}.\nThe change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/big.ts, which is no document, so the suite runs: pnpm -r run check.\n${NO_RECORD}`,
      stderr: "",
      pnpm: ["-r run check"],
    });
    expect(gate(copy, ["--decide", "--base", RELEASE])).toEqual({ status: 0, stdout: "suite\n", stderr: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/big.ts, which is no document.\n`, pnpm: [] });
  });

  // Mode 000 stops a read only for a user who is not root, as the runner of `check` and a person's session are.
  it("says in one line that the notice failed where a file under the folders cannot be read, naming the file, and exits with the suite's code (S13 of #532)", async () => {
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
      stdout: `The change since ${RELEASE} at ${copy.release.slice(0, 12)} holds apps/desktop/src/locked.ts, which is no document, so the suite runs: pnpm -r run check.\n${NO_RECORD}`,
      stderr: "",
      pnpm: ["-r run check"],
    });
  });
});

/** The gate's lines on the load for a run `name`, with the load it waits at or none (`scripts/gate-load.mjs`), the load it started at and the load it ended at. */
const LOADS = (name: string, started: string, ended: string, waits = ""): string =>
  `${waits === "" ? "" : `The 1-minute load is ${waits} on 4 cores, so ${name} waits until it is at or under 4, for 10 minutes at most.\n`}The 1-minute load was ${started} on 4 cores when ${name} started.\n` +
  `${ended === "" ? "" : `The 1-minute load was ${ended} on 4 cores when ${name} ended.\n`}`;

describe("the gate's wait for a calm machine and its lines on the load (A1 to A6 of #1011)", () => {
  const SUITE_RUNS = (since: string): string => `${since} holds apps/desktop/src/x.ts, which is no document, so the suite runs: pnpm -r run check.\n`;

  it("says the load before the whole run and after it where the machine is calm, and the suite starts after the wait where it was over its cores", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const since = `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
    const calm = loaded(copy);
    expect(calm.stdout).toContain(`${SUITE_RUNS(since)}${LOADS("the whole run", "0.50", "0.50")}`);
    // The first reading is over the 4 cores and the second, one interval later, is not.
    const waited = loaded(copy, [], { OWLERY_GATE_LOAD: "9.00,9.00,2.50", OWLERY_GATE_POLL_MS: "20" });
    expect(waited.stdout).toContain(`${SUITE_RUNS(since)}${LOADS("the whole run", "2.50", "2.50", "9.00")}`);
    expect(waited.pnpm).toEqual(["-r run check"]);
  });

  it("starts the whole run 10 minutes after its waiting line where the load stays over the cores, and says the load it started at", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const began = Date.now();
    const ran = loaded(copy, [], { OWLERY_GATE_LOAD: "9.00", OWLERY_GATE_WAIT_MS: "400", OWLERY_GATE_POLL_MS: "50" });
    expect(Date.now() - began).toBeGreaterThanOrEqual(400);
    expect(ran.stdout).toContain(LOADS("the whole run", "9.00", "9.00", "9.00"));
    expect(ran.pnpm).toEqual(["-r run check"]);
  });

  it("starts at once and says the load was not read where the machine gives no load or no count of cores, and says no line after the run", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const since = `The change since ${RELEASE} at ${copy.release.slice(0, 12)}`;
    for (const env of [{ OWLERY_GATE_LOAD: "none" }, { OWLERY_GATE_CORES: "none" }] as Record<string, string>[]) {
      const ran = loaded(copy, [], env);
      expect(ran.stdout, JSON.stringify(env)).toContain(`${SUITE_RUNS(since)}The machine's load was not read, so the whole run starts at once.\n`);
      expect(ran.stdout).not.toContain("when the whole run");
      expect(ran.pnpm).toEqual(["-r run check"]);
    }
  });

  it("ends by the signal that ended it while it waits, and starts no run", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "apps/desktop/src/x.ts", "export const x = 3;\n");
    const calls = join(copy.base, "pnpm-calls");
    writeFileSync(calls, "");
    const child = spawn(process.execPath, [GATE], { cwd: copy.repo, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1", PATH: `${copy.bin}:${process.env.PATH ?? ""}`, PNPM_CALLS: calls, OWLERY_GATE_LOAD: "9.00", OWLERY_GATE_CORES: "4" } });
    // A gate that is not waiting after 20 s is killed, and the case fails.
    const killer = setTimeout(() => child.kill("SIGKILL"), 20_000);
    let said = "";
    const ended = new Promise<[number | null, NodeJS.Signals | null]>((done) => child.once("close", (code, signal) => done([code, signal])));
    await new Promise<void>((waiting) =>
      child.stdout.on("data", (chunk: Buffer) => {
        said += chunk.toString();
        if (said.includes("for 10 minutes at most.\n")) waiting();
      }),
    );
    child.kill("SIGTERM");
    expect(await ended).toEqual([null, "SIGTERM"]);
    clearTimeout(killer);
    expect(readFileSync(calls, "utf8")).toBe("");
    expect(said).not.toContain("when the whole run started");
  });

  it("reads no load and waits for nothing where the change is documents alone, and with --decide", async () => {
    const copy = await repository.copy(cleanups);
    write(copy.repo, "docs/product.md", `${DOCUMENT}\nA line.\n`);
    commitAll(copy.repo, "docs: a line");
    for (const args of [[], ["--decide", "--base", RELEASE]]) {
      const ran = loaded(copy, args, { OWLERY_GATE_LOAD: "9.00", OWLERY_GATE_WAIT_MS: "60000" });
      expect(ran.stdout, args.join(" ")).not.toMatch(/load/u);
      expect(ran.pnpm).toEqual([]);
    }
  });
});

describe("the gate's refusals", () => {
  it("stops at the documents' leg where it fails, with its lines and its code, and runs no suite", async () => {
    const copy = await repository.copy(cleanups);
    rmSync(join(copy.repo, "docs/product.ko.md"));
    expect(gate(copy)).toEqual({ status: 1, stdout: "", stderr: "docs/product.md has no Korean twin docs/product.ko.md.\n", pnpm: [] });
  });

  it("refuses with --decide a base that names no commit, and a --decide with no base or with more arguments", async () => {
    const copy = await repository.copy(cleanups);
    expect(gate(copy, ["--decide", "--base", "origin/gone"])).toEqual({ status: 1, stdout: "", stderr: "--base origin/gone names no commit of this repository.\n", pnpm: [] });
    expect(gate(copy, ["--decide"])).toEqual({ status: 1, stdout: "", stderr: "The gate takes no argument, or --decide --base <ref>.\n", pnpm: [] });
    expect(gate(copy, ["--decide", "--base", RELEASE, "--again"])).toEqual({ status: 1, stdout: "", stderr: "The gate takes no argument, or --decide --base <ref>.\n", pnpm: [] });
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

  it("names in the three maps only files and folders the tree holds, each place with no trailing `/` and each reader under `apps/desktop/test/`, so a path moved or removed fails here and not as a listing that names nothing (S7)", () => {
    for (const [path, readers] of [...entries(SUITE_READERS), ...entries(PATH_READERS), ...entries(WALK_READERS)]) for (const file of [path, ...readers]) expect(existsSync(join(top, file)), file).toBe(true);
    for (const [place, readers] of entries(PATH_READERS)) {
      expect(place.endsWith("/"), place).toBe(false);
      for (const reader of readers) expect(reader.startsWith("apps/desktop/test/"), reader).toBe(true);
    }
  });
});
