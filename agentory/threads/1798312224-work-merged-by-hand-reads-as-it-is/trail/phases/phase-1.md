# Phase 1: 1798312224-work-merged-by-hand-reads-as-it-is

## What this phase found

**The frame against the tree.** Every sentence of *Scope* items 1 and 2 held at `e98f87da2`. #2017, which merged after the frame was drawn, already ends a build's wait where GitHub names a commit in the base that closes the issue, such as the merge of a pull request whose description closes it. So this phase changes what a person sees of a build in three cases: a pull request whose description closes no issue, a base that lacks the closing commit, and a GitHub answer that does not come. A release's close reads the stored pull request alone, so there the phase changes every case. Nothing of the scope fell away. Judged against `frame/design.md` *Scope*.

**Rewritten in the frame.**

- `frame/design.md` *Cases left out*, first row: the states in which the merge cannot be told. A branch pushed under another name stays unfound also where the local branch stands, when the push set no upstream. So does one pushed under its own name whose upstream still names another branch that is gone, since the look asks that upstream's name first and alone. Where the clone holds neither branch, a commit of the pull request tells the merge only where it changes the work item's directory. The case "tells, for a branch of which the clone holds neither", in `apps/desktop/test/merged-of-branch.test.ts`, shows that a rebase's merge commit alone does not.
- The tables of R1 and R2: `docs/product.ko.md` and `apps/desktop/test/hand-push.test.ts` were printed by the frame's own commands and stood in no row. Both stand.

**Gaps of the frame filled.**

- An open pull request of the waited name. The frame does not say what the look does with one where no sign of a push stands. It is not adopted, since nothing tells whose it is, and while it stands the merged ones of that name are not asked for, as `pull-request-find.ts#noneOpen` has it for a pruned upstream's name. The proofer reads it in the case "asks for the merged pull requests of the branch's own name" of `apps/desktop/test/pull-request-find.test.ts`.
- The test by the record's change (`merged-of-branch.ts#leftRecords`) applies wherever the clone gives no head to judge by: neither branch stands, or the clone's remotes do not tell which one is pushed to. It does not ask who waits. A pull request reaches it only through a name the look gave.
- The merge commit is read against its first parent, and a commit of the pull request counts only where it is no merge. A merge of the base into a later branch of the same name would otherwise bring the directory in as that branch's change. A commit with no parent in the clone counts for nothing, since git gives the oldest commit of a shallow clone as one that adds its whole tree.

**One set for the look and for the wait.** `daemon-wiring-pull-request.ts` joins who the builds wait for with who the closes wait for, and the look reads that set both for which archived work items it looks for and for which work items it asks by the branch's own name. The build's hold, the close's hold and the sentence each read the one stored pull request that the look stores.

**For phase 2.** The two histories that #590 left to this issue or to #2006 are not ended by this phase. A base fast-forwarded by hand, where no pull request stands, leaves nothing the look can store. After a squash that the branch merged back, the branch holds the merge commit, and `merged-of-branch.ts#ownMerged` passes over such a pull request as an earlier part's. Phase 2 reads only a work item that stores a merged pull request, so it ends neither. Read in the code, and run in no case.

**The seams and the units, each broken alone.** `<scratch>` is the builder's scratch folder; each command ran in `apps/desktop`. Every break was seen red.

```
agentic mutate src/daemon/pull-request-find.ts <5 pairs: the wait not asked, no name given, a pushed branch's names not asked, the pruned upstream's name dropped, an open pull request of the name passed over> --tests "node scripts/test-in-electron.mjs test/pull-request-find.test.ts --bail 1 -t #2013" --out <scratch>/mutants-find
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (29.9s)
```

```
agentic mutate src/daemon/prerequisite-hold.ts <3 pairs: the archived alone waited for, a merged one waited for, the earlier sentence> --tests "node scripts/test-in-electron.mjs test/prerequisite-hold.test.ts --bail 1" --out <scratch>/mutants-hold
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

```
agentic mutate src/daemon/merged-of-branch.ts <8 pairs: the merge commit not read against its first parent, a commit's merges read so, a commit with no parent counted, any path counted, the commits not read, the merge commit not read, the records not asked, the guard on an unknown directory taken out> --tests "node scripts/test-in-electron.mjs test/merged-of-branch.test.ts --bail 1 -t '#2013|the clone holds no more'" --out <scratch>/mutants-merged
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (254.3s)
```

```
agentic mutate src/daemon/daemon-release-close.ts <2 pairs: the archived counted, a daemon that runs no close waiting> --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1 -t are.each.that.is.not.archived" --out <scratch>/mutants-close
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.5s)
```

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace ', ...parts.releaseClose.waitedFor()]' ']' --tests "node scripts/test-in-electron.mjs test/daemon-release-close.test.ts --bail 1 -t waits.no.more.for.a.work.item.whose.pull" --out <scratch>/mutants-wire1
red: the cases failed against the mutation (exit 1) (61.9s)
```

