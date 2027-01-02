# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

The tables are the audit of phase 3 (#2086, first part). Phases 1 and 2 (#2201) and phase 7 (#2107) were audited by the earlier blocks below and merged on their own. `D` stands for `apps/desktop/src/daemon`, and `T <files>` for `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, each file below `test/`. `M <file>` stands for `agentic mutate <file>`, with one `--replace` for each break and `--tests` as the row gives it. Each command ran in a clone of the repository at cf6ca5b39.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The push starts in the main checkout, and so does the ask before it | `trail/phases/phase-3.md` *What each new case shows* | `M D/pull-request-push.ts`, `cwd: place.folder, env };` to `env };` and `cwd: at.folder, env:` to `cwd: cli.cwd, env:`, `T pull-request-push.test.ts --bail 1` | holds: 2 red, in "runs the main checkout's hook of the tree once" and "asks the remote from the main checkout before each push" |
| Git's configuration is read again right before the push | `trail/rounds/round-8.md` finding 2 | the same file and cases, the `apartFrom` of `withHooks` to `place.cli.env` | holds: red in "pushes nothing where a file of the worktree that the configuration includes gives its first setting while the remote is asked" |
| A hook, or a hooks folder, that leads into a worktree is the main checkout's. A refusal of the remote is told from the hook's, and a hook of the worktree alone is said to have run nowhere | `trail/phases/phase-3.md` *What each new case shows* | the same file and cases, 4 breaks: `led.has(file) ? led.get(file) : file` to `file`, `there === undefined ? env` to `true ? env`, the look for ` ! [` taken out, and the first `hookStands(here` after the push to `hookStands(inWorktree` | holds: 4 red, each at its own fact |
| A branch that stands at the head already is not pushed, and the ask for a person's marks has the same place and environment | `trail/phases/phase-3.md` *What each new case shows* | `M D/pull-request-send.ts`, `if (!stands)` to `if (true)`, `if (there !== head) given.pushed` to `given.pushed`, and `place.cli` of the marks to `cli`, the same cases | holds: 3 red |
| The push sends the commit the stage checked, by its id | `trail/phases/phase-3.md` *What ran* | `M D/pull-request-send.ts`, the head of `pushFrom` to the branch's ref, `T chain-pull-request.test.ts -t between.the.check` | holds: red |
| A path that comes to a worktree is found by other letters' cases, by `..`, and where its place in the main checkout leads back | `trail/phases/phase-3.md`, `changelog.md` *Owlery pushes for a pull request from your main checkout* | `M D/worktree-starts.ts`, 3 breaks of `ledInto`: folders told by name, a path that comes to none kept, and no second look at the place, `T git-apart.test.ts --bail 1` | holds: 3 red |
| Settings from a worktree's file stop the ask and the push, and a configured hook whose file the main checkout lacks is off | `frame/design.md` S7 and S8 | `M D/git-hooks.ts`, `if (file !== undefined) throw new ConfigurationLed(` to `if (false) throw ...`, and `namesMissing(...)` to `false`, `T pull-request-push.test.ts --bail 1` | holds: 2 red |
| A hook that is turned off counts as none, and a git that lists no hooks is asked for the file | `trail/phases/phase-3.md` *What each new case shows* | `M D/hook-stands.ts`, the look for `disabled` taken out, and `file.code === 0` to `false`, the same cases | holds: 2 red |
| The work item keeps the sentence at the stage's push, at a person's press and at the marks, and drops it once the person pushed the commit | `trail/phases/phase-3.md` *What each new case shows* | `M` on `D/daemon-pull-request-stage.ts`, `D/daemon-open-pull-request.ts` and `D/pull-request-follow.ts` with `pushed` made to do nothing, and on `D/daemon-hand-git.ts` with its condition made `false`, `T daemon-push-hook.test.ts` | holds: 4 red, each in its own case |
| The window draws the sentence | `trail/phases/phase-3.md` *What each new case shows* | `M apps/desktop/src/renderer/column.ts` with the line that sets `pull-request-push-hooks` taken out, `T merge-left-view.test.ts` | holds: red |
| The lists carry `pushHooks`, and the last look does not keep it | commit 73bbf7863, which no round read | `M D/daemon-work-items.ts` with `pushHooks: hookShown(item),` taken out, and `M D/last-look.ts` with the field kept by `lookOf`, `T daemon-inbox.test.ts daemon-creation-panes.test.ts` | holds: 2 red, the first in 2 cases and the second in 3 |
| A look that an earlier build wrote still reads | commit 73bbf7863 | a probe over `LastLook`: a file with no `pushHooks`, one with a text and one with null | holds: each was read whole, none was set aside, and none gave the field |
| With `push.recurseSubmodules`, Owlery's push goes though no remote holds the submodule's commit, with no word of it, where git in the worktree does not push | `changelog.md:59` | a probe over the set-up of `test/pull-request-push.test.ts`, with `check` and with `on-demand` | holds for both: the branch was sent, and the submodule's remote did not hold the commit |
| A worktree's own push address counts at its own push and not at Owlery's | `changelog.md:60` | the same probe, with `remote.origin.pushurl` set by `git config --worktree` | holds |
| A hook that lets nobody push from `main` refuses Owlery's push. After a push from the worktree the pull request opens | `changelog.md:57`, `changelog.md:52` | the same probe | holds: the reason names the folder, what the hook printed and the way on |
| The person's own push does not change a refusal over settings from a worktree's file, and the end of that setting does | `changelog.md:58` | the same probe | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1, for the second row of the table: at Owlery's push for a pull request no program a stage wrote runs | `D/pull-request-push.ts`, `D/git-hooks.ts` `apartFrom`, `D/git-programs.ts`, and both callers in `D/pull-request-send.ts` | holds: the push and the ask before it start in the main checkout, whatever was read. What the rule does not reach is listed in both editions of `docs/architecture.md`, line 173, under this issue, which stays open |
| The same for the push of a person's marks (the first comment) | `D/pull-request-send.ts` `sendMarks` | holds |
| *Done when* 1, for the other three rows | `frame/plan.md` phases 4, 5, 6 and 12 | not this part's: the pull request says `Part of #2086`, and no commit of the branch closes the issue |
| *Done when* 2: the person's own hooks still check the commit and the push they make | `D/hand-push.ts` and `D/hand-commit.ts`, whose git this part leaves as it was | holds |
| *Done when* 2: a repository whose push hook uploads its files still does | `apps/desktop/test/pull-request-push.test.ts` "runs the main checkout's hook of %s once", whose hook hands the remote a file of the pushed commit | holds |
| *Done when* 3: a case holds the act | `apps/desktop/test/pull-request-push.test.ts`, `apps/desktop/test/git-apart.test.ts` and `apps/desktop/test/daemon-push-hook.test.ts` | holds for this act |
| The release note | `changelog.md:44` to `changelog.md:60`, against HEAD and the issue | holds. The two sections before it are the base's, unchanged |
| The documents | `docs/architecture.md` and `docs/architecture.ko.md`, lines 164, 167, 170 and 173; `docs/design.md` and `docs/design.ko.md`, lines 508 and 650 | holds: each says what the code does, and the two editions agree |
| The merges of the base | 31dee1d82, which git merged alone, and ebdf9d647, whose resolution changed both editions of `docs/architecture.md` and records | holds: each edition has every change of both parts and none besides. No file of this part's push changed but the comments of `D/git-hooks.ts`, which are true of both |
| Commit 73bbf7863, which no round read | `D/last-look.ts` `lookOf` and `isWorkItem`; each reader of the look in `apps/desktop/src/renderer` | holds: it changes cases and no behaviour. The look keeps what the window tells changes by, and no reader asks it for the hook. Each changed case waits for the daemon's message before it reads |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `routing.md` *Why this way*, which reads the mode for release 0.25.0 | #2086 stands in the milestone of release 0.24.1 |

```aicd
target: 489b85d9bce6c4cf6aee9f7e91cbf87ec620c12f against ab20ec7acd3c0b319c106ef379356972eb0c2492
Verdict: withheld reason: no broad run at HEAD, since none has started at 489b85d9b; changelog.md:17 says that a person who puts Claude Code's own program first on the login shell's PATH to skip the look has it in the next session with no restart, and adapters/claude.ts#claudeAdapter keeps the shell's first answer until a refusal, so where the look works every later session still takes the old one until Owlery's daemon starts anew; changelog.md:18 says that the program gets the variables the person's script gave it, and adapters/claude.ts gives the session's own value to each name both set and puts the script's folders of PATH last
```

```aicd
target: f1830cbc416a018ffdd671be70ba03db91ab4a65 against bdb47fad29eb005c2a41eefdc5ea531f6adadf30
Verdict: cleared
```

```aicd
target: 05de4ddb11d0c4fd9dd0ad7f7af6bc6aba1b57ac against a0b87d113f9cdd772c26ddeda4b100a8d4dcffa4
Verdict: cleared
```

```aicd
target: 87b25bb5634e8ca47196d5ff044c3d7003f04b9a against de0ca23b4ab7f1a163550407d5d60efc5c62785a
Verdict: cleared
```

```aicd
target: cf6ca5b39fb372e115af7511d7dfb72ecd590293 against 23cbe452513269d7fb8c901c0e24049c8f95e074
Verdict: cleared
```
