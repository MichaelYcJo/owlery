# Phase 5: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree, but for one ground of the *Verified by* cell.** At `d57c3254`, `apps/desktop/test/worktrees.test.ts` stood at 2,335 lines, as `frame/design.md` *Grounding* gives it at `39d33ea2`, and the eight files phase 4 left (`trail/phases/phase-4.md`) export the units its cases read. The cell of row 5 in `frame/plan.md` *Phases* gives no built-app run because "the phase changes no file the built app is built from". The orchestrator's judgment of the run in `frame/plan.md` *Judgments of the run* gave this phase the re-pointing of seven files under `apps/desktop/src/daemon`, so that ground no longer holds. `frame/design.md` *User scenarios* S5 asks the built-app run of each phase that changes a file under `apps/desktop/src`, and `frame/plan.md` *Operational impact* says the same, so the phase ran C3 beside the runs its cell gives. Who reads the cell: the orchestrator, who folds it.

**The re-pointing of the seven files, from that judgment and *Scope* item 9.** `d6b9cea9` changes import lines and docstring citations alone, in `build-stages.ts`, `chain-command-here.ts`, `chain-command-setup.ts`, `chain-command-stages.ts`, `stage-commit.ts`, `stage-records.ts` and `stages-before-build.ts`. Each import of a unit phase 4 moved now names the module that defines it, the module `trail/phases/phase-4.md` *The cut* gives for the unit: `commit-reads.ts`, `worktree-stands.ts`, `worktree-repository.ts` or `branch-since-base.ts`. `stages-before-build.ts` still imports `slugFor` from `./worktrees`, where it stands. Ten citations now name the module that defines their unit: `commit-reads.ts#pathsBetween`, `#lineCommits` and `#uncommittedPaths` twice in `build-stages.ts`; `worktree-stands.ts#standsAt` and `#whyNoCommit` in `chain-command-here.ts`; `worktree-stands.ts#commitPaths` twice in `stage-commit.ts`; and `worktree-stands.ts#commitPaths` and `commit-reads.ts#uncommittedPaths` in `stages-before-build.ts`. No import cycle is added: the four modules they now import import `worktree-git.ts`, `worktree-bases.ts` and `commit-reads.ts` alone (`trail/phases/phase-4.md`, the import graph), and none of those imports a file of the seven.

**The test split, from the `left to the build` rows on which cases stay at the original test path and on the names of new files.** The cases split by the source module of the units each case reads, as *Scope* item 6 asks:

- `apps/desktop/test/worktrees.test.ts`, 621 lines, 48 cases, at the old path: `slugFor`, `worktreesRoot`, `createWorktree`, the base a person chose for a repository, the renaming of a work item's branch and the making of the branch of a work item with no branch yet. These read the units that stand in `worktrees.ts`.
- `apps/desktop/test/worktree-bases.test.ts`, 285 lines, 13 cases: the fetch of a base.
- `apps/desktop/test/worktree-repository.test.ts`, 124 lines, 6 cases: the repository of a folder.
- `apps/desktop/test/branch-since-base.test.ts`, 385 lines, 20 cases: `newCommits` and what a branch holds since its base.
- `apps/desktop/test/worktree-stands.test.ts`, 331 lines, 14 cases: the commit of a worktree's files, and the four cases of the group *what a chain reads of a worktree* that read `standsAt` and `whyNoCommit`, with the group's helper `standsToday`, which only they call.
- `apps/desktop/test/commit-reads.test.ts`, 467 lines, 23 cases: the values of a trailer, the work a branch took, the other cases of *what a chain reads of a worktree*, and the ignored paths a push sends.
- `apps/desktop/test/worktree-loss.test.ts`, 201 lines, 9 cases: what a delete would lose and the removal.

Each new test file is named for the source module its cases read, the tree's convention that `frame/plan.md` *Alternatives considered* names. The group *what a chain reads of a worktree* opens in `worktree-stands.test.ts` and in `commit-reads.test.ts` with the same title and no options, as the base gives it (S1). A case that reads a unit of another module beside its own, such as `createWorktree` to make a worktree, stays with the unit it is about, by its title.

`apps/desktop/test/worktrees.test.ts` stands past the 500 lines the files aim at and below 800, with one subject, the making of a worktree and of its branch. Its cases follow the source module `worktrees.ts`, which holds both halves of that subject (its head comment, `trail/phases/phase-4.md`), and splitting them further would split the cases of one source module by no line of the code, as phase 3 judged of `chain-command-stages.test.ts`.

**The shared helpers, from the plan's row on helpers several new test files share.** `cleanups`, `repository`, `clone`, `commitOf`, `upstreamOf` and `worktrees` moved into `apps/desktop/test/worktrees-cases.ts`, a helper module that is no test file, named for the test file as phase 3 named `test/chain-command-cases.ts`. Each is read by two or more of the seven test files. `grown` stays in `branch-since-base.test.ts`, and `localBranches` and `detachedFolders` in `worktrees.test.ts`, the one file that reads each. Each test file keeps its own `afterEach` that drains `cleanups` after each case of its file, as the base file did and as phase 3's test files do.

