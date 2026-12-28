# Review round 1: 1798364829-a-chain-that-stopped-reads-as-it-is

```aicd
target: 5c26158fce224fcb32ba8e60a5595bd2a729962b against origin/release/next
```

This round reads phase 1 alone, which closes #2074. Phases 2 and 3 follow in another pull request (`frame/plan.md` *Judgments of the run*), so their rows are not judged here.

## Findings

### 1. A step left for the person counts nowhere on the line once the work merged

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/decisions.ts:52`, `apps/desktop/test/kept-findings.test.ts:38`, `apps/desktop/test/view-line.test.ts:946`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merged.test.ts`, the last two scenarios of the first row of *Probes*; executed `git grep -n 'filesIssue' -- apps/desktop docs`
```

Why it matters: #2074's first *Done when* item ends "What it left for the person, such as a step or a question, still counts." A question does count at the target. A step such as "Set the variable on the server." does not. While the pull request is open, that work item stands under "Needs you" with the mark "1 step for you". Once the person merges by hand, the line reads "Finished", "Merged", with no mark, and the bell does not count it. Only the open view still lists the step.

The mark was already missing on a merged line before this work, but the stopped chain kept the line under "Needs you". This change takes that sign away, so the person can miss a step they still owe.

`decisions.ts#decisionMark` counts on merged work only the steps that file an issue. Its comment gives as its reason that a merge the person delegated does not wait for such a step. That reason does not reach a merge by hand, which waits for no step at all, and a merge by hand is the case of this issue. `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* says that a step left for the person changes no state of the line, "which marks them in every state". So the state "Finished" is right, and the mark is what is missing. S3 of `frame/design.md` says that a step "keeps the mark a merged line gives it", which for such a step is none. Two cases hold the present result on purpose: `apps/desktop/test/kept-findings.test.ts` "are counted by no line, before the merge and after it", and `apps/desktop/test/view-line.test.ts` "counts on a merged work item's line each step left that files follow-up issues" (#1790). Neither that they stand, nor S3, answers the issue's words.

The fix below was run in the clone. The line then reads "Finished" with "1 step for you", the kept findings stay out of the count, and those two cases are the only ones of the four files run that fail. The fix pass rewrites both, titles included, to expect every step left but the kept findings. The search on `filesIssue` is a sample of the statements of this fact; the sentence of S3 is one more, for the orchestrator.

```ts
// apps/desktop/src/renderer/view/decisions.ts, decisionMark; `filesIssue` leaves the import of the file.
  if (mergedWorkItem(workItem)) {
    const left = joined(stepsForYou(stepsOf(workItem)));
    return { text: left, title: left };
  }
// In its comment, in place of "A work item whose pull request merged counts the steps left that file an issue alone ... which its view still lists;":
//  * A work item whose pull request merged counts no decision, and still
//  * counts the steps left, since a merge made by hand waits for none; `text`
```

```aicd
verdict: fixed 200b8a4e35dbbc0e9bef8a069e9f39c5a66ffb48
answer: a merged line counts each step left but the kept findings, as the proposed text has it. The replaced lines decided four kinds of step on a merged line. A step that files an issue still counts, a kept finding and a step taken still count nowhere, each held by the two rewritten cases, and an ordinary step left counts, which is the defect dropped. The new case of `apps/desktop/test/view-line.test.ts` "keeps the count of a step left once the person merges by hand over a stopped chain" holds the issue's scene, and `apps/desktop/test/merged-work-app.test.ts` holds it in the built app with a step in the record. `agentic red --from 5c26158fc` over `decisions.ts` showed the two rewritten cases, the new one and the built app's red, and green at the fix; a break that lets a kept finding count turns the case of `kept-findings.test.ts` red, so no mutant survived. The sentence that stated the old fact was `docs/product.md` line 58, in both editions, and it says the new one. The command `git grep -n 'filesIssue' -- apps/desktop docs`, run again, prints ten lines, all of which stand: `apps/desktop/src/shared/finding-step.ts` defines it, `apps/desktop/src/daemon/settle.ts` keeps a released directory whose step files an issue, and `apps/desktop/test/finding-step.test.ts` and `apps/desktop/test/answer-steps.test.ts` hold the definition; none says what a line counts. `docs/architecture.md` line 597 says that a merged line shows the step that files and that the view lists the kept ones, which holds still. Cases that drive another program: `apps/desktop/test/merged-work-app.test.ts` "counts on the merged line the step its work left": the reads of the three marks stand on each branch's record read, shown reached by `branchesRead`, which asks the daemon, and on that read drawn, shown reached by the wait for a mark on the merged line; none in `apps/desktop/test/kept-findings.test.ts`, `apps/desktop/test/view-line.test.ts`: functions called with values
location: `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/test/kept-findings.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/merged-work-app.test.ts`, `docs/product.md`, `docs/product.ko.md`, `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/frame/design.md`, `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/changelog.md`
```

