# Inspection: 1798111414-a-dialogs-buttons-stay-under-the-press

## Claims re-run

Each row but the search was run in a clone of its own at the audited commit, on a copy of the installed dependencies. `<app>` is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-keeps-place.test.ts` in `apps/desktop`, and `<unit>` is the same with `test/view-records.test.ts`. At the audited commit both pass whole. The clone's `git status --porcelain` printed nothing before the first run and after the last. The cases of `apps/desktop/test/dialog-keeps-place.test.ts` hold the plan's request back in the page and wait for the page's own signs, so none acts before its state.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of the new file are red against the code before the change | `trail/phases/phase-1.md` *What this phase found* | `apps/desktop/src/renderer` restored from `86dda9114`, then `<app>` | holds: all five failed. The settings case failed on the boxes that moved, and the press case on the plan drawn under the held button. The other cases stopped at the reading line that code lacks, so the breaks below are what show each of their guards. |
| Red without the settings' height | the same | the rule of `#settings-dialog` taken out, then `<app>` | holds: the boxes of the first frame differ from those after the plan |
| Red without the room kept for the records dialog's scroll bar | the same | `scrollbar-gutter` taken out of `#records-dialog`, then `<app>` | holds: the buttons' boxes differ |
| Red without the records form's foot at the lower edge | the same | the selector of its `margin-top` broken, then `<app>` | holds: the buttons' boxes differ |
| Red without the strip under the foot | the same | its height set to 0, then `<app>` | holds: the dialog's last point is no longer the foot's |
| Red without the buttons' kept width | the same | the rule of `data-room` taken out, then `<app>` | holds: the buttons' boxes differ |
| Red without the hidden main button's room | the same | the rule of `#records-submit[hidden]` taken out, then `<app>` | holds: the buttons' boxes differ |
| Red without the hold in the records dialog | the same | `hold.draw` of `apps/desktop/src/renderer/records.ts` run at once, then `<app>` | holds: the plan is drawn under the held button |
| Red without the records dialog's comparison with the latest request | the same | that half of the guard taken out, then `<app>` | holds: the button that commits stood on over the plan of the earlier command |
| Red without the hold in the settings | the same | `hold.draw` of `apps/desktop/src/renderer/repository-dialogs.ts` run at once, then `<app>` | holds: the plan is drawn under the held button |
| Red without the settings' comparison with the latest request | the same | that half of the guard taken out, then `<app>` | holds: the earlier opening's bases were drawn in the new one |
| Red without the reading sentence | the same | `reading: READING_SAYS` taken out of `apps/desktop/src/renderer/view/records.ts`, then `<unit>` | holds: the sentence came back empty |
| No place still says that the two dialogs grow or that the plan moves their buttons | the same | the first search of the phase's list, `git grep -n -i -e 'grows when' -e 'moves "Not now"' -e 'moves Save and Cancel' -- apps docs scripts` | holds: no line |

`## Removes` of `frame/design.md` names nothing, and `changelog.md` names no removal.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The settings dialog keeps its size from its first frame to the plan's answer, or holds its buttons until the plan is drawn | `apps/desktop/src/renderer/index.html`, the rules of `#settings-dialog` and `#settings-form`; `apps/desktop/src/renderer/repository-dialogs.ts#takeSettingsPlan` | holds: one height, the foot at its lower edge, and the plan's draw waits for the end of a press |
| The screenshot view waits for the drawn plan | `apps/desktop/test/screenshots-ready.ts#readySettings`, against `apps/desktop/src/renderer/view/settings.ts#settingsBases` | holds: it waits for a base in the menu, which the first frame lists only for a repository with a base of its own, and the scene's repository has none |
| The buttons of the records dialog stay where they are from its first frame to the plan's answer, or take no press until the plan is drawn | `apps/desktop/src/renderer/index.html`, the rules of `#records-dialog` and `#records-form`; `apps/desktop/src/renderer/records.ts#takeRecordsPlan` | holds: one height, each button's width kept whatever its words, and "Close" in the box of "Not now" |
| The case waits for the same sign | `apps/desktop/test/settle-dialog.test.ts`, its setup | holds: it presses "Not now" once a file of the plan stands in the dialog |

Each sentence of `changelog.md` holds at HEAD, and so do the sentences the change adds to `docs/design.md`, `docs/architecture.md`, their Korean editions and the comments of the code.

## Notes

No note.

```aicd
target: 41d4472af9eefd174f30714053a72d156b1fc70d against 86dda91149fd06c609ef2b31baacba52f647f007
Verdict: cleared
```
