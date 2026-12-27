# Phase 1: 1798349684-a-frame-not-built-reads-as-it-is

## What this phase found

**The base's commit comes from the one read of the refs that gives the distance** (the `left to the build` row on how the daemon finds that the base holds the head). `branch-since-base.ts#readBranches` gives the commit beside the two counts, so the count, `aheadOfBase` and `built` stand on one read of where the base is, and the base's name is asked of git no second time. A count of none ahead says that the base holds the head, in the daemon and in the window alike. `baseDistance` became `branch-since-base.ts#baseStands`, which gives the commit too.

**What a pass costs in processes of git.** A daemon over a repository with one work item, its records' directory named by its routing, started these in a probe that stands in no commit:

| The pass finds | At `1dd6ae89d` | At this phase's commit |
|---|---|---|
| nothing moved | 1 | 1 |
| a new commit of the branch | 25 | 25 |
| the base merged into the branch | 25 | 25 |
| the base moved | 8 | 9 |
| the base took the branch, and each later move of that base | 8 | 10 |

A work item with no directory of records found takes one more at a new head, since its count was every commit's and is now a walk of its own.

**The words of the mark** (the `left to the build` row on words): "2 commits, not finished", and "Built, not finished" where no number can be told, whose note is "Not finished". The logs' sentences stand as they were.

**Where git gave no distance to a base it named, the count is not told.** The frame does not name that state. The daemon says so in its log and the count is null, since a base that may hold the head would make the number none.

**A count that could not be read decides only where C2 needs it.** The frame's S11 speaks of a build git could not read and no count. Where the build was read as none and the count was not, the place says "Not read" if the base holds the head or a review or a merge is known, since the count alone tells that place from one that has not started, and "Not started" otherwise. The round reads both in `approval-line.ts#buildReached`.

**Two rows of R1 read `stands` and did not.** `apps/desktop/test/daemon-creation-panes.test.ts` counted two commits that change no path, which H1 counts no more, and `apps/desktop/test/daemon-reads-branches.test.ts` counts the calls of `git log` at a head, which are one more. Both are rewritten. `apps/desktop/test/daemon-branch-facts.test.ts` held such a commit too, where its row names a merge.

**One place more states R1**: the comment of `apps/desktop/src/renderer/view/inspection.ts#hasBack` said that the crafter's place starts on commits alone.

**Two lines of the frame read #2054 as work to come**, and it had merged into this branch before the phase began: *Out, with why* of `frame/design.md` and the first row of `frame/plan.md` *Overlap with the release*. Both are mended in a commit of their own.

**The rule on a phase left names the round and the merge too.** S10 ends that state at a recorded round and at a merged pull request, and the second row of `## Rule changes` named neither. The row and the sentence of `docs/design.md` say both.

**What phase 2 needs.** `BranchReading` holds what the lists give of a head, and `daemon-reads.ts#ReadsSubject` reads it for each head once and again where the base moved. The frame at the head is a fact of the head alone, as `buildOwed` is, so it goes with the first of the two.

The cases of the count and of the place were `seen red` against the code before the change. Two cases of `apps/desktop/test/daemon-reads-build-commits.test.ts` pass there too: the count with no records root, and the count kept where the worktree lost the directory, which held since the count was read once, and which a mutant below shows able to fail.

```
agentic red --from 1dd6ae89d --timeout 0 --tests "node scripts/test-in-electron.mjs test/approval-line.test.ts test/daemon-reads-build-commits.test.ts test/view-approval-line.test.ts" src
agentic red: red (exit 1 with the paths as 1dd6ae89d holds them, exit 0 at HEAD 1e132df4c; 0 of 1 paths did not stand at 1dd6ae89d, and 0 files of HEAD's were taken out; 718.4s)
```

Each part of `approval-line.ts#buildReached`, and the part of `placeStarted` that keeps "Not read" from being a button, was broken alone:

```
agentic mutate src/renderer/view/approval-line.ts --replace "[taken, counts, known].filter(Boolean).length > 1" "false" --replace "[taken, counts, known]" "[taken, counts]" --replace "[taken, counts, known]" "[counts, known]" --replace "[taken, counts, known]" "[taken, known]" --replace "counts || (commits === null && known)" "counts" --replace "recorded.verdict !== null || merged;" "recorded.verdict !== null;" --replace "(commits === null && (taken || known))" "false" --replace "built === undefined ? workItem.newCommits : null" "workItem.newCommits" --replace ' && workItem.roles?.implementation === "crafter" && !merged' ' && !merged' --replace '=== "crafter" && !merged) return' '=== "crafter") return' --replace "built === null || (commits" "(commits" --replace " && place.note !== NOT_READ.note" "" --tests "node scripts/test-in-electron.mjs test/view-approval-line.test.ts --bail 1"
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (24.7s)
```

The parts of `branch-since-base.ts#buildCommits` and its `beforeTaken` were broken alone, each under `apps/desktop/test/branch-since-base.test.ts`: the walk to the base before it took the head, how far that walk goes, and the refusal where git gave no distance, then what the count leaves out at a head the base's own line holds, under the case "counts none where the head stands on the base's own first-parent line".

