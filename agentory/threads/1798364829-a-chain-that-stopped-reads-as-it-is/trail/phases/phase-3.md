# Phase 3: 1798364829-a-chain-that-stopped-reads-as-it-is

## What this phase found

**The choice of row 12 of `frame/plan.md` *Alternatives considered*: the words are committed inside `ChainRunSubject.runBuild` of `apps/desktop/src/daemon/daemon-chain-run.ts`, once before the prompt is built and once after it, and the turn is read again after a commit.** The second ask is there because the prompt runs the repository's listing of tests, which can take minutes. A turn read again builds the prompt at the head that holds the word, so no prompt names an older head. The commit is `WordSubject.commitWords` of `apps/desktop/src/daemon/daemon-word.ts`. It shares its body with the commit a word gets where no chain runs, so the subject, the routing and the framer's row are one code. This was judged against S13 to S15.

**A word that still reads as owed after its commit is not asked for again in that turn.** Where git cannot read the record at the head, every word reads as owed, and the chain would have read its turn again without end. The build goes on instead, and a case holds it.

**A commit that fails is not tried twice for one build where nothing changed.** The second ask leaves such a word to the wait every failed try has, which a new text of the record or another head ends. S16's line needed a change of what the lists say: while a chain ran they said only that the word waits for the chain. They now say the last failed try's reason, as `owedWaits` of `apps/desktop/src/daemon/word-tries.ts` gives it. The frame states the line and not this function, so it is a gap filled.

**What is the person's word alone is read by writing it again.** `wordsAlone` of `apps/desktop/src/daemon/decision-record-text.ts` writes each owed word into the head's text with the writer the person's act uses, and compares the bytes. This is H2, and it needs no list of the lines a word may write.

**H2 names `decisions.md` alone, and a framer's answer whose commit failed leaves its row in `frame/questions.md` too.** S16 promises that the build goes on there and S15 that the row goes with the answer, so a build accepts that file where it is the head's with the rows of those answers and nothing else but their days (`answeredRowsAlone` of `apps/desktop/src/daemon/frame-answers.ts`). This is a gap of the frame, filled, for the round to read.

**A routing that an answer rewrote stays refused where its commit failed.** H2 says that every other record is refused as it stands, and S16 says that the build goes on, so the two meet here. The build stops over `routing.md`, the daemon tries the commit again once the chain stopped, and "Continue chain" goes on after it. The policy document and `changelog.md` say so.

**A build that failed commits the word with its steps and questions.** The act in `apps/desktop/src/daemon/daemon-chain-stage.ts` left them uncommitted wherever the record held a change, since that change was a session's. It asks now whether the change is the person's word alone. The frame did not name this act.

**S17 asks for a case of an answer during a build, and no such answer can be given.** The order runs no build while a question of the record stands open, and an answer is taken for an open question alone. So the daemon cases of S17 take a reversal and a step. The answer in the commit of the build's record is held by S16's case, whose answer waited through the whole build, and by the case of `apps/desktop/test/build-stages.test.ts`. This is read in `stepOwed` of `apps/desktop/src/daemon/chain/step.ts` and in `apps/desktop/src/daemon/word-taken.ts`.

**Which sessions know a word.** A word committed before the build's session stands at the head the prompt names. A word given later is in no prompt of that session. The next build and the next round read the record that holds it, and a reversal owes a fix pass after the round. No gate, round or verdict is taken between the two, since the build's record is the next commit.

**What the control and the act decide by.** The marks and sentences of the lists decide by the daemon's last read of what is owed, and by what runs. The acts read again in the worktree's turn.

