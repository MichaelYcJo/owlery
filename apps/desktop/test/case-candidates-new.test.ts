// layer: process
// The lister's option `--new <base>`, `apps/desktop/scripts/case-candidates.mjs`
// run over a repository git made, which prints the candidates of the cases a
// change since the merge base of `HEAD` and the ref adds (issue #1156). The
// cases that hand the lister texts of their own stand in
// `apps/desktop/test/case-candidates.test.ts`.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { IMPORTERS, main } from "../scripts/case-candidates.mjs";
import { ownPath } from "./own-repository";

/** The text of a file of `lines`, each its own line. */
const text = (...lines: string[]): string => `${lines.join("\n")}\n`;

describe("the lister's option --new", () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    for (const cleanup of cleanups.splice(0).reverse()) cleanup();
  });

  /** A folder holding `files`, each by its path from the folder, with the places the command reads. */
  function tree(files: Record<string, string>): string {
    const top = mkdtempSync(join(tmpdir(), "owlery-case-candidates-new-"));
    cleanups.push(() => rmSync(top, { recursive: true, force: true }));
    for (const folder of ["apps/desktop/test", "apps/desktop/scripts", "scripts"]) mkdirSync(join(top, folder), { recursive: true });
    for (const [path, written] of Object.entries({ "apps/desktop/vitest.config.mts": "export default {};\n", ...files })) {
      mkdirSync(dirname(join(top, path)), { recursive: true });
      writeFileSync(join(top, path), written);
    }
    return top;
  }

  /** The exit status and the output of a run of the command as a program. */
  function pick({ status, stdout, stderr }: { status: number | null; stdout: string; stderr: string }) {
    return { status, stdout, stderr };
  }

  /** Runs git in `top`, as a person with no configuration of their own. */
  function git(top: string, ...args: string[]): void {
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", "-C", top, ...args], { stdio: "ignore" });
  }

  /** What `main` printed over `top` with `--new base`, and its exit code. */
  function ran(top: string, base: string): { code: number; out: string; err: string } {
    let out = "";
    let err = "";
    const code = main(
      top,
      (said: string) => void (out += said),
      (said: string) => void (err += said),
      base,
    );
    return { code, out, err };
  }

  // The command names these places to git, which reads them in a repository of the case's own: each is declared as a place this file reads.
  for (const place of IMPORTERS) ownPath(place, __filename);

  const FILES = {
    "apps/desktop/test/a.test.ts": text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("asserts nothing", () => { run(); });'),
    "apps/desktop/test/fixtures/broken.ts": "const = ;\n",
  };
  const ADDED = text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("asserts nothing either", () => { run(); });');
  const BOTH = "paired\tbodies\t6 tokens\tapps/desktop/test/a.test.ts:3\tasserts nothing\tapps/desktop/test/b.test.ts:3\tasserts nothing either\nunasserted\tapps/desktop/test/b.test.ts:3\tasserts nothing either\n";

  it("prints the lines of the cases a change since the merge base of `HEAD` and the ref adds, read from the tree git holds, and prints nothing where it adds none", () => {
    const top = tree(FILES);
    git(top, "init", "-q", "-b", "base");
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base");
    git(top, "checkout", "-q", "-b", "work");
    expect(ran(top, "base"), "at the base's own commit").toEqual({ code: 0, out: "", err: "" });
    writeFileSync(join(top, "apps/desktop/test/b.test.ts"), ADDED);
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "work");
    git(top, "checkout", "-q", "base");
    writeFileSync(join(top, "apps/desktop/test/b.test.ts"), ADDED);
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base moves");
    git(top, "checkout", "-q", "work");
    expect(ran(top, "base")).toEqual({ code: 0, out: BOTH, err: "" });
  });

  it("is run as a program with `--new <base>` from the repository's top, and with any other argument it names its usage and exits 1", () => {
    const top = tree(FILES);
    git(top, "init", "-q", "-b", "base");
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base");
    git(top, "checkout", "-q", "-b", "work");
    writeFileSync(join(top, "apps/desktop/test/b.test.ts"), ADDED);
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "work");
    const script = ownPath("apps/desktop/scripts/case-candidates.mjs", __filename);
    const run = (...args: string[]) => spawnSync("node", [script, ...args], { cwd: top, encoding: "utf8" });
    const usage = "Usage: node apps/desktop/scripts/case-candidates.mjs [--new <base>]\n";
    expect(pick(run("--new", "base"))).toEqual({ status: 0, stdout: BOTH, stderr: "" });
    expect(pick(run("--new"))).toEqual({ status: 1, stdout: "", stderr: usage });
    expect(pick(run("--old", "base"))).toEqual({ status: 1, stdout: "", stderr: usage });
    expect(pick(run("--new", "base", "extra"))).toEqual({ status: 1, stdout: "", stderr: usage });
    expect(run("").stderr).toBe(usage);
  });

  it("names a ref git does not know, or a folder that is no repository, on its error stream, prints no candidate, and exits 1", () => {
    const top = tree(FILES);
    const outside = ran(top, "base");
    expect({ code: outside.code, out: outside.out, named: outside.err.startsWith("The ref base is not known to git in ") }).toEqual({ code: 1, out: "", named: true });
    git(top, "init", "-q", "-b", "base");
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base");
    git(top, "checkout", "-q", "--orphan", "other");
    git(top, "commit", "-q", "--allow-empty", "-m", "other");
    git(top, "checkout", "-q", "base");
    const orphan = ran(top, "other");
    expect({ code: orphan.code, out: orphan.out, named: orphan.err.startsWith("HEAD and other share no merge base in ") && orphan.err.includes("merge-base HEAD other") }).toEqual({ code: 1, out: "", named: true });
    const treeish = ran(top, "HEAD^{tree}");
    expect({ code: treeish.code, named: treeish.err.startsWith("The ref HEAD^{tree} names no commit in ") }).toEqual({ code: 1, named: true });
    const unknown = ran(top, "nosuch");
    expect({ code: unknown.code, out: unknown.out, named: unknown.err.startsWith("The ref nosuch is not known to git in ") }).toEqual({ code: 1, out: "", named: true });
    const blob = execFileSync("git", ["-C", top, "rev-parse", "base:apps/desktop/test/a.test.ts"], { encoding: "utf8" }).trim();
    rmSync(join(top, ".git", "objects", blob.slice(0, 2), blob.slice(2)), { force: true });
    const unread = ran(top, "base");
    const commit = execFileSync("git", ["-C", top, "rev-parse", "base"], { encoding: "utf8" }).trim();
    expect({ code: unread.code, out: unread.out, named: unread.err.startsWith(`The files of ${commit}, the merge base of HEAD and base, could not be read in `), says: unread.err.includes("fatal") }).toEqual({ code: 1, out: "", named: true, says: true });
  });
});
