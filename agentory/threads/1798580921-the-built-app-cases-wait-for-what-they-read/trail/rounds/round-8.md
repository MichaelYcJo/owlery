# Review round 8: 1798580921-the-built-app-cases-wait-for-what-they-read

```aicd
target: d5644ec25ef5879ad24a8f20eabf2bf52a2de348, fixes f88eddd3e..d5644ec25
```

This round reads the repair after the withheld inspection at `f88eddd3e`: `cf25f3838`, `4a312b027`, `2b72c61a0`, the fold of *Scope* 10, S10 and S11 in `1c5421bc5`, and the merge of the base in `d5644ec25`. The repair holds in the five files it names. Cases failed on purpose halfway, at points this round chose, fail alone there. One more file edits a file in the Files tab, and there one failure still fails every case after it. The harness also leaves a call open for good when the app has ended. Both are `should` findings, each with a tried fix, and neither reaches a person who uses the app.

## Findings

### 1. One failed case of `korean-file-edit.test.ts` fails the 20 cases after it, each past a wait of 30 s

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/korean-file-edit.test.ts:53`, `apps/desktop/test/korean-file-edit.ts:172`, `agentory/threads/1798580921-the-built-app-cases-wait-for-what-they-read/changelog.md:40`
evidence: executed `node scripts/test-in-electron.mjs test/korean-file-edit.test.ts test/korean-file-edit-mended.test.ts` in a clone, where the third line's case throws once its text is typed and not saved. In the file as the target has it, that case and each of the 20 after it failed, each of the 20 after 30 s, the first ones with "the window never showed the file read again with an empty first line". In the copy with the change below, that case failed alone and the file took 11 s; read `apps/desktop/test/korean-file-edit.ts:197`
```

Why it matters: the file edits a file in the Files tab, and its cases all type into the one file the start opened. The hook lets the unsaved edit go by opening another file, and gives no act that opens the first one again, so each later case waits for a text that is not in front. One failure then costs ten minutes and names 21 cases. The changelog says that after a failure in the tests that edit a file in the Files tab the window loads anew, and *Scope* 10 opens with "One failed case of the files that edit or create fails no other". Neither holds for this file.

The fix gives this file its act too. `openFile` waits six times, so the hook's `NEXT_MS` takes six bounds. The run above had `openFile` and the hook's line, and not the change of `NEXT_MS`.

```diff
--- a/apps/desktop/test/korean-file-edit.ts
+++ b/apps/desktop/test/korean-file-edit.ts
@@
+/** Opens `FILE` for editing from the Files tab of the work item's view, which it puts in front: at the start, and after a failed case, whose hook leaves a page loaded anew or another file open. */
+export async function openFile({ app }: Pick<Place, "app">): Promise<void> {
+  await app.click("#repositories button[data-work-item]");
+  await app.until(`!document.getElementById("work-item-view").hidden`, "the work item's view in front");
+  await app.click("#place-tabs .tab.files .label");
+  await app.until(`document.querySelector('#files .tree-row[data-path="${FILE}"]')`, `${FILE} listed in the Files tab`);
+  await app.click(`#files .tree-row[data-path="${FILE}"]`);
+  await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(FILE)} && document.querySelector(${JSON.stringify(`${CONTENT} .cm-line`)})`, `${FILE} drawn`);
+}
+
 /**
  * Starts the built app on a temporary repository, makes a work item with a
@@ export async function startEditor
   writeFileSync(file, fileOf(""));
-  await app.click("#place-tabs .tab.files .label");
-  await app.until(`document.querySelector('#files .tree-row[data-path="${FILE}"]')`, `${FILE} listed in the Files tab`);
-  await app.click(`#files .tree-row[data-path="${FILE}"]`);
-  await app.until(`document.querySelector("#files .file-head .path")?.textContent === ${JSON.stringify(FILE)} && document.querySelector(${JSON.stringify(`${CONTENT} .cm-line`)})`, `${FILE} drawn`);
+  await openFile({ app });
--- a/apps/desktop/test/korean-file-edit.test.ts
+++ b/apps/desktop/test/korean-file-edit.test.ts
@@
   NOTE,
+  openFile,
   type Place,
