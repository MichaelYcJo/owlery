# Review round 6: 1798312220-a-stopped-merge-says-why

```aicd
target: 7f4ca2c7da6add569835649e34d5f8a158af9e6d, fixes c8a2379c9..7f4ca2c7da6add569835649e34d5f8a158af9e6d
```

## Findings

### 1. Three records say that the line reads "Working" while an agent of a pane holds the merge of the base, and it reads "Cleared" where a newer pane of the work item is open

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1798312220-a-stopped-merge-says-why/changelog.md:33`, `agentory/threads/1798312220-a-stopped-merge-says-why/frame/design.md:109`, `agentory/threads/1798312220-a-stopped-merge-says-why/gaps.md:81`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r6l.test.ts`, a probe of the clone; read `apps/desktop/src/shared/line-state.ts:22`, `apps/desktop/src/shared/line-state.ts:169`, `apps/desktop/src/shared/line-state.ts:193`, `apps/desktop/src/daemon/daemon-work-items.ts:788`, `apps/desktop/src/daemon/chain-start-refusal.ts:234`
```

Why it matters: the start is refused for an agent of any pane of the work item (`WorkItemsSubject.paneAgentWorks`). The line reads its newest live pane alone (`lineSession`, rows 6 and 14 of `lineState`). In the probe a cleared work item holds two panes, the older with an agent that has not ended and the newer with a finished turn. The line is `cleared`. With the one pane it is `working`.

The table lets nobody be called for such an agent because the line says it. Where a newer pane is open, that ground does not hold: an agent left in the older pane keeps the merge under "Cleared" with nobody told, until the person closes that pane. That is what the inspection was withheld for, in a rarer state. A pane's stage is another matter: its row of the line reads every pane, so "Working" is true of it.

The records can say so, since the pull request's own sentence names the agent and that closing the pane ends it. A call for an agent left there would need to tell it from one at work, which nothing does, so the text is the fix.

```md
<!-- changelog.md, the third row under "What to know" -->
- While a pane of the work item runs a stage, or an agent its session started has not ended, the merge of the base waits, also where that stage or agent never ends by itself. The line reads "Working", except for an agent of an older pane while a newer pane of the work item is open: the line then reads the newer one, and can say "Cleared". The pull request says what it waits for. Closing the pane ends it.

<!-- frame/design.md, *What refuses the merge of the base*, second row, "What ends it" -->
itself. One that was left there ends as the person closes the pane, but nothing tells it from one at work, and the line reads "Working". For an agent it does so only in the newest pane, which is the one the line reads: beside a newer pane the line can say "Cleared", and the pull request alone names the agent. A call for each stage at work would cost the person more than that wait

<!-- gaps.md, *Not done* -->
- **A stage or an agent that a pane's session left keeps the merge of the base waiting with nobody told.** The line reads "Working", since nothing tells such a one from a stage at work. For an agent of an older pane beside a newer one the line reads the newer pane, and can say "Cleared" (`apps/desktop/src/shared/line-state.ts#lineSession`). The pull request names the agent then. Closing the pane ends it.
```

```aicd
verdict: fixed cb9d9a25f
answer: By the record's texts, in all three places, and the nit on a body refused for a second fault in `gaps.md`.
```

### 2. The comment of `RefusalEnds` says a refusal that an earlier row of the line names is `itself`, and two such refusals are `person`

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-start-refusal.ts:49`
evidence: read `apps/desktop/src/daemon/chain-start-refusal.ts:275`, `apps/desktop/src/daemon/daemon-chain-start.ts:361`, `apps/desktop/src/shared/line-state.ts:180`, `apps/desktop/src/shared/line-state.ts:181`
```

Why it matters: a branch that took another work item's commit has a row of its own, `took`, before the merge's, and its refusal is `person`. So is a repository a stage planted, over which the chain stands stopped, a row before the merge's too. Whoever adds a refusal decides its value by this comment. By its rule they would mark such a one `itself`, and a merge that only the person can let go would then have no notification.

The code is right: `took` has no notification of its own, and `callsPerson` leaves a stopped chain out. Only the sentence goes.

```ts
 * person by it (`daemon-bring-up.ts#BringUpSubject.onTip`). What a chain's
 * open questions and a stage or an agent of a pane refuse is `itself` though
 * the person may have to end it, since the work item's line asks for the
 * answer, and nothing tells a stage or an agent that was left from one at work.
 */
