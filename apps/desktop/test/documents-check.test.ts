// layer: process
// The documents' leg of the broad gate, `scripts/documents-check.mjs` at the
// repository's top, which `scripts/gate.mjs` and the job `changes` of
// `.github/workflows/check.yml` run. Each case writes a tree of documents in
// a temporary folder, runs the command there as a process and reads its exit
// and what it printed.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";

const COMMAND = ownPath("scripts/documents-check.mjs", __filename);

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** A document with a heading, a table of one row under its header, and a line of prose. */
const DOCUMENT = "# A title\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\nA line.\n";

/** A temporary folder holding each file of `files` with its text, and by default `README.md`, `docs/a.md` and their twins, each `DOCUMENT`. */
function tree(files: Record<string, string | null> = {}): string {
  const folder = mkdtempSync(join(tmpdir(), "owlery-documents-"));
  folders.push(folder);
  const all: Record<string, string | null> = { "README.md": DOCUMENT, "README.ko.md": DOCUMENT, "docs/a.md": DOCUMENT, "docs/a.ko.md": DOCUMENT, ...files };
  for (const [path, text] of Object.entries(all)) {
    if (text === null) continue;
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  }
  return folder;
}

/**
 * Runs the command in `folder`, as `node scripts/documents-check.mjs` runs at
 * the repository's top, in this run's environment without `GITHUB_ACTIONS`
 * and with each variable of `vars`.
 */
function check(folder: string, vars: Record<string, string> = {}): { status: number | null; stdout: string; stderr: string } {
  const env = { ...process.env };
  delete env.GITHUB_ACTIONS;
  const ran = spawnSync(process.execPath, [COMMAND], { cwd: folder, encoding: "utf8", env: { ...env, ELECTRON_RUN_AS_NODE: "1", ...vars } });
  return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
}

describe("the documents' leg", () => {
  it("passes a tree whose every document has a Korean twin of the same headings and table rows, with one line that counts them", () => {
    const ran = check(tree({ "docs/b.md": DOCUMENT, "docs/b.ko.md": DOCUMENT }));
    expect(ran).toEqual({ status: 0, stdout: "The documents' leg passed: 3 documents, each with its Korean twin.\n", stderr: "" });
  });

  it("refuses a document with no Korean twin, README.md's among them, and names the twin", () => {
    const ran = check(tree({ "docs/a.ko.md": null, "README.ko.md": null }));
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe("README.md has no Korean twin README.ko.md.\ndocs/a.md has no Korean twin docs/a.ko.md.\n");
    expect(ran.stdout).toBe("");
  });

  it("refuses a twin that holds another count of lines opening with #, and names both files and both counts", () => {
    const ran = check(tree({ "docs/a.ko.md": `${DOCUMENT}\n## One more\n` }));
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe("docs/a.md holds 1 line opening with # and docs/a.ko.md holds 2.\n");
  });

  it("refuses a twin that holds another count of lines opening with |, and names both files and both counts", () => {
    const ran = check(tree({ "docs/a.md": `${DOCUMENT}\n| 3 | 4 |\n` }));
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe("docs/a.md holds 4 lines opening with | and docs/a.ko.md holds 3.\n");
  });

  it("refuses the word for seal the documents rule out, in any file under docs/ and in either README, with the file and the line", () => {
    const ran = check(tree({ "README.ko.md": `${DOCUMENT}도장\n`, "docs/notes/kept.txt": "a\nb 도장 c\n" }));
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe(["README.ko.md:8 holds 도장, the Korean word for seal that the documents rule out.", "docs/notes/kept.txt:2 holds 도장, the Korean word for seal that the documents rule out."].join("\n") + "\n");
  });

  // The old leg read `docs/*.md`, so a document in a folder under docs/ needs no twin, and a twin is no document of its own.
  it("reads the documents of docs/ itself alone, and takes a .ko.md for a twin and never for a document", () => {
    const ran = check(tree({ "docs/notes/c.md": DOCUMENT, "docs/d.ko.md": DOCUMENT }));
    expect(ran).toEqual({ status: 0, stdout: "The documents' leg passed: 2 documents, each with its Korean twin.\n", stderr: "" });
  });

  it("refuses a run whose environment defines GITHUB_ACTIONS, whatever its value, and names the value it read", () => {
    for (const value of ["true", ""]) {
      const ran = check(tree(), { GITHUB_ACTIONS: value });
      expect(ran).toEqual({ status: 1, stdout: "", stderr: `GITHUB_ACTIONS is defined in this run, as ${JSON.stringify(value)}, and the documents' leg refuses a run where it is defined (the probe of issue #1365).\n` });
    }
  });

  it("refuses a folder with no README.md, so a run from another folder than the repository's top reads nothing and fails", () => {
    const ran = check(tree({ "README.md": null }));
    expect(ran.status).toBe(1);
    expect(ran.stderr).toBe("README.md does not stand in this folder, and the documents' leg runs at the repository's top.\n");
  });
});
