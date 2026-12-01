# Phase 4: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `51c0ef31`, `apps/desktop/src/daemon/worktrees.ts` stood at 1,919 lines, as `frame/design.md` *Grounding* gives it at `39d33ea2`. Over the module at `51c0ef31`, `grep -nE '^(let|var) '` and `grep -nE 'from "\./daemon"'` each printed nothing. Its module-level statements are constants and one class, and none calls a unit when the module loads. So each unit moved whole.

**The cut, taken from the `left to the build` row on which unit goes to which module.** The module splits into eight files:

- `apps/desktop/src/daemon/worktree-git.ts`, 41 lines: how the other modules run git. It holds `BRANCH_OUTPUT_BYTES`, `git`, `gitIn` and `branchExists`.
- `apps/desktop/src/daemon/worktree-repository.ts`, 116 lines: the repository of a folder. It holds `WHERE`, `checkoutOf`, `MAIN_CHECKOUT`, `mainCheckout`, `mainOf`, `repositoryOf`, `START_READ_MS` and `repositoryOfSync`.
- `apps/desktop/src/daemon/worktree-bases.ts`, 256 lines: the bases' refs and their fetch. It holds `baseRef`, `REF_FIELDS`, `RefLine`, `refLines`, `basePatterns`, `baseRefIn`, the fetch (`BASE_FRESH_MS`, `FETCH_PRINTED_CHARS`, `FETCH_PRINTED_GRACE_MS`, `askRemote`, `remoteOf`, `lastMoved`, `noBase`, `fetchRef`, `fetchBase`) and the keeper of fetches, `BaseFetches`.
- `apps/desktop/src/daemon/branch-since-base.ts`, 225 lines: what a branch holds since its base. It holds `COMMITS_LISTED`, `FILES_LISTED`, `BranchAsk`, `BranchRead`, `readBranches`, `newCommits`, `commitsAfter`, `headCounts`, `baseDistance`, `distanceBetween`, `branchHead`, `numstat`, `branchCommits` and `branchChanges`.
- `apps/desktop/src/daemon/worktree-loss.ts`, 141 lines: what a delete would lose, with the removal. It holds `LOSS_LISTED`, `ListedWorktree`, `listedWorktrees`, `placeOf`, `linkedAt`, `cut`, `readLoss`, `removeWorktree` and `removeBranch`.
- `apps/desktop/src/daemon/worktree-stands.ts`, 285 lines: where a worktree stands, with the bounded commit. It holds `UNDER_WAY`, `underWay`, `underOf`, `Stands`, `ASKED_BASE`, `standsAt`, the commit's bounds (`COMMIT_LIMIT_MS`, `COMMIT_END_GRACE_MS`, `COMMIT_PRINTED_CHARS`, `CommitBounds`, `BoundedGit`, `commitRunner`), `whyNoCommit`, `whyNoCommitFrom` and `commitPaths`.
- `apps/desktop/src/daemon/commit-reads.ts`, 497 lines: the reads of commits a chain makes. It holds every unit from `gitFolderOf` to `filesAt` in the base file's order, `readsAt`, `uncommittedPaths`, `ignoredEnvFiles`, `takenWork`, `pathsSinceCleared` and `nulPaths` among them.
- `apps/desktop/src/daemon/worktrees.ts`, 474 lines, at the old path: the making of a worktree and the naming and making of its branch. It keeps `SLUG_LENGTH`, `worktreesRoot`, `slugFor`, `Worktree`, `HeldBranch`, `WorktreePlan`, `Naming`, `ChosenBase`, `folderFor`, `branchOfHead`, `firstIn`, `basesOf`, `planWorktree`, `heldBranches`, `fetchFor`, `pickedBranch`, `createWorktree`, `RenamePlan`, `numberedBranch`, `branchName`, `planBranchRename`, `renameBranch`, `headStands`, `makeBranch` and `planBranchMaking`, and exports again, by name, each name that moved.

