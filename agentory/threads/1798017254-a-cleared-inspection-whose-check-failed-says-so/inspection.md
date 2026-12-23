# Inspection: 1798017254-a-cleared-inspection-whose-check-failed-says-so

## Claims re-run

In each command `<logic>` is `node scripts/test-in-electron.mjs test/inspection-apart.test.ts`, `<app>` is `node scripts/test-in-electron.mjs test/pull-request-comments-view.test.ts -t 1387` with `OWLERY_BACKGROUND=1`, both in `apps/desktop` of a clone at the audited commit, where each break was made in the unit and taken back.

| Claim | Source | Command | Result |
|---|---|---|---|
| Each condition of the one judgment is held by a case: the cleared inspection, the open pull request, the branch's head, the failed newest run, its address in the list, and the last listed check where the cut list lacks the run | `trail/phases/phase-1.md:30`, `trail/rounds/round-2.md`, finding 1 | `<logic>` against seven breaks of `inspection-apart.ts` | holds: each break failed a case, and 18 cases pass without a break |
| The full stop after a title is held | `trail/phases/phase-1.md:30` | `<logic>` with `?` and `!` taken out of `mergeApartSays` | holds: one case failed |
| The line's words are held | `trail/phases/phase-1.md:35` | `<logic>` with `line.ts` saying the first failed check | holds: three cases failed |
| The notification needs both the judgment and the event's name | `trail/phases/phase-1.md:40` | `<logic>` against two breaks of `notifications.ts` | holds: each failed one case |
| The inspector's place waits and says both answers | `trail/phases/phase-1.md:45` | `<logic>` against two breaks of `approval-line.ts` | holds: two cases failed, then one |
| The summary's sentence and its count are held | `trail/phases/phase-1.md:50` | `<logic>` against two breaks of `summary.ts` | holds: each failed one case |
| The check's sentence stands before GitHub's above "Merge" | `trail/phases/phase-1.md:55` | `<logic>` with the two sentences exchanged | holds: one case failed |
| The words of the inspection's place are held | `trail/phases/phase-1.md:60` | `<logic>` with `placeShown` given no judgment | holds: three cases failed |
| The sheet's head and the line's mark are held in the built app | `trail/phases/phase-1.md:67`, `trail/phases/phase-1.md:82` | `<app>` with `sheet.ts` drawing other words, then with `list.ts` drawing the line's mark without the judgment | holds: the case failed at the sheet's head, then at the mark's words, and passes without a break |
| The offer of "Merge" is held | `trail/phases/phase-1.md:89` | `node scripts/test-in-electron.mjs test/merge-offer.test.ts` with `mergeOffer` refusing a failed check `inspection` | holds: one case failed, and 20 pass without the break |
| The press that merges over the failed check is held | `trail/phases/phase-1.md:94` | `node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t 1542` with the same break | holds: the case failed waiting for the merge, and passes without the break |
| The built app said both answers on a real pull request | `gaps.md`, the closed row | `gh pr view 1881 --json state,mergedAt,headRefOid,statusCheckRollup`, the commit statuses of its head, and the run's pictures | holds for what they show: GitHub lists `inspection` as failed with the title `The records are refused`, the pull request closed unmerged, and the pictures draw W1, W4, W7 and W10. The count of notifications rests on the run's own account |
| Each item of `## Rule changes` says what the diff of `docs/` did, in both editions | `frame/design.md`, `## Rule changes` | a script that applies each item's `from` and `to` to its file at the base and compares the result with HEAD | holds: the result is HEAD's file but for the two paragraphs the two `add` items give, which stand in HEAD in the sections they name |
| `apps/desktop/test/daemon-usage-hold.test.ts` failed in the gate's first run at the audited commit and passed in its second | `trail/gate.md` | `git diff <base>...HEAD -- apps/desktop/src/daemon apps/desktop/src/shared apps/desktop/test/daemon-usage-hold.test.ts` | holds as no failure of this change: the diff leaves the file and the daemon as they were, and changes comments alone under `apps/desktop/src/shared` |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Where the two answers stand apart, the line takes the mark of a work item that needs the person and says the check failed | `apps/desktop/src/renderer/view/line.ts#lineText`, `apps/desktop/src/shared/line-state.ts#lineState` | holds: the state is "Needs you" unless an earlier row gives it, and the words name the check and Owlery's own reading |
| One notification names it | `apps/desktop/src/renderer/view/notifications.ts#pullRequestNotifications` | holds: one for each failure event that comes while a window is connected |
| The merge button's sentence names the check and its title | `apps/desktop/src/renderer/view/merge-pull-request.ts#mergeShown` | holds: and it says that no title is held where none is |
| The frame decides whether the press stays offered | `frame/questions.md` Q1, `apps/desktop/src/shared/merge-offer.ts` | holds: it stays pressable by the default, and the question is open with a person |
| A case holds the line's state and words, and a case holds the offer | `apps/desktop/test/inspection-apart.test.ts`, `apps/desktop/test/merge-offer.test.ts` | holds: each was seen failing above |
| The preview, the sidebar's item and the approval line do not say "Cleared" alone | `apps/desktop/src/renderer/list.ts`, `apps/desktop/src/renderer/sidebar.ts`, `apps/desktop/src/renderer/view/approval-line.ts` | holds: the preview and the approval line say both, and the sidebar's item draws the mark of a wait and no inspection's place |
| `changelog.md`, each sentence | HEAD and the issue | holds |

## Notes

No note.

```aicd
target: 1ce9cf4e2 against 3a665b1ea
Verdict: cleared
```
