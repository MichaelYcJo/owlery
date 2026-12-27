# Review round 1: 1798364832-a-held-press-is-not-lost

```aicd
target: 648d4386d against origin/release/next
```

## Findings

### 1. No case fails where the window drops what a sign-in's pane printed during a press

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/renderer.ts:558`, `apps/desktop/test/held-dialogs.test.ts:308`
evidence: executed `agentic mutate src/renderer/renderer.ts --replace "      joinSignIn(message.requestId, message.session.id);" "" --tests "node scripts/test-in-electron.mjs test/sign-in-pane.test.ts test/answers.test.ts test/press.test.ts"`
```

Why it matters: scenario S11 of `frame/design.md` promises that the output of a sign-in's pane is written whole, also where its `started` waited for a press. The code keeps the promise. It rests on one line of the handlers' table, `HANDLERS.started.joins`, which tells the pane at the arrival. With that line taken out, the cases on both sides of it pass, because `apps/desktop/test/sign-in-pane.test.ts:32` calls `joinSignIn` itself. The other cases that sign in, in `apps/desktop/test/theme-controls.test.ts`, hold no press while the answer arrives. The pane asks for no replay, so a later edit that loses the line loses the first words of the sign-in for a person who held a button as the pane started, and the suite says nothing.

The case below goes to the end of the `describe` of `apps/desktop/test/held-dialogs.test.ts`. It passed at the target and failed with the line taken out (`## Probes`).

```ts
  it("writes what a sign-in's pane printed during a press once the press ended (#2072, S11)", async () => {
    await countAnew();
    // No sign-in starts: the case answers the request itself, as the daemon would.
    await value(`window.__late.swallow = ["addAccount"]`);
    await app.click("#accounts-button");
    await app.until(open("accounts-dialog"), "the Accounts dialog");
    await app.click("#accounts-add");
    await app.until(`window.__late.sent.some(({ type }) => type === "addAccount")`, "the request of an account");
    const held = await app.press("#accounts-close");
    await value(`(() => {
      const { requestId } = window.__late.sent.findLast(({ type }) => type === "addAccount");
      const session = { id: 990_001, kind: "claude", alive: true, workItemId: null, signsIn: 990_001, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null };
      window.__late.hand(JSON.stringify({ type: "started", requestId, session }));
      window.__late.hand(JSON.stringify({ type: "output", id: 990_001, data: "Open this link to sign in" }));
    })()`);
    await held.release();
    await app.until(`!${open("accounts-dialog")}`, "the dialog closed by the press");
    await app.click("#accounts-button");
    await app.until(`document.querySelector("#accounts-terminal .xterm-rows")?.textContent.includes("Open this link to sign in")`, "the pane's first words in the terminal");
    await app.click("#accounts-close");
  });
```

```aicd
verdict: fixed 3b9f1c8f9
answer: The case of the finding stands in `apps/desktop/test/held-dialogs.test.ts` as proposed, and is red at its wait for the pane's first words with `joinSignIn(...)` taken out of `HANDLERS.started.joins`. The same commit answers the order this round names of a refusal and the event of its dialog's close: `takePublishDraftRefusal`, `takeAdoptionsRefusal`, through which the refusal of `takePublishMark` comes, and `takeStageModelAnswer` take no refusal for a closed dialog, so the status line says it whichever comes first. One case hands each refusal over before and after the event, and is red with each of the three lines taken out. Three other dialogs keep the order's gap, which `gaps.md` names. Cases that drive another program: `apps/desktop/test/held-dialogs.test.ts` "writes what a sign-in's pane printed during a press once the press ended": the press at line 320 stands on the page's own request, shown reached by the wait at line 319, and the read at line 330 stands on the dialog closed by that press, shown reached by the wait at line 328; `apps/desktop/test/held-dialogs.test.ts` "says in the status line what the daemon refused of a press whose dialog closed since": each refusal stands on the page's own request, shown reached by the wait at line 380, and in the second order on the event of the close, shown reached by the promise at line 383, and the read at line 386 stands on a refusal the page takes in the evaluation before it.
```