```
agentic mutate src/daemon/daemon-wiring-pull-request.ts --replace '...parts.prerequisites.waitedFor(), ' '' --tests "node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts --bail 1 -t #2013" --out <scratch>/mutants-wire2
red: the cases failed against the mutation (exit 1) (83.5s)
```

```
agentic mutate src/daemon/daemon-prerequisites.ts <1 pair: the hold's work items not kept> --tests "node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts --bail 1 -t #2013" --out <scratch>/mutants-prereq
red: the cases failed against the mutation (exit 1) (45.1s)
```

**What a run on the real path meets.** A dry run of its script, with a `gh` that refuses every call, showed three things the plan's cell does not say:

- A daemon with no window's connection, no pane and no session at work ends after a minute, so the run holds a connection.
- The daemon takes a folder's records for a work item's only where the folder holds a `.git`.
- An issue that a merged pull request closes ends the wait through GitHub's answer (#2017) before the look runs, so the run names an issue nothing closes.

**What ran.** `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints 340 files, nearly the whole suite, since the daemon's module graph holds what the phase changed. The plan gives the phase each of them. This phase ran 74 files: the five it changed, every `logic` and `process` file of the list, the tree-wide ones, and the `daemon` files that read a merge, a release's close or the wait for other work. The rest, of the layers `daemon`, `pty` and `app`, is a row of `gaps.md` for the broad run, since the machine's slots were held by other work items' suites. The three `process` and `daemon` files the phase changed ran once more with `OWLERY_TEST_SLOW=1`.

Cases that drive another program:

- `apps/desktop/test/daemon-prerequisites.test.ts` "starts the build that waits for an archived work item and for one that is not archived": the person's merges and clean-up (lines 760) stand on both chains having ended, shown reached by `ended` (line 749); the read of the first sentence stands on the chain's rest, shown reached by `restsOn` (line 766); the stand-in's first merged list (line 769) stands on that rest; the read of the shorter sentence stands on the look having stored the third's merge and the hold read again, shown reached by `restsOn` (line 770); the read of the third's stored pull request (line 771) stands on that same wait; the read of the first's stored pull request (line 775) stands on the build having started, shown reached by the wait for the stage `build` (line 774)
- `apps/desktop/test/daemon-prerequisites.test.ts` "finds the open pull request of an archived work item that stores a closed one", of which one sentence changed: the closed answer (line 689) stands on the first's open pull request and its chain at rest, shown reached by the wait at line 686; the second's start (line 693) stands on the closed one stored, shown reached by the wait at line 690; the archive (line 696) stands on the hold's read of the base, shown reached by the wait at line 694; the listed open pull request (line 702) stands on the second's rest, shown reached by `restsOn` (line 698); the hanging answer (line 705) stands on the sentence that names #2, shown reached by `restsOn` (line 703); the daemon's close (line 711) stands on a read under way that is not answered, shown reached by the wait for a later call (line 707) and the pause after it (line 709); the calls read (line 717) stand on the build having started, shown reached by the wait at line 716
- `apps/desktop/test/daemon-prerequisites.test.ts` "starts the build that waits for an archived work item once the look finds", of which one sentence changed: the closed answer (line 729) stands on the first's open pull request, shown reached by the wait at line 725; the archive (line 731) stands on the closed one stored, shown reached by the wait at line 730; the person's merge and the merged list (lines 734 to 738) stand on the second's rest, shown reached by `restsOn` (line 732); the read of the first's stored pull request (line 740) stands on the build having started, shown reached by the wait at line 739
- `apps/desktop/test/daemon-release-close.test.ts` "waits no more for a work item whose pull request a person opened and merged on GitHub by hand": the merged list the stand-in gives (line 485) stands on the close having said that it waits, shown reached by `release` (line 483); the read of the stored pull request (line 489) stands on the close waiting for the settle, shown reached by `release` (line 487)
- none in `apps/desktop/test/merged-of-branch.test.ts`: git and the stand-in for `gh`, each run to its end; `apps/desktop/test/pull-request-find.test.ts`, `apps/desktop/test/prerequisite-hold.test.ts`: functions called with values
