# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

The rows are of the fifth pull request, which holds phase 11. The tables of the inspections before it stand in this file as commits `63038ab54` (#2184), `f52412a1f` (#2188), `7a4e4c274` (#2204) and `37578610d` (#2210) hold it, and their verdict blocks stand below. `<scratch>` is the inspector's scratch directory. Each run of the suite's files stood in a clone there of `f3b70d7bd`, which only the work item's records follow, with the installed packages copied. A probe called the daemon's own functions, bundled once from `f3b70d7bd` and once from `37578610d`, the base, over scratch repositories with a `HOME` and a global configuration of the probe's own. No run started a session of Claude Code or reached a remote of a person's.

| Claim | Source | Command | Result |
|---|---|---|---|
| Each of these is held by a case: the home's folder in `PATH`, the `..` of an include left to the system, the sentence on files that hold a secret, and the settle's own limit and the daemon's close given to the making of its worktree | `trail/phases/phase-11.md`, "Seen red and broken" | the breaks at once in `git-programs.ts`, `git-hooks.ts`, `claude-roles.ts` and `release-settle-worktree.ts`, over the changed cases of `test/git-remote-programs.test.ts`, `test/git-hooks.test.ts`, `test/release-settle-worktree.test.ts`, `test/role-grants.test.ts`, `test/claude-roles.test.ts` and `test/claude-role-launch.test.ts`, which all passed without them | holds: each break has a red case of its own, the two rows of the settle's making among them, which ended at 20 s |
| A link is refused at its own place | the same block | the link's own name left out of `role-grants.ts#waysTo`, the bound on a cycle kept, over `test/role-grants.test.ts` | holds: each layout of the case that holds a link is red |
| The home a role's launch gives, the bound of `~` to `PATH` alone, and a folder on the way taken by its real place and its links from the root | the same block | the breaks at once in `claude.ts`, `git-programs.ts` and `role-grants.ts`, over the three files of their cases | holds: the launch's case, the case on `GIT_EXEC_PATH` and the cases on the way are red |
| A person's commit whose hook calls a tool of `~/bin`, or of `~`, is made again | `trail/rounds/round-20.md`, `changelog.md:11` | a probe, `p2.sh`: a commit that keeps the hooks, in `bash` and `sh`, with a tool of the same name in the home, in the worktree's folder `~` and in the main checkout's | holds: refused on the base; made at the target, with the home's tool run and neither other. `~<user>/bin` stays refused, and with a relative `HOME` the folder stays the main checkout's, as `gaps.md` says |
| No command of a crafter's puts its own file in the place of an included one, or of a link on the way | `changelog.md:13`, `docs/architecture.md:177` | a probe, `p3.sh`, under `sandbox-exec` with what `commandPlaces` gives: a link into the main checkout, to a folder, to a link, to nothing, in a deeper folder that is moved away, one the path goes up again from, and one on the way of a file that an included file includes | holds: on the base git read the command's file, or lost the included one, in each of them; at the target in none. A commit in the worktree passed in each |
| `parts/../x` stays open | `gaps.md` *Not done* | the same probe | holds as told: git read the command's file on both |
| The main checkout is found as before, though a file's path is no longer settled in the text | `trail/rounds/round-20.md` | a probe, `p1.sh`: a submodule's linked worktree, one of a git directory that stands apart with `core.worktree`, and a plain one, each with a relative link to its repository | holds: the same folder on both |

No run left a path in a clone that git lists.

## The change against the issue

The pull request closes #2207 and is a part of #314. The items are those of #2207 and of its comment.

| Item of the issue | Read against | Result |
|---|---|---|
| A folder of `PATH` that opens with `~/`, or is `~`, is the person's home's at each git, `gh` and role session Owlery starts, and a case holds a commit whose hook finds a tool there | `git-programs.ts#leadingNowhere`, which `git-hooks.ts` gives each git and `gh` in a linked worktree, `daemon-pull-request.ts`, `worktree-archive.ts` and `claude.ts`; the case in `test/git-remote-programs.test.ts` | holds. In a main checkout `PATH` goes on unchanged, and `bash` reads it as before |
| A case holds the limit and the end of the making of a settle's worktree | `test/release-settle-worktree.test.ts` | holds, as the first table shows. The close is sent once the git that hangs has started |
| Each link on the way to an included file is refused to a crafter's commands at its own place, and a run with the real Claude Code shows whether it refuses a link itself | `role-grants.ts#waysTo`; `gaps.md` item 17; `test/role-session-links.ts` | holds. The run was the orchestrator's and was read, not run: the case compares what git reads after the session with what stood before, so it cannot pass where a link was replaced |
| The policy says what a role loses, and a crafter's rules say not to commit a file that likely holds secrets | `docs/architecture.md:313` and its twin; `claude-roles.ts#COMMITS_NO_SECRET` | holds |

The changed sentences of `docs/architecture.md:168`, `:177` and `:313` say what the code does, and their Korean twins say the same. `changelog.md` was read whole against HEAD, and no sentence of it is made false. The two notes of the inspection before this one are settled by lines 6 and 11 of the note as they stand now, and by `:177`.

The limits that `gaps.md` *Not done* names hold nothing back. `parts/../x` holds no link, so it is outside the item, and a person has to write a path into git's configuration that leaves a folder it has just entered. It was open before this change too.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` *Not done*, the row on `parts/../x` | It says that no folder can be refused without its files. A refusal of one name in `parts` that does not stand would hold the folder where it is and leave its files writable, as the row's last sentence says of a path that opens with `..`. Run under `sandbox-exec`: the move of `parts` was refused, and a file in it was written. So the limit has a small mend, for whoever takes #2086 |
| `pr.md:1` | It names #314 alone, as round 20 says. The body owes `Closes #2207` |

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

```aicd
target: aaf21ac313c24cc0c82b241c40864d3d2857d3ef against 37578610d2b0c050c982922ce2fa82c90c52eace
Verdict: cleared
```
