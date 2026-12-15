# Review round 2: 1797234241-nothing-shows-at-a-glance-which-account-has-room

```iadd
target: 8a3af1404, fixes f21eb85de..8a3af1404
```

This round verifies fix pass 1. It reviews the change from `f21eb85de` to `8a3af1404`, against issue #73, the frame and round 1. The range holds no merge of the base. Round 1's coordinates were carried: where the panel is drawn (`usage.ts#drawPanel`, `#drawUsage`), the hold (`press.ts`), and the root's handlers in `renderer.ts`. Every verdict below was reached again at this target. The fix pass's `agentic red` and `agentic mutate` claims were read as claims. The round ran again finding 2's `evidence: executed` line, and ran a probe of a seam the fix moved: the draw that follows a move of the pane in front.

## Findings

### 1. A press in a pane's terminal now leaves the meter on the account of the pane that was in front until the button is released

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/usage.ts:234-237`, `apps/desktop/src/renderer/screens.ts:80`, `apps/desktop/test/usage-panel.test.ts`
evidence: executed `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_meter_press.test.ts` in `apps/desktop` at `8a3af1404`, exit 1, the meter's title read during the press "Usage of Home: 5-hour limit, 73% used, as of 20 min ago" with Work's pane in front; the same probe with `usage.ts:237` set back to `whenFrontMoves(drawUsage);`, exit 0; read `apps/desktop/node_modules/@xterm/xterm/src/browser/CoreBrowserTerminal.ts:779-781`, `apps/desktop/src/renderer/stage.ts:104-110`, `apps/desktop/src/renderer/work-item-view.ts:221-225`, `apps/desktop/src/renderer/press.ts:58-66`, `apps/desktop/src/renderer/renderer.ts:336-345`, `docs/architecture.md:653`; executed `git grep -n -F "hold" -- apps/desktop/src/renderer/usage.ts apps/desktop/src/renderer/screens.ts`
regression: round-1#1
```

Why it matters: the unit is `usage.ts#initUsage`. To close round 1's finding 1, the fix pass changed it to hand `screens.ts` the draw `() => draws.draw(drawUsage)`. Now every move of the pane in front goes through the hold, including a move that the person's own press makes. Side by side, a press of the main button on the terminal of the pane that is not in front sets the hold first, through the window's capture listener (`press.ts`, `holdDraws`). Then xterm's `mousedown` handler focuses the terminal (`CoreBrowserTerminal.ts:779-781`). The screen's `focusin` handler (`stage.ts:104-110`) calls `showView`, and `showView` calls `setFront(target)` (`work-item-view.ts:221-225`). The hold keeps the meter's draw until the release (`press.ts:58-66`). The tabs show the new pane in front at once, but the meter keeps the account of the pane that was in front before. It stays wrong while the person holds the button down, for example while dragging to select text in the terminal they just pressed. The probe showed this. With Work's pane in front during the press, the meter read "Usage of Home". With `whenFrontMoves(drawUsage)`, as it stood at `f21eb85de`, the same probe passed.

This breaks `docs/architecture.md:653`, the clause whose list this same fix edited: "A draw the person's own act asks for, such as the view a click opens, is drawn at once." The root's own comment on `drawLists` (`renderer.ts:336-345`) says the same: "A draw the person's own act asks for ... does not go through it." The close of round 1's finding 1 claimed "A move of the front a person's act makes runs where no press is held, so the hold draws it at once". `stage.ts:104-110` makes such a move during a press. The other callers of `setFront` and `putInFront` were listed with `git grep -n "setFront(\|putInFront(" -- apps/desktop/src/renderer` and each was read for the event that reaches it. The tab labels, the menu of tabs, the places' tabs, `openChanges`, `openFinding`, `openFile`, `pickPlace`, `enterView` and `leaveView` run from a `click`, which comes after the release. So the `focusin` path is the one person-made move during a press: a press in a pane's terminal or in its find bar. The frame sets the timing nowhere. `frame/plan.md` *Alternatives considered* row 11 leaves the redraws to the build, and S2 says only that the meter shows the account of the pane brought to the front. So the ground is the policy clause, and the fix pass made the unit.

