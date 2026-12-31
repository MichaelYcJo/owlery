# Review round 5: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: cc83c5914b8e3a1c9e252056c68de2d52bd18302 against origin/release/next
```

This round reads phase 4: the inspection sheet while it reads anew (#2187), the chain by its stages (#1614) and the hook after a failed case (#1636, #512). The sheet acts on what a person sees in every state this round tried but one. The hook does its work in `apps/desktop/test/file-edit.test.ts`, and in `apps/desktop/test/unsaved-edit-kept.test.ts` it turns one failed case into twelve.

## Findings

### 1. One failed case of `unsaved-edit-kept.test.ts` now fails eleven others, which passed after it without the hook

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/unsaved-edit-kept.test.ts:278`, `apps/desktop/test/unsaved-edit-kept.test.ts:254`, `apps/desktop/test/file-edit.test.ts:315`, `docs/testing.md:50`, `docs/testing.ko.md:50`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts`, with `throw new Error("probe")` as the last line of the first case, once at the target and once without the hook's call of `letUnsavedEditsGo`; read `apps/desktop/test/file-edit.test.ts:302`
```

Why it matters: *Scope* item 10 and S10 promise that one failed case fails no other, and item 10 names this file. The file's first case hands its unsaved edit on to the second. The hook discards that edit after a failure, so the second case waits 30 s for a mark that never comes. It fails after its own reload, with the start screen in front. Each case after it presses a row of a tree that is not on the screen, until one opens the view by itself.

| The run with the first case failing at its last line | Result |
|---|---|
| At the target | 12 of 19 failed, in 342 s against a budget of 100 s for a file |
| Without the hook's new part | 1 of 19 failed, in 21 s |

So a slow machine that fails the first case hands the reader twelve failures again, which is what #1636 and #512 report.

`file-edit.test.ts` holds the same pair once. "saves a tracked file at" goes on from the edit that "refuses a save of a tracked file with no message" leaves, and the case on the marked line goes on from the commit. The build's probe failed the file's first case, which hands nothing on. The cases that hand an edit on were looked for by reading the first lines of each case in the files that type into the Files tab: `file-edit`, `unsaved-edit-kept`, `workflow-edit` and `korean-file-edit`. The two pairs are the ones found.

The fix leaves the hook as it is. A case that goes on from an edit makes it where none stands, and a failed case of `unsaved-edit-kept.test.ts` leaves the Files tab in front. With the changes below and both first cases of the pairs failing on purpose, `Tests  2 failed | 63 passed (65)`, and the two are the probes.

```diff
--- a/apps/desktop/test/unsaved-edit-kept.test.ts
+++ b/apps/desktop/test/unsaved-edit-kept.test.ts
@@ -251,6 +251,11 @@
     if (firstUserData !== "") rmSync(firstUserData, { recursive: true, force: true });
     made?.remove();
   }, STOP_MS);
+  // A failed case can leave the screen a reload starts on in front, and the cases after it open a file from the tree. Vitest runs the hook registered last first, so this one runs once the app is at rest.
+  afterEach(async ({ task }) => {
+    if (task.result?.state !== "fail" || !alive(app.pid)) return;
+    await viewFiles();
+  }, 4 * STATE_MS);
   afterEach(...atRestAfterFailure(() => app));
 
@@ -276,6 +281,13 @@
   });
 
   it('marks the tab "Files" after a reload of the page from the daemon\'s lists, opens the file with the kept text unsaved, handing nothing over for it, and lets the edit go at an undo back to the text read, the mark leaving at once and the next reload bringing no edit back (U1, U7)', async () => {
+    // The case before hands its edit on. Where it failed, the hook let that edit go, and this case makes its own.
+    if ((await keptEdit()) === null) {
+      await viewFiles();
+      await open("notes.txt");
+      await typeAtFirstLine(" typed on and on");
+      await kept("notes.txt", NOTES.replace("the first line", "the first line typed on and on"));
+    }
     await reload();
--- a/apps/desktop/test/file-edit.test.ts
+++ b/apps/desktop/test/file-edit.test.ts
@@ -313,7 +313,12 @@
   it("saves a tracked file at ⌘↩ with the message ⌘S moved the keyboard to, as one commit of that path alone with the person's identity and no trailer, which lapses the inspection and offers a new one in the file's head and at the view's foot (E4, Done when 1 and 2)", async () => {
-    // The edit the case before left stands unsaved; ⌘S with no message moves the keyboard to the field.
+    // The edit the case before left stands unsaved, or, where that case failed and the hook let it go, one this case types; ⌘S with no message moves the keyboard to the field.
+    if (!(await head()).unsaved) {
+      await open("notes.txt");
+      await caretAtEnd("the first line");
+      await app.type(CONTENT, " once");
+    }
     await app.click(`${CONTENT} .cm-line`);
--- a/docs/testing.md, after "so a case that reads those still reads what the failed one left."
+ A case that goes on from an unsaved edit of the case before it makes that edit where none stands, since the hook let it go.
--- a/docs/testing.ko.md, after "그것을 읽는 테스트는 남은 것을 그대로 읽습니다."
+ 앞 테스트가 저장하지 않고 남긴 편집에서 이어지는 테스트는 편집이 없으면 스스로 만듭니다. 훅이 그 편집을 놓아 주었기 때문입니다.
```

