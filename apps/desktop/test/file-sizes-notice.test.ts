// layer: process
// The notice of the files past the guide, `scripts/file-sizes-notice.mjs` at
// the repository's top, which the broad gate prints, the job `changes` of
// `.github/workflows/check.yml` runs, and each proofer's spawn prompt names.
// Each case takes a copy of one repository built once for the file: a
// commit on `main` that holds files under the folders of
// `scripts/file-sizes.mjs` and one outside them, the remote-tracking branch
// `origin/release/v1` one commit further on, and the branch `topic` cut from
// the first commit, whose commits and working tree change those files.
import { spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FOLDERS, GUIDE, LIMIT } from "../../../scripts/file-sizes.mjs";
import { ownScript } from "./own-repository";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const NOTICE = ownScript("scripts/file-sizes-notice.mjs", __filename);
const RELEASE = "origin/release/v1";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Writes a file of `count` lines at `path` of the repository, making its folders. */
function lines(repo: string, path: string, count: number): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), Array.from({ length: count }, (_, index) => `line ${index + 1}\n`).join(""));
}

/** Stages every change and commits it. */
function commitAll(repo: string, subject: string): void {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
}

const SRC = "apps/desktop/src";

function built() {
  const made = temporaryRepository();
  const { repo } = made;
  for (const name of ["grew", "shrank", "kept", "old-name", "moved-on"]) lines(repo, `${SRC}/${name}.ts`, GUIDE + 100);
  lines(repo, `${SRC}/crossed.ts`, GUIDE - 10);
  lines(repo, `${SRC}/renderer/index.html`, LIMIT + 10);
  lines(repo, "apps/desktop/test/a.test.ts", 3);
  lines(repo, "docs/long.md", GUIDE + 100);
  commitAll(repo, "the base");
  git(repo, "branch", "topic");
  // The release grows a file after the branch was cut, past what the branch grows it to.
  lines(repo, `${SRC}/moved-on.ts`, GUIDE + 300);
  commitAll(repo, "the release moves on");
  git(repo, "update-ref", "refs/remotes/origin/release/v1", "HEAD");
  git(repo, "checkout", "--quiet", "topic");
  lines(repo, `${SRC}/grew.ts`, GUIDE + 101);
  lines(repo, `${SRC}/shrank.ts`, GUIDE + 50);
  lines(repo, `${SRC}/moved-on.ts`, GUIDE + 150);
  git(repo, "mv", `${SRC}/old-name.ts`, `${SRC}/new-name.ts`);
  commitAll(repo, "the branch's commit");
  // What the working tree changes and does not track.
  lines(repo, `${SRC}/crossed.ts`, GUIDE + 1);
  lines(repo, `${SRC}/renderer/index.html`, LIMIT + 11);
  lines(repo, "apps/desktop/test/new.test.ts", GUIDE + 1);
  lines(repo, `${SRC}/50%,x.ts`, GUIDE + 1);
  lines(repo, "docs/long.md", GUIDE + 200);
  return { base: made.base, repo };
}

const repository = world(built);

type Ran = { status: number | null; stdout: string; stderr: string };

/** Runs the notice with `args` in the copy's repository, as `node scripts/file-sizes-notice.mjs` runs at its top, outside GitHub Actions unless `env` says otherwise. */
function notice(repo: string, args: string[] = [], env: Record<string, string> = {}): Ran {
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== "GITHUB_ACTIONS"));
  const ran = spawnSync(process.execPath, [NOTICE, ...args], { cwd: repo, encoding: "utf8", env: { ...own, ELECTRON_RUN_AS_NODE: "1", ...env } });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

/** The line of a file past the guide that `--grew` names, and `was` its count at the merge base, or null where the merge base does not hold its path. */
function grewLine(path: string, count: number, was: number | null): string {
  const then = was === null ? "and no file at this path" : `and ${was}`;
  return `${path}: ${count} lines, past the guide of ${GUIDE}, ${then} at the merge base with ${RELEASE}.`;
}

describe("every file past the guide", () => {
  it("names with no argument each file under the folders past the guide in the working tree, a listed one among them, by its path and count in the order of the paths, and none outside the folders, and exits 0 (S9 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    const past = (path: string, count: number): string => `${path}: ${count} lines, past the guide of ${GUIDE}.\n`;
    expect(notice(copy.repo)).toEqual({
      status: 0,
      stdout: [
        past(`${SRC}/50%,x.ts`, GUIDE + 1),
        past(`${SRC}/crossed.ts`, GUIDE + 1),
        past(`${SRC}/grew.ts`, GUIDE + 101),
        past(`${SRC}/kept.ts`, GUIDE + 100),
        past(`${SRC}/moved-on.ts`, GUIDE + 150),
        past(`${SRC}/new-name.ts`, GUIDE + 100),
        past(`${SRC}/renderer/index.html`, LIMIT + 11),
        past(`${SRC}/shrank.ts`, GUIDE + 50),
        past("apps/desktop/test/new.test.ts", GUIDE + 1),
      ].join(""),
      stderr: "",
    });
  });

  it("says in one line that no file stands past the guide where none does, and exits 0 (S9 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    for (const name of ["50%,x", "crossed", "grew", "kept", "moved-on", "new-name", "shrank"]) lines(copy.repo, `${SRC}/${name}.ts`, GUIDE);
    lines(copy.repo, `${SRC}/renderer/index.html`, GUIDE);
    lines(copy.repo, "apps/desktop/test/new.test.ts", 1);
    expect(notice(copy.repo)).toEqual({ status: 0, stdout: `No file under ${FOLDERS.join(" or ")} stands past the guide of ${GUIDE} lines.\n`, stderr: "" });
  });
});