No case brings a pane in front with a press held. The cases of S2 press tab labels with whole clicks. The fix owes such a case in `apps/desktop/test/usage-panel.test.ts`.

The draw only needs the hold where the panel is open. A press outside the panel closes it at `pointerdown`, before the focus moves, because the hold's listener is on `window` and `usage.ts#onPress` is on `document`, both in the capture phase. A press inside the panel moves nothing in front until its `click`. So with the panel open, a move during a press comes from the daemon's `inbox` alone, which is the case round 1's fix is for. With the panel closed, `drawUsage` sets only the meter's attributes and replaces no button. The fix changes only how the front move's draw is chosen. It keeps the hold for the open panel, which the fix pass's case opening "holds the drawing of the open panel while a press on it lasts where the daemon closes the pane in front" holds. The search for "hold" printed the docstring at `usage.ts:234` and the comment at `screens.ts:80`, and the snippet rewrites both. The search is a sample: a sentence that states the same fact in other words escapes it.

```ts
// apps/desktop/src/renderer/usage.ts, at initUsage
/** Wires the meter, the panel and its last item, and has the meter follow the pane and the place in front. `open` opens a work item's view. `draws` is the root's hold on the window's draws. A move of the pane in front while the panel is open draws through it: the daemon's `inbox` moves it where it closed the pane in front, and a press held in the open panel then keeps its click (./press). A move while the panel is closed draws the meter at once, which replaces no button: a person's press in a pane puts that pane in front before its release, and a press outside the panel has closed the panel at its `pointerdown`. */
export function initUsage(open: (workItemId: number) => void, draws: Pick<DrawHold, "draw">): void {
  openView = open;
  whenFrontMoves(() => (panel.hidden ? drawUsage() : draws.draw(drawUsage)));
```

```ts
// apps/desktop/src/renderer/screens.ts:80
// What draws again what follows the pane in front, which ./usage hands this module (`whenFrontMoves`): the usage meter, drawn at once, and its open panel, drawn through the root's hold on the window's draws.
```

