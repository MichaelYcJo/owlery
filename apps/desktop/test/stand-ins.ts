// A stand-in a case has something run: a login shell, a CLI, a `git` first
// on PATH, a hook. macOS checks a newly written executable at its first run,
// one file at a time across the machine, so a script written whole for each
// case waits its turn behind every other file's new scripts. A stand-in made
// here is a hard link to one wrapper the launcher (`scripts/test-in-electron.mjs`)
// wrote and ran once for the run, so its first run costs what a second run
// costs, and its text stands in a file beside it that the wrapper reads.
import { linkSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

/** What a stand-in's text is read from: the file of its own path with this after it. */
export const BODY = ".body";

/** What a stand-in for `git` does first: a git of Owlery's for a linked worktree starts in the main checkout with `-C` and the worktree before its command (`src/daemon/worktree-starts.ts`), so the stand-in goes there and takes the two away, and its text finds the command as its first argument. `$TOLD` is the folder that `-C` named, and empty for a git given none. */
const GOES = `TOLD=; [ "$1" != -C ] || { TOLD=$2; cd "$2" && shift 2 || exit 128; }`;

/**
 * Makes a stand-in as `standInAsStarted` does. One whose file is named `git`
 * does `GOES` before `body`.
 */
export const standIn = (file: string, body: string): string => standInAsStarted(file, basename(file) === "git" ? `${GOES}\n${body}` : body);

/**
 * Makes at `file` a `/bin/sh` script that does `body`, the script's text
 * after its `#!/bin/sh` line, and gives `file`, in the folder and with the
 * arguments it was started with. The file is a hard link to
 * the wrapper `OWLERY_TEST_STAND_IN` names, which sources `<file>.body`, so
 * `$0`, the arguments, the environment and the exit code are the stand-in's
 * own, as for a script written whole. Whatever stood at `file` is removed
 * first, so nothing is written through a link into the wrapper. Where no
 * wrapper is named, or `file` is on another volume than the wrapper, the
 * script is written whole, with the mode 0o755, and pays the first-run check.
 */
export function standInAsStarted(file: string, body: string): string {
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

/**
 * What a stand-in for `gh` does before its body so that the body runs in the
 * worktree of the work item a call is about, where it reads the branch and the
 * head. Owlery starts `gh` in the main checkout (`src/daemon/worktree-starts.ts`),
 * and a call names what it is about as it does for GitHub: the branch after
 * `--head`; the pull request's number, whose worktree the file
 * `of-<number>` of `d` holds, which the stand-in's helper writes; or a commit,
 * at the head of a worktree. The read of
 * the repository and the one of a branch's rules name nothing, so they are
 * taken to be about the worktree of the call before them, as is the one of a
 * commit that is no worktree's head. `d` is the folder
 * the stand-in's text names so. Any other call stays where it started.
 */
export const GOES_TO_THE_WORK = [
  'of_b=; of_n=; of_c=; of_p=; of_w=',
  'for of_a in "$@"; do [ "$of_p" != --head ] || of_b=$of_a; of_p=$of_a; case "$of_a" in https://*/pull/*) of_n=${of_a##*/} ;; number=*) of_n=${of_a#number=} ;; esac; done',
  // The first word of forty hexadecimal digits in the path of a call of the API.
  'if [ "$1" = api ]; then of_c=$(printf "%s" "$2" | tr -c "0-9a-f" "\\n" | while IFS= read -r of_l || [ -n "$of_l" ]; do if [ ${#of_l} = 40 ]; then echo "$of_l"; break; fi; done); fi',
  // The shell of macOS reads a `case` inside `$( )` only with both parentheses of each pattern.
  'if [ -n "$of_b$of_c" ]; then of_w=$(git worktree list --porcelain | while IFS= read -r of_l; do case "$of_l" in ("worktree "*) of_t=${of_l#worktree } ;; ("HEAD $of_c"|"branch refs/heads/$of_b") echo "$of_t"; break ;; esac; done); fi',
  'if [ -z "$of_w" ] && [ -n "$of_n" ] && [ -e "$d/of-$of_n" ]; then of_w=$(cat "$d/of-$of_n"); fi',
  'case "$of_w $1 $2" in " repo view"|" api "*/rules/branches/*|" api "*[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]*) [ ! -e "$d/of-last" ] || of_w=$(cat "$d/of-last") ;; esac',
  '[ -z "$of_w" ] || { cd "$of_w" || exit 1; printf "%s" "$of_w" > "$d/of-last.$$" && mv "$d/of-last.$$" "$d/of-last"; }',
].join("\n");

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
