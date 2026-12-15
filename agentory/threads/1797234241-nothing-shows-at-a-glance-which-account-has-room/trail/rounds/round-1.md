# Review round 1: 1797234241-nothing-shows-at-a-glance-which-account-has-room

```iadd
target: ca2679864 against origin/release/v0.8.0
```

This is the work item's first round, so it carries no fact from an earlier round. The phase records' mutation and `seen red` claims were read as claims; the round ran again the breaks of the two daemon seams and of `screens.ts#setFront`, which those claims hold, and found each red as claimed.

## Findings

### 1. A `headless` message draws the open usage panel again while a press is held, so a press on a panel button can lose its click

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/renderer.ts:306-313`, `docs/architecture.md:653`, `docs/architecture.ko.md:653`
evidence: read `apps/desktop/src/renderer/renderer.ts:306-313`, `apps/desktop/src/renderer/renderer.ts:337-350`, `apps/desktop/src/renderer/usage.ts:134-138`, `apps/desktop/src/renderer/usage.ts:141-156`, `apps/desktop/src/renderer/press.ts:1-8`, `apps/desktop/src/daemon/daemon-role-sessions.ts:404-408`, `docs/architecture.md:653`; executed `git grep -n -F "the Accounts dialog and the Machine dialog" -- docs apps/desktop/src`
```

Why it matters: `takeHeadlessSession` calls `drawUsage()` directly (`renderer.ts:309`), and not through the hold that every other draw of the daemon's lists goes through (`draws.draw(drawLists)`, `renderer.ts:409`, `:487`, `:512`). Where the panel is open, `drawUsage` runs `drawPanel` (`usage.ts:155`, `:134-138`), which replaces every block, head, work item button and "Refresh usage" of the panel. The daemon sends a `headless` message at each piece of text a role session streams (`daemon-role-sessions.ts:404-408`), so while a chain runs the panel is rebuilt many times a minute. `press.ts:1-8` states the result: Chromium sends no click for a press whose element left the page before the release. A person who presses an account, a work item or "Refresh usage" in the open panel while an agent works then gets nothing. That is the case the panel is for, since it counts what runs under each account.

`docs/architecture.md:653` makes the rule a policy clause: "a click whose press and release fall on the same line or button does what that line or button does", and the root's own comment on `drawLists` (`renderer.ts:337-345`) says a daemon message that changes the lists draws through the hold. The removal, archive, delete and daemon-ending dialogs that `takeHeadlessSession` also draws at once (`renderer.ts:310-313`) stood so at the base. They lie outside this diff and are no part of this finding. The orchestrator may file them as an issue of their own.

The statements this fix reaches are the call and the clause's list of the parts the hold covers. `git grep -n -F "the Accounts dialog and the Machine dialog"` printed `docs/architecture.md:653` alone; its Korean edition stands at `docs/architecture.ko.md:653`. That list names the sidebar, the screen in front, the dialogs, the Accounts dialog and the Machine dialog, and not the usage panel, which this change adds and which the `inbox` and `accounts` messages already draw through the hold through `drawLists`. No operation of `frame/design.md` `## Rule changes` carries that sentence as a `from:`, so by the correction row of `frame/plan.md` *Judgments of the run* the fix edits it in place in both editions. The search is a sample: it finds the sentence in these words only.

```ts
/** Takes a headless session the daemon sent, and names it in the removal's dialog, in the dialog before an archive, in the delete dialog and in the dialog that asks before the daemon ends, where one is open: a session that started or ended is one the dialog has to say. */
function takeHeadlessSession(headless: HeadlessInfo): void {
  takeHeadless(headless);
  // The usage panel counts the sessions that run under each account. Its blocks are buttons a draw replaces, so it is drawn through the hold, as `drawLists` is, and a press held in the open panel keeps its click.
  draws.draw(drawUsage);
  if (removeDialog.open) showRemove();
  if (sessionsDialog.open) showArchive();
  if (deleteDialog.open) showDelete();
  if (daemonDialog.open) showDaemonEnding();
}
```

In `docs/architecture.md:653`, the list becomes "the sidebar, the screen in front, the dialogs that name what the daemon lists, the usage panel, the Accounts dialog and the Machine dialog", and the Korean edition at `docs/architecture.ko.md:653` takes "사용량 패널" in the same place of its list.