```

```aicd
verdict: deferred #2016
answer: The stop of round 3 takes no fix of a `should` in this part. The row of phase 5 in `frame/plan.md` takes the comment, by this finding's text. The code is right as it stands.
```

## Confirmations

What matched: the two reasons of the withheld inspection. The work item of its probe, cleared with one loose file and no chain, now stands under `waiting`, `merge` with `personHold` `start`, and goes on by itself once the file is gone. The three cases read the tip's sentence and then the start's, as `onTip` gives them.

What matched: the table *What refuses the merge of the base*, row by row, against `whyNoStart`, `beginChain`, `takeBackHanded` and `startBringUp`. Each refusal of theirs has a row, and each `ends` is the table's, but for the line of finding 1. An error of git, of a file or of the store is `read` and counts to the hour. A stopped chain always has its own row of the line, before the merge's, so the refusals that stay silent there are asked.

What matched: who is called and when. The rest wait of the watch counts from the end of a read and the first refusal's time from within it, so the second read always comes at least that wait later. The first time is dropped by a start that goes through and by a read whose merge is not held on the tip. It stands over a session's turn between two refusals, as the case at line 273 of `daemon-bring-up.test.ts` asks. So a turn that ends more than five minutes after the first refusal, with its files loose, calls the person at the next read. The design's "at two reads" says no more, and with a window open only the line moves.

What matched: the hold let go. A start that goes through drops it in the store, in the write that stores the chain. While GitHub does not answer, the refusal is asked anew on this Mac, without a start and without taking a merge back. R6a: after a restart, with GitHub silent and the file removed while no daemon ran, the hold was gone, and once GitHub answered the base was merged and pushed.

What matched: `body`. The body is asked for again at each read past the rest wait, through a list that fails and over a restart, with its reason kept, and the merge followed the repair with nothing pressed (R6e). GitHub's list cannot name a new pull request late here: Owlery finds a pull request through that list, and one it opened itself stands at the head it sent, so no write is owed. A push leaves the list as it was.

What matched: the sentences of `docs/architecture.md`, in both editions, `user-flow.md`, the other new sentences of `changelog.md` and `gaps.md`, and the comments of `PersonHold`, `HOLDS`, `mergeOwed`, `onTip` and `endedHere`.

What matched: the merge of the base with #2150. In each file both sides changed, every line and sentence of either side stands and none that neither wrote. The one line of each edition that differs from both is the `check:` line, which names the files of both. `whyNoStart` still refuses a merged pull request, which #2150's reading of commits after a merge leaves as it was.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the starts of a work item's chain, and `bringUpRefused` asks what refuses one of them.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch's read of a pull request, and the change carries the body's refusal into its judgment of the merge.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` holds the cases of the bring-up, and the added cases are of its refused start.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are six, each `paired`. The three of the rounds before stand for the reasons round 5 gives. The new three pair the title `%s` of `chain-start-refusal.test.ts:130` with the `%s` of `cut-files-merge.test.ts:208`, `left-steps.test.ts:180` and `left-steps.test.ts:285`: each is a table whose rows name the case, and no row of one stands in another.

Cases that drive another program:

- `apps/desktop/test/daemon-bring-up.test.ts` "waits for the person where a file no commit holds refuses the chain's start": the notice stands on the second refused read, shown reached by the wait at line 595, the push on the stage's rewrite, shown reached at line 602, and the merge on the call at line 610
- `apps/desktop/test/daemon-bring-up.test.ts` "keeps the wait for the person over a refused start while GitHub does not answer": the hold stands on a failed read, shown reached by the wait at line 626, and its end on a later one, at line 629
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's, with why the body was not written beside it": each hold stands on a whole read, shown reached by the answers at lines 124 and 129, and the merge on the wait at line 134
- `apps/desktop/test/daemon-merge-pass-left.test.ts`, the cases of lines 266 and 289, and `apps/desktop/test/daemon-merge-pass-limit.test.ts`, the case of line 178: each sentence stands on a read of the watch, shown reached by the wait for that very sentence in `reads`
- none in `apps/desktop/test/base-turn-reads.test.ts`, `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: judgments of values, or of a clone with no daemon; `apps/desktop/test/daemon-merge-leaves.test.ts`: its changed case drives the bring-up alone

## Nits

| Where | What differs |
|---|---|
| `frame/design.md`, S3 and the row `body` of H1 | S3 says that the person is told again at another reason. A body refused for a second fault, after the first was put right, is the same hold and is not told again. `gaps.md` says this of `start` and not of `body` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself gives for a workflow run that waits for an approval, whose status and conclusion the cases take from a stand-in | `apps/desktop/src/daemon/head-runs.ts` | the orchestrator, at a repository that asks for such an approval |
| Why the case of `daemon-bring-up.test.ts` that frees the turn where GitHub names no such branch timed out in an earlier full run | `apps/desktop/test/daemon-bring-up.test.ts` | the broad run, where it comes again |

## Probes

Each command runs in `apps/desktop` of a clone at the target. The files named `test_tmp_r6` print what they read and stay in the clone.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r6l.test.ts` | R6L, the line of a cleared work item: `working` with an agent in its one pane, `cleared` with that agent in the older of two panes, and `cleared` with a session at work in the older one |
| `node scripts/test-in-electron.mjs test/test_tmp_r6b.test.ts -t R6` | R6a: the refused start was told once over two starts of the daemon and a second loose file. R6c: a rebase under way read "Cleared" at the first refusal and "Needs you" at the next read past the wait, and the chain started once the rebase had ended |
| `node scripts/test-in-electron.mjs test/test_tmp_r6.test.ts` | R6e: a doubled marker line was told once over a restart, and the pull request merged after the repair |
| `agentic mutate src/daemon/daemon-bring-up.ts` with the hold of a daemon that starts again dropped, a stopped chain not left out, and `>=` of the rest wait made `>`, over the cases of #2016 in `daemon-bring-up.test.ts` | 3 mutants, 3 red |
| `agentic mutate src/daemon/daemon-chain-start.ts` with the drop of the hold at a start removed, over the same cases | 1 mutant, 1 red, on the hold the store still carries |
| `agentic mutate src/daemon/daemon-pull-request.ts` with the kept reason and the kept mark of a refused body dropped, over the case "whose marker lines the person doubled" of `watch-merge-persons.test.ts` | 2 mutants, 2 red |
