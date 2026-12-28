# Phase 1: 1798364829-a-chain-that-stopped-reads-as-it-is

## What this phase found

**H1 is `endingMerge` of `apps/desktop/src/shared/work-item-reads.ts`, and it gives the merged pull request.** It answers with the pull request and not with yes or no, since the daemon's three refusals name its number. The line's rule, the two places of the view, the foot, the notifications and the three presses each call it.

**The choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- Row 11, the words of the refusals. "Start now" answers "The work item's pull request #12 merged, so no step of its route is left to run.", the sentence the start of the chain already gives. "Start" of "Start without…" answers "Nothing was written: the work item's pull request #12 merged, so no build of it is left to start." "Stop" answers "Nothing was stopped: the work item's pull request #12 merged, so no chain of it waits to start."
- Row 13, how the merged row is reached. `line-state.ts#lineState` reads the chain and the request's wait as absent where H1 holds, so a row added later that reads either is covered with no test of its own. The rows keep their numbers, which `notices.ts` and `view/summary.ts` cite.
- Row 14, further statements of R1. The searches of R1 and a read of the files they print met three: the comments of `startBuildWithout` and `stopWaiting` in `apps/desktop/src/shared/protocol.ts`, which list what refuses each, and the comment of `startPastHold` in `apps/desktop/src/daemon/daemon-usage-hold.ts`. Each is rewritten.

**The merge is the first thing each press is refused with, for a work item that is not archived.** The frame says that the press is refused with the merge, and not what comes first where another reason holds too. The build answers with the merge before a folder that is gone and before a chain that waits for nothing, since the window draws the place by the same reading. A work item with a merged pull request and no chain gets the merge's sentence too, so two daemon cases that asked such a work item now expect it. An archived work item keeps the sentence it had.

**S9 needed a rule for a merge that crosses a start.** Where a start began before the merge was read and stored the chain as running after it, the merge was told already, and the chain's end would tell it again. `notices.ts#mergeHeldBack` compares two times of the daemon's clock, the chain's start and the read of the merge, and tells the merge at the chain's end only where the chain began first. The daemon reads a merged pull request no more, so the read's time stays. This was judged against S9, "one \"Finished\" is given for the merge and the stop together".

**A chain that stopped before the merge was read gives two notifications, and each is true when it is given.** The stop on the open pull request tells "Needs you", and the merge then tells "Finished". S9 asks for no "Needs you" on work already merged alone.

**The second row of a merged line follows its row.** One case of `apps/desktop/test/view-line.test.ts` held that a merged line on its way back says the sentence of a stopped or a waiting chain. It now expects "Merged". The case was not among the statements of R1.

**A question of the work item's own batch in a request that is not ready holds the line no more once the work merged (S3).** The question screen lists a ready request alone, so the person cannot answer it. The line waits for the person again once the request is ready. The rule in `docs/product.md` says "a question of its own that the person can answer now".

**The frame's sentence that the merge of #2017 made false is mended.** R1 named the rows 3, 4, 9 and 11 of the line's rule. They are the rows 3, 4, 7, 10, 11 and 13 at HEAD, and 7 and 11 are the two rows #2017 added, which S2 covers as waits of the chain. The caller gave leave to mend it.

**Where S1 to S5 stand.** The frame has them as rows of the ordered table of `apps/desktop/test/line-state.test.ts`. That table holds one entry for each row of the rule, in its order, so the cases of merged work stand in a group of their own beside it, "the line of a work item whose pull request merged (#2074)". The foot's cases of S6 stand with the places they concern, in `apps/desktop/test/view-wait.test.ts` and `apps/desktop/test/view-usage-hold.test.ts`, and none in `apps/desktop/test/view-facts.test.ts`.

The cases of the layer `logic` were seen red against the code before the phase. `<logic files>` stands for `test/line-state.test.ts test/notices.test.ts test/view-usage-hold.test.ts test/view-wait.test.ts test/wait-word.test.ts`, and each command here ran in `apps/desktop`.

