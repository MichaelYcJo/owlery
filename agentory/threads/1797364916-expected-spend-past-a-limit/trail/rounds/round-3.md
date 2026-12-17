# Review round 3: 1797364916-expected-spend-past-a-limit

```iadd
target: 99cddbe5e, fixes 872040b54..99cddbe5e
```

This is a verifying round, and it judges three things: that round 2's finding 1 is closed, that each `to` and `check:` of `## Rule changes` stands once in its file at HEAD, and that the merge of the base keeps both sides of each file git merged on its own. It read the record of round 2 first, then the fix diff, which is the correction row at `29cea9a00`, the `check:` lines at `3a3cf8583`, the close at `2236460f5` and the merge at `99cddbe5e`. The code the diff calls was not reviewed again, since the diff changes none of it.

The coordinates of round 2's confirmations were carried and not established again. The change of the merge itself, the base's squashes of #1261 and #1260 and the rest of the base's change, was not reviewed, since it stands on the base.

## Findings

None.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the `check:` line at `docs/architecture.md:335` and at `docs/architecture.ko.md:335` is now `check: apps/desktop/test/expected-spend.test.ts apps/desktop/test/daemon-expected-spend.test.ts apps/desktop/test/route-stages.test.ts`. It is the line the correction row at `frame/plan.md` (the last row of *Judgments of the run*) gives, and the same line stands at `frame/design.md:115` and `:120`, which `29cea9a00` folded. `git grep -n -F "route-stages.test.ts" HEAD -- docs` prints exactly those two lines. The file `apps/desktop/test/route-stages.test.ts` exists at HEAD.

What holds for each `to` and `check:` of `## Rule changes`: a script read the 14 operations of `frame/design.md` and counted each `to` in its file at HEAD, and each printed 1. They are the two `add`s on `docs/architecture.md` and `docs/architecture.ko.md`, the four `change`s and two `add`s on `docs/design.md`, and the four `change`s and two `add`s on `docs/design.ko.md`. The `check:` line of each of the two `add`s on the architecture documents, counted with `grep -c -F` on the whole line, printed 1 in each file. The merge brought each rule's neighbours in the architecture and design documents, and none of them copied a passage of these.

What holds for the merge: the files both sides changed since their merge base `77ade5581` are `apps/desktop/src/renderer/index.html`, `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md` and `docs/design.ko.md`. For each, the added and removed lines of `git diff 99cddbe5e^1 99cddbe5e` equal those of the base side's change since the merge base, and the lines of `git diff 99cddbe5e^2 99cddbe5e` equal those of the branch's own change since it. Both were compared as sorted sets of changed lines, and each difference printed 0 for each of the seven files in both directions. So the merge's result keeps both sides of each, and holds no line that neither side wrote.

What matched: whether the change still does what the issue asks. Nothing of the merge or the fixes touches the code of the expected spend, so the code reviewed in rounds 1 and 2 stands. The `index.html` count below is only the base's lines beside the branch's three.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` printed one line, for `apps/desktop/src/renderer/index.html`: 1973 lines, and 1970 at the merge base. It holds one subject, the window's one page with its markup and its styles, and the work's three lines are the style of a part of the inbox's line, as round 2 judged. The merge changed nothing of that.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed the two lines round 2 judged, one at `expected-spend-line.test.ts:63` and one at `screenshots-scene.ts:374`. Each stands for the reasons of round 2: the first is gated by the platform as the repository's other built-app files are, and the second is the data `clearedBefore` reads, whose `export` keyword alone reaches no importer.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round, since the broad gate is not a proofer's (contract rule 2). The orchestrator's broad gate at `99cddbe5e` passed its suite and failed only its chain arm, which this record owes; it was not run again here. | `agentory/config.json` | the orchestrator |
| `chain_check.py` with `--worktree` ran after this record was written and refused nothing of it. It refused `trail/gate.md` for holding no run block and `inspection.md` for standing absent, which are the orchestrator's records and come due after this round. | `agentory/threads/1797364916-expected-spend-past-a-limit/trail/gate.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| A script of the round's scratch read the 14 operations of `## Rule changes` in `frame/design.md` and counted each `to` in its file | Each printed 1 |
| `grep -c -F` of the whole `check:` line in `docs/architecture.md` and in `docs/architecture.ko.md` | 1 in each |
| `git grep -n -F "route-stages.test.ts" HEAD -- docs` | `docs/architecture.md:335` and `docs/architecture.ko.md:335` |
| For each of the seven files both sides changed, the sorted added and removed lines of `git diff -U0 99cddbe5e^1 99cddbe5e`, against those of `git diff -U0 77ade5581 99cddbe5e^2`, and of `99cddbe5e^2 99cddbe5e` against `77ade5581 99cddbe5e^1` | Each of the 14 comparisons differed in 0 lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` | Exit 0 each; one line, and two lines, judged above |
