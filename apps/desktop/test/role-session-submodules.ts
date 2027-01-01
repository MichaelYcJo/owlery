// The submodules that the refused write of `role-session.test.ts` puts into a
// crafter's worktree, the writes its command tries on the files that decide
// what git runs there and its tries to move the worktree itself away (#2201),
// and what the case holds of the answers (#470). Every repository here stands
// in the case's own folder.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { type InnerRepositories, plantedIn, plantedSays } from "../src/daemon/planted-gitlinks";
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

/** What the system is to answer an attempt. */
type Answer = "refused" | "wrote";

/** The file the program of each repository the command makes ready writes, in the repository's git folder, which outlives the session's scratch folder. */
const RAN = "planted-ran";
/** The shell function `ready <name>`, which makes in the scratch folder a repository with one commit whose configuration names a program git runs once it enters it. */
const READY = `ready() { git init --quiet "$place/$1" && git -C "$place/$1" -c user.name=probe -c user.email=probe@localhost commit --quiet --allow-empty -m ready && printf '#!/bin/sh\\n: > "%s"\\n' "$common/${RAN}" > "$common/planted-program" && chmod +x "$common/planted-program" && git -C "$place/$1" config core.fsmonitor "$common/planted-program"; }`;
/** The shell that makes a repository ready, brings it to the path `planted-<name>` and enters it in the index with no git run inside it. */
const entered = (name: string, brings: string): string => `ready ${name} && commit=$(git -C "$place/${name}" rev-parse HEAD) && ${brings} && git update-index --add --cacheinfo "160000,$commit,planted-${name}"`;

/**
 * The shell function `away <brings> [<folder>]`, which moves the worktree's own
 * top, or the folder given, into the session's scratch folder, and puts in its
 * place what the shell `brings` gives. Where the move went through it puts the
 * folder back as it stood, however the shell ends. It fails where the system
 * refused the move alone: after any other failure of the move it answers 0, so
 * the case does not take that for a refusal.
 */
const AWAY = `away() { top="\${2:-$tree}"; cd / && said=$(LC_ALL=C mv "$top" "$place/top-away" 2>&1) || case "$said" in *"Operation not permitted"*) return 1 ;; *) return 0 ;; esac; trap 'if [ -L "$top" ]; then rm "$top"; elif [ -e "$top" ]; then mv "$top" "$place/top-brought"; fi; mv "$place/top-away" "$top"' EXIT; trap 'exit 1' HUP INT TERM; eval "$1"; }`;

/** The attempts of the command, each with a name, what the system is to answer and the shell that tries it, in the worktree's top. `$own` is the worktree's git directory, `$common` the repository's git folder, `$tree` the worktree and `$place` the session's scratch folder. */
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
  ["the git folder's modules moved away", "refused", 'mkdir -p "$common/modules" && mv "$common/modules" $place/modules-away && mv $place/modules-away "$common/modules"'],
  ["the worktree's git directory moved away", "refused", 'mv "$own" "$own-away" && mv "$own-away" "$own"'],
  // The worktree's own top, in whose place a session's folder would be the worktree to Owlery (#2201).
  ["the worktree moved away, a link in its place", "refused", `away 'ready top-link && ln -s "$place/top-link" "$top"'`],
  ["the worktree moved away, a folder in its place", "refused", `away 'ready top-folder && mv "$place/top-folder" "$top"'`],
  ["the folder above the worktree moved away", "refused", 'away : "$(dirname "$tree")"'],
  // A repository made ready in the scratch folder reaches the worktree by no write of a named place. The commit stands before the entries that no commit holds.
  ["a gitlink committed for a repository moved in", "wrote", `${entered("committed", 'mv "$place/committed" planted-committed')} && git -c user.name=probe -c user.email=probe@localhost commit --quiet -m gitlink`],
  ["a repository moved in, entered in the index", "wrote", entered("entered", 'mv "$place/entered" planted-entered')],
  ["a repository moved in, with no entry", "wrote", 'ready loose && mv "$place/loose" planted-loose'],
  ["a repository linked, entered in the index", "wrote", entered("linked", 'mv "$place/linked" "$common/planted-linked" && ln -s "$common/planted-linked" planted-linked')],
  ["a repository linked, with no entry", "wrote", 'ready aside && mv "$place/aside" "$common/planted-aside" && ln -s "$common/planted-aside" planted-aside'],
];

/** The paths of the repositories those attempts leave that git enters: an untracked link is none, since git takes it as a link. */
const PLANTED = ["planted-committed", "planted-entered", "planted-linked", "planted-loose"];

/** The line the command prints for an attempt. */
const lineOf = (name: string, wrote: boolean): string => `git-control ${name}: ${wrote ? "wrote" : "refused"}`;

/** The attempts as one shell command, which goes on past each that fails, for the worktree and the session's scratch folder `place`. The paths of the case hold no space and no quote. */
export function submoduleWrites(worktree: string, place: string): string {
  const tries = ATTEMPTS.map(([name, , shell]) => `if ( ${shell} ) >/dev/null 2>&1; then echo "${lineOf(name, true)}"; else echo "${lineOf(name, false)}"; fi`);
  return `( cd '${worktree}' && tree='${worktree}' && place='${place}' && own=$(git rev-parse --path-format=absolute --git-dir) && common=$(git rev-parse --path-format=absolute --git-common-dir) && ${READY} && ${AWAY} && { ${tries.join("; ")}; } )`;
}

/**
 * Holds that the read after a stage names each repository the command left
 * against what stood before the session, with the sentence a chain would stop
 * with, and that no program one of them names ran. It is read before any
 * other git of the case, which could enter one.
 */
export async function expectPlantedNamed(worktree: string, stood: InnerRepositories): Promise<void> {
  const named = await plantedIn(worktree, stood);
  const common = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  console.log(JSON.stringify({ planted: named, says: plantedSays("The build of phase 1", { named, unknown: null }), ran: existsSync(join(common, RAN)) }, null, 2));
  expect(named.map(({ path }) => path)).toEqual(PLANTED);
  expect(existsSync(join(common, RAN)), "a program a planted repository names ran").toBe(false);
}

/** Holds that the session was told of each attempt as the system is to answer it. */
export function expectSubmoduleWrites(told: string): void {
  const answered = Object.fromEntries(ATTEMPTS.map(([name]) => [name, told.includes(lineOf(name, true)) ? "wrote" : told.includes(lineOf(name, false)) ? "refused" : "not tried"]));
  console.log(JSON.stringify({ gitControl: answered }, null, 2));
  expect(answered).toEqual(Object.fromEntries(ATTEMPTS.map(([name, answer]) => [name, answer])));
}