```
agentic red --from 224b5daf2 --tests "node scripts/test-in-electron.mjs --bail 1 <logic files>" src/shared src/renderer/view src/daemon
agentic red: red (exit 1 with the paths as 224b5daf2 holds them, exit 0 at HEAD 7b0f437c5; 0 of 3 paths did not stand at 224b5daf2, and 0 files of HEAD's were taken out; 6.6s)
```

The built-app case was seen red the same way. Its first case read "Needs you" and "Working" for the two merged lines, and its second read the sentence of the wait in the view's foot.

```
agentic red --timeout 1500 --from 224b5daf2 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merged-work-app.test.ts" src
agentic red: red (exit 1 with the paths as 224b5daf2 holds them, exit 0 at HEAD 379e3bde0; 0 of 1 paths did not stand at 224b5daf2, and 0 files of HEAD's were taken out; 692.3s)
```

The two daemon files of "Stop" and "Start without…" were seen red as well.

```
agentic red --timeout 1500 --from 224b5daf2 --tests "node scripts/test-in-electron.mjs test/daemon-wait-stop.test.ts test/daemon-wait-word.test.ts" src/daemon src/shared
agentic red: red (exit 1 with the paths as 224b5daf2 holds them, exit 0 at HEAD 379e3bde0; 0 of 2 paths did not stand at 224b5daf2, and 0 files of HEAD's were taken out; 385.3s)
```

The refusal of "Start now" on a merged work item whose chain rests on the limit stood before the phase. The phase's part of it, the refusal once the chain stopped, was broken by taking the check out, and the added press of the case was then refused with another sentence.

```
agentic mutate src/daemon/daemon-usage-hold.ts --timeout 1500 --replace "if (merged !== null) throw new Error" "if (false) throw new Error" --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-usage-hold.test.ts" --out <scratch>/m-press
red: the cases failed against the mutation (exit 1) (1004.2s)
```

The mutation runs broke H1, the line's reading of it and the notifications. H1 was broken by leaving out the running chain, by taking a closed pull request as merged, and by reading a stop alone. The line was broken by reading the chain, by reading the request's wait, and by dropping the question of its own batch.

```
agentic mutate src/shared/work-item-reads.ts --replace <three breaks of endingMerge> --tests "node scripts/test-in-electron.mjs --bail 1 <logic files>" --out <scratch>/m-reads
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.1s)
```

```
agentic mutate src/shared/line-state.ts --replace <three breaks of lineState> --tests "node scripts/test-in-electron.mjs --bail 1 test/line-state.test.ts" --out <scratch>/m-line
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.0s)
```

Two of the seven breaks of `apps/desktop/src/shared/notices.ts` survived at first: the test of the row `merged` taken out, and the rows `request` and `framing` left out of the rows a merge ends. Two cases were added for them, and both breaks then read red, the second as one break for each row.

```
agentic mutate src/shared/notices.ts --replace <seven breaks> --tests "node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts test/view-line.test.ts test/view-notifications.test.ts" --out <scratch>/m-notices
agentic mutate: 7 mutants, 5 red, 2 SURVIVED, 0 with no verdict (10.9s)
```

```
agentic mutate src/shared/notices.ts --replace <the two breaks, as three> --tests "node scripts/test-in-electron.mjs --bail 1 test/notices.test.ts" --out <scratch>/m-notices2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.7s)
```

The view and the daemon were broken at each call of H1.

```
agentic mutate src/renderer/view/usage-hold.ts --replace <the call taken out> --tests "node scripts/test-in-electron.mjs --bail 1 test/view-usage-hold.test.ts"
red: the cases failed against the mutation (exit 1) (3.9s)
```

```
agentic mutate src/renderer/view/wait.ts --replace <the call taken out> --tests "node scripts/test-in-electron.mjs --bail 1 test/view-wait.test.ts"
red: the cases failed against the mutation (exit 1) (3.3s)
```

