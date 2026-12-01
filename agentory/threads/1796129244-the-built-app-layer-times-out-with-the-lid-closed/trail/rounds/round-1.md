# Review round 1: 1796129244-the-built-app-layer-times-out-with-the-lid-closed

```iadd
target: 724b9529 against origin/release/v0.3.2
```

This is the work item's first round, so no fact was carried from an earlier round: every coordinate below was opened at `724b9529`. The local ref `origin/release/v0.3.2` stands at `5e71528b`, the commit the routing names as the branch's cut, so the range holds no merge of the base. The round read the code in a `git clone --no-local` of the branch at the target, in the round's scratch directory.

## Findings

### 1. The rule the settle writes into `docs/testing.md` *Waits* says every wait of a built-app case on what the window shows ends its failure with the page's drawing state, and the waits of `find-bar.test.ts` that return at their bound end with none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:93`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:98`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:34`, `apps/desktop/test/find-bar.test.ts:76-94`
evidence: executed `git grep -n "Date.now() + " -- 'apps/desktop/test/*.ts'`, each hit read with the eight lines after it for a read of the page; read `apps/desktop/test/find-bar.test.ts:70-94`, `apps/desktop/test/find-bar.test.ts:133`, `apps/desktop/test/find-bar.test.ts:143-149`, `apps/desktop/test/terminal-pane.ts:193-196`, `apps/desktop/test/launch.ts:165-169`, `apps/desktop/test/built-app.ts:361`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/trail/phases/phase-1.md:7-13`
```

Why it matters: the `to:` lines at `frame/design.md:93` and `:98` are what the settle writes into `docs/testing.md` *Waits* and `docs/testing.ko.md` *기다림* as a rule. The rule reads: "A wait of a built-app case on what the window shows that never came says whether the page was drawing. Its failure ends with the page's visibility state and whether the page drew a frame within a bound." At the target, three waits throw at their bound and carry the words: `BuiltApp.until` (`built-app.ts:361`), `comeOnto` (`terminal-pane.ts:196`) and `untilReady` (`launch.ts:167`). The two waits of `find-bar.test.ts`, `frontMatch` (line 76) and `marksDrawn` (line 88), wait on marks that "the terminal draws ... at its next frame" and return what they read at their bound. The case's `expect` then fails (`find-bar.test.ts:133`, `:143`), and its failure names no drawing state. In the run the issue names, with the display off, those cases fail as a defect of the case, which the rule says no such wait's failure does. Once the settle has written the rule, a later proofer holds the code to it and finds these waits in breach, and the next author of a wait reads it two ways: as a rule for waits that throw, or as one for every wait that runs to its bound.

Phase 1 raised the same question (`phase-1.md:7-13`): it listed these waits, left the ones that return at their bound as they were, and asked the proofer and the framer whether *Scope* item 1 should name the two other waits it changed. *Scope* item 1 (`frame/design.md:34`) names the harness's wait alone, while the diff also adds the words to `comeOnto` and `untilReady`, and the changelog (`changelog.md:6`) names all three. The list of waits comes from one search on how a deadline is written, so it is a sample. A wait bounded another way would not print. `pane-menu.test.ts` `heldLines` returns at its bound too, but it reads the terminal's text through the menu's Copy and not what the window draws, so this round leaves it out of the class. `terminal-pane.ts:240` waits for a link that is expected not to come, so it is no wait that "never came".

The fix narrows the rule to the waits that fail on their own, and names them in *Scope* item 1. The other way, making `frontMatch` and `marksDrawn` throw with the words, keeps the rule as written. Choosing between the two is the framer's call, and the fix below takes the narrower one:

