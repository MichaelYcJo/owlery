# Review round 62: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 462c92dfda90087b6412ce719328f59a3ad60a1e, fixes 9643cea7f..462c92dfda90087b6412ce719328f59a3ad60a1e
```

Both findings of round 61 are answered: in each form of an include and of `:(optional)`, git now runs the main checkout's hooks and the dialog names them. The limit the fix pass wrote down is a loss of something that works at the base, and it is no narrow one. A `post-checkout` that installs packages calls itself without an end as soon as the installer fetches one of them with git.

## Findings

### 1. A hook of a making whose installer clones a repository calls itself without an end, and runs in that repository

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-hooks.ts:584`, `apps/desktop/src/daemon/worktree-making.ts:54`, `apps/desktop/test/worktree-making.test.ts:125`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:159`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:77`
evidence: executed the probe of an installer at the base and at the target, of `## Probes`; `git grep -n -i -E 'another repository|inherit' -- agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
regression: round-61#1
recurs: round-61#1
```

Unit: `withHooksOf`, which `runAdd` hands git's environment through. The frame asks at S11 that the dialog names the hook that runs. The fix gave git the main checkout's hooks by its environment, and each program a hook starts inherits it. The defect comes from that way of giving them, which the first build had for a relative path, and which the fix widened to each `core.hooksPath` and each hook an include names.

Why it matters: many tools set `core.hooksPath` in the repository and install packages from `post-checkout`, and a package manager fetches a package named by a git address with `git clone` and `git checkout`. The probe's `post-checkout` writes one file and calls a stand-in installer that does those two in a cache. It ran for a creation and for a restore, with the folder named by a relative path, by a full path, and beside a configured hook that installs.

| | At the base | At the target |
|---|---|---|
| The installer's clone | runs no hook of the repository | runs the main checkout's `post-index-change` and `post-checkout` in the clone |
| The hook's calls of itself | none | each clone starts the hook, which installs and clones again. The probe stopped it at its sixth clone. Without that bound only Owlery's limit of ten minutes on a git is left to end it (read, `apps/desktop/src/daemon/bounded-git.ts:21`) |
| The other repository | untouched | the hook wrote its file into each clone, and what the hook commits there runs the main checkout's `pre-commit` |
| `git submodule update` in the hook | no hook of the repository runs in the submodule | the main checkout's two hooks run in it, so `gaps.md` is wrong that git takes the settings back for its submodules |
| `git commit` in the hook, in the new worktree, with a relative folder | the branch's `pre-commit` | the main checkout's |

Where the installer is a configured hook, it ran once, and the folder's hooks ran in its clone. So "New work item" and "Restore" do not finish in such a repository before that limit, where they work at the base. A row of `gaps.md` and a sentence of the changelog do not make that a limit a person can live with.

The way out was tried in the round's clone. Git is given a folder that holds one small script for each hook of the making that stands in the main checkout's folder. The script takes the count of settings in git's environment back to what it was before the hooks were added, and starts the main checkout's own file by its full path. A configured hook's command gets the same step before it. With it the probe's lines are those of the base but for the two hooks that now come from the main checkout, and the 23 cases of `worktree-making.test.ts` passed. What it keeps, each run:

- `$0` is the main checkout's file by its full path, with a name that holds quotes, a dollar sign and a backquote. At the base `post-checkout` had that too.
- The arguments, standard input of `reference-transaction`, the exit code and the words of a hook that refuses, and a hook file with no `#!` line.
- The person's own `GIT_CONFIG_COUNT` and its settings. What Owlery gives for filters and other programs stays for the hook's own git, as at the base.
- A git of the hook in the new worktree reads the configuration as it stands, so with a relative folder it runs the branch's hooks, as at the base. The dialog's sentence says that a hook can run files of the branch.

What it costs: git's hint over a hook file that may not run is not printed, a hook of a later git that the list does not name does not run, and the folder has to be written, so a full disk refuses a making in a repository that names a hooks folder. The alternative, an include that holds for this repository alone, leaves a submodule's checkout and the hook's own git changed, and runs the branch's hook where its condition misses a path.

