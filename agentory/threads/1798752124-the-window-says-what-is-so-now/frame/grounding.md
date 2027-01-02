# Grounding: the window says what is so now

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the item "A person stops the daemon from the app's menu" | The app stops no daemon but on a person's word or where another build's runs nothing. So the look of *Scope* 2 goes by a channel of its own that can do neither |
| `docs/architecture.md` *Overall layout*, the item "Each subject of the code stands in a module of its own", and the item on 1,000 lines a file | The connection, the look and the columns each get a module. `apps/desktop/src/renderer/renderer.ts` stands under the limit by few lines, so the connection leaves it |
| `docs/architecture.md` *Screen framework: Electron*, the paragraph "A press in the window outlasts the lists the daemon sends" | *Scope* 6 to 9 widen its rule and take the exceptions it names out |
| `docs/architecture.md` *Screen framework: Electron*, the paragraph "The keyboard outlasts a draw of the lists" | A new control of the view carries an address, so the keyboard stays on "Work" or "Details" over a draw |
| `docs/architecture.md` *Memory design*, "Owlery spends as little memory as it can, and a feature costs nothing while nobody uses it" | A view reads its records only while it is in front, and at a head the lists name. No message is added and no timer reads git |
| `docs/design.md` *The layout's measures*, the paragraph on the least width | It gives the 486 pixels the work column needs, and it is the text the narrow page rewrites |
| `docs/testing.md` *The runs of a work item* | A phase runs the built-app files it changed or whose views it changed, and the broad gate runs the rest |

## Facts

The tree is the design's commit unless a row says otherwise. A row with no label was read.

**What produces each symptom**

- **#2192.** The page asks the main process for the daemon once at its load. A refused ask shows its sentence and opens no connection, so no answer can come by itself. The window has to ask again.
- **#2192, the second case.** A complete quit refuses a load's ask while it runs. Its own answer goes to the page that asked for the quit, which has gone by then.
- **The load's ask cannot be asked again as it is.** It can stop a daemon of another build that runs nothing, and it starts one where none answers. `apps/desktop/src/main/daemon-files.ts` and `apps/desktop/src/main/daemon-control.ts`.
- **A `hello` is dear.** The daemon reads git and GitHub again at each, as the paragraph on the refresh button in `docs/architecture.md` *Screen framework: Electron* says.
- **#2193 and #2203 are one cause: a view keeps what it read of a work item's committed records and asks again at a key that leaves the branch's head out.** The sheet's key holds the inspection, the counts of the records and the chain. A finding in the Changes tab has no key: it keeps what the sheet held at the press.
- **The lists say already that the head moved.** The daemon reads each branch every 3 seconds while a window is connected, and sends the lists where a head moved. The head stands in the work item's own field, absent from an earlier build.
- **The issue's words on leaving the tab.** #2193 says that the finding also reads as open after the person leaves the tab and comes back. In the tree the tab lets the finding go as another tab comes in front, so that way does not give the harm. "Refresh" and a tab left open do.
- **#2196 and #2117 are one cause: an answer acts on what stands open now, and not on what asked.** The form keeps one request, which neither its close nor its next opening lets go. The Accounts dialog clears its two row states at any answer.
- **#2116.** What is drawn at once stands in `apps/desktop/src/renderer/answers.ts`, and the draws of the app's own process and of the page's timers go through no hold. For Space, the build of #2072 left the key out of the hold's idea of a press.
- **#2216.** The right column has one width, 488 pixels, and the sidebar one, 256. They are 744 together, so in a page of 720 the work column has no width and the right column passes the edge by 24. (executed: Electron 45.3.3 drew `index.html` and `themes.css` of `origin/feat/724-the-window-draws-the-path-of-each-work-item`, read 2027-01-01, in a hidden window at nine widths with the view's parts shown and no script)

**What the probes gave**