```text
frame/design.md, Scope item 1, the sentence on the harness:
  The harness's wait in `apps/desktop/test/built-app.ts`, the pointer's wait for a link in `apps/desktop/test/terminal-pane.ts` (`comeOnto`) and the launch measurement's wait for the status line in `apps/desktop/test/launch.ts` (`untilReady`) add those words to their failures, after what each names now.

frame/design.md:93, the `to:` of docs/testing.md Waits:
  to: **A wait of a built-app case on what the window shows that fails where what it waited for never came says whether the page was drawing.** Its failure ends with the page's visibility state and whether the page drew a frame within a bound, after what it names already. A wait that returns what it read at its bound leaves the failure to the case's own assertion, which carries no such words. A page that draws nothing makes every such wait run to its bound, and the words let a run made while the display was off read as that and not as a defect of the case.

frame/design.md:98, the `to:` of docs/testing.ko.md 기다림:
  to: **빌드한 앱의 테스트가 창에 보일 것을 기다리다 끝내 오지 않아 실패하면, 그 실패는 페이지가 그리고 있었는지를 말합니다.** 실패 메시지는 지금 적는 것 뒤에 페이지의 visibility 상태와, 정한 시간 안에 페이지가 프레임을 하나 그렸는지를 붙입니다. 시간 끝에 읽은 값을 돌려주는 기다림은 실패를 테스트 자신의 단언에 맡기고, 그 단언은 이 말을 붙이지 않습니다. 아무것도 그리지 않는 페이지에서는 그런 기다림이 모두 시간 끝까지 가므로, 화면이 꺼진 동안 돈 실행은 이 말로 그렇게 읽히고 테스트의 결함으로 읽히지 않습니다.
```

```iadd
verdict: fixed 0b57aa50
location: `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/changelog.md:6`
answer: The frame part of the paste-ready fix was made by the framer's fold `03711076`, which took the narrow reading in its own words ("fails because what it waited for never came") into *Scope* item 1, H1 and both `to:` lines, and named the three waits and the two waits of `find-bar.test.ts` that stay. `0b57aa50` brought the one sentence left on the broad rule, `changelog.md:6`, to the fold's words, and added that a wait returning what it read at its bound leaves the failure to its case's assertion. That path is not on the finding's `location:`, so this block names it. No code changed: `find-bar.test.ts` keeps its two waits, as the fold decided. The evidence command `git grep -n "Date.now() + " -- 'apps/desktop/test/*.ts'` lists waits, not statements of the rule; rerun at `0b57aa50` it prints 95 lines, and `git diff --stat 724b9529 HEAD -- 'apps/desktop/test/*.ts'` shows that only the comment of `page-drawing.ts` changed under it, so the list of waits is the round's. `git grep -n -i "that never came\|never came says\|오지 않으면"` over `apps/desktop`, the work item and `docs` still prints `frame/design.md:13`, `:57` and `:58` and the frame's `to:` at `:93`, which are the framer's and already state the narrow reading or name a scenario, and `page-drawing-app.test.ts:7` and `page-drawing.ts:59`, which name the waits that throw. Each stands. `trail/phases/phase-1.md` keeps the broad reading as phase 1 recorded it, since a phase record is not rewritten.
```

### 2. The records and comments describe the hold against suspension as a hold of the app alone, and on macOS it keeps the whole Mac from idle sleep for the app's life

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:83`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:88`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/design.md:35`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/plan.md:52`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/changelog.md:5`, `apps/desktop/src/main/background.ts:63-67`, `apps/desktop/src/main/main.ts:204`
evidence: executed `git grep -n -i -e "suspension" -e "App Nap" -e "잠재우지" 724b9529 -- apps/desktop/src agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed docs`; read `apps/desktop/src/main/background.ts:63-70`, `apps/desktop/src/main/main.ts:204-205`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/trail/phases/phase-2.md:9`, `docs/architecture.md:38`, and the `PowerSaveBlocker.start` docstring of `electron.d.ts` in Electron 45.3.3 as the clone installs it
```

Why it matters: `blockSuspension` calls `powerSaveBlocker.start("prevent-app-suspension")` (`background.ts:70`). Electron documents `start` as "Starts preventing the system from entering lower-power mode". Phase 2 read the assertion it holds on macOS as `NoIdleSleepAssertion` named "Electron" (`phase-2.md:9`), which is the assertion `pmset` lists for a hold against idle sleep of the system. So while an app started in the background runs, the Mac does not idle-sleep. That holds whatever the daemon's keep-awake choice is. `docs/architecture.md:38` tells the person that the daemon holds the Mac from idle sleep and that "Under 'Never' it holds neither".

Every statement of the hold in the work item says only that it holds the app: "a hold of the app against suspension by the system (App Nap)" (*Scope* item 2, `frame/design.md:35`), "holds the app from suspension by the system" (the `to:` at `frame/design.md:83`, and "시스템이 앱을 잠재우지 못하게 붙잡습니다" at `:88`), "holds the app from suspension by the system ... until the app ends" (`changelog.md:5`), "Holds a start in the background from suspension by the system (App Nap on macOS)" (`background.ts:64`), "the system does not suspend the app" (`main.ts:204`), and "holds one more assertion of the system for its life" (*Operational impact*, `plan.md:52`). Once the settle writes the rule into `docs/architecture.md` *Measure before building*, a person who chose "Never" reads the policy and finds no Owlery process that keeps the Mac awake. An agent who leaves its measurement's app running, or a built-app run whose stop path leaves an app behind (#444's subject, `plan.md:47`), then keeps the Mac from idle sleep with nothing in the documents saying so.

The search above is a sample of the fact's statements, since a statement in other words escapes it. It printed the places this finding lists. Its other hits are G10 and the rows of `plan.md:18`, `:21` and `:47`, whose wording of the hold names no effect that is wrong. It also printed `gaps.md:14` and the phase records, which no later step acts on for this fact.

The fix states the effect where the hold is stated. Whether an app started in the background may keep the Mac awake under a person's "Never" is the framer's to weigh against the chosen row of `plan.md:18`, and it stands as a row of `## Not judged` below. The fix keeps the decision and corrects the text:

```text
frame/design.md:35, Scope item 2, the sentence on the hold:
  ... and a hold of the app against suspension by the system (App Nap), which on macOS is an assertion against idle sleep of the system and so also keeps the Mac from idle sleep while the app runs, whatever the daemon's keep-awake choice.

frame/design.md:83, in the `to:` of docs/architecture.md, after "and holds the app from suspension by the system":
  , which on macOS also keeps the Mac from idle sleep while the app runs, whatever the daemon's keep-awake choice,

frame/design.md:88, in the `to:` of docs/architecture.ko.md, after "시스템이 앱을 잠재우지 못하게 붙잡습니다.":
  macOS에서는 이 붙잡음이 시스템의 유휴 잠자기를 막는 assertion이라, 앱이 떠 있는 동안 데몬의 깨어 있기 선택과 상관없이 Mac도 유휴 잠자기에 들지 않습니다.

frame/plan.md:52, Operational impact:
  A start in the background holds one more assertion of the system for its life (S7): on macOS an assertion against idle sleep, so the Mac does not idle-sleep while such an app runs, whatever the daemon's keep-awake choice.

changelog.md:5, after "(`powerSaveBlocker`, `prevent-app-suspension`) until the app ends":
  , which on macOS also keeps the Mac from idle sleep while the app runs

apps/desktop/src/main/background.ts:63-67:
/**
 * Holds a start in the background from suspension by the system (App Nap on
 * macOS) for the app's life: the hold is never stopped, and the system
 * releases a process's assertions when it ends, however it ended. On macOS
 * the hold is an assertion against idle sleep of the system, so the Mac does
 * not idle-sleep while such an app runs, whatever the daemon's keep-awake
 * choice. A person's start holds nothing.
 */

apps/desktop/src/main/main.ts:204:
  // In the background the system neither suspends the app nor idle-sleeps while the app runs (./background, `blockSuspension`).
```

```iadd
verdict: fixed 0b57aa50
location: `apps/desktop/src/main/background.ts:63-69`, `apps/desktop/src/main/main.ts:204`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/changelog.md:5`
answer: The frame parts of the paste-ready fix (`frame/design.md:35`, `:83`, `:88` and `frame/plan.md` *Operational impact*) were made by the framer's fold `03711076`, in its own words, with "Never" named, and its `plan.md` row keeps the hold for the starts a harness or an agent makes. `0b57aa50` brought the three texts the fold left to the pass to the fold's words. The docstring of `blockSuspension` now says that on macOS the hold is an assertion against the system's idle sleep, so the Mac does not idle-sleep while such an app runs, whatever keep-awake choice a person made for the daemon, "Never" among them. The comment on its call in `main.ts` says the same in one line, in place of "while its displays are off", which the hold never was limited to. `changelog.md:5` carries the fold's sentence after "until the app ends". The words follow the fold, not the paste-ready fix, so the four places say it one way. The evidence command, rerun at HEAD over the same paths, prints the places the finding lists, each now stating the effect or citing `blockSuspension`, plus `background.ts:13` and `:38-39`, which name `blockSuspension` and state no effect, `main.ts:9` and `:205`, the import and the call, G10 and S3 of `frame/design.md` and `plan.md:22` and `:49`, which state no effect that is wrong, the fold's new row at `plan.md:19`, and `gaps.md:14`, which names the call. Each stands. The phase records keep what they recorded.
```

### 3. The module comment of `page-drawing.ts` states as fact that a page drew nothing with the lid closed, which no run has shown

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/page-drawing.ts:3-6`
evidence: read `apps/desktop/test/page-drawing.ts:1-8`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/trail/phases/phase-2.md:18`, `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/questions.md:14`; executed `git diff origin/release/v0.3.2...724b9529 -- apps | grep -n "^+" | grep -i "lid\|displays\|display off\|drew no\|draws nothing\|draw no"`, and `gh issue view 496 --json body`
```