```iadd
verdict: fixed 27fdb0a52
answer: `renderer.ts#takeHeadlessSession` draws the usage panel through the hold, `draws.draw(drawUsage)`, and the list of the parts the hold covers in `docs/architecture.md:653` and `docs/architecture.ko.md:653` names the usage panel ("사용량 패널" in the Korean edition), edited in place since no `from:` of `frame/design.md` `## Rule changes` holds that sentence (`git grep -c -F` of "the Accounts dialog and the Machine dialog" and of "A press in the window outlasts" over `frame/design.md` each exited 1, with no match), and its `check:` line on line 654 of each edition names `apps/desktop/test/usage-panel.test.ts`. The class was listed by taking apart every path into the panel's draw, `usage.ts#drawPanel`, read from the code at HEAD with `git grep -n "drawUsage\|drawPanel\|setFront(\|whenFrontMoves" -- apps/desktop/src/renderer`: `usage.ts#openPanel`, a person's press, draws at once and stays so; `renderer.ts#drawLists` is reached only through `draws.draw(drawLists)`; the `ready` handler's `drawUsage()` runs on a page whose panel is hidden, since the window loads anew where its socket closes (`renderer.ts:775-779`), and stays so; `takeHeadlessSession` is the finding's coordinate, now held by the case opening "draws the open panel again at a `headless` message that no other message follows"; and `screens.ts#setFront` and `#putInFront` call the move of the pane in front, which `stage.ts#dropClosed` reaches from `renderer.ts#takeLists` at an `inbox`, before that `inbox`'s held draws, where the daemon closed the pane in front, so a second member of the class stood in this work's diff: `usage.ts#initUsage` now takes the root's hold and hands `screens.ts` the move's draw through it, `whenFrontMoves(() => draws.draw(drawUsage))`, held by the new case opening "holds the drawing of the open panel while a press on it lasts where the daemon closes the pane in front". A move of the front a person's act makes runs where no press is held, so the hold draws it at once. The removal, archive, delete and daemon-ending dialogs `takeHeadlessSession` draws at once stood so at the base and stay, as issue #962's comment of 2026-12-15 names them. Seen red with `agentic red --from f21eb85de --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts" src/renderer/renderer.ts src/renderer/usage.ts` in `apps/desktop`, which printed `agentic red: red (exit 1 with the paths as f21eb85de holds them, exit 0 at HEAD 27fdb0a52; ...)`, the headless case failing at "the window never showed Alpha's view, opened by the press held over the session's end"; the closed-pane case failed there at an earlier line, on the view the case before it left, so `ccf43fa8d` has it open Alpha's view itself, and `agentic mutate src/renderer/usage.ts --replace "whenFrontMoves(() => draws.draw(drawUsage));" "whenFrontMoves(drawUsage);"` with the same tests printed `mutant 1: red (exit 1, 34.4s)`, that case alone failing at "the window never showed Alpha's account dialog with Work chosen, opened by the press held over the pane's close". `agentic mutate src/renderer/renderer.ts` replacing the call with `drawUsage();` printed `mutant 1: red (exit 1, 64.0s)`, the headless case failing at the same line as under `agentic red`. No mutant survived. `001df48d1` corrects the comment at `screens.ts#frontMoved`, which named the root as what hands the module its draw, where `./usage` hands it. The `git grep -n -F "the Accounts dialog and the Machine dialog" -- docs apps/desktop/src` of the finding's evidence prints `docs/architecture.md:653` alone, which now names the usage panel.
location: `apps/desktop/src/renderer/usage.ts`, `apps/desktop/test/usage-panel.test.ts`
```

### 2. No case fails where a `headless` message no longer draws the usage panel again

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/renderer.ts:309`, `apps/desktop/test/usage-panel.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/usage-panel.test.ts` in `apps/desktop` with `drawUsage();` taken out of `renderer.ts#takeHeadlessSession`, exit 0, `Tests  3 passed (3)`
```

Why it matters: the change wires the panel to the `headless` message so that a block's count of the headless sessions under its account, its work items and its "Refresh usage" follow a session that starts, waits for the machine or ends (S8, S9). With that call taken out, the built-app file passed whole: no case of it holds a headless session, and phase 2's breaks of the root's seams cover `drawLists` and the `error` handler and not this call (`trail/phases/phase-2.md` *A unit shown red, and the mutation claims*). Finding 1's fix moves this very call, and nothing would show it if the move dropped it.

```ts
// apps/desktop/test/usage-panel.test.ts, or a describe of its own in a new built-app file: a case that opens the panel and then
// brings a headless session under an account, and waits for that account's block to count it and to drop "Refresh usage".
// A stage that waits for the machine is the cheapest such session: `machine-dialog.test.ts`'s third describe makes one with
// the cap on agents at 1, a Claude Code pane through `fixtures/sample-pane.sh`, and an answer to a parked work item's question.
await openPanel();
// ... the session starts, from a second client of the daemon, as that describe does ...
await app.until(`document.querySelector('#usage-blocks [data-account="0"] .usage-runs span')?.textContent.includes("1 headless session") && document.querySelector('#usage-blocks [data-account="0"] .usage-refresh') === null`, "the queued stage counted in the open panel");
```

```iadd
verdict: fixed 27fdb0a52
answer: The case opening "draws the open panel again at a `headless` message that no other message follows" in `apps/desktop/test/usage-panel.test.ts` hands the window a `headless` message of a working session of Alpha under System default on the window's own socket to the daemon, and waits for System default's block to count "1 headless session runs under it", name Alpha and drop "Refresh usage". The message is handed on the socket, and no daemon session is started, because in the built app the daemon sends a `machine` message after each `headless` one that moves the count of agents or the queue (`daemon-role-sessions.ts#headlessChanged`, `daemon-machine.ts#agentsCounted`), and that message draws the panel through `drawLists`, so a case on a real session stays green with the call taken out, as the round's probe found for the file; the call is what draws the panel where no `machine` follows, such as against a daemon of an earlier build, which sends none. Seen red with `agentic mutate src/renderer/renderer.ts --replace` taking `draws.draw(drawUsage);` out of `takeHeadlessSession`, tests `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts` in `apps/desktop`, which printed `mutant 2: red (exit 1, 63.9s)`, the case failing at "the window never showed the working session counted in System default's block".
```

### 3. No case presses a work item's button in the usage panel, so S9's "a button that opens the work item's view" stands untested

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/usage.ts:121`, `apps/desktop/src/renderer/usage.ts:228-231`, `apps/desktop/test/usage-panel.test.ts:161`
evidence: executed `git grep -n "usage-runs" -- apps/desktop/test`, which prints the case's read of the buttons' words at `usage-panel.test.ts:41` and the screenshot view's read of the count at `screenshots-usage.ts:24`, and no press
```

Why it matters: S9 of `frame/design.md` names each work item under an account "as a button that opens the work item's view", and names the app-layer case as its proof. `trail/phases/phase-2.md` *The suite commands* claims that case as the real path of S1, S2 and S8 to S11. The case reads the button's title, "Alpha", and never presses it, and `view-usage.test.ts` holds the list of work items, not the press. A break of `usage.ts#openWorkItem`, its `openView` or its `closePanel`, would pass every case.