### 2. `docs/architecture.md` still says that the view lists the wait, and that "Stop" stores the chain stopped, for as long as the chain rests

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:657`, `docs/architecture.md:660`, `docs/architecture.ko.md:657`, `docs/architecture.ko.md:660`
evidence: executed `git grep -n -F 'While a chain rests on the work its build is built after, the view lists' -- docs apps/desktop/src`; read `docs/design.md:520`, `apps/desktop/src/renderer/view/wait.ts:67`, `apps/desktop/src/daemon/wait-word.ts:194`
```

Why it matters: the change wrote into `docs/design.md`, the row "The wait of a chain", that the place is drawn while the chain rests "and its pull request has not merged". `docs/architecture.md:657` says of the same place "While a chain rests on the work its build is built after, the view lists each issue the build waits for", and lists what keeps the daemon from writing without the merge. `docs/architecture.md:660` says that a press of "Stop" stores the chain `stopped`, which the daemon now refuses on merged work. A merged work item's chain can rest on that wait for as long as the wait holds, so the two documents disagree on a state that lasts. R1 of `frame/design.md` did not meet these sentences, since its search reads `docs/product.md` and `docs/design.md` alone. The command above is a sample too, and each paragraph was read whole.

```md
docs/architecture.md:657, two sentences
While a chain rests on the work its build is built after and the work item's pull request has not merged, the view lists each issue the build waits for, with what the wait says of it.
The daemon writes nothing where the pull request merged, where the chain no longer rests on that wait or where something runs in the worktree.

docs/architecture.md:660, a sentence at the paragraph's end
Once the work item's pull request merged, the view offers no such press, and the daemon refuses one that still arrives.

docs/architecture.ko.md:657, two sentences
체인이 구현보다 먼저 base에 들어와야 하는 일을 기다리며 쉬고 작업의 PR이 머지되지 않은 동안, 화면은 구현이 기다리는 이슈마다 그 기다림이 그 이슈에 대해 하는 말을 함께 나열합니다.
PR이 머지되었거나, 체인이 더는 그 기다림에 쉬고 있지 않거나, worktree에서 무언가 돌고 있으면 데몬은 아무것도 쓰지 않습니다.

docs/architecture.ko.md:660, a sentence at the paragraph's end
작업의 PR이 머지되었으면 화면은 그 단추를 보여 주지 않고, 그래도 도착한 누름은 데몬이 거절합니다.
```

```aicd
verdict: fixed 200b8a4e35dbbc0e9bef8a069e9f39c5a66ffb48
answer: the three sentences stand as proposed, in both editions. The search of the rest of the document for the two other waits met one more: the paragraph of the hold on the usage limit, line 215, said that "Start now" is refused on merged work and not that the view leaves it out, and it says both now. For the wait on the batch, the paragraph at line 660 covers "Stop", which is the one press that wait has, and the paragraph at line 573 says when a stage may start and names no press; that a merge refuses every start stands at line 519. The command `git grep -n -F 'While a chain rests on the work its build is built after, the view lists' -- docs apps/desktop/src`, run again, prints nothing. No test file changed for this finding.
location: `docs/architecture.md:215`, `docs/architecture.md:657`, `docs/architecture.md:660`, `docs/architecture.ko.md:215`, `docs/architecture.ko.md:657`, `docs/architecture.ko.md:660`
```

