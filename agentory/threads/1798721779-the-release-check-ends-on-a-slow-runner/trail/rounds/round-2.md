# Review round 2: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 6cd8d0ede, fixes 6408e9df4..6cd8d0ede
```

The round judges the fix pass of round 1, on phase 1 alone. `<bin>` in the commands below is a folder of the round's scratch with a `git` that sleeps before it runs the real one: `SLOW_LIST` seconds before each `ls-tree -r -t`, `SLOW_TEXT` seconds before each `cat-file blob` and each `show`, and `SLOW_ALL` seconds before each other command. Each command ran in a clone, from `apps/desktop`. The machine carried other work throughout, at 1-minute loads of 7 to 45.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the stand-in at `apps/desktop/test/watch-merge-persons.test.ts:289` meets a git again. The file's 13 cases pass. With the `fileReadAt` of `daemon-reads.ts#inspectionRead` taken out, this case alone of the 13 fails. The change of `.git`'s time and the stand-in stand in one turn of the event loop that the daemon shares, so no read of the daemon's can list the head again between the two.

The close says that the helpers were listed by definition, and that no other condition stopped meeting a git. The round sampled in two ways. It read the condition of every stand-in for git that a test file or helper writes, and it ran 37 files, chosen for a git that is held, refused or noted, or for a repository the case damages with no stand-in at all, which a list of programs called `git` does not hold: an object removed, `.git` moved away. All passed, and no further case was found. `release-dialog-word.test.ts` passed. `role-session-proposal-dialog.test.ts` runs nothing in the suite: its one case is a person's run on their own login, and it puts no git in the place of the real one.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/test/commit-files.test.ts:230` counts from the notes that stood before the read. The other two cases the pass changed hold as well. S1 waits for each stage by `chainPasses`, under a limit computed from those waits, and the comparison with git is one case for each folder. How far each stands from its limit is under the question on time below.

```aicd
confirms: round-1#3
```
What holds: a text is kept under a key of its own (`apps/desktop/src/daemon/commit-files.ts:170`). The probe of round 1 now gives `fatal: not a tree object` before and after the text is kept, for a text in the form of a list too. With the two keys made one again, the new case alone fails.

```aicd
confirms: round-1#4
```
What holds: where the tree of another work item is lost, `fileAt` and `fileReadAt` give the plan `git show` prints. The fix stands in `commit-files.ts#printed`, so it covers both callers, the list and the text. Each part of it was broken and each break failed a case (`## Probes`): the check that the git was ended, the reader's own command after a failed list, the same after a failed text, and that a failure is not kept.

What matched: whether a reader can wait twice. It can, once more than at the base and never without end. No read is tried again: a reader runs the list or the text, or both, and after a failure its own command once. Where each git took 2 s to fail, each reader took 4.1 to 4.4 s. A git that was ended at its limit starts no second one, so the longest wait needs a git that fails by itself shortly before its limit of 10 minutes, and then another as long. `fileReadAt` had two gits of its own at the base and keeps them.

What matched: whether a repository that always refuses starts gits without end. Each read starts one git more than at the base and none starts another read. Forty readers at once over a refused list started 51 gits: the one list they share, and the 50 the base starts. Over a refused text they started 41.

What matched: whether a wrong answer of the first way can become a right-looking one of the second. The second way is the base's command for the same commit and path, and its answer is given as it is and not kept, so what a reader gives after a failure is what it gave at the base. Run for a git that is not on the path, a folder that is gone, a text of 257 MB, past the bound of what a git may print, and a list and a text whose git was killed after it printed a part. The first three give the base's failure, in the words of the reader's own command, and the killed ones the right text. A part that a killed git printed is neither given nor kept.

What matched: whether the same holds for a file's text. A lost text is told in words that name the path, as at the base. `blobAt` runs `cat-file` twice over a text git refuses, by the object's id and then by the path, and gives `null` both times.

What matched: whether a case stands near its limit on a slow runner. None that the pass wrote or changed does. "Slowed process" is `OWLERY_TEST_SLOW=1`. With 0.1 s before each git on top of that, the files took about four times their plain time. The last column puts 0.5 s before each git, where one takes some tens of milliseconds. The last two are far past a runner 1.4 times slower.

