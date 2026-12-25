# Review round 4: 1798182929-a-stopped-chain-offers-a-way-on

```aicd
target: fb77372433e812dc32c89811c6880d3f8620f9c1, fixes 84ba8902e6a6bdda769f02de2258a3bbaab14945..fb77372433e812dc32c89811c6880d3f8620f9c1
```

This round reads the fix pass over round 3 and the merge of the base at `5f8dfb298`, which brings #1266. The runs were in a clone at the target.

**No chain of findings stands at its third finding.** The one open finding names no earlier one, and it stands in the work item's records alone, so it counts toward neither signal.

## Findings

### 1. The view of a handed-over work item changed after the shots were taken, and no shot shows it

```aicd
severity: should
kind: promise not shown
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/trail/phases/phase-2.md`
evidence: read `apps/desktop/test/screenshots-app.ts:434`, `apps/desktop/test/screenshots-views.ts:276`, `apps/desktop/src/shared/pull-request-offer.ts#wayElsewhere` and the shot of the view `batch` that phase 2's own run made at `551124762`
```

Why it matters: `frame/plan.md` has the pull request carry the shots of the views that this work changes, and the phase record names 20 views. The view `batch` is the 21st since `4eb01b30d`. Its work item names a framer and a crafter, stores no chain and holds no build. Phase 2's run drew "The work item's pane takes the inspection through its chain." beside its "Open pull request", as the base does, so the comparison left it out. The new arm of `wayElsewhere` drops that sentence there. The person who reads the pull request's shots does not see the one view the last change moved. The code is right.

`batch` is the only view found: of the scene's other work items whose routing names a crafter, the one of the view `build` has a stopped chain and offers "Continue chain", and the second one handed over is opened in no view. The list is from reading the scene, so the run confirms it.

```
# in apps/desktop, once; then commit the shots of `batch`, dark and light, under screenshots/
OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_THEMES=night-watch OWLERY_SCREENSHOT_DIR=<scratch> pnpm run screenshots
```

```markdown
<!-- trail/phases/phase-2.md: a row of the table; the counts above it become 21 views and 42 shots, and the sentence on the commit they were taken at names this run for `batch` -->
| `batch` | No button, and the section names no pane, since the routing names a crafter and nothing is built |
```

```aicd
verdict: fixed 8d2453eaba2d6253843110836296cda0aa23a8ba
answer: the screenshot run was taken once more, exit 0, and the two shots of `batch` are committed and in the phase record's table. Both were opened: the section says that the head commit holds no inspection and names no pane
location: `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/trail/phases/phase-2.md`, `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/screenshots/`
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `restedPast` tells the rest after a press from the one before it by the count of stages, at both presses. `holdGate` writes the file the gate's command waits on, and each case lets it go only after its last read of the running chain. With 2 s between the daemon's answer and its lists, and 6 s after the press in both built-app cases that hold the gate, 16 of 16 passed. The third case, of #66, had the same fault and is repaired the same way. The first case of the file needs no hold: it waits for the chain's stop, whatever the gate takes.

```aicd
confirms: round-3#2
```
What holds: lines 9, 12 and 13 of `changelog.md` were read against the code. Line 12 follows the new condition: with a crafter named and nothing built, the section names no chain. The condition is right on each side. A frame that stands there offers "Continue chain" before it is asked. A chain that runs or waits is asked first and says so. A build makes the pane's chain the way again. The new case of `apps/desktop/test/pull-request-offer.test.ts` fails with the condition taken out. `docs/design.md:499`, `docs/design.ko.md:499`, W18 and the two items of *Rule changes* state it alike.

What matched: `user-flow.md`. The box of a chain that waits names "Start now" on the usage limit, and "First inspection" stands before the arrow of the rested chain, which is the order of `inspectionOffer`.

What matched: the merge of the base. Git left one conflict in each of `docs/product.md` and `docs/product.ko.md`, and the merge differs from git's own result in those two files alone. Each document was compared sentence by sentence with both parents: no sentence either side added or rewrote is missing, none that either side took away came back, and none stands that neither side wrote. `docs/architecture.md`, `docs/design.md` and their Korean editions hold every line both sides added.

What matched: #1266 and this work say nothing that contradicts. #1266 changes when a merge left to the person and a failed inspection check are notified, with a window or with none, and this work changes what the view offers. A stop of the chain is told by comparing the lists before and after it (`apps/desktop/src/shared/notices.ts#chainNotifications`), so a chain that "Continue chain" started and that stops again is told again, and a click opens the view where the button stands. The notices name no button and read none of the three offers. No file of this work imports a module #1266 moved by its old path.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a work item's chain and what refuses it; the range does not change what this work does there.

One subject: `apps/desktop/src/daemon/records-place.ts` still holds the place for work records in a repository; the range does not change what this work does there.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the head, the merge with #1266 among it, labelled `unverified` in `gaps.md` | `agentory/threads/1798182929-a-stopped-chain-offers-a-way-on/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| A wait of 2 s in `daemon-chain-start.ts` between the answer `inspectionStarted` and the lists, and one of 6 s after the press in each of the two built-app cases that hold the gate; then `node scripts/test-in-electron.mjs test/daemon-new-inspection.test.ts test/new-inspection-view.test.ts` | 16 passed |
| `wayElsewhere` with its last condition taken out, then `node scripts/test-in-electron.mjs test/pull-request-offer.test.ts` | red: the new case of W18, 1 of 10 |
| `git merge-tree --write-tree fb7737243^1 fb7737243^2`, and `git diff --name-only` of its tree against the target | conflicts in `docs/product.md` and `docs/product.ko.md`, and no other file differs |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the two files *One subject* names, 860 and 832 lines, as in round 3 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed: 8 documents, each with its Korean twin |