## Confirmations

What matched: whether the change does what the issue asks. It holds in these cases, at `apps/desktop/src/shared/line-state.ts:165` and `apps/desktop/src/shared/work-item-reads.ts:68`: a chain that stopped before the merge, one a person stopped, one that rests on each wait, a request that waits, an open question that parks the work, and a question of the batch whose request is ready or not ready. The view says why the chain stopped, and offers "Continue chain", "New inspection", "Retry pull request", "Start now", "Start without…" and "Stop" on none of them. The one case it does not hold in is finding 1.

What matched: whether what worked before still works. An open pull request, a closed one and none keep each row and each place. A work item whose first pull request closed and whose second is open reads the open one, in the line and in the three presses alike. An archived one keeps the sentences it had.

What matched: whether the tests protect the change. The phase's breaks of `endingMerge` and of each call of it are claims that name the seam and a command that runs both sides, so this round ran no break again. The changed daemon cases hold with the program slowed.

The merge as the first refusal of the three presses is right in each state it was read in. With no chain, "no chain of it waits to start" and "no build of it is left to start" are true. With the folder gone, the merge is the reason that lasts, and bringing the folder back would not make the press work. An archived work item is refused as archived. The window's place and the daemon's refusal decide by one function, `endingMerge`, and "Start without…" reads it again after the last read of git.

`notices.ts#mergeHeldBack` holds. Each write of a merged pull request into the store takes the time of its own read, and no read of a pull request stored as merged follows. A run's `since` is set once, at its start, by `daemon-chain-start.ts#ChainStartSubject.beginChain`. One write keeps an older `readAt`: a press of "Merge" whose second read failed (`daemon-merge-pull-request.ts:279`). That press refuses while a chain runs, and a start waits for the act's turn of the worktree, so at most the "Finished" of a merge the person pressed themselves is left out.

A daemon that ends between the merge and the chain's end gives the right line at its next start, where the chain reads stopped. It gives no "Finished" for that merge, since the first lists of a daemon and the lists of a window that connects are compared with none. A daemon that ends before the merge is read tells "Finished" once it reads it.

An older background part beside this window: the line stays where that part put it, the three presses are gone, and a chain that stops on merged work is told by neither "Needs you" nor "Finished". This part beside an older window: the line is right, the older window can still raise "Needs you" at the stop and draw a place, and a press there is refused with the merge.