| State | What the act before the build does | What the build's record does |
|---|---|---|
| nothing owed at the head | no commit | its own paths |
| the word stands in the file and a commit made it meanwhile | reads the turn again | its own paths |
| a session of the work item works by then | reads the turn again, which waits for it | not reached |
| a hook refuses, or git's lock is held | the lists say why, and the build goes on | carries the word |
| git cannot read the head's record | commits, and goes on where the word still reads as owed | stops with git's words where the file is loose |
| the daemon ended before the commit | the next daemon's chain finds the word in the tree | not reached |
| the daemon ended during the record's commit | not reached | the kept commit is finished at the next start, and a word given since is owed then |
| the stage runs twice | the word is at the head, and is owed no more | its own paths |
| a word that another writer's change stands beside | the commit takes the file whole, as S18 says | refuses, and the word stays in the file |

**#2037's seam stands as the frame has it.** A session that commits `decisions.md` itself still stops the build, and a mark a session wrote in the bytes of a word reads as the person's.

**No sentence or citation of the frame that this phase stands on had stopped holding.** The row of `docs/product.md` that the orchestrator's notes name was already corrected in both editions at `a1c53dc69`.

**R2 and R4.** The statements the frame lists are rewritten. Three more stated the old fact and are rewritten too: the comment of `WordOwed` in `apps/desktop/src/shared/protocol-work-item.ts`, the one of `recordFailed` in `apps/desktop/src/daemon/daemon-chain-stage.ts` and the one of `owedWaits` in `apps/desktop/src/daemon/word-tries.ts`.

**The account of the search**, for the words committed while the chain runs, and for the changes that refuse a build:

```
git grep -nE "next stage's commit|commits no person's word|chain is not running|chain runs, between two|체인이 돌고 있지 않을 때" -- docs apps/desktop/src apps/desktop/test
git grep -nE "record the build does not write|records other stages write|다른 단계가 쓰는 기록" -- docs apps/desktop/src
git grep -nE "commitOwed|each stage's commit carries|no commit holds to a record|while the chain runs" -- docs apps/desktop/src apps/desktop/test
```

- `apps/desktop/test/chain-start.test.ts`, "commits no person's word by itself while the chain runs, between two stages too": it stands as the frame's table says, since a round comes next in that case. Its title reads wider than that.
- `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts` and `apps/desktop/src/daemon/decision-carry.ts`: they cite `commitOwed` for the commit where no chain runs, which stands.
- the other places the last search prints are of a start, a merge, a control or a change of the route while a chain runs, and none is of a person's word.

The new daemon cases were seen red against the code before the phase. The two cases of a session at work and of a word that still reads as owed came after that run, and the breaks of `commitWords` below read them red. Each command here ran in `apps/desktop`, but for the first, which ran at the repository's top.

```
agentic red --timeout 2400 --from a1c53dc69 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-word-during-build.test.ts'" apps/desktop/src
agentic red: red (exit 1 with the paths as a1c53dc69 holds them, exit 0 at HEAD 4f9f2fa12; 0 of 1 paths did not stand at a1c53dc69, and 0 files of HEAD's were taken out; 310.0s)
```

Each unit was broken. Two breaks survived at first. The one of `wordsAlone` changes nothing, since a text no commit holds also fails at the first word written into it. The one of `answeredRowsAlone` got an assertion, and then read red.

```
agentic mutate src/daemon/decision-record-text.ts --timeout 1700 --replace <seven breaks of wordsAlone> --tests "node scripts/test-in-electron.mjs --bail 1 test/decision-record-text.test.ts" --out <scratch>/m1
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (19.5s)
```

```
agentic mutate src/daemon/frame-answers.ts --timeout 1700 --replace <two breaks of answeredRowsAlone> --tests "node scripts/test-in-electron.mjs --bail 1 test/frame-answers.test.ts" --out <scratch>/m2
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (8.6s)
```

```
agentic mutate src/daemon/frame-answers.ts --timeout 1700 --replace <the break that survived> --tests "node scripts/test-in-electron.mjs --bail 1 test/frame-answers.test.ts" --out <scratch>/m8
red: the cases failed against the mutation (exit 1) (4.6s)
```

```
agentic mutate src/daemon/word-tries.ts --timeout 1700 --replace <two breaks of the new line of owedWaits> --tests "node scripts/test-in-electron.mjs --bail 1 test/word-tries.test.ts" --out <scratch>/m3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.0s)
```

