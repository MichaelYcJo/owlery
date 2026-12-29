# Review round 4: 1798364828-a-pull-request-says-what-moves-it

```aicd
target: 51ae201a9c34d32648283f3763212da8042b4131, fixes 6c63566f6..51ae201a9
```

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: the case waits for three more refused pushes of the second daemon, which the remote's own hook counts, at `apps/desktop/test/watch-marks.test.ts:284`, and `said` reads the first lists too, so nothing of the case stands on time. It passes at the target, on a machine that also ran the gate. The assertion is the one round 3 saw red where the next daemon forgets the stored failure.

What matched: the case of the look now reads that its send is told to what keeps the daemon, once and for that work item, which held nothing in round 3. The spy calls through and is taken back before the assertion.

What matched: the new sentence is true of what `apps/desktop/src/daemon/pull-request-find.ts` finds on the direct route. `belonging` takes the one open pull request of this repository whose head branch bears a name `pushedAs` gives. In a probe over real git, for a work item with no records, `pushedAs` gave the branch's own name where it was pushed with an upstream, with none, and while it still tracked the base. It gave none where the branch was pushed under another name, with an upstream or not. A fork's pull request is set aside by `belonging`. A closed pull request that is stored leaves the work item looked for, so "reopen it, or open another," ends in the same place.

What matched: the sentence stands alike in each place that states it: `apps/desktop/src/shared/pull-request-offer.ts:82`, the three cases that pin it, `docs/design.md:499` and `docs/design.ko.md:499`, S13 in `frame/design.md`, `user-flow.md` and `changelog.md`. A search for the old wording finds none left. The sentences of "Review only" and of a route the orchestrator judged direct say nothing of what Owlery shows, so they needed no change.

What matched: both `direct` shots draw the new sentence whole, on four lines, with nothing cut in either theme.

What matched: the rows changed in `frame/design.md` *Cases left out*, `frame/plan.md` *Judgments of the run* and `trail/phases/phase-2.md` hold against the tree, and the nit of round 3 is mended.

Cases that drive another program:
- `apps/desktop/test/watch-marks.test.ts` "calls nobody at the first failure": the read of what the hold said stands on the third refused push of the second daemon, shown reached by line 284; the hook is taken away after it, and the merge stands on its own wait.
- `apps/desktop/test/watch-marks.test.ts` "comes soon again after the look found": the read of the calls stands on the merge, shown reached by the wait before it.
- none in `apps/desktop/test/open-pull-request-view.test.ts`: only the text it compares changed; `apps/desktop/test/pull-request-offer.test.ts` and `apps/desktop/test/pull-request-press.test.ts`: functions over values.

## Nits

| What differs | Location |
|---|---|
| "Owlery does not find one from a fork or from a branch of another name" is too wide. A branch renamed in git after its push is still found under the name it was pushed with. "Owlery does not find one from a fork, or from a branch pushed under another name than it had here." holds | `changelog.md`, the first bullet of #2064 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the change pass at the target, the case of the built app in `apps/desktop/test/open-pull-request-view.test.ts` among them, with the lint over the whole tree | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_names.test.ts test/pull-request-offer.test.ts test/pull-request-press.test.ts`, the first a probe of `branchRefs` and `pushedAs` over seven ways a branch with no records was pushed or renamed | Exit 0, 44 passed: 7 of the probe, 17 and 20. The own name for the three pushes under it, no name for the two under another one, and the earlier name for the two renames. |
| `node scripts/test-in-electron.mjs test/watch-marks.test.ts -t 'calls nobody at the first failure\|comes soon again'` | Exit 0, 2 passed, 29 skipped. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
| `node scripts/file-sizes-notice.mjs --grew 6c63566f6` | No file grew past the guide. |
| `node scripts/documents-check.mjs` | Passed, each document with its twin. |
