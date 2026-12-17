# Design: a dialog taller than the window keeps its buttons in reach (#1377)

## Grounding

The tree as read at `77ade5581`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *Principles*, rule 8, **Every form is stated here.** | The pull request that draws the dialog's foot writes its statement in both editions of the document and leaves none to the settle (`## Rule changes`, *Scope* item 4). |
| `docs/design.md` *Components and their states*, the row "A dialog" | The one place the foot's rule stands. The rows "The Settings dialog" and "The dialog of a repository's shared workflows" each state it for their own dialog today, and lose those statements (`## Rule changes`). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phase 2 takes the screenshot run and commits a shot of each view whose drawing the change moved. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed** | `apps/desktop/src/renderer/index.html` stands under `apps/desktop/src/renderer/`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, so the screenshot run applies (phase 2). |
| `docs/testing.md` *The layers* | Each case that opens the built app's dialogs is of the layer `app` (*Scope* items 5 and 6). |
| `docs/testing.md` *The runs of a work item* | Each phase runs the typecheck once, the files `node apps/desktop/scripts/tests-reading.mjs` prints for its paths, and each `app` file whose cases it adds or changes once slowed (`plan.md` *Phases*). |
| `scripts/file-sizes.mjs` | `apps/desktop/src/renderer/index.html` stands in `EXCEPTIONS` as the page's markup and style, so the foot's rule stands in that file and no new module is made. `apps/desktop/test/menu-dialogs.test.ts` counts 811 lines at the commit read, past `GUIDE` (800). |

**G1. What produces the symptom, measured** (executed). A probe ran a page with a modal dialog of fourteen fields and a foot of two buttons in the Electron the app pins (`apps/desktop/package.json`, `electron` 45.3.3, Chromium 156), in a window 1230 by 400 points. The command was `<electron> <scratch>/test_tmp_dialog_foot.js`, `<electron>` being the binary in `node_modules/.bin` of a checkout that installed that pin, and `<scratch>` the framer's scratch folder. It printed these results:
- The engine caps a modal dialog at `max-height: calc(100% - 32px)` with `overflow: auto`, so a dialog taller than that scrolls inside its own box.
- With the foot in the dialog's flow, as every dialog but four stands, Save is not whole inside the dialog's box at the top of the scroll (`saveWholeAtTop: false`). It is whole at the end of the scroll.
- With one rule that makes the foot stick at the dialog's lower edge (`position: sticky`, reaching into the dialog's lower padding on the dialog's ground), for a foot that is the dialog's last child or the last child of a form that is the dialog's last child, Save is whole at the top and at the end of the scroll. At the end the last field stands above Cancel.
- A field the keyboard's focus moves to, that stands under that foot, is not scrolled into sight with no scroll padding, since the engine scrolls a focused field only where it is not wholly inside the dialog's scrollport, and a field under a foot that sticks is inside it. The rule `dialog` of `apps/desktop/src/renderer/index.html` sets `scroll-padding-bottom` to the foot's height (`--space-4`, `--control-height` and `--space-7`), and with it the engine scrolls such a field into sight above the foot (read at HEAD `7d2132aa8`, and executed by the case of `apps/desktop/test/machine-dialog.test.ts` opening "scrolls a field the keyboard's Tab reaches under the foot", red without the padding and green with it).
- A foot inside a form that is not the dialog's whole content, as in the Accounts dialog (G3), stays out of sight at the top of the scroll even with the rule (`accountsDoneWholeAtTop: false`). Where that form draws no box of its own (`display: contents`), its foot is whole at the top.

**G2. Where the producer stands** (read). `apps/desktop/src/renderer/index.html` styles every dialog by the rules that open with `dialog` and `dialog .row.end`, and these leave the foot in the dialog's flow. Four rules make the foot stick for one dialog each: `#app-settings-form > .row.end`, `#records-dialog .row.end`, `#adoptions-dialog .row.end` and `#release-dialog .row.end`. The Machine dialog, `#machine-dialog`, has none. The producer stands in the repository, and it is what the issue asks to change, since the issue asks for the layout of every dialog. So the frame changes the dialogs' layout, and no row of `plan.md` *Alternatives considered* or of `frame/questions.md` offers the Machine dialog's fix alone as a narrowing.

