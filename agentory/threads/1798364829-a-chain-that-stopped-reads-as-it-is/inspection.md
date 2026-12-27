# Inspection: 1798364829-a-chain-that-stopped-reads-as-it-is

## Claims re-run

`<scratch>` is the inspector's scratch directory. The machine's test slots were taken, so no suite command was run. The probe `<scratch>/test_tmp_probe.mjs` bundles the line's rule, the notifications, the line's mark, the view's foot, its two places, the start's control and the word's judgment, as `apps/desktop/src` holds them at `1af83c526` and at `b625246b5`, calls them with the same values, and prints both answers. It then breaks one line at a time in a copy of HEAD's under `<scratch>` alone, and calls them again.

| Claim | Source | Command | Result |
|---|---|---|---|
| S1 to S5: merged work reads "Finished" where its chain stopped, or rests on each wait, or its request waits, and keeps its row while the chain runs, a pane waits or works, or a question of its own can be answered | `trail/phases/phase-1.md`, the run of the layer `logic` seen red | `node <scratch>/test_tmp_probe.mjs` | holds: `waiting` or `working` at the base and `finished`, `merged` at HEAD. A chain that rests on its request alone, with no request beside it, read `merged` at both. An open and a closed pull request keep the row of the stop |
| S6: the foot says why the chain stopped and says nothing of a wait, and neither place nor a start stands | the same | the same | holds |
| S7: "Start" of "Start without…" and "Stop" are refused with the merge, also where the folder is gone, and an archived work item keeps its sentence | the same | the same | holds: at the base the word was taken and the chain stopped |
| S9: one "Finished" for the merge and the stop, whichever the lists carry first, no "Needs you" on merged work, and none again where a start crossed the read | the same | the same | holds |
| No "Finished" follows for the merge where a pane held the line as it was read and the chain waited | `changelog.md`, *What to know* | `node <scratch>/test_tmp_pane.mjs`, a chain that rests on the usage limit under a pane that waits and then closes | holds: nothing is told at the merge nor after the pane closes, and the line then reads `finished`, `merged` |
| The breaks of `endingMerge`, of the line's reading of the chain and of the request, of the notifications, of the foot, of the two places and of the word | `trail/phases/phase-1.md`, the mutation runs | `node <scratch>/test_tmp_probe.mjs`, thirteen breaks, each alone | holds: each changes the answer of the state it is about |
| `round-1#1`: a merged line counts each step left but a kept finding | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `node <scratch>/test_tmp_probe.mjs` | holds: "1 step for you" for an ordinary step, which gave nothing at the base, and nothing for a step taken or a kept finding |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Merged work reads as merged in the inbox, and the bell does not count it for a stop before the merge | `apps/desktop/src/shared/line-state.ts` `lineState`, `apps/desktop/src/shared/work-item-reads.ts` `endingMerge`; the bell counts the lines that wait or lapsed, `apps/desktop/src/renderer/sidebar.ts` | holds |
| What it left for the person, such as a step or a question, still counts | rows 1 and 2 of `lineState`; `apps/desktop/src/renderer/view/decisions.ts` `decisionMark` | holds: a question holds the line under "Needs you", and a step stands on the line as "1 step for you". A step moves no line and no bell, before the merge or after it, as `docs/product.md` has it |
| The view still says that the chain stopped, and offers no start that is refused | `apps/desktop/src/renderer/view/facts.ts` `chainSays`, `view/usage-hold.ts`, `view/wait.ts`, `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/shared/pull-request-retry.ts` | holds: no control that starts, continues or stops the chain stands. Three presses that ask for something else are refused still, and are #2121 |
| A case holds it, red without the change | `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/merged-work-app.test.ts` | holds: the states of the cases gave the other rows at the base |

## Notes

No note.

```aicd
target: b625246b5a05633d1b94b825b6c99646aba5443d against 1af83c5267af0e623077caf17f4170939941cd01
Verdict: cleared
```
