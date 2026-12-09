// layer: logic
// The check the launcher `scripts/test-in-electron.mjs` makes of the installed
// Electron before it loads the package (`scripts/installed-electron.mjs`): what
// it names as missing, in which folder and with which command to restore it,
// read from a package each case writes under a temporary folder. That the
// launcher writes its sentence, loads nothing, downloads nothing and starts no
// vitest stands in `installed-electron.test.ts`. `docs/testing.md` *The layers*.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { electronProblem } from "../scripts/installed-electron.mjs";
import { cleanups, electronPackage, folder } from "./installed-electron-package";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const BINARY = { "path.txt": "Electron.app/Contents/MacOS/Electron", "dist/Electron.app/Contents/MacOS/Electron": "" };

describe("the installed Electron's check", () => {
  it("names a missing path.txt and dist/, the package's folder as an absolute path, and the command that restores them", () => {
    const pkg = electronPackage();
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBe(`Electron cannot start, because path.txt and dist/ are missing in ${pkg.folder}, where Electron's download did not run or did not finish; restore them with \`node '${pkg.folder}/install.js'\`.`);
  });

  it("writes the command as one word of a POSIX shell's line where the package's folder holds a space and a quote", () => {
    const pkg = electronPackage();
    const odd = join(pkg.top, "My Projects", "it's");
    mkdirSync(odd, { recursive: true });
    writeFileSync(join(odd, "index.js"), "");
    expect(electronProblem({}, () => join(odd, "index.js"), pkg.top)).toContain(`restore them with \`node '${odd}/install.js'\`.`.replace("it's", "it'\\''s"));
  });

  it("reads an empty path.txt as a missing one, as Electron's own index.js does", () => {
    const pkg = electronPackage({ "path.txt": "" });
    expect(electronProblem({}, () => pkg.index, pkg.top)).toContain(`path.txt and dist/ are missing in ${pkg.folder}`);
  });

  it("names the binary path.txt names where that file is not under dist/, even where dist/ holds another file", () => {
    const pkg = electronPackage({ "path.txt": "Electron.app/Contents/MacOS/Electron", "dist/version": "45.3.3" });
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBe(
      `Electron cannot start, because the binary ${pkg.folder}/dist/Electron.app/Contents/MacOS/Electron, which ${pkg.folder}/path.txt names, is missing under dist/ in ${pkg.folder}, where Electron's download did not run or did not finish; restore it with \`node '${pkg.folder}/install.js'\`.`,
    );
  });

  it("finds no problem where path.txt names a binary that stands under dist/", () => {
    const pkg = electronPackage(BINARY);
    expect(electronProblem({}, () => pkg.index, pkg.top)).toBeNull();
  });

  it("checks nothing under ELECTRON_OVERRIDE_DIST_PATH, whether path.txt stands or not, and reads an empty value as unset", () => {
    const pkg = electronPackage();
    expect(electronProblem({ ELECTRON_OVERRIDE_DIST_PATH: "/somewhere" }, () => pkg.index, pkg.top)).toBeNull();
    expect(electronProblem({ ELECTRON_OVERRIDE_DIST_PATH: "" }, () => pkg.index, pkg.top)).toContain("path.txt and dist/ are missing");
  });

  it("says the dependencies are not installed, and where to run pnpm install, where no Electron package is found, and lets any other failure of the lookup through", () => {
    const top = folder();
    const notFound = Object.assign(new Error("Cannot find module 'electron'"), { code: "MODULE_NOT_FOUND" });
    expect(
      electronProblem({}, () => {
        throw notFound;
      }, top),
    ).toBe(`Electron cannot start, because its package is not installed and this workspace's dependencies are not; run \`pnpm install\` in ${top}.`);
    expect(() =>
      electronProblem({}, () => {
        throw new Error("another failure");
      }, top),
    ).toThrow("another failure");
  });
});