```
agentic mutate src/daemon/branch-since-base.ts --timeout 0 --replace "    if (distance.ahead === 0) outside = await beforeTaken(repo, base, head);" "" --replace "while (firstParents.has(at)) at =" "if (firstParents.has(at)) at =" --replace "if (distance === null) throw new Error(\`git did not say whether the base's commit \${base} holds \${head}\`);" "if (distance === null) return 0;" --tests "node scripts/test-in-electron.mjs test/branch-since-base.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (2032.0s)
```

```
agentic mutate src/daemon/branch-since-base.ts --timeout 0 --replace "outside = await beforeTaken(repo, base, head);" "outside = null;" --tests "node scripts/test-in-electron.mjs test/branch-since-base.test.ts -t 'counts none where the head stands'"
red: the cases failed against the mutation (exit 1) (5.7s)
```

The command of `commit-reads.ts#commitsOutside` was broken in three places at once, and a case of its own failed for each: "counts signed commits as it counts others" for the option against `log.showSignature`, "leaves out the base's own commits and each merge that brought them" for the merges, and "counts the branch's commits after the base commit" for the pathspec where there is no folder.

```
agentic mutate src/daemon/commit-reads.ts --timeout 0 --replace '["log", "--no-show-signature", "--full-history", "--no-merges", "--reverse", "--format=%H", `${from}..${to}`, ...(outside === null ? [] : [`^${outside}`]), "--", folder === null ? ":(top)" : ' '["log", "--full-history", "--reverse", "--format=%H", `${from}..${to}`, ...(outside === null ? [] : [`^${outside}`]), "--", folder === null ? ":(top,exclude)agentory" : ' --tests "node scripts/test-in-electron.mjs test/branch-since-base.test.ts"
red: the cases failed against the mutation (exit 1) (381.6s)
```

The seams are the three places where `daemon-reads.ts#ReadsSubject.readBranch` asks for the count: what a lost directory keeps, which failed in "keeps the count its directory was read by", the count read again where the base moved, and the base handed to the count at a new head, which both failed in "reads the count with no git process where nothing moved".

```
agentic mutate src/daemon/daemon-reads.ts --timeout 0 --replace "const lost = place === null && held !== undefined && held.directory !== null;" "const lost = false as boolean;" --replace "lost ? held.buildCommits : this.buildCommitsOf(item, repo, baseCommit, held.head, stands, place)" "held.buildCommits" --replace "this.buildCommitsOf(item, repo, baseCommit, moved, stands, place)" "this.buildCommitsOf(item, repo, baseCommit, moved, { base: null, distance: null }, place)" --tests "node scripts/test-in-electron.mjs test/daemon-reads-build-commits.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1849.4s)
```

Every command of this record ran in `apps/desktop`, but for the census and `tests-reading.mjs`, which run at the repository's top.

**The row of phase 1 in `frame/plan.md` *Phases* held bare pipes inside its command**, which the reader of the table took for cells. They are escaped, so the command there is typed with the bare pipes the census below shows.

**The runs of the *Verified by* cell.** `node apps/desktop/scripts/tests-reading.mjs` prints nearly the whole suite for the paths this phase changed, so what it prints is the broad run's, and `gaps.md` holds the row. The phase ran, in one run, the test files that name a field, a unit or a file it changed, those that count the processes of git, and the files that read every citation, layer and file size. Two failed, the two of the rows above. The same files passed in one run at `b44893a31`. The real path is the case "draws the crafter's place Not started, a mark and no button" of `apps/desktop/test/approval-line.test.ts`, in the built app. The screenshot run passed; its views "took", "build" and "build-waits" were opened, and no view of the scene draws a place that is not finished with nothing of the crafter's running or failed.

The census of the cell, at this phase's commit, printed no line:

```
git grep -n -E 'records-commits|recordsAlone|buildCommitCount' -- ':!agentory/threads'
```

Cases that drive another program:

- `apps/desktop/test/approval-line.test.ts`, "draws the crafter's place Not started, a mark and no button, on a commit of records": each read of the place waits until a second client's lists carry the branch at the head just made and at the count ahead that act gives, then until the drawn note reads the words expected; the button and the sheet's tab are drawn in the same pass as the note.
- `apps/desktop/test/daemon-reads-build-commits.test.ts`, each case that reads after an act: the answer to `readLists`, which the daemon sends once that read of the branches ended, with a bound of 60 s on the daemon's side; the restarted daemons' `ready`, which waits for the first read within the same bound.
- none in `apps/desktop/test/daemon-branch-facts.test.ts`, `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-new-inspection.test.ts`, `apps/desktop/test/daemon-reads-branches.test.ts`: counts and comments beside waits that stood; `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`: git, run to its end; `apps/desktop/test/view-approval-line.test.ts`: nothing; `apps/desktop/test/screenshots-views.ts`: one note a wait of the scene names.
