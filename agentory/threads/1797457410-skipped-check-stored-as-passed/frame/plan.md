# Implementation Plan: the daemon stores a check GitHub skipped as passed (#1375)

## Technical context

The tree as read at `77ade5581`.

- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, which phase 1 moves together, and `apps/desktop/test/records-place-workflow-text.test.ts`, which holds the second to the text `apps/desktop/src/daemon/records-place.ts` writes for the first (`frame/design.md` G8 and G9).
- `apps/desktop/src/daemon/pull-request-checks.ts`, where a rollup entry becomes a check and the checks become the pull request's one result (G1).
- `apps/desktop/src/shared/protocol-github.ts`, the type of a check the daemon stores and sends, and `apps/desktop/src/daemon/github.ts`, the reader and the copy of a stored pull request that `apps/desktop/src/daemon/repositories.ts` and `apps/desktop/src/daemon/last-look.ts` go through (G5).
- `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/renderer/view/line.ts`, the view's rows and result and the line's words (G4, G7).
- The readers that hold as they stand: `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/renderer/view/notifications.ts`, `apps/desktop/src/daemon/check-failures.ts` and `apps/desktop/src/daemon/pull-request-watch.ts` (G3, G4), and `apps/desktop/src/daemon/head-runs.ts` (G6).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A check GitHub skipped takes a fourth state, `skipped`, which the daemon stores and sends (H2) | A daemon of an earlier build refuses a store that holds it and keeps the file aside (S9). | chosen: the store then says what GitHub said, which is the issue's first *Done when* item. What an earlier build does with a later build's file is already the rule of `docs/architecture.md` *State lives in three places*. |
| The state stays `passed`, and an optional mark beside it says the check was skipped | Every reader that reads the state alone (G4) keeps reading a run that did not happen as a pass, and the store keeps the defect the issue names. | rejected: it spares only the earlier build of S9, which the rule cited above already provides for. |
| A check GitHub skipped is left out of the list | The view no longer shows that the job was skipped, against the issue's first *Done when* item, and the count of the checks no longer matches GitHub's list. | rejected |
| The daemon stores GitHub's own conclusion for each check, in place of Owlery's state, and the window reads it | Every reader of the state (G4), the window among them, would then read GitHub's words, and a `StatusContext` gives a second set of them. Each reader would repeat the reading `apps/desktop/src/daemon/pull-request-checks.ts` does once. | rejected: the premise that keeps the structure is that the daemon reads GitHub's words into Owlery's own in one place, which `apps/desktop/src/shared/protocol-github.ts` states of a check ("its state read into one of three"), checked by read. The work widens the set and keeps the one place. |
| The pull request's one result keeps its four values, a skipped check counting with the passed ones (*Scope* item 3) | None found: the readers of G3 read the result as before. | chosen: no merge and no line state changes. |
| The result reads a skipped check as no pass, or gains a value `skipped` | The delegated merge and the release's close hold every pull request into a release branch, whose `unit`, `app` and `slowdowns` GitHub skips by design (G2), until a person merges it by hand. | rejected |
| The kept checks are listed failed, pending, skipped, then passed (*Scope* item 4) | Past 50 checks, the passed ones are the first left out of the kept list, which the view's foot counts as before. | chosen: the count of S6 is whole wherever the failed, pending and skipped checks number 50 or fewer, and a check that ran nothing is read before those that passed. |
| The skipped checks are listed after the passed ones | Past 50 checks, the skipped ones are the first left out, and the line's count says fewer than GitHub skipped. | rejected |
| A skipped row takes the mark `no-agent` and the words "Skipped" (G7) | None found: the window draws the mark in every theme. | chosen: the approval line draws a place that has not started with the same mark. |
| A skipped row takes the mark `finished` of a passed check, with the words "Skipped" | The icon a person scans says the check ran and finished, so the row says two things. | rejected |
| A check that concluded `NEUTRAL` takes a state of its own in this work | It adds a second state and its words to a fix that the release's other items wait on to merge. | rejected: `NEUTRAL` is a run that ran and judged neither way, outside the issue's class of a job that did not run (*Scope*, Out), and it is a follow-up draft. |
| The screenshot run gains a view with a skipped row | A view, a switch of the stand-in for `gh` and a paragraph of `docs/design.md` are added for a fact phase 2's `app` case already shows in the built app (G11). | rejected |
| Phase 1 is cut into a pull request of its own | A second chain of rounds, broad gate and inspection is spent on two lines. The release's other items need the move only before they merge, since each takes it by merging the release branch, and phase 2 is one spawn. | rejected: the one pull request reaches the release branch about as early, at one inspection's cost. |
| Whether the line's second row and the view's result take their words from one function or from two | None: both say the words of S6, which the cases of S6 hold for each. | left to the build: no other person, no other program and no later phase reads which function composes the words. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The app's version and the pull request check's pin move to the release's version, as the release's first pull request moves them. *Scope* item 1; H1. The commit that closes the phase adds `changelog.md` with the version move. | The test files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json .github/workflows/owlery-inspection.yml` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`; `pnpm run typecheck` in `apps/desktop`. The heavy commands `Check inputs` in `agentory/config.json` owes for `apps/desktop/package.json`: `install` and `test:app` of `Heavy commands`. The run on the real path of S1: `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. The run on the real path of the pin, at most 1 minute: the two clone commands of the step H1 states, run in the crafter's scratch directory against GitHub, where the clone of the tag fails while no tag `v0.10.0` stands (G9) and the clone of the release branch succeeds. It proves only that the pin reaches a ref GitHub holds, which no suite reads. | 1ba41b1dd |
| 2 | nothing | A job GitHub skipped reads "Skipped" in the work item's view, and the line counts the skipped jobs, while every merge reads them as before. *Scope* items 2, 3, 4, 5 and 6; H2. Writes the operations of `frame/design.md` `## Rule changes`. | The test files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths the phase changes, `test/pull-request-checks.test.ts`, `test/view-line.test.ts`, `test/pull-request-owed.test.ts` and `test/pull-request.test.ts` among them, run in `apps/desktop` as `node scripts/test-in-electron.mjs <files>`; each `process`, `daemon`, `pty` or `app` file whose cases the phase adds or changes, once more as `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`; `pnpm run typecheck` in `apps/desktop`; `node scripts/documents-check.mjs` at the repository's top. The heavy commands `Check inputs` owes for `apps/desktop/src/`: `test:app` and `screenshots`, the second comparing no shot (G11). The issue's second *Done when* item is the `logic` case of S2, which reads checks with a skipped job. The runs on the real path of the issue's first *Done when* item, split at `gh`: (a) S7, at most 2 minutes: the daemon's read of a pull request in `apps/desktop/src/daemon/github.ts`, at the phase's commit, called from a `test_tmp_*` script in the crafter's scratch directory through the person's own `gh` on #1378. It proves only that GitHub's real answer for a skipped job reaches the state `skipped` and the result `passed`, which no stand-in can show. (b) An `app` case: the built app, its daemon and its window, with a stand-in for `gh` that lists one check run concluded `SKIPPED` beside passed ones, reads the view's row "Skipped" and the view's result "Checks passed, 1 skipped" (S5, S6); the line's second row of a work item whose inspection stands cleared reads "Cleared", so the `logic` case of `test/view-line.test.ts` holds the line's words. be742fea2 |

