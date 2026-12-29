# Phase 4: 1798364833-a-reversal-reads-applied-once-it-is

## What this phase found

**The frame holds, with two gaps.**

- A fourth case file pinned the words that count heavy decisions alone. `frame/design.md` *Removes* names three. `apps/desktop/test/heavy-merge-mended.test.ts` pinned them in the walk of a refused commit, and its pin is rewritten. Judged against *Scope* item 7, which gives every reversal one wording.
- R2 does not list `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, the rule on the state of a work item's line. That rule lists each hold of the record that leaves the line waiting for the person, and the hold on a reversal is one more. The rule and its Korean edition name it now. Judged against S15, which has the work item stand among those that wait for the person.

**Choices from the `left to the build` row on the words of the hold.**

- The second count is `RecordHold.unanswered`. It counts what the branch's head holds, whatever the worktree's record says, since the merge takes the head.
- The sentence of the hold speaks of a route with no review. On a route with a review `step.ts#stepOwed` owes a fix pass before the next inspection, so Owlery's own order clears no head that still holds a reversal there. An `inspection.md` written by hand can, and the sentence is then wrong about the route. Judged against S14 and S15.
- The line and the notice say "No fix pass answered your reversal, so the merge waits for you".
- The hold stands whatever the head is, as the hold on a step left for the person does, so a push tells nobody again. It is told apart by the first decision that stands reversed. Judged against S15's "told once".

**What the later phases need.** `pull-request-watch.ts#unreadBeforeMerge` counts the state `reversed` alone. A state those phases add beside it holds no merge until that function counts it.

**Each new case was seen red** against the code before the phase. S14's case is not among them. Its merge waited before the phase too, and at this phase's commit the case could not have shown why: its world held no round record, so the inspection stood lapsed before the reversal (round 1, finding 1).

```
P='apps/desktop/src/daemon/chain/pull-request.ts apps/desktop/src/daemon/chain/says.ts apps/desktop/src/daemon/daemon-pull-request.ts apps/desktop/src/daemon/github.ts apps/desktop/src/daemon/merge-holds.ts apps/desktop/src/daemon/pull-request-watch.ts apps/desktop/src/daemon/repositories.ts apps/desktop/src/renderer/view/decisions.ts apps/desktop/src/shared/merge-left.ts apps/desktop/src/shared/protocol-github.ts'; agentic red --from 62c61d263 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reversal-merge.test.ts'" $P
agentic red: red (exit 1 with the paths as 62c61d263 holds them, exit 0 at HEAD 053295431; 0 of 10 paths did not stand at 62c61d263, and 0 files of HEAD's were taken out; 18.1s)
```

```
agentic red --from 62c61d263 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/watch-merge-waits.test.ts -t reversed'" $P
agentic red: red (exit 1 with the paths as 62c61d263 holds them, exit 0 at HEAD 518af4f90; 0 of 10 paths did not stand at 62c61d263, and 0 files of HEAD's were taken out; 122.5s)
```

```
agentic red --from 62c61d263 --tests "node apps/desktop/scripts/test-in-electron.mjs test/chain-store.test.ts test/merge-waits.test.ts test/pull-request-watch.test.ts test/heavy-reads.test.ts test/repositories.test.ts test/view-line-state.test.ts test/merge-holds.test.ts test/line-state.test.ts test/pull-request-owed.test.ts test/merge-left.test.ts test/daemon-notices.test.ts test/reversal-merge.test.ts" $P
agentic red: red (exit 1 with the paths as 62c61d263 holds them, exit 0 at HEAD 9181d3af5; 0 of 10 paths did not stand at 62c61d263, and 0 files of HEAD's were taken out; 23.8s)
```

**Breaks of the new units and of each seam.** For a call with one break the second line is the verdict, which the command prints first.

