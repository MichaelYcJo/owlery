# Review round 16: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: ec911e87b7a1ea4b69a0656ddcf2feeef5bf90b3, fixes 23f01a796..ec911e87b
```

The round reads the fix pass of round 15: the place of a part that merged, the sentences of the release note, the documents and the frame on it, and the new branch of `user-flow.md`. Both closes hold, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-15#1
```

What holds: `apps/desktop/src/shared/path-short.ts:136` (`olderThanPart`) puts the part after the last review on the branch with a lower number than the part's last, with its fixes, and with the changed plan and the stage's questions behind them. The three heads of the finding, composed again, read: reviews 1 to 8, then the part; reviews 1 and 2, the part, phase 2, reviews 5 to 8; phase 4, reviews 5 to 8, the part, review 21. Each state the order could go wrong in was drawn:

| State | What the drawing says |
|---|---|
| Fixes of the last older review, made after a further phase | the phase and the fixes before the part, then the changed plan and the question after them, then the part |
| Fixes of an older review, made after a newer review | the part behind the older review, the newer review and both fixes after the part |
| A part with fixes and no review | behind the review the fixes answer. Where they answer a failed run alone, after the plan |
| Two parts that merged, both older than the branch's reviews | after the plan |
| Two parts that merged, one older and one newer than the branch's reviews | one group after the branch's older reviews |
| A part with neither a review nor fixes of one | after the plan, as `frame/design.md` *The order of the steps* says |
| A branch with no step of its own | the route, the plan and the questions it left, then the part. Without a plan, the part alone |

No step is lost or drawn twice: 300,000 random paths, 108,589 of them long with older reviews before the part, hold each step once in every step and in the short form, and the same steps stand before the part in both.

Two parts in one group is the one state left whose order is not true of every step, whatever place the group takes: at `f27e62847` the group holds phases 1 and 2 and reviews 1 to 3 beside review 20, and stands after reviews 5 to 8. Round 15 had that head before it and gave it this place, the close says so, and a case holds it, so it is no new finding. Nothing in the records says which phase belongs to which of the two parts, so no order can be read for a group of each.

A phase, a run of the tests or an inspection the branch holds after its last older review stands behind the part, also where it was there before the branch was cut, since only reviews are numbered on over the parts. It is the limit already listed, that a part can stand before steps it came after. No commit read below has such a step: where a later part's branch holds a review of a number the base has too, as in the work of #2173, the two are different reviews, renumbered when the base came in.

**Past 14 nodes.** The nodes before the part give way first, the oldest of them, to one node "Earlier steps", which says "after the plan". Where that one is not enough, the oldest after the part become a second, which says "after the part that merged". None of the random paths has more than 14 nodes, and none gives a step away while fewer than 14 are left. The last six steps keep a node each in all of them, on whichever side of the part they stand. An inspection that did not clear and a change of the plan stand in no group of phases or of reviews, and go only into "Earlier steps", as H3 has it with and without a part. In the window the two nodes of that name open apart, since a node is named by its first step (`apps/desktop/src/renderer/view/path.ts:136`).

**Whose verdict the summary names.** The strip and the drawing take `everyNode` and `shortNodes`, and `summarySays` reads `everyNode`, so the three have one order. The inspection the summary names is this part's own in every body the daemon writes, as before the change. The daemon writes at a head whose inspection is cleared. There the cleared verdict stands on the branch, and nothing but closing records follows the commit it read, so each review of the branch and each of its fixes stands before that verdict. The part stands right behind such a review or such fixes, with at most a change of the plan and questions between, so never behind that verdict. Over 2,832 readings at the commits of the clone's branches that touched a record, no path whose newest inspection on the branch is cleared shows another one last.

```aicd
confirms: round-15#2
```

What holds: the command of the finding prints the release note and the Korean edition alone, which now read "one for each step or group" and "한 줄에 한 단계나 한 묶음씩". `noteOf` counts both the questions and the failed runs the note names.

**The sentences on the order.** What matched, each against `olderThanPart`, `atPart` and `shortNodes`: the sentences of `frame/design.md` *The order of the steps*, H3, the row of *Rule changes*, both editions of `docs/architecture`, which say one thing, and the release note's "the steps in order, those of a part that merged before in one group". The documents leave out fixes made after a newer review and a part that holds fixes alone, which the frame names. H1's comment in `apps/desktop/src/shared/protocol-path.ts` says what `composed` leaves out of the group.

**`user-flow.md`.** What matched: the new branch against `summarySays`, `pathSection`, `withPathBelow` and `pathSectionAt`. The line's counts, the groups past 60 steps, and the two states in which the description goes without the path are the code's. By reading, each of the ids an edge names has its node, each node has an edge, and each quoted text closes.

What matched: whether the tests protect the change. Five breaks of the seams between the place, the short form and the two nodes that give way each turned a case red, the two that had first survived the build's run among them.

`case-candidates.mjs --new origin/release/next` prints the one line of round 15, `path-section.test.ts:142` with four cases of `paths.test.ts` and `protocol.test.ts`. The case stands: they share the form of three comparisons over functions that share nothing. No case of this pass is printed.

One subject: `apps/desktop/src/daemon/github.ts` composes and replaces the body's sections, and this pass does not touch it.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` holds the stages of the pane's command, and this pass does not touch it.

Cases that drive another program: none in `apps/desktop/test/path-short.test.ts` and `apps/desktop/test/path-section.test.ts`: calls and texts in the case's own process

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| How GitHub draws the diagram of `user-flow.md`, whose syntax was read and not drawn | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md` | the orchestrator, in the pull request it opens |

## Probes

`<root>` is the worktree of the branch. The probes are bundles of the target's modules in the round's scratch.

| Command | Result |
|---|---|
| `node test_tmp_entry.cjs <root> one <head> <directory> release/next` for `23f01a796`, `fe7fd03ed` and `f27e62847` | the orders above |
| `node test_tmp_shapes.cjs`, twelve paths by hand and 300,000 random ones, each read for a step lost or doubled, more than 14 nodes, a side of the part that differs between the two forms, one of the last six steps in a group, and a kept step in a group of a kind | the table above; no path breaks one of them; 2,961 hold two nodes "Earlier steps" |
| `node test_tmp_heads.cjs <root>`, the path at each commit of the clone's branches that touched a record, beside the steps the base's records hold at the fork | 2,832 paths, 368 shapes with a part that merged, no step lost, no cleared head whose last inspection is not its own; the part stands behind older reviews in the works of #724, #2173, #2198 and #2223 |
| `agentic mutate apps/desktop/src/shared/path-short.ts` over `test/path-short.test.ts` and `test/path-section.test.ts`: the bound of the fixes' number, the steps of no known kind in the count, one node too few given way, the part one node too early, and all of the surplus taken after the part | 5 red, 0 survived |
| the command of round 15's finding 2 | two lines, each with the group named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, `node scripts/file-sizes-notice.mjs --grew origin/release/next`, `node scripts/documents-check.mjs` | exit 0, judged above |
