# Review round 6: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: c3a7ee3716d9509d33a4fd7bc17a9a9e89788b81, fixes cc83c5914..c3a7ee371
```

This round answers the four findings of round 5 and reads phase 5 (#512) for the first time. The four closes hold. An open record of the sheet stays, takes its newest text and costs one read for each new sheet. A slow creation fails its own case alone. One pair of defects is left in the tests: the first four cases of the form file still stand on one opening of the form, and a sentence new in `docs/testing.md` says that no such case is left. Two smaller ones stand beside them, a wait that a case shortens itself and a new line of the sheet that no case holds.

The range holds one merge of the base, `c3a7ee371`, whose resolution changed nothing by hand. The round holds the work's diff against the tree as merged.

## Findings

### 1. Where the first case of the form file fails, two more fail after it, each past a wait of 30 s

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/work-item-form.test.ts:280`, `apps/desktop/test/work-item-form.test.ts:292`, `apps/desktop/test/work-item-form.test.ts:303`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts test/work-item-form-choice.test.ts test/held-answers.test.ts`, with every second case of the two files of the form failing at its first line; read `apps/desktop/test/work-item-form.test.ts:238`
```

Why it matters: #512 asks that "a case of the file that fails leaves no state the next case reads". The second, third and fourth case read the form that the first one opened, with the repository typed and the generated name it noted. After a failure the hook closes that form. The second case then waits 30 s for a sentence of a closed form, and the fourth 30 s for a field with no box. The third, by reading, waits the same way. So a slow first plan hands the reader four failures, which is what #512 reports. The other 18 cases of the file and the 11 of `work-item-form-choice.test.ts` stood each on its own: every other case was failed in turn, and no further one failed with it.

The change below opens the form in the case that finds none. With it, both runs of every other case failed at their probes alone.

```diff
--- a/apps/desktop/test/work-item-form.test.ts
+++ b/apps/desktop/test/work-item-form.test.ts
@@
   const creations = answersOwed(() => app);
+  /** The form open on the clone `named`, as the case before leaves it, or opened here where that case failed and the hook closed it. */
+  const namedForm = async (): Promise<void> => {
+    if (await app.evaluate<boolean>(`document.getElementById("work-item-dialog").open`)) return;
+    generated = (await openForm(named.repo)).name;
+  };
@@
   it("fetches the remote's branch the menu holds, and says the commit it is at", async () => {
+    await namedForm();
@@
   it("shows the branch of a name as it is typed, and asks the remote nothing for it", async () => {
+    await namedForm();
+    await says(`Fetched: origin/main is at ${named.remoteCommit.slice(0, 7)}.`);
@@
+    await namedForm();
     // The name is emptied with a key, as a person empties it.
```

```aicd
verdict: fixed 8090a42a4
answer: The change went in as the round gives it. In the third case the wait for "Fetched:" stands before the commit on the remote, so the form's fetch cannot take that commit. Every second case of the file failed at its first line, and then every other one: each run failed at its 11 probes alone, `Tests  11 failed | 11 passed (22)` for the half that begins at the second case, and in the other, which ran with `held-answers.test.ts`, the probes and finding 4's break. The changelog's bullet on a failed test names the form's tests too, and a later commit has the comment on the clone `named` say that the first cases share one opening while each of them passes. `trail/phases/phase-5.md:19` keeps what phase 5 built. Cases that drive another program: `apps/desktop/test/work-item-form.test.ts` "fetches the remote's branch the menu holds": the read at line 288 stands on the fetch answered, shown reached by the wait at line 287; `apps/desktop/test/work-item-form.test.ts` "shows the branch of a name as it is typed": the commit on the remote at line 301 stands on the form's fetch answered, shown reached by the wait at line 300, and the reads after the typing on the plan of the name, shown reached by the wait of `shows`; `apps/desktop/test/work-item-form.test.ts` "creates a work item named by the generated name": the key at line 315 stands on the form open with its plan, shown by the read of the open dialog in `namedForm` or by the wait of `openForm`, and the choice of the base on the plan of the generated name, shown reached by the wait at line 317
location: `apps/desktop/test/work-item-form.test.ts:137`, `apps/desktop/test/work-item-form.test.ts:286`, `apps/desktop/test/work-item-form.test.ts:299`, `apps/desktop/test/work-item-form.test.ts:312`
```

