# Design: a pane's tab stands out of sight past the strip of a work item's tabs (#1207)

## Grounding

The tree as read at `c1dc81e7`. The probe below ran on a clone of the work item's branch at its first commit, which adds `routing.md` alone over `c1dc81e7`, so the code it ran is `c1dc81e7`'s.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Components and their states*, the row "A pane's tab" | The strip "scrolls sideways and draws no scroll bar, so every tab keeps the bar's height". This work changes that sentence (`## Rule changes`), and keeps the rule that no scroll bar takes the tabs' height (*Scope* items 1 and 2). |
| `docs/design.md` *Principles*, item 8 | A form the window draws is stated in the document's table. "More tabs" and the view's head with the pane bar's buttons are new forms, so `## Rule changes` adds their rows in both editions. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phase 2 runs the screenshot command and carries the shots of each view the change redraws (*Scope* item 8). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject stands in a module of its own (*Scope* item 9), and no file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines. |
| `docs/testing.md` *The layers* and *The runs of a work item* | Each phase's *Verified by* cell: the files the listing names, the typecheck, and a slowed run of each built-app file a phase changes. |
| `CLAUDE.md` *Framing and research* | What produces the symptom is named before a fix is framed (rows P1 to P6), the number the frame sets from runs names the limits outside the repository (rows L1 and L2), the other tools' tab bars are read from their code (rows C1 to C8), and the design holds *What the daemon could do beyond the issue*. |
| The policy root's index, `docs/README.md` | It does not exist at `c1dc81e7` (read: `ls docs`). Each `file:` of `## Rule changes` is picked as #180's and #1083's unsettled designs picked theirs: `docs/design.md`, with its edition `docs/design.ko.md`. |

### What produces the symptom

Each row below is `executed` by one probe, unless the row says `read` too. The probe was a built-app test file, `test_tmp_strip.test.ts`, run once with `node scripts/test-in-electron.mjs test/test_tmp_strip.test.ts` in `apps/desktop` of the clone. Its world is the one `apps/desktop/test/inspection-sheet-view.test.ts` builds: a work item whose records hold a cleared inspection, so its view shows the tabs "Inspection sheet", "Changes" and "Files", and a shell pane whose process ends at once while its tab stays. It read each element's box with `getBoundingClientRect`, in every theme and appearance. It then opened two more shell panes, sent wheel and key events through the page's debugging protocol, and set the window's size from the main process.

| # | Fact | Label |
|---|---|---|
| P1 | At the app's window size, 1,440 by 900, the pane bar is 696 px wide, and its content box 676 px. The buttons that open a pane take 351.4 px of it: "+ Shell" 54.6, "+ Claude Code" 99.7, "+ Claude Code (continue)" 161.1 and the conversations' icon button 24. "Side by side" takes 84.7 px, and the two gaps 24. The strip of tabs is left at most 216 px. | executed |
| P2 | Each tab's width is the same in all six pairs of theme and appearance: "Inspection sheet" 111.7 px, "Changes" 67.7, "Files" 44, or 45.4 while in front at the heavier weight, "Shell" 61.2 to 62.8, and "Shell 1" to "Shell 3" 70.1 to 73.8. The four tabs of the issue's comment, the sheet's, Changes, Files and one pane's, are 287.6 px wide together, against the strip's 216. | executed |
| P3 | The places' tabs and the panes' tabs scroll together in one element, `#tab-strip` (`apps/desktop/src/renderer/index.html`), and a place's tab that comes in front is scrolled into it with `scrollIntoView({ inline: "nearest" })` (`apps/desktop/src/renderer/work-item-view.ts`). With three panes and Files in front, the strip stood at a scroll of 67.5 px, and "Shell 3" at 187.6 to 259.7 px of the 216 px strip. With the sheet's tab drawn too, it stood at a scroll of 223 px. | executed, and read for the code |
| P4 | The strip draws no scroll bar (`scrollbar-width: none`, `apps/desktop/src/renderer/index.html`), as `docs/design.md` states. A wheel's vertical turn over the strip, `mouseWheel` with `deltaY` 100, left its scroll at 0. A sideways turn, `deltaX` 100, scrolled it 100 px. The vertical turn with Shift held left it at 0 too. macOS turns Shift with a wheel into a sideways scroll before an app receives it, and an event sent through the debugging protocol skips that step, so this one reading does not show what a person's Shift and wheel do. | executed |
| P5 | Tab from the first place's tab moved the keyboard through each tab's label and close mark in order, and each pane's label that took the keyboard was scrolled into sight. "Files", partly in sight at the strip's edge, took the keyboard with no scroll. No key of the page steps between tabs: `commandKey` (`apps/desktop/src/renderer/view/lists.ts`) reads K, N, W, F and G, and the application menu (`apps/desktop/src/main/menu.ts`) binds no such key. | executed for the keys, read for the bindings |
| P6 | The window has no minimum size. `getMinimumSize()` answered `[0, 0]`, and `setSize(1, 900)` left the window at `[1, 900]`. The view's main column was 536 px at a window of 1,280, 280 at 1,024 and 0 from 700 down, beside the sidebar's 256 px and the right column's 488 (`--facts-width`). The strip was 56 px at 1,280 and 0 from 1,152 down, where the pane bar's parts overflowed the bar: 470 px of them in 408. | executed |

