# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

The rows are of the fourth pull request, which holds phases 8 and 10. The tables of the inspections before it stand in this file as commits `63038ab54` (#2184), `f52412a1f` (#2188) and `7a4e4c274` (#2204) hold it, and their verdict blocks stand below. `<scratch>` is the inspector's scratch directory. Each run of the suite's files stood in a clone there of `970a65c46`, which only the work item's records follow, with the installed packages copied. A probe called the daemon's own functions, bundled once from `970a65c46` and once from `4c0d95140`, the base, over scratch repositories with a `HOME` and a global configuration of the probe's own. No run started a session of Claude Code or reached a remote of a person's.

| Claim | Source | Command | Result |
|---|---|---|---|
| The form of `ssh` told, the list of login helpers emptied first, `GIT_CONFIG_PARAMETERS` taken out and the program of `SSH_ASKPASS` are each held by a case | `trail/phases/phase-8.md`, "Seen red and broken" | `agentic mutate src/daemon/git-programs.ts` with four breaks, one for each, and `--bail 1` over `test/git-remote-programs.test.ts` | holds: 4 mutants, 4 red |
| What was read in the empty worktree is given to the making of the whole one | the same block | `agentic mutate src/daemon/worktree-making.ts`, the reading left out of the second making, over the same file | holds: red |
| A `gh` in a worktree is under the rule (S43); a role's launch gives the variable (S49) and the main checkout's folder of `PATH` (S42); the configuration of every worktree is asked for its files (S48) | the same block, and `trail/phases/phase-10.md`, "Seen red and broken" | four breaks at once in `github.ts`, `claude.ts` and `git-hooks.ts`, over `test/git-remote-programs.test.ts`, `test/claude-role-launch.test.ts` and `test/git-hooks.test.ts` with `-t "S42\|S43\|S48\|S49"` | holds: one case red for each break, and the case of S42 on `git` and `gh`, which none of the four touches, passed |
| A folder that does not stand is refused in the place of the included file in it | `trail/phases/phase-10.md`, the same block | `agentic mutate src/daemon/role-grants.ts`, that step left out, over `test/role-grants.test.ts` | holds: red at the case of S48 |
| No program that reaches a remote runs as a stage left it, however the command finds it | `frame/design.md` S41 | a probe, `p6.sh`: `core.sshCommand` as an assignment before a script, by the top git gives, by `$PWD` and as a function, each at the read of the remote's branch and at a push | holds: the stage's script ran on the base and the main checkout's at the target, and each act ended the same on both, with the commit pushed or with the same words of git |
| No `git`, no helper of a remote and no login that `gh` asks for is the worktree's | `frame/design.md` S42 and S43 | the same probe: a `PATH` that opens with an empty name, one that names `./s`, a remote of a helper found there, and a `gh` that asks for a login and lists the remote | holds: the stage's file ran on the base in each and the main checkout's at the target |
| A filter that includes name for a new worktree alone starts in the main checkout | `docs/architecture.md:168` | the same probe: an include on the git directory in the main checkout's `config.worktree`, whose file includes another on the branch, which names the filter | holds: the stage's script on the base, the main checkout's at the target, run once, and the worktree is clean |
| A crafter's commands are refused each file the configuration includes | `changelog.md:13`, `docs/architecture.md:177` | the same probe and `p7.sh`: an included file of the git folder and of the worktree, one behind a linked folder, one at the end of two links, and one that stands under `~<user>/` | holds for each file that stands. A link on the way is not refused, as `gaps.md` and #2207 say |
| The making of a settle's worktree ends at the settle's own limit and at the daemon's close, which no case holds | `trail/rounds/round-18.md` finding 4, "right by reading" | the two cases of `06d2bd8ab`, which were put off to #2207, over the code of `970a65c46` | holds: both passed |
| The variable takes precedence over the setting | `docs/architecture.md:304` and `:313` | Claude Code's page on environment variables, read 2026-12-31 | holds: "Takes precedence over the `includeGitInstructions` setting when set" |

No run left a path in a clone that git lists.

## The change against the issue

The pull request is a part of #314 and closes no issue. The items are those of the issue's comments of 2026-12-25 and 2026-12-30.

| Item of the issue | Read against | Result |
|---|---|---|
| No program a stage wrote runs outside the sandbox by a commit of the daemon's before a review round, or the person, has read it | `git-programs.ts#reachedElsewhere`, `#leadingNowhere`, `git-hooks.ts#ruled`, `github.ts#runProcess`, `worktree-making.ts#runAdd`, `claude.ts` | holds, and now for a push, the read of a remote's branch, a git that `gh` starts, a new worktree's own filter and the start of a role too. What stays is named in `docs/architecture.md:168`, `changelog.md:41` and `gaps.md`: a command in the place of the remote itself and a program in the git folder where a commit may write (#2086) |
| The later part lists every setting of git's configuration that Owlery's git reads in a worktree and that names a program | `frame/design.md` H6 and `git-programs.ts#READS` | holds: `core.sshCommand`, which the comment names, a login helper, `core.askPass` and `core.alternateRefsCommand` are read now, with the four variables of the environment |
| The hooks of a repository whose hooks the stage did not touch go on, or the documents and the release note say what changes | `changelog.md` whole, against HEAD; the changed sentences of `docs/architecture.md`, `docs/aicd.md` and their Korean twins | holds. The making of a worktree in two steps shows a hook the making once. Line 11 says that a hook of the person's own act looks for its tools in the main checkout's folder of `PATH`. The twins say the same as the English |
| A case holds it, red without the change | `test/git-remote-programs.test.ts`, `test/claude-role-launch.test.ts`, `test/role-grants.test.ts`, `test/git-hooks.test.ts` | holds, as the first table shows |

The four findings put off to #2207 hold nothing back. Each was named by a round, stands in `gaps.md` *Not done*, and is an item of #2207 in the same milestone. The likeliest to meet a person is the folder of `PATH` with a literal `~`: a commit from the window that passed before is refused where a hook run by `bash` finds its tool there. It loses nothing, git says which command is missing, and it opens no way to a stage's file. A release with this change and without #2207 would ship it.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `changelog.md:6` | "runs the hooks as before" does not hold for a hook whose tool stands in a folder of `PATH` with a literal `~`, and line 11 names relative folders alone. #2207 makes it true. A release that goes out before #2207 owes the note a sentence |
| `docs/architecture.md:177` | It says that an include git alone can read is not among the refused files. One that stands and holds is, since git's own listing names it (`p7.sh`). The sentence promises less than the code does |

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

```aicd
target: 0e14db8b6acf5bda0026ed4b834143f857fc2aef against 4c0d95140bd97844aab1e0ec3cc011ce29846280
Verdict: cleared
```
