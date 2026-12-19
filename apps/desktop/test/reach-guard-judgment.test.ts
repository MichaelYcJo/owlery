// layer: logic
// The guard of every layer against a reach of the repository by a path no
// declaration covers, `test/reach-guard.ts`: its judgment of a path, a pure
// function held over a folder that stands for the top, and the
// configuration that loads it in each layer's project. The guard's acts,
// held by fixture files run in a vitest of their own, stand in
// `apps/desktop/test/reach-guard.test.ts`.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { projectsOf } from "../vitest.config.mjs";
import { reachOf } from "./reach-guard";

const APP_DIR = join(__dirname, "..");
const GUARD = join(APP_DIR, "test", "reach-guard.ts");

const cleanups: (() => void)[] = [];
afterAll(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

/** A temporary folder, with the files given written under it. */
function folder(files: Record<string, string>): string {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "owlery-reach-guard-")));
  cleanups.push(() => rmSync(root, { recursive: true, force: true }));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe("the judgment of a path", () => {
  const top = folder({
    "a.txt": "",
    "docs/x.md": "",
    "sub/inner/x.txt": "",
    "sub-old/x.txt": "",
    "node_modules/p/x.js": "",
    "apps/desktop/node_modules/p/x.js": "",
    "apps/desktop/dist/x.js": "",
    "apps/desktop/test/x.ts": "",
    ".git/HEAD": "",
  });
  const judged = (target: string, declared: string[] = [], base = top): string | null => reachOf(target, { top, base, declared, exists: existsSync });

  it("names a path that exists under the top, from the top with `/` between names, whether given absolute or relative to the folder it resolves against", () => {
    expect(judged(join(top, "a.txt"))).toBe("a.txt");
    expect(judged(join(top, "docs"))).toBe("docs");
    expect(judged("x.md", [], join(top, "docs"))).toBe("docs/x.md");
    expect(judged("../a.txt", [], join(top, "docs"))).toBe("a.txt");
  });

  it("names no path that is the top itself, stands outside it, or does not exist", () => {
    expect(judged(top)).toBeNull();
    expect(judged(".")).toBeNull();
    expect(judged(join(top, ".."))).toBeNull();
    expect(judged(tmpdir())).toBeNull();
    expect(judged(join(top, "gone.txt"))).toBeNull();
  });

  it("names no path under a `node_modules` folder, wherever it stands, nor under `.git` or `apps/desktop/test`", () => {
    for (const path of ["node_modules/p/x.js", "apps/desktop/node_modules/p/x.js", "apps/desktop/test/x.ts", ".git/HEAD", ".git"]) expect(judged(join(top, path)), path).toBeNull();
    expect(judged(join(top, "apps/desktop"))).toBe("apps/desktop");
  });

  it("names a path of the worktree's `apps/desktop/dist` that exists, since a run's apps run from a folder of the run's own", () => {
    for (const path of ["apps/desktop/dist/x.js", "apps/desktop/dist"]) expect(judged(join(top, path)), path).toBe(path);
  });

  it("names no path that is a declared place or stands under one, and names a path beside a declared folder whose name opens with the folder's", () => {
    const declared = [join(top, "sub"), join(top, "a.txt")];
    expect(judged(join(top, "sub"), declared)).toBeNull();
    expect(judged(join(top, "sub", "inner", "x.txt"), declared)).toBeNull();
    expect(judged(join(top, "a.txt"), declared)).toBeNull();
    expect(judged(join(top, "sub-old", "x.txt"), declared)).toBe("sub-old/x.txt");
  });
});

describe("the configuration", () => {
  it("loads the guard as a setup file of the project of each of the five layers", () => {
    const root = folder({ "test/a.test.ts": "// layer: logic\n", "test/b.test.ts": "// layer: process\n", "test/e.test.ts": "// layer: daemon\n", "test/c.test.ts": "// layer: pty\n", "test/d.test.ts": "// layer: app\n" });
    const projects = projectsOf(root);
    expect(projects.map(({ test }) => test?.name)).toEqual(["logic", "process", "daemon", "pty", "app"]);
    for (const { test } of projects) expect(test?.setupFiles, String(test?.name)).toContain(GUARD);
  });
});