So what produces the symptom stands in the repository. The pane bar gives its buttons 436 px of its 676 px row. The strip draws nothing that says a tab stands past its edge, and a wheel's vertical turn does not move it. A place's tab that comes in front scrolls the panes' tabs out with it. The issue asks to change the strip's behaviour and not the pane bar's buttons, so the room the buttons take is a producer this frame changes as well (*Scope* item 5), and a fix of the strip alone is a `rejected` row of `frame/plan.md` *Alternatives considered*.

### Structural assumptions

| # | What the plan needs to be true | Read or run that showed it |
|---|---|---|
| A1 | The view's head, `#view-header`, and the pane bar, `#pane-bar`, are siblings in `#view-main`. The head holds the title and the branch in a column, and the pane bar holds `#tab-strip`, `#side-by-side` and `#pane-buttons`. | read, `apps/desktop/src/renderer/index.html` |
| A2 | Every case and module reaches the pane bar's buttons by their ids, `#side-by-side` and `#pane-buttons`, and no case reads `#pane-bar` but the strip's case of `apps/desktop/test/pane-tabs.test.ts`. | executed: `grep -rn 'pane-bar\|view-header\|side-by-side'` over `apps/desktop/test/*.ts` and `apps/desktop/src/renderer/*.ts`, and `grep -rln 'pane-buttons'` over `apps/desktop/test` and `apps/desktop/src` |
| A3 | The window is made once, in `createWindow` of `apps/desktop/src/main/main.ts`, at `WINDOW_SIZE` of `apps/desktop/src/main/window-size.ts`, with no minimum. A start in the background keeps that size on a smaller screen through `enableLargerThanScreen`. | read, and P6 |
| A4 | The form of a menu opens at a point, takes the arrow keys and Return, returns the keyboard on Escape, and its caller acts on an item's action by the pane ids it carries (`openMenu`, `apps/desktop/src/renderer/menu.ts`; the tab's menu in `apps/desktop/src/renderer/tabs.ts`). An item of the form carries no check mark: `MenuItem` of `apps/desktop/src/renderer/view/menus.ts` has no such field. | read |
| A5 | A built-app press lands in the middle of its element and is sent again where it lands on another element, so a tab clipped by the strip cannot be pressed until it is scrolled into sight (`click` of `apps/desktop/test/built-app.ts`, through `pressElement`). This is why the cases of the issue's third *Done when* item scroll first. | read |

### Search for the scrolls before a press

`git grep --no-color -n -P '#(place-)?tabs[^"]*"\)\.scrollIntoView' c1dc81e7 -- apps/desktop` printed 17 lines. Each is a case or a screenshot view that scrolls a tab into the strip's sight before it presses or shows it: `apps/desktop/test/approval-line.test.ts` (2), `diff-view.test.ts` (4), `file-edit.test.ts` (1), `files-view.test.ts` (1), `inspection-sheet-view.test.ts` (3), `pane-tabs.test.ts` (1), `screenshots-edit.ts` (1) and `screenshots-views.ts` (4). Phase 2 removes each (*Scope* item 7), so its search prints no line and keeps none.