```ts
// apps/desktop/test/usage-panel.test.ts, in the case opening "shows the room of the account the pane in front names",
// after `await app.click("#tabs .tab:nth-child(2) .label"); await meterOf("Home");` and before `await app.click("#nav-inbox");`.
// Precondition: Alpha's view with Home's pane in front and the first pane, under the default Work, beside it. The last two
// lines put Home's pane back in front, which the next case's `meterOf("Home")` reads.
await app.click("#side-by-side");
await app.until(`document.getElementById("stage").dataset.tiles === "2"`, "two panes side by side");
await app.until(`(() => { const tile = document.querySelector('#stage .pane[data-tile="1"]:not([hidden])'); return tile.querySelector(".xterm-screen").getBoundingClientRect().right <= tile.getBoundingClientRect().right; })()`, "the first pane's screen within its tile");
const at = await app.evaluate<{ x: number; y: number }>(`(() => { const box = document.querySelector('#stage .pane[data-tile="1"]:not([hidden]) .xterm-screen').getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
// The press and its release are sent apart: the fact is what the meter says while the button is down, after the press put Work's pane in front.
await app.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", buttons: 1, clickCount: 1 });
await app.until(`document.querySelector("#tabs .tab.active .account") === null`, "the first pane in front during the press");
const duringPress = await meter();
await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", buttons: 0, clickCount: 1 });
expect(duringPress.title).toMatch(/^Usage of Work:/);
await app.click("#side-by-side");
await app.until(`document.getElementById("stage").dataset.tiles === "1"`, "one pane on the stage");
await app.click("#tabs .tab:nth-child(2) .label");
await meterOf("Home");
```

```iadd
verdict: fixed 638cb49aa
answer: `usage.ts#initUsage` now hands `screens.ts` the draw `drawUsage(false); if (!panel.hidden) draws.draw(drawUsage);`, and `drawUsage` takes `withPanel`, true by default, which `false` leaves the panel undrawn. So a move of the pane or the place in front draws the meter at once, whoever made the move and whether or not a press is held, and only the open panel waits for the release. The round's paste-ready fix, `panel.hidden ? drawUsage() : draws.draw(drawUsage)`, was read and not applied, because it leaves the meter held wherever the panel is open during a press. Two moves do that. One is the daemon's `inbox` that closes the pane in front: the meter keeps the closed pane's account until the release. The other is a person's keyboard act while a press is held in the panel, such as Tab and Enter on a pane's tab, which breaks the same clause of `docs/architecture.md:653`. The fix also leans on no order of listeners: the round's form is right only because `usage.ts#onPress`, on `document`, closes the panel before xterm's `mousedown` moves the focus. The meter's draw sets the attributes of one button and replaces none, so it never needs the hold. The panel's draw replaces its buttons, so it is held whoever moves the front. That rule closes the class, and `docs/architecture.md:653` lists the usage panel and not the meter among the parts that wait. The fix keeps round-1#1's second path held: the case opening "holds the drawing of the open panel while a press on it lasts where the daemon closes the pane in front" passes, and it fails under the mutants below that draw the panel at once. The class was listed from the paths into the hook, `screens.ts#setFront` and `#putInFront`, read from the code with `git grep -n "setFront(\|putInFront(" -- apps/desktop/src/renderer`. The replaced line decided by whether a press was held and whether the panel was open. These are the kinds it handled. (a) No press, panel closed: the meter is drawn at once. That is kept, held by the case opening "shows the room of the account the pane in front names" (S2). (b) No press, panel open: the meter and the panel are drawn at once. That is kept, held by the new case's first part, a tab chosen from the keyboard with the panel open. That part was written in the same commit as the fix, so its red comes from the break of (b) alone in the new code (mutant 2 below), and it passed at the old code (under `agentic red` the case failed at line 327, after that part). (c) Press held, panel open: the panel is drawn at the release. That is kept, held by the case named above. (d) Press held, panel open: the meter is drawn at the release. That is dropped, and the meter is drawn at once, held by that case's new read of the meter during the press. Its third pane now runs under System default, which no case gives Alpha, so the meter during the press names the account Alpha takes, read from the daemon's lists. (e) Press held, panel closed: the meter is drawn at the release. That is the finding, dropped, held by the case opening "follows at once a pane the person brings in front", which presses the first pane's terminal side by side and reads the meter during the press. That case stands last in the file, so a failure of it leaves the panes side by side for no later case. The null branch of `drawUsage`, which closes the panel at once, is unchanged. A move of the front changes no account the window holds, and `frontAccount` answers only an account the window holds or the default, so a move with the panel open does not reach that branch. Seen red with `agentic red --from 36128dfcc --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts" src/renderer/usage.ts` in `apps/desktop`, which printed `agentic red: red (exit 1 with the paths as 36128dfcc holds them, exit 0 at HEAD 638cb49aa; ...)`. The closed-pane case failed at line 292, "expected 'Usage of System default: No session u…' to match /^Usage of Home:/", and the new case failed at line 327, "expected 'Usage of Home: 5-hour limit, 73% used…' to match /^Usage of Work:/". `agentic mutate src/renderer/usage.ts` was run with the same tests over eight mutants. Mutant 1 is the round's form, `if (panel.hidden) drawUsage(false);`: red, the closed-pane case failing at line 292. Mutant 2 removes the panel's held draw: red at "the first pane in front, and Work first in the open panel". Mutant 3 is `drawUsage();` in place of `drawUsage(false);`, and mutant 4 drops `withPanel &&`: each red at "Alpha's account dialog with Work chosen, opened by the press held over the pane's close". Mutant 5 sets the default to `false`: red, the panel's cases failing. Mutant 7, `draws.draw(drawUsage);` with no test of the panel, SURVIVED. It is equivalent: with the panel hidden, the extra `drawUsage()` draws no panel, `closePanel` returns at once on a hidden panel, and the meter takes the values `drawUsage(false)` already drew for the same front, since a later move draws at once again. Mutants 6, the removal of `drawUsage(false);`, and 8, the hook replaced by a no-op, ran out of their 300 s while other worktrees' runs held the machine's slots. In a second call with `--timeout 1200` each printed `red`, failing at line 151, "the meter of Work". The seam on the side of `screens.ts` was broken with `agentic mutate src/renderer/screens.ts --timeout 1200`, taking `frontMoved();` out of `setFront`, which printed `red: the cases failed against the mutation (exit 1)` at line 151. The evidence's `git grep -n -F "hold" -- apps/desktop/src/renderer/usage.ts apps/desktop/src/renderer/screens.ts` prints `screens.ts:16`, `:23`, `:29` and `:44`, where the word means that something keeps a pane or a value and not the hold on draws; `screens.ts:80`, which now says the meter is drawn at once; `usage.ts:141`, the parameter `withPanel`; and `usage.ts:234`, the rewritten docstring. The close of round-1#1 says "A move of the front a person's act makes runs where no press is held". That sentence was false of its own commit, and it stays as it reads, since this pass edits no other block of the record. HEAD draws the meter at once for such a move.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `renderer.ts#takeHeadlessSession` draws the usage panel through the hold (`apps/desktop/src/renderer/renderer.ts:309`). The second member of the class, the `inbox` that closes the pane in front through `stage.ts#dropClosed` and `screens.ts#setFront`, is held as well (`apps/desktop/src/renderer/usage.ts:237`). Read: the paths into `usage.ts#drawPanel` at this target are `openPanel`, `drawLists` under `draws.draw`, the `ready` handler, `takeHeadlessSession` and the front-move hook. That matches the class the close lists, and `takeUsageAnswer` sets only the error line. The list of held parts at `docs/architecture.md:653` and `docs/architecture.ko.md:653` names the usage panel, and the `check:` line of each edition names `apps/desktop/test/usage-panel.test.ts`. The close's mutants were read as claims. Under the replacement `drawUsage();` the second `headless` message replaces Alpha's button during the press, so the case fails at its wait for Alpha's view, as claimed. Finding 1 above is a separate defect in the hook the close added, and stands on its own.

```iadd
confirms: round-1#2
```
What holds: with `draws.draw(drawUsage);` taken out of `renderer.ts#takeHeadlessSession`, the case opening "draws the open panel again at a `headless` message that no other message follows" fails at "the window never showed the working session counted in System default's block", and the other four cases pass (executed, *Probes*). The case hands its message on the window's own socket, so no `machine` message redraws the panel after it, as its close says.

```iadd
confirms: round-1#3
```
What holds: the case opening "opens at a press on an account the work item's account dialog" now presses the button "Alpha" in Home's block and waits for Alpha's view with the panel closed (`apps/desktop/test/usage-panel.test.ts:226-229`). The close's two mutants of `usage.ts#openWorkItem` were read as claims. Each break leaves the view unopened or the panel open, which that wait reads.

The case opening "draws the open panel again at a `headless` message" also presses a work item's button in a block (`usage-panel.test.ts:247-253`). A break of `usage.ts#openWorkItem` fails both cases. That extension is no new case of its own, so it is named here and is no finding: case 3 holds S9's whole click on a pane's work item, and case 4 holds a headless session's work item under a held press.

What matched: whether the fix range does what round 1 and issue #73 ask, read in `apps/desktop/src/renderer/renderer.ts:306-314`, `apps/desktop/src/renderer/usage.ts:234-247`, `apps/desktop/src/renderer/screens.ts:80-98` and the three cases of `apps/desktop/test/usage-panel.test.ts:226-286`. A press in the open panel keeps its click under a `headless` message and under an `inbox` that closes the pane in front. *Done when* items 1, 2 and 5 are unchanged by the range.

What matched: whether what worked before still works, apart from finding 1. Read: `draws.draw` runs a draw at once where no press is held (`apps/desktop/src/renderer/press.ts:58-66`). A front move that a `click` makes runs after the `pointerup` has ended the hold, so the tab and place changes of S2's case draw the meter at once. The `drawUsage` function the hook and `takeHeadlessSession` hand to the hold is the same function, so the hold keeps it once per press.

What matched: the seams the fix range touches were broken or read. The call in `renderer.ts#takeHeadlessSession` was broken by removal, and the case named above failed (executed). Its replacement by an unheld call, and `usage.ts#initUsage`'s hook set back to `whenFrontMoves(drawUsage)`, are the fix pass's claimed mutants, read as claims. The hook's unheld form was also run under the probe of finding 1, which passed there and fails at the target.

What matched: the `screenshots` entry of `Check inputs` in `agentory/config.json` now names every `apps/desktop/test/screenshots*.ts` file. `ls apps/desktop/test/screenshots*` lists `screenshots.ts`, `screenshots.test.ts`, `screenshots-app.ts`, `-edit.ts`, `-release.ts`, `-scene.ts`, `-usage.ts` and `-views.ts`, and each stands in the entry (executed). The newest row of `frame/plan.md` *Judgments of the run* records it, and the closed row of `gaps.md` *Not done* says so.

`apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/slowed-page.test.ts`, which failed under load in fix pass 1's `test:app` run and passed alone: `node apps/desktop/scripts/tests-reading.mjs` over `usage.ts`, `renderer.ts` and `screens.ts` lists both, as it lists every built-app file, since each loads the renderer's bundle. Neither file reads the meter or the panel. The range changes only when `drawUsage` runs: during a press, it now runs after the release. With the panel closed, `drawUsage` sets only the meter's attributes and moves no focus. No assertion of either file reads that. No record of the run holds their failure messages, so the round holds them to the machine's load, read and not run. The orchestrator's broad run runs both again.

One subject: `apps/desktop/src/renderer/renderer.ts` stays the root that wires each module of the window to the daemon's messages, and the fix range changes two of its lines: the held call in `takeHeadlessSession` and the hold handed to `initUsage`.

One subject: `apps/desktop/src/renderer/index.html` is not changed by the fix range. The command names it for the whole change, and round 1's line on it stands.

One subject: `apps/desktop/test/screenshots-views.ts` is not changed by the fix range. The command names it for the whole change, and round 1's line on it stands.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, the same as at round 1. The constant stands: `shots` in the same file reads it, and the change only added the view's name to it. It printed no line for the three cases the fix range added or changed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck over the work item's tree, labelled `unverified` here: the round ran only its probe and its break. `file-edit.test.ts` and `slowed-page.test.ts` are among them. | the work item's tree at `8a3af1404` | the orchestrator, at its runs on the real path and then its broad run |

## Probes

| Command | Result |
|---|---|
| `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_meter_press.test.ts` in `apps/desktop` at `8a3af1404`. The probe starts the app with Work and Home, makes Alpha with a pane under the default Work and one under Home, puts the two side by side, sends a press without a release on the first pane's terminal, waits for that pane's tab in front, reads the meter's title, then releases | exit 1, `Tests  1 failed (1)`: the title during the press was "Usage of Home: 5-hour limit, 73% used, as of 20 min ago"; after the release the meter named Work |
| The same probe with `usage.ts:237` set to `whenFrontMoves(drawUsage);`, then restored | exit 0, `Tests  1 passed (1)` |
| `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts` in `apps/desktop` with `draws.draw(drawUsage);` taken out of `renderer.ts#takeHeadlessSession`, then restored | exit 1, `Tests  1 failed \| 4 passed (5)`: the case opening "draws the open panel again at a `headless` message" failed at "the window never showed the working session counted in System default's block" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | names `index.html` 1853, `renderer.ts` 864 and `screenshots-views.ts` 998 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/usage.ts apps/desktop/src/renderer/renderer.ts apps/desktop/src/renderer/screens.ts` at the worktree's top | exit 0, 57 lines, `file-edit.test.ts` and `slowed-page.test.ts` among them |

The probe file was removed after its runs, and `dist/` was built again from `8a3af1404` with `node build.mjs`.