```
agentic mutate src/daemon/build-stages.ts --timeout 1700 --replace <five breaks of wordPaths and its two calls> --tests "node scripts/test-in-electron.mjs --bail 1 test/build-stages.test.ts -t 'no draft and no change a build is refused over'" --out <scratch>/m4
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (28.8s)
```

The seams were broken too: each of the two asks of `runBuild` taken out, the first asked without its answer read, the wait after a failed try, what `commitWords` answers, the rows and the routing left out of the commit, and the condition of `recordFailed`.

```
agentic mutate src/daemon/daemon-chain-run.ts --timeout 1700 --replace <three breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-word-during-build.test.ts" --out <scratch>/m5
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (164.3s)
```

```
agentic mutate src/daemon/daemon-word.ts --timeout 1700 --replace <five breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-word-during-build.test.ts" --out <scratch>/m6
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (328.7s)
```

```
agentic mutate src/daemon/daemon-word.ts --timeout 1700 --replace <a session at work read as no reason to turn again> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-word-during-build.test.ts -t 'only once that session'" --out <scratch>/m9
red: the cases failed against the mutation (exit 1) (11.0s)
```

```
agentic mutate src/daemon/daemon-chain-stage.ts --timeout 1700 --replace <two breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/chain-word-during-build.test.ts test/chain-failed-questions.test.ts -t 'leaves no phase record|are written beside the change a build left'" --out <scratch>/m7
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.1s)
```

The phase's runs, in `apps/desktop`, each block holding the command and then what it printed with its exit code. The first set holds each test file the phase changed and the files that name what it changed, and it ran at `37e238a1e`.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/build-stages.test.ts test/chain-branch-name.test.ts test/chain-build-cut.test.ts test/chain-build.test.ts test/chain-command-shared-commits.test.ts test/chain-command.test.ts test/chain-cut-files.test.ts test/chain-failed-gate.test.ts test/chain-failed-questions.test.ts test/chain-failed-steps.test.ts test/chain-role-signing.test.ts test/chain-route-change.test.ts test/chain-route-left.test.ts test/chain-stage-recorded.test.ts test/chain-start-beside.test.ts test/chain-start-refusal.test.ts test/chain-start-stopped.test.ts test/chain-start.test.ts test/chain-word-during-build.test.ts test/citations.test.ts test/commit-reads.test.ts test/cut-commit.test.ts test/cut-files-merge.test.ts test/cut-stage-files.test.ts test/daemon-creation-panes.test.ts test/daemon-inbox-reads.test.ts test/daemon-inbox.test.ts test/daemon-late-reversals.test.ts test/daemon-merge-leaves.test.ts test/daemon-open-pull-request.test.ts test/daemon-reads-branches.test.ts test/daemon-reads-build-commits.test.ts test/daemon-reads-record-file.test.ts test/daemon-reads-records.test.ts test/daemon-word-panes.test.ts test/daemon-word-questions.test.ts test/daemon-word.test.ts test/decision-record-text.test.ts test/decisions-and-questions.test.ts test/file-sizes.test.ts test/frame-answers.test.ts test/last-look.test.ts test/role-session-run-files.test.ts test/role-session-stopped.test.ts test/role-session.test.ts test/shared-state.test.ts test/stage-questions.test.ts test/stage-records.test.ts test/view-decisions.test.ts test/view-line.test.ts test/word-commit.test.ts test/word-tries.test.ts test/worktree-stands.test.ts
Test Files  50 passed | 3 skipped (53); Tests  832 passed | 14 skipped (846); exit 0
```

The three files skipped run on the person's own command line tool and only in a run that asks for them. `node scripts/tests-reading.mjs` printed 569 files for the changed paths, since most of the suite reads `apps/desktop/src/shared/protocol.ts`, and the others are the broad run's.

The new daemon file, slowed. The first run read the case of the refused word red: the daemon first read the branch's head between the refused try and the second ask, which is a reason to try again at once, and the hook refuses once. The case now starts once the daemon has read the head, and the second run is at `af137bfc3`, as is the last one.

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-word-during-build.test.ts
Tests  1 failed | 9 passed (10); exit 1
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-word-during-build.test.ts
Tests  10 passed (10); exit 0
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-word-during-build.test.ts test/daemon-word.test.ts test/citations.test.ts test/file-sizes.test.ts
Test Files  4 passed (4); Tests  54 passed (54); exit 0
```

