# Grounding: a dialog's buttons stay under the press

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "A dialog" | The buttons stand at the right foot, and a dialog taller than the window scrolls behind them. One height uses that form and adds none. |
| `docs/design.md` *Principles*, "Every form is stated here" | The height and the reading sentence are written into the row, in both editions, by this pull request. |
| `docs/architecture.md` *Screen framework: Electron*, "A press in the window outlasts the lists the daemon sends" | A press acts on what the person saw. *Scope* item 2 takes the two dialogs under it. |
| `docs/design.md` *A pull request that changes the window* | The shots of the views whose dialogs change size are committed. |
| `docs/roadmap.md` *Releases and the tracker* | Which part of the class outside the scope becomes an issue. |

## Facts

| # | Fact | Label |
|---|---|---|
| F1 | What produces the symptom stands in this repository, and the issue asks to change it. The page gives a dialog a width and no height, and the engine sets it in the middle of the window, so each line a plan adds moves the foot down by half its height and the head up by the other half. Both dialogs are shown first, and draw the plan when it arrives. | read, `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/repository-dialogs.ts`, `apps/desktop/src/renderer/records.ts` |
| F2 | The heights of the page's own markup and style, with the dialogs' words put in by the probe. In the window's first size, 1440 by 900: the settings are 757 at the first frame, 796 with no setup file, 852 with a setup of one line, and 915 of content with the accounts' menu, of which the window shows 868. "Cancel" moves from 780 to 800, 828 and 836. The records dialog is 184 at the first frame, 474 for a repository that holds every part, and 953 of content for a setup of three files, with 868 shown. "Not now" moves from 494 to 639 and 836. In a window 1300 tall the same contents show whole. | `executed`: `Electron test_tmp_sizes.js`, in the framer's scratch directory, on a copy of the page |
| F3 | With one height of 680, the form a column as tall as the dialog and the foot at its end, "Not now" stands at the same place at the first frame, with the setup's plan and at the end of the scroll, in windows 900, 1300 and 700 tall, and the last line stands above it at the end of the scroll. At 700 the window's greatest height, 668, holds from the first frame. | `executed`: the same run |
| F4 | The engine holds a dialog to the window's height less 32 px, which is the limit outside the repository on both heights of H1, with the size of the person's display. | `executed`: the same run, 868 of 900 and 668 of 700 |
| F5 | What the plan adds has no bound: `.worktreesetup` can hold any number of lines, a refusal is the daemon's or git's sentence, and a move of earlier records names each file. | read, `apps/desktop/src/renderer/view/ready-worktree.ts`, `apps/desktop/src/renderer/view/records.ts` |
| F6 | The dialogs of a settle, a carry and a release already take the window's hold from `apps/desktop/src/renderer/renderer.ts` at their wiring, so the entry the work needs exists. | read, `apps/desktop/src/renderer/renderer.ts` |
| F7 | While a worktree is kept ready, the first frame of the settings shows the kept command and the state, so the sign of the view `settings` holds before the plan is drawn. The bases beyond the first choice and the chosen one come from the plan alone. | read, `apps/desktop/test/screenshots-ready.ts`, `apps/desktop/src/renderer/view/settings.ts` |
| F8 | The list of the page's dialogs is the `<dialog>` elements of `apps/desktop/src/renderer/index.html`, and each one's opening was read for what it asks. | read, with `grep -n '<dialog' index.html` |
| F9 | `apps/desktop/test/screenshots-views.ts` stands at 956 lines and `apps/desktop/test/menu-dialogs.test.ts` at 841, under the limit of 1,000 of `scripts/file-sizes.mjs`. | `executed`: `wc -l` |
| F10 | The foot of the records dialog moves sideways as well. In a window 1440 wide "Not now" stands from 834 to 910 at the first frame. "Move and commit" is 7 narrower than "Set up and commit", which moves it to 841. Where the main button goes, "Close" stands from 1001 to 1060, clear of the place of "Not now". With the main button's room kept, the right edge of "Close" stays at 910, and its left edge comes in to 851, since the word is shorter. | `executed`: `Electron test_tmp_foot.js`, in the framer's scratch directory, on the same copy |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The buttons take no press until the plan is drawn | The daemon is slow, or its connection is gone, and "Cancel" is dead: a person who wants to leave at once has Escape alone, which nothing on the dialog says. | It takes away the one act that needs no plan, and the dialog still jumps. |
| The hold alone, with the dialog growing as now | The plan is drawn after the person aimed and before the press, which then lands on the text. | It is the fix of the symptom, as the issue's third comment says of it. It stands beside the height, not in its place. |
| The cases wait for the plan, and the window stays | The person meets the same move. | It is the fix of the symptom for the suite alone. |
| Room kept for each line the plan can add, as the carry keeps its fields' room | A setup of six lines, or a refusal, passes the room, and the buttons move again. | What the plan adds has no bound (F5). |
| The dialog opens once the plan arrived | The press on the menu shows nothing while the daemon is slow, and the person presses again. | It moves the wait to where nothing shows it. |
| The dialog's height at its first frame, kept | The records dialog would show a plan of three files in 184 px. | Nothing can be read in it. |
| The room of the main button given back where there is nothing to commit | "Close" stands 91 px to the right of where "Not now" was, and a press aimed there reaches nothing. | The issue asks the buttons to stay to the plan's answer (F10). |
| The foot at one place and the dialog growing upward | The heading and each field above the growth move under a press instead. | It moves the fault from the buttons to the fields. |
| One height for every dialog that asks as it opens | Short dialogs, such as a rename, stand mostly empty, and the view of every dialog in the table of *Scope* changes in one pull request. | *Scope*, *Out*. |
