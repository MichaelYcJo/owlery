// The Electron package the cases of the installed Electron's check write
// under a temporary folder, and the cleanups each of their files runs after a
// case: `installed-electron-check.test.ts`, which calls the check, and
// `installed-electron.test.ts`, which starts the launcher over a tree of its
// own.
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const cleanups: (() => void)[] = [];

export function folder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-installed-electron-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/**
 * An Electron package under `node_modules/electron` of a new folder, with the
 * `path.txt` and the binary `files` name (a path under the package's folder
 * and its text). Its `index.js` and its `install.js` each write a file of
 * their own beside the package where they run, so a case reads whether the
 * check loaded the package or downloaded.
 */
export function electronPackage(files: Record<string, string> = {}): { top: string; folder: string; index: string; loaded: () => boolean; downloaded: () => boolean } {
  const top = folder();
  const dir = join(top, "node_modules", "electron");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.js"), `require("fs").writeFileSync(${JSON.stringify(join(top, "loaded"))}, "");\n`);
  writeFileSync(join(dir, "install.js"), `require("fs").writeFileSync(${JSON.stringify(join(top, "downloaded"))}, "");\n`);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return { top, folder: dir, index: join(dir, "index.js"), loaded: () => existsSync(join(top, "loaded")), downloaded: () => existsSync(join(top, "downloaded")) };
}
