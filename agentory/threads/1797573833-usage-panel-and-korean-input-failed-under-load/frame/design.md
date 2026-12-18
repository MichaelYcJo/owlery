# Design: usage-panel's S9 and korean-input's cases failed once in a run of the built-app files under load (#1450)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, the rule opening **A case presses the window through `apps/desktop/test/built-app.ts#BuiltApp`** | A press is sent once its element stands in the page, is enabled and holds still, and raw input is kept for a press whose fact is the page as it stands. *Scope* items 1 and 2 give a press and its release sent apart the same wait, and `## Rule changes` writes where such a press goes. |
| `docs/testing.md` *Waits*, the rule opening **A press of `BuiltApp` at a point of its element waits as a press at its middle waits** | A press read from a box and sent with no check of what stood there is the defect this rule names (#560, #663, #970). G4 finds the failing cases press so. |
| `docs/testing.md` *The runs of a work item*, the rule opening **A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once** | Each phase runs the files it changes slowed, beside the whole built-app layer (*Phases*). |
| `docs/testing.md` *The budget*, the rule opening **Each layer has a budget for one file** | A case that took longer under load is no defect until a run shows its cause. G3 is the run that shows usage-panel's. |

**G1, the two failures as recorded** (read). #1350's phase 1 record (`agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/trail/phases/phase-1.md`, at `e30ff3022`) says usage-panel's case "draws the open panel again at a `headless` message that no other message follows, and holds that drawing while a press on the panel lasts, so the press opens the work item it was made on (S9)" timed out waiting for Alpha's view in a run of `test:app` beside other runs, and passed alone. It quotes the message in part. #1383's phase 1 record (`agentory/threads/1797483309-a-neutral-check-reads-as-passed/trail/phases/phase-1.md`, at `b4f105bb0`) names `test/korean-input.test.ts` among three files that failed one case each in `test:app` and passed together afterwards. It names neither the case nor its message.

**G2, the kept whole runs** (executed). The gate's kept records of 2026-12-18 in the clone's shared git folder, read with a `test_tmp_cases.mjs` probe: eight whole runs, with load averages from 4.4 to 40.7 at their start or end on 12 cores. Every case of both files passed in each. The S9 case took 185 ms to 277 ms.

**G3, what usage-panel's cases wait for and do not get** (executed). In a clone at `d0c815568`, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/usage-panel.test.ts test/korean-input.test.ts` in `apps/desktop`, five runs: four passed, and in one the case "holds the drawing of the open panel while a press on it lasts where the daemon closes the pane in front, …" failed with `the window never showed Alpha's account dialog with Work chosen, opened by the press held over the pane's close`, from its line 305. The message names no page loaded anew, and nothing of where the press and its release landed. That case and S9 are the file's two cases built alike. Each marks an element, reads its box's middle once (`pressPoint`), sends the press there through `BuiltApp#rawInput`, has the daemon's message redraw the panel while the button is down, sends the release at the same point, and waits for what the click opens. The view (S9) and the dialog (the pane's close) open only at a click on the pressed element, and in each failure the one waited for never came. Whether the press or the release missed the element, the message does not say (G4).

**G4, why the case's own output cannot say more** (read). `BuiltApp#click` waits until its element stands, is enabled and holds still at two frames in a row, then notes in the page what the press and the release arrived on and whether the click reached the element (`apps/desktop/test/built-app-presses.ts#pressElement`). A failed `BuiltApp#until` adds those words from the note (`built-app-presses.ts#missedPress`). The two cases' press bypasses both: no wait for the element to hold still before the press, and no note, so the failure names what the case waited for and not where its press or release landed. The renderer's hold on draws (`apps/desktop/src/renderer/press.ts`) keeps a daemon's draw from the `pointerdown` of the main button to its release, so a press that arrived on the element holds it; a press that landed elsewhere holds nothing the case aimed at.

**G5, instrumented runs** (executed). The same clone and command, with usage-panel alone and a recorder of the page's pointer events, focus and the panel's draws added to the file: 27 slowed runs, every one passed both cases. In 15 of them the recorder printed the page's trace of each case. In each trace the press arrived on the aimed element before the daemon's message, the draw waited for the release, and the click reached the element. 12 runs installed the recorder at the file's `beforeAll`, so it added no call between the box's read and the press, and printed only at a failure. No instrumented run failed, so which of the press and the release missed in G3's failure was not shown. What is shown is that the cases send a press that nothing checks and nothing notes, and that a slowed run fails it.

**G6, korean-input** (executed and read). Alone and slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts` passed 12 runs of 12, and with usage-panel the 5 runs of G3. In a whole run of the built-app layer, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app --all` in a second clone, beside other sessions' runs, it passed both runs, as usage-panel did; the first run failed one case each of `test/diff-view.test.ts` and `test/work-item-form.test.ts`, which this work does not reach. The file sends no press and release apart: its cases replay a composition into a terminal pane and read the bytes the pane's process received (`apps/desktop/test/korean-pane.ts#Received`), and a case that fails names the line and both byte strings in hex. What produced its failure in #1383's run was not shown: no run reproduced it, and G1's record kept no message.

**G7, the class of usage-panel's cases** (executed). `grep -n mousePressed apps/desktop/test/*.ts` lists each case that sends a press through raw input. Five send a left press and its release apart at the middle of an element read once from its box, and their fact needs the press to land on that element: usage-panel's two of G3, usage-panel's case "follows at once a pane the person brings in front …", whose press on the first pane's terminal must put that pane in front, `apps/desktop/test/inspection-sheet-view.test.ts`'s case whose line press is held while the lapsed work item is pinned, and `apps/desktop/test/theme-controls.test.ts`'s case whose press is held while an account is added and the window blurs. The others press the page as it stands for another fact: `hand-git-view.test.ts` presses a control that holds `aria-disabled="true"`, which a wait for an enabled element would never press, `pane-links.test.ts` presses a point of a terminal's text away from a link's card, and `editor-korean.ts` and `korean-file-edit.ts` press during a composition. `built-app-presses.ts` is the click itself. `git grep -n -i 'sent apart'` over `apps/desktop` and `docs` also prints `apps/desktop/test/built-app.ts`'s comment on `BuiltApp#rawInput`, which names "a press and its release sent apart" among raw input's uses, and the comments of the five cases.

**G8, file sizes** (executed). `wc -l`: `apps/desktop/test/built-app.ts` 790 lines, `apps/desktop/test/built-app-presses.ts` 322, `apps/desktop/test/usage-panel.test.ts` 344. `scripts/file-sizes.mjs` names a file under `apps/desktop/test` past 800 lines and refuses one past 1000.

**G9, the issue holds two subjects** (judged from G3, G4 and G6). Usage-panel's two cases fail where the click of a press held across a daemon's draw opens nothing, the press having been sent at a point read once with no wait and no note. Korean-input's cases hold no such press, and their failure was not reproduced. The two share only that each failed once beside other runs.

## What the daemon could do beyond the issue

- **Keep each failed case's message beside its times** (beyond the scope). The case-times record and the gate's kept runs hold each case's state and time and no message, and a run that names no `OWLERY_CASE_TIMES` file keeps no record at all, so G1's two failures left no message to trace. The daemon sees every run on the machine and could keep the message of each case that failed, and name each case that failed in a whole run and passed alone. Drafted as a follow-up.
- **Read a failure against the kept runs before calling it load** (beyond the scope). The daemon could answer, for a case that failed once, how often it failed across the kept whole runs and at what load, as G2 did by hand. It belongs with the item above.
- **Name a raw press-and-release case when it is added** (beyond the scope). `apps/desktop/scripts/case-candidates.mjs` prints candidates for a proofer to judge; a press and release sent apart through raw input, aimed at an element, is such a candidate. The rule change of this work states where the press goes, and review reads it; a printed candidate is a separate mechanism, to be weighed after this work's runs show what it catches.

## Scope

In:

1. **The harness's held press, in a module of its own, `apps/desktop/test/built-app-held-press.ts`.** `BuiltApp` gains a press whose release the case sends later (H1). It waits for its element as `BuiltApp#click` waits, notes the press and the release in the page with the same note `click` writes, and a `BuiltApp#until` that fails after it names where the press and the release landed (H2). `built-app.ts` keeps one method that calls into the module, and its comment on `BuiltApp#rawInput`, which names a press and its release sent apart among raw input's uses, names the held press for such a press aimed at an element. Its cases are shown red as contract rule 15 asks: against a page that moves its element between the box's read and the press, a raw press lands elsewhere and the held press waits or is sent again (S1); against a release that lands off the element, the failure names it (S2).
2. **`apps/desktop/test/usage-panel.test.ts`'s held-press cases of G7 press through H1** (S3). Each keeps its fact: what the panel or the meter draws while the button is down, and, for G3's two, that the click opens what it was made on. `pressPoint` goes, since no case uses it; `pressedStands` and the mark it reads stay where a case still reads them. Each case's comment on its press says what it now sends.
3. **The two other members of G7's class press through H1** (S4): `apps/desktop/test/inspection-sheet-view.test.ts`'s held line press and `apps/desktop/test/theme-controls.test.ts`'s held press on the Accounts dialog.
4. **The rule of `docs/testing.md` *Waits* names where a held press goes**, in both editions (`## Rule changes`).

Out:

- **Korean-input's failure.** G6 and G9: it shares no mechanism with usage-panel's, and no run showed what produced it, so no change can be framed for it. The frame proposes the cut: this work item keeps usage-panel, and korean-input goes to an issue of its own whose first *Done when* is the trace (`plan.md` *Alternatives considered*; the draft is in the hand-back). The orchestrator decides the cut.
- **The other raw presses of G7.** They press the page as it stands, and the rule keeps raw input for them.
- **The renderer's hold** (`apps/desktop/src/renderer/press.ts`). G5 found it holding the draw in each run where the press arrived on its element; nothing here shows it wrong.
- **Keeping failure messages across runs.** *What the daemon could do beyond the issue*, drafted as a follow-up.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 | Given an element that the page moves after a case read its box, when the case sends a held press at it, then the press is sent only once the element holds still at two frames in a row, and a press that landed on another element reaches no listener of the page under the window's capture phase and is sent again, within the case's bound. | A case of the held press, shown red against the raw press at a box read once. |
| S2 | Given a held press whose release lands off its element or whose click does not reach it, when the case's next `BuiltApp#until` runs out, then its failure names the selector aimed at, what the press arrived on, and where the release landed, in the words `click`'s misses use. Where the press and its click reached the element, it adds nothing. | A case of the held press, red with the note's words removed from the failure. |
| S3 | Given usage-panel's held-press cases of G7, when the file runs slowed, and in the whole built-app layer's run, then each case's press lands on its element: G3's two hold the panel's drawing while the button is down and their clicks open Alpha's view and Alpha's account dialog with Work chosen, and the third puts the first pane in front during the press. Where a press or release misses, the failure names where it landed. | `test/usage-panel.test.ts` run slowed repeatedly, and in the whole layer's run (*Phases*). |
| S4 | Given the pinned line's case and the Accounts dialog's held-press case, when each file runs slowed, then each case holds its fact as before, with its press sent through H1. | `test/inspection-sheet-view.test.ts` and `test/theme-controls.test.ts` run slowed, and in the whole layer's run. |

## User flow

The work changes no flow a user follows: it changes the suite's harness and cases, and the window's code is not touched.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `BuiltApp#press(selector, ms = STATE_MS)` waits, `ms` at most, until the element `selector` finds stands for a left-button press at its middle, as `BuiltApp#click` waits, sends the press alone, and answers an object whose `release()` sends the release at the same point. A press that lands on another element is kept from the page and sent again, as `click`'s is. Where the bound passes, it fails with `click`'s words for a press not sent or not reached. A `BuiltApp` call after the case ended fails at once, as every call does. | Phase 1's cases, and phase 2's cases (`test/inspection-sheet-view.test.ts`, `test/theme-controls.test.ts`). |
| H2 | After a held press, a `BuiltApp#until` that runs out adds to its message, as it does after `click`, the selector aimed at and where the press and the release landed, read from the page's note; it adds nothing where the click reached the element. | Whoever reads a failed run: the orchestrator's broad gate, the proofer, and a person reading the job's log. |

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: A case whose fact is a press of the page as it stands, such as a press of a disabled control, a drag or a composition, sends it through the harness's raw input.
  to: A case whose fact is a press of the page as it stands, such as a press of a disabled control, a drag or a composition, sends it through the harness's raw input. A case that sends a press and its release apart, to read the window while the button is down, and aims the press at an element, presses through `BuiltApp`'s held press, which waits as a click waits, notes where the press and the release landed, and has a failed wait name them. On 2026-12-18 usage-panel's case that held a press over the daemon's close of a pane, sent through raw input at a point read once, failed one slowed run of five with no word of where its press or release landed (#1450).
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 꺼진 컨트롤을 누르는 것, 끌기, 조합처럼 페이지가 서 있는 그대로 누르는 것이 사실인 테스트는 하네스의 날 입력으로 보냅니다.
  to: 꺼진 컨트롤을 누르는 것, 끌기, 조합처럼 페이지가 서 있는 그대로 누르는 것이 사실인 테스트는 하네스의 날 입력으로 보냅니다. 버튼이 눌린 동안 창을 읽으려고 누르기와 떼기를 따로 보내고 그 누르기를 한 요소에 겨누는 테스트는 `BuiltApp`의 눌러 두는 누르기로 누르며, 이 누르기는 클릭처럼 기다리고, 누르기와 떼기가 어디에 떨어졌는지 적어 두며, 기다림이 실패하면 그것을 말합니다. 2026-12-18에 usage-panel에서 데몬이 패인을 닫는 동안 누르기를 쥐고 있던 테스트는 한 번 읽은 점에 날 입력으로 누르기를 보냈고, 느리게 돌린 다섯 번 중 한 번 실패했으며, 그 누르기나 떼기가 어디에 떨어졌는지는 한 마디도 남기지 않았습니다(#1450).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The helper that reads a box's middle once for a raw press | `apps/desktop/test/usage-panel.test.ts#pressPoint` | H1 reads the point at the press, after the element holds still. Where a case still marks the element for `pressedStands`, the mark moves into that case or a helper that only marks. |

Framed 2026-12-18 by framer, before the build.