describe("the files a change grew", () => {
  it("names each file past the guide whose count in the working tree is greater than at the merge base with the ref, a moved, new or listed file among them, and none that shrank, kept its count or stands outside the folders, and exits 0 (S10 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    expect(notice(copy.repo, ["--grew", RELEASE])).toEqual({
      status: 0,
      stdout: [
        grewLine(`${SRC}/50%,x.ts`, GUIDE + 1, null),
        grewLine(`${SRC}/crossed.ts`, GUIDE + 1, GUIDE - 10),
        grewLine(`${SRC}/grew.ts`, GUIDE + 101, GUIDE + 100),
        // The release's tip holds the file at more lines than the branch does, and the merge base at fewer.
        grewLine(`${SRC}/moved-on.ts`, GUIDE + 150, GUIDE + 100),
        grewLine(`${SRC}/new-name.ts`, GUIDE + 100, null),
        grewLine(`${SRC}/renderer/index.html`, LIMIT + 11, LIMIT + 10),
        grewLine("apps/desktop/test/new.test.ts", GUIDE + 1, null),
      ].map((line) => `${line}\n`).join(""),
      stderr: "",
    });
  });

  it("says in one line that no file grew past the guide where the change grew none, and exits 0 (S11 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    git(copy.repo, "reset", "--quiet", "--hard");
    git(copy.repo, "clean", "--quiet", "--force");
    expect(notice(copy.repo, ["--grew", "HEAD"])).toEqual({ status: 0, stdout: `No file under ${FOLDERS.join(" or ")} grew past the guide of ${GUIDE} lines since the merge base with HEAD.\n`, stderr: "" });
  });

  it("writes each line that names a file as a notice annotation of that file too under GitHub Actions, and no annotation for the line that names none (S10, S11 and S14 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    const ran = notice(copy.repo, ["--grew", RELEASE], { GITHUB_ACTIONS: "true" });
    expect(ran.status).toBe(0);
    const printed = ran.stdout.split("\n");
    const odd = grewLine(`${SRC}/50%,x.ts`, GUIDE + 1, null);
    expect(printed.slice(0, 2)).toEqual([odd, `::notice file=${SRC}/50%25%2Cx.ts::${odd.replace("%", "%25")}`]);
    const named = printed.filter((line) => line.startsWith("apps/"));
    expect(named).toHaveLength(7);
    for (const line of named) expect(printed[printed.indexOf(line) + 1], line).toMatch(/^::notice file=apps\/desktop\/[^:]+::apps\/desktop\//u);
    git(copy.repo, "reset", "--quiet", "--hard");
    git(copy.repo, "clean", "--quiet", "--force");
    expect(notice(copy.repo, ["--grew", "HEAD"], { GITHUB_ACTIONS: "true" })).toEqual({ status: 0, stdout: `No file under ${FOLDERS.join(" or ")} grew past the guide of ${GUIDE} lines since the merge base with HEAD.\n`, stderr: "" });
  });
});

describe("the notice's refusals", () => {
  it("says in one line which call of git failed and exits 1, for a ref that names no commit and for a ref that shares no history with HEAD (S12 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    expect(notice(copy.repo, ["--grew", "origin/gone"])).toEqual({ status: 1, stdout: "", stderr: "git rev-parse --verify --end-of-options origin/gone^{commit} exited 128: fatal: Needed a single revision\n" });
    const aside = git(copy.repo, "commit-tree", "HEAD^{tree}", "-m", "aside").trim();
    expect(notice(copy.repo, ["--grew", aside])).toEqual({ status: 1, stdout: "", stderr: `git merge-base ${aside} HEAD exited 1.\n` });
  });

  // Mode 000 stops a read only for a user who is not root, as the runner of `check` and a person's session are.
  it("says in one line which file or folder under the folders it could not read and exits 1, with no argument and with --grew (S12 of #532)", async () => {
    const copy = await repository.copy(cleanups);
    const file = join(copy.repo, SRC, "kept.ts");
    chmodSync(file, 0o000);
    cleanups.push(() => chmodSync(file, 0o644));
    for (const args of [[], ["--grew", RELEASE]]) {
      const ran = notice(copy.repo, args);
      expect([ran.status, ran.stdout], args.join(" ")).toEqual([1, ""]);
      expect(ran.stderr, args.join(" ")).toMatch(new RegExp(`^${SRC}/kept\\.ts could not be read: EACCES: [^\\n]*\\n$`, "u"));
    }
    chmodSync(file, 0o644);
    const folder = join(copy.repo, SRC, "renderer");
    chmodSync(folder, 0o000);
    cleanups.push(() => chmodSync(folder, 0o755));
    const ran = notice(copy.repo);
    expect([ran.status, ran.stdout]).toEqual([1, ""]);
    expect(ran.stderr).toMatch(new RegExp(`^${SRC} could not be read: EACCES: [^\\n]*\\n$`, "u"));
  });

  it("refuses in one line an argument other than none or --grew with a ref, and exits 1", async () => {
    const copy = await repository.copy(cleanups);
    for (const args of [["--grew"], ["--grew", RELEASE, "--again"], ["--all"]]) expect(notice(copy.repo, args), args.join(" ")).toEqual({ status: 1, stdout: "", stderr: "The notice takes no argument, or --grew <ref>.\n" });
  });
});
