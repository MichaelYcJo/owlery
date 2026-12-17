# Phase 2: 1797457414-dialog-taller-than-window

## What this phase found

**The frame holds.** `frame/plan.md` holds no correction row. The three scrolls of a Cancel of `frame/design.md` G7 and G8 stood in `apps/desktop/test/screenshots-held.ts` and `apps/desktop/test/screenshots-views.ts` where the frame states them, and the scroll of `machine-hold` was `block: "end"`. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**The scene.** The scrolls of a Cancel went, with their comments: the leave of `machine-hold`, the leave of `machine` and the leave of `dialog`. The view `machine-hold` now scrolls its row with `block: "center"`, and not `block: "end"`, which aligns the row to the dialog's lower edge, under the foot (G8). The shots below show the row whole above the foot. The scroll of `accounts-added` (`block: "end"`, on the list's last row) scrolls the list, which is its own box, and its shot shows the last account above the dialog's foot, so it stays. The scrolls with `block: "start"` and `scrollTop = 0` (G8) stand as they were.

**Which shots are committed.** The folder `screenshots/` of the work item holds, in Night watch's dark and light appearances, the views `machine`, `machine-hold`, `app-settings`, `accounts-added`, `dialog` and `route`. They are the views of dialogs that scroll (`machine`, `machine-hold`, `app-settings`, `accounts-added`, `dialog`) and one that fits the window (`route`, which shows the room above the buttons). The run wrote 168 files, 84 views in each appearance, and the others were not opened or committed: each other dialog's view draws the same foot rule. The run's folder was a scratch folder named by `OWLERY_SCREENSHOT_DIR`, and the files were copied from it unchanged. I read the dark shots of `machine-hold`, `accounts-added` and `route` and `dialog`, and the light shots of `machine-hold` and `app-settings`: in `machine-hold` the row "Hold runs at usage" stands whole above Cancel and Save, in `app-settings` and `dialog` the foot stands at the dialog's lower edge with room above its buttons, and in `route` a dialog that fits shows its buttons with room above them. This is a choice of the `left to the build` row *Which views' shots phase 2 commits*; the round and the inspector read it here.

**The keep file.** `frame/keep-1.txt` holds the lines of phase 1's search, which phase 1 closed on. Phase 2's search, the same `git grep` with no `diff`, printed nothing, so the three scrolls of a Cancel are out of the tree. The file is phase 1's and stays.

**No unit adds behaviour.** The phase removes three calls of the scene and moves one scroll's alignment, and writes no case, so no `seen red` and no mutation run is owed. The scene's presses of each foot's buttons with no scroll are the seam the frame names for H1 (`frame/design.md` H1), and the screenshot run, which presses them on each view's own path, exited 0.

**The phase's runs, at `a34ec9a23`.** Each ran with the session's variables stripped.

- In `apps/desktop`, `pnpm run typecheck`: exit 0.
- In `apps/desktop`, `pnpm run screenshots` with `OWLERY_SCREENSHOT_DIR` naming a scratch folder: exit 0, one file `test/screenshots.test.ts`, 222.4 s of the app layer's budget of 100.0 s for a file, after 57.8 s of waiting for the machine's slots. It is the run on the real path the cell names, and it proves the scene presses each dialog's buttons with no scroll and how the views draw the foot, as the shots show.
- From the top, phase 2's search of `frame/plan.md` *Phases*: exit 0, and it printed nothing.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`: no file grew past its guide.
- The repository declares no `Fast checks` key in `agentory/config.json` and configures no linter, so no such run was taken.
