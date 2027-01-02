// What has git show each commit, folder and file as it was made (#2086). Git
// offers two ways to show another in the place of one under the same name: a
// replacement, a ref below `refs/replace` or its line in `packed-refs`, and a
// graft, a line of `info/grafts` that gives a commit other parents. Both stand
// in the repository's git folder, which a crafter's commands write, so a
// review could read another commit than the one it judges and the push then
// sends. Refusing them the first would not do, since git packs its refs into
// the file that the deletion of a branch writes. So both are off where a git
// reads: at each git Owlery starts, and at the `gh` it starts
// (`git-hooks.ts#madeIn`), and in the environment of a role's session
// (`adapters/claude.ts`). A history a person joined by either
// way reads there as it was made, and their own git shows what it showed.
//
// Git also cleans by what it sees. A replacement is a ref, which holds its
// commit. A graft holds the history it joins only for a git that reads it, and
// the cleaning of any other removes that history for good. So a git that reads
// past a grafts file cleans nothing (`KEEPS_JOINED`), or cannot write the
// repository, as the commands of each role but one cannot. A crafter's can, and
// what one types, such as `git gc --prune=now`, no setting holds back. So its
// session reads the grafts, and is refused the file that holds them
// (`role-grants.ts`), so no graft it reads is a crafter's. The
// objects themselves are not checked against their names. A remote does that
// at the push.

/** The variable that turns replacements off. */
export const NOT_REPLACED = { GIT_NO_REPLACE_OBJECTS: "1" } as const;

/** The two variables that turn both off. The path of the grafts file can hold none, since `/dev/null` is no folder: git then reads no file and says nothing, where a file that stands, an empty one among them, has it print that grafts are old. */
export const AS_MADE = { ...NOT_REPLACED, GIT_GRAFT_FILE: "/dev/null/grafts" } as const;

/** The environment with both, and itself where it holds them already. */
export const asMade = (env: NodeJS.ProcessEnv): NodeJS.ProcessEnv => (Object.entries(AS_MADE).every(([name, value]) => env[name] === value) ? env : { ...env, ...AS_MADE });

/** The settings by which git removes no object: it does not clean by itself after an act, and a `git gc` of a program it starts, as of a hook, keeps what no branch holds. */
export const KEEPS_JOINED: readonly [string, string][] = [
  ["maintenance.auto", "false"],
  ["gc.auto", "0"],
  ["gc.pruneExpire", "never"],
];