```
pnpm run typecheck
exit 0
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The run on the real path is the orchestrator's, and it is bound to 40 minutes** for the app's build, the daemon's start, one build stage and the reads. Its steps:

1. Build the app and start it as `docs/architecture.md` *Measure before building* has an agent start it, on a repository made for the run.
2. Give it a work item with a committed frame: a plan of one small phase, `Implementation` answered with `crafter`, and a `decisions.md` with one decision that stands `decided` and one step that stands open.
3. Press what starts the chain, and turn the decision over right after the press.
4. Once the crafter's session works, mark the step taken.
5. Once the build has ended, read `git log --format='%h %s' --name-only <base>..HEAD` in the worktree. The reversal has a commit of its own, "chore: record the person's reversal of decision 1", that stands before the session's first commit. The commit "chore: record phase 1 of the build" holds `decisions.md`, with the step `taken`.
6. Read in the window that the chain went on to round 1, and that the line says no word waits.

Where the reversal reaches the daemon only once the session's prompt stands, the phase's record commit holds it, and the run shows the second half of the promise alone. Step 3 is then taken again on a second work item.

Cases that drive another program:

- `apps/desktop/test/chain-word-during-build.test.ts` "given while the chain starts": the word stands on the start being under way, shown reached by the wait for `held.waiting()` in `duringStart`; the reads of the branch and of the prompts stand on round 1 having ended, shown reached by the wait in `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "answered while the chain starts to the route's question": the answers as in the case before; the reads stand on the commit of the phase's record, shown reached by the wait for its subject
- `apps/desktop/test/chain-word-during-build.test.ts` "given between two builds": the word stands on the chain's turn after phase 1, shown reached by the wait for `between.held?.waiting()`; the reads stand on round 1 having ended, shown reached by the wait in `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "left by a daemon that ended before its commit": the write of the word stands on the first daemon having ended, which `d.close()` awaits; the start stands on the next daemon's client, shown reached by the wait for `ready`; the reads as in the case before
- `apps/desktop/test/chain-word-during-build.test.ts` "given while the build's prompt is made": the word stands on the read of the worktree's changes once the chain runs, shown reached by the wait for `held.waiting()`; the reads as in the case before
- `apps/desktop/test/chain-word-during-build.test.ts` "is committed, and the build starts, only once that session": the session's start stands on the turn's read of the head's record, shown reached by the wait for `held.waiting()`; the read that no build started stands on the chain's sentence that it waits for that session, shown reached by the wait for it; the reads after `end()` stand on round 1 having ended, shown reached by the wait in `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "holds the chain in no loop": the word and the reads as in the first case
- `apps/desktop/test/chain-word-during-build.test.ts` "lets the build go on, stands marked as not committed": the start stands on the daemon's read of the branch's head, shown reached by the wait for it; the word and the reads as in the first case; the read of what the lists say stands on the refused try, shown reached by the wait for `retry` inside the session's work; the read that no word waits is itself a wait
- `apps/desktop/test/chain-word-during-build.test.ts` "is held by the commit of the phase's record": the word given while the session works is given from inside its work; the one given after stands on the record's read of the worktree's changes, shown reached by the wait for `held.waiting()`; the reads as in the first case
- `apps/desktop/test/chain-word-during-build.test.ts` "that asks a question and leaves no phase record": the word is given from inside the session's work; the second start stands on the failed build, shown reached by the wait for `stopped`; the reads as in the first case
- none in `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/word-tries.test.ts`: functions called with values; `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/build-stages.test.ts`: functions called over a folder and a repository of the case, with git run to its end