Why it matters: the comment says "A page that draws nothing, as one did while the displays were off with the lid closed (issue #496), makes every such wait run to its bound". The issue gives that reading as "The likely reading (not shown)". Phase 2 (`phase-2.md:18`) rewrote three comments of `background.ts` and `main.ts` for the same reason: "No run has shown either: S1's run has not been taken, and the issue's runs show timeouts, not the page's state". The search above over the lines the diff adds found this comment as the one left. The other hits state an aim, a condition or a case's given reading. Q3 (`frame/questions.md:14`) is still open, and S1's run answers it through these words. If that run shows "visible and drew a frame", the timeouts had another cause, and the comment tells the next reader of this module the opposite of what was measured.

```ts
// The page's drawing state, as a wait on what the window shows names it where
// what it waited for never came: the page's `document.visibilityState` as the
// page answers it, and whether one animation frame came within a bound. A
// page that draws nothing makes every such wait run to its bound, which is
// issue #496's reading, not shown, of the timeouts while the displays were
// off with the lid closed. These words let such a run read as a page that
// drew nothing and not as a defect of the case. `page-drawing.test.ts` holds
// the words on given readings, and `page-drawing-app.test.ts` the reading of
// a started app's page.
```

```iadd
verdict: fixed 0b57aa50
location: `apps/desktop/test/page-drawing.ts:3-9`
answer: Applied the paste-ready fix as written, after reading it against `frame/design.md` *Scope* item 1 and H1, which it does not change: the module comment now gives a page drawing nothing with the lid closed as issue #496's reading, not shown, of the timeouts. The evidence command, rerun as `git diff origin/release/v0.3.2...HEAD -- apps | grep -n "^+" | grep -i "lid\|displays\|display off\|drew no\|draws nothing\|draw no"`, prints the new comment, the comments of `background.ts` and `main.ts` that phase 2 rewrote as an aim and as the issue's timeouts, the comment of `page-drawing-app.test.ts:24`, which states a condition ("or no wait of the layer comes"), and the given readings of `page-drawing.test.ts`. Each stands. Runs at `0b57aa50`, in `apps/desktop`: `node scripts/test-in-electron.mjs test/background.test.ts test/built-app.test.ts test/chain-gate.test.ts test/daemon-client.test.ts test/daemon-panes-claude.test.ts test/file-sizes.test.ts test/gate.test.ts test/page-drawing.test.ts`, the files of the layers before the built app that `node apps/desktop/scripts/tests-reading.mjs` prints for the four paths the pass changed, passed 8 files and 119 cases; `pnpm run typecheck` exited 0; `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 with 24 files passed and 3 skipped and 258 cases passed and 11 skipped, `page-drawing-app.test.ts` among them (S5, the display on); `pmset -g assertions` at 23:33:36, after that batch, listed no assertion held by an Electron process (S7). S1's run stays the orchestrator's, in the open row of `gaps.md` *Not verified*, so no row is added. The pass changed comments and one record sentence and added no behaviour, so it wrote no case and ran no `agentic mutate`.
```

## Confirmations

What matched: H1 (`frame/design.md:66`) word for word. `BuiltApp.until` at `apps/desktop/test/built-app.ts:361` ends its failure with `pageDrawing(...)` after `missedPress()`. The words name `document.visibilityState` as the page answers it (`page-drawing.ts:27`) and whether one `requestAnimationFrame` came within `FRAME_MS`, a bound the module sets (`page-drawing.ts:15`). They are empty where the page cannot be read: `readDrawing` returns `undefined` on a throw or a visibility that is not a string (`page-drawing.ts:37-50`), and `drawingWords` gives `""` for it. Read.

What matched: the `chosen` rows of `frame/plan.md` *Alternatives considered*. The set at `plan.md:18` is the three switches named there and `prevent-app-suspension`, all appended or started at once (`background.ts:58-71`). The set stands in `background.ts` (`plan.md:28`). The reading stands in a module of its own, `apps/desktop/test/page-drawing.ts` (`plan.md:26`). The harness, `terminal-pane.ts` and `launch.ts` only call `pageDrawing`, which is wiring. `background.ts` imports nothing of Electron, since `main.ts:88` and `:205` hand it `app.commandLine` and `powerSaveBlocker`. `appendDrawingSwitches` runs at the module's top before `ready`, and `background` is read at `main.ts:47`, above it. Read.

What matched: S3 and S4 are held by the cases at `apps/desktop/test/background.test.ts:78-114`, and each of their guards can fail by reading. An empty list is expected for `false`, the exact list for `true`, and the one `prevent-app-suspension` call. The two calls in `main.ts` are held by no case, as `gaps.md:14` states, and this round read both at `main.ts:88` and `:205`. The frame's own *Verifiable how* cells for S3 and S4 name the cases of `background.test.ts`, so that gap is no finding. Executed: `node scripts/test-in-electron.mjs test/page-drawing.test.ts test/background.test.ts` in the clone's `apps/desktop` passed 2 files and 26 cases.

What matched: the case of S5 in `apps/desktop/test/page-drawing-app.test.ts:18-27` reads the visibility the page answers after the wait, as phase 1 claims (`phase-1.md:22`). Chromium runs no animation frame callback for a hidden page, so "hidden and drew a frame" cannot pass it, and a pass with the display on is the "visible and drew a frame" that S5 states. Read.

What matched: S1's run and the case of `page-drawing-app.test.ts` with the displays off stand as rows of `gaps.md` `## Not verified` (`gaps.md:7-8`), each naming the orchestrator. *Phases* gives S1 to the orchestrator (`plan.md:38`), so the open rows are no finding. Read.