### 2. Two comments disagree on which repositories a registration is compared with

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/records.ts:16`
evidence: read `apps/desktop/src/renderer/view/records.ts:16`, `apps/desktop/src/renderer/form.ts:106`, `apps/desktop/src/renderer/form.ts:117`, `apps/desktop/src/renderer/form.ts:460`, `apps/desktop/src/renderer/form.ts:470`
```

Why it matters: the comment of `registered` says that it is given the repositories the window held when the answer arrived. The change has `afterRegistration` hand it the ones held when the request was sent, and says so in `form.ts`. A builder who follows the older comment hands over the lists as they are at the answer. By then the `inbox` that a press did not hold back has listed the new repository, so the function finds none gained. For a person who typed a folder inside the repository, the dialog of the records place then does not open. The code itself is right, and only the comment is to change.

```ts
/**
 * The repository a registration of `folder` was answered for, given the
 * repositories the window held before the lists carried it and the ones it
 * holds now. Those before are the ones held as the request was sent, or, for
 * lists that came after the answer was taken, the ones held then. It is the
 * one the lists gained, and where they gained none, the repository
 * whose folder is the one typed. None otherwise: a folder inside a
 * repository names it only to the daemon, which may read another
 * repository there than the one the lists hold above it.
 */
```

```aicd
verdict: fixed 3b9f1c8f9
answer: The comment of `registered` holds the finding's text, read against `afterRegistration` and `takeLateRegistration` of `apps/desktop/src/renderer/form.ts`: the first hands it the lists held as the request was sent, and the second those held as the answer was taken.
```

## Confirmations

What matched: every answer and refusal of the five dialogs the issue names is taken through one intake and waits for the end of a press, at `apps/desktop/src/renderer/answers.ts:45` and `apps/desktop/src/renderer/draws.ts`, read with each handler of `apps/desktop/src/renderer/renderer.ts` and answered in the cases of S1, S2, S3 and S7 of `apps/desktop/test/held-dialogs.test.ts`.

What matched: one place says what waits. A kind of message in neither list of `apps/desktop/src/renderer/answers.ts` waits, and a kind with no handler does not compile. The cases are those of `apps/desktop/test/answers.test.ts`.

What matched: the hold ends. It ends at the release, at a cancelled press, at a pointer move with the main button up, at the release of the next press, and ten seconds after the window lost the focus, read in `apps/desktop/src/renderer/press.ts` with the cases of `apps/desktop/test/press.test.ts`. The menu's part of the hold ends once no `select:open` matches, which a removed or hidden field no longer does.

What matched: a refusal that a press on the dialog's own "Cancel" kept is said. The event of the dialog's close came before the kept answer in each of the probe's presses, so the request was already let go and the status line said the refusal. `trail/phases/phase-1.md` says that the event can come later than that task. This round saw that order only where a script closed the dialog and no press did.

What matched: a handler that throws takes no other kept answer with it, and an answer whose handling asks for another draw keeps the order, at `apps/desktop/src/renderer/press.ts:148`, read with its cases.

What matched: the changed case of `apps/desktop/test/carry-dialog.test.ts` still has the plan arrive under a press. The carry is answered before the button goes down at line 333, the plan is let go at line 334, and the wait at line 335 counts its arrival before the release at line 336.

What matched: the seams the diff touches are each broken by a claim of `trail/phases/phase-1.md`, but for the one of finding 1, which this round broke.

What matched: what the comments, both editions of `docs/architecture.md`, `changelog.md` and `gaps.md` name as still drawn under a press agrees with the handlers, each read against its own code. Finding 2 is the one sentence of the tree that the change contradicts.

Cases that drive another program:

- `apps/desktop/test/held-dialogs.test.ts` "closes the <name> dialog at a press of its button": the press at line 95 stands on the daemon's answer kept in the page, shown reached by `answerKept` at line 90; the read at line 108 stands on the kept answer taken, shown reached by the frames at line 107; the read at line 177 stands on the click and the answer of one evaluation at line 175.
- `apps/desktop/test/held-dialogs.test.ts` "closes the dialog where the daemon refuses its request during the press": each press stands on the refusal kept in the page, shown reached by `answerKept` at lines 90 and 200; the press at line 199 stands on the files drawn and the mark read, shown reached by lines 195 and 196.
- `apps/desktop/test/held-dialogs.test.ts` "asks the daemon nothing more for a closed dialog": the answers at lines 238 and 244 stand on the page's own request, shown reached by the wait at line 235.
- `apps/desktop/test/held-dialogs.test.ts` "does at a press of a dialog's main button what the person saw under it": the reads at lines 256 and 266 stand on the answer drawn after the click, shown reached by the waits at lines 255 and 265.
- `apps/desktop/test/held-dialogs.test.ts` "opens no dialog again and draws nothing where the lists that arrive after the answer": the press at line 275 stands on the kept answer, shown reached by `answerKept` at line 90; the reads after the release stand on the closed dialog, shown reached by the wait at line 280.
- `apps/desktop/test/held-dialogs.test.ts` "keeps an open menu of the form open where the plan arrives": the answer at line 298 stands on the open menu, shown reached by the wait at line 297; the read at line 301 stands on the span at line 300, which a slower page makes weaker and which then fails nothing.
- `apps/desktop/test/held-answers.test.ts` "draws the lines of the files a drag reaches before its release": the changed lines hand over the answer at line 342, which stands on it kept back and on the drag's lines drawn, shown reached by the waits at lines 336 and 341; the close at line 348 stands on the pane in front, shown reached by the wait at line 346.
- `apps/desktop/test/held-answers.test.ts` "puts the inspection sheet in front at a press of its tab": the press stands on the tree's answer kept back, shown reached by the `keptBack` of `toTree`; the read stands on the sheet in front, shown reached by the wait at line 418.
- `apps/desktop/test/held-answers.test.ts` "raises the notification of a chain that stopped at once": the press stands on the finding drawn, shown reached by the wait for `DRAWN`; the reads under the press stand on the evaluation before them, which ends after the lists are taken; the last read stands on the line drawn anew, shown reached by the wait before it.
- `apps/desktop/test/held-answers.test.ts` "opens the dialog of the records place for a repository registered by a folder inside it": the press stands on the registration's answer kept back and on the lists that hold the repository, shown reached by `keptBack` and the wait after it; the end stands on the dialog open, shown reached by the wait after the release.
- `apps/desktop/test/carry-dialog.test.ts` "The button of a row goes down before the plan", part of a longer case: the press at line 333 stands on the plan asked and held back, shown reached by the wait at line 332; the release at line 336 stands on the plan arrived, shown reached by the wait at line 335.
- none in `apps/desktop/test/late-answers.ts`: a helper, whose `answerKept` and `keptBack` are the waits named above.
- none in `apps/desktop/test/answers.test.ts`, `apps/desktop/test/press.test.ts` and `apps/desktop/test/sign-in-pane.test.ts`: units in the case's own process.

One subject: `apps/desktop/src/renderer/renderer.ts` is the window's root, its table of handlers with the wiring of the parts, and the list of what waits and the intake went to a module of their own.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the files that read the change and that the phase did not run pass at the target | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/renderer/renderer.ts --replace "      joinSignIn(message.requestId, message.session.id);" "" --tests "node scripts/test-in-electron.mjs test/sign-in-pane.test.ts test/answers.test.ts test/press.test.ts"` | SURVIVED: no case failed. |
| `node scripts/test-in-electron.mjs test/test_tmp_refusal.test.ts`, one case that sends a publish, holds a press on "Cancel", hands the page the refusal and lets go, 12 times over, and the case finding 1 proposes | Exit 0, 2 passed. In each of the 12 the dialog drew nothing under the press, closed at the release, and the status line said the refusal. |
| `agentic mutate src/renderer/renderer.ts --replace "      joinSignIn(message.requestId, message.session.id);" "" --tests "node scripts/test-in-electron.mjs test/test_tmp_refusal.test.ts -t S11 --bail 1" --timeout 0` | Red: "writes what a sign-in's pane printed during a press once the press ended" failed at its wait for the pane's first words in the terminal. |
| `<Electron> test_tmp_order.cjs`, `test_tmp_order_busy.cjs` and `test_tmp_order_frame.cjs`, a page of one dialog in the Electron the app is built with, the button pressed through the debugging port | At each of 180 presses the event of the dialog's close came before a task that the release had queued, also with 40 ms of work in the click. At each of 60 closes by a script it came after such a task. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | One line, on `apps/desktop/src/renderer/renderer.ts`, judged above. |
