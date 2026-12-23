# Implementation Plan: a redrawn list keeps the keyboard

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One module gives the keyboard back around each place's draw, by an address the drawer writes on each control (H1, H2) | A control with no address loses the keyboard as today. Two controls with one address in a place could swap; H2 bars it. | chosen, because it is what the repaired places already do (`frame/grounding.md` F4), once and with one attribute |
| The structure stays: a draw replaces the elements of its place | A place drawn often gives the keyboard back often, and a screen reader may say the control again. | chosen, because the premise that a line is made anew from the lists, listeners included, holds in every drawer read for F3 |
| A control that is gone gives the keyboard to nothing, and a list's line gives it to the line selected in its place (K3, K4) | A person has to press Tab or click after the control went. | chosen, because Enter opens the selected line already with the keyboard on the page (F12), and any other neighbour would act on a thing nobody chose |
| The places that give the keyboard back today move to the module (`## Removes`), and those that keep their elements do not | A moved place changes in a corner no case holds. | chosen, because two ways would leave the next drawer to choose, and the cases of #350, #1842, the usage panel and the release dialog hold the moved ones |
| The release dialog's answers wait for the button's release (K11) | An answer is drawn up to ten seconds late where a release never reaches the window. | chosen, because it is the hold every other dialog of the lists has, with its bound |
| A press on a holder is a miss unless the check itself read a holder at the point (K12, K13) | A case that passed while its press landed on the ground now sends it again, and fails at the bound where the element never stands still. | chosen, because it is the producer of the title's failure (F9), and the wait's bound stays |
| K8 puts the cursor on the line of the same number, and follows no moved text | A commit that adds lines above leaves the cursor on other words. | chosen, because the window reads only the new text and not the change that led to it |
| The spelling of each `data-keyboard` value | None: H2 fixes what it may hold, and only the drawer that writes it compares it. | left to the build: no other person, program or phase reads a value |
| Which of a drawer's functions wraps its draw, and whether a place is wrapped whole or in parts | None where K1 to K10 hold. | left to the build: no reader stands on it, since a nested wrap does nothing twice (H1) |
| How a case has the lists drawn, and how it delays an answer | None: the case fails without the repair either way. | left to the build: each case is read alone |

## Phases

Each case is seen to fail without its repair, and the phase record quotes that run. The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`. In every phase git and the window are real, and GitHub alone is a stand-in, since no case may reach it.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A test's press that lands beside its field is sent again, so typed text reaches the field. *Scope* item 6. | The narrow runs. K12 and K13 in `apps/desktop/test/built-app-presses.test.ts`, in the built app. | 0cbdb1f9d |
| 2 | nothing | The sidebar, the inbox, the history, the archived screen and the summary keep the keyboard on the same row or button when the lists are drawn again. *Scope* items 1 and 2; H1, H2, H3. | The narrow runs. K1 to K5 and K14 in the built app; the F10 case of `apps/desktop/test/work-item-menu.test.ts` and the Enter case of `apps/desktop/test/draft-releases-view.test.ts` pass. | d4ddfd82e |
| 3 | H1, H2, H3 | A work item's view and its open file keep the keyboard when the view is drawn again. *Scope* item 3. | The narrow runs. K6 to K8 in the built app, K7 and K8 with a real commit. | 38436c2cd |
| 4 | H1, H2, H3 | The dialogs and the usage panel keep the keyboard and what is being typed, and a press in "Open a release" is not lost to an answer. *Scope* items 4 and 5. | The narrow runs. K9 to K11 in the built app. | cc4ea1123 |

Each phase writes the part of *Scope* item 7 its own change makes true, in both editions. Phase 1 touches no file of the others. Where the work grows, it is cut after phase 2, which repairs the title, the sidebar's F10 and the inbox's Enter: phases 1 and 2 merge first, and 3 and 4 follow as a pull request of their own, which then closes both issues, since #1855 names places of phase 3 and #1538 the press of phase 4.

## Overlap with the release

Read on 2026-12-24: the issue of each work item, and its frame where its worktree held one. #1894 had no frame, and #1271's held no plan. None of the frames read names a file of the window that this work changes.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #281 | `apps/desktop/src/renderer/sidebar.ts`, in a few lines | #281 | It had merged into `release/next` when this was read. The build merges the base before phase 1. |
| #1875, #1876, #1884, #1892 | `docs/architecture.md` and its edition by their `## Rule changes`, in other paragraphs | either | The settle writes these, and none quotes a text this work quotes. |
| #1271 with #1084 | possibly the harness that starts the app, `apps/desktop/test/built-app.ts`; this work changes `apps/desktop/test/built-app-presses.ts` | either | One is the start and the other the press. |

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. Nothing the window draws looks different.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A person at the keyboard loses their place at each message of the daemon, and a press in "Open a release" can be lost. | `skills/commit-pr-convention/SKILL.md` |
