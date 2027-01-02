# Review round 63: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: ac28f520dbd424dcd32164f3ec7be7e80cd222a1, fixes 072023330..ac28f520dbd424dcd32164f3ec7be7e80cd222a1
```

The finding of round 62 is answered: an installer in a hook runs once, and nothing runs in its clone or in a submodule, at a creation and at a restore. The two differences from the round's sketch hold. The limit on a filter, which the build read and did not run, is a loss against the base as the hook's was, and a narrower one.

## Findings

### 1. A filter that starts git in another repository runs the main checkout's hooks there, and not that repository's own

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-hooks.ts:598`, `apps/desktop/test/worktree-making.test.ts:195`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:159`
evidence: executed the probe of a filter at the base and at the target, of `## Probes`
regression: round-61#1
recurs: round-62#1
```

Unit: `withHooksOf`, which hands git the hooks of a making. Git starts a filter with the same environment as a hook. The hooks now take Owlery's settings out of it before they start, and a filter does not.

The probe's filter is a stand-in for one that keeps large files in a store: at the first file it clones the store into a cache, and it commits a note in a second repository, which has hooks of its own. It ran at a creation, with a `post-checkout` that writes one file, and again with one that refuses a folder that is not its project.

| The hooks folder is named by | At the base | At the target |
|---|---|---|
| a relative path, or a full path | the filter's repositories run their own hooks alone, and the worktree is made | the main checkout's `post-index-change` and `post-checkout` run in the clone and in the second repository, and write their file into both. The second repository's own `pre-commit` and `post-checkout` do not run. Where the hook refuses there, the clone fails, the filter with it, and the work item is not made |
| an include for each linked worktree | the same | the same, with `post-checkout` |
| a folder with no hook in it, beside a configured hook | the same | nothing of the main checkout runs there, and the second repository's own hooks do not run |
| none | the same | the same as at the base |

It is narrower than round 62's. Nothing calls itself, since the hook that starts in the clone starts without the settings. Git hands a filter `GIT_DIR` too at this step, so a filter that works in another repository has to clear variables already. One that clears those `git rev-parse --local-env-vars` prints clears Owlery's settings with them, and the probe then gave the lines of the base in each form. One that clears `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` alone is the one that loses. Which filters in use do so was not read.

The row of `gaps.md` names the first of the three effects alone. It does not say that the other repository's own hooks stay silent, nor that a making can be refused that works at the base, and the changelog says nothing of it.

The same step before a filter's command closes it. With the diff below the probe's output is the base's to the letter, and the 31 cases of `worktree-making.test.ts` pass. Owlery already hands git each filter's command, which starts in the main checkout, so the command is there to be given the step. The diff ran with `smudge`. It covers `clean` and `process` by the same line, which did not run. It owes a case in `worktree-making.test.ts` whose filter clones one repository and commits in another that has a `pre-commit`, and the row of `gaps.md` then goes.

```diff
diff --git a/apps/desktop/src/daemon/git-hooks.ts b/apps/desktop/src/daemon/git-hooks.ts
index f574a706d..664482862 100644
--- a/apps/desktop/src/daemon/git-hooks.ts
+++ b/apps/desktop/src/daemon/git-hooks.ts
@@ -595,12 +595,19 @@ export async function withHooksOf(main: string, worktree: string | null, env: No
   if (hooks === null) return env;
   try {
     const { at, variables } = hookStarters(MAKING_HOOKS, hooks.folder, env);
-    return given(env, [...hooks.settings, ["core.hooksPath", at]], variables);
+    return given(env, [...hooks.settings, ...filtersApart(env), ["core.hooksPath", at]], variables);
   } catch (error) {
     throw new HooksUnread(`Owlery could not write the scripts by which git starts the repository's hooks: ${error instanceof Error ? error.message : String(error)}`, null);
   }
 }
 