The diff is a sketch that compiles and passes those cases. It owes: one `MAKING_HOOKS` and one `runs`, which stand in `worktree-archive.ts` and `hook-stands.ts` already; the cases of `git-hooks.test.ts` that read `withHooksOf`, whose shape changes; the doc comment of `withHooksOf` and the two heads; and a case in `worktree-making.test.ts` whose `post-checkout` clones another repository, commits in the new worktree and updates a submodule, for a relative folder, a full one and a configured hook, that compares what ran with one call of the hook. The row of `gaps.md` and the changelog's sentence at the places above then go.

```diff
diff --git a/apps/desktop/src/daemon/git-hooks.ts b/apps/desktop/src/daemon/git-hooks.ts
index ebf20b538..97ea256f1 100644
--- a/apps/desktop/src/daemon/git-hooks.ts
+++ b/apps/desktop/src/daemon/git-hooks.ts
@@ -71,10 +71,11 @@
 // keep the hooks among them, and at a `git worktree add`, which each start tells by the
 // git's arguments and which writes the new worktree's files through a filter.
 import { execFile, spawnSync } from "node:child_process";
-import type { BigIntStats } from "node:fs";
-import { devNull } from "node:os";
+import { accessSync, constants, statSync, type BigIntStats } from "node:fs";
+import { mkdtemp, rm, writeFile } from "node:fs/promises";
+import { devNull, tmpdir } from "node:os";
 import { dirname, isAbsolute, join, resolve } from "node:path";
-import { type Elsewhere, holdsPath, leadingNowhere, makesWorktree, namesMissing, namesProgram, namesRelative, ofProgram, pathsNamed, type ProgramPlace, type Setting, startedElsewhere } from "./git-programs";
+import { type Elsewhere, holdsPath, leadingNowhere, makesWorktree, namesMissing, namesProgram, namesRelative, ofProgram, pathsNamed, type ProgramPlace, quoted, type Setting, startedElsewhere } from "./git-programs";
 import { type EndedBy, boundRead } from "./read-bound";
 import { namesIn, orNull, realOf, statsOf, type Step, type Steps, take, textsOf } from "./read-steps";
 import { checkoutOf, ghFolder, ledInto, mainOf, outside, outsideWorktrees, type Repository, standsAt, type Stands, startFor, type StartsIn } from "./worktree-starts";
@@ -414,14 +415,22 @@ function hooksBy({ hooks }: Named): Map<string, Named["hooks"]> {
   return by;
 }
 
-function* hooksOf(main: string, worktree: string | null, env: NodeJS.ProcessEnv): Steps<[string, string][]> {
+/** What the hooks of a making are given by: the settings, the folder git finds its hooks in where a configuration names one, and the command of each hook the main checkout's configuration names. */
+interface MakingHooks {
+  settings: [string, string][];
+  folder: string | null;
+  commands: [name: string, command: string][];
+}
+
+function* hooksOf(main: string, worktree: string | null, env: NodeJS.ProcessEnv): Steps<MakingHooks> {
   const { named, own } = yield* readAt(main, yield* standsAt(main), env);
   const there = worktree === null ? named : (yield* readAt(worktree, yield* standsAt(worktree), env)).named;
   const settings: [string, string][] = [];
+  let folder: string | null = null;
   if (named.hooksPath !== null || there.hooksPath !== null) {
     // Git itself says which folder it is, since a path of its configuration can open with `~`, `%(prefix)` or `:(optional)`. It answers for a file of the folder where the path is empty too.
     const file = yield* take(printedBy(startFor(main, null), own, ["rev-parse", "--path-format=absolute", "--git-path", "hooks/post-checkout"]));
-    settings.push(["core.hooksPath", dirname(file.replace(/\n$/u, ""))]);
+    folder = dirname(file.replace(/\n$/u, ""));
   }
   const [mine, others] = [hooksBy(named), hooksBy(there)];
   for (const name of new Set([...mine.keys(), ...others.keys()])) {
@@ -430,7 +439,11 @@ function* hooksOf(main: string, worktree: string | null, env: NodeJS.ProcessEnv)
     // An empty event takes back each one named before it.
     settings.push([`hook.${name}.event`, ""], [`hook.${name}.enabled`, String(kept !== undefined)], ...(kept ?? []));
   }
-  return settings;
+  const commands = [...mine].flatMap(([name, own]): [string, string][] => {
+    const command = own.findLast(([key]) => key === `hook.${name}.command`)?.[1];
+    return command === undefined ? [] : [[name, command]];
+  });
+  return { settings, folder, commands };
 }
 
 function* asksWhich(folder: string, env: NodeJS.ProcessEnv): Steps<boolean> {
@@ -581,9 +594,36 @@ export const includesByWorktree = (folder: string, env: NodeJS.ProcessEnv = proc
  * both, and it stays unnamed, since a program a hook starts can ask whether
  * one is named. It throws as `gitStart` does.
  */
-export async function withHooksOf(main: string, worktree: string | null, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}): Promise<NodeJS.ProcessEnv> {
-  const settings = await waited(hooksOf(main, worktree, env), bounds);
-  return settings.length === 0 ? env : given(env, settings);
+export async function withHooksOf<T>(main: string, worktree: string | null, env: NodeJS.ProcessEnv = process.env, bounds: ReadBounds = {}, makes: (env: NodeJS.ProcessEnv) => Promise<T>): Promise<T> {
+  const { settings, folder, commands } = await waited(hooksOf(main, worktree, env), bounds);
+  if (settings.length === 0 && folder === null) return makes(env);
+  // What a hook starts reads git's configuration as it stands, so a git of its own in another repository runs none of these hooks.
+  const before = env.GIT_CONFIG_COUNT;
+  const back = before === undefined ? "unset GIT_CONFIG_COUNT" : `GIT_CONFIG_COUNT=${quoted(before)}; export GIT_CONFIG_COUNT`;
+  const made = folder === null ? null : await mkdtemp(join(tmpdir(), "owlery-hooks-"));
+  try {
+    if (made !== null && folder !== null) {
+      settings.push(["core.hooksPath", made]);
+      for (const hook of MAKING_HOOKS) if (runs(join(folder, hook))) await writeFile(join(made, hook), `#!/bin/sh\n${back}\nexec ${quoted(join(folder, hook))} "$@"\n`, { mode: 0o700 });
+    }
+    for (const [name, command] of commands) settings.push([`hook.${name}.command`, `${back}; ${command}`]);
+    return await makes(given(env, settings));
+  } finally {
+    if (made !== null) await rm(made, { recursive: true, force: true });
+  }
+}
+
+/** The hooks that `git worktree add` runs, in the order it starts them. */
+export const MAKING_HOOKS = ["reference-transaction", "post-index-change", "post-checkout"];
+
+/** Whether a file stands at a path and git would run it as a hook. */
+function runs(path: string): boolean {
+  try {
+    accessSync(path, constants.X_OK);
+    return statSync(path).isFile();
+  } catch {
+    return false;
+  }
 }
 
 /** Each file that git's configuration comes from in the repository a folder stands in, or in a worktree of it, and each file it would include, as `Named.sources` has them. It throws as `gitStart` does. */
