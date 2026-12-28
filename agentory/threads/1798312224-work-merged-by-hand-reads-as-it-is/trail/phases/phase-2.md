# Phase 2: 1798312224-work-merged-by-hand-reads-as-it-is

## What this phase found

**The frame against the tree.** *Scope* items 3 and 4, S8 to S16 and H1 held at `4e45da7eb`. #590 has since given `branch-since-base.ts#buildCommits` a walk of the commits since the base. It tells a merge commit and a fast-forward, and its count is of the whole branch, so its number is not the one this phase needs. The count stands on the function that walk is made of, `commit-reads.ts#commitsOutside`, which now leaves out what each of several commits holds. Judged against `frame/plan.md` *Alternatives considered*, "as `WorkItem.buildCommits` reads it".

**A departure from a `chosen` row.** The frame leaves out what the commit Owlery last pushed holds. This phase does not leave it out where the clone holds the merged head and that push goes past it. Such a push reached GitHub after the merge, so the pull request does not hold its commits, and the frame's rule would have said "Merged" alone of them. The proofer reads it in the case "counts none of what Owlery pushed where GitHub rewrote the branch before the merge" of `apps/desktop/test/since-merge.test.ts`.

**Gaps of the frame filled.**

- What the base is. The stored base can be a local branch that stayed behind, can be gone, or can be missing. So the base is also the branch the pull request merged into, as the clone holds it of each remote whose address names the pull request's repository, or of every remote where no address does. The build took every remote's at first, and the inspection found that a push to a deploy remote's branch of that name then hid the commits. The proofer reads it in the two cases on S11 of the same file, and in its cases on more than one remote.
- The records' directory once the branch holds it no more, as after a settle. The count then leaves out what changes the records of any work item alone (`frame/plan.md` *Alternatives considered*), and stands on no directory an earlier read knew, which a daemon that starts would not know. The build kept the directory it was last read by at first, and round 1's finding 1 replaced that. The case "leave out the commits of the records alone" of `apps/desktop/test/daemon-since-merge.test.ts` shows it.

**Taken from the rows left to the build.**

- The memory of H1: the count is read inside `daemon-reads.ts#readBranch` and kept with the other facts of the head, so no list pairs the count of one head with the facts of another. It is read again where the head, the base's commit, the records' directory or the pull request's head, last push, merge commit or base is another. An unknown count is also asked for again after a minute, since a fetch can bring the merged head and move none of these.
- The view's words: "It does not hold 2 commits of the branch, which a new work item takes on." and "This clone does not hold the commit that merged, so Owlery cannot tell whether the branch goes on."

**One reading for each place that says it.** The line and the view's section both read `WorkItem.sinceMerge`. A notification of merged work says that it finished, and an archived work item's preview gives the pull request's own state, so neither says anything of the branch.

**What each history reads, by a run with a real git.** Each is a case of `apps/desktop/test/since-merge.test.ts`; "after" means after the branch gained the commits named.

| The history | The count |
|---|---|
| A squash, a merge commit or a rebase, before and after a fetch | none; 2 after two commits of code |
| The branch took the base and its squash back, with others' commits | none; 1 after one commit of code |
| GitHub brought the branch up right before the merge, and the clone lacks that head | none while nothing goes past the last push; unknown after one commit of code; 1 once a fetch brought the head |
| The same with no push of Owlery's stored | unknown after one commit of code |
| Commits of the records alone | none |
| A shallow clone, before and after it was deepened and took the base in | 1 after one commit of code |
| The branch deleted on GitHub and pruned | 1 after one commit of code |
| The base holds the branch again through a second merge commit | none |

**The processes of git.** A pass over a repository at rest ran one, `for-each-ref`, before this phase, and runs one now, a merged work item among them. A merged work item whose head is the merged one, or is held by the base, starts none. Where something the count is read by moved it starts three, `config`, `cat-file` and `log`, one more, `for-each-ref`, where no remote's address names the pull request's repository, and one more, `merge-base`, where the last push is another commit than the merged head and the clone holds both. An unknown count starts them once a minute. The numbers are asserted in `apps/desktop/test/since-merge.test.ts` and `apps/desktop/test/daemon-since-merge.test.ts`.

**What the count does not tell.**