The grounds are the module's own calls. Every subject calls `git`, and the stands and the chain's reads both call `gitIn`, so the two runners stand in a module of their own, `worktree-git.ts`, which imports none of the others. `branchExists` stands there with them, since the making, the naming and the removal of a branch each read it. That module is a subject `frame/design.md` *Scope* item 4 does not list; the `left to the build` row gives such a subject to the build. The making stays at the old path because no other subject calls a unit of it, so no new module imports the old path. Three units stand with another subject than the base file's order suggests. `basesOf` and `firstIn`, the bases a creation chooses among, stand with the making and not in `worktree-bases.ts`: `basesOf`'s signature names `WorktreePlan` and `ChosenBase`, the making's types, and its only callers are `planWorktree` and `createWorktree`. In `worktree-bases.ts` it would import a type from the old path, which imports that module. `REF_FIELDS` stands in `worktree-bases.ts` beside `RefLine`, whose docstring states its format, though only `readBranches` reads it. The import graph: `worktree-repository.ts`, `worktree-bases.ts` and `worktree-stands.ts` import `worktree-git.ts`; `commit-reads.ts` imports `worktree-git.ts` and `worktree-bases.ts`; `branch-since-base.ts` imports `worktree-git.ts`, `worktree-bases.ts` and `commit-reads.ts`; `worktree-loss.ts` imports `worktree-git.ts`, `worktree-repository.ts` and `branch-since-base.ts`; the old path imports all seven. No new module imports the old path. Judged against `frame/plan.md` *Alternatives considered*, the row on units moving whole and the row on which unit goes to which module, `frame/design.md` *Scope* item 4, and *User scenarios* S5, which names a cycle as the failure the typecheck does not catch.

**Names, from the `left to the build` row on the names and folders of new files.** Each new file stands in the flat folder `src/daemon`. The files whose subject is a worktree's or the clone's are named `worktree-<subject>.ts`. `branch-since-base.ts` and `commit-reads.ts` are named for what they read, since their units take a branch or a commit and not a worktree as their subject.

**The re-exports, from the `left to the build` row on their form.** `worktrees.ts` re-exports by name, with `type` before each type, as phases 1 to 3 did, because `isolatedModules` holds in `apps/desktop/tsconfig.json`. A whole-module re-export of `worktree-git.ts` or `worktree-bases.ts` would also export `git`, `noBase` and the other units the new modules now read, which the old path does not export at the base.

**No test file changed.** *Scope* item 4 splits no test file, and `test/worktrees.test.ts` is phase 5's. `git diff --name-only 51c0ef31 4a52b5b3` names the eight source files alone.

**Scope item 9, the citations inside the file this phase splits.** Thirteen docstring or comment lines now name the module that defines the unit they cite. Two named units phase 2 moved: `stage-records.ts#phaseCommits` and `stage-records.ts#runsSince`, now `build-stages.ts#phaseCommits` and `build-stages.ts#runsSince`. Eleven cited bare, one each, a unit that now stands in another of the eight files: `baseRef` five times, `commitNamed` twice, `worktreeHead`, `standsAt`, `repositoryOf` and `MAIN_CHECKOUT`. The list of bare citations was made by listing each backticked bare name in the eight files and keeping those defined in another of the eight. The imports follow the move the same way: each names the module that defines the unit.

One comment was left as it stands. In `commit-reads.ts#pathsSinceCleared`, the comment `A path of the folder, as chain.ts#inFolder reads one, which imports this module.` says why the unit does not import `inFolder`. `chain.ts` imports `pathsSinceCleared` through the old path, which imports `commit-reads.ts`, so an import of `chain.ts` here would still make a cycle, and the sentence still holds through the old path. The comment is inside a body, which this work moves whole.

**The reading of *Scope* item 9 this phase took.** Item 9 asks that each import and each `path#unit` citation inside the files this part splits or creates follows the move. The spawn prompt states that citations outside the files this phase splits stay as they are. This phase took the prompt's reading for imports too, as phases 2 and 3 did: it edited only the files it split or created. Seven files that phases 2 and 3 split or created still import from `./worktrees`, and four of them still cite `worktrees.ts#<unit>` for a unit that now stands in another module. `gaps.md` *Not done* lists them. The old path exports each name they import (H1), so each import still resolves.

