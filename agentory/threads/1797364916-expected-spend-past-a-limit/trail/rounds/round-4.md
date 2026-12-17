# Review round 4: 1797364916-expected-spend-past-a-limit

```iadd
target: 7debad242, fixes 99cddbe5e..7debad242
```

This is a verifying round over two merges of the base. It judges three things: that the merge `f2abc3c3c` and the merge `7debad242` keep both sides of each file, the hand resolution of `apps/desktop/test/screenshots-app.ts` and the files git merged on its own among them; that each `to` and `check:` of `## Rule changes` stands once in its file at HEAD; and that the drafts shots retaken at `32cacda4c` show what `trail/phases/phase-3.md` and the design documents say of them. It read the record of round 3 first. Round 3 closed no finding, so no `confirms:`, `regression:` or `reopens:` line is owed. The code of the expected spend was not reviewed again, since the diff changes none of it, and the base's own change, the squashes of #1101 and #1377, was not reviewed, since it stands on the base.

The coordinates of round 3's confirmations, that the `check:` lines of the architecture documents name `route-stages.test.ts` and that the earlier merge kept both sides, were carried and not established again. The scripts below were run again at HEAD for the two new merges.

## Findings

None.

## Confirmations

What holds for the hand resolution: the merge `f2abc3c3c` has the parents `258034e90` (the branch) and `e8252a35b` (#1101's squash), and the merge base `8eb5c549e`. The import line from `./screenshots-scene` in `apps/desktop/test/screenshots-app.ts:47` is the one conflict. The branch side added `clearedBefore` to the base's list of names and #1101's side added `FINISHED_RISES`. The sorted list of names of the result equals the union of the two sides' lists, and neither side removed a name of the merge base's list (`comm` of the lists printed nothing in either direction). `FINISHED_RISES` stands at `apps/desktop/test/screenshots-scene.ts:367` and `clearedBefore` at `:383`, and each is used: `clearedBefore` at `screenshots-app.ts:417` and `FINISHED_RISES` in the call at `:565` and in `screenshots-views.ts:43`.

What holds for the files git merged on its own: for each file either merge changed on both sides, `git diff -U0` of the result against each parent gives the same added and removed lines, as a sorted set, as the other side's change since the merge base. A script of the round's scratch ran this over every non-image file either merge's result differs in. In the merge `f2abc3c3c` the files both sides changed are `apps/desktop/src/daemon/daemon-role-sessions.ts`, `apps/desktop/src/daemon/ledger.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-scene.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md` and `docs/design.ko.md`. The script printed 0 differing lines in both directions for each file but `screenshots-app.ts`, and for that file the four differing lines are the import line, resolved as the paragraph above says. In the merge `7debad242`, whose merge base is `e8252a35b`, the files both sides changed are `apps/desktop/src/renderer/index.html`, `docs/design.md` and `docs/design.ko.md`, and the script printed 0 for every file in both directions. So neither merge holds a line that neither side wrote, and each keeps both sides.

What holds for `## Rule changes`: a script of the round's scratch read the 14 operations of `frame/design.md` and counted each `to` in its file at HEAD, and each printed 1. They are the two `add`s on `docs/architecture.md` and `docs/architecture.ko.md`, the four `change`s and two `add`s on `docs/design.md`, and the four `change`s and two `add`s on `docs/design.ko.md`. The `check:` line of each `add` follows its `to` once, at `docs/architecture.md:338`, `docs/architecture.ko.md:338`, `docs/design.md:632` and `docs/design.ko.md:632`. The `from` of each `change` stands 0 times, except the two whose `from` is the first sentence of its `to` (the operations on the floor of the line's second row, at the sentence "never give way", in both editions), which stand once as part of that `to`. The two merges brought the base's rows "A button" and "A dialog" of `docs/design.md` and its paragraphs of other views' shots, and none copies a passage of these.

What holds for the retaken shots: I opened `agentory/threads/1797364916-expected-spend-past-a-limit/screenshots/night-watch-dark-drafts.png` and `night-watch-light-drafts.png`. In each, the group "Draft releases" now holds four rows, and the first is the failed-tag row, "The run of package failed, and no draft stands" (`v0.3.1`), which is what the merged base adds. The line "Retry the failed uploads" in the group "Finished" holds the agent's words, "2 decided, 1 ...", "Setup failed", "1 new" and the inspection's place on one row, and no words of a spend, as `trail/phases/phase-3.md` and the `to` of the operation on *A pull request that changes the window carries its screenshots* say. The lines "Check the columns of the export" (on "Inspection only") and "Fix a typo in the README" (on "Direct, no records") say nothing of a spend, and "Sort the history by date" and the hotfix line say "Likely over budget" whole, as `frame/design.md` S12 and S14 say. The two inbox shots were not retaken, and the group the change touched, the draft releases, does not stand in them. The merge of #1377 changed the drawing of dialogs, and none of the four shots shows a dialog.

What matched: whether the change still does what the issue asks. Neither merge nor the shots' retake touches the code of the expected spend, so the code reviewed in rounds 1 and 2 stands. The seams the diff touches are the import line of the screenshot app and the files git merged, which the comparison above covers on both sides. The diff of this round adds no unit of code, so no break of a unit was owed.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed one line, for `apps/desktop/src/renderer/index.html`: 1971 lines, and 1968 at the merge base. The file holds one subject, the window's one page with its markup and its styles, and the work's three lines are the style of a part of the inbox's line, as rounds 2 and 3 judged. The two merges changed nothing of that.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed two lines. The line `gated` at `apps/desktop/test/expected-spend-line.test.ts:63` stands, since the platform skips the built-app cases as the repository's other built-app files do. The line `unreached` at `apps/desktop/test/screenshots-scene.ts:377` (`CLEARED_BEFORE`) stands, since it is the data `clearedBefore` reads, and its `export` keyword alone reaches no importer, as round 3 judged.

## Nits

| What differs | Location |
|---|---|
| The phase record says the lines of the group "Asleep" "say the words whole", and in the retaken shots two of that group's four lines, the ones on "Inspection only" and on "Direct, no records", say none, as `frame/design.md` S12 asks of them. The sentence was written before round 1's fix. No later step acts on it. | `agentory/threads/1797364916-expected-spend-past-a-limit/trail/phases/phase-3.md:23` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round, since the broad gate is not a proofer's (contract rule 2). The orchestrator's broad gate at HEAD, or the narrower run `scripts/gate-course.mjs` gives after a merge, comes due after this round. | `agentory/config.json` | the orchestrator |
| Whether the retaken shots were taken at the commit `32cacda4c` follows from the commit's message and the base it merged, and the shots show the base's row. Nothing I opened shows the commit of the run itself. | `agentory/threads/1797364916-expected-spend-past-a-limit/screenshots/` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| A script of the round's scratch compared, per file, the sorted added and removed lines of `git diff -U0` of each merge's result against each parent with those of the other side's change since the merge base, for `f2abc3c3c` and `7debad242` | 0 differing lines in both directions for every file but `screenshots-app.ts`, where 4 differ, the resolved import line |
| The names of the `./screenshots-scene` import of `screenshots-app.ts` at the merge, its two parents and the merge base, listed with `grep`, `sort` and `comm` | Result equals the union of the parents' names; neither side removed a name |
| A script of the round's scratch counted, for each of the 14 operations of `## Rule changes`, its `to`, `from` and `check:` in its file at HEAD | Each `to` printed 1; each `add`'s `check:` line stands once after its `to` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | Exit 0 each; one line, and two lines, judged above |