```ts
// apps/desktop/test/usage-panel.test.ts, in the case opening "opens at a press on an account", after "Accounts…" closes the Accounts dialog with the inbox in front:
await openPanel();
await app.click('#usage-blocks [data-account="2"] .usage-runs button');
await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "Alpha" && document.getElementById("usage-panel").hidden`, "Alpha's view, opened from the panel, with the panel closed");
```

```iadd
verdict: fixed 27fdb0a52
answer: The case opening "opens at a press on an account the work item's account dialog" in `apps/desktop/test/usage-panel.test.ts` now also presses, on the inbox, the button "Alpha" in Home's block and waits for Alpha's view with the panel closed, and its title names S9; the headless case presses the same kind of button with a press held apart from its release. Seen red with `agentic mutate src/renderer/usage.ts`, tests `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts` in `apps/desktop`: `openView(workItemId);` taken out of `usage.ts#openWorkItem` printed `mutant 2: red (exit 1, 64.7s)` and `closePanel(false);` taken out of it printed `mutant 3: red (exit 1, 66.0s)`, each failing that case at "the window never showed Alpha's view, opened from the panel, with the panel closed". No mutant survived.
```

## Confirmations

What matched: whether the change does what issue #73 asks. Its *Done when* items 1, 2, 5 and 6 each stand in the code: the meter in the sidebar's foot draws the fullest window of the account in front with its share, and its press opens the panel (`apps/desktop/src/renderer/usage.ts:141-156`, `:182-192`, `:234-246`). The panel lists every account with its windows, the time until each resets and the age of its values, and an account with no value says so (`apps/desktop/src/renderer/view/usage.ts:197-219`, `usageBlocks`). No number stands under an API key or for an adapter that does not declare `limits` (`apps/desktop/src/renderer/view/usage.ts:106-111`, `noNumber`). The pull request's shots hold the view `usage` in each theme and appearance. Read, and the shot `screenshots/night-watch-dark-usage.png` opened.

What matched: whether what worked before still works. A daemon of an earlier build that sends no `handsLimits` is read by its `refreshesUsage`, an account with no `keyed` reads as null, and an `accounts.json` of an earlier build reads `keyed` and `systemKeyed` as null (`view/accounts.ts#heldAccounts`, `daemon/accounts.ts#keyedOf`). The Accounts dialog loses its usage lines and "Refresh usage" as `frame/plan.md` *Alternatives considered* row 5 chose and Q3's default holds. Read.

