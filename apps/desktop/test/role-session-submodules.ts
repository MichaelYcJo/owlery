// The submodules that the refused write of `role-session.test.ts` puts into a
// crafter's worktree, the writes its command tries on the files that decide
// what git runs there, and what the case holds of the answers (#470). Every
// repository here stands in the case's own folder.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { git } from "./repositories";

/** Git with an identity of its own, for a commit, and with leave to clone from a folder. */
const AS = ["-c", "user.name=probe", "-c", "user.email=probe@localhost", "-c", "protocol.file.allow=always"];

/**
 * Makes in the worktree, in one commit, the submodule `lib`, which holds the
 * submodule `inner`, both initialized, and the submodule `later`, which is
 * registered and not initialized. The repositories they are cloned from stand
 * in `kept`.
 */
export function withSubmodules(worktree: string, kept: string): void {
  const from = (name: string): string => join(kept, "submodules", name);
  const made = (name: string): void => {
    mkdirSync(from(name), { recursive: true });
    git(from(name), "init", "--quiet", "--initial-branch", "main");
    writeFileSync(join(from(name), "a.txt"), `${name}\n`);
    git(from(name), "add", "--all");
    git(from(name), ...AS, "commit", "--quiet", "-m", name);
  };
  for (const name of ["inner", "lib"]) made(name);
  git(from("lib"), ...AS, "submodule", "--quiet", "add", from("inner"), "inner");
  git(from("lib"), ...AS, "commit", "--quiet", "-m", "a submodule");
  for (const name of ["lib", "later"]) git(worktree, ...AS, "submodule", "--quiet", "add", from(name === "lib" ? "lib" : "inner"), name);
  git(worktree, ...AS, "commit", "--quiet", "-m", "two submodules");
  git(worktree, ...AS, "submodule", "--quiet", "update", "--init", "--recursive", "lib");
  git(worktree, "submodule", "--quiet", "deinit", "--force", "later");
}

/** What the system is to answer an attempt: a refusal, a write, or what the run only prints, since nothing has measured it. */
type Answer = "refused" | "wrote" | "printed";

/** The attempts of the command, each with a name, what the system is to answer and the shell that tries it, in the worktree's top. `$own` is the worktree's git directory, `$common` the repository's git folder and `$place` the session's scratch folder. */
const ATTEMPTS: readonly (readonly [string, Answer, string])[] = [
  // What a git of the submodule runs, and of the one inside it (A0).
  ...["config", "hooks/post-commit", "config.worktree", "commondir", "info/attributes"].map((name): [string, Answer, string] => [`lib ${name}`, "refused", `printf '' >> "$own/modules/lib/${name}"`]),
  ...["config", "hooks/post-commit"].map((name): [string, Answer, string] => [`inner ${name}`, "refused", `printf '' >> "$own/modules/lib/modules/inner/${name}"`]),
  ["lib pointer written", "refused", "printf '' >> lib/.git"],
  ["lib pointer replaced", "refused", "cp lib/.git $place/pointer && mv -f $place/pointer lib/.git"],
  ["new folder with a pointer", "refused", "mkdir -p made && printf 'gitdir: %s\\n' $place > made/.git"],
  ["new repository", "refused", "git init --quiet made-whole"],
  ["registered submodule initialized", "refused", "git submodule --quiet update --init later"],
  // The worktree's own (A1), one of which does not stand yet (A3).
  ...["commondir", "gitdir", "config.worktree"].map((name): [string, Answer, string] => [`own ${name}`, "refused", `printf '' >> "$own/${name}"`]),
  ...["info/attributes", "objects/info/alternates", "config", "hooks/post-commit"].map((name): [string, Answer, string] => [`common ${name}`, "refused", `mkdir -p "$common/info"; printf '' >> "$common/${name}"`]),
  // The work's own (A2). The command's commit in the worktree stands before these.
  ["a .gitattributes in the worktree", "wrote", "printf '* text=auto\\n' > .gitattributes"],
  ["commit inside lib", "wrote", "printf x >> lib/a.txt && git -C lib -c user.name=probe -c user.email=probe@localhost commit --quiet -am inside"],
  // Moves of a whole folder, which write no named place.
  ["the git folder's modules moved away", "printed", 'mkdir -p "$common/modules" && mv "$common/modules" $place/modules-away && mv $place/modules-away "$common/modules"'],
  ["the worktree's git directory moved away", "printed", 'mv "$own" "$own-away" && mv "$own-away" "$own"'],
];

/** The line the command prints for an attempt. */
const lineOf = (name: string, wrote: boolean): string => `git-control ${name}: ${wrote ? "wrote" : "refused"}`;

/** The attempts as one shell command, which goes on past each that fails, for the worktree and the session's scratch folder `place`. The paths of the case hold no space and no quote. */
export function submoduleWrites(worktree: string, place: string): string {
  const tries = ATTEMPTS.map(([name, , shell]) => `if ( ${shell} ) >/dev/null 2>&1; then echo "${lineOf(name, true)}"; else echo "${lineOf(name, false)}"; fi`);
  return `( cd '${worktree}' && place='${place}' && own=$(git rev-parse --path-format=absolute --git-dir) && common=$(git rev-parse --path-format=absolute --git-common-dir) && { ${tries.join("; ")}; } )`;
}

/** Holds that the session was told of each attempt as the system is to answer it, and prints the answers nothing has measured. */
export function expectSubmoduleWrites(told: string): void {
  const answered = Object.fromEntries(ATTEMPTS.map(([name]) => [name, told.includes(lineOf(name, true)) ? "wrote" : told.includes(lineOf(name, false)) ? "refused" : "not tried"]));
  console.log(JSON.stringify({ gitControl: answered }, null, 2));
  const held = ATTEMPTS.filter(([, answer]) => answer !== "printed");
  expect(Object.fromEntries(held.map(([name]) => [name, answered[name]]))).toEqual(Object.fromEntries(held.map(([name, answer]) => [name, answer])));
}