**H1, by a type probe.** A probe copied the base module beside the new ones as `src/daemon/test_tmp_base_worktrees.ts` and typechecked a file `src/daemon/test_tmp_h1.ts` that asserts, with an identity check of types, that the base and the head export the same set of value names, that each of the 62 values has the same type, and that each of the 11 types is the same type. The copy imports `BaseFetches` from `worktree-bases.ts` in place of its own class: a class with private members compares by its declaration, so the base's own copy of the class would fail the identity with the head's though the text is the same. `diff` of the class's lines in the base file and in `worktree-bases.ts`, its docstring included, printed nothing and exited 0. `npx tsc --noEmit -p .` in `apps/desktop` exited 0. With `removeBranch` taken out of the head's re-export of `worktree-loss.ts` it exited 2, at the key-set assertion, at the probe's line on `removeBranch`, and at the imports of `removeBranch` in `src/daemon/daemon.ts` and `test/worktrees.test.ts`. A line comparing the base's `Stands` with the head's `Stands` without `under` exited 2 at that line. The re-export was put back and the two probe files were removed after the runs.

**The phase's two commits of code.** `ca54f004` makes the cut. `4a52b5b3` puts back the space after `=` in `BRANCH_OUTPUT_BYTES`, `MAIN_CHECKOUT` and `REF_FIELDS`, which the edit that added `export` to each had dropped. The comparison below found the three lines among the added lines with no removed twin. A run of C1 started at `ca54f004` was stopped when they were found, and every measure below is taken at `4a52b5b3`.

**H2, the lines the diff does not move.** The comparison over the phase's two commits, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 51c0ef31 4a52b5b3 -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 1,622 added lines and 1,506 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new file, and the old path's head lines that name the new modules | 45 |
| An import line | 37 |
| A re-export of the old path written on one line | 5 |
| The multi-line re-export of `commit-reads.ts`: its `export {` and `} from` lines and its 29 names | 31 |
| `export` added to a unit another new file reads: `BRANCH_OUTPUT_BYTES`, `git`, `gitIn`, `branchExists`, `MAIN_CHECKOUT`, `REF_FIELDS`, `RefLine`, `refLines`, `basePatterns`, `baseRefIn`, `noBase`, `fetchRef`, `listedWorktrees`, `underWay` | 14 |
| A docstring or comment citation that now names the module that defines its unit (*Scope* item 9, above) | 13 |
| A blank line: the eight files hold two more than the old file held | 2 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The old file's import lines whose names now stand in the lists of several files | 4 |
| The same 14 units without `export` | 14 |
| The same 13 citations before they were re-pointed | 13 |

No line of a unit's body or signature is among either set.

**S1 does not apply.** The phase splits no test file, so no listing of cases is owed. The cases of the test files that read the moved units ran as C1 below.

**S3, the size.** At `4a52b5b3`, `wc -l` gives 41, 116, 256, 225, 141, 285, 497 and 474 lines. No file stands past 800, and none past the 500 lines the files aim at.

**The census of a move.** No name and no path changed: the old path stands and exports every name. In the seven new files, `git grep -n 'from "\./worktrees"'` prints nothing and exits 1, so no new module imports the old path. In the eight files, `git grep -n 'stage-records\.ts#'` prints nothing and exits 1. The same pattern over `apps/desktop/src/daemon` prints lines in files outside them, `chain.ts` and `daemon.ts` among them, so it finds a citation where one stands.

**The runs, at `4a52b5b3`.** No case was written new and no `agentic mutate` run is owed, since each unit only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the eight paths the phase changed printed 64 test files, 20 of the layer `app`, and the same list at `ca54f004` and at `4a52b5b3`. The 44 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <45 files>` in `apps/desktop`: 44 files and 1,814 cases passed, and 1 case failed, exit 1. The failed case is `test/worktree-setup.test.ts` *copyIncluded* > *lists 500 of the paths it copied and of those it could not, and counts every one it copied*, which timed out at its 30-second limit while the 14 files of the layer `pty` ran beside it. That case calls `worktree-setup.ts#copyIncluded`, which imports nothing from the eight files: the test file is listed because its helper `test/repositories.ts` imports `worktrees.ts`. Run again alone after the batch, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/worktree-setup.test.ts` passed its 24 cases, that case in 3.7 seconds, exit 0. The files that passed hold the real path the *Verified by* cell names: `test/worktrees.test.ts`, which runs every moved unit on real git repositories, the chain's files, `test/chain.test.ts`, `test/chain-gate.test.ts` and `test/chain-inspection.test.ts` among them, which read commits through `commit-reads.ts`, and the daemon's files, which make and remove worktrees.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/` and starts the built app: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The two skipped files are `test/role-session.test.ts` and `test/pane-session.test.ts`, whose cases run only where a variable of their own run selects them. No file this phase changed holds a condition that skips a case.