What matched: the new failure paths the change introduces number none. `pageDrawing` never throws, since `readDrawing` catches. The cost the wait adds on failure is one `FRAME_MS` at most, plus 50 ms polls. Under the describe bound of the issue's files, such as `terminal-basics.test.ts:66` at 30 s, the wait's own failure still comes before Vitest's timeout unless more than about 14 s passed before the failing wait. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2`, run from the worktree's top, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.3.2." So no file is owed a line on its subjects. Executed.

What matched: each new test covers a fact its group did not hold before. `page-drawing.test.ts` holds the words of each arm, the reading's bound and its unread arm. `background.test.ts` holds the two new functions in each start. No test file declares `TARGET`, and the repository has no contribution guide or pull request template that `pr.md` is read against. `pr.md` quotes the row of *Judgments of the run* that it cites, and `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the three switches and the hold make the page draw in dark wake with the lid closed (S1, the issue's *Done when* 1 and 2), and so Q3 | `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/gaps.md:8` | The orchestrator, by the run on the real path that Q1 gives it |
| Whether an app started in the background may keep the Mac from idle sleep under a person's keep-awake "Never" (finding 2) | `agentory/threads/1796129244-the-built-app-layer-times-out-with-the-lid-closed/frame/plan.md:18`, `docs/architecture.md:38` | The framer, at the fold of finding 2 |
| The suite, the lint and the typecheck at the target: `unverified`. This round ran the two logic files above and nothing of the built-app batch, which phases 1 and 2 report at `55f81fd4` and `f0c8f37e` | `node scripts/gate.mjs` | The orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `pnpm install --frozen-lockfile --offline` in the clone, then Electron's `install.js` | Dependencies and Electron 45.3.3 installed inside the clone |
| `node scripts/test-in-electron.mjs test/page-drawing.test.ts test/background.test.ts` in the clone's `apps/desktop` | 2 files and 26 cases passed, in the layer `logic` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` in the worktree's top | Exit 0; no file grew past the guide |