```
agentic mutate apps/desktop/src/daemon/chain/says.ts --replace ': unanswered > 0 ? { personHold: "reversal" as const, heldForPerson: true as const }' '' --replace '{ personHold: "reversal" as const, heldForPerson: true as const }' '{ personHold: "reversal" as const }' --replace '...(unanswered === 0 ? [] : [reversalUnansweredSays(unanswered)]),' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-store.test.ts --bail 1'" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

```
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --replace 'const undone = new Set(owed.reversed);' 'const undone = new Set(owed.reversed.filter((id) => weighed.some((read) => read.id === id)));' --replace 'const unanswered = head.decisions.filter(({ state }) => state.is === "reversed").length;' 'const unanswered = head.decisions.filter(({ state, heavy }) => state.is === "reversed" && heavy !== null).length;' --replace 'const unanswered = head.decisions.filter(({ state }) => state.is === "reversed").length;' 'const unanswered = here.decisions.filter(({ state }) => state.is === "reversed").length;' --replace '"record", "reversal", "step"]' '"record", "step"]' --replace '!undone.has(read.id) && ' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-watch.test.ts --bail 1'" --out <scratch>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

```
agentic mutate apps/desktop/src/shared/merge-left.ts --replace 'standing: true, apart: ({ decisions }) => decisions.find(isReversed)?.id ?? null }' 'standing: false, apart: ({ decisions }) => decisions.find(isReversed)?.id ?? null }' --replace 'standing: true, apart: ({ decisions }) => decisions.find(isReversed)?.id ?? null }' 'standing: true }' --replace ', ...decisions.filter(isReversed).slice(0, 1)]' ']' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/merge-left.test.ts --bail 1'" --out <scratch>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.3s)
```

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --replace '...(unanswered === undefined ? {} : { unanswered }), ' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/pull-request-owed.test.ts --bail 1'" --out <scratch>
red: the cases failed against the mutation (exit 1) (1.8s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --replace 'value.recordHold.reversed, value.recordHold.unanswered]' 'value.recordHold.reversed]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/repositories.test.ts --bail 1'" --out <scratch>
red: the cases failed against the mutation (exit 1) (2.2s)
```

```
agentic mutate apps/desktop/src/daemon/merge-holds.ts --replace ' && personHold !== "reversal"' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/merge-holds.test.ts --bail 1'" --out <scratch>
red: the cases failed against the mutation (exit 1) (2.0s)
```

The field's name in the list of the fields the store knows is held by the typecheck and by no case: the same break passed `test/repositories.test.ts`.

```
agentic mutate apps/desktop/src/daemon/repositories.ts --replace "reversed: true, unanswered: true," "reversed: true," --tests "pnpm --filter @owlery/desktop run typecheck" --out <scratch>
red: the cases failed against the mutation (exit 2) (26.2s)
```

**The files run in place of the suite.** `apps/desktop/scripts/tests-reading.mjs` names nearly every test file for the changed paths, since they stand in the modules the daemon and the window share. The files run are those the phase changes and those that read the hold, the merge or a reversal. They passed at the phase's last commit or at the commit named, one file excepted at its first run: `heavy-merge-mended.test.ts` failed there on the pin above and passed once that was rewritten.

- At `129e3113a`: `chain-store`, `daemon-notices`, `heavy-merge-mended`, `heavy-reads`, `line-state`, `merge-holds`, `merge-left`, `merge-waits`, `pull-request-owed`, `pull-request-watch`, `repositories`, `reversal-merge`, `view-line-state` and `watch-merge-waits`.
- At `053295431`: `chain-judgments`, `chain-pull-request-merge`, `chain-start`, `daemon-bring-up`, `daemon-late-reversals`, `daemon-merge-leaves`, `daemon-new-inspection`, `daemon-notices-merge`, `daemon-prerequisites`, `daemon-record-reads`, `daemon-word`, `finding-step-merge`, `heavy-merge-head`, `heavy-merge-walks`, `heavy-reads-merge`, `merge-ask`, `pull-request-left`, `wait-merge`, `watch-marks`, `watch-merge-end`, `watch-merge-persons`, `watch-merge-unread`, `watch-merge`, `base-bring-up`, `judgment-left`, `merge-end`, `merge-offer`, `new-inspection`, `notices`, `record-times`, `records-sent`, `stage-questions`, `view-decisions`, `view-line`, `view-sight`, `view-summary`, `decision-record-text`, `decision-record`, `left-steps`, `pull-request` and `unsent-marks`.
- At the commit after it, which changes one pin of a case: `merge-left-view`, `heavy-decision-view`, `kept-findings-view`, `cut-files-merge`, `daemon-merge-pull-request`, `daemon-release-close`, `daemon-route-work-item`, `test-runner-press`, `repositories-file`, `route-change`, `view-facts`, `release-hold` and `merge-pull-request`.

No screenshot run was taken: `git grep -n reversal -- 'apps/desktop/test/screenshots*'` shows no shot that draws the hold's sentence.

**The account of the search**, for the fact of R2 and the facts of the diff: which reversals hold a merge, and which holds of the record are the person's.

```
git grep -nE 'your reversal of|heavy decisions the person reversed|has read every heavy|heavy one the person has not read holds|has not read and the steps left|holds it reversed|reversal or a mark|as a reversal does' -- docs apps/desktop/src apps/desktop/role-bundle ':!docs/*.ko.md'
git grep -nE 'reversal of [^ ]+ heavy|heavy decisions? (the person|you) reversed|heavy decision reversed' -- docs apps README.md
git grep -nE '"read" ?\| ?"record" ?\| ?"step"|personHold (!==|===) "step"|"record", "step"|`read` and `record`' -- apps
git grep -niE '(holds?|waits?|waiting) .{0,60}(reversal|reversed)|(reversal|reversed).{0,60}(holds? (the|a) merge|merge waits)' -- apps docs ':!docs/*.ko.md'
```

- `apps/desktop/test/watch-merge-waits.test.ts`, "a heavy decision reversed": names the case of a heavy decision, beside the new one of a decision that is not.
- `apps/desktop/src/shared/protocol-github.ts` on `heldForPerson`: excepts `read` and `record` alone, and `reversal` carries the mark as every other hold there does.
- The other places the fourth command prints, among them `apps/desktop/src/daemon/carry-place.ts`, `apps/desktop/src/daemon/late-reversals.ts` and the settle's and the carry's rules of `docs/architecture.md`: they speak of a merged commit, a carry or the commit of a word, and none says which reversals hold a merge.
- `apps/desktop/test/wait-merge.test.ts` and `apps/desktop/test/watch-marks.test.ts`: wait for the hold on a step, which is as it was.

Cases that drive another program:

- `apps/desktop/test/reversal-merge.test.ts` "waits while no commit holds the reversal": the read of the merges at line 43 and of the hold at line 44 stand on the refused commit, shown reached by the wait at line 42; the removal of the hook at line 45 stands on the same; the reads of the hold and the merges at line 48 stand on a judgment after the commit, shown reached by the waits at lines 46 and 47
- `apps/desktop/test/reversal-merge.test.ts` "waits for a new inspection where the branch's head": the reversal at line 59 stands on the daemon's first lists, shown reached by the `ready` that `heavy-merge-cases.ts` waits for; the end of the check at line 61 stands on the commit of the reversal, shown reached by the wait at line 60; the reads at line 63 stand on a judgment of that head, shown reached by the wait at line 62
- `apps/desktop/test/reversal-merge.test.ts` "waits for the person where the inspection cleared": the end of the check at line 80 stands on the daemon's first whole read and on no window connected, shown reached by the answer at line 76 and the close at line 79; the read of the merges at line 82 stands on the notice, shown reached by the wait at line 81; the close at line 86 stands on further reads, shown reached by the wait at line 85; the reads at lines 89 and 90 stand on the hold in the lists, shown reached by the wait at line 88; the read of the notices at line 92 stands on a span past the gathering, at line 91, since a notice that does not come sets no state
- `apps/desktop/test/watch-merge-waits.test.ts` "is told by the daemon once where the commit of": the reversal of the row stands on the decision in the lists, shown reached by the wait in `reverses`; the row's next act stands on a judgment past the checks that stored the hold, shown reached by the reads in `reversesLight`; the case's own acts and waits are as they were
- none in `apps/desktop/test/heavy-merge-mended.test.ts`: the words one row expects, with no act or wait changed; `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line-state.test.ts`: functions on values, and a store's file in a folder of the case's own
