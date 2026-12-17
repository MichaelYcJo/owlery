# Review round 6: 1797364916-expected-spend-past-a-limit

```iadd
target: 932582961, fixes 16d61c8ba..932582961
```

This is a verifying round after round 5, which opened one `should`. The round judges three things: that round 5's finding 1 is closed, that each `to` and `check:` of `## Rule changes` stands once in its file, and that the folds of round 5's two nits in `frame/design.md` and `frame/plan.md` are true. The fix diff is `e2c9edd91`, `9b074f602` and `932582961`: two documents' one sentence, two `to` lines, one correction row, two nit folds in the frame, and the round 5 record. No code changed (`git diff --stat 16d61c8ba HEAD -- apps` printed nothing), so the round breaks no seam and reviews no unit.

## Findings

No new finding.

## Confirmations

```iadd
confirms: round-5#1
```

What holds: `apps/desktop/src/shared/protocol-ledger.ts:60` types `windows` as null in an entry the daemon reads no stream of (a broad gate's, a pane's stage's, a stage a crash cut, a line written before the field) and as one item for each window a value with a used share and a reset time named, with no item for a window that reset or whose share fell. `docs/architecture.md:194` ends "No share shows where the session handed over no value ... for a stage a pane's session ran, for the broad gate, and for a stage cut by a daemon that crashed". The English sentence at line 337 of `docs/architecture.md` now reads "an entry of the ledger keeps, where its stage's session handed over limit values, how far each window those values named rose while the stage ran, and the expectation reads only what a stage spent", and the Korean one says the same. The sentence carries no universal the field's null cases contradict. The clause "the expectation reads only what a stage spent" stands, since no commit since round 5 touches `apps` (`git diff --stat 16d61c8ba HEAD -- apps` printed nothing, executed).

What holds for `## Rule changes`: a script of the round's scratch read each `to:` and `check:` line of the `add` operations in `frame/design.md` and counted it in its file at HEAD. For `docs/architecture.md` and `docs/architecture.ko.md` the `to` printed 1 as a substring and equals the sentence now in the document (executed: the count of a `to` as a substring of its file is 1 only where the two are equal), and each of the two `check:` lines the work adds printed 1 as a whole line, at lines 338 and after. The four `to` lines on `docs/design.md` and `docs/design.ko.md` the fix did not touch printed 1 each. A `check:` line of `docs/design.md` and `docs/design.ko.md` that the script counted 24 times is the screenshots test's line that many rules of the file share, and no operation of this work adds it twice.

What holds for the folds of round 5's two nits: nit 1, `frame/design.md` G5 and the two correction rows of `frame/plan.md` now say #1101's squash `e8252a35b` was merged into this branch at `f2abc3c3c`. `git log -1 --format=%P f2abc3c3c` prints the branch's parent and `e8252a35b` as its second, and `git merge-base --is-ancestor e8252a35b HEAD` holds (executed), so the sentence is true. Nit 2, the bullet *Expect a share of the usage limit* of `frame/design.md` now reads "Since #1101 merged, a ledger entry keeps how far each window its stage's session named rose" and "A follow-up issue, after #1257 merges": the field is the one `protocol-ledger.ts:60` types, the rise is the account's as the bullet says, and the dependency left is #1257's forecast alone.

What holds for the new correction row of `frame/plan.md` (the third of the day): it opens with `Which frame statement this corrects:`, names the last sentence of the two `to` lines as the first correction row wrote it, and its "in its place" equals the sentence now in the two `to` lines. Its Grounds cell names round 5's finding 1, `protocol-ledger.ts` and the ledger paragraph, which say the same. The `to` lines in `frame/design.md` were also rewritten, so the frame and the correction row do not disagree for a reader of either.

`python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.0 --root . --worktree` printed the refusals this round answers: round 5's finding as open with a verifying round owed, the last round behind HEAD, the gate and the inspection behind HEAD, and the withheld verdict of `inspection.md`. None names the content of this record. It printed no notice naming a test pin or a copy of this work item.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed one line, for `apps/desktop/src/renderer/index.html`, 1971 lines and 1968 at the merge base. One subject: the window's one page, markup and styles together, and no commit since round 4 changes it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed two lines, the same two as rounds 4 and 5, and the fix diff changes no test. The `gated` line at `apps/desktop/test/expected-spend-line.test.ts:63` stands: the platform skips the built-app cases as the repository's other built-app files do. The `unreached` line, the export `CLEARED_BEFORE` at `apps/desktop/test/screenshots-scene.ts:377`, stands: the scene file's other exports are read the same way, by the screenshot app that the platform runs.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round (contract rule 2); the orchestrator's message names the broad gate's suite as passed at HEAD, which this round did not open. | `agentory/threads/1797364916-expected-spend-past-a-limit/gaps.md` | the orchestrator |
| Whether the inspector's verdict withheld at `2efed0567` is cleared. The inspection is behind HEAD, so the inspector runs again after this round. | `agentory/threads/1797364916-expected-spend-past-a-limit/inspection.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| A script of the round's scratch counted each `to:` and `check:` of the `add` operations of `## Rule changes` in its file at HEAD | `docs/architecture.md`, `docs/architecture.ko.md`: `to` 1, each added `check:` 1; `docs/design.md`, `docs/design.ko.md`: each `to` 1 |
| `git merge-base --is-ancestor e8252a35b HEAD`, and `git log -1 --format=%P f2abc3c3c` | holds; second parent `e8252a35b` |
| `git diff --stat 16d61c8ba HEAD -- apps` | no line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | one line, and two lines, judged above |