| Case | Limit | Plain, at loads of 22 to 45 | Slowed process | Slowed process, 0.1 s before each git | 0.5 s before each git |
|---|---|---|---|---|---|
| The comparison with git, each folder | 240 s | 2.7 s, 2.2 s | 2.7 s, 3.2 s | 10.9 s, 10.5 s | 32.9 s, 29.8 s |
| A commit the clone does not hold yet, in a shallow clone | 60 s | 0.7 s | 0.9 s | 4.7 s | 14.9 s |
| S1, the chain | 420 s | 16.2 s | 17.2 s | 58.5 s | 168.8 s |
| S1's longest wait for one stage | 30 s | 1.9 s | 2.2 s | 7.2 s | 22.7 s |
| The refused read of the inspection | 60 s | 3.1 s | 11.3 s | 29.1 s | not reached: its file's setup ran out |

The shallow clone's 51 s of 60 at 5 s a git is some ten gits one after another, so it runs out only where each takes about 6 s. In S1 the wait for one stage runs out before the case's limit does.

The other cases of these files are older, and phase 1 takes gits away from them. On GitHub's runner the longest of them took 14.8 s of 60 in the kept times of runs 52478716764 and 52954191084, which is 21 s at 1.4 times. Slowed on purpose they do run out: "stays as it was taken while a queue holds it" of `watch-merge-persons.test.ts` with the slowed process and 0.1 s before each git, where it took 6.9 s on GitHub's runner, and 23 cases of four files with 0.5 s before each git, where the setup of two more files ran out too.

What matched: whether what worked before still works. Four readers, their arguments and what they give are the base's. The comparison with git still reads each path by each reader, twice, against git's own print, now eight at once.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, `paired`:

- `apps/desktop/test/daemon-ledger-export.test.ts:257` and `:264` stand. The first holds the close during the read of a head and that no records are read after it, and the second the close during the read of the records and that no further work item is read. The pass changed neither.

Cases that drive another program:

- `apps/desktop/test/commit-files.test.ts` "is no answer where it hung to its limit": the close at line 233 stands on the last git hanging, shown reached by the `until` at line 232, which counts from the notes read at line 230
- `apps/desktop/test/daemon-commit-files.test.ts` "lists the records of each commit once": the read of the noted calls stands on every git of the chain having ended, shown reached by `chainPasses` at line 43 and the daemon's close at line 45
- `apps/desktop/test/watch-merge-persons.test.ts` "says that git failed where it fails at the inspection": the refusal of the reads stands on the first read of the pull request having ended, shown reached by `firstRead` and the line asserted after it; each later line stands on the read the case asked for, shown reached by `readAgain`, and the merge by `merged`
- `apps/desktop/test/daemon-record-reads.test.ts` "keeps what the worktree says of the frame": the place and the log stand on the daemon's read having ended, shown reached by the answer to `readLists` that `listsRead` awaits
- `apps/desktop/test/daemon-repositories-records-place.test.ts` "names, in a plan that moves the check, a work item whose records git could not read": the broken link stands on the daemon having read the branch's head, shown reached by the `until` at line 268, and the plan by the answer to `planRecords`
- none in the other changed cases of `apps/desktop/test/commit-files.test.ts`: each awaits its own reads

## Nits