**G3. The dialogs of the window, and the forms of their feet** (executed: `grep -c '<dialog' apps/desktop/src/renderer/index.html` printed 27, and `grep -rn 'createElement("dialog")' apps/desktop/src` printed nothing; the markup read). Every dialog of the window stands in `index.html`, and none is made in code. Their feet stand in four forms:
- a `div` of the classes `row end` that is the last child of a `form` that is the dialog's only child: every dialog not named below;
- such a `div` that is the dialog's own last child: `#update-dialog` and `#hidden-dialog`;
- a `div` of the class `row` alone that is the dialog's own last child, styled by a rule of its own, `#close-pane-dialog .row, #discard-edit-dialog .row`: `#close-pane-dialog` and `#discard-edit-dialog`;
- `#accounts-dialog`: its form "Add an account" is its last child, and its list of accounts and its sign-in section stand above that form, outside it. The sign-in section holds a `row end` of its own, "Close the sign-in", which is a part of the section and no foot of the dialog.

**G4. What else reads a dialog's foot** (executed: the search of G7, and `git grep -n "row.end\|accounts-form" -- apps/desktop/test`). `apps/desktop/test/update-app.test.ts` reads `#update-dialog .row.end button.primary`. `apps/desktop/test/theme-controls.test.ts` reads `#accounts-form input`. `apps/desktop/test/settings-budgets.test.ts`, in its case opening "scrolls the dialog, which stands taller than the window", holds the Settings dialog's buttons inside the dialog at the top and at the end of its scroll, with its budgets drawn from the daemon's `budgets.json`. Its comment says no press of those buttons scrolls first. Each holds as it stands once *Scope* item 1 is built.

**G5. The test that hides the defect** (read). `apps/desktop/test/machine-dialog.test.ts` presses Save through one helper of its own, which first scrolls Save into sight with `scrollIntoView({ block: "nearest" })`, and its comment says why. `apps/desktop/test/built-app.ts` *click* presses the middle of the element once it stands in the page there, and sends again a press that lands on another element. So at the base, a press of a Save the dialog's edge cuts, sent with no scroll, lands on no Save, and the case's wait for the dialog to close fails. That is the red that *Scope* item 5's case is shown against.

**G6. The window's size** (read). `apps/desktop/src/main/main.ts` *createWindow* sets the window's least size to the least width of `apps/desktop/src/main/window-size.ts` and a least height of 0, so the app allows any height the system allows. The suite's built app starts at `WINDOW_SIZE`, 1440 by 900, and `apps/desktop/test/built-app.ts` checks that size at the start. `apps/desktop/test/pane-tabs.test.ts` resizes the window with `evaluateMain` and `setSize`, and sets it back.

**G7. The places that state, cite or read what the work changes** (executed: `git grep --no-color -n -P '<the pattern of plan.md phase 1>' 77ade5581 -- docs apps/desktop ':!agentory/threads/1797457414-dialog-taller-than-window'`). It printed 13 lines, and each is accounted for:
- `apps/desktop/src/renderer/index.html`: the four rules of G2 and the rule of the close-pane and discard-edit dialogs' row (*Scope* item 1, `## Removes`).
- `apps/desktop/test/machine-dialog.test.ts`: the scroll before Save (*Scope* item 5, `## Removes`).
- `apps/desktop/test/screenshots-held.ts` and `apps/desktop/test/screenshots-views.ts`: three scrolls of a dialog's Cancel into sight before its press (*Scope* item 7, phase 2). `frame/keep-1.txt` holds them for phase 1's search.
- `docs/design.md` and `docs/design.ko.md`: the rows "The Settings dialog" and "The dialog of a repository's shared workflows" (`## Rule changes`).