@@
-  afterEach(...atRestAfterFailure(() => place.app));
+  // Each case types into the one file the start opened, so after a failed case the hook opens it again.
+  afterEach(...atRestAfterFailure(() => place.app, () => openFile(place)));
--- a/apps/desktop/test/built-app.ts
+++ b/apps/desktop/test/built-app.ts
@@
-/** The time that hook gives a file's own act after it, which is the bound of `STATE_MS` of each of the four steps that put the Files tab of a work item's view in front, and one more for what the file sets right beside them. */
-const NEXT_MS = 5 * STATE_MS;
+/** The time that hook gives a file's own act after it, which is the bound of `STATE_MS` of each of the four steps that put the Files tab of a work item's view in front, and two more, for a file of the tree opened and drawn or for what the file sets right beside them. */
+const NEXT_MS = 6 * STATE_MS;
```

With it the changelog's sentence holds as it stands. *Scope* 10 then names `korean-file-edit.test.ts` beside the five, and S10 says "the six files of *Scope* item 10".

```aicd
verdict: fixed 3aaaf9ec5
answer: as the fix here, with the bound of the hook's act at six in c3fd93055. With its third line's case failed on purpose once its text was typed, `korean-file-edit.test.ts` failed that case alone. The class was listed by what a file does and not by its name: every file with the header `// layer: app` was searched, with the helpers it imports, for the Files tab and the "New work item" form, and in each file found the lines that open a file, type or create were read, the files in doubt whole. `setup-approval-window.test.ts` was the one more that the act serves: its cases open the form or the settings themselves, and three of them hold the page's sends, so it takes the page loaded anew too. With two of its cases failed on purpose, two others failed after them on the old hook, each past 30 s, and none on this one. Three more shapes stay on the Escape path: `files-view.test.ts` draws files and edits none, and its cases go on from the row and the scroll the one before left; `pane-tabs.test.ts` types into a file in one case, and its file's own hook puts the view back; the other files that create through the form do it once at their start, or their cases go on from the work item the one before made. The act's bound was seen red in `built-app.test.ts` at five. Cases that drive another program: none in `korean-file-edit.test.ts`, `korean-file-edit.ts`, `setup-approval-window.test.ts` and `built-app.test.ts`, whose cases did not change but for the time a stand-in's act takes
```

### 2. A call the app had not answered as it ended is never settled, so a hook runs to its limit and names no step

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app.ts:382`, `apps/desktop/test/built-app.ts:418`
evidence: executed `node scripts/test-in-electron.mjs test/built-app-stop.test.ts` with the new case below: without the change the case ran out at 135 s, "Test timed out in 135000ms.", and with it the case passed in 0.9 s; executed `node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts test/work-item-form.test.ts` with the change and with the case of "Quit Owlery Completely…" failed on purpose while the app quits: the hook ended at once, and the file took 20 s in all
```

Why it matters: `DebugSession` settles a call only at the port's answer. Where the app ends first, no answer comes, and no wait around the call can run out, since the wait stands on the call. A case or a hook then ends at its own limit and names nothing, which is what this work takes out of these files elsewhere. The build saw a hook run for 243 s so. The hook of this work meets it whenever a case fails while the app quits.

The change is a few lines, and it is safe for the files that quit the app on purpose. With it `daemon-restart`, `built-app-stop`, `release-stop-app`, `single-instance-app`, `notices-with-no-window`, `run-folder-hold-app`, `update-app`, `built-app-failures` and `built-app` passed whole, and no run told of an unhandled rejection. Those files read an answer before they have the app quit, and close the session only after it. `page-documents.ts` and `missedPress` take a read that fails as a page that cannot be read.

```diff
--- a/apps/desktop/test/built-app.ts
+++ b/apps/desktop/test/built-app.ts
@@
+/** What a call fails with where its connection has closed, as when the app has ended: the port answers it no more. */
+const closedConnection = (call: string): Error => new Error(`${call}: the connection to the debugging port has closed, as it does when the app ends`);
+
 /** One session of a debugging port: of the window's page, or of the main process's inspector. */
 class DebugSession {
@@
       else waiting.resolve(message.result);
     });
+    socket.addEventListener("close", () => {
+      this.pending.forEach(({ call, reject }) => reject(closedConnection(call)));
+      this.pending.clear();
+    });
   }
