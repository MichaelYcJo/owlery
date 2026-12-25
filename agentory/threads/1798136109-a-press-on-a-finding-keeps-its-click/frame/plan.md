# Implementation Plan: a press on a finding keeps its click

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The Changes tab takes every answer it waits for through the hold, the whole answer and not its draw alone | A press held long shows an older tab for as long, ten seconds at most after the window lost the focus. | chosen, because a draw held alone would leave the answer in the tab's state, where the next draw of the view, held or not, would draw it under the press (`frame/grounding.md` F1, F2, F9) |
| The tab uses the Files tab's hold, which also waits for an open menu and keeps the order | An answer waits while the chooser stands open. | chosen, because the window's plain hold can take two answers out of order (`frame/grounding.md` F10), and a finding's draw closes the chooser a person has open |
| What an answer puts in front of the person waits for the press | A click that opens a file is followed at once by the pane the person had started, which then stands in front of it. | chosen, because the issue asks that the press reach its button whatever the daemon sends, and each of these takes the button from under it (`frame/grounding.md` F7, F8). The pane comes in front today as well, where its answer comes after the click |
| One rule for every draw of the window | none | chosen in this measure: the hold stays one, in `apps/desktop/src/renderer/press.ts`, and the work brings under it a whole tab and everything an answer puts in front. The two ways that would cover every message at once are dropped in `frame/grounding.md` *Alternatives dropped* |
| Where in the modules each answer meets the hold, and how the answer still says at once whose request it answered | none | left to the build, because S1 to S9 hold what a person sees, and no other program reads it |
| Which files of the suite the cases stand in, and how a case keeps the daemon's answers back | none | left to the build, because no reader looks a case up by its file. `frame/grounding.md` F11 says which way does not work |
| Each further place outside the policy root that says which draws wait | A comment stays false. | left to the build, for the proofer, which reads what the build found in `trail/phases/phase-1.md` *What this phase found* |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A press on a finding in the tab "Changes" opens its file whatever the daemon sends while the mouse button is held, and so does a press on any control of that tab do what it says. *Scope* items 1 to 3, R1. | `pnpm --filter @owlery/desktop run typecheck` and `node scripts/documents-check.mjs`. The changed test files and those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`; they belong to the suites `pnpm --filter @owlery/desktop run test:unit` and `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`. On the real path, by the crafter: the case of S1 in the built app, whose own daemon gives the answers from a real repository, and once, beside it, 60 presses of the finding's button sent as soon as it stands with the answers at the daemon's own pace, none lost. The 60 presses are a look and no proof, since the tree as read lost 4 of 60 in one run and none in another (`frame/grounding.md` F4); what bounds them outside the repository is the machine's cores and what else runs on it. The screenshot run, whose view `files-finding` sends the same press, is taken where the repository's rules place it, and the work commits no shot, since no drawing changes. | ad9a15bdb |

One phase, one crafter's spawn and one pull request. No part merges on its own: *Scope* item 1 without item 2 leaves the issue's second *Done when* item open.

## Overlap with the release

Read on 2026-12-25: the issues of the release's other work items, and the frames that stood in their worktrees, those of #1981 and of #1204 with #783. The frame of #705 was a skeleton, and #1977, #1978 and #1824 had none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1981 | `docs/architecture.md` and `docs/architecture.ko.md`, in the section *Overall layout*, where this work changes *Screen framework: Electron* | either | Paragraphs apart merge by git, and no source file is shared. |
| #1204 with #783 | None in a file. It changes what the daemon reads for the Changes tab, and this work changes when the window takes the answer. | either | The messages stay as they are in both. |
| #1978 with #1969 and #1982 | `apps/desktop/src/renderer/`, only if its frame changes how the window shows a question. No shared line is expected. | #1971 | This work is the smaller diff, and that frame had not started. |

#1977, #1824 and #705 are the daemon's, the check's or a case's, and no shared file is expected.

Outside the release, #1925 for #1924 changes other lines of `apps/desktop/src/renderer/renderer.ts` (`frame/grounding.md` F13). Either can merge first: each stands without the other, and whichever is second takes the base. No file of its four dialogs' draws is changed here, so the outside contributor's work stays whole.

## Operational impact

No migration, no environment variable, no dependency and no field of the protocol, so a window and a daemon of different builds meet as today. The pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-25 | What the reading of the frame against the issue proposed: 0 proposals. Both items of the issue's *Done when* stand in a scenario; the panes and dialogs an answer opens are in, since the issue says whatever the daemon sends. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | A press on a finding loses its click; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