The comments of `index.html` that state a foot's behaviour, over the Settings rule, the records rule and the adoptions dialog's rule, hold none of the pattern's words, and *Scope* item 1 names them.

**G8. The screenshot scene's scrolls inside a dialog** (executed: `grep -n 'scrollIntoView\|scrollTop' apps/desktop/test/screenshots*.ts`, and the lines inside a dialog read). The scene scrolls a dialog in these places:
- `screenshots-held.ts`: the view `machine-hold` (the row "Hold runs at usage", `block: "end"`) and its leave (Cancel, `block: "nearest"`);
- `screenshots-views.ts`: the view `accounts-added` (the last account, `block: "end"`), the view `machine` (`scrollTop = 0`), the view `app-settings` (the budgets, `block: "start"`), and the leaves `dialog` and `machine` (Cancel, `block: "nearest"`);
- `screenshots-release.ts` (the head, `block: "start"`) and `screenshots-adoptions.ts` (four parts, `block: "start"`).

A part scrolled to the dialog's lower edge with `block: "end"` stands under a foot that sticks there. A scroll of a Cancel that the foot already holds in sight does nothing.

## Scope

In:

1. **One rule for the foot of every dialog**, in the dialog rules of `apps/desktop/src/renderer/index.html`. The foot of H1 stays at the dialog's lower edge on the dialog's ground (`--ground-raised`), with room above its buttons, at any scroll, as S1, S2 and S3 state. It replaces the four rules of G2 and the rule of the close-pane and discard-edit dialogs' row (`## Removes`). The comments over the Settings rule, the records rule and the adoptions dialog's rule state no foot's behaviour after the change, and the comment over the dialog rules names the foot's rule once. The dialog's scroll keeps the foot's height as padding (`scroll-padding-bottom` of the rule `dialog`), so a field that the keyboard's focus moves to under the foot scrolls into sight above it. The function `refusalsInSight` of `apps/desktop/src/renderer/dialog.ts`, which the page's start in `apps/desktop/src/renderer/renderer.ts` calls once, watches the words of each refusal of a dialog (`dialog [role="alert"]`) and brings a refusal into sight with `scrollIntoView({ block: "nearest" })` where the refusal takes words it did not hold, or where it is the own refusal of a dialog's form, the last `[role="alert"]` of the form, and the listeners of a press that submits that form write words into it while they run; every other write of the words a refusal already holds moves no scroll, a draw the press runs into another refusal of the dialog, a draw the window held while the mouse was down and a write after a press that left the refusal as it stood among them, as the sentence the `to` operations of `## Rule changes` add to the row "A dialog" states.
2. **Every dialog ends in its foot, as H1 states.** The close-pane and discard-edit dialogs' rows become feet. The Accounts dialog's foot, "Use an existing folder…", "Add an account" and "Done", stands where the dialog's scroll holds it whole (G1, G3). The sign-in section's "Close the sign-in" stays a row of its section, in the dialog's flow.
3. **The results S1 to S4** of *User scenarios & acceptance*.
4. **The rule stands once in the documents**: phase 1 writes the operations of `## Rule changes` into `docs/design.md` and `docs/design.ko.md`.
5. **`apps/desktop/test/machine-dialog.test.ts` presses Save with no scroll first.** Once the fix stands, the file's helper that saves presses Save as a person does, with no scroll before the press, and its comment on the scroll goes. A case of the file first holds that the dialog is taller than its box in the window the case runs in, then presses Save with no scroll, and holds that the daemon kept the cap and the dialog closed (S1). That case fails at the base (G5). Each other case of the file that saves goes through the same helper, so it presses with no scroll too.
6. **A built-app case holds S2 for every `<dialog>` of the page.** It lists the dialogs from the page itself, so it holds a dialog added later with no edit of the case, and it fails for a dialog whose foot does not stand as H1 states.
7. **The screenshot scene stops scrolling to a foot**, in phase 2. Each scroll of G8 that brought a Cancel into sight before its press goes, with its comment. Each scroll of G8 that aligned a part to a dialog's lower edge shows that part whole above the foot. The views whose drawing the change moved carry their shots (S5).