No screenshot is owed. The diff draws nothing new: a merged line and a view with no place at its foot are both in the scene already, and `apps/desktop/test/merged-work-app.test.ts` reads what is absent, which a shot does not show.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`:

- `paired`, the two cases of `apps/desktop/test/wait-word.test.ts` at lines 63 and 156: both stand. One holds `startWithoutTurn` and its order before every other reason, the other `waitStopped`, and each fails on a break of its own function alone.
- `unasserted`, `apps/desktop/test/daemon-wait-word.test.ts:119`: it stands. The helper `refused` asserts the sentence and that nothing was committed, and the case alone holds the merge read between the two judgments of one press.
- `unasserted`, `apps/desktop/test/daemon-wait-word.test.ts:97`: it stands. The same helper asserts each of its five refusals, and the diff changed the sentence of one.

One subject: `apps/desktop/test/view-line.test.ts` holds the words and the state of a line of the inbox, and the two lines it grew by change what one case of the way back expects of a merged line.

Cases that drive another program:

- `apps/desktop/test/merged-work-app.test.ts` "lists both under Finished, and the bell counts": the reads of the lines at line 109 and of the bell at line 112 stand on the inbox drawn from the daemon's lists, shown reached by the wait for three lines at line 108
- `apps/desktop/test/merged-work-app.test.ts` "says in the view why the chain stopped": the presses and reads of the three views stand on the branches read, shown reached by `branchesRead` at line 116 and the wait for "Continue chain" at line 118; each read of a foot at line 45 stands on its view in front, shown reached by the wait for its title at line 44
- `apps/desktop/test/daemon-wait-word.test.ts` "refuses a word on work whose pull request merged while its chain waited": each word stands on the hold's turn, shown reached by `turned` at lines 122 and 126; the answer of `gh` stands on git held, shown reached by the wait on `held.waiting()`; the release of git stands on the merge in the lists, shown reached by the wait for `merged`
- `apps/desktop/test/daemon-wait-word.test.ts` "refuses a word with no grounds": each read of the branch stands on the word's answer, shown reached by the await in `refused`
- `apps/desktop/test/daemon-wait-stop.test.ts` "refuses a stop on work whose pull request merged while its chain waited": the read of the stored chain stands on the hold's turn, shown reached by `turned` at line 140; the reads after the stop stand on its answer, shown reached by its await
- `apps/desktop/test/daemon-wait-stop.test.ts` "refuses a stop on a work item with no chain": the stop at line 157 stands on the daemon's answer, shown reached by its await; the stop of the running chain stands on the build's session, shown reached by the wait on `started`; the end of the case stands on the route's end, shown reached by the wait on `atEnd`
- `apps/desktop/test/daemon-usage-hold.test.ts` "refuses \"Start now\" and stops the chain once nothing holds it": the added press stands on the chain stored stopped, shown reached by `c.chain(id, "stopped")` before it
- none in `apps/desktop/test/daemon-wait-cases.ts`: the option `own` writes the store before the daemon starts; `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/view-line.test.ts`, `apps/desktop/test/view-usage-hold.test.ts`, `apps/desktop/test/view-wait.test.ts`, `apps/desktop/test/wait-word.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|
| "no \"Finished\" follows later" is false as it stands where a pane holds the line: the pane's own "Finished", under the work item's title, comes as its agent ends its turn. Two limits belong beside it. In its place: "Where an open question or an agent's pane holds the line once the merge is read and the chain has ended, no \"Finished\" follows later for the merge. An agent that finishes its turn is still told by itself. Where Owlery's background part ends between the read of the merge and the chain's end, none comes either." | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/changelog.md:15` |
| S6 names `apps/desktop/test/view-facts.test.ts` for the foot's cases. They stand in `apps/desktop/test/view-wait.test.ts` and `apps/desktop/test/view-usage-hold.test.ts`, as the phase record says. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/frame/design.md` *User scenarios & acceptance* |
| The table holds an empty row above its first judgment. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole at the head that merges. The row in the closing memo is open and says so. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merged.test.ts`, a file that builds lists in order, gives each its states with `withLineStates`, keeps the one before with `keptLists`, compares them with `noticesBetween` and prints the lines and what is told | exit 0. A chain that ran, then a question answered after its end: "Waiting for your answer", then `finished/merged` with nothing told. A pane that held the line, then closed: nothing told. A question of the batch whose request is not ready: "Finished" at the stop, "Waiting for answers" and `waiting/batch` once the request is ready, `finished/merged` after the answer. A closed pull request, another opened, that one merged over a stop: one "Finished", and none at a later write of the stop. A stop read before the merge, as after a restart: "Finished" at the merge. First lists that hold the merge: nothing. An earlier daemon's states beside this window: nothing at the merge and nothing at the stop. Stopped and merged with a step left: `finished/merged`, "Merged", mark empty. The same with the pull request open: `waiting/stopped`, mark "1 step for you" |
| `node scripts/test-in-electron.mjs test/test_tmp_merged.test.ts test/kept-findings.test.ts test/view-decisions.test.ts test/view-line.test.ts` with the fix of finding 1 in the clone | exit 1. The merged line's mark reads "1 step for you". 109 cases passed and 2 failed, the two finding 1 names |
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-wait-stop.test.ts test/daemon-wait-word.test.ts -t "#2074"` | exit 0, 2 passed |
