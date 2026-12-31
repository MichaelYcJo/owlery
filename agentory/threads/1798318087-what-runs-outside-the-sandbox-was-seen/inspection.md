# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

The rows are of the sixth pull request, which holds phases 12, 6 and 13. The tables of the inspections before it stand in this file as commits `63038ab54` (#2184), `f52412a1f` (#2188), `7a4e4c274` (#2204), `37578610d` (#2210) and `ce19a4626` (#2215) hold it, and their verdict blocks stand below. `<scratch>` is the inspector's scratch directory. Each run stood in a clone there, with the installed packages copied: the last row of the breaks and the chain's probe at the target, and the others at `d8e9e506f`, after which the change touches two comments and five test files alone. No run started a session of Claude Code or reached a remote of a person's.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases hold the read of a folder git ignores whole, the line that names nothing, the exit code in a failure's sentence, and the changed files handed to the fix pass | the phase records of phases 6, 12 and 13, "Seen red and broken" | the four breaks at once in `ignored-files.ts`, `inspection-records.ts`, `gate-outcome.ts` and `gate-failure-stages.ts`, over `test/ignored-files.test.ts`, `test/inspection-records.test.ts`, `test/gate-outcome.test.ts` and `test/gate-failure-pass.test.ts` | holds: 83 cases passed without the breaks, and 7 failed under them, at least one for each break |
| The cases hold the read after a stage, the branch a check is given, and the branch that the suite's own script reads | the same blocks, S23 and S27 | the three breaks at once in `daemon-chain-stage.ts` (`ignored?.ends()`), `daemon-gate.ts` (`OWLERY_GATE_BRANCH`) and `scripts/gate-course.mjs` (the variable's read), over `test/chain-ignored-files.test.ts`, `test/daemon-gate.test.ts` and `test/gate-course.test.ts` | holds: all passed without the breaks. Under them 4 failed: the first case of `chain-ignored-files`, the case of the environment in `daemon-gate`, and both cases of the variable in `gate-course` |
| A check runs a file that a stage wrote below `node_modules/`, and the record names that file | #2028's first item, `changelog.md`, the section on #2028 | a probe case, `test_tmp_probe.test.ts`, removed after its run: a daemon's chain whose gate command loads `node_modules/dep/index.js`, which the fix pass wrote again | holds: the check ran the text of the stage, on the work item's branch, with that branch in `OWLERY_GATE_BRANCH`. The line says "in `node_modules/`, `node_modules/dep/index.js` changed", and the work item holds it as a decision |
| What the line says in each other state | `changelog.md`, the same section | a probe, `p1.cjs`, over the daemon's own functions, its thread and real repositories | holds: "none was new, changed or gone" in a worktree nothing touched, and no decision then; a `.env` made is new; a file git began to ignore is new; a file inside a submodule is not named, as the note says. A failure by an exit code, a signal or the time limit says where it ran right behind how it ended, and a person's stop says nothing of it |

No run left a path in a clone that git lists.

## The change against the issue

The pull request closes #2028 and #314.

| Item of the issue | Read against | Result |
|---|---|---|
| #2028: a run settles it: a stage writes a file below `node_modules/` that the suite loads, and what the gate then runs is read | the probe of the first table; `test/chain-ignored-files.test.ts` | holds: the gate runs the file of the stage |
| #2028: what the gate loads from ignored paths is made again from git, or the person and the inspection are told which such files a session changed; the policy says which, and a case holds it | `ignored-files.ts`, `ignored-reads.ts`, `gate-where.ts`, `stage-records.ts#recordGate`, `inspection-records.ts#gateText`; `docs/architecture.md:159` and `:586` with their twins; `test/chain-ignored-files.test.ts` | holds by its second way. The person is told in `trail/gate.md` and in a decision of the work item, and the inspection in the gate's text it reads. Both are told once the run has passed, and not before it starts. The item opens with "Before the broad gate runs", which its second way cannot meet for the inspection, since the order runs the inspection after the gate |
| #314: the policy states what the daemon runs from a worktree outside the sandbox and why | `docs/architecture.md:159` and its twin | holds: the checks are what is left, with the reason and what is told of them. The hooks and the programs of git's configuration were settled by the pull requests before this one |
| #314: whatever is chosen is pinned by a case | the cases of the first table, and those the earlier inspections read | holds |
| #314: what is left out | the item of 2026-12-27 | #2086 holds it, and it is open |

`changelog.md` was read against HEAD, and no sentence of its new section is made false. The two comments that said that a failure's sentence opens with where the command ran, `daemon-gate.ts` and `chain-command-stages.ts`, say what the code does since `f3136ce66`. The three test files the gate failed on at `fe1c46601` now expect the new line whole, and each expects more than before.

The broad gate passed at `a31f4a0ba` against the base of this inspection, and only the work item's records follow it. That run took the test files the change reads since the run at `fe1c46601`, which took every file and failed in those three alone. No file that these runs skipped whole was run here.

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `docs/architecture.md:586` | It names no limit for a file inside a submodule, where the read sees nothing. Round 23 named it, and #2220, open for release 0.25.0, holds both editions. `changelog.md` and `gaps.md` say it until then |
| The scope of #2028 | This release tells which files changed and prevents nothing: a check still loads what a stage wrote at a path git ignores. The fresh checkout is #2212's, of release 0.25.0 |
| `pr.md:1` | It says `Closes #2207` and `Part of #314`, as the pull request before this one did. The body owes `Closes #2028` and `Closes #314` |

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

```aicd
target: 0dfb472793ef25c32cd2ee27598de4f224fa1f42 against e89114ea04bafc0ca6a8ece6680035f38f1f9a9f
Verdict: cleared
```