- Where neither the stored base nor the pull request's base, as the clone holds it of the repository's remote, holds commits of the base that the branch took in, those commits count, since nothing tells them from the branch's own.
- Where no remote's address names the repository, a push of the branch to the base's name on any remote hides its commits.
- A commit counts by its id. A merged commit that the person rewrote on the branch by a rebase or an amend counts again.
- A fetch that moves only a remote's branch, while the stored base is a local branch that stayed, has the count read again only at the next move of the head. The words stay true of the pull request they name.
- A second pull request of the branch is not followed (#2145).
- A work item that stores no commit it started from has no count.

**For phase 3.** The line's words of a merged pull request come from `view/line.ts#pullRequestSays`, which now takes the count beside the pull request. The mark of the steps stands on the same line and is untouched.

**The seams and the units, each broken alone.** `<scratch>` is the builder's scratch folder; each command ran in `apps/desktop`.

```
agentic mutate src/daemon/since-merge.ts <21 pairs: each condition of the count, of the reading and of what the lists carry taken out> --tests "node scripts/test-in-electron.mjs test/since-merge.test.ts --bail 1" --out <scratch>/mutants-since
agentic mutate: 21 mutants, 21 red, 0 SURVIVED, 0 with no verdict (164.3s)
```

Of the next, the line it breaks stood at this phase's commit alone, since round 1's fix took it out:

```
agentic mutate src/daemon/since-merge.ts --replace 'at.directory ?? kept?.directory ?? null' 'at.directory' --tests "node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts --bail 1" --out <scratch>/mutants-dir
red: the cases failed against the mutation (exit 1) (11.9s)
```

```
agentic mutate src/daemon/daemon-reads.ts <4 pairs: the change not said, not read at a head that stayed, not read at one that moved, no directory> --tests "node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts --bail 1" --out <scratch>/mutants-reads
agentic mutate: 4 mutants, 3 red, 1 SURVIVED, 0 with no verdict (24.7s)
```

The survivor was the change not said, which the poll sends its lists by. The case "are read once the store holds the merge" asks for it now:

```
agentic mutate src/daemon/daemon-reads.ts --replace ' || change.head.kind === "count" || since)' ' || change.head.kind === "count")' --tests "node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts --bail 1" --out <scratch>/mutants-since2
red: the cases failed against the mutation (exit 1) (10.1s)
```

```
agentic mutate src/daemon/daemon-work-items.ts <2 pairs: the field not sent, the reading sent as it is> --tests "node scripts/test-in-electron.mjs test/daemon-since-merge.test.ts --bail 1" --out <scratch>/mutants-items
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.9s)
```

```
agentic mutate src/daemon/commit-reads.ts <1 pair: the first of the commits left out alone> --tests "node scripts/test-in-electron.mjs test/since-merge.test.ts --bail 1" --out <scratch>/mutants-outside
red: the cases failed against the mutation (exit 1) (12.5s)
```

```
agentic mutate src/renderer/view/line.ts <2 pairs: an unknown count drawn, the count not handed on> --tests "node scripts/test-in-electron.mjs test/view-line.test.ts --bail 1" --out <scratch>/mutants-line
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

```
agentic mutate src/renderer/view/merge-pull-request.ts <2 pairs: the count not handed on, the unknown count not told apart> --tests "node scripts/test-in-electron.mjs test/view-merge-pull-request.test.ts --bail 1" --out <scratch>/mutants-section
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.3s)
```

The case of the layer `app`, over the built app:

```
OWLERY_BACKGROUND=1 agentic mutate src/daemon/daemon-work-items.ts <1 pair: the field not sent> --tests "node scripts/test-in-electron.mjs test/merged-work-app.test.ts --bail 1 -t #2013" --out <scratch>/mutants-app
red: the cases failed against the mutation (exit 1) (44.5s)
```

**What ran.** `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints three quarters of the suite, since the phase changed a type both sides of the app import.

- Every `logic` and `process` file of that list ran. `apps/desktop/test/daemon-reads-order.test.ts` failed: its reads are built from stand-ins that lacked the new one. With it given, one of its cases showed that a pass which read nothing again replaced the reading of the branch, which is mended, and the file passes. `apps/desktop/test/chain-command-gate-leftovers.test.ts` failed on a socket's path that the builder's scratch folder made too long, and passes in a shorter one.
- The `daemon` and `pty` files that name a unit or a field the phase changed, count processes of git, store a merged pull request or ask for a read of the lists ran and passed. The others of those two layers are a row of `gaps.md`.
- The three files of the layers `process` and `daemon` that the phase added or changed ran once more with `OWLERY_TEST_SLOW=1`.
- The files of the layer `app` that open a merged work item each ran alone, and `pnpm run test:app` once. The case of S8 is the run on the real path.
- `pnpm run screenshots` ran, and `screenshots/` holds its two shots of the view `merged`.

Cases that drive another program:

- `apps/desktop/test/merged-work-app.test.ts` "says on the line and in the view how many commits the branch of merged work gained": the read of both lines as "Merged" stands on the inbox drawn, shown reached by the wait at line 143, which is that read; the commits (line 144) stand on nothing the app reaches; the line's count stands on the daemon's next pass, shown reached by the wait at line 145; the view's sentence that counts stands on the view of that work item in front, shown reached by the wait at line 147; the sentence that Owlery cannot tell stands on the same pass and on the other view in front, shown reached by the wait at line 149; the reads of the headings and of the second line (lines 152 and 153) stand on the pass that read both branches, shown reached by the waits at lines 145 and 149, and on the inbox in front, shown reached by the wait at line 151
- `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts`, helpers of the screenshot run: the commit of code stands on the scene before the app starts; the shot of the view `merged` stands on the section's whole sentence, shown reached by the wait in the view's own entry
- none in `apps/desktop/test/since-merge.test.ts`: git, run to its end; `apps/desktop/test/daemon-since-merge.test.ts`: the daemon in the case's own process, each read asked for and awaited to its `done`; `apps/desktop/test/daemon-reads-order.test.ts`: the reads called as functions, given one more stand-in; `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`: functions called with values; `apps/desktop/test/screenshots-scene.ts`: comments alone