@@
     if (refused !== undefined) return Promise.reject(refused);
+    if (this.socket.readyState !== WebSocket.OPEN) return Promise.reject(closedConnection(call));
     if (method === "Input.dispatchMouseEvent") this.pointerSent.push({ x: Number(params.x), y: Number(params.y) });
--- a/apps/desktop/test/built-app-stop.test.ts
+++ b/apps/desktop/test/built-app-stop.test.ts
@@ before the case "ends the app and its daemon where the start fails once the app was spawned"
+  it("fails a call the window had not answered as the app ended, and each call after it, and names the call (#1636)", async () => {
+    app = await BuiltApp.start({ SHELL: "/usr/bin/true" });
+    userData = app.userData;
+    const closed = /^Runtime\.evaluate of ".+": the connection to the debugging port has closed/;
+    const unanswered = expect(app.evaluate("new Promise(() => {})")).rejects.toThrow(closed);
+    process.kill(app.pid, "SIGKILL");
+    await unanswered;
+    await expect(app.evaluate("1 + 1")).rejects.toThrow(closed);
+  });
```

```aicd
verdict: fixed c3fd93055
answer: as the fix here. The new case of `built-app-stop.test.ts` ran out at 135 s without the calls failed at the close, and again without the refusal of a call made after it, and passes with both. `docs/testing.md` and its twin say it in 09f998a78. Failed on purpose between the quit it asks for and the end of the inspector's session, the case of U2 in `unsaved-edit-kept.test.ts` had held the hook for 243 s and the last case for 210 s; now the hook and the last case fail at once and name the call. The last case still fails there, since the app's process runs on without its window for as long as that session stands; no step of the case stands between the two lines. Failed once the app has gone, the last case held before this fix. Cases that drive another program: `apps/desktop/test/built-app-stop.test.ts` "fails a call the window had not answered as the app ended": the kill stands on the app started, shown reached by the start it awaits, and the second call on the connection closed, shown reached by the first call's refusal it awaits
```

## Confirmations

Round 7 left no finding, so no close is answered here.

What matched: does the repair do what the withheld inspection asked. In `file-edit`, `workflow-edit`, `unsaved-edit-kept` and `work-item-form`, every second case failed on purpose a third, three fifths, seven tenths or three quarters of the way through, and those cases failed alone: 13, 10, 10 and 11 of them. Among them are a case that keeps the page's reads while the worktree is gone, one that holds the page's asks, one in a low window, one held by a session's turn, one after the daemon was killed under the page, and one where `gh` refuses. On the Escape path 4 cases of `inspection-sheet-view` and 3 of `decisions-and-questions` failed alone too.

What matched: does the repair do nothing else. `apps/desktop/src` did not change in it. `answersOwed` went, and the reload it made is the hook's now. The hook drops nothing a green run needs, since it returns at once after a case that passed.

What matched: a reload hides no fault of the app from a green run. A later case of a red run starts from a new page, so a fault that only the failed case's page would show is not met in that run. The run is red already, and the failed case names what it met. The daemon, the worktree and the edit it keeps are not renewed, so a fault there still shows.

What matched: what a reader sees where the hook itself fails. The report gives the failed case twice, first with its own error and then with the hook's, which names the step, as "Escape did not close what the failed case left open" or the wait that ran out. The one exception is finding 2. The hook's limit stands above the sum of its steps, 30 s for the reload, 60 s for the edit and 150 s for the act, and the acts of the files that give one take five bounds at most.

What matched: the merge `d5644ec25`. The conflict stood between two neighbouring rows of one table in each edition, and no row holds words of both sides. The row "The inspection sheet" is this work's row word for word, and the row "The Changes tab" is the base's, in `docs/design.md` and in `docs/design.ko.md`. Every other line of both files is a line of one of the parents. The merges `060a2a839` and `ec8360331` resolved nothing by hand.

What matched: `docs/testing.md` and `docs/testing.ko.md` say one thing, and it holds. What the Escape path leaves, a send or a read the failed case replaced, is said there and in *Scope* 10. The changelog holds but for the sentence of finding 1.

What matched: #2187 is done. Both of its *Done when* lines hold, and `sheet.ts` did not change since round 6 ran it. #1636 is done: the lost click went with #2072, and the failures after the first one are answered in `file-edit` and `unsaved-edit-kept`, the files it names. Finding 1 is the same shape in a file it does not name. #512 stays `Part of`, as the plan has it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines:

- `paired`, the two cases of `work-item-form-choice.test.ts` on a fetch under way: both stand, since the keep answers before the fetch in one and after it in the other.
- `unasserted`, "opens the finding the person sees": it stands, since its waits name the finding's own words.
- `unasserted`, "shows a record that an open line names only now": it stands. Its last wait asks for both paths, and round 6 saw it red with the break.
- `unasserted`, "says under the field why a search was refused": it stands, since its waits hold the whole refusal and then the issue found.

One subject: `apps/desktop/test/built-app.ts` The two ways the hook puts an app at rest stand beside the app's session, whose calls they are made of.

One subject: `apps/desktop/test/file-edit.test.ts` It gained the act its cases start from and three `finally` blocks.

One subject: `apps/desktop/test/work-item-form.test.ts` It lost the wrapper of each creation and gained one state of the field in a case it had.

One subject: `apps/desktop/test/unsaved-edit-kept.test.ts` It lost a hook of its own and gained the start its last case makes after a failed one.

One subject: `apps/desktop/test/workflow-edit.test.ts`, `apps/desktop/test/held-answers.test.ts` The repair took two lines from the first and did not change the second, and rounds 6 and 7 judged both.

Cases that drive another program:

- `apps/desktop/test/file-edit.test.ts` "leaves the next case no unsaved edit": the first call of the hook stands on the edit the daemon keeps, shown reached by the wait at line 945; the second on the inbox in front, shown reached by the wait at line 962
- `apps/desktop/test/file-edit.test.ts` "keeps an unsaved text, with its mark on the tab "Files", across a close of the window": the show at line 850 stands on nothing where the wait at line 848 failed, and it is the act that puts the window back
- `apps/desktop/test/file-edit.test.ts` "lets go the unsaved text kept for a work item once it is archived": the restore at line 877 stands on the archive answered, shown reached by the answer read before line 874
- `apps/desktop/test/unsaved-edit-kept.test.ts` "hands the text typed last over at the press of "Quit Owlery Completely…"": the start at line 773 stands on the app before it ended, read by `alive` at line 772; the edits let go at line 775 on a screen in front, shown reached by the wait at line 774
- `apps/desktop/test/work-item-form.test.ts` "is left at rest by the hook of a file that goes on in the same page": the hook at line 733 stands on the list open, shown reached by the wait at line 732; the one at line 739 on the refusal under the field with no list, shown reached by the wait at line 738
- `apps/desktop/test/work-item-form.test.ts` "creates in one repository while a creation in another is held": the hook at line 760 stands on the held creation at work, shown reached by `worktreeMade` at line 758
- `apps/desktop/test/built-app.test.ts`, `apps/desktop/test/workflow-edit.test.ts`, `apps/desktop/test/work-item-form-choice.test.ts`: none in the cases the repair adds or changes

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, `unverified`, and in it every built-app file whose hook presses Escape and now goes on after one press that closed nothing | `gaps.md` row 6 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` in a clone over `file-edit`, `workflow-edit`, `unsaved-edit-kept`, `inspection-sheet-view` and `decisions-and-questions` with every second case failed on purpose, and over nine files of the harness and of the app's quit and start, all with the change of finding 2 | `Tests  41 failed \| 101 passed (142)`: 39 at the probe, and two cases of `unsaved-edit-kept` for want of a folder that can be written, since this round's throw stood in the `finally` that gives the folder back. The nine files passed |
| The same over `unsaved-edit-kept` and `work-item-form`, with no throw placed in a `finally`, and the last case failed while the app quits | `Tests  21 failed \| 20 passed (41)`, each at its probe. The hook's own error after the last case names the read and says that the connection has closed |
| `git show --remerge-diff` of the three merges, and each line of both editions of `docs/design.md` looked up in both parents | Only the conflict's marks and the two older rows went |
| `git merge-tree --write-tree` of the target with `origin/release/next` as it stands now, at `0be7aa1e4` | No conflict |
| `npx --no-install tsc --noEmit`, `node apps/desktop/scripts/limits.mjs`, `node scripts/documents-check.mjs` | Exit 0 |