The change is the window's page and its cases alone. No message, file or behaviour of the daemon changes, so a window and a daemon of another build meet as before, and nothing runs at once, is interrupted or is migrated.

Out:

- **The usage panel** (`#usage-panel`). It is a panel opened over the usage meter, with no foot of buttons, and it scrolls whole inside `max-height: calc(100vh - 2 * var(--space-6))`, so it never stands taller than the window.
- **A window shorter than the foot itself.** The app sets no least height (G6). Where the dialog's box is shorter than its foot, no layout keeps the buttons whole, and this work promises nothing there. A least height for the window is a follow-up draft, named in *What the daemon could do beyond the issue*.
- **The menus, the dialogs' widths and the find bar**, which the issue does not name.
- **The Settings dialog's case of G4** stays, as `plan.md` *Alternatives considered* decides.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Save of the Machine dialog with no scroll | Given the built app, its window at least as wide as the least width the app allows, and a page shorter than the Machine dialog that holds the row "Hold runs at usage" and the heavy commands, so the dialog scrolls. When a person opens the dialog by its button, types a cap and presses Save with no scroll first, then the daemon keeps the cap and the dialog closes. | `apps/desktop/test/machine-dialog.test.ts` (*Scope* item 5) |
| S2 Every dialog's foot at any scroll | Given each `<dialog>` of the window's page open in a window of the least width and of a height shorter than the dialog, so the dialog scrolls. Then at the top of its scroll and at its end, each shown button of its foot stands whole inside the dialog's box and inside the window, and the foot's ground is the dialog's ground. At the end of the scroll the dialog's last part above the foot stands whole above the foot's buttons. | the case of *Scope* item 6 |
| S3 A dialog that fits the window | Given a dialog no taller than its box in the window. Then its foot stands at its lower edge in the one form of the row "A dialog" of `docs/design.md`: the buttons at its right with the main one last, and room above them on the dialog's ground. Every dialog takes the form that the four dialogs of G2 draw today. | the shots of phase 2, read by the round against `docs/design.md` *Components and their states* |
| S4 The rule stands once | `docs/design.md` and `docs/design.ko.md` state the foot's rule in the row "A dialog" alone, and no row of another dialog states it again. | phase 1's search in `plan.md` *Phases*; `node scripts/documents-check.mjs` |
| S5 The screenshots | The pull request carries a shot of each view whose drawing the change moved, in Night watch's dark and light appearances. The view `machine-hold` shows the row "Hold runs at usage" whole above the foot. | phase 2's screenshot run, read by the round |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | Each `<dialog>` of `apps/desktop/src/renderer/index.html` ends in its foot: an element of the classes `row end` that is the dialog's last child, or the last child of a `form` that is the dialog's last child, and that holds each button of the dialog's foot. The foot's rule of *Scope* item 1 selects the foot by that place alone, so a `row end` elsewhere in a dialog, as the Accounts dialog's "Close the sign-in", is no foot and stays in the flow. | the case of *Scope* item 6; `apps/desktop/test/update-app.test.ts`; phase 2's scene, which presses each foot's buttons with no scroll; a later work item that adds a dialog or a part above a dialog's foot, through the row "A dialog" of `docs/design.md` |

## Rule changes

- change
  file: docs/design.md
  section: Components and their states
  from: its buttons stand at its right foot with the main one last.
  to: its buttons stand at its right foot with the main one last. The foot is a row on the dialog's own ground, with room above the buttons. Where the dialog is taller than the window, the rest of the dialog scrolls behind its foot, the buttons stay whole at the window's foot at any scroll, and at the end of the scroll the dialog's last line stands above them. A field the keyboard's focus moves to, and a refusal the dialog shows, come into sight above the foot where the dialog stands scrolled away from them.
