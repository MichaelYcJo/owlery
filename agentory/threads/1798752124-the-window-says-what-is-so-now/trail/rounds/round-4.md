# Review round 4: 1798752124-the-window-says-what-is-so-now

```aicd
target: 5488f42de, fixes 2c0b946e7..5488f42de
```

A verifying round over the merge of the base, 5488f42de, which took release 0.24.0 in. The branch's own commits in the range change the work item's records alone. Round 3 left no finding, so no close is answered here.

## Findings

None.

## Confirmations

What matched: nothing the base had in `connection.ts` is lost. The base had moved the old function there from `renderer.ts` and changed its one parameter, the handler of a message, and no act. Each act of it stands at the target:

- the load's ask for the daemon, the sentence where that failed, the `hello` at the opening and each message's way to `onMessage` in `apps/desktop/src/renderer/connect.ts#connect`
- the cleared status line, which the look clears at `ready` and not at the opening
- the words "Reconnecting to the daemon…", the cut proposal of the dialog "Open a release" and the load a second later in `connect.ts#loadsAtClose`, for both ways of connecting
- the notice of a daemon of another build and the window's socket in the `reached` that `renderer.ts` hands it

What the base's text said and the target does not is that the sentence of a failed start stays until the person starts the app again, which this work made false.

What matched: nothing stands on the deleted file. `git grep` for `connection.ts`, `./connection` and `renderer/connection` over the whole tree prints the importers of `apps/desktop/src/renderer/view/connection.ts` alone, which is another module and stands. No script, workflow, check line or document names the deleted one. The head of `renderer.ts` names `./connect` and `./board`, and no longer counts the screens. `tsc --noEmit` ends with 0.

What matched: what the base added holds on a page that connects late, or loads again. One connection is handed to the window in each page's life, by `reached`, before its `ready` is taken, so no state of the board, of a dialog or of a report passes from one connection to the next.

- The board and its record's dialog: each of their asks follows an opening of the board, and `renderer.ts#openScreen` opens none before `ready`. Run: a press on "Board" while the page looked sent nothing and showed nothing, and after the late `ready` the board asked for the milestones and showed what it was told.
- The decisions reported as read: `decisions-in-sight.ts#report` asks `connected()`, which holds once `reached` was called, and the reads outlive the load in the page's session storage. Run: a report the old daemon never got reached the new one right after the page's `hello`, and the merge that waited for it followed.
- The look a person leaves with: a window that left the front while the page looked sent nothing and threw nothing.
- The notices: `ready` takes what was told before it raises any, the late one as any other, and a click on one waits for `held.ready`.
- The dialogs' refusals at their foot, and the words of a wait: each such dialog opens from lists the page has only after `ready`. The maps of `dialog.ts` go with the page at its load.

What matched: both editions of `docs/architecture.md` differ from the base's in this work's own places alone, the paragraph on the look with its check line and the sentence of "One daemon holds a run folder", and each edition says the same. In `docs/architecture.md`, `docs/product.md` and `docs/design.md` the sentences that a search for a connection, a reconnect, a load or a reload of the window, a `hello` and a window that stays open printed were read against the merged code, the base's new ones on the board among them. The search is a sample: a sentence on the connection in other words escapes it. None of those read is made false by this work, and none of the base's makes one of this work's false.

What matched: the seam the resolution touches is the wiring of `connect` in `renderer.ts`. It is, line for line, the wiring rounds 1 to 3 read, and the probe ran it on the real path, so no break was repeated.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/renderer/renderer.ts` is the window's root: the screen in front, the keys, the table of handlers and the wiring of the parts, and the 18 lines it grew by are the wiring of the connection, whose logic stands in `connect.ts`.

Cases that drive another program: `none`

## Nits

| What differs | Location |
|---|---|
| The first row names `renderer.ts#connect` as what goes. The base moved that function to a file of its own meanwhile, so the pull request's diff removes `connection.ts`, and the row is copied into the pull request's body. In its place: "`apps/desktop/src/renderer/connection.ts#connect`, where release 0.24.0 had moved it from `apps/desktop/src/renderer/renderer.ts`". *Scope* 2 and the first row of R1 state the tree the framer read and can stand | `agentory/threads/1798752124-the-window-says-what-is-so-now/frame/design.md` *Removes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the repository-wide lint over the merged tree. The recorded run stands at e89b6da07, before the merge | `agentory/threads/1798752124-the-window-says-what-is-so-now/trail/gate.md` | the broad run |

## Probes

Each ran in a clone of the target in the round's scratch folder, in `apps/desktop`. The probe's files stay there.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/test_tmp_late.test.ts`, the scene of `test/heavy-decision-view.test.ts` with a preload that stops the next daemon by SIGSTOP right before it names its address. The page's report of a read decision is lost, the daemon is killed, and the page loads again and fails to start one. There the case presses "Board" and ⌘N and takes the window from the front, and then sends SIGCONT | passed, in 20.7 s. While the page looked: no screen, nothing sent, no error, no merge, and the report kept. After SIGCONT: one `hello`, then `decisionsRead`, the merge, and nothing kept any more. The board then opened, asked for the milestones, and said that they could not be read, since the scene's stand-in for `gh` knows no such call. No error was thrown, and the daemon was the one that had been held |
| `node node_modules/typescript/bin/tsc --noEmit` over the target | exit 0 |
