# Review round 2: 1798364829-a-chain-that-stopped-reads-as-it-is

```aicd
target: 57ef7d8466410760f095837f0d3f44cee67a40e3, fixes 5c26158fce224fcb32ba8e60a5595bd2a729962b..57ef7d8466410760f095837f0d3f44cee67a40e3
```

The range holds a merge of the base at `1af83c526` (#2124). The merge resolved nothing by hand, so the code this round reads is what `200b8a4e3` and `88fb492e1` changed, held against the merged tree.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/renderer/view/decisions.ts:50` counts each step left on a merged line but the kept findings. The probe of round 1, run again, reads the line of stopped and merged work as "Finished", "Merged" and "1 step for you". The close lists the four kinds of step the replaced lines decided, and each is held by a case or is the defect dropped. No other sentence of the four policy documents states the old fact: `docs/architecture.md:597` speaks of the step that files alone and stays true, and `docs/design.md:464` never named the merge.

```aicd
confirms: round-1#2
```
What holds: `docs/architecture.md:215`, `:657` and `:660` say that the merge ends each of the three presses, and the Korean edition says the same at the same lines. The search of round 1 prints nothing. The paragraph on the usage limit, which the round had not named, was mended with the other two.

What matched: whether one number stands in each place. In the built app, merged work with one step left reads "1 step for you" on its line, and the preview and the view each list that step under "Steps for you". The sidebar's line carries no count of steps. After "Mark taken" the line reads "Merged" alone, both lists read "Taken", and the bell stays where it was. The line and both lists leave out the kept findings by one function, `isKeptFinding`.

What matched: whether the merge with #2124 keeps the three presses right. The lists reach the window at once and the draw waits for the release, so a button stays under a held press after the merge is read. In the built app, with the merge arriving under the held press:

- "Stop" is sent, and the place then says "Nothing was stopped: the work item's pull request #12 merged, so no chain of it waits to start."
- "Start now" in its dialog, and "Start" in the dialog of "Start without…", are sent and refused with the merge, and the dialog stays open with the refusal in it.
- "Start now" and "Start without…" at the view's foot open no dialog and send nothing, and the place goes with the draw after the release. Nothing is started and nothing throws. The first nit below is about the one sentence this makes false.

What matched: whether the tests protect the fixes. The close names a break of the kept findings and a run red without the fix, so no break was run again. The new built-app case also passes when it runs with no case before it.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, which are those of round 1:

- `paired`, the two cases of `apps/desktop/test/wait-word.test.ts` at lines 63 and 156: both stand, since each holds a function of its own, `startWithoutTurn` and `waitStopped`.
- `unasserted`, `apps/desktop/test/daemon-wait-word.test.ts:119` and `:97`: both stand, since their helper `refused` asserts the sentence and that nothing was committed.

One subject: `apps/desktop/test/view-line.test.ts` holds the words, the state and the mark of a line of the inbox, and the case it grew by reads those three of one merged line.

Cases that drive another program:

- `apps/desktop/test/merged-work-app.test.ts` "counts on the merged line the step its work left": the reads of the three marks stand on each branch's record read, shown reached by `branchesRead`, which asks the daemon, and on that read drawn, shown reached by the wait for a mark on the merged line; one draw writes all three lines
- none in `apps/desktop/test/kept-findings.test.ts`, `apps/desktop/test/view-line.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|
| "If you press one of the three after Owlery has read the merge and before your window shows it, Owlery says that the pull request merged, and changes nothing." is false for two of the three. "Start without…" pressed then opens a dialog that says "The chain no longer waits for this work, so nothing is left to start without.", and "Start now" or "Start without…" held down as the merge arrives opens nothing and says nothing. In its place: "Owlery refuses any of the three that still reaches it after it has read the merge, and changes nothing." | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/changelog.md:9` |
| Older than this work: "which marks them in every state" is false of a decision on merged work, as line 58 says. In place of those words: "which marks them in every state, a decision only until the pull request merges". In Korean, in place of "그 줄은 어느 상태에서든 그것을 표시합니다.": "그 줄은 어느 상태에서든 그것을 표시하고, 결정은 PR이 머지될 때까지만 표시합니다." | `docs/product.md:79`, `docs/product.ko.md:79` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite as a whole at the head that merges. The row in the closing memo is open and says so. | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_held-app.test.ts test/test_tmp_merged.test.ts`, the first a copy of `apps/desktop/test/merged-work-app.test.ts` that hands the page lists of an open pull request over a daemon that holds it merged, presses each button of the three waits and of their dialogs, hands the merged lists over before the release, then marks the step taken; the second the probe of round 1 | exit 0. Held at the foot, "Start now" and "Start without…": no dialog, nothing sent, the place gone. Held "Stop", and held "Start now" and "Start" in the dialogs: sent, and refused with the merge. "Start without…" pressed, then the merged lists: the dialog open, "The chain no longer waits for this work, so nothing is left to start without.", its "Start" off. Before "Mark taken": line "Merged", "1 step for you", the step in view and preview, bell 1. After it: line "Merged" with no mark, "Taken" in both, bell 1. The page threw no error. Round 1's probe: `finished/merged`, "Merged", mark "1 step for you" |
| `git grep -n -F 'While a chain rests on the work its build is built after, the view lists' -- docs apps/desktop/src` | exit 1, nothing printed |
| `node scripts/test-in-electron.mjs test/merged-work-app.test.ts -t "S3"` | exit 0, 1 passed and 2 skipped |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, one file: `apps/desktop/test/view-line.test.ts`, 966 lines, 955 at the base |
