# Inspection: 1798752123-what-a-session-wrote-stays-where-it-belongs

The tables are the audit of phase 4 (#2086, second part) and phase 10 (#2088). The phases before them were audited by the earlier blocks below and merged on their own. `D` stands for `apps/desktop/src/daemon`, and `T <files>` for `node scripts/test-in-electron.mjs <files> --bail 1` in `apps/desktop`, each file below `test/`. `M <file>` stands for `agentic mutate <file>`, with one `--replace` for each break and `--tests` as the row gives it. The commands ran at 9d75e8cce in a clone of the repository, with the system's git 2.54.0.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A restore names each hook that runs, and git runs the main checkout's hooks and no others as it makes the folder | `trail/phases/phase-4.md`, `trail/rounds/round-61.md` finding 1, `changelog.md` on #2086 | a probe through `readArchive`, `keepInStore`, `removeArchived`, `planRestore` and `restoreFromStore`, with the hooks, a filter or a monitor of files named in nine ways | does not hold where `core.hooksPath` is the full path of a folder in the removed worktree: the plan named no hook, and the branch's `post-checkout`, `post-index-change` and `reference-transaction` ran. In the other eight ways what ran is what the plan named, and the one filter that ran was the main checkout's |
| The same, with the path written as an install script in the worktree writes it, `git config core.hooksPath "$(git rev-parse --show-toplevel)/.githooks"` | the same | the same probe | does not hold: the plan named no hook, and the branch's `post-checkout` ran in the new worktree |
| The same, where a hook file of the main checkout's `.git/hooks` is a link into the removed worktree | the same | the same probe | does not hold: the plan named no hook, and the branch's file ran |
| An archive runs nothing of the worktree | `trail/phases/phase-4.md` | the first probe, in its nine ways | holds: nothing ran at an archive or at a plan |
| The list of the hooks of a making has a case | `trail/phases/phase-4.md` | `M D/git-hooks.ts`, `post-index-change` taken out of `MAKING_HOOKS`, `T worktree-archive.test.ts -t "each hook that runs"` | holds: red |
| A hook of a making starts without the settings Owlery hands git, so an installer does not call itself | `trail/rounds/round-62.md` finding 1 | `M D/git-programs.ts`, the step taken out of the scripts, `T worktree-making.test.ts -t "run once at a creation"` | holds: red |
| A change the index hides is named and kept | `trail/phases/phase-4.md` | `M D/index-copy.ts`, 2 breaks, `T index-copy.test.ts -t "index has git pass over"` | holds: 2 red |
| The same in a checkout of a part of the tree, with a sparse index and without one | `changelog.md` on #2086 | a probe through `readLoss`, an archive and a restore, with a flagged file and a file outside the part, both changed | holds: both were named and both came back |
| A fold, a block of one matter with another, a name with a capital and the sections under a heading give way | `trail/phases/phase-10.md`, `trail/rounds/round-58.md` and `round-59.md` | `M D/withheld-findings.ts`, 4 breaks, `T withheld-findings.test.ts` | holds: 4 red |
| The changelog and the record of decisions reach a public text told | `trail/rounds/round-59.md` finding 1 | `M D/public-records.ts`, 2 breaks, `T public-records.test.ts` | holds: 2 red |
| Both prompts ask for grounds that name neither what a finding exposes nor how | `trail/phases/phase-10.md` | `M` on `D/chain/settlement.ts` and `D/chain/should-weighing.ts`, the clause taken out, `T` with `chain-settlement.test.ts` and `should-weighing.test.ts` | holds: 2 red |
| The fixes of round 60 are taken out whole | `trail/rounds/round-64.md` | `git diff 14274ba8a^ 477578c8f` | holds: it prints nothing |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2086 *Done when* 1, at a restore: no program a stage wrote runs before it was read, or the person is told by name what is about to run | `D/git-hooks.ts#hooksOf`, `D/hook-stands.ts#hooksNamed` and `D/worktree-archive.ts#planRestore` | does not hold: a hooks folder in the removed worktree does not stand when the plan is read, so the dialog names nothing, and it stands once git wrote the branch's files, so its hooks run |
| #2086 *Done when* 1, at an archive and a deletion | `D/worktree-archive.ts#contentOf`, `D/worktree-loss.ts` and `D/index-copy.ts` | holds. The person's own commit, save and push are later phases', and the pull request says `Part of #2086` |
| #2086 *Done when* 2: the person's own hooks still check the commit and the push they make | `D/git-hooks.ts#withHooksOf`, which the making alone asks | holds: the change touches no commit and no push |
| #2086 *Done when* 3: a case holds each act | `apps/desktop/test/worktree-archive.test.ts`, `submodule-loss.test.ts`, `worktree-making.test.ts` and `archive-dialogs.test.ts` | holds for the acts of this part, but for the form of the first row, which has no case |
| #2088 *Done when* 1: the body names such a finding without what it exposes or how, and the person reads it whole in Owlery | `D/withheld-findings.ts`, `D/public-records.ts`, `D/github.ts#bodyRecords`, `D/path-section.ts` and `D/settle.ts` | holds where a text names the finding as its records do. The comment on the issue and `gaps.md` name the spellings that pass, and the issue stays open |
| #2088 *Done when* 2: the orchestrator is told so where it writes the grounds | `D/chain/put-off-costs.ts#GROUNDS_KEEP`, both prompts and `apps/desktop/role-bundle/agents/orchestrator.md` | holds |
| #2088 *Done when* 3: a case holds each of the two | `apps/desktop/test/public-records.test.ts`, `chain-settlement.test.ts` and `should-weighing.test.ts` | holds |
| The release note | `changelog.md`, against HEAD and the issues | does not hold in two sections. That on #2086 says that the dialog names the hooks git runs and that git runs the main checkout's hooks and no others. That on #2107 tells of the worktree, the stashes and the filter that #2301 replaced |
| The documents | both editions of `docs/architecture.md` and of `docs/design.md`, `scripts/suite-reads.mjs` | does not hold in `docs/architecture.md:173` and its twin: "The dialog of an archive's restore names each hook that runs". The other sentences hold |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `user-flow.md`, "Git makes the folder and runs the hooks the dialog named" | In the form of the first row above git runs hooks the dialog did not name |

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

```aicd
target: 719bedf6666921c2839d33cdb1524d6a317db71f against f1585f8ac1df4d6430625aa66f82891793cf93e6
Verdict: cleared
```

```aicd
target: 9d75e8cce2bb2f478993afeeb2dec2eb12c01a19 against dc6928846fe08b77302ff4f584cd4e1cb9d5625b
Verdict: withheld reason: no broad run at HEAD, since no gate passed at 9d75e8cce and the newest run of trail/gate.md names 38ce6e284, which HEAD does not descend from; #2086 Done when 1 is not met at a restore, where core.hooksPath holds the full path of a folder in the removed worktree: hook-stands.ts#hooksNamed finds no file and the dialog names no hook, git-hooks.ts#hooksOf hands git that folder, and the branch's hooks in it run, which contradicts docs/architecture.md:173 and its Korean twin and the two bullets of changelog.md on #2086 that say the dialog names the hooks git runs and that git runs the main checkout's hooks and no others; the same happens, more rarely, where a hook file of the main checkout's .git/hooks is a link into the removed worktree, which gaps.md does not name; changelog.md:32 to changelog.md:42, the section on #2107, says that the agent works in a worktree, can read the stashes and gets a filter's filled file, and commit-repository.ts of #2301 gives it a repository of one commit with no stash and no filter run
```
