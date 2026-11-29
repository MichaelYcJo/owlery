// A stand-in a case has something run: a login shell, a CLI, a `git` first
// on PATH, a hook. macOS checks a newly written executable at its first run,
// one file at a time across the machine, so a script written whole for each
// case waits its turn behind every other file's new scripts. A stand-in made
// here is a hard link to one wrapper the launcher (`scripts/test-in-electron.mjs`)
// wrote and ran once for the run, so its first run costs what a second run
// costs, and its text stands in a file beside it that the wrapper reads.
import { linkSync, readFileSync, rmSync, writeFileSync } from "node:fs";

/** What a stand-in's text is read from: the file of its own path with this after it. */
export const BODY = ".body";

/**
 * Makes at `file` a `/bin/sh` script that does `body`, the script's text
 * after its `#!/bin/sh` line, and gives `file`. The file is a hard link to
 * the wrapper `OWLERY_TEST_STAND_IN` names, which sources `<file>.body`, so
 * `$0`, the arguments, the environment and the exit code are the stand-in's
 * own, as for a script written whole. Whatever stood at `file` is removed
 * first, so nothing is written through a link into the wrapper. Where no
 * wrapper is named, or `file` is on another volume than the wrapper, the
 * script is written whole, with the mode 0o755, and pays the first-run check.
 */
export function standIn(file: string, body: string): string {
  rmSync(file, { force: true });
  const wrapper = process.env.OWLERY_TEST_STAND_IN;
  if (wrapper !== undefined && wrapper !== "") {
    try {
      linkSync(wrapper, file);
      writeFileSync(`${file}${BODY}`, `${body}\n`);
      return file;
    } catch (error) {
      // A wrapper named and gone is the launcher's defect, and a stand-in written whole would hide it.
      if ((error as NodeJS.ErrnoException).code !== "EXDEV") throw error;
    }
  }
  writeFileSync(file, `#!/bin/sh\n${body}\n`, { mode: 0o755 });
  return file;
}

/** The first line of a script `standInFrom` takes. */
const SHEBANG = "#!/bin/sh\n";

/**
 * Makes at `file` a stand-in (`standIn`) that does what the `/bin/sh` script
 * `script`, which the repository holds, does, and gives `file`. A copy of the
 * script would be a newly written executable. It throws where the script's
 * first line is not `#!/bin/sh`, since the wrapper runs its text as sh.
 */
export function standInFrom(file: string, script: string): string {
  const text = readFileSync(script, "utf8");
  if (!text.startsWith(SHEBANG)) throw new Error(`${script} is no /bin/sh script, and a stand-in runs its text as one.`);
  return standIn(file, text.slice(SHEBANG.length).replace(/\n$/u, ""));
}
