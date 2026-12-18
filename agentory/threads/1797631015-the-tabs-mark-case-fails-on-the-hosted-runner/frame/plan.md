# Implementation Plan: the tab's mark case that fails on the hosted runner (#1581)

## Technical context

The tree as read at `99e75651e`.

- `apps/desktop/src/renderer/work-item-view.ts`: the drawing of a work item's view, which draws the tab "Files"'s mark before the Files tab (`frame/design.md` G2).
- `apps/desktop/src/renderer/files-view.ts` and `apps/desktop/src/renderer/file-edit.ts`: the Files tab and its edit, whose acts inside the drawing take the mark away (G3, G9).
- `apps/desktop/src/renderer/unsaved-edits.ts`: the window's letting go, whose answer draws nothing (G4).
- `apps/desktop/test/unsaved-edit-kept.test.ts`: the U7/U13 case and the built-app cases of the unsaved edit (G1, G11).
- `docs/product.md` *File explorer and editor* and `docs/product.ko.md` *파일 탐색기와 편집기* (`frame/design.md` `## Rule changes`).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Change the window so the tab "Files" loses its mark at each act of G9, in the drawing of the act (`frame/design.md` *Scope* items 1 and 2) | Where a later change adds an act inside the Files tab's drawing that takes the mark away, it can hold the mark again; the U7/U13 case and the A2 case, made deterministic, fail on it on any machine. | chosen: what produces the symptom stands in the repository and is not what the issue asks to change (G7), and the rule is that the mark leaves at the act (G8). The fix also makes the case fail on the old code on every machine (G6), where it failed on the runner alone. |
| Keep the product, and have the U7/U13 case wait until the mark goes before it reads the head | The person sees the tab "Files" marked over a file with nothing unsaved until an unrelated answer or the daemon's lists draw the view (G4, G5), against U7 of #1205 and its changelog (G8). The case would pass while the product keeps the defect. | rejected: the mark's later going is not the product's rule (G8), and the producer stands in the repository (G7). |
| Run the `app` job again, or give the case a longer bound | The case fails wherever the tree's answer and the daemon's lists come after the case's read (G5), which a rerun or a longer bound does not change; it holds the release on chance. | rejected: what produces the failure is the window's drawing (G2 to G4), which stands in the repository, so the work changes it (G7). |
| Hold only the letting go in the case, and not the tree's read | The tree's answer still draws the view and takes the mark away before the read on a fast machine (G6's first probe), so the case does not fail on the old code there. | rejected: the case would pin nothing of the fix on the owner's Mac (contract rule 15). |
| Where the drawing again is made: the view draws its place tabs after the place in front, which replaces the order of G2; or an act of G9 draws the view again once it has run, which keeps that order | Drawing the place tabs later moves the scroll of the strip and the panes' tabs with them, which `apps/desktop/test/pane-tabs.test.ts` and the strip's cases read. Drawing again after an act draws the view twice for one message, and a further act added to the Files tab's drawing must draw again too. | left to the build: no other person, program or later phase breaks on either way. Both give rows A1 to A4 of `frame/design.md` *User scenarios & acceptance*, which the cases read in the page alone. The premise that keeps the order, that the strip reads nothing the places' drawing changes besides the mark, is G2's reading and is the build's to confirm where it takes that way. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The tab "Files" loses its unsaved mark at the moment the window lets the edit go, also where it takes back a kept text the file already holds, and the case that failed on GitHub's runner now fails on the old code on every machine. `frame/design.md` *Scope* items 1, 2 and 3; no handover. | In `apps/desktop`: `pnpm run typecheck`; the test files `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`; each built-app file whose case the phase adds or changes, `apps/desktop/test/unsaved-edit-kept.test.ts` among them, run once under `OWLERY_TEST_SLOW=1`. The cases of rows A1 and A2 shown red against `99e75651e` with `agentic red`, and rows A3 and A4 held by their existing cases. A5, the run on the real path for the issue's first *Done when* item on GitHub's runner, needs a platform the build's machine lacks, GitHub's hosted macOS runner, so the orchestrator takes it: a draft pull request into `main` from this branch, as `docs/testing.md` *`check` on GitHub* states, closed unmerged. Its bound is 60 minutes from the draft's opening. The stages: `changes` on Ubuntu, under a minute in G1; the four macOS jobs waiting for a runner, which GitHub cancels after about 15 minutes where none takes them, with `rerun-unstarted.yml` starting the next attempt about 1.5 minutes later (G1, G10); and the `app` job, 10 to 11 minutes once a runner holds it (G1). The bound holds two attempts no runner takes (about 33 minutes), one attempt that runs `app` (about 12 minutes), and one rerun of `app` that a runner takes at once where `app` fails on a case other than the U7/U13 case (about 12 minutes). The limits outside the repository it stands within: GitHub's placing of macOS arm64 jobs, which placed none in two of four attempts on 2026-12-18 (G1); GitHub's cancel of an unplaced macOS job after about 15 minutes (G1 measured 15 min 1 s); and the account's macOS jobs at once, five as the repository's `CLAUDE.md` records from #1070, `unverified` and answered by the orchestrator's reading of the run, so a run of another work item's macOS jobs at the same time queues the draft's four. The run ends passed at the first `app` job in which the U7/U13 case passed and the job passed. It ends failed at an `app` job in which the U7/U13 case failed. The issue's second *Done when* item, the release's pull request #1580 passing its `app` job, is a later act: the reading before the merge is the draft's `app` job above; the act is the run of `check` on #1580 at the merge of this work item into the release branch; the party that takes it is the orchestrator of the release. | 9f1f2abf7 |

## Overlap with the release

On 2026-12-19 `gh pr list --repo MichaelYcJo/owlery --state open` listed one open pull request, the release's #1580 into `main`, and none into the release branch, and the release branch's log held the release's settle. No other work item of the release meets this one. The release's pull request waits on this work item's merge, as `docs/testing.md` *`check` on GitHub* states.

## Operational impact

None: no migration, environment variable, dependency or compatibility break.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Whether the rounds end at round 2 or go on to round 3: they end at round 2, and the inspector confirms round 2's close. | Round 2 confirmed round 1's close, and its one finding was fixed at `657be5fcb` by two lines of the case file's `releaseSends`, which the base held, with its comment; `chain_check.py --worktree` names no round owed, since the fix is small by count and its close waits on the inspector's confirmation. | `docs/running/the-run.md` *The rounds* |
| 2026-12-19 | Which prefix the pull request's title takes: `fix:`. | The issue is titled `test:`, but the change is the window's: `showView` draws the place tabs after the front place, so the tab "Files" loses its mark at the act that lets an edit go, which a person sees; the cases are the work's second part. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-19 | Under which `PATH`, and how, the broad gate runs on this Mac: with a folder holding only a link `xattr` to macOS's `/usr/bin/xattr` first on `PATH`, and started through pyenv's own `python3` running the plugin's `lib/launch.py` in place of the `agentic` command. | `apps/desktop/test/daemon-files-starts.test.ts:130` calls `xattr -r -w`, and the `xattr` this Mac's `PATH` finds first is Python's, which takes no `-r` (#1566); pyenv's shim puts that `bin` first again on the `PATH` of every process it starts. | The plugin's `skills/verify/orchestration.md` *The broad gate* |
