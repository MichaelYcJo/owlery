# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

The rows are of the third pull request, which holds phases 7 and 9. The tables of the inspections before it stand in this file as commits `63038ab54` (#2184) and `f52412a1f` (#2188) hold it, and their verdict blocks stand below. `<scratch>` is the inspector's scratch directory. Each run stood in a clone there, with the installed packages copied: the first five mutations at `9bfc0874d`, the two over the stop at `70bc9463a`. No path of the daemon's source that the first five break, and no test file they run, changed between the two. A probe called the daemon's own functions, bundled from `4be209199` and, for the behaviour before this work, from `dfcd9af6b`, the base's commit at the audit before this one, over scratch repositories with a `HOME` and a global configuration of the probe's own; no file of the daemon's source changed from `4be209199` to `70bc9463a`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The whole rule taken out turns the cases of S32 red | `trail/phases/phase-7.md`, "Seen red and broken", the first block | `agentic mutate src/daemon/git-hooks.ts` with the record's break and `--bail 1` over `test/git-programs.test.ts` | holds: red at the commit of a record, S32 |
| The folder `shims`, the links followed, a file or folder of the tree named by a merge program's command, and the look at the base's side are each held by a case | `trail/rounds/round-13.md` findings 2 and 5, `trail/rounds/round-14.md` finding 1, `trail/rounds/round-15.md` *Probes* | `agentic mutate src/daemon/git-programs.ts` with four breaks, one for each, and `--bail 1` over `test/git-programs.test.ts` and `test/failed-filters.test.ts` | holds: 4 mutants, 4 red |
| A merge of the base does not begin where the filter it asks cannot write the file | `trail/rounds/round-14.md` finding 2 | `agentic mutate src/daemon/take-base.ts`, the refusal never thrown, over the same two files | holds: red at that case |
| A list passes over a filter that fails by Owlery's word alone | `trail/rounds/round-12.md` finding 2 | `agentic mutate src/daemon/failed-filters.ts`, the drivers Owlery marks left out, over the same two files | holds: red at the list of the changed files |
| Staging a submodule starts nothing in it (S46) | `trail/phases/phase-9.md`, "The staging of a submodule" | `agentic mutate src/daemon/index-acts.ts`, `git add --all` in the place of `git update-index`, over `test/index-acts.test.ts` | holds: red at that case |
| No filter that is a file of the tree runs as a stage left it, however the command finds it | `frame/design.md` S32 to S34 | a probe, `p1.sh`: twelve ways for a command to reach `s/f`, among them the working folder, `$PWD`, the top git gives and the shared git directory, each at a list, a staging and a merge of the base, on the base and at the target | holds for what a person would write: the stage's file ran on the base and the main checkout's at the target. It ran at the target only for a command that asks for the worktree on purpose, by `$OLDPWD`, by `git worktree list` or by git's own pointer file |
| A git in a worktree whose pointers are relative is under the rule | `git-hooks.ts#standsAt` | the same probe's fifth script, `p5.sh`, with `worktree.useRelativePaths` | holds: the main checkout's script ran |
| Every start of git in the daemon asks the rule | `git-hooks.ts`, its opening comment | `git grep` for each start of a process and for each caller of `hookEnvironment`, `hookEnvironmentSync` and `withoutHooks` in `apps/desktop/src` | holds: `bounded-git.ts`, `github.ts`, `worktree-snapshot.ts`, `worktree-bases.ts`, `source-reads.ts`, `record-at-commit.ts` and `worktree-repository.ts` each start git with what the rule gives. `gh`, a program that reaches a remote and what Claude Code starts are phases 8 and 10 |
| A list goes on where a filter fails that is not marked `required`, and fails where the program of a `process` is not found | `changelog.md:27` and `:28`, `docs/architecture.md:168`, `docs/architecture.ko.md:168` | a probe, `p2.sh`: the settings of `git-annex` and of `git-lfs` as their own setups write them, with no program on `PATH`, another `process` whose program is gone, and a `clean` that fails | holds: the list goes on for the `clean`, and is refused for each `process`, with words that name the missing program and no filter, as on the base |
| A file whose merge program is a script of the tree, or fails without other files of it, ends in conflict, and one that ends well though it found none of them can lose the base's change | `changelog.md:33` | a probe, `p3.sh`: twelve merge programs over a file both sides changed, on the base and at the target | holds: each script of the tree left a conflict, `true` and the union merges merged as on the base, and the program from outside the tree that hides that it found no rules left the branch's side alone, which the note now says with the way out |
| A filter that reads its settings from a file of the repository gets the main checkout's | `changelog.md:26` | a probe, `p4.sh`: a stand-in of a formatter that reads its input alone and its indent from a settings file of the folder it starts in, on a branch that changed that file | holds: the target lists a file that did not change, and a staging stored the whole file by the main checkout's settings, with no word, as the note says |
| A merge of the base does not begin where a filter cannot write the file it is asked for, and can stop halfway where it fails at another | `changelog.md:30` | `p5.sh`: a filter that writes the file it is asked for and fails at another, as a store of large files whose server lacks one object | holds: the merge stopped with ` M a0.txt` and ` D b.psd` and no merge under way, as the note says. The note's steps out of that state were read, and round 17 ran them |
| A stop of the daemon that comes at the question for git's configuration before a removal or a making of a worktree starts neither, so nothing is half done | `gaps.md`, "What a stop that comes at the reading before a removal or a making of a worktree leaves"; `test/stop-reads.test.ts` "is ended with the reads as any other, so the worktree to remove stays whole and none is made" | `agentic mutate src/daemon/bounded-git.ts`, git started after a reading the close ended, over `test/stop-reads.test.ts` and `test/held-stop.test.ts` with `-t "configuration before"` | holds: red, since the removal and the making then ran to their end. The code read with it: `bounded-git.ts#environmentOf` gives the act its end and `#commitRunner` starts no git, `worktree-loss.ts#removeWorktree` then finds the folder unchanged, and `worktree-making.ts#takenBack` finds nothing to take back |
| That question is no act a stop waits for | the same part of `gaps.md`; `test/held-stop.test.ts` "starts no removal of a worktree where its limit comes while git is still asked for its configuration before one" | `agentic mutate src/daemon/read-bound.ts`, the reading counted as a git that deletes, over the same cases | holds: both cases red, the second because the stop then never ended the process. Both cases wait for the state they read, by the hung programs and by the process's end |

No run left a path in a clone that git lists.

## The change against the issue

The pull request is a part of #314 and closes no issue. The items are those of the issue's comments of 2026-12-25 and 2026-12-30.

| Item of the issue | Read against | Result |
|---|---|---|
| No program a stage wrote runs outside the sandbox by a commit of the daemon's before a review round, or the person, has read it | `git-programs.ts`, `git-hooks.ts#ruled`, and the probe of the first table | holds for a filter, a program that signs, a watch of the files, a merge program and git's own cleaning. What stays is named: a program that stands in the git folder where a commit may write, #2086, and `git` itself behind a version manager's shim, #2201 |
| The filters cannot simply be turned off, since a repository that encrypts or stores large files through one would then commit other content than it means to | `git-programs.ts#byName`, `#stopped`, `failed-filters.ts` | holds: each goes on running, and one that fails fails the git that stores or writes |
| The later part lists every setting of git's configuration that Owlery's git reads in a worktree and that names a program | `frame/design.md` H6 and `git-programs.ts#READS` | holds for the settings of this part. Those that reach a remote are phase 8's, as `docs/architecture.md:168` and `changelog.md:36` say |
| The hooks of a repository whose hooks the stage did not touch go on, or the documents and the release note say what changes | `changelog.md` whole, against HEAD | the hooks go on as #2184 left them. The four sentences that departed from HEAD at `9bfc0874d` are rewritten and hold, and `gaps.md` and the policy with its Korean twin say the same |
| A case holds it, red without the change | `test/git-programs.test.ts` | holds, as the first table shows |

The two pictures show what `docs/design.md` says of a failed filter, in both appearances. The policy's paragraph and its Korean twin say the same.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md`, "A command that reaches a linked worktree through a link or by `..`" | The row says that the program starts in the main checkout, and not that the file it names there is then the stage's |
| `changelog.md:27` and `docs/architecture.md:168` | Both name the `process` whose program is not found. One whose program is found and ends before it answers git refuses the list too, `required` or not, as on the base. The sentences are true as they read, and do not name this case |
| `frame/design.md` S38 | A program that marks its conflict elsewhere than at the start of a line, as one that writes structured text does, has its file replaced by git's own merge of the text. The file is in conflict either way |

```aicd
target: 1f71e71e2e93218538ef8f38f93879db3fd7efcd against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) `apps/desktop/src/daemon/git-hooks.ts:232` keeps the names of the configured hooks by the linked worktree and the environment, and not by the repository the folder stands in. So a reading made in a submodule while the repository's configuration or the worktree's `HEAD` was written is kept as the worktree's own, and Owlery's next commit there runs a configured hook's script as the stage wrote it, against #314's *Done when* item "No program a stage wrote runs outside the sandbox by a commit of the daemon's", `docs/architecture.md:165` and `changelog.md:5`. (2) `docs/architecture.md:162` and `docs/architecture.ko.md:162` say that what a stage wrote in a hooks folder does not run before a round reads it unless the person commits or pushes from the window, and `changelog.md:6` lists a commit, a save and a push as the acts in the window that run hooks, but a deletion that is not forced runs it: `apps/desktop/src/daemon/worktree-loss.ts:253` starts `git worktree remove` in the main checkout with the hooks on, and the `git status` it runs in the worktree starts `post-index-change`
```

```aicd
target: 179ff8d5b5aa125bfeebe9f05eb8d40550d7a99a against 2be3e510097694919998ef542ad2549b9350a649
Verdict: withheld reason: `docs/architecture.md:165` says "A git in a main checkout runs the hooks, but for the removal of a linked worktree", with the making of a settle's worktree as its one further exception, `docs/architecture.ko.md:165` says the same, and `apps/desktop/src/daemon/git-hooks.ts:8` says "but for one". HEAD contradicts it: what Owlery takes back or puts back in a main checkout runs with the hooks off too, by `git-hooks.ts#withoutHooks` at `branch-making.ts:68`, `branch-rename.ts:84`, `daemon-creation.ts:79`, `worktrees.ts:282` and `:366`, as the docstring of `withoutHooks` and `docs/architecture.md:68` say. The two reasons of the block above are answered
```

```aicd
target: f6732ff142cccc048b4dfe8034af28219f5567db against eb8dcfedb33577633f1b2076fe8426c622cbf24f
Verdict: cleared
```

```aicd
target: fc0c336ff655c44f43261fc6743cff1b44800634 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: withheld reason: (1) `round-10#1`: no case holds what its fix `6231035b0` changed at `apps/desktop/role-bundle/skills/verify/SKILL.md:264` to `:270`, that a listed test file is left out only where a run of the session has run it since the last commit that changed a path it reads, that an entry of `Heavy commands` for the whole suite takes no file off the list, and that the files listed for a later commit's paths run once more. With the text before the fix, every case of `apps/desktop/test/role-bundle-texts.test.ts` passes, where that file's case on the same paragraph, at line 244, holds three other sentences of it. The fix itself is right. (2) `docs/architecture.md:624` says "Where the command fails, the crafter searches for the test files itself and says so in the closing memo", and `docs/architecture.ko.md:624` says the same. `apps/desktop/role-bundle/skills/verify/SKILL.md:274` to `:276` says otherwise where the command's words name a file the branch changed: the crafter changes that file, commits it and runs the line again, and searches only where they name anything else
```

```aicd
target: 9d19dbb2bc38ed2f006918f31df4f34bbaee9ee4 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` names `bc89471b7`, and `89da99a0d` after it changes `apps/desktop/test/role-bundle-texts.test.ts`, `docs/architecture.md` and `docs/architecture.ko.md`. The audit found no other reason, and the two of the block above are answered
```

```aicd
target: 17ee5a7d9b3659ba007e009735a3596b5c8d0689 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: cleared
```

```aicd
target: 9bfc0874d7a5b1e0259fc032cd59cb4886ac85aa against dfcd9af6bb7378e28d501132e3c3f12f75e3445d
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` names `5f0f471ff`, which HEAD does not descend from. The audit found four sentences of the release note that HEAD contradicts, and no fault of the boundary itself. (1) `changelog.md:26` says that the changes not staged are still listed unless the configuration marks the filter `required`, and that git's words name the filter. Where a filter of the kind `process` names a program Owlery does not find, as the setup of `git-annex` writes it with no `required`, the list is refused and git names no filter; `docs/architecture.md:168` and `docs/architecture.ko.md:168` say the same as the note. (2) `changelog.md:32` says that a file whose merge program needs other files of the repository now ends in conflict each time. A program from outside the repository that ends with 0 and writes nothing to its error output, where its command names nothing of the tree, is taken to have merged, and the base's side is lost with no conflict, where the base of this branch merged both. (3) `changelog.md:9` says that each installed filter that changes only what git hands it gives the same result as before. One that reads its settings from a file of the repository, as a formatter does, now reads the main checkout's, so on a branch that changed those settings Owlery lists files that did not change and stores a whole file formatted another way, with no word, and neither the note nor `gaps.md` says so. (4) `changelog.md:29` says that Owlery does not begin a merge where a filter cannot write a file the merge brings and that the worktree stays as it was. Owlery asks each filter for one file, and where the filter fails at another the merge stops half written, which `gaps.md` says and the note does not
```

```aicd
target: 70bc9463a50be984ada5876677e3e607f67d8514 against f563e0d65bd3146cc6f09a21302acba46efb7b22
Verdict: cleared
```