- change
  file: docs/design.md
  section: Components and their states
  from: The foot stays at the dialog's bottom while what is above it scrolls. It holds
  to: Its foot holds
- remove
  file: docs/design.md
  section: Components and their states
  from: Where the dialog is taller than the window, it scrolls, and its buttons stay at the window's foot on the dialog's ground, so "Save" and "Cancel" are in reach at any scroll.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 단추는 오른쪽 아래에 있고 주 단추가 마지막입니다.
  to: 단추는 오른쪽 아래에 있고 주 단추가 마지막입니다. 발은 대화 상자 자신의 바탕 위에 놓인 줄이고, 단추 위에 여백을 둡니다. 대화 상자가 창보다 크면 대화 상자의 나머지가 발 뒤로 스크롤되고, 단추는 어느 스크롤에서도 창의 아래쪽에 온전히 머물며, 스크롤의 끝에서는 대화 상자의 마지막 줄이 단추 위에 섭니다. 키보드 초점이 옮겨 간 필드와 대화 상자가 보여 주는 거절은, 대화 상자가 그것에서 벗어난 곳에 스크롤되어 있으면 발 위로 들어와 보입니다.
- remove
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 발은 그 위의 것이 스크롤되는 동안에도 대화 상자의 아래에 머뭅니다.
- remove
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 대화 상자가 창보다 크면 대화 상자가 스크롤되고, 단추들은 대화 상자의 바탕 위에서 창의 아래쪽에 머물러 어느 위치로 스크롤해도 "Save"와 "Cancel"에 손이 닿습니다.

## Removes

A unit of `index.html` here is a rule of its style, written `path#<selector>`: the path, then `#`, then the rule's selector as the file writes it.

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The Settings dialog's own foot rule | `apps/desktop/src/renderer/index.html##app-settings-form > .row.end` | The foot's rule of *Scope* item 1. |
| The records dialog's own foot rule | `apps/desktop/src/renderer/index.html##records-dialog .row.end` | The foot's rule of *Scope* item 1. |
| The adoptions dialog's own foot rule | `apps/desktop/src/renderer/index.html##adoptions-dialog .row.end` | The foot's rule of *Scope* item 1. |
| The release dialog's own foot rule | `apps/desktop/src/renderer/index.html##release-dialog .row.end` | The foot's rule of *Scope* item 1. |
| The close-pane and discard-edit dialogs' row rule | `apps/desktop/src/renderer/index.html##close-pane-dialog .row, #discard-edit-dialog .row` | The rule of `dialog .row.end` and the foot's rule of *Scope* item 1, once those rows are feet (*Scope* item 2). |
| The scroll of Save into sight before its press | `apps/desktop/test/machine-dialog.test.ts#save` | It held no behaviour: it hid the cut Save from the file's cases. The press with no scroll holds S1 (*Scope* item 5). |
| The scroll of Cancel into sight before a leave's press, in phase 2 | `apps/desktop/test/screenshots-held.ts#leave.machine-hold`, `apps/desktop/test/screenshots-views.ts#leave.machine`, `apps/desktop/test/screenshots-views.ts#leave.dialog` | It holds no behaviour once the foot stays in sight, and the press stays (*Scope* item 7). |

## What the daemon could do beyond the issue

The daemon is not on this path: the window's page alone draws the foot, and no message carries a dialog's height. Two things near it are outside the issue's scope, and each is a follow-up draft:

- **A case that scrolls a control into sight right before it presses it can hide a cut control**, as `machine-dialog.test.ts` hid this one. `apps/desktop/scripts/case-candidates.mjs`, whose lines the proofer reads for each changed case, could print such a case as a candidate. The daemon hands those lines to the review stage once #1178 lands.
- **The window has no least height** (G6). A least height at which each screen and each dialog's foot fits would make "the smallest size the app allows" a size the suite can hold.

Framed 2026-12-17 by framer, before the build.
