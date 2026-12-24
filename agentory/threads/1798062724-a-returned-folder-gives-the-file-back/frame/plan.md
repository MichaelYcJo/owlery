# Implementation Plan: a returned folder gives the file back

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The text's element can hold the keyboard while it takes no typing, and stays read-only otherwise | The held text also becomes a stop of Tab and takes the keyboard at a press, which it does not today. | chosen, because the loss is what the drawing itself produces (`frame/grounding.md` F1), and without the loss the person's own moves of the keyboard need no watching (F2) |
| A composition open as the text turns read-only is ended there, its syllable kept | Without it the editor hears no end of the composition (F3). | chosen, because K4 is today's behaviour and F3 shows that it can be kept |
| The sentence of a refused read holds the keyboard for the text it replaced, and the line the cursor was on is kept with the file | None found. | chosen, because the drawing is let go there (F8), and the page's own record of where the keyboard is then tells a person's move, as in the first row |
| What was refused, each folder, the file and the loaders' reading on its own, is asked for again where `handHeld` has changed since the ask | An absence that begins and ends between two reads of the daemon changes nothing, and a refusal of that time stays until "Refresh". | chosen, because what stands then stays through a hold, and #1301 takes the same rule for the Changes tab |
| Each part keeps the hold its last read was asked at and whether it has changed since, in the file that asks: the tree, the tab and the loaders' reading. The keyboard's two changes stand in the files that draw the two elements | None found. | chosen: no part is a new subject, and each file that asks already keeps what its last read was |
| How the composition is ended, and the attribute's value | None found. | left to the build: no other person, program or phase reads either, and K1 to K4 hold the result |
| Which built-app file each new case stands in, and which cases one test joins | None found. | left to the build: no reader stands on it, and F10 gives the room of the files. The case of a session's turn in `apps/desktop/test/file-edit.test.ts` already holds a file through a hold |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the Files tab or the drawings among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A file being edited keeps the keyboard while its work item is held, and the Files tab reads again what was refused of its tree and file once the folder is back, and leaves what stands (#1910). *Scope* items 1 to 5, and the items of `## Rule changes`. | The narrow runs. On the real path, in the built app with its own daemon and a real worktree. First *Done when* item: the case S16 without its click, and the cases of K1 to K6. Second *Done when* item: the case of K6, which moves the branch's head from the repository while the worktree's folder is away, waits for the tree to say the refusal, puts the folder back, and waits for the tree's rows with no press. The place of a file with nothing unsaved: the case of T4. A refusal that comes late: the two cases of T2. The ring round a held text: the case of `apps/desktop/test/file-edit.test.ts` that names it. T3 by the logic case. | `434265590` |

One crafter's spawn closes the phase: three source files, two editions of one document, and cases in files whose set-ups stand.

## Overlap with the release

Read on 2026-12-24: each work item's issues, and its worktree. #1301's worktree held its routing and no frame then, and #1569's a frame not yet written out. The others held no frame.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1301 (with #962, #961, #1000, #952, #958) | `apps/desktop/src/renderer/diff-editor.ts`: #958 repairs the keyboard of the line comments' gutter, and this work the text of `drawEditable`. #1301 also changes `apps/desktop/src/renderer/diff-view.ts` and may change `changesKey` in `apps/desktop/src/renderer/view/diff.ts`, which the Files tab compares too. `apps/desktop/test/view-diff.test.ts` may hold a case of each. | #1910 | This work is one phase and changes neither the Changes tab nor `changesKey`, so #1301 takes it in by a merge of the base inside rounds it spends anyway. Where #1301 were cleared first, it need not wait: the two change different units. |

#1569 (with #956, #967, #987), #1903 and #1902 (with #887) change the daemon and an archived work item's menu. This work reads the daemon's `handHeld` as a sentence that differs or not, so a new reason among theirs needs nothing here. #1707 (with #1772, #1808) changes `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/daemon-bring-up.test.ts` and `apps/desktop/test/inspection-state.test.ts`, by its issues. No file is expected in common with these four.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol or of what the run folder holds. A window of this build beside a daemon of an earlier one that sends no `handHeld` reads again as before. No view a screenshot shows changes, so the pull request carries none (`frame/grounding.md` F11). This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | #1910 reports a file that lost the keyboard and a tree that stays refused, and asks for no new act. | `skills/commit-pr-convention/SKILL.md` |
