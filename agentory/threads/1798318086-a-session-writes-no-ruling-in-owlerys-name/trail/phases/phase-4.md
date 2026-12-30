# Phase 4: 1798318086-a-session-writes-no-ruling-in-owlerys-name

## What this phase found

**What the next daemon reads against.** The daemon keeps the texts it holds of the records in its run folder, one file for each work item (`apps/desktop/src/daemon/session-texts-kept.ts`). It writes the file as the stage begins, with no text, as the session's process starts, at each write of its own, at the session's end and right before it writes its own text back. The next daemon goes on from the file (`apps/desktop/src/daemon/cut-session-records.ts`), with the code of a stage that ended (`apps/desktop/src/daemon/session-put-back.ts`). Judged against S7 and *Scope* item 7.

**What each step decides by.**

| What asks | What it decides by | What the step after it decides by |
|---|---|---|
| The daemon's start | the cut stage, the kept commit and the kept file. Where the texts are held, the stage says that its records are left to look at (`ChainStage.recordsLeft`) | every wait of phases 1 to 3 reads that one field, so a word, a route and a push wait with no predicate of their own |
| The chain's start, before anything reads the worktree | the held texts and the branch the worktree stands on | the run's turn puts back once more what stands otherwise and commits, before `finishCut`, so no commit takes the session's text |
| A merge, the press that opens the pull request and the watch's rewrite of the body | the same texts, and the process id on the stage: while it stands, the session may still write | the act reads the head again once the commit stands |
| A second look, after a daemon ended in the middle of the first | the edits the first one kept. Each that still stands as the session left it is written over | what Owlery or the person wrote after the first look is no edit of the session's, and stays |

The head the session left is the one the daemon before read as it closed. Where that daemon crashed, it is the one the next daemon finds, and it is kept before Owlery's first commit, so a commit made by hand between the two is given back with the session's, as S7 has it, and H1's grounds say so.

**Departures from the frame.**

- S7 names the chain's next stage and a merge Owlery asks. The press that opens the pull request and the rewrite of its body are held too, since phase 2's repair put them behind the same read (`cut-stage-files.ts#CutStageFilesSubject.beforeTaking`).
- The stop over what a cut build committed is removed with its field in the kept read (`ReadsBefore.stopped`). The head gets the record back, so the stop would refuse nothing. A build that an earlier build of Owlery left cut is built again over that commit, with the decision that nothing was read. Judged against *Cases left out*, the row on a change an earlier build left.
- The statements of `## Rule changes` are written in the rule it names, and three statements beside it were false of the time between two daemons. The build rewrote them in both editions, though no row of `## Rule changes` names the first: `docs/architecture.md`, the rule that opens "A start of the chain never writes over a record"; `docs/aicd.md`, the edit of `routing.md` by hand and the mark written by hand.

**Gaps of the frame filled.**

- Until the put-back is committed, the person's words in the window and a change of the route wait, as after a stage that put nothing back. The frame gives that for H4 alone. A word committed before it would take the session's text along.
- Where git refuses the commit that gives the head back, the chain stops and tries again at each start. No kept commit is made of it: the kept texts and the first look hold all it needs.
- A stage whose commit the daemon keeps was looked at before that commit was made, so nothing is read of it here.
- No decision says that nothing was read once the work has merged, for a stage of which no text was kept. Every work item merged with a cut stage under an earlier build would get one at the first start of this build.
- A commit made after the head that the daemon before had read is no session's. Each record it changed is held as it has it, and H1 says so of a record the session had committed too. S7 has the grounds say that the reads tell nobody apart between two daemons, which is true of a change with no commit and of a crash. The first build of this phase wrote the older text over such a commit, and two cases of `cut-files-merge.test.ts`, whose person finishes the phases by hand after the end, showed it. Judged against the rule of `docs/architecture.md` that a commit of the person's settles a record.
- The rename of a branch while a cut stage waits for the look gives the held text the new name (`renamed-routing.ts`), or the put-back would take the name out again.