- **The list screens have the same cause.** The list has one width, 404 pixels. In a page of 720 the preview has 60 pixels, and in one of 615 the list itself passes the edge. (executed, the same run)
- **"Zoom In" has no step at 200 %.** Its steps on a page of 1,440 give 1,315, 1,200, 1,095, 1,000, 913, 833, 760 and 694 pixels, and the eighth is 207 %. (executed: the menu's own `zoomIn` role pressed nine times in that window) The step nearest 200 % on a window of 1,230 points gives 593 pixels.
- **A box that scrolls sideways reaches each part below 593 pixels.** With the column kept at 337 pixels and a scroll bar the page styles, the box at 494 is 238 wide, scrolls the 99 that are left and draws its bar at rest. At 300 the page, kept at 494, scrolls its own 210 to the end. At 593 neither has a bar. (executed: the same Electron and the same two files, in a hidden window at the three widths)
- **The page can wait for a held process with one connection.** A page's `WebSocket` to a process stopped by `SIGSTOP` neither failed nor opened for the 20 seconds it was held, and opened 165 ms after `SIGCONT`. One to a port nobody listens on closed in 7 ms. (executed: Electron 45.3.3 and a script of Node that answers the handshake, in the scratch folder)

**Every other place of a shared cause, and the method**

- **Answers that act on what stands open.** Method: each handler of the table in `apps/desktop/src/renderer/renderer.ts` that is given an answer, `done` or `error`, which the type of the table lists whole, with each use of `window.owlery` whose answer comes later, was read for whether it knows the opening that asked. The form, its "Browse…" and the Accounts dialog do not. The dialogs that ask through `apps/desktop/src/renderer/dialog.ts` do, since an opening there lets go of the requests before it. So do the carry, the answer of a row, the settle, the draft's dialog and the renames, each by what it was opened on. A late refusal of the app's settings is shown in a later opening of them, and takes away nothing that was typed.
- **Refusals lost at a close.** Method: the same handlers, read for whether they ask the dialog's own `open`. The five that #2116 names do not all ask it.
- **Views that keep what they read.** Method: `git grep -n -o -E 'type: "(read|plan|list|draft|compose)[A-Za-z]*"' -- apps/desktop/src/renderer` lists each read the window sends, and each was read for what sends it again. The path strip of #724, the line comments, the pull request's comments, the Changes and Files tabs, the gate's output and a check's output each have a key or a message that moves. The plans of the dialogs are read at each opening and again after a refusal, and the daemon refuses a press on one that no longer holds. The dialogs of shared workflows, of the conversations and of a release's milestones read at each opening, and #2116's rule on presses is all this work changes there. The sheet, the finding and the figures of the heavy commands are the three left.
- **Timers that draw.** Method: `git grep -n -E 'setTimeout\(|after\([A-Z]' -- apps/desktop/src/renderer`. Those a pause in the typing arms are the form's plan, the field "Issue", the rename dialog, the records place, the dialog "Open a release" and the Files tab's draft, and the last goes through a hold already.
- **Columns of one width.** Method: `git grep -n -E 'facts-width|list-width|sidebar-width' -- apps/desktop/src/renderer`. The view and the list screens are the places. A dialog takes the page's width where that is less than its own.

**Structural assumptions of the plan**

- **#2072 left one place that takes every answer**, `apps/desktop/src/renderer/answers.ts`, so *Scope* 6 to 9 add to it and build none anew. It merged as #2124.
- **#724's branches bring the path strip, a key that holds the head, and a sheet that reads the texts of its open records again as it reads its records again.** So *Scope* 3 gives the sheet the key's head and reads no text by a way of its own. Read on `origin/feat/724-the-window-draws-the-path-of-each-work-item` on 2027-01-01.
- **#724's `apps/desktop/src/renderer/column-place.ts` holds the right column still over a late answer of the strip.** It works on that column's own scroll, which stays the column's own in *Scope* 5.
- **The window reads a decision that is costly to undo as read only where a pointer would reach its lines.** So a column that is not in front reads nothing, with nothing added for it.
- **An open menu of a tab, a pane or a line stays open under a draw**, since it stands apart from what is drawn and acts by the ids of what it was opened on. So H2 waits for a menu of a field alone.
- **`apps/desktop/src/renderer/renderer.ts` has 981 lines, and 986 with #724.** The connection's leave makes the room of phases 2, 6 and 7.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The page asks the load's own channel again on a timer | A daemon of another build that comes free and runs nothing is stopped, or a second one is started beside one that is slow | The issue asks for a look that stops nothing and starts none |
| The main process says a `hello` on a timer until one is answered | Each has the daemon read git and GitHub again as it comes free, on a machine that is loaded | One connection waits as long as it takes |
| The main process tells the page once the daemon answers | The main process has to look on a timer itself, for a page that may be gone | The page knows best that it waits, and stops with its load |
| The page loads again every few seconds | What a person has open goes at each load, and the sentence flickers | The page can connect as it stands |
| Only the two issues' lines are mended: the form lets its request go at an opening | The base's sentence of the first creation is lost, and a refused first creation is said nowhere | A creation that keeps its own opening says both |
| The late work item's view comes in front behind the open form | The person closes the form and stands in another view than they left | The issue asks for the status line |
| A message of the daemon that says a record changed | Each client is told of each change, and a view has to be told apart from the lists | The lists carry the head already |
| The sheet and the finding read their records on a timer | Git is read while nothing changed | The same |
| A finding is read again only at "Refresh" | The tab goes on saying that a finding is open to a person who sees no reason to press | The issue asks for the newer state |
| The fix of #2216 alone: at 200 % the right column scrolls sideways | macOS draws no scroll bar at rest, and with one the page draws, a line is still read in two moves | The producer is the columns' fixed widths, and they change |
| The right column under the work column | A page of 720 is 450 high at 200 %. The panes keep a few lines, and the wheel over a pane scrolls the pane and not the page | One column at a time gives each the whole height |
| The right column as one more tab of the work column | At 1,230 pixels and wider it is no tab, so the strip has another order in a narrow page, and a pane and the decisions are never told apart | A control of its own stands only where one column does |
| The sidebar gives way before the right column | The way to every other work item goes first | The right column has room to give, and the sidebar has none |
| Below 593 pixels the sidebar gives way behind a control | Each part has to be drawn for about 240 pixels as well, and the way to every other work item goes | A scroll bar in sight costs one rule |
| The load after a closed connection comes at its second whatever is held, or waits only for a press on an act that needs no daemon | The click of a "Cancel" is lost, or a list of acts gets old with the next button | The load waits as any draw does, and shows an act that reached nobody as not done |
| The least width of the window grows | A person at 200 % gets a window past their screen | The page's width is what is short |
| Each at-once handler and each timer is mended by itself | The next one draws under a press again | One rule at H2 has each of them wait |
| `frontDraws` stays beside `draws` | With the wait for a menu the two differ in nothing | One hold |
| A press by Space is left as it is | The issue's third item stays open | The hold is one place, so the key is one more start and end of it |
| The dialogs keep their own holds | A reader of the next dialog finds two ways and copies the wrong one | The issue asks for it |
