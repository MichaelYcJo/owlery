// What a real role session is given in the place of the person's programs, to
// read which of them a file of a worktree could choose (#2201):
//
//   node scripts/role-shims.mjs <folder>         makes them in <folder>, which stands nowhere yet
//   SHELL=<folder>/shell pnpm run role:run:crafter   runs a session with them
//   node scripts/role-shims.mjs --read <folder>  prints what ran
//
// `<folder>/shell` stands for the login shell. The `claude` it names stands
// for a version manager's: it starts the person's own, and where it starts in
// a linked worktree it notes that a file there could have chosen. Each
// other program of the login shell's `PATH` has one first on that `PATH` that
// notes the folder it started in and what started it, and becomes the
// program. A command of the session notes nothing where its sandbox
// refuses the write. What is printed names the programs that Claude Code
// itself started by name, and exits 1 where its `claude` or its `git` started
// in a linked worktree, or where no `git` of Claude Code's was noted.
import { execFileSync } from "node:child_process";
import { accessSync, constants, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { delimiter, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const quoted = (text) => `'${text.replaceAll("'", "'\\''")}'`;

/** The programs a stand-in itself starts, which are left alone. */
const LEFT = ["sh", "ps", "env"];

/** Writes an executable script. */
const script = (file, text) => writeFileSync(file, `#!/bin/sh\n${text}\n`, { mode: 0o755 });

/** Makes the stand-ins in `folder` for the `claude` at `cli` and the programs on `path`. */
export function makeShims(folder, cli, path) {
  const names = join(folder, "names");
  mkdirSync(names, { recursive: true });
  const noted = quoted(join(folder, "started"));
  // `.git` is a file at the top of a linked worktree, and a folder in a main checkout.
  const note = (name) => `{ printf '%s\\t%s\\t%s\\t%s\\n' ${quoted(name)} "$([ -f .git ] && echo worktree || echo elsewhere)" "$(/bin/ps -o comm= -p $PPID)" "$PWD" >> ${noted}; } 2>/dev/null`;
  const made = new Set(LEFT);
  for (const at of path.split(delimiter).filter((each) => isAbsolute(each) && existsSync(each)))
    for (const name of readdirSync(at)) {
      const file = join(at, name);
      if (made.has(name) || name === "claude") continue;
      try {
        accessSync(file, constants.X_OK);
        if (!statSync(file).isFile()) continue;
      } catch {
        continue;
      }
      made.add(name);
      script(join(names, name), `${note(name)}\nexec ${quoted(file)} "$@"`);
    }
  script(join(folder, "claude"), `${note("claude")}\nexec ${quoted(cli)} "$@"`);
  script(join(folder, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' ${quoted(join(folder, "claude"))} ${quoted(`${names}${delimiter}${path}`)} "\${CLAUDE_CONFIG_DIR:-}"`);
}

/** What the notes say: each program that a program named `claude` or a version of Claude Code started, with how often and whether in a worktree, each start of `claude`, and whether all is well. */
export function readShims(text) {
  const rows = text.split("\n").filter((line) => line !== "").map((line) => line.split("\t"));
  // A start's parent is Claude Code by its own name or by the version its file is named by.
  const own = rows.filter(([name, , parent]) => name === "claude" || /(?:^|\/)(?:claude|\d+\.\d+\.\d+)$/u.test(parent ?? ""));
  const counts = new Map();
  for (const [name, where] of own) counts.set(`${name}, ${where}`, (counts.get(`${name}, ${where}`) ?? 0) + 1);
  const lines = [...counts].map(([what, count]) => `${what}: ${String(count)}`).sort();
  const stood = (name, where) => counts.has(`${name}, ${where}`);
  return { lines, well: !stood("claude", "worktree") && !stood("git", "worktree") && stood("claude", "elsewhere") && stood("git", "elsewhere") };
}

/** The login shell's answer to a question, on a marked line, whatever its profile prints. */
const asked = (what) => /^__asked=(.+)$/mu.exec(execFileSync(process.env.SHELL || "/bin/zsh", ["-l", "-i", "-c", `printf '\\n__asked=%s\\n' "${what}"`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))?.[1] ?? "";

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [first = "", second = ""] = process.argv.slice(2);
  if (first === "--read" && second !== "") {
    const { lines, well } = readShims(readFileSync(join(second, "started"), "utf8"));
    console.log(lines.join("\n"));
    process.exitCode = well ? 0 : 1;
  } else if (first === "" || first.startsWith("-") || existsSync(first)) {
    console.error("usage: role-shims.mjs <folder that stands nowhere yet> | --read <folder>");
    process.exitCode = 2;
  } else {
    const cli = asked("$(command -v claude)");
    if (!isAbsolute(cli)) throw new Error("the login shell names no file for claude");
    makeShims(resolve(first), cli, asked("$PATH"));
    console.log(join(resolve(first), "shell"));
  }
}