| What differs | Location |
|---|---|
| *A failed list.* says that no reader asks its own command after a failed list. Each does since 55cd1e220 | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-1.md:19` |
| *For the next phases.* says that a case that refuses a read of a commit's records names `ls-tree -r -t` or `cat-file blob`. A stand-in that refuses that alone now refuses nothing a reader is told of, since the reader's own command answers: it has to refuse both, as `daemon-record-reads.test.ts:480` does. A case that holds or counts a read is as the sentence says | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-1.md:26` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every other test file passes. The files the two rounds and the build ran are most of those that put a git of their own on the path, and not the suite | `apps/desktop/test` | the broad run of the orchestrator, already an open row of `gaps.md` |
| What the changed and new cases take on GitHub's runner, which has not run them. The round measured on a loaded Mac and with a git slowed on purpose | `apps/desktop/test` | the orchestrator, by the run of `frame/plan.md` phase 4 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs <the twelve files: the eleven of round 1 and watch-merge-persons>` | 155 cases passed |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs <the twelve files>` | 155 cases passed, the longest at 26.6 s of its 60 |
| `PATH=<bin>:$PATH OWLERY_TEST_SLOW=1 SLOW_LIST=0.1 SLOW_TEXT=0.1 SLOW_ALL=0.1 node scripts/test-in-electron.mjs <nine of the twelve files>` | 123 passed, and one case of `watch-merge-persons.test.ts` that the pass did not change ran into its 60 s |
| `PATH=<bin>:$PATH SLOW_LIST=0.5 SLOW_TEXT=0.5 SLOW_ALL=0.5 node scripts/test-in-electron.mjs <the twelve files>` | every case of `commit-files.test.ts` and `daemon-commit-files.test.ts` passed. 23 cases of `chain-route-left`, `daemon-reads-records`, `daemon-wait-stop` and `daemon-wait-word` failed at a wait of 30 s or a limit of 60 s, and the setup of `watch-merge-persons` and `daemon-line-comments` ran out |
| `PATH=<bin>:$PATH SLOW_LIST=2.4 node scripts/test-in-electron.mjs <the twelve files>`, finding 2's first command over one file more | 155 cases passed |
| `PATH=<bin>:$PATH SLOW_LIST=5 SLOW_TEXT=5 node scripts/test-in-electron.mjs test/commit-files.test.ts test/daemon-commit-files.test.ts`, in place of finding 2's second command at 2.4 s | 22 cases passed: S1 in 115 s, the shallow clone in 51.4 s, and the next longest under the limit of 60 s in 46.2 s |
| Breaks of `commit-files.ts`, one at a time, each over `test/commit-files.test.ts` with its 21 cases | without the check of `ended`: 3 failed. Without `?? ask()` after a text: 2. A failed list thrown in place of the reader's own command: 6. The two keys made one: 1. A failure kept: 3 |
| `node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts` with the `fileReadAt` of `daemon-reads.ts#inspectionRead` taken out | "says that git failed where it fails at the inspection" failed and 12 passed |
| Round 1's probe of a file's id named as a commit | `fatal: not a tree object` from both readers, before and after the text is kept, in the form of a list too |
| Round 1's probe of a lost tree of another work item | `fileAt` and `fileReadAt` give the plan, as `git show` prints it |
| The four readers, twice each, where git refuses the list, the text, or every `ls-tree`, `cat-file` and `show` | one git more than the base starts at each read, and a second one at the read that finds no list kept. The second time gives the same answers and starts no more than the first. 40 readers at once: 51, 41 and 41 gits |
| The same with each refusal after 2 s | 4.1 to 4.4 s where both gits are refused, and 2.1 to 2.3 s where the reader's own answers |
| The four readers with no git on the path, then with it back; and in a folder that is gone | `null` and `spawn git ENOENT` as each reader gives a failure, then the files |
| A record of 257 MB | `null` and `stdout maxBuffer length exceeded`, in 1.5 to 2.3 s, and another file of the commit reads |
| A list and a text whose git prints a part and is killed | the whole text by the reader's own command, and the next read runs the memory's `cat-file` again, since nothing was kept |
| The daemon's close while a reader's own command runs after a failed list | the read ends at once with "git show was ended as Owlery's daemon closed" |
| `node scripts/test-in-electron.mjs test/release-dialog-word.test.ts test/role-session-proposal-dialog.test.ts test/settle-dialog.test.ts test/answer-dialog.test.ts` | 9 cases passed, and the one of `role-session-proposal-dialog.test.ts` is skipped without its person's run |
| `node scripts/test-in-electron.mjs <34 files>` of the layers `process`, `daemon` and `pty`: `settle`, `settle-removal`, `archived-record`, `branch-record`, `agenticseal-changes`, `daemon-release-left-out`, `daemon-gone-reads`, `prerequisites-turn`, `turn-bounds-path`, `chain-run-files`, `watch-merge-unread` and others | 446 cases passed |
