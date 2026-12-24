# Review round 1: 1798111414-a-dialogs-buttons-stay-under-the-press

```aicd
target: 8273a7047 against origin/release/next
```

## Findings

None.

## Confirmations

What matched: whether the change does what the issue asks. Both dialogs keep the box of their first frame, and so do the buttons of the foot, once the plan or its refusal is drawn. The probe below read the boxes in windows 900 and 500 points high. The view `settings` waits for a base only the plan lists (`apps/desktop/test/screenshots-ready.ts:45`), and `apps/desktop/test/settle-dialog.test.ts:89` waits for a file of the plan.

What matched: whether what worked before still works. Escape, Tab and the opening focus reach the same controls. A dialog closed or opened anew during a press draws nothing of the earlier answer, and a refusal is still shown in its place in each dialog.

What matched: whether the tests protect the change. The seams the diff touches are the two calls of `hold.draw` (`apps/desktop/src/renderer/repository-dialogs.ts:119`, `apps/desktop/src/renderer/records.ts:125`) and their wiring in `apps/desktop/src/renderer/renderer.ts:930` and `:946`. The build's breaks take each `hold.draw` out and run the built app, which holds both sides of the seam, so this round broke none again.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, its markup with the style of that markup, and the 12 lines added are the style and the one line of two dialogs that stand in it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case of the change is a candidate to judge.

The three gaps the build filled:

- The room for a scroll bar is right: with bars that take room, the bar would come with a long plan and move the foot, against H1.
- The strip under the foot is right: it stands in the foot's own last point, on the dialog's ground, with the card's edge drawn over it. The committed shots of both appearances show the edge whole there and no letter under the foot. The other dialogs keep the open point, which `gaps.md` *Not done* states.
- The dropped answer is right: an answer is dropped only where the dialog closed, or where a later request is with the daemon, whose own answer is then drawn. No standing dialog is left without a plan to wait for.

The shots `settings`, `records`, `check-move` and `records-earlier` show what `docs/design.md`, the row "A dialog", says: the foot at the lower edge, the room above it where the content is short, and "Close" in the box of "Not now" with the main button's room empty.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The two dialogs opened in a window lower than 500 points. The probe could not reach the sidebar's menu at 300 points, so it read none of it. | `apps/desktop/src/renderer/index.html:985` | the broad run, whose `apps/desktop/test/dialog-foot.test.ts` opens every dialog in a window as low as its foot |
| The whole suite, which the build hands over as unverified | `gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `apps/desktop` of a clone at the target; the file takes the setup of `apps/desktop/test/dialog-keeps-place.test.ts` and four cases of its own | Three cases passed and one stopped at its own limit, named below. |
| The same run, a refusal during a press: the held request rewritten to a folder and to a repository the daemon does not know | In both dialogs nothing changed while the button was down. After the release the settings said that the folder is not inside a git repository, and the records dialog said `no repository 9999` in place of the reading sentence. The boxes were those of the first frame. So S7 holds for a refusal. |
| The same run, the ways out of a press, with the answer held, in both dialogs | The answer was drawn after a release outside the window, after a pointer that came back with no button down, after a `pointercancel`, and by 10.5 s after a `blur` with no release. A second press that began before the kept draw ran held it again, and its release drew it. |
| The same run, windows 900 and 500 points high | The first frame's boxes held once the plan was drawn, the foot stood whole in the dialog, and nine presses of Tab moved the keyboard through the controls with the foot unmoved. Escape closed each. At 300 points the case failed to press the sidebar's menu, which the status line covers there, before any dialog opened. |
| The same run, Escape during a press with the answer held, then the release, then the dialog opened anew | The new opening said that it reads, and showed nothing of the earlier answer. |
