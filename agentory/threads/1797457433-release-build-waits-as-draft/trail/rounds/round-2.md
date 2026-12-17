# Review round 2: 1797457433-release-build-waits-as-draft

```iadd
target: 154990a6f, fixes 749751d1f..154990a6f
```

This round carried round 1's coordinates and no verdict: the seam `apps/desktop/src/renderer/release-dialog.ts:82` and the break that round 1 ran on it. It read the diff of the fixes, which changes two test files and two sentences of `frame/design.md`, and it re-ran round 1's `evidence: executed` line at the new target.

## Findings

No finding. The fix diff adds no unit of code and no case that holds no fact of the frame.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: finding 1 is answered. The built-app case at `apps/desktop/test/draft-releases-view.test.ts:188-217` now answers a draft of the same tag for the second repository before the refresh that publishes the first repository's draft, waits for the inbox's row of that second draft (line 214), and then requires the dialog's row to have no press and the plain sentence (lines 215-216). Round 1's break, which passes every repository's drafts to `releaseRows` in place of `repository.drafts`, now makes the file fail: `agentic mutate` printed `red: the cases failed against the mutation (exit 1)`, the case failed at `test/draft-releases-view.test.ts:215`, the wait for the row without its press, and the other four cases passed. The case's title ends `(#1261 A1, A5, A6, A7)`, and the title of the unit case at `apps/desktop/test/view-release.test.ts:157` names A1 to A4, which that case holds. Executed.

What matched: the nit of round 1 is answered. The *Verifiable how* cells of A5, A6 and A7 in `frame/design.md` *User scenarios & acceptance* now name the built-app case of `apps/desktop/test/draft-releases-view.test.ts`, and A6 keeps the unit case for the row before and after the drafts change. Read.

What matched: what worked before still works. The fix diff touches tests and the frame alone, so no behaviour of the merged tree changes against round 1's target. Read.

What matched: the new step can fail for its own reason, and not through the machine's order. It answers the second repository's drafts before `refreshBehind()` and waits on the inbox's row of that draft before it reads the dialog, so the dialog's row is read after the lists that hold both repositories' drafts have reached the window. Read at `apps/desktop/test/draft-releases-view.test.ts:211-216`.

The two commands the spawn prompt names printed nothing to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` said that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the whole suite, the repository-wide lint and the typecheck, which the build hands over unverified. | `node scripts/gate.mjs` | the orchestrator |
| The run on the real path of phase 1, which round 1 left to the inspector and which the fixes do not change. | `trail/phases/phase-1.md` *What this phase found* | the inspector |
| Q1 of `frame/questions.md`, whether the count of the work items merged since the last published release belongs to this work. | `frame/questions.md` Q1 | a person |

Nothing is left open by this round. What comes due is the orchestrator's runs on the real path, then its broad run, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace "releaseRows(held.releases, repository.folder, dialog, repository.drafts)" "releaseRows(held.releases, repository.folder, dialog, held.repositories.flatMap((other) => other.drafts ?? []))" --timeout 900 --tests "sh -c 'cd apps/desktop; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts'"`, run at `<root>` | `red: the cases failed against the mutation (exit 1)`: 1 of 5 cases failed, the case of A1, A5, A6 and A7, at `test/draft-releases-view.test.ts:215`; the other 4 passed. The run waited about 500 s for the machine's slots. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, run at `<root>` | Exit 0. It named no file. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, run at `<root>` | Exit 0. It printed nothing. |
