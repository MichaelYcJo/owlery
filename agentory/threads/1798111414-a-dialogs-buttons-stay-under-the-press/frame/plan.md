# Implementation Plan: a dialog's buttons stay under the press

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each of the two dialogs keeps one height from its first frame, and the button that leaves it takes a press from then on | A short plan leaves room above the foot: about 200 px for a repository that holds every part. | chosen, because a person who wants to leave at once presses "Cancel" or "Not now" where they first saw it, whatever the daemon does (`frame/grounding.md` F1 to F3) |
| 920 for the settings and 680 for the records place | In a window 900 tall the settings take the window's greatest height, and 72 px stay empty with no setup file. A setup of three files scrolls by 273 px where it scrolled by 85. | chosen, because 920 holds the settings with the accounts' menu and a setup of one line, 915, so nothing a person sees whole today scrolls there, and 680 stands between the two lengths of the records' plan, 474 and 953. The limits outside the repository are the window's greatest height for a dialog, 32 px less than the window, and the person's display (F2, F4) |
| Each button of the records dialog's foot keeps its first box, and the main button's room stays where it is not drawn | "Close" stands with empty room at its right, for a repository that holds every part. | chosen, because "Not now" becomes "Close" at the plan's answer, and would move 91 px sideways otherwise (`frame/grounding.md` F10) |
| Both dialogs take their plan's answer through the window's hold | An answer waits as long as a button is held down, 10 s at most after the window lost the focus. | chosen, because a box under the settings' ready row still moves inside the dialog, and a press has to act on the plan the person saw |
| The records dialog says "Reading the records place…" until its plan is drawn | One more line comes and goes. | chosen, because a dialog of 680 with one sentence would look broken |
| The case of `apps/desktop/test/settle-dialog.test.ts` waits for the drawn plan, and S3 presses before it | A reader takes the wait for the repair. | chosen, because the issue's *Done when* asks this case to wait for the sign, and S3 is what holds the person's press at once. The other files that press "Not now" at the open dialog keep doing so |
| How the page's style holds the height and the foot, and how the reading sentence reaches the page | none | left to the build, because S1 to S6, S8 and H1 hold what a person sees, and no other program reads the style |
| Which files of the suite the new cases stand in | none | left to the build, because no reader looks a case up by its file, and the bound on a file's size is a check's (F9) |
| Each further place outside the policy root that says one of the two dialogs grows, or lists the dialogs under the hold | A comment stays false. | left to the build, for the proofer, which reads what the build found in `trail/phases/phase-1.md` *What this phase found* |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The settings of a repository and the dialog of its records place keep their size and their buttons' place while the plan is on its way, and a press at any time does what it says. *Scope* items 1 to 5, H1, R1, R2. The shots of the views `settings`, `records`, `check-move` and `records-earlier` in Night watch's two appearances, in the work item's folder `screenshots/`. | `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`. The changed test files and those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`; they belong to the suites `pnpm --filter @owlery/desktop run test:unit` and `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`, the second taken once at the phase's end. On the real path, with the built app, a running daemon and a real repository: a case for S1 on the settings, one for S2 on the records dialog, S3 and S7 on both, and S10's own file. S9: `pnpm --filter @owlery/desktop run screenshots`, after which the four views are opened and compared. The build takes each of these runs; none spawns an agent and none needs another platform, so the orchestrator has no run on the real path. | 0aa27d02d |

One phase, one crafter's spawn and one pull request. No part merges on its own: the height without the hold leaves S7 open, and each is a few lines.

## Overlap with the release

Read on 2026-12-24: the issues of the release's other work items. Their frames stood as unfilled drafts, so what follows for them comes from their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1952 with #1961 | `apps/desktop/src/renderer/renderer.ts`, only if its frame changes how the window wires a pane's resume | #1645 | This work changes the wiring line of two dialogs there, and is the smaller diff. |
| #1959 with #1936 | `apps/desktop/src/renderer/`, only if the window comes to say that a branch's new name did not reach the records. No shared line is expected. | either | Whichever is second takes the base, and runs the screenshot run again only where the merge touches what `Check inputs` names for it. |
| each item that changes a rule | `docs/architecture.md` and `docs/architecture.ko.md`, in other paragraphs | either | Paragraphs apart merge by git. |

#1940, #1941 with #1942, #1943 with #1953, #1935 with #269, #1938 with #1948, and #1148 change the daemon or the repository's checks, and no shared source is expected.

## Operational impact

No migration, no environment variable, no dependency and no field of the protocol. The pull request carries no version move. The window changes, so the screenshot run is owed, and the shots are committed with the change.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 0 proposals, 0 agreed, 0 agreed with a change, 0 rejected. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | Two dialogs of the app lost a press; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