+/** Each command of a filter that `env` gives git (`startedElsewhere`), by which the filter starts as a hook does: with git's settings as `env` has them. */
+function filtersApart(env: NodeJS.ProcessEnv): [string, string][] {
+  const last = new Map<string, string>();
+  for (let index = 0; index < Number(env.GIT_CONFIG_COUNT ?? 0); index++) last.set(env[`GIT_CONFIG_KEY_${String(index)}`] ?? "", env[`GIT_CONFIG_VALUE_${String(index)}`] ?? "");
+  return [...last].filter(([key, command]) => /^filter\..*\.(?:clean|smudge|process)$/su.test(key) && command !== "").map(([key, command]) => [key, `${AS_BEFORE} ${command}`]);
+}
+
 /** The hooks that `git worktree add` runs, in the order it starts them. */
 export const MAKING_HOOKS = ["reference-transaction", "post-index-change", "post-checkout"];
 
```

```aicd
verdict: deferred #2297
answer: it is the third finding of its chain and a `should`, which the repository's rule puts off from round 3 on; the issue holds the probe and the fix, and `gaps.md` and the changelog now name all three effects
```

## Confirmations

```aicd
confirms: round-62#1
```
What holds: the round's installer, run again at the base and at the target for a creation and a restore with a relative folder, a full path and a configured hook. The output differs in four lines of 32, each the `post-index-change` of the making, which a relative folder took from the branch and now takes from the main checkout, as the change means. A break of the step in the scripts turned four cases red, and one in a configured hook's command two.

What matched: the scripts in one folder of the run folder.

- Two daemons never share the folder, since the second finds its lock held and exits before it writes (`apps/desktop/src/daemon/main.ts:67`, read). A daemon of another build writes its text at its own first making, by a rename. Another process put a new text of another length in the place of `post-checkout` about 29,000 times while 36 makings of three repositories ran, three at once: all were made, and each hook ran once.
- A run folder whose path holds a quote of either kind, a dollar sign, a backquote, a backslash, a line break or `%(prefix)` starts the hook as any other does. A removed folder and a script that lost its permission are written again.
- The text of the scripts and the names of their two variables belong together. Scripts that read another variable, put there in the middle of a making, run no hook and say nothing. No build does that today, and only a git that outlives its daemon could meet it. A later change of a variable's name has to keep this in mind.

What matched: the variable that names the hooks folder. The hook and what it starts see neither variable. One the person's environment sets is replaced by Owlery's, and no configuration of a repository can set one. The person's `GIT_CONFIG_COUNT` comes back as it was, with its settings.

What matched: who writes the scripts, read from the launch lists. A crafter's commands write the worktree, the git folder and a scratch folder; a framer's, a proofer's, an inspector's and a settler's a scratch folder alone; an orchestrator's nothing. The file tools write the worktree or `frame/`. The scratch folder stands at `scratch/<id>` of the run folder, so a session does write below the run folder, and never in `git-hooks/`. A pane, a shell or an agent in one, runs as the person with no sandbox, and can write there as it can write the person's own git configuration and the main checkout's hooks. So the scripts give it nothing it lacks, and the one that starts a signing program stands the same way.

Both editions of `docs/architecture.md` say one thing in the new sentences, and a hook's git reads the configuration as they say, with the settings by which Owlery starts filters and other programs, as at the base. The changelog's sentences hold of the making's own git. The other rows that the range changed in `gaps.md` hold.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case of the change. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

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
| round 62's probe of an installer, at the base and at the target | In each of the six, the hook ran once, and nothing ran in the clone or the submodule, at both |
| probe of a filter: `createWorktree` with five ways to name the hooks, and a `post-checkout` that writes a file or refuses another folder; the filter clears `GIT_DIR`, `GIT_WORK_TREE` and `GIT_INDEX_FILE` | `at the base:` ten made, and no hook of the main checkout ran outside the worktree. `at the target:` seven made and three refused, as finding 1 gives them |
| the same, with a filter that clears what `git rev-parse --local-env-vars` prints, at the target | Ten made, with the base's lines |
| the same, with a filter that clears nothing | Ten refused at both, by git's `working tree '.' already exists` |
| the first of these with the diff of finding 1, and `test/worktree-making.test.ts` | The base's output to the letter, 31 passed |
| probe of the scripts: eight names of the run folder, the person's own `OWLERY_HOOKS_AT`, `OWLERY_HOOKS_AFTER` and `GIT_CONFIG_COUNT`, scripts rewritten while makings run, scripts of another variable, the folder removed, a permission lost | As `## Confirmations` gives them |
| `test/worktree-making.test.ts` with the step taken out of the scripts, and then out of a configured hook's command | 4 failed and 27 passed, and 2 failed and 29 passed |