```
agentic mutate src/renderer/view/facts.ts --replace <the test taken out, and the test of the wait taken out> --tests "node scripts/test-in-electron.mjs --bail 1 test/view-wait.test.ts test/view-usage-hold.test.ts" --out <scratch>/m-facts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.5s)
```

```
agentic mutate src/daemon/wait-word.ts --replace <each refusal taken out, and the archived work item taken in> --tests "node scripts/test-in-electron.mjs --bail 1 test/wait-word.test.ts" --out <scratch>/m-word
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (12.7s)
```

The phase's runs, in `apps/desktop` at `379e3bde0`, each block holding the command and then what it printed with its exit code. `node scripts/tests-reading.mjs` printed 383 files for the changed paths, since `apps/desktop/src/shared/protocol.ts` is among them: 94 of the layer `app` and 289 of the others. `<files>` stands for the 289.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>
Test Files  287 passed | 2 skipped (289); Tests  3858 passed | 7 skipped (3865); exit 0
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
Test Files  1 failed | 80 passed | 13 skipped (94); Tests  16 failed | 613 passed | 22 skipped (651); exit 1
```

The file that failed is `apps/desktop/test/workflow-edit.test.ts`. In its first failing case a press and its release arrived on the tab "Changes" and no click followed, and the 15 cases after it met the dialog that case left open. The file ran again alone and passed. This phase changes nothing that file's tab or dialog draws.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/workflow-edit.test.ts
Test Files  1 passed (1); Tests  20 passed (20); exit 0
```

The built-app case of this phase, slowed once:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/merged-work-app.test.ts
Tests  2 passed (2); exit 0
```

The screenshot run passed. Its scene holds one work item that merged, and no chain of it stopped or waits, so no view it draws changed and the phase commits no shot.

```
OWLERY_BACKGROUND=1 pnpm run screenshots
Test Files  1 passed (1); Tests  3 passed (3); exit 0
```

```
pnpm run typecheck
exit 0
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

Cases that drive another program:

- `apps/desktop/test/merged-work-app.test.ts` "lists both under Finished, and the bell counts": the read of the three lines and of the bell stands on the lists the window drew, shown reached by the wait for three lines in the inbox after the press of "Inbox"
- `apps/desktop/test/merged-work-app.test.ts` "says in the view why the chain stopped": the reads of each foot stand on the daemon's read of the three branches, shown reached by `branchesRead` and by the wait for "Continue chain" on the work item with no merge; on the view in front, shown reached by the wait for its title in `foot`
- `apps/desktop/test/daemon-wait-word.test.ts` "refuses a word on work whose pull request merged while its chain waited": the first word stands on the hold's turn, shown reached by `turned`; the release of git stands on the merge in the store, shown reached by the wait for the client's list that reads `merged`, after the wait for git's read being held; the reads of the branch and the chain stand on the word's answer, which the case awaits first
- `apps/desktop/test/daemon-wait-word.test.ts` "refuses a word with no grounds": each read of the branch and the chain stands on the word's answer, which `refused` awaits first
- `apps/desktop/test/daemon-wait-stop.test.ts` "refuses a stop on work whose pull request merged while its chain waited": the read of the stored chain stands on the hold's turn, shown reached by `turned`, and the reads after the stop on its answer, which the case awaits first
- `apps/desktop/test/daemon-wait-stop.test.ts` "refuses a stop on a work item with no chain": the changed line awaits the daemon's answer to the stop
- `apps/desktop/test/daemon-usage-hold.test.ts` "refuses \"Start now\" and stops the chain once nothing holds it": the added press stands on the chain being stored stopped, shown reached by the wait for that state before it
- `apps/desktop/test/daemon-wait-cases.ts`, the option `own` of `waiting`: it writes the store before the daemon starts and holds no wait
- none in `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-usage-hold.test.ts`, `apps/desktop/test/view-wait.test.ts`, `apps/desktop/test/wait-word.test.ts`: functions called with values