The list was made whole by listing every line of `apps/desktop/test` that moves a scroll: `git grep -n -P 'scrollIntoView|scrollLeft\s*=|scrollBy|scrollTo\(' c1dc81e7 -- apps/desktop/test`. Each other line it printed scrolls something that is no tab, or sets the strip's scroll as a person does, in a case that tests that scroll: the two of `inspection-sheet-view.test.ts`, in the case this work removes (`## Removes`), and the one of `pane-tabs.test.ts`, in the case *Scope* item 4 rewrites. (executed)

### Another tool's tab bar, read from its code

The person's everyday tools that hold many tabs in one row are the code editor and the terminal a work item is opened in. Their code was read on 2026-12-13 with `gh api -H 'Accept: application/vnd.github.raw' repos/microsoft/vscode/contents/src/vs/workbench/browser/parts/editor/multiEditorTabsControl.ts`, the same for `editor.contribution.ts` and `editorActions.ts` of that folder, and the same for `repos/gnachman/iTerm2/contents/ThirdParty/PSMTabBarControl/source/PSMTabBarControl.m`. (executed)

| # | Surface the person touches | The job the person is doing there | Which tool |
|---|---|---|---|
| C1 | A thin scroll bar under the tabs, sized by a setting | Seeing that tabs stand past the edge, and dragging to them | the editor |
| C2 | A wheel's vertical turn over the tabs scrolls them sideways (`scrollYToX: true`). In the terminal a notched wheel moves about one tab per notch. | Reaching a tab past the edge with a mouse that has only a vertical wheel | both |
| C3 | Pinned tabs that stand still at the row's start while the others scroll (`position: sticky`) | Keeping the tabs that are always open in sight while the rest move | the editor |
| C4 | "Show Opened Editors" in the row's "…" menu, a list of every tab | Finding a tab by its name when the row cannot show it | the editor |
| C5 | A "More tabs" pull-down button at the row's end, drawn only while tabs do not fit, listing the tabs out of sight | Reaching a tab the row has no room for | the terminal |
| C6 | Tabs that shrink to a least width (100 px) before any overflows | Seeing more tabs at once, with shorter labels | the terminal |
| C7 | Keys that step to the next and the previous tab (⌘⌥→ and ⌘⇧] on macOS) | Moving between tabs without the pointer | the editor |
| C8 | An option that wraps the tabs onto more rows | Seeing every tab at once, at the cost of height | the editor |

This work takes C2, C3 and C5. `frame/plan.md` *Alternatives considered* says why it leaves C1, C4, C6 and C8. C7 is outside this work's *Done when* items and is proposed as an issue of its own (*What the daemon could do beyond the issue*).

### Limits outside the repository

| # | Limit | What it bounds | Label |
|---|---|---|---|
| L1 | The width of the system's typeface on the macOS the app runs on. P2's widths are macOS's at the probe's run, and a later release of the system's typeface can widen a label. | The window's least width of *Scope* item 6, which the build sets from the widths of the tabs and of the head's buttons. Row R6's case reads the places' tabs and "More tabs" whole at that width on each machine that runs the suite, the hosted macOS runner of `check` among them, so a wider typeface fails that case before it cuts a person's tab. | read (P2); `unverified` past the machines that run the suite, and R6's case answers it on each of them |
| L2 | The work area of the display the window opens on. GitHub's macOS runner has a screen of 1,024 by 768 (`apps/desktop/src/main/main.ts`, its comment on `enableLargerThanScreen`), and a laptop set to its largest text has a narrow one too. | Whether the least width fits the screen. *Scope* item 6 lowers the window's minimum to the work area's width where that is narrower. | read; the behaviour on such a display is `unverified`, and `frame/questions.md` Q3 names who answers it |

## Scope

In:

1. **The places' tabs stand still, and the panes' tabs scroll in a part of the strip of their own.** `#place-tabs`, the tabs of the inspection sheet, "Changes" and "Files", stand at the strip's start and never scroll. The panes' tabs scroll in `#tabs` after them, as H1 states. A place's tab that comes in front scrolls nothing (rows R1 and R2 of *User scenarios & acceptance*).
2. **"More tabs" stands at the strip's end while the panes' tabs do not fit their part.** Its form, words and menu are the row `## Rule changes` adds to `docs/design.md`. Its menu lists each pane's tab not wholly in sight at the press, and an item's press puts that pane in front (rows R3, R4 and R8).
3. **A wheel's vertical turn over the panes' part scrolls it sideways** while that part overflows, and a sideways swipe scrolls it as it does now (row R5).
4. **The pane's tab in front keeps today's rules, inside the panes' part.** It is scrolled whole into sight when it comes in front, at a view entered and when the part narrows, and a drawing that keeps the same tab in front keeps the person's own scroll (row R9). The case of `apps/desktop/test/pane-tabs.test.ts` that holds these rules today, "keeps the tab in front inside the strip where the tabs overflow it…", is rewritten for the panes' part. The strip's new built-app cases stand in that file beside it, the file `## Rule changes` names on its check lines.
5. **The pane bar's buttons move into the view's head.** `#side-by-side` and `#pane-buttons` stand at the head's right, on the title's line, with their ids, words, tooltips, menus and presses as they are (H2). Where the head has no room for them beside the title, they stand on a line of their own under the title and the branch, and the head grows. The pane bar then holds the strip alone (rows R1 and R10).
6. **The window narrows no further than a least width.** The least width is the narrowest window at which the strip holds every place's tab whole, the sheet's, "Changes" and "Files" with its unsaved mark, each at the heavier weight of the tab in front, together with "More tabs", and the view's head holds its buttons whole on a line of their own. By the probe's widths the head's buttons set it, at about 1,230 px: the sidebar's 256, the right column's 488, the head's padding of 36 and the buttons' 436 with their gap (P1, P6), where the strip alone needs about 1,020. It stands as a constant beside `WINDOW_SIZE` in `apps/desktop/src/main/window-size.ts`. `createWindow` gives the window the lesser of it and the width of the work area of the display the window opens on, and the window reads that again whenever it moves to another display or a display's work area changes, so a window moved to a narrower screen, or left on a screen that narrows, may narrow to it (rows R6 and R7), except where the app starts in the background, where it keeps the least width as it keeps the window's size past the screen (`enableLargerThanScreen`), so a run on a runner's screen of 1,024 px holds the strip at the app's size. The build set the least width at 1,230 points from its run (`trail/phases/phase-1.md`). No minimum height is set.
7. **The built-app cases press each tab where it stands.** Each of the 17 lines of the search in `## Grounding` goes, with the comment that says why it scrolls. The case presses the tab directly, or through "More tabs" where its tab stands out of the panes' part (row R11).
8. **The shots of the screenshot run.** Every shot of a work item's view is taken again, since its head and its pane bar change, and one view more shows "More tabs" open over a strip whose panes' tabs do not fit, as `## Rule changes` adds.
9. **The strip is a module of its own.** What the strip does, the still places, the scrolling part, the scroll of the tab in front, the wheel and "More tabs" with its menu, stands in `apps/desktop/src/renderer/tab-strip.ts`. What it decides without the page, which tabs stand out of sight for given boxes and the items of the menu, stands in `apps/desktop/src/renderer/view/tab-strip.ts`. The scroll of the strip and its `ResizeObserver` leave `apps/desktop/src/renderer/work-item-view.ts` for it (`## Removes`).

Out, and why:

