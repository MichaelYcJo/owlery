# Implementation Plan: the Changes tab keeps the person's place

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A read again keeps the elements, and the new list is taken into them | A file's old lines stand for the time its new ones take to come. | chosen, because the emptying is what #962, #961, #952 and #1000 have in common (`frame/grounding.md` F2, F3). The old lines were on the screen anyway, and the bar's sentence still names what was read |
| The lines of each drawn file are asked for again and compared whole | Each read asks for the few files near the screen. | chosen, because the list cannot tell (F7). The cost is today's |
| The tab holds the person's place itself around each draw of a standing list, and leaves a tab that is not scrolled at its top | A person at the very top sees the first file move down when one is added before it. | chosen, because one rule for every draw is read in one place. Amended 2026-12-24 by the orchestrator: the browser holds the place in fewer cases than F4 and F5 say. It holds a line behind the tab's bar and not the file under it, so a file first drawn above the person moved a pressed file by 62 px. The draw of a file's lines goes through this rule too, with the editor measured at the draw. At the top the person sees the list's start, with the new file in it |
| The line is found again by its kind and its text, among equal lines by the rows around it, and then by the number it had | A stretch that repeats itself for more than the fifty rows compared on each side can give a neighbour. | chosen: the numbers alone move with every line added above, and on "Staged" and "Not staged" both sides' numbers move. Amended 2026-12-24 by the orchestrator: the number alone chose the wrong one of two equal lines near each other, since two lines added above give one's number to the other |
| No keyboard and no place is carried from an ask to a later draw (#952) | None found. | chosen: with the list kept they are read at the draw. A case orders the two reads (A11), as #952 asks |
| #1000: the held place of a file that was never drawn takes the editor's padding, and one that was let go is held by its counts once they change | A file with lines of context or several hunks can be held too short, since the list does not count those rows. The scroll bar then jumps while it is first drawn, and the files under the one in sight move down. | chosen. Amended 2026-12-24 by the orchestrator, by round 1: the held place left out the padding, 8 px a file, and three such files add up to the 24 px of the issue. A list that moves when it is drawn again goes with the kept list, and the rule above holds the place while a file above is first drawn, which F5 gave to the browser. An exact height for such files costs git the whole patch at each read. Q1 lets the owner overturn it |
| A list that was refused is asked for again where `handHeld` differs from its value at the ask | A folder that goes and comes back between two reads of the daemon changes nothing, and the refusal stays until "Refresh". | chosen, and taken from #1910's reading of this tab: the kept refusal is the same tab's place lost at a read. A list that stands asks for nothing there |
| The gutter tells a scroll from a press by whether the editor's update took the control out of the page, and forgets the line at a pointer press or another focus | None found. | chosen, for F6, and because #958 asks that a press on the page keeps the keyboard there. Amended 2026-12-24 by the orchestrator: one keeper of a drawing's keyboard does it for a hunk's staging control too, which the same drawing of the editor takes away |
| A staging control's mark goes once its file was read again after the act's answer, a refusal among the answers | The control of a refused act cannot be pressed for the time of that read. | chosen in place of the mark's end at the answer. Amended 2026-12-24 by the orchestrator: with the list kept, the pressed control still stands between the answer and the read, so the second press of a double click would send the act again. A read asked before the answer frees no control (round 1) |
| A pull request comment's place stays over later reads, its sentence said again at each, and a refused list's refusal stays until the next read answers | A file whose lines did not change keeps the marks it was drawn with, though the branch moved. | chosen, for two cases the frame did not name. Amended 2026-12-24 by the orchestrator: the place is what the person came for, and an empty tab between two refusals says less than the first refusal |
| A result of a read that began before the last one written is dropped, for each work item | A read that began earlier and holds the newer commit, since it was slow to ask git, is dropped, and the next read 3 s later brings it. | chosen, because it changes who may write and adds no wait (F8). Where the later read wrote nothing, as one dropped for a rename under way, the earlier one still writes. Amended 2026-12-24 by the orchestrator: a read in which git itself fails finds no branch, as before this work, so it is written, and the next read brings the branch back |
| One pull request of three phases, cut after phase 1 where the rounds do not converge | A long review holds the finished part back. | chosen: phase 1 is what a person feels most and stands without the others. The cut hands phase 2 and #961's part inside a changed file, with #958, to a pull request of their own. Phase 3 stands on nothing and goes with either |
| How the tab marks a file's lines as being read again, and what it shows for it | None found. | left to the build: nothing is said to the person, and no other program or phase reads it |
| Which addresses a file's head takes in `apps/desktop/src/renderer/keyboard.ts`, where a changed head is drawn again | None found. | left to the build: the module states the rule of an address, and no other part finds these |
| What the changed cases wait for in place of a new bar | None found. | left to the build: the cases alone read it |
| Each further comment or case that states the old draw, outside `docs/` | A sentence stays false. | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints that open the Changes tab or read a branch, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites they belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The Changes tab keeps its files, the keyboard, the text being written and the place in the list while it reads its changes again. *Scope* items 1 to 5, and 9 for the window; H1; the two items of `## Rule changes` that open "Until a source's first list answers" and "보기의 첫 목록이 답하기 전까지", and the two on `docs/architecture.md` and its Korean edition. | The narrow runs. On the real path, in the built app with its daemon and a real worktree: the cases of A1 to A8 and A10 to A14. #962's third *Done when* item is A1's case and #961's second is A6's. #952's is A11's. | `3b99d6ba9` |
| 2 | H1 | The line being read and the keyboard stay in a file that itself changed, and a long scroll gives the comment column its keyboard back. *Scope* items 6 and 7; the two items of `## Rule changes` on the column. | The narrow runs. On the real path in the built app: the cases of A9, A15 to A17 and A19, and A18's as it stands. #958's second *Done when* item is A16's case, seen red before the fix. | `e6734aea1` |
| 3 | nothing | The daemon no longer puts an older reading of a branch over a newer one, which had shown a work item with no commits for a moment. *Scope* item 8, with its comment. | The narrow runs. On the real path: B1 and B2 in a `process` case that runs the reads' own code over a real repository and orders two of them. The crossing cannot be ordered in a running daemon without a stand-in for git's time, so the case holds the first read by what the reads are given. | `5f5ae334f` |

Each phase is one crafter's spawn. Phase 1 is the largest: about 200 lines over `diff-view.ts`, `stage-controls.ts` and the new module, and the built-app cases, of which A2, A5, A11 and A14 share one way of holding the page's reads. Phase 2 is about 100 lines and four or five cases. Phase 3 is about 20 lines and one case file.

`changelog.md` says each result in a person's words, that the column keeps the keyboard over a scroll among them, as #958 asks.

## Overlap with the release

Read on 2026-12-24: each item's issues and its worktree. #1910's held a frame. #1569's held a design not yet filled in, and the others their routing alone.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1910 | `apps/desktop/src/renderer/diff-editor.ts`: that work changes the editable text of the Files tab, and phase 2 the comment gutter. Both write `docs/design.md` and its Korean edition, in different rows. Its Files tab reads what `changesKey` compares, which this work leaves as it is. | #1910 | It is one phase, and this work takes it by a merge of the base inside rounds it spends anyway |
| #1902 (with #887) | A work item whose folder is gone. This work reads `handHeld` as a sentence that differs or not, and may meet it in `apps/desktop/src/daemon/daemon-reads.ts` where phase 3 orders the reads | the one cleared first | The two change different parts of it, and neither waits for the other |

#1569 (with #956, #967, #987) and #1903 change the daemon's acts and turns, by their issues, and #1707 (with #1772, #1808) changes three test files this work does not touch: no file is expected in common. A case of #1569 on staging may meet `apps/desktop/test/hand-git-view.test.ts`.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. A window of this build beside a daemon of an earlier one that sends no `handHeld` keeps a refusal until "Refresh", as today. No view of the screenshot run looks different, so the pull request carries no shot. The run itself is owed, since the change touches the window's code. This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A person who reads a diff loses the place and the keyboard at each commit of the agent, and the work offers no new act. | `docs/roadmap.md` *Releases and the tracker* |
