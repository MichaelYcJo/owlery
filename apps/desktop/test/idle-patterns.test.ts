// layer: process
// Which lines of the person's patterns do nothing now
// (`src/daemon/idle-patterns.ts`, #2036), what a Save says of them, and which
// of them a setup holds. Each
// case reads the lines of a copy of one repository with git, over files that
// stand. What git gives a new worktree for the same lines is
// `included-paths.test.ts`'s, the answer of a running daemon
// `daemon-person-setup.test.ts`'s, and the settings that show it
// `setup-approval-window.test.ts`'s.
import { mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { idleKeepOuts, idleLines, idleSays } from "../src/daemon/idle-patterns";
import { readIncluded } from "../src/daemon/included-paths";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: (() => Promise<void> | void)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository whose `.worktreeinclude` names `config/`, which git ignores whole, with a link to a folder in it; git ignores `.env` and `local.key` too, tracks `tracked.txt` and does not ignore `seen.txt`. */
const project = world(() => {
  const made = temporaryRepository();
  const write = (path: string): void => {
    mkdirSync(dirname(join(made.repo, path)), { recursive: true });
    writeFileSync(join(made.repo, path), `${path}\n`);
  };
  writeFileSync(join(made.repo, ".gitignore"), "/config/\n.env\nlocal.key\n");
  writeFileSync(join(made.repo, ".worktreeinclude"), "config/\n");
  write("tracked.txt");
  git(made.repo, "add", ".");
  git(made.repo, "commit", "--quiet", "-m", "ignore");
  git(made.repo, "config", "core.ignorecase", "true");
  for (const path of ["config/prod.env", "config/dev.env", "config/비밀.env", "config/ét.env", "config/deep/a.txt", "config/deep/b.txt", ".env", "seen.txt"]) write(path);
  symlinkSync("deep", join(made.repo, "config", "sec"));
  return { base: made.base, repo: made.repo };
});

/** The idle lines of these patterns, each as it is told of. */
async function idle(own: string): Promise<string[]> {
  const { repo } = await project.copy(cleanups);
  const { lines, failure } = await idleLines(repo, own);
  if (failure !== null) throw new Error(failure);
  return lines.map(({ line }) => line);
}

describe("idleLines", () => {
  it.each<[string, string, string[]]>([
    ["a mistyped path, and not the right one (S1)", "!config/prdo.env\n!config/prod.env", ["!config/prdo.env"]],
    ["a space before the exclamation mark, whose space it keeps (S3)", " !config/prod.env\n", [" !config/prod.env"]],
    ["a wildcard for one Korean letter, which git reads by the byte, and not a star (S4)", "!config/비?.env\n!config/비[밀번].env\n!config/비*.env\n", ["!config/비?.env", "!config/비[밀번].env"]],
    ["a capital letter outside ASCII where git ignores case, and not one inside it (S5)", "!config/Ét.env\n!config/PROD.env\n", ["!config/Ét.env"]],
    ["a slash after a link to a folder, and not the link's name (S6)", "!config/sec/\n!config/sec\n", ["!config/sec/"]],
    ["neither of two lines that keep one file out, the wider one first (S7)", "!config/\n!config/prod.env\n", []],
    ["neither of two lines that keep one file out, the narrower one first (S7)", "!config/prod.env\n!config/\n", []],
    ["a line whose file a later line takes in again (S7)", "!config/prod.env\nconfig/\n", ["!config/prod.env"]],
    ["neither a folder's line nor the later one that takes a part of it in again (S7)", "!config/\nconfig/dev.env\n", []],
    ["a folder's line where later ones take in again, file by file, all the folder holds", "!config/deep/\nconfig/deep/a.txt\n!nothing\nconfig/deep/b.txt\n", ["!config/deep/", "!nothing"]],
    ["a line that adds a file git tracks, one git does not ignore or one that does not stand, and not one the repository names too (S8)", "tracked.txt\nseen.txt\nlocal.key\n.env\nconfig/dev.env\n", ["tracked.txt", "seen.txt", "local.key"]],
    ["an exclamation mark alone, and no blank line and no comment (S8)", "\n  \n\t\n# !config/prdo.env\n!\n", ["!"]],
    ["an exclamation mark with spaces or a line end alone after it, beside a folder that is kept out (S8)", "\ufeff! \n!config/deep/\n! \n!\r\n!  \r\n", ["\ufeff! ", "! ", "!", "!  "]],
    ["lines of both kinds in the order they were written, without their line ends", "!config/prdo.env\r\nlocal.key\r\n!config/prod.env\r\n!nothing\r\n", ["!config/prdo.env", "local.key", "!nothing"]],
  ])("names %s", async (_, own, expected) => {
    expect(await idle(own)).toEqual(expected);
  });

  it("says of each line whether it was to keep something out", async () => {
    const { repo } = await project.copy(cleanups);
    expect(await idleLines(repo, "!nothing\nlocal.key\n")).toEqual({ lines: [{ line: "!nothing", leavesOut: true }, { line: "local.key", leavesOut: false }], failure: null });
  });

  it("names no line and says why where git cannot read the repository (S10)", async () => {
    const { repo } = await project.copy(cleanups);
    writeFileSync(join(repo, ".git", "config"), "[core\n");
    const { lines, failure } = await idleLines(repo, "!config/prod.env\n");
    expect([lines, failure]).toEqual([[], expect.stringContaining("bad config")]);
  });
});

describe("idleKeepOuts", () => {
  it("gives a setup the idle lines that were to keep something out, as they were written, and no line that adds; and no field where each keeps something out, or none stands (S13, S14)", async () => {
    const { repo } = await project.copy(cleanups);
    const kept = async (own: string | null) => idleKeepOuts(repo, own, await readIncluded(repo, own));
    expect(await kept("!nothing\r\nlocal.key\n !config/dev.env\n!config/prod.env\n!config/Ét.env\n")).toEqual({ idleKeepOuts: ["!nothing", "!config/Ét.env"] });
    expect([await kept("!config/prod.env\nlocal.key\n"), await kept("local.key\n"), await kept(null)]).toEqual([{}, {}, {}]);
  });

  it("gives no field, throws nothing and writes why in the daemon's log where git cannot be asked of the lines", async () => {
    const { repo } = await project.copy(cleanups);
    const included = await readIncluded(repo, "!config/prod.env\n");
    writeFileSync(join(repo, ".git", "config"), "[core\n");
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    cleanups.push(() => log.mockRestore());
    expect(await idleKeepOuts(repo, "!nothing\n", included)).toEqual({});
    expect(log.mock.calls).toEqual([[expect.stringMatching(/keep nothing out could not be told: .*bad config/u)]]);
  });
});

describe("idleSays", () => {
  const line = (text: string) => ({ line: text, leavesOut: text.startsWith("!") });

  it("says that the settings are saved and names each line whole between quotation marks, that a file it was meant to keep out may be copied, and that the line can stay (S1, S3)", () => {
    expect(idleSays({ lines: [line(" !config/prod.env")], failure: null })).toBe('The settings are saved. This line of "Your files to copy" does nothing now:\n" !config/prod.env"\nA file such a line was meant to keep out may be copied into new worktrees. The line can stay for a file that does not exist yet.');
    expect(idleSays({ lines: [line("!a"), line("b")], failure: null })).toBe('The settings are saved. These lines of "Your files to copy" do nothing now:\n"!a"\n"b"\nA file such a line was meant to keep out may be copied into new worktrees. The line can stay for a file that does not exist yet.');
  });

  it("says that the settings are saved and why the lines could not be read (S10), and nothing where each line does something (S9)", () => {
    expect(idleSays({ lines: [], failure: "fatal: no answer here" })).toBe('The settings are saved. Owlery could not tell what the lines of "Your files to copy" name: fatal: no answer here');
    expect(idleSays({ lines: [], failure: null })).toBeUndefined();
  });
});