## Overlap with the release

Read on 2026-12-17 with `git diff --name-only origin/release/v0.10.0...origin/<branch>` on the branch of each open item of the milestone. The branches of #1373, #1374, #1377, #1101, #1257, #1260 and #1261 each held their `routing.md` alone. #1100's branch held its frame, committed before this work's routing. The bodies of #1373, #1374, #1377, #1260 and #1261 name no file this work changes. #1374's subject, the pull request stage, is stated in `docs/architecture.md` *Code runs the order, the orchestrator judges*, the section two operations of this work change, so its frame may meet this work there once it is drawn.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Each other item of the release | `apps/desktop/package.json` `version` and `.github/workflows/owlery-inspection.yml`, which `apps/desktop/test/records-place-workflow-text.test.ts` reads together (G8) | #1375 | The release's first pull request carries the version move (`docs/roadmap.md` *Releases and the tracker*), and the milestone's description, read on 2026-12-17, orders this item first in its track for that reason. An item that merges the release branch after this one takes both lines with its merge. |
| #1100 | `apps/desktop/src/renderer/view/line.ts` and `apps/desktop/test/view-line.test.ts`. #1100's frame changes the parts of a line's second row for an expected spend, and this work the words of a pull request's row. | #1375 | This item goes first in its track and carries the version move, and the milestone frames #1100 after #1257's frame. The item that merges second merges the release branch and keeps both changes, which stand in different functions of the file. |

```iadd
build-after: none
```

## Operational impact

- This pull request carries the release's version move. Phase 1's commit that adds `changelog.md` carries it, and the version is read from the `version` of `apps/desktop/package.json`.
- The inspection workflow clones the check from the tag of the version, and from the release branch until that tag exists (`frame/design.md` G9).
- A check of a stored pull request can hold the state `skipped` (H2). A daemon of an earlier build started on the same run folder keeps that `repositories.json` aside and starts with no repositories (`frame/design.md` S9), so a person who goes back to an earlier build copies the file first.
- No dependency, no migration and no environment variable is added.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-17 | Which frame statement this corrects: phase 2's *Verified by* cell, run (b), and S6's *Verifiable how* cell said the `app` case reads the line's "Checks passed, 1 skipped". In their place: the `app` case reads the view's row "Skipped" and the view's result "Checks passed, 1 skipped", and the `logic` case of `test/view-line.test.ts` holds the line's words. | Phase 2's crafter found that a work item whose inspection stands cleared shows "Cleared" in its line's second row (`apps/desktop/src/renderer/view/line.ts#lineText`, the `cleared` row), so the built app cannot show the line's words for such a work item (`trail/phases/phase-2.md`, `be742fea2`). | `frame/design.md` S6; the plugin's `skills/implement/framing.md` *A phase is verified by its suites, and each promise by a run on the real path* |
