# Phase 1: 1798017254-a-cleared-inspection-whose-check-failed-says-so

## What this phase found

The frame held, and no `chosen` row and no handover was departed from. H1 is `inspectionApart` of `apps/desktop/src/renderer/view/inspection-apart.ts`, and H2's words stand in the same file (`APART_LINE`, `APART_PLACE`, `APART_NOTE`, `APART_CHANGE`, `checkFailedSays`, `mergeApartSays`), letter for letter as `frame/design.md` *The surfaces and their words* gives them.

What phase 2 needs:

- The commit W3 and W4 name is the inspected commit (`Inspection.commit`), which stands before the branch's head where closing records follow it. A view that compares the words takes the commit from the words of the view's foot, as the case of `apps/desktop/test/pull-request-comments-view.test.ts` does, and not from the branch's head.
- A later run of the check, by its address or its start, is a new event whose title comes with a read of its own. So the line says W1 before the approval line, the foot and the button say the title, and a view that shows the title waits for the title and not for the line alone.
- The preview's inspector's place and the view's are `section.approval .place[data-role="inspector"]`, and the sentence under the places is `section.approval > .under`.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- How each surface receives the judgment: `apps/desktop/src/renderer/view/inspection.ts#placeShown` gives a work item's place (its state, its words and the sentence of a lapse), and `markPlace` and `drawMark` of `apps/desktop/src/renderer/shared.ts` and the inspection sheet's drawing take that place in place of an inspection and a route's words. A view's foot, the sidebar's item and a commit's row call `inspectionShown` without the judgment, which keeps W6, W11 and W14 as they were. The sheet draws itself again where the place's words change.
- Which test file holds each logic case: the cases of S1 to S13 and S15 to S17 stand in `apps/desktop/test/inspection-apart.test.ts`, S11's offer in `apps/desktop/test/merge-offer.test.ts`, and S14 in `apps/desktop/test/daemon-merge-pull-request.test.ts`. The built-app case is #1387's in `apps/desktop/test/pull-request-comments-view.test.ts`, which also draws the approval line, the sheet's head, the notification and the summary's line.
- Comments and docstrings that stated today's words, rewritten in place: those of the changed functions in `view/approval-line.ts`, `view/inspection-words.ts`, `view/line.ts`, `view/merge-pull-request.ts`, `view/notifications.ts` and `view/summary.ts`, of `markPlace`, `drawMark` and `backParts`, of `INSPECTION_CHECK` in `apps/desktop/src/shared/protocol-github.ts`, and of `pullRequestRow` in `apps/desktop/src/shared/line-state.ts`.

A gap of the frame, filled, which the proofer reads: W9 says a change is counted and ordered by its line's state, and names no state of the changed field. `Change.inspectionSince` of `view/summary.ts` is now null for such a change, so the counts and the order read one field, and the sentence reads the inspection's change apart from it. The grounds are `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, which counts each changed work item once.

A decision on the documents: `docs/product.md` says that the line says W1 unless something that comes before a failed check gives the line its state, and that a muted work item and one whose view is in front get no notification, since S3 and S6 hold both and a sentence without them would be false there.

The files that `node apps/desktop/scripts/tests-reading.mjs` prints were taken for the phase's paths but `apps/desktop/src/shared/protocol-github.ts` and `apps/desktop/src/shared/line-state.ts`, whose change is one comment each: with the first of them the command prints 409 files, nearly the suite. The typecheck reads both.

The mutation claims follow. In each command `<logic>` is `node scripts/test-in-electron.mjs test/inspection-apart.test.ts --bail 1`, `<app>` is `node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t 1387` with `OWLERY_BACKGROUND=1`, `<view>` is `apps/desktop/src/renderer/view`, `<renderer>` is `apps/desktop/src/renderer`, and `<breaks>` is the `--replace` pairs the sentence above the block names.

The new logic cases, each seen red against a break of what they hold: each condition of H1 and each of the words (ten breaks of `inspection-apart.ts`), the event's name and the judgment in the notification, the inspector's place's state, words and sentence, the summary's sentence and its count, the merge sentence and its order, and the place's words.

```
agentic mutate <view>/inspection-apart.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (11.5s)
```

```
agentic mutate <view>/line.ts --tests "<logic>" --cwd apps/desktop <breaks>
red: the cases failed against the mutation (exit 1) (1.9s)
```

```
agentic mutate <view>/notifications.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.5s)
```

```
agentic mutate <view>/approval-line.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.6s)
```

```
agentic mutate <view>/summary.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

```
agentic mutate <view>/merge-pull-request.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.7s)
```

```
agentic mutate <view>/inspection.ts --tests "<logic>" --cwd apps/desktop <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.1s)
```

The seams of the drawing, each broken by drawing the place without the judgment, and for the sheet also by leaving the place out of what it compares before it draws again. The built-app case, "says under the cleared head of the view's foot that GitHub's check inspection failed", holds the calls of `placeShown` in `list.ts` (the line and the preview), `shared.ts#approvalSection`, `summary.ts#draw` and `sheet.ts#showBack`.

```
agentic mutate <renderer>/list.ts --tests "<app>" --cwd apps/desktop <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (54.5s)
```

```
agentic mutate <renderer>/shared.ts --tests "<app>" --cwd apps/desktop <breaks>
red: the cases failed against the mutation (exit 1) (44.1s)
```

```
agentic mutate <renderer>/summary.ts --tests "<app>" --cwd apps/desktop <breaks>
red: the cases failed against the mutation (exit 1) (19.6s)
```

```
agentic mutate <renderer>/sheet.ts --tests "<app>" --cwd apps/desktop <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (144.6s)
```

The cases of S11's offer and of S14 hold code that stood before, so each was seen red against `mergeOffer` made to refuse where `inspectionCheck` reads `failed`:

```
agentic mutate apps/desktop/src/shared/merge-offer.ts --tests "node scripts/test-in-electron.mjs test/merge-offer.test.ts --bail 1" --cwd apps/desktop <breaks>
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/src/shared/merge-offer.ts --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t 1542" --cwd apps/desktop <breaks>
red: the cases failed against the mutation (exit 1) (42.3s)
```

One case of the phase's set failed once and is no part of this change: "names every built-app file for a window module only the app's bundle reaches" of `apps/desktop/test/tests-reading.test.ts` ran into its limit of 60 s in the run of the 56 files outside the layer `app`, on a machine other runs shared. The file passed in its own run after that, with three more files, without a change to it.
