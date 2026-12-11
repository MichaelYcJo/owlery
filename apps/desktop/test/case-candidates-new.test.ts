// layer: process
// The lister's option `--new <base>`, `apps/desktop/scripts/case-candidates.mjs`
// run over a repository git made, which prints the candidates of the cases a
// change since the merge base of `HEAD` and the ref adds (issue #1156). The
// cases that hand the lister texts of their own stand in
// `apps/desktop/test/case-candidates.test.ts`.
import { execFileSync } from "node:child_process";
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
  };

  it("prints the lines of the cases a change since the merge base of `HEAD` and the ref adds, read from the tree git holds, and prints nothing where it adds none", () => {
    const top = tree(FILES);
    git(top, "init", "-q", "-b", "base");
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base");
    git(top, "checkout", "-q", "-b", "work");
    expect(ran(top, "base"), "at the base's own commit").toEqual({ code: 0, out: "", err: "" });
    writeFileSync(join(top, "apps/desktop/test/b.test.ts"), text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("asserts nothing either", () => { run(); });'));
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "work");
    git(top, "checkout", "-q", "base");
    writeFileSync(join(top, "apps/desktop/test/c.test.ts"), text('import { it } from "vitest";', 'import { run } from "../src/run";', 'it("asserts nothing on the base", () => { run(); });'));
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base moves");
    git(top, "checkout", "-q", "work");
    expect(ran(top, "base")).toEqual({ code: 0, out: "paired\tbodies\t6 tokens\tapps/desktop/test/a.test.ts:3\tasserts nothing\tapps/desktop/test/b.test.ts:3\tasserts nothing either\nunasserted\tapps/desktop/test/b.test.ts:3\tasserts nothing either\n", err: "" });
  });

  it("names a ref git does not know, or a folder that is no repository, on its error stream, prints no candidate, and exits 1", () => {
    const top = tree(FILES);
    const outside = ran(top, "base");
    expect({ code: outside.code, out: outside.out, named: outside.err.startsWith("The ref base is not known to git in ") }).toEqual({ code: 1, out: "", named: true });
    git(top, "init", "-q", "-b", "base");
    git(top, "add", "-A");
    git(top, "commit", "-q", "-m", "base");
    const unknown = ran(top, "nosuch");
    expect({ code: unknown.code, out: unknown.out, named: unknown.err.startsWith("The ref nosuch is not known to git in ") }).toEqual({ code: 1, out: "", named: true });
  });
});