**How the files were made.** The split was written by a script in the builder's scratch that copies each group's lines from the committed text of `worktrees.test.ts` at `d6b9cea9` and asserts the first and the last line of every slice, so no moved line passes through an edit by hand. The head comments, the import lines and the `export` of the helpers are the script's own lines. Three import names were then taken out with the Edit tool, where `npx tsc --noEmit --noUnusedLocals -p .` named them unused: `repository` in `worktree-bases.test.ts`, `clone` in `worktree-repository.test.ts` and `runs` in `worktrees.test.ts`. That command, run again in `apps/desktop`, names no unused import in the fifteen files this phase writes.

**H2, the lines the diff does not move.** The comparison over the phase's two commits, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 d57c3254 b4fa11ca -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 1,869 added lines and 1,742 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new file and of `worktrees.test.ts`, which held none at the base | 37 |
| A layer line, `// layer: process`, opening each new test file as `worktrees.test.ts` opens | 6 |
| An import line: 15 in the seven source files and 52 in the test files and the helper module | 67 |
| `export` added to a helper the test files now read from `worktrees-cases.ts`: `cleanups`, `repository`, `clone`, `commitOf`, `upstreamOf`, `worktrees` | 6 |
| A docstring citation that now names the module that defines its unit | 10 |
| The `afterEach` that drains `cleanups`, its opening and its body line, repeated in each new test file | 12 |
| A closing `});`: the six repeated `afterEach` blocks and the group *what a chain reads of a worktree* in `worktree-stands.test.ts` | 7 |
| The opening line of the group *what a chain reads of a worktree*, repeated in `worktree-stands.test.ts` | 1 |
| A blank line: the eight test files and the helper module hold seven more than the old file held | 7 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The old import lines whose names now stand in the lists of several imports: 9 in the seven source files and 1 in `worktrees.test.ts` | 10 |
| The same 10 citations before they were re-pointed | 10 |
| The same 6 helpers without `export` | 6 |

No line of a unit's body or signature, and no line of a case, is among either set.

**S1, the same cases.** The base file's text at `d57c3254` was written to `apps/desktop/test/test_tmp_worktrees_base.test.ts` beside the phase's sources, with the split not yet committed, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_worktrees_base.test.ts --reporter=json --outputFile=<scratch>/base.json` in `apps/desktop` exited 0. The probe file was removed after the run. Its imports resolve through the old path, which exports every name (H1). At `b4fa11ca`, C1's run below wrote its JSON report with the seven test files among its files. Each report's cases were printed as their status and full name by phase 1's command, with the file name `test_tmp_worktrees_base.test.ts` for the base and `worktrees.test.ts worktree-bases.test.ts worktree-repository.test.ts branch-since-base.test.ts worktree-stands.test.ts commit-reads.test.ts worktree-loss.test.ts` for the head. Both listings hold the same 133 lines, every case `passed`, and `diff` of the two exited 0.

**S3, the size.** At `b4fa11ca`, `wc -l` gives 621, 285, 124, 385, 331, 467 and 201 lines for the test files in the order above, 40 for `worktrees-cases.ts`, and 434, 217, 288, 476, 106, 215 and 566 for the seven source files in the order the re-pointing names them. No file stands past 800.

**The census of a move.** In the seven source files, `git grep -noE 'worktrees\.ts#[A-Za-z_]+'` prints nothing and exits 1, and `git grep -n 'from "\./worktrees"'` prints one line, the import of `slugFor` in `stages-before-build.ts`. The same citation pattern over `apps/desktop/src apps/desktop/test` prints lines in `chain.ts`, `daemon.ts` and other files outside them, so it finds a citation where one stands. In the eight test files and the helper module, `git grep -n 'from "\.\./src/daemon/worktrees"'` prints imports of `createWorktree`, `planWorktree`, `branchName`, `headStands`, `makeBranch`, `planBranchMaking`, `planBranchRename`, `renameBranch`, `slugFor` and `worktreesRoot` alone, each a unit that stands in `worktrees.ts`.

**For phase 6.** `apps/desktop/src/shared/protocol.ts` cites `worktrees.ts#takenWork` twice, a unit that now stands in `commit-reads.ts`, and `worktrees.ts#WorktreePlan`, which stands at the old path. Phase 6 splits that file, so *Scope* item 9 gives those citations to it.

**The runs, at `b4fa11ca`.** No case was written new and no `agentic mutate` run is owed, since each unit and each case only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the fifteen paths the phase changed printed 37 test files, 8 of the layer `app`. The 29 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <30 files> --reporter=json` in `apps/desktop`: 30 files and 1,323 cases passed, exit 0. They hold the real path: the seven test files, which run every moved case on real git repositories, the chain command's files, which run the subcommands of `chain-command-here.ts`, `chain-command-setup.ts` and `chain-command-stages.ts` in real repositories, and the chain's and the daemon's files, which commit stages' records through `stage-commit.ts` and the stages' modules.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/` and starts the built app: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The two skipped files are `test/role-session.test.ts` and `test/pane-session.test.ts`, whose cases run only where a variable of their own run selects them. No file this phase changed holds a condition that skips a case.
