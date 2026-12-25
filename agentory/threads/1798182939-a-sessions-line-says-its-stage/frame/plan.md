# Implementation Plan: a session's line names its stage and keeps the prompt behind a press

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The line takes the session's name from the unit the dialogs take it from | An ended session of an earlier chain is named without its round (A2). | chosen, because one session then has one name in the whole window, and a new kind of stage gets its words once |
| A session with no role is told by its prompt on the line, and stays "Session" and its number in the dialogs | One such session has two names. | chosen, because the issue asks for the person's words on the line, and the design document rules them out in the Machine dialog |
| A button "Show prompt" that turns to "Hide prompt" stands on every session's line, after "Stop" | A short prompt of a person's that fits is offered again behind the press. | chosen, because it is the sheet's form for a record's text (`frame/grounding.md` F6), and one rule for every line needs no measure of the text |
| The prompt takes the face of the gate's output, whole and wrapped | A long prompt is scrolled inside the list. | chosen, because the list has that form for a long text, and the list's greatest height keeps the column free (F7) |
| The one line and its ellipsis hold for a session's line alone | The gate's long command still takes several lines. | chosen, because the gate's line has no other place that shows its command |
| How the window remembers which prompts are open, and how A5 tells a new daemon's session from an old one | none | left to the build, because only the list reads it, and A5 holds what a person sees |
| The buttons' tooltips, and which built-app file takes the cases | none | left to the build, because no other program reads them |

## Phases

One phase, one spawn, one pull request. It starts once #1258 stands in the base and the base is merged into this branch, since *Scope* item 3 builds on its view.

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A session's line in a work item's view says which stage the session is, and shows its whole prompt at a press. *Scope* items 1 to 4, the items of `## Rule changes`, and the statements of R1. | The narrow runs. Cases of `apps/desktop/test/view-facts.test.ts` for A1 to A3. On the real path, a case in the built app for A3 to A5, with a long prompt of several lines. For A1 and A6 on the real path, `pnpm --filter @owlery/desktop run screenshots`, whose daemon queues a review round of a real chain: the view `disk-held` waits for "Proofer, round 1" on the line. The work item commits that view's shots in Night watch's dark and light appearances, with each other shot of the run whose session's line changed. | 1c38cc966 |

No run on the real path is left to the orchestrator.

## Overlap with the release

Read on 2026-12-25: the diffs of release 0.20.0's branches against the integration branch, and the issues of this release. The frames of this release beside this one were not filled in yet, so the places below for them are expected from their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1258 of release 0.20.0 | `apps/desktop/test/screenshots-held.ts`, whose view `disk-held` this work reads, and other parts of `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/renderer/index.html` and `docs/design.md` | #1258 | This work needs its view, and its release comes first. |
| #927, #1248 and #1641 | expected: `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/index.html` and `docs/design.md`, where one of them adds a control or a sentence to the work item's view | #2004 | It is the smallest change and touches the session's line alone. The later one merges the base, and takes its shots of a view with a session's line after that. |

#1266, #1987 and #879 with #1681 change the daemon, the notifications and the cases of a pane's links by their issues, and are not expected to meet this work.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. The window alone changes, and it draws the same line against a daemon of an earlier build. This pull request carries no version move. It carries the shots phase 1 names.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. Each item of the issue's *Done when* has a scenario, and the prompt stays readable at the line. The build starts once #1258 has merged, whose view and code of the same line it stands on | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | The issue is a defect of the window: a line that hides the rest of its column. No capability is added; the prompt was readable before and stays so | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-26 | #1641 merged before this work, against the row of *Overlap with the release* that has it later, so this work took its shots again on the merged tree: the views `disk-held`, `resume` and `conversations` | The base's scene holds one more line in the sidebar, and round 3 read the merge with no finding | `docs/design.md` *A pull request that changes the window carries its screenshots* |
