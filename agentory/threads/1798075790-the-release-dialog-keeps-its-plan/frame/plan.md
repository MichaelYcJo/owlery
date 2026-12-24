# Implementation Plan: the release dialog keeps its plan, and its lists' rows stand clear of their scroll bar

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The dialog compares, of each release the daemon keeps, the fields named as moves: its id, `version`, `state`, `cutFrom`, its milestone's number and title, `stopped`, and its close's pull request, merge commit and `tagged`, where a release with no close compares as one whose close holds none of the three | A field a later build adds that does move a plan is not compared until someone names it. The plan in sight is then old, and the press reads the remote and GitHub again, but where that plan is a refusal the press repeats it. | chosen, because the producer is a comparison that takes every new field for a move (`frame/grounding.md` F1), and these are the fields that the plan reads or that tell of a change on the remote or GitHub (F3, F4) |
| The sentence of what a close waits for, and the start and the lifting of its hold, are no move | A person sees the row's sentence change while the plan stays. | chosen, because the plan reads none of them and none tells of a change on the remote (F3, F4) |
| The button drawn off alone holds a second "Hand over" | Where a later change draws a button on while a press waits, a second message goes. | chosen, because the send's own check is reached by no press (F6), and without it the case that stands goes red once the button is left on |
| A dialog's list gives its rows room at their end only while it scrolls, by a style query of its scroll state, for each `ul` and `ol` of a dialog | A platform that draws a wider bar covers the difference (F10). | chosen, because it leaves each list that fits as it is drawn today and needs no code (F9) |
| The room is `--space-6`, 16px | As above. | chosen, because it is the bar's width with the pointer on it (F7) and a step of the design's own scale |
| The function's name and the form of what it gives | None found. | left to the build: the dialog alone reads it, and compares it with what it gave before |
| How the style rules stand beside the rules that set a row's own padding | None found. | left to the build: S7 to S9 hold the result, and no program reads the rules |
| How the built app's case has the window take lists with a later `readAt`, without the two minutes of the daemon's timer | None found. | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |
| Which test files the new cases stand in | None found. | left to the build: no reader stands on it. A file that starts the app costs a start, so a file that has one open is the nearer place |
| Which further views of the screenshot run hold a dialog's list that scrolls | A changed view goes unread. | left to the build: the proofer and the inspector stand on it, and read it in `trail/phases/phase-2.md` under `## What this phase found` |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in the phase's record under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints that read the release dialog or a dialog's list, run in `apps/desktop` as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The plan of a typed version stays while the daemon reads a release's close and nothing moved, and is asked again where the release moved (#1928). *Scope* items 1, 2 and 4. | The narrow runs. On the real path, in the built app with its own daemon. First *Done when* item: a probe that types a version, waits past the daemon's own timed read, has the lists sent, and counts one `planRelease`; it takes over two minutes, so it is run once and is no case of the suite. Second item: a person's word that gives an open release another number, pressed in the window with a version typed, after which the plan is asked again. S6: its case run once with the button left on, which it fails | b2a315013 |
| 2 | nothing | A row's last press stands clear of the scroll bar in each dialog's list that scrolls (#1778). *Scope* items 3 and 5. | The narrow runs. On the real path: the case of S7 on the release dialog opened from the repository's menu with releases the daemon keeps, and `pnpm --filter @owlery/desktop run screenshots`, whose views `release`, `release-number` and `release-number-kept` are opened in both appearances | 5f8e6051d |

Each phase is less than one crafter's spawn, and one spawn may take both in turn. Phase 2 changes two rules of one style sheet and one sentence in two editions.

## Overlap with the release

Read on 2026-12-24, each work item's issues and its worktree. None but #1301 held a frame then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1301 | `apps/desktop/src/renderer/index.html`, one rule of the Changes tab there and the dialogs' rules here; `docs/design.md` and `docs/design.ko.md` *Components and their states*, other rows of the table. | #1301 | It is in review, so this work takes it in by a merge of the base before its own rounds. No line is shared. |

#1922, #1807 (with #660), #1926 (with #1873), #1899 and #1907 change the daemon. #1008 (with #1788 and #1847) changes cases of the daemon that read too early. No source or test file is expected in common with these, and no order is owed.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol or of what the run folder holds. A window of this build beside a daemon of an earlier one, which may send no close and no milestone, compares them as none. The pull request carries the shots of phase 2. This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | #1928 reports a plan dropped with nothing moved and #1778 a press under a scroll bar, and neither asks for a new act. | `skills/commit-pr-convention/SKILL.md` |