diff --git a/apps/desktop/src/daemon/worktree-making.ts b/apps/desktop/src/daemon/worktree-making.ts
index 04252f25f..494b59826 100644
--- a/apps/desktop/src/daemon/worktree-making.ts
+++ b/apps/desktop/src/daemon/worktree-making.ts
@@ -57,23 +57,27 @@ export async function runAdd(repo: string, folder: string, options: readonly str
   const left = (): { limitMs: number; ended?: AbortSignal } => ({ limitMs: Math.max(1, until - Date.now()), ended });
   const run = commitRunner({ limitMs, ended, aborted: endedAtClose, graceMs: ADD_GRACE_MS });
   const add = (...first: string[]): string[] => ["worktree", "add", "--quiet", ...first, ...options, folder, at];
-  let as: Parameters<typeof run>[3] = { env, hooks };
+  const makes = (own: NodeJS.ProcessEnv | undefined) => run(repo, add(), undefined, { env: own, hooks: "given" });
   try {
-    if (await includesByWorktree(repo, env, left())) {
-      // The repository's hooks see the whole making alone.
-      const empty = whyNot(add(), await run(repo, add("--no-checkout"), undefined, { env, hooks: "none" }));
-      if (empty !== null) return empty;
-      as = { env: hooks === "none" ? await withoutHooks(folder, left(), env) : await withHooksOf(repo, folder, (await hookEnvironment(folder, env, left(), { hooks: "kept" })) ?? env, left()), hooks: "given" };
+    if (!(await includesByWorktree(repo, env, left()))) {
+      if (hooks === "none") return whyNot(add(), await run(repo, add(), undefined, { env, hooks }));
+      const own = (await hookEnvironment(repo, env, left(), { hooks: "kept", args: add() })) ?? env;
+      return await withHooksOf(repo, null, own, left(), async (given) => whyNot(add(), await makes(given)));
+    }
+    // The repository's hooks see the whole making alone.
+    const empty = whyNot(add(), await run(repo, add("--no-checkout"), undefined, { env, hooks: "none" }));
+    if (empty !== null) return empty;
+    const whole = async (given: NodeJS.ProcessEnv | undefined): Promise<string | null> => {
       const removes = ["worktree", "remove", "--force", "--force", folder];
       // A removal is never ended by the signal, as `takenBack` states.
-      const removed = whyNot(removes, await commitRunner({ limitMs: gitLimitMs(), env })(repo, removes));
-      if (removed !== null) return removed;
-    } else if (hooks !== "none") as = { env: await withHooksOf(repo, null, env, left()) };
+      return whyNot(removes, await commitRunner({ limitMs: gitLimitMs(), env })(repo, removes)) ?? whyNot(add(), await makes(given));
+    };
+    if (hooks === "none") return await whole(await withoutHooks(folder, left(), env));
+    return await withHooksOf(repo, folder, (await hookEnvironment(folder, env, left(), { hooks: "kept" })) ?? env, left(), whole);
   } catch (error) {
     if (!(error instanceof HooksUnread)) throw error;
     return error.by === null ? error.message : error.by === "limit" ? overdue(add(), limitMs) : endedAtClose(add());
   }
-  return whyNot(add(), await run(repo, add(), undefined, as));
 }
 
 /** The linked worktree git lists at the folder, or undefined where it lists none. It throws git's words where git cannot list them. */