- **Keys that step to the next and the previous tab.** No key of the page steps between tabs today (P5), and none of the issue's *Done when* items asks for one. A key the page reads with the Command key is a binding of `commandKey`, beside the keys a terminal pane takes, and it is proposed as an issue of its own.
- **The view's layout below the least width.** The sidebar's 256 px and the right column's 488 px leave a work item's view no room from about 1,150 px down (P6), on every screen and not in the strip alone. *Scope* item 6 keeps the window from that width, and a layout for narrower screens is proposed as an issue of its own.
- **A pane's state on its tab or in "More tabs".** No tab says its pane's state today. Saying it is part of *What the daemon could do beyond the issue*.
- **Tabs that shrink, wrap, or show a scroll bar** (C1, C6, C8). `frame/plan.md` *Alternatives considered* says why each is dropped.
- **The daemon and the protocol.** Nothing the daemon sends or keeps changes.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| R1. Every tab in sight at the app's size | Given a work item's view at 1,440 by 900 with the tabs "Inspection sheet", "Changes", "Files" and one pane's tab, in every theme and appearance, then every tab stands whole inside the strip, and the pane bar holds no button. | A built-app case reads each tab's box against the strip's, in each of the six pairs of theme and appearance. |
| R2. A place coming in front hides no pane's tab | Given panes' tabs that overflow their part and a scroll the person left, when a place's tab comes in front by a press of its tab, by a press of a commit's row (Changes), or by "Open file" (Files), then the panes' part keeps its scroll, each pane's tab that stood whole in sight before stands whole in sight after, and the place's tab stands whole in sight. | A built-app case reads the part's scroll and the tabs' boxes before and after each of the three ways. |
| R3. "More tabs" reaches a tab out of sight | Given panes' tabs wider than their part, then "More tabs" stands whole in sight at the strip's end. Its press opens a menu that lists, in the strip's order, each pane's tab not wholly in sight at the press, and no other. A press of an item puts that pane in front, its tab stands whole in sight, and the keyboard is in its pane. Given panes' tabs that fit their part, "More tabs" is not drawn. | A built-app case, at the app's size with enough panes and in a narrower window, presses as a person does and reads the menu's items and the tab after the press. A logic case holds which tabs `view/tab-strip.ts` names out of sight for boxes cut at either edge. |
| R4. "More tabs" by the keyboard | When Tab reaches "More tabs" and Return or Space is pressed, its menu opens with the keyboard on its first item. The arrow keys move and Return chooses. Escape closes the menu and returns the keyboard to "More tabs". | A built-app case sends the keys as a person's arrive. |
| R5. A mouse's vertical wheel | Given panes' tabs wider than their part, when a wheel turns vertically over the part, then the part scrolls sideways, and a sideways swipe scrolls it too. Given tabs that fit, a vertical turn moves nothing. | A built-app case sends `mouseWheel` events with `deltaY` and with `deltaX` and reads the part's scroll. |
| R6. The window's least width | When the window is made narrower than its least width, it stays at that width. There every place's tab, "Files" with its unsaved mark, and "More tabs" stand whole in the strip, and each button of the head stands whole in the head. | A built-app case sets the window's size to 1 px wide from the main process, and reads its size and the boxes. |
| R7. A display narrower than the least width | When the window opens on a display whose work area is narrower than the least width, its minimum is that work area's width, and the window stays inside the screen. | A run on such a display, `frame/questions.md` Q3. |
| R8. A list that changes under the open menu | Given "More tabs"' menu open, when the daemon's list closes a pane the menu names, then a press of its item does nothing, and a press of another item still puts its pane in front, as the tab's menu acts on pane ids at the press. | A built-app case closes a pane from a second client of the daemon while the menu is open. |
| R9. The tab in front, inside the panes' part | A pane's tab that comes in front, the pane's tab in front of a view entered, and the pane's tab in front when the part narrows are scrolled whole into the part's sight. A drawing that keeps the same tab in front keeps the person's scroll. The part draws no scroll bar, so every tab is as high as the bar. | The rewritten case of *Scope* item 4. |
| R10. The head's buttons | A press of each button that opens a pane, its secondary click's menu of accounts, its tooltip, the conversations' button and "Side by side" do what they do today, from the head. | The existing cases that press `#pane-buttons` and `#side-by-side`, run unchanged. |
| R11. The cases press as a person does | No built-app case or screenshot view scrolls a tab into sight before it presses or shows it. | Phase 2's search in `frame/plan.md` *Phases*. |
| R12. Older builds and other clients | No message of the daemon changes, so a daemon of an earlier build and a second window draw and act as they do now. | Read at review: the diff holds no path under `apps/desktop/src/daemon` or `apps/desktop/src/shared`. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The strip's elements in the page. `#tab-strip` holds, in this order, `#place-tabs` (the places' tabs, which do not scroll), `#tabs` (the panes' tabs, and the element that scrolls), and `button#tabs-more` ("More tabs"), which carries the `hidden` attribute while the panes' tabs fit `#tabs`. A tab keeps its selectors: `#place-tabs .tab.<place>`, with `<place>` one of `back`, `changes` and `files`, and `#tabs .tab`, each with its `.label`. "More tabs"' menu is the form of a menu, `.menu[role="menu"]`, whose items are `[role="menuitem"]`. | Phase 2's cases and screenshot views; the suite's existing cases that read `#tabs .tab` and `#place-tabs .tab`; the view `tabs` of `apps/desktop/test/screenshots-views.ts`, which reads `#tab-strip`'s box. |
| H2 | The head's buttons. `#side-by-side` and `#pane-buttons` stand inside `#view-header`, with their ids and their children as they are at `c1dc81e7`. | Phase 2; the existing cases that press them (A2). |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: Where the tabs are wider than the room the pane bar leaves them, their strip scrolls sideways and draws no scroll bar, so every tab keeps the bar's height. The tab that comes in front, and the tab in front of a view entered, is scrolled into the strip's view, and so is the tab in front when the strip narrows. A drawing that keeps the same tab in front keeps the person's own scroll.
  to: The places' tabs, the sheet's, "Changes" and "Files", stand still at the strip's start, and the panes' tabs stand after them in a part of the strip of their own. Where the panes' tabs are wider than that part, it scrolls sideways and draws no scroll bar, so every tab keeps the bar's height. A wheel's vertical turn over it scrolls it sideways, as a sideways swipe does, and "More tabs" stands at the strip's end. A place's tab that comes in front scrolls nothing. The pane's tab that comes in front, and the pane's tab in front of a view entered, is scrolled whole into its part's view, and so is the pane's tab in front when the part narrows. A drawing that keeps the same tab in front keeps the person's own scroll.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 탭들이 칸 막대가 남긴 자리보다 넓으면 탭이 선 줄은 옆으로 스크롤되고 스크롤 막대를 그리지 않으므로, 모든 탭이 칸 막대의 높이를 지킵니다. 앞으로 오는 탭과, 들어간 작업 항목 화면에서 앞에 있는 탭은 줄의 보이는 자리로 스크롤되고, 줄이 좁아질 때 앞에 있는 탭도 그렇습니다. 앞에 있는 탭이 그대로인 채 다시 그리면 사람이 스크롤해 둔 자리가 그대로 남습니다.
  to: 자리의 탭인 시트의 탭, "Changes", "Files"는 줄의 처음에 움직이지 않고 서고, 터미널 칸의 탭들은 그 뒤에 줄의 따로 된 부분에 섭니다. 칸의 탭들이 그 부분보다 넓으면 그 부분은 옆으로 스크롤되고 스크롤 막대를 그리지 않으므로, 모든 탭이 칸 막대의 높이를 지킵니다. 그 위에서 휠을 세로로 굴리면 옆으로 밀 때처럼 옆으로 스크롤되고, 줄의 끝에는 "More tabs"가 섭니다. 자리의 탭이 앞으로 와도 아무것도 스크롤되지 않습니다. 앞으로 오는 칸의 탭과, 들어간 작업 항목 화면에서 앞에 있는 칸의 탭은 그 부분의 보이는 자리로 온전히 스크롤되고, 그 부분이 좁아질 때 앞에 있는 칸의 탭도 그렇습니다. 앞에 있는 탭이 그대로인 채 다시 그리면 사람이 스크롤해 둔 자리가 그대로 남습니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | The strip's "More tabs" | An icon's button drawn as a chevron that points down, at the strip's end after the panes' tabs. It is drawn while the panes' tabs are wider than their part of the strip, and not drawn otherwise. It is named "More tabs" to a screen reader, and its tooltip says "Show the panes' tabs out of sight". A press opens the form of a menu under it, named "More tabs", which lists each pane's tab that does not stand whole in sight at the press, in the strip's order, by its label, with the colour's word after it where a person marked the tab with one. An item's press puts that pane in front, as a press of its tab does, and its tab is scrolled whole into view. The menu acts on the panes the daemon lists at the press, so an item whose pane has closed does nothing. | `--hover` under the chevron in `--ink`. | `--pressed` | — | The ring. Return or Space opens the menu with the keyboard on its first item, and Escape closes it and returns the keyboard to the button. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 줄의 "More tabs" | 아래를 가리키는 갈매기표로 그린 아이콘 단추로, 줄의 끝에 칸의 탭들 뒤에 섭니다. 칸의 탭들이 줄에서 자기 부분보다 넓을 때 그려지고, 그렇지 않으면 그려지지 않습니다. 화면 낭독기에는 "More tabs"로 알리고, 도움말은 "Show the panes' tabs out of sight"라고 말합니다. 누르면 그 아래에 "More tabs"라는 이름의 메뉴 꼴이 열리고, 누른 때에 온전히 보이지 않는 칸의 탭을 줄의 순서대로 그 이름표로 나열하며, 사람이 색으로 표시한 탭이면 이름표 뒤에 그 색의 낱말을 붙입니다. 항목을 누르면 그 탭을 누를 때처럼 그 칸이 앞으로 오고, 그 탭은 보이는 자리로 온전히 스크롤됩니다. 메뉴는 누른 때에 데몬이 나열하는 칸에 대해 움직이므로, 칸이 이미 닫힌 항목은 아무것도 하지 않습니다. | 갈매기표가 `--ink`로, 그 아래 `--hover` | `--pressed` | — | 고리가 생깁니다. Return이나 Space는 키보드를 첫 항목에 두고 메뉴를 열고, Escape는 메뉴를 닫고 키보드를 단추로 돌려줍니다. | — |
- add
  file: docs/design.md
  section: Components and their states
  to: | A work item's view's head | The work item's title, with its branch under it, at the head's left. At its right, on the title's line, stand "Side by side", then the buttons that open a pane, then the conversations' icon button, each a button and not the main button. Where the head has no room for them beside the title, they stand at the right on a line of their own under the branch, and the head grows. The title is cut with an ellipsis before the buttons move. The pane bar under the head holds the strip of tabs alone. | As a button. | As a button. | "Side by side" on `--pressed` while the stage shows tiles. | The ring. | — |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 작업 항목 화면의 머리 | 작업 항목의 제목과 그 아래의 브랜치가 머리의 왼쪽에 섭니다. 오른쪽에는 제목의 줄에 "Side by side", 칸을 여는 단추들, 대화 목록의 아이콘 단추가 차례로 서며, 모두 주 단추가 아닌 단추입니다. 머리에 제목 옆으로 그것들이 설 자리가 없으면 그것들은 브랜치 아래 자기 줄의 오른쪽에 서고, 머리가 높아집니다. 단추들이 옮겨 가기 전에 제목이 말줄임표로 잘립니다. 머리 아래의 칸 막대에는 탭이 선 줄만 섭니다. | 단추와 같습니다. | 단추와 같습니다. | 무대가 칸들을 나란히 보이는 동안 "Side by side"가 `--pressed` | 고리가 생깁니다. | — |
- change
  file: docs/design.md
  section: Components and their states
  from: It opens from the pane bar's last button,
  to: It opens from the last button of a work item's view's head,
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 칸 막대의 마지막 단추로 열리고,
  to: 작업 항목 화면 머리의 마지막 단추로 열리고,
- add
  file: docs/design.md
  section: The layout's measures
  to: **The window narrows no further than the width at which a work item's strip holds every place's tab whole and "More tabs" and the view's head holds its buttons on a line of their own, and no further than the screen's work area allows.** At the app's window size the pane bar once left its tabs 216 px beside its buttons, and a pane's tab stood out of sight past the strip's edge (#1207). The least width is set from the places' tabs at the heavier weight of the tab in front, "Files" with its unsaved mark, "More tabs" and the head's buttons, so a pane's tab is always reachable through "More tabs" and every button of the head stands in sight. The sidebar's and the right column's widths leave a work item's view no room below it.
    check: apps/desktop/test/pane-tabs.test.ts
- add
  file: docs/design.ko.md
  section: 배치의 치수
  to: **창은 작업 항목의 탭 줄이 모든 자리의 탭과 "More tabs"를 온전히 담고 화면의 머리가 단추들을 자기 줄 하나에 담는 너비보다 좁아지지 않고, 화면의 작업 영역이 허락하는 너비보다도 좁아지지 않습니다.** 앱의 창 크기에서 칸 막대는 단추들 옆으로 탭에 216 px만 남겼고, 칸의 탭 하나가 줄의 가장자리 너머 보이지 않는 곳에 섰습니다(#1207). 가장 좁은 너비는 앞에 있는 탭의 더 굵은 글꼴로 그린 자리의 탭들, 저장하지 않았다는 표시가 붙은 "Files", "More tabs", 그리고 머리의 단추들로 정하므로, 칸의 탭은 언제나 "More tabs"로 닿을 수 있고 머리의 단추는 모두 보입니다. 사이드바와 오른쪽 단의 너비 때문에 그보다 좁으면 작업 항목 화면에 남는 자리가 없습니다.
    check: apps/desktop/test/pane-tabs.test.ts
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The screenshot run captures "More tabs" open over a work item's strip.** One view opens a work item whose panes' tabs are wider than their part of the strip, scrolled to their start, and presses "More tabs". The shot shows the still places' tabs, the panes' tabs cut at the strip's edge, and the menu with the tabs out of sight.
    check: apps/desktop/test/screenshots.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행은 작업 항목의 탭 줄 위에 열린 "More tabs"를 찍습니다.** 한 장면은 칸의 탭들이 줄의 자기 부분보다 넓은 작업 항목을 그 처음으로 스크롤한 채 열고 "More tabs"를 누릅니다. 그 장면은 움직이지 않는 자리의 탭들, 줄의 가장자리에서 잘린 칸의 탭들, 그리고 보이지 않는 탭을 담은 메뉴를 보여 줍니다.
    check: apps/desktop/test/screenshots.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case that scrolls a place's tab into the strip's sight at a view entered and at a press of a commit | `apps/desktop/test/inspection-sheet-view.test.ts#scrolls the sheet's tab of a view entered into the strip's view, where the view before it had its own sheet in front and its strip scrolled past that tab, and the tab "Changes" a press of a commit puts in front` | It held that a place's tab coming in front stands in the strip's sight. The places' tabs no longer scroll (*Scope* item 1), so the scroll it held no longer exists. Row R2's case holds that a place's tab stands whole in sight after each press that brings it in front, a commit's among them; row R1's case holds every place's tab whole in the view of a work item with an inspection, which opens to its sheet; and row R6's case holds them at the least width. |
| The strip's scroll of the tab in front, and the observer of the strip's width | `apps/desktop/src/renderer/work-item-view.ts#showView`, its block that scrolls `.tab.active` into view, and `apps/desktop/src/renderer/work-item-view.ts#initView`, its `ResizeObserver` | They move to `apps/desktop/src/renderer/tab-strip.ts` (*Scope* item 9), and act on the panes' part alone. Row R9's case holds them. |
| The scrolls before a press | the 17 lines of the search in `## Grounding`, in `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/diff-view.test.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/files-view.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts`, `apps/desktop/test/pane-tabs.test.ts`, `apps/desktop/test/screenshots-edit.ts` and `apps/desktop/test/screenshots-views.ts` | The issue's third *Done when* item. Each case still presses and asserts what it did, so none narrows. |

## What the daemon could do beyond the issue

The daemon knows each pane's state: whether its session works, waits for the person or has ended. The window already reads it to ask before a close. So:

- **"More tabs" could carry the one signal where a pane out of sight waits for the person**, and its menu could say each pane's state beside its label. A person then knows that a hidden tab needs them, which the issue's "no sign" sentence is about. It is outside this work's *Done when* items and touches the state's marks of `docs/design.md`, so it is proposed as an issue.
- **Keys that step between a work item's tabs**, as the editor's ⌘⌥→ and ⌘⇧] do (C7), would let a person in a pane reach any tab with the keyboard alone. Proposed as an issue.
- **"More tabs"' menu could put first the pane that printed last**, from the daemon's record of each pane's output. It changes the order the menu promises, the strip's, so it waits for the answer to the first proposed issue.

Framed 2026-12-13 by framer, before the build.