```aicd
verdict: fixed 58bfe5c07
answer: Each case that goes on from what the case before it leaves now makes it where none stands, and the hook takes the act by which a file puts back what its cases start from, `atRestAfterFailure(app, next)`, in place of a hook of each file. The class was searched by a run and not by reading alone: every second case of `unsaved-edit-kept`, `file-edit` and `workflow-edit` failed at its first line, and then every other one. That found what the reading had not: the text of `.env`, `notes.txt` and `crlf.txt` and the commit "fix: the first line" in `file-edit` and `unsaved-edit-kept`, the page's own count of refusals in `unsaved-edit-kept`, and in `workflow-edit` the round's model, the module `fresh` and the second work item. After the change each run failed at its probes alone, `Tests  33 failed | 32 passed (65)` and `Tests  32 failed | 33 passed (65)`. A third run had cases fail midway: with an edit handed on, a file changed on disk, a turn that holds the work item, a commit hook that refuses, a daemon ended and its successor started, a menu open and a low window. `file-edit` and `workflow-edit` failed at their seven probes alone, and `unsaved-edit-kept` at its four: `Tests  4 failed | 15 passed (19)`. One state stays open: a case that fails in the instant its daemon ended leaves its edit at the daemon that follows, and the next case then fails too; the probe that threw right after the kill showed it. `files-view.test.ts:272`, `files-view.test.ts:329`, `diff-view.test.ts:321` and `diff-view.test.ts:351` say in a comment that they go on from the tab as the case before left it. They hold no edit and lie outside item 10's three files, so they stay, and the hand-back names them. The nit's sentence of `trail/phases/phase-4.md:16` and the word `export` of `gatePassed` went in too. Cases that drive another program: `apps/desktop/test/unsaved-edit-kept.test.ts` "marks the tab "Files" after a reload": the reload stands on the daemon keeping the edit, shown reached by the read at line 286 or by the wait of `kept` after the typing; `apps/desktop/test/unsaved-edit-kept.test.ts` "hands over the read taken after a save": the typing stands on the file drawn, shown reached by the wait of `open`; `apps/desktop/test/unsaved-edit-kept.test.ts` "hands over again at the person's second word": the typing stands on the page loaded anew with its Files tab, shown reached by the waits of `reload` and `viewFiles`; `apps/desktop/test/file-edit.test.ts` "saves a tracked file at": the press of the line stands on the edit unsaved, shown by the read of the head or by the typing after the wait of `open`; `apps/desktop/test/file-edit.test.ts` "keeps a marked line marked": the press of the commit stands on its row, shown reached by the wait at line 371; `apps/desktop/test/file-edit.test.ts` the cases that open with `openAs`: the presses after it stand on the text drawn, shown reached by its own wait; `apps/desktop/test/workflow-edit.test.ts` the cases that call `commitRoundOn`: the caret or the menu after it stands on the round's model drawn, shown reached by the wait of `caretInModel` or of `menuShows`; `apps/desktop/test/workflow-edit.test.ts` the two that choose `fresh`: the choice stands on the module offered, shown reached by the waits at lines 614 and 630; none in `apps/desktop/test/built-app.ts`: the hook runs the act a file hands it; none in `apps/desktop/test/chain-stages.ts`: one word went
location: `apps/desktop/test/unsaved-edit-kept.test.ts:255`, `apps/desktop/test/file-edit.test.ts:229`, `apps/desktop/test/workflow-edit.test.ts:264`, `apps/desktop/test/built-app.ts:866`, `docs/testing.md:50`, `docs/testing.ko.md:50`
```