```

```aicd
verdict: fixed c9d128d02
answer: The record's way, with the scripts in another place. Git finds the hooks of a making through three small scripts of Owlery's, and a configured hook's command opens with the same step: it takes the count of git's settings back to what it was and starts the main checkout's own file by its full path. The scripts are no folder made for each making. They stand in `git-hooks/` of the daemon's run folder, beside the script that starts a signing program, which no session writes, and a variable says which folder of hooks they start. So they are written once and by a rename, their text is compared before each making and written again where it differs, two makings at once share them, nothing is left to remove, and a kill of the daemon takes no script from a git that still runs. A full disk refuses only the first such making, with why, and no part of a worktree stays. The dialog reads the person's configuration as before and names the person's own file. A hook that reads `GIT_CONFIG_COUNT` gets the person's count, with the settings by which Owlery starts filters and other programs, as at the base; `core.hooksPath` gives the configuration's value, and `dirname "$0"` the person's folder. A hook file with no `x` permission is passed over, and git's hint over it is not printed, which `gaps.md` says. The record's sketch is departed from in two more things: the scripts are given also where only a configured hook differs, since git's own hooks folder would hand that hook's settings on, and a folder in the place of a hook file fails the making as it does with git alone. Of what the replaced lines handled, each form of a hook's name stays held by the 14 forms of `test/worktree-making.test.ts` "are those a person is told of ..." and by the table of `test/git-hooks.test.ts` "come from the folder git itself finds ...", which passed before the change too but for the setting's name. Unit paths, by the case that holds each: no folder named and the same hooks, "are given no setting where the configuration names no folder and a new worktree reads the same hooks"; a folder named, a configured hook, an include, each at a creation and a restore, "run once at a creation and at a restore where one installs ..." in its four forms; what a hook is given, compared with a `git worktree add` of git's own, and the words of a hook that refuses, "are given the path, the arguments, the input and the settings of the person's own git ..."; two makings at once and a later one, "are each repository's own where two makings write the scripts ..."; the scripts not written, "refuse the making with why ..."; the configuration not read and the reading ended, the cases of "a worktree git did not finish making" and of `test/git-remote-programs.test.ts`. The 8 cases new here are red with `apps/desktop/src` at 072023330, by `agentic red`, and the other 14 of that part pass there. 16 breaks by `agentic mutate`: 12 of the first 15 were red. Three survived: the test that a hook is a file, which is out of the script now; the first command of a hook taken for the last, red by a line added to a case in 7d1de42bb; and the making without what Owlery gives for filters, red in `test/git-programs.test.ts`, which the first run did not hold. The 16th, a hook started with no look at its permission, is red. The finding's `git grep` prints two lines of `gaps.md`: one on a main checkout inside another repository's worktree, which is another fact, and one on a filter that starts git in another repository, which still gets what Owlery hands git. The changelog's sentence is gone. `trail/phases/phase-4.md` quotes a break of `MAKING_HOOKS` in `worktree-archive.ts`, which stands in `git-hooks.ts` at HEAD. Cases that drive another program: none in `apps/desktop/test/worktree-making.test.ts` and `apps/desktop/test/git-hooks.test.ts`: git, which each call awaits, with the hooks it runs
location: `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/worktree-making.ts`, `apps/desktop/src/daemon/worktree-archive.ts`, `apps/desktop/src/daemon/main.ts`, `apps/desktop/test/worktree-making.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`
```

## Confirmations

```aicd
confirms: round-61#1
```
What holds: `withHooksOf` asks git in the main checkout for its folder and gives each configured hook by the settings it has there. The round's forms, run again at the target, each ran what the plan named: the plain folder and `:(optional)` the main checkout's three files, and the includes and `~/` none. The 14 forms of `apps/desktop/test/worktree-making.test.ts` compare what ran with what `hooksNamed` tells, and hold the list the close gives of what the replaced reading handled. The defect of finding 1 is another one.

```aicd
confirms: round-61#2
```
What holds: the title, the bullet on the dialog and the bullet on the hooks of a making say what the tree does. "No others" holds of what git itself runs as it makes the worktree. The sentence on the relative folder names the two hooks that came from the branch, and says that `post-checkout` did not.

What matched: whether the change does what the issue asks. The reads before an archive and a delete gave what they gave in round 61 in each of its states, in 0.5 s for both reads over 10,000 flagged files. No file of the branch ran at a making that the dialog did not name.

What matched: whether the tests protect the change, but for finding 1. The build's 15 breaks, read as a claim, hold the seams from `runAdd` to `withHooksOf` and from there to git's answer and the kept reading.

Both editions of `docs/architecture.md` say one thing on the hooks of a making, and it is true of the git that makes the worktree.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. The three files `node scripts/file-sizes-notice.mjs --grew origin/release/next` names are those of round 61, unchanged since.

Cases that drive another program: none in `apps/desktop/test/worktree-making.test.ts`, `apps/desktop/test/git-hooks.test.ts`: git, which each call awaits, with the hooks it runs

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the drawn restore dialog holds a long hook path and several hooks without a cut or an overlap | `apps/desktop/src/renderer/index.html:1103` | the orchestrator, by the screenshot run |
| Whether the whole suite passes at the target: `unverified` | `apps/desktop/test/` | the orchestrator, by the broad run |

## Probes

Each probe is a file the round wrote in its clone, run in `apps/desktop` by `node scripts/test-in-electron.mjs`. The base is `f1585f8ac`, whose `apps/desktop/src` stood in the clone for that run.

| Command | Result |
|---|---|
| probe of an installer: `createWorktree` and `restoreFromStore`, over a main checkout whose `post-checkout` writes a file, clones another repository into a cache, checks out a branch there, updates a submodule and commits; with `core.hooksPath` relative, by a full path, and with the installer as a configured hook | `at the base:` in each of the six, the hook ran once, and nothing ran in the clone or the submodule. `at the target:` with the installer in the folder, the hook ran in six clones until the probe's own bound stopped it, wrote its file into each, and ran in the submodule. With the installer configured, it ran once, and the folder's hooks ran in the clone and the submodule |
| the same probe with the sketch of finding 1, beside `test/worktree-making.test.ts` | The hook ran once in each, and nothing ran in the clone or the submodule, 29 passed |
| probe of how a hook is started, with the sketch: a repository's name with quotes, a dollar sign and a backquote, a hooks folder with a space, one `GIT_CONFIG_COUNT` setting of the person's, a hook with no `#!` line and a `post-checkout` that exits 7 | Each hook got its arguments, its standard input, its full path and the person's setting, and the making was refused with the hook's words |
| round 61's probes of the reads, the restores and the forms of a hook's name, at the target | As `## Confirmations` gives them. A flagged name that is no UTF-8 still refuses both reads, as `gaps.md` says |