**The files a test writes by hand.** `cut-work-item.ts` holds the work item of `cut-stage-files.test.ts`, which both files of cases read. It writes the marker that nothing has to be read, since the cases of `cut-stage-files.test.ts` are of what `run-files-kept.ts` keeps. `cut-files-merge.test.ts` writes the same marker beside the stage it stores by hand.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` names 734 test files for the change, most through one import of the daemon. Of those outside the layers `pty` and `app`, 171 ran at `002ab61fd`: each that names a changed module or what it exports, the kept files of the run folder, a cut stage or the chain's fixtures, that counts git's processes, or that checks the citations, the documents and the sizes. The others were not run here. Two of them failed there. `cut-files-merge.test.ts` stored a cut stage by hand with no text kept, and so got the decision that nothing was read; two of its cases then showed the commit made by hand between the daemons (*Gaps of the frame filled*). `unruled-questions.test.ts` handed the subject no read of the sessions. Both are fixed. After the last change of a source file, the 54 of those files that read it, that name a record, a cut stage or a merge, or that check the documents and the sizes ran at `e68210a55` with the two test commits after it, and 768 cases passed. The files of the layers `pty` and `app` are left to the broad gate too.

The new cases seen red, each with `agentic mutate <file> --timeout 0 --cwd apps/desktop --replace <pair> --tests "node scripts/test-in-electron.mjs <test files>"`, the pair described:

| File | Break | Test files | Result |
|---|---|---|---|
| `apps/desktop/src/daemon/cut-session-records.ts` | the cut stage does not say that its records are left; a text that does not read owes nothing; an earlier build's stage is told of after a merge, and of none before one; a process that may still run holds nothing; nothing marks the stage as told; the stage says for ever that its records are left; a kept commit's stage is looked at; the head is given nothing back; the words of the stage's own end are not known; a kept text is not held again after a look that failed; a put-back that failed passes, before a stage and at a start; the session's commits are not read | `test/cut-session-records.test.ts` | red, all fourteen |
| `apps/desktop/src/daemon/cut-session-records.ts` | the head found is not kept | `test/cut-session-records.test.ts` | survived first. Red with a case of a commit made after a look that failed |
| `apps/desktop/src/daemon/cut-session-records.ts` | a later commit is not looked for; the head's text is held whatever the line ends; the worktree's text is held whatever it is; the decision does not say that such a commit settled a record | `test/cut-session-records.test.ts` | red, all four |
| `apps/desktop/src/daemon/session-texts-kept.ts` | the form is not read; the marker reads as no text; a head that git did not name passes; a file that is not there reads as one that does not read | `test/cut-session-records.test.ts` | red, all four |
| `apps/desktop/src/daemon/session-texts-kept.ts` | another stage's file is taken | `test/cut-session-records.test.ts` | survived first. Red with a file of another stage |
| `apps/desktop/src/daemon/session-put-back.ts` | a look kept by the daemon before is not gone on from | `test/cut-session-records.test.ts`, `test/chain-session-records.test.ts` | red |
| `apps/desktop/src/daemon/session-put-back.ts` | what the session staged stays in the index | the same two | survived first. Red with a staged file in the cases of `test/cut-session-records.test.ts` |
| `apps/desktop/src/daemon/session-record.ts` | the next daemon's own writes are not heard; the look is not kept; an edit that no longer stands is written over; a second look is taken; a commit that removed a record leaves the older text held | `test/cut-session-records.test.ts` | red, all five |
| `apps/desktop/src/daemon/cut-stage-files.ts` | the texts do not let a merge look; a session that may still run holds nothing; the head's gives are not taken; a refused commit lets the chain go on; the stage is not marked as told; the words of the stage's own end are not known; a put-back that failed passes | `test/cut-session-records.test.ts`, `test/cut-stage-files.test.ts` | red, all seven |
| `apps/desktop/src/daemon/cut-stage-files.ts` | the texts alone owe nothing; the commit has the subject of the unruled questions | `test/cut-session-records.test.ts` | both survived first. Red with cases where nothing is kept of the files another program runs |
| `apps/desktop/src/daemon/renamed-routing.ts` | the new name is no change of the held text | `test/cut-session-records.test.ts` | red |
| `apps/desktop/src/daemon/daemon-chain-stage.ts` | the texts are not kept; the file stays after the stage | `test/chain-cut-records.test.ts`, `test/chain-session-commits.test.ts` | red, both |
| `apps/desktop/src/daemon/daemon-chain-start.ts` | the texts are not held from the start; the start puts nothing back | `test/chain-cut-records.test.ts` | red, both |
| `apps/desktop/src/daemon/daemon-chain-run.ts` | the turn commits before the put-back is told | `test/chain-cut-records.test.ts`, `test/chain-cut-files.test.ts` | red |
| `apps/desktop/src/daemon/daemon-wiring-work-items.ts` | the file stays when the work item is deleted | `test/chain-cut-records.test.ts` | red |
| `apps/desktop/src/daemon/daemon-wiring-work-items.ts` | a new work item does not remove the file of an old one with its number | `test/chain-cut-records.test.ts` | survived: the file names its work item by the time it was made, so the new one reads it as none |

The daemon's cases hold with the put-back 2 s slower, which no case is meant to notice:

```
agentic mutate apps/desktop/src/daemon/session-put-back.ts --timeout 0 --cwd apps/desktop --replace <a wait of 2000 ms before the look> --tests "node scripts/test-in-electron.mjs test/chain-cut-records.test.ts test/chain-session-commits.test.ts test/cut-files-merge.test.ts"
SURVIVED: the cases passed against the mutation, so nothing they run watches this unit (1136.4s)
```

**The account of the search**, from the top of the tree. The first three name what the phase removed or changed, the fourth the statements that Owlery puts nothing back, the fifth the time a hand's edit counts as the person's:

```
git grep -n -E "notTheBuilds|a commit of the phase changed a record|kept\.stopped" -- apps docs scripts
git grep -n -i -E "cut (stage|build|one)[^.]*(gives|gets|get|put)[^.]*(back|nothing)|no commit gives" -- apps/desktop/src apps/desktop/test docs ':!docs/*.ko.md'
git grep -n -E "끊긴 (단계|빌드)" -- docs
git grep -n -E "nothing (of|was) .*put back|put nothing back|closed puts nothing" -- apps/desktop/src docs ':!docs/*.ko.md'
git grep -n -E "by hand while|no stage's session|세션이 돌지 않" -- docs
```

Left standing, each with why:

- `apps/desktop/src/daemon/build-stages.ts`, "a commit of the phase changed a record the build does not write", with its cases in `build-stages.test.ts` and `chain-session-commits.test.ts`: the failure of a build that ended, which this phase does not change
- `apps/desktop/src/daemon/planted-gitlinks-kept.ts`, `kept.stopped`: a field of another file, on a planted repository
- `apps/desktop/src/daemon/cut-commit.ts`, `session-left.ts` and `stage-commit.ts`, "put nothing back": a stage that ended while the worktree stood elsewhere
- `docs/architecture.md`, "What Owlery's own code wrote meanwhile stays", with "a change made by hand while no stage's session runs is the person's": the same rule states the time between two daemons further on
- `docs/architecture.md` and `docs/design.ko.md`, the other sentences on a cut stage: its conversation, its cost, the files another program runs, its unsigned commits, its line in the inbox. The phase changes none of them
- `docs/roadmap.md` and `docs/roadmap.ko.md`: what an earlier release did
- `frame/design.md`, `frame/plan.md` and `user-flow.md`: another party's, named in the hand-back

Cases that drive another program:

- `apps/desktop/test/chain-cut-records.test.ts` "stands as Owlery held it before the next session begins": the mark and the end of the daemon stand on the session having written, shown reached by the wait at line 69; the reads stand on the chain at rest, shown reached by the wait at line 93
- `apps/desktop/test/chain-cut-records.test.ts` "stands so after a round too": the end of the daemon stands on the session having written, shown reached by the wait at line 69; the reads stand on the chain at rest, shown reached by the wait at line 104
- `apps/desktop/test/chain-cut-records.test.ts` "stays, and one decision says before the next session": the removals stand on a daemon that has closed, shown reached by the wait at line 71; the reads stand on the chain at rest, shown reached by the wait at line 115
- `apps/desktop/test/chain-cut-records.test.ts` "holds the chain and the person's words": the first word and the start stand on the chain stopped with why, shown reached by the wait at line 124; the last word stands on the chain at rest, shown reached by the wait at line 130
- `apps/desktop/test/chain-cut-records.test.ts` "has its kept text go with the work item": the delete stands on the chain stopped with why, shown reached by the wait at line 140; the read of the folder stands on the answer to the delete
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the next daemon": the end of the daemon stands on the session having committed and on the stage at work, shown reached by the waits at lines 192 and 193; the reads stand on the chain at rest, shown reached by the wait at line 196
- none in `apps/desktop/test/cut-session-records.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/session-record.test.ts` and `apps/desktop/test/cut-work-item.ts`: they call the modules on a repository of their own and wait for each call