### 2. A record opened while the sheet reads anew closes by itself where the sheet asks once more before the first answers come

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/sheet.ts:57`, `apps/desktop/test/held-answers.test.ts:495`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/changelog.md:17`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-answers.test.ts`, with probe 1 of `## Probes` added to the describe of #2187
```

Why it matters: S15 and the changelog say that "Show the record" shows the record at once and that it stays shown as the answers come. `showBack` marks each line shown as `outdated` at every new ask, also a line the person pressed while the ask before still waited. The next answers then close it. The probe held both answers back, pressed "Show the record", saw round 1's record, and handed the page one more list. The record stood until the answers came, and then the button read "Show the record" again.

A person meets this where the work item moves twice in a short time on a slow machine, as where a round's commit is read and the chain takes its next stage. They read a record they have just opened, it goes, and nothing says why. This is the lost press of the issue in one more state. It costs a second press.

The fix keeps such a line, and asks for its text again, since the head may have moved between the two asks. The text on the screen stays until the new one comes. A record opened before the sheet asked anew still closes, as the changelog says. With the change the case below passes, and it is red at the target's `showBack`: `expected [ 'Show the record', null ] to deeply equal [ 'Hide the record', true ]`.

```diff
--- a/apps/desktop/src/renderer/sheet.ts
+++ b/apps/desktop/src/renderer/sheet.ts
@@ -53,9 +53,15 @@
   if (backAsked?.workItemId !== workItem.id || backAsked.key !== key || asksAgain(workItem.id, backAsked.hold, backAsked.refusal !== null)) {
+    const waited = backAsked !== undefined && (backAsked.records === null || backAsked.ledger === null);
     backAsked = { workItemId: workItem.id, key, hold: holdAtAsk(workItem.id), recordsRequest: request(), ledgerRequest: request(), records: null, ledger: null, refusal: null };
-    if (standing?.workItemId === workItem.id) for (const line of recordsShown.keys()) outdated.add(line);
-    else {
+    if (standing?.workItemId === workItem.id) {
+      // A line the person pressed while the ask before this one waited stays as the press left it, with its text read again.
+      for (const [line, records] of recordsShown) {
+        if (waited && !outdated.has(line)) for (const record of records) askRecord(workItem.id, line, record);
+        else outdated.add(line);
+      }
+    } else {
       standing = null;
       dropRecords();
     }
--- a/apps/desktop/test/held-answers.test.ts
+++ b/apps/desktop/test/held-answers.test.ts
@@ -509,6 +509,17 @@
       expect(await value(`[${button}.textContent, ${text} === null]`)).toEqual(["Show the record", true]);
 
+      // The sheet asks anew once more before the first answers came, and the record pressed meanwhile stays.
+      await readsAnew();
+      await app.click(`${ROUND} .show`);
+      await app.until(`${text} !== null`, "round 1's record, pressed while the first ask waits");
+      await readsAnew();
+      await answers();
+      await value(FRAMES_PAST);
+      expect(await value(`[${button}.textContent, ${text}?.textContent.includes("Review round 1")]`)).toEqual(["Hide the record", true]);
+      await app.click(`${ROUND} .show`);
+      await app.until(`${text} === null`, "round 1's record hidden again");
+
       // A record shown before the sheet asked anew and not pressed since goes as the answers come, since the records may say otherwise now.
```

```aicd
verdict: fixed 9c35e2505
answer: The round's diff was not taken as it stands, since one change does both. Every record that is open stays as the sheet asks anew, and once the sheet is drawn from the new answers each is asked for again (`readShownAgain`), its text standing until the new one comes. So a record the person was reading stays too. `outdated` went. The replaced lines let go each line shown before the ask. What they handled: a line shown before the ask, whose text could be older than the sheet, is now read again, held by "keeps a record that was open before the sheet read anew"; a line pressed while the sheet waits stays, held by "shows a stage's record"; a line hidden while it waits stays hidden, held by the same case; another work item's sheet still drops all, held by "opens nothing of another finding"; a refusal of the sheet still takes the sheet's place, and the next ask begins with no record open, as probe 4 of this round read it. Two things are new and held by the first of these cases: a record goes with its line, and one read again to the same text is not drawn again, so a selection in it stays. A record asked for after the sheet's own ask is asked for no second time, since its answer is no older than the sheet; a break of that alone changes nothing a person sees but one more read. Seen red with `test/held-answers.test.ts -t '#2187'`: over `sheet.ts` before the fix `expected [ 'Show the record', null ] to deeply equal [ 'Hide the record', true ]` and `the window never showed the daemon's answer to readRecordFile, kept back`; with the record kept past its line `expected [ 'Hide the record', false ] to deeply equal [ 'Show the record', true ]`; with a record drawn again at each ask `expected [ 'Hide the record', false ] to deeply equal [ 'Hide the record', true ]`. The changelog's list and its *What to know* say the new way. `trail/phases/phase-4.md:26` keeps what phase 4 built and names this fix after it, as the orchestrator asked; its table's row on `outdated` stands as what phase 4 broke. Cases that drive another program: `apps/desktop/test/held-answers.test.ts` "shows a stage's record": the second ask at line 523 and its answers stand on the record shown, shown reached by the wait at line 522; the read at line 526 on the page past its frames, shown reached by `FRAMES_PAST`; `apps/desktop/test/held-answers.test.ts` "keeps a record that was open": the ask anew stands on the record shown, shown reached by the wait at line 538; the read at line 546 on the record asked for again with its answer kept back, shown reached by the wait at line 544; the answers at line 554 on the record's newer text, shown reached by the wait at line 549; the answers at line 557 on the sheet with no such line, shown reached by the wait at line 555; the read at line 559 on the line drawn again, shown reached by the wait at line 558
location: `apps/desktop/src/renderer/sheet.ts:67`, `apps/desktop/src/renderer/sheet.ts:124`, `apps/desktop/test/held-answers.test.ts:519`, `apps/desktop/test/held-answers.test.ts:529`
```

### 3. No case fails where a press opens another finding with one of the two answers in, or where the sheet scrolls only once the answers came

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/sheet.ts:83`, `apps/desktop/src/renderer/sheet.ts:146`, `apps/desktop/test/held-answers.test.ts:467`, `apps/desktop/test/held-answers.test.ts:521`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/held-answers.test.ts test/approval-line.test.ts test/inspection-sheet-view.test.ts` over the two breaks named below, and the first file again with the cases below added
```

Why it matters: the code is right in both states, and no case would say so if it stopped being right.

- **One of the two answers has come.** The sheet asks for its records and its ledger at once and draws only with both. In between, the page holds new records under the old drawing. With `openPlace` looking in `backAsked?.records ?? standing.records`, a press there opens another finding than the one drawn, which is the harm the frame's S15 rules out. Every case passed over that break, since each hands both answers over together.
- **The scroll.** `docs/design.md` now says that the sheet marks the place's stages and then scrolls, and the change is that a standing sheet scrolls at the press. With the condition set back to `answered !== BACK_READING`, every case passed.

With the lines below, the first break fails with `the window never showed the finding the sheet drew, with the ledger alone kept back`, the second with `expected [] to deeply equal [ 'round marked' ]`, and both pass at the target. The other half of the scroll's rule, that a sheet with no stage of the role waits for the answers, stays without a case: each role of this scene that can be pressed has a stage.

```diff
--- a/apps/desktop/test/held-answers.test.ts
+++ b/apps/desktop/test/held-answers.test.ts
@@ -470,5 +470,12 @@
       await app.until(SEEN, "the finding the sheet drew, in the Changes tab, with the sheet's answers still kept back");
 
+      // The records came and the ledger did not, so the sheet stands as it was drawn.
+      await sheetReadsAnew();
+      await nowHolds({ number: 1, path: "two.txt", lines: "2" });
+      await hand("backRecords");
+      await app.click(PLACE);
+      await app.until(SEEN, "the finding the sheet drew, with the ledger alone kept back");
+
       await sheetReadsAnew();
@@ -521,7 +528,14 @@
     it("marks the stages of a place of the approval line at its press, before the answers come", async () => {
+      // Each scroll of a part of the sheet, by the part's class.
+      await value(`(() => { window.__scrolls = []; const scroll = Element.prototype.scrollIntoView; Element.prototype.scrollIntoView = function (...given) { if (this.closest("#back")) window.__scrolls.push(this.className); return scroll.apply(this, given); }; })()`);
       await sheetReadsAnew();
       await app.click('#view-detail section.approval .place[data-role="proofer"] button.press');
       await app.until(`document.querySelector("#back .round.marked")`, "the proofer's round marked, with the sheet's answers still kept back");
+      expect(await value("window.__scrolls")).toEqual(["round marked"]);
+      // The answers scroll it no second time, so the person's own scroll stays.
+      await answers();
+      await value(FRAMES_PAST);
+      expect(await value("window.__scrolls")).toEqual(["round marked"]);
     });
```

```aicd
verdict: fixed 9c35e2505
answer: Both groups of lines went in as the round gives them. Seen red in one clone with both breaks: `the window never showed the finding the sheet drew, with the ledger alone kept back`, and `expected [] to deeply equal [ 'round marked' ]`. Cases that drive another program: `apps/desktop/test/held-answers.test.ts` "opens the finding the person sees": the press at line 476 stands on the records handed over with the ledger kept back, shown reached by the two waits of `answerKept` in `readsAnew` and by the call at line 475, which the page runs whole before it answers; `apps/desktop/test/held-answers.test.ts` "marks the stages of a place": the read at line 568 stands on the round marked, shown reached by the wait at line 567, and the read at line 572 on the page past its frames after the answers, shown reached by `FRAMES_PAST`
location: `apps/desktop/test/held-answers.test.ts:472`, `apps/desktop/test/held-answers.test.ts:563`
```

### 4. The plan's sentence that goes into the pull request's body leaves out #2187, and two phase cells count the rule rows from before one was added

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md:57`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md:34`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md:37`
evidence: executed `grep -n "2187\|row of .## Rule changes" agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md`; read `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/design.md:73`
```

Why it matters: *Operational impact* says which issues each pull request finishes, and `agentic pr-body` copies it into the body. The third pull request finishes #2187, the one defect in it a person meets, and the sentence names only #1636. Whoever closes issues by it leaves #2187 open. The search also shows that the *Judgments of the run* name #2187 for the title alone.

The row on a press on the sheet went into `## Rule changes` as the third. So phase 4's "the second and third row" no longer holds the rule on the hook, which is the fourth, and phase 7's "the fourth row" names that rule and not the launcher's line on a locked screen, which is the fifth. The builder of phase 7 would find the fourth row built and could leave its own out. A phase that names its row by the rule does not move with the table.

```diff
--- a/agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md
+++ b/agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/frame/plan.md
- The third finishes `#1636`, and is `Part of` `#1614` and `#512`,
+ The third finishes `#2187` and `#1636`, and is `Part of` `#1614` and `#512`,
  phase 4:
- S9, S10, S15, the second and third row of `## Rule changes`
+ S9, S10, S15, the rows of `## Rule changes` on a course of several stages, on a press on the sheet and on the hook after a failed case
  phase 7:
- S14, H3, the fourth row of `## Rule changes`
+ S14, H3, the row of `## Rule changes` on the launcher and a locked screen
```

```aicd
verdict: fixed 81451655f
```

## Confirmations

```aicd
confirms: round-4#1
```

What holds: `apps/desktop/test/reading-place.test.ts` keeps the rows out of lists that come as `ready`. It passes at the target, and with the condition for `ready` taken out of `holdRows` it fails at `expected true to be false`, its first assertion. Neither file changed since the fix.

What matched: does the change do what the issues ask. For #2187 the round took a press of a place, of "Show the record" and "Hide the record" and of a place of the approval line in these states: both answers awaited, the records in and the ledger awaited, the answers arriving during the press, records that name another place or no longer hold the finding, a refusal of the records, another work item's sheet, and a second ask before the first answers. Each gives what the person saw but the last (finding 2). A sheet opened for the first time draws nothing that can be pressed until both answers came, and a press of the approval line's place then marks and scrolls with the answers, as before. For #1614 each stage that does not come is named, the two names that were only read among them (`## Probes`). For #1636 and #512 the hook does what it says, but for finding 1.

What matched: does what worked before still work. A refusal still puts its sentence in the sheet's place, and the next reading draws the sheet again. A finding whose file has gone is read at its round's commit, as before, since the opening is a copy of the path, the lines and the commit. `standing` goes with the sheet, on the same three paths as the answers. It keeps the composed sheet, which was thrown away before, and holds the records before beside the new ones only while the ledger is awaited. That is one sheet for the view in front, and nothing grows with time.

What matched: do the tests protect the change, but for findings 2 and 3. Beside the build's breaks, `outdated` not let go at a press is held by "shows a stage's record". The hook runs for a failed case alone, adds its own failure to that case and hides none. Its steps share one deadline inside its limit, which `built-app.test.ts` holds over an edit that never goes.

What matched: the hook's line is right in each of the 25 files. Each stands in the describe that holds the shared app, reads the app when it runs, so an app started anew is the one it meets, and runs before the file's older hooks that let answers or reads go only where nothing of the hook's waits on those. The files of the layer `app` with no line of their own take the hook through `terminal-pane.ts` or `menus-app.ts`, start an app for each case, or hold one case for an app.

What matched: the two rules of `docs/testing.md` and the row of `docs/design.md` say in both editions what the code does, but for the sentence finding 1 adds. The changelog's sentences hold, but for finding 2's.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed three lines:

- `unasserted`, "opens the finding the person sees": it stands. Each wait names the finding's own words in the Changes tab, and the build saw it red over the old sheet.
- `unasserted`, "marks the stages of a place of the approval line": it stands, and finding 3 gives it assertions.
- `unreached`, the export `gatePassed` of `apps/desktop/test/chain-stages.ts:17`: the function is used in its own file alone, so the word `export` can go with the next change of the file. It is no finding.

One subject: `apps/desktop/test/built-app.ts` It holds the start, the calls and the stop of the built app and its hook, and the part on unsaved edits went into a file of its own.

One subject: `apps/desktop/test/file-edit.test.ts` It holds the edit of a file in the Files tab, and the case it gained is on what a failed case of the same file leaves.

One subject: `apps/desktop/test/workflow-edit.test.ts` It holds the loaders' reading of a workflow file, and the change adds the hook's line.

Cases that drive another program:

- `apps/desktop/test/held-answers.test.ts` "opens the finding the person sees": the presses at lines 469 and 474 stand on the place drawn and both answers kept back, shown reached by the wait at line 455 and by the two of `answerKept` in `readsAnew`
- `apps/desktop/test/held-answers.test.ts` "opens nothing of another finding": the read at line 485 and the press at line 486 stand on the sheet drawn anew, shown reached by the wait at line 484; the read at line 492 on the other sheet that waits, shown reached by the wait at line 491
- `apps/desktop/test/held-answers.test.ts` "shows a stage's record": the answers handed over at lines 501, 508 and 517 stand on the record shown or hidden, shown reached by the waits at lines 500, 507 and 514; the reads at lines 503 and 510 on the page past its frames, shown reached by `FRAMES_PAST`
- `apps/desktop/test/held-answers.test.ts` "marks the stages of a place": the press at line 523 stands on both answers kept back, shown reached by the waits of `readsAnew`
- `apps/desktop/test/file-edit.test.ts` "leaves the next case no unsaved edit": the calls of the hook at lines 908 and 917 stand on the edit kept by the daemon with the dialog open or the view left, shown reached by the waits at lines 900, 907 and 916
- `apps/desktop/test/unsaved-edits-left.ts` `letUnsavedEditsGo`: the presses at lines 64, 70 and 73 stand on the view, the tree and the dialog, shown reached by the waits at lines 63, 68 and 72; its end on the edit gone, shown reached by the waits at lines 74 and 75
- `apps/desktop/test/chain-stages.ts`: each wait stands on the stage before it, shown reached by the wait before it, at lines 18, 30, 31, 43 and 49
- `apps/desktop/test/merge-pull-request-way-back-view.test.ts`, `apps/desktop/test/open-pull-request-way-back-view.test.ts` and `apps/desktop/test/new-inspection-view.test.ts`: the reads and presses after each chain stand on it cleared, at rest or stopped, shown reached by the last wait of the helper called, and on the section drawn, shown reached by the wait after it where one is
- `apps/desktop/test/approval-line.test.ts` "makes each place of the view": the read of the marks stands on the round marked, shown reached by the waits at lines 558 to 560
- none in `apps/desktop/test/built-app.test.ts`: a stand-in on a clock the case moves; `apps/desktop/test/built-app.ts`: the hook, whose new act is `letUnsavedEditsGo`; the other files changed: the hook's line alone

## Nits

| What differs | Location |
|---|---|
| "The frame's S15 names the first alone": the frame now names all four parts | `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/trail/phases/phase-4.md`:16 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified`, and in it the files that took the hook's line alone | `gaps.md` row 4 | the orchestrator, by the broad gate |
| What kept the proofer's mark from the hosted runner in release 0.11.0, which the build could not name either | `apps/desktop/test/approval-line.test.ts:558` | the orchestrator, by the ten hosted jobs of Q2 |

## Probes

Each ran in a clone at the target, in `apps/desktop` through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`. The probes of the sheet stand in the describe of #2187 of `held-answers.test.ts` and use its helpers.

| Command | Result |
|---|---|
| Probe 1: the sheet reads anew, "Show the record" pressed and the text there, the sheet asks once more, both answers | The record stood until the answers and was gone after them, the button "Show the record" (finding 2) |
| Probe 2: the records handed over with another place for the finding, the ledger kept back, a press of the place | "Finding 1 of round 1: feature.txt, line 1", the finding drawn |
| Probe 3: each role's place pressed while the sheet waits, with each scroll noted | The proofer's, the crafter's and the inspector's scrolled once, at the press, and no second time with the answers. The framer's cannot be pressed in the scene |
| Probe 4: a record opened while the sheet waits, then a refusal of the records, then a list and its answers | The refusal in the sheet's place until the answers, then the sheet with no record open |
| `unsaved-edit-kept.test.ts`, its first case failing at its last line, at the target | 12 failed, 7 passed |
| The same without the hook's call of `letUnsavedEditsGo` | 1 failed, 18 passed |
| `held-answers`, `approval-line` and `inspection-sheet-view` with three breaks of `sheet.ts` at once: `openPlace` over `backAsked?.records ?? standing.records`, the scroll only with the answers, `hideRecord` without `outdated.delete` | One case failed, on the third break: `the window never showed round 1's record shown again`. The first two went unseen (finding 3) |
| The first two of those breaks, with the cases of findings 2 and 3 added | Three of the four cases of #2187 failed, each on the line that was added |
| `merge-pull-request-way-back-view` with a stand-in that ends at once for every session, so no inspector is asked | `timed out after 30000 ms waiting for the inspector's session asked, once the chain's broad gate passed` |
| `open-pull-request-way-back-view` with the window never saying "Cleared at" | `the window never showed the inspection read as cleared at the branch's head, at the view's foot` |
| `new-inspection-view`, "offers Continue chain", with the gate held and never let go | `the window never showed the chain's broad gate finished, in the view's list of the chain` |
| `reading-place.test.ts` at the target, and with `inbox` alone in the condition of `holdRows` | Passed, and failed at `expected true to be false` |
| The changes of findings 1, 2 and 3 with `held-answers`, `unsaved-edit-kept` and `file-edit`, the first case of each pair of finding 1 failing on purpose | `Tests  2 failed | 63 passed (65)`, the two probes. The typecheck of the desktop app passed over the same tree |