### 2. The new sentence of `docs/testing.md` and S10 say that every case makes what it goes on from, and cases of four other files do not

```aicd
severity: should
kind: acted-on record
regression: round-5#1
location: `docs/testing.md:50`, `docs/testing.ko.md:50`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md:52`
evidence: read `apps/desktop/test/draft-releases-view.test.ts:292`, `apps/desktop/test/notification-click.test.ts:131`, `apps/desktop/test/files-view.test.ts:329`, `apps/desktop/test/diff-view.test.ts:321`; executed the run of finding 1
```

Why it matters: the sentence came in with the fix of round 5's finding 1. The frame's item 10 asks for the hook, and the fix added cases that make what they need in the three files of the Files tab. The sentence then speaks of every built-app file. Whoever reads a failed run by it takes each later failure for a defect of its own. In `draft-releases-view.test.ts` "The dialog is open as the case before left it", and the hook closes that dialog after a failure, so the next case fails with it. The changelog says this rightly: "In other files, a test that reads a work item or a file the failed one made can still fail after it."

In `docs/testing.md`, in place of "A case that goes on from what the case before it leaves, such as an unsaved edit, a file's text or a commit, makes it where none stands.":

```text
A new case that goes on from what the case before it leaves, such as an unsaved edit, a file's text or a commit, makes it where none stands. Some older cases, such as those of `draft-releases-view.test.ts` and `notification-click.test.ts`, do not yet, and fail with the case before them.
```

In `docs/testing.ko.md`, in place of "앞 테스트가 남긴 것, 이를테면 저장하지 않은 편집이나 파일의 글이나 커밋에서 이어지는 테스트는 그것이 없으면 스스로 만듭니다.":

```text
앞 테스트가 남긴 것, 이를테면 저장하지 않은 편집이나 파일의 글이나 커밋에서 이어지는 새 테스트는 그것이 없으면 스스로 만듭니다. `draft-releases-view.test.ts`와 `notification-click.test.ts`의 테스트처럼 예전에 쓴 몇몇은 아직 그러지 않아서, 앞 테스트가 실패하면 함께 실패합니다.
```

In S10 of `frame/design.md`, in place of "and a case that goes on from what an earlier one made makes it itself where it is missing":

```text
and in `file-edit`, `workflow-edit`, `unsaved-edit-kept` and `work-item-form` a case that goes on from what an earlier one made makes it itself where it is missing
```

The last of the four names holds once finding 1 is fixed.

```aicd
verdict: fixed 18b48fe73
answer: Both sentences went in as the round gives them but for one word: the older cases "can fail" with the case before them, since a case that fails after it left what the next one needs does not take the next one with it. S10 of `frame/design.md` holds the round's words since the orchestrator's commit of this record. Both files the sentence names were opened: "The dialog is open as the case before left it" in `draft-releases-view.test.ts`, and "The click of the case before put the agent's pane in front" in `notification-click.test.ts`.
```

### 3. Two cases of the form's choice hold a worktree back for 10 and 13 seconds inside a wait of 30

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/work-item-form-choice.test.ts:107`, `apps/desktop/test/work-item-form-choice.test.ts:385`, `apps/desktop/test/work-item-form-choice.test.ts:408`
evidence: read `apps/desktop/src/renderer/form.ts:444`, `apps/desktop/test/work-item-form.test.ts:918`
```

Why it matters: in the first of the two the creation joins a fetch that the daemon gives up after 10 s. In the second the page sends the creation only once the held answer came, 13 s after the press. The wait for the worktree starts at the press, so 20 s and 17 s are left for the step itself, where every other state has 30 s. The case beside them, "creates while the fetch is under way", gives its worktree those seconds on top. On a slow machine these two run out first, in the file whose waits the phase set right.

```diff
--- a/apps/desktop/test/work-item-form-choice.test.ts
+++ b/apps/desktop/test/work-item-form-choice.test.ts
@@
-  /** Presses Create and waits for the worktree the form names, and then for the view of the work item the issue's title names. */
-  const created = async (title: string): Promise<void> => {
+  /** Presses Create and waits for the worktree the form names, `heldMs` longer than for any state where the case itself holds the creation back so long, and then for the view of the work item the issue's title names. */
+  const created = async (title: string, heldMs = 0): Promise<void> => {
@@
-      await worktreeMade(worktree);
+      await worktreeMade(worktree, STATE_MS + heldMs);
@@ the case "answers after the keep"
-      await created(ISSUES[2]?.title ?? "");
+      await created(ISSUES[2]?.title ?? "", 10_000);
@@ the case "answers before the keep"
-      await created(ISSUES[2]?.title ?? "");
+      await created(ISSUES[2]?.title ?? "", 13_000);
```

`STATE_MS` comes from `./waits`.

```aicd
verdict: fixed db54a6c4c
answer: The change went in as the round gives it, with the import of `STATE_MS`. The seconds are what each case itself holds: ten of the daemon's fetch that the creation joins (`src/daemon/worktree-bases.ts`), and thirteen of the answer the case holds before the page sends the creation (`src/renderer/form.ts`). No wait for a state got longer, and the limit of a case stays, so the two waits together can still pass it, as phase 5's record says. No run shows the old bound failing: that takes a creation of 17 s or more, and the grounds are the read. Cases that drive another program: `apps/desktop/test/work-item-form-choice.test.ts` the two cases of a fetch under way: the press of Create in `created` stands on the fetch asked and not answered, shown by the reads at lines 385 and 408 after the choice of the base, which the page shows in the same call; the wait for the view on the worktree made, shown reached by line 112; the read of the status line on the view in front, shown reached by line 113
location: `apps/desktop/test/work-item-form-choice.test.ts:108`, `apps/desktop/test/work-item-form-choice.test.ts:386`, `apps/desktop/test/work-item-form-choice.test.ts:409`
```

### 4. No case fails where an open line of the sheet leaves out a record that it names only now

```aicd
severity: should
kind: unforeseen defect
regression: round-5#2
location: `apps/desktop/src/renderer/sheet.ts:132`, `apps/desktop/test/held-answers.test.ts:529`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-answers.test.ts test/inspection-sheet-view.test.ts test/approval-line.test.ts`, with `readShownAgain` keeping the paths that stood open in place of those the line names now
```

Why it matters: `readShownAgain` came in with the fix of round 5's finding 2, so that an open record stays, as S15 now says. It also takes up each path the line names only now, as where a stage writes one more file while its record stands open. The code does so, and the round saw it. With that line broken, each case of the three files that ran passed, but for the ones that hold round 5's finding 3. A person would then read one file under a line that names two.

The case below passes at the target and fails with the break, at its last wait. It goes after "keeps a record that was open before the sheet read anew".

```ts
    it("shows a record that an open line names only now beside the one that stood open", async () => {
      await keep();
      await openView(found);
      await app.click("#place-tabs .tab.back .label");
      await app.until(`document.querySelector('${ROUND} .show')`, "the sheet with round 1's line");
      await app.click(`${ROUND} .show`);
      await app.until(`document.querySelector('${ROUND} .record-text')?.textContent.includes("Review round 1")`, "round 1's record");
      await readsAnew();
      // The worktree holds no file of the second path, so the daemon refuses it, and the refusal stands under it.
      await value(`(() => { const at = window.__late.kept.findIndex((text) => JSON.parse(text).type === "backRecords"); const answer = JSON.parse(window.__late.kept[at]); const stage = answer.records.left.find(({ kind, round }) => kind === "round" && round === 1); stage.paths = [...stage.paths, "trail/rounds/round-1-more.md"]; window.__late.kept[at] = JSON.stringify(answer); })()`);
      await answers();
      await app.until(`document.querySelectorAll('${ROUND} .record-path').length === 2 && document.querySelector('${ROUND} .record-text')?.textContent.includes("Review round 1") && document.querySelector('${ROUND} .record-refused')`, "both paths under the line, the new one with the daemon's refusal");
    });
```

```aicd
verdict: fixed 03839e811
answer: The round's case went in as it stands. Seen red with `readShownAgain` keeping the records that stood open in place of those the line names now: it alone of the file failed, at `the window never showed both paths under the line, the new one with the daemon's refusal`. `sheet.ts` did not change. Cases that drive another program: `apps/desktop/test/held-answers.test.ts` "shows a record that an open line names only now": the press at line 567 stands on round 1's line drawn, shown reached by the wait at line 566; the ask anew at line 569 on the record shown, shown reached by the wait at line 568; the change of the kept answer at line 571 on both answers kept back, shown reached by the two waits of `answerKept` in `readsAnew`; the last wait is itself the read
location: `apps/desktop/test/held-answers.test.ts:562`
```

## Confirmations

```aicd
confirms: round-5#1
```

What holds: `unsaved-edit-kept.test.ts` with its first case failing at its last line failed at that probe alone, where it failed twelve at round 5's target. `file-edit.test.ts` with "waits with "Save" while its save is on its way" failing while a commit hook holds the commit, a state the close does not name, failed at that probe alone too, so the hook's last act runs over a commit that is held. The hook runs for a failed case only. Its new act adds its own failure to that case and hides none, and its limit grew by the bound of the act's steps. A case that passed is not touched. The cases that now make what they need read first whether it stands, so with every case passing they do what they did.

```aicd
confirms: round-5#2
```

What holds: a record opened before the sheet asks anew, and one opened while it waits, stays open and is read again. The round tried each state it was asked to look at:

- Text older than the row above it: it stands until its answer comes, as the frame says. An older answer that arrives after the newer one is let go.
- A read of the record that is refused: the refusal takes the text's place, and the next reading of the sheet brings the text back.
- The calls: one for each open record at each sheet drawn anew, and one after four asks in a row whose answers were kept back. By reading, a list that changes nothing asks for none.
- Another work item's sheet with a line of the same round shows no record. The records go as the view is left, and "keeps a record that was open" fails where they never do.
- The scroll: a later round added below leaves the text where it was. A second finding in the round above it moves the text by the 50 px of that finding. The text stood closed in that moment before, so nothing got worse.

```aicd
confirms: round-5#3
```

What holds: with a press that reads the records of the waiting request and a scroll that waits for the answers, the two cases with the added lines fail.

```aicd
confirms: round-5#4
```

What holds: *Operational impact* names #2187 beside #1636 as finished by the third pull request, and the phase cells name each row of `## Rule changes` by its rule.

What matched: does phase 5 do what #512 asks, but for finding 1. A creation held for 40 s in "checks out a local branch the person picked", with every other case failing beside it, failed that case alone, while its answer came under later ones. The frame's answer to "slow or lost" is slow, and each creating case now says whether the worktree or the view did not come.

What matched: does the page loaded again hide anything. It runs only where the wait for a creation did not end, so the case has failed already, and it runs after the case built its message. A creation that was answered leaves the page as it is. What it keeps from later cases is the late answer, which a person does meet; #2196 holds that.

What matched: do the cases of K14 and #440 still fail where the app is broken. Both compare the first text wholly in sight, and each asks that the list was drawn anew in between. A list set back to its highlighted row, or scrolled to the control with the keyboard, moves that text by more than a pixel. The phase saw both red, at 82 and 138 px, and the round read the two expressions and took no run of its own for them.

What matched: does what worked before still work in the form's cases. No fact of the base's cases went. The issue another work item carries is asserted in the case that makes that work item, the hand-over's case now counts one branch in its own clone, and the search's case reads the calls of its clone from its start on.

What matched: the frame's words of this range in S11, S15, F6 and *Alternatives considered*, and the changelog whole. The daemon orders creations by the name of the folder (`apps/desktop/src/daemon/change-queue.ts`), as the plan's row now says. Each sentence of the changelog holds at the target. Its sentence on a slow creation holds as it stands, and its sentence on other files is the one `docs/testing.md` lacks.

What matched: the choices the phase made where the frame left them open. The page loaded again, the calls of `gh` told apart by the clone and the wait on the base's `README.md` each do what the record says.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed three lines:

- `paired`, the two cases of `work-item-form-choice.test.ts` on a fetch under way: both stand. In one the keep answers before the fetch and in the other after it, and the status line is written by whichever comes last.
- `unasserted`, "opens the finding the person sees": it stands. Each of its three waits names the finding's own words in the Changes tab, and the break of round 5's finding 3 turns it red.
- `unasserted`, "says under the field why a search was refused": it stands. Its waits hold the refusal's whole sentence and then the issue found, and only its clone changed here.

One subject: `apps/desktop/test/built-app.ts` The hook gained the act a file hands it, and the file stays the start, the calls, the stop and the hook of the built app.

One subject: `apps/desktop/test/file-edit.test.ts` What it gained is what its own cases start from.

One subject: `apps/desktop/test/held-answers.test.ts` Its cases are on a press while answers arrive, and the ones it gained are on the sheet in that moment.

One subject: `apps/desktop/test/unsaved-edit-kept.test.ts` It gained what two of its own cases start from.

One subject: `apps/desktop/test/work-item-form.test.ts` It holds the form, and what the two files of the form share went into `apps/desktop/test/form-creations.ts`.

One subject: `apps/desktop/test/workflow-edit.test.ts` What it gained is the commits and the second work item its own cases start from.

Cases that drive another program:

- `apps/desktop/test/held-answers.test.ts` "opens the finding the person sees": the press at line 476 stands on the records handed over and the ledger kept back, shown reached by the two waits of `answerKept` in `readsAnew`
- `apps/desktop/test/held-answers.test.ts` "shows a stage's record": the second ask at line 523 stands on the record shown, shown reached by the wait at line 522; the read at line 526 on the page past its frames, shown reached by `FRAMES_PAST`
- `apps/desktop/test/held-answers.test.ts` "keeps a record that was open": the ask at line 540 stands on the record shown, shown reached by the wait at line 538; the reads at lines 546 and 547 on the second answer kept back, shown reached by the wait at line 544; the ask at line 556 on the sheet without the line, shown reached by the wait at line 555; the read at line 559 on the line drawn again, shown reached by the wait at line 558
- `apps/desktop/test/held-answers.test.ts` "marks the stages of a place": the read at line 568 stands on the round marked, shown reached by the wait at line 567; the read at line 572 on the page past its frames, shown reached by `FRAMES_PAST`
- `apps/desktop/test/unsaved-edit-kept.test.ts` "marks the tab": the reload stands on the edit kept by the daemon, shown reached by the read at line 286 or by the wait of `kept` after the typing
- `apps/desktop/test/unsaved-edit-kept.test.ts` "hands over the read taken after a save" and "hands over again at the person's second word": the typing stands on the file drawn, shown reached by the wait of `open`
- `apps/desktop/test/file-edit.test.ts` "saves a tracked file at" and the cases that call `openAs`: the typing stands on the text drawn, shown reached by the waits of `open` and `openAs`; "keeps a marked line marked": the press of the commit on its line in the view, shown reached by the wait at line 371
- `apps/desktop/test/workflow-edit.test.ts` its cases that call `commitFresh`: the choice of the module stands on the menu that offers it, shown reached by the wait of `freshOffered` at lines 614 and 630; its cases that call `commitRoundOn` open the file after the commit, whose text `open` waits for
- `apps/desktop/test/work-item-form.test.ts` its helper `create`: the press at line 172 stands on the plan of the form's clone, shown reached by the wait of `openForm` at line 124; the wait for the view at line 174 on the worktree made, shown reached by line 173
- `apps/desktop/test/work-item-form.test.ts` "adds an issue to the pick" and "asks in Open once one issue is picked": the reads after Create stand on the form closed, shown reached by the waits at lines 579 and 637
- `apps/desktop/test/work-item-form.test.ts` "creates in one repository while a creation in another is held": the page loaded again at line 751 stands on the held creation at work, shown reached by line 746; the second creation on the first still held, shown by the read at line 755; the read at line 762 on the late answer taken, shown reached by the wait at line 761 for the lists the daemon sends after it
- `apps/desktop/test/work-item-form.test.ts` "keeps the Issue field's list": the read of the place at line 783 stands on the thirteen rows and the scroll, shown reached by the wait at line 777 and the call at line 781; the read at line 787 on the field drawn anew, shown reached by the wait at line 786
- `apps/desktop/test/work-item-form-choice.test.ts` its helper `created`: the press at line 110 stands on the issue picked with its branch, shown reached by the wait at line 86; the wait for the view on the worktree, shown reached by line 111 (finding 3 is on its bound)
- `apps/desktop/test/keyboard-place.test.ts` K14: the read at line 264 stands on the list drawn anew, shown reached by the wait of `redraw`
- none in `apps/desktop/test/form-creations.ts`, `apps/desktop/test/reading-place.ts` and `apps/desktop/test/built-app.ts`: they hold the acts and the waits that the cases above call; `apps/desktop/test/chain-stages.ts` lost a word

## Nits

| What differs | Location |
|---|---|
| Item 11 says that a case reads the calls of the stand-in "since its own start". The build reads the calls made in the case's own clone, as phase 5's record says | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md`:21 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified`, and in it the two files of the form beside every other built-app file | `gaps.md` rows 4 and 5 | the orchestrator, by the broad gate |
| Five whole runs of the layer on the hosted runner, which #512 asks for | `frame/questions.md` Q2 | the orchestrator, by the ten hosted jobs of Q2 |

## Probes

Each ran in a clone at the target, in `apps/desktop` through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`. The probes of the sheet stand in the describe of #2187 of `held-answers.test.ts` and use its helpers.

| Command | Result |
|---|---|
| Every second case of the two files of the form failing at its first line, the first among them, at the target | Of the cases left to run, two failed: "fetches the remote's branch the menu holds" after 30 s and "creates a work item named by the generated name" after 30 s (finding 1). The five left in `work-item-form-choice.test.ts` passed |
| The same in `work-item-form.test.ts`, with the change of finding 1 | The probes alone failed |
| Every other case of the two files failing, with the change of finding 1, and one creation held for 40 s | The probes and the held case alone failed, at `the window never showed the view of the work item ample-sparrow, once its worktree stood` |
| `unsaved-edit-kept`, its first case failing at its last line | The probe alone failed |
| `file-edit`, "waits with "Save" while its save is on its way" failing while the commit is held | The probe alone failed |
| A record open, four new readings answered, then four asked in a row and answered once | Four reads of the record, none while the four waited, then one |
| A record open, its second read refused, then a new reading | The refusal in the text's place, then the text again |
| A record open, read twice, the answers handed over in the wrong order | The newer text stands |
| A record open and scrolled into, then a second round below, then a second finding in the round above | The text at 46.7 px, 46.7 px and 96.3 px from the window's top |
| A record open, then another work item's sheet with a line of round 1 | "Show the record", and no text |
| The records let go neither at the ask for another work item nor as the view is left | "keeps a record that was open" failed, and "asks again for its records" of `inspection-sheet-view.test.ts` |
| The two breaks of round 5's finding 3, with the one of finding 4 | "opens the finding the person sees" failed at `the finding the sheet drew, with the ledger alone kept back`, "marks the stages of a place" at `expected [] to deeply equal [ 'round marked' ]`, and the case of finding 4 |
| A creation held, the form closed and opened anew with a name typed, the creation let go | The new form closed, and the view of the first work item in front (#2196) |
| `node apps/desktop/scripts/limits.mjs`, `node scripts/documents-check.mjs` | Exit 0 |