What matched: `apps/desktop/test/machine-dialog.test.ts` does not fail at this target in this round's runs. It passed 4 of 4 runs alone and 6 of 6 runs alone under `OWLERY_TEST_SLOW=1` (*Probes*). The failure the build saw is the page loaded anew, which the window does only where its socket to the daemon closes (`apps/desktop/src/renderer/renderer.ts:775-779`). Nothing this diff adds closes that socket, navigates, or runs in the case that failed, "lays out six panes in three columns": its daemon starts no role session, and so reaches neither `setKeyed` call, and its window's meter only sets attributes of a button already drawn. The round holds the failure to the machine's load, as `gaps.md` leaves it to the orchestrator's broad run; ten passing runs show no cause and do not prove there is none.

The frame gaps the builders filled are the builders' choices and no finding. `apps/desktop/test/screenshots.test.ts` joins the view `usage` to the others, since four lines in `screenshots-views.ts` would take it past 1,000. No other program reads where the view is joined, and the file's opening comment says it. The 12 shots committed follow `docs/design.md` *A pull request that changes the window carries its screenshots*: the panel in each theme, and the dialog's three views, whose change is an absence, in Night watch's two appearances. The value `theme-controls.test.ts` writes for System default gives S13's case a usage line to fail on, as phase 3's `agentic red` run shows.

The screenshot run of every theme passing `screenshots.test.ts`'s limit of 300 s is a matter of its own and owes no change in this work. By phase 4's own numbers, 284 shots took 268 s, so the base's 420 shots of three themes take about 396 s and passed the limit before this work's 6 shots. The case holds every shot of every theme under one fixed bound, and that predates this diff. The orchestrator may file it as an issue.

`docs/`: each `from:` of `frame/design.md` `## Rule changes` stands once in its document at the target, and the diff changes no file under `docs/`. Executed `git grep -c -F` on each of the ten `from:` texts.

One subject: `apps/desktop/src/renderer/renderer.ts` stays the root that wires each module of the window to the daemon's messages, and its 11 added lines are an import, the `initUsage` call and four calls of `drawUsage` and `takeUsageAnswer` in its handlers.

One subject: `apps/desktop/src/renderer/index.html` stays the window's page, its markup and its style with no logic, which `scripts/file-sizes.mjs` excepts by name; the change adds the meter's and the panel's markup and rules.

One subject: `apps/desktop/test/screenshots-views.ts` stays the ways of the run's views to the front and back, and its one added line is the type import that leaves the view `usage` out of its `show`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`. The constant stands: `shots` in the same file reads it, `screenshot-command.test.ts` holds it through `shots`, and the export no other file imports stood at the base; the change only added the view's name to it.

## Nits

| What differs | Location |
|---|---|
| The row says the limit of 300 s "no longer holds a run of three themes", which reads as if it held one before this work. By the row's own numbers, 268 s for 284 shots, the base's 420 shots took about 396 s, so a run of three themes overran the limit before this work. | `agentory/threads/1797234241-nothing-shows-at-a-glance-which-account-has-room/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck over the work item's tree, labelled `unverified` here: the round ran only its probes and breaks | the work item's tree at `ca2679864` | the orchestrator, at its runs on the real path and then its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/machine-dialog.test.ts` in `apps/desktop`, four times at `ca2679864` | 4 of 4 exit 0, each `Tests  11 passed (11)` |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/machine-dialog.test.ts` in `apps/desktop`, six times at `ca2679864` | 6 of 6 exit 0 |
| `node scripts/test-in-electron.mjs test/daemon-accounts.test.ts` with the `setKeyed` line of `daemon-role-sessions.ts#startHeadless` made false, then restored | exit 1: the cases opening "gives the folder only to an adapter that declares accounts" and "keeps under the session's account whether its turn reported a cost billed to the login" failed |
| `node scripts/test-in-electron.mjs test/daemon-accounts.test.ts` with the `setKeyed` call of `daemon-accounts.ts#refreshUsage` made false, then restored | exit 1: the case opening "starts on the press one session under the account's folder" failed |
| `node scripts/test-in-electron.mjs test/usage-panel.test.ts` with `frontMoved()` taken out of `screens.ts#setFront`, then restored | exit 1: all three cases failed, the first at "the window never showed the meter of Work" |
| `node scripts/test-in-electron.mjs test/usage-panel.test.ts` with `drawUsage();` taken out of `renderer.ts#takeHeadlessSession`, then restored | exit 0, `Tests  3 passed (3)`: no case failed (finding 2) |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at the worktree's top | names `renderer.ts` 864, `index.html` 1853 and `screenshots-views.ts` 998 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at the worktree's top | one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` |
