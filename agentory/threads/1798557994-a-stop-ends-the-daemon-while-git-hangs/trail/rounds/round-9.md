# Review round 9: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 9c79c32a3, fixes 2471736b8..9c79c32a3
```

The round answers round 8. Its range holds a merge of the base, `efa5356bb`. `<run>` below is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target, and `<probe>` a file of the round's own there. The probe sent no signal of its own, and no guard was broken.

## Findings

### 1. A quit whose stop was heard and then takes longer than 15 seconds ends with "Owlery is quitting." for good, though the dialog now promises the status line

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/removal.ts:267`, `apps/desktop/src/renderer/renderer.ts:866`, `apps/desktop/src/renderer/removal.ts:505`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:9`
evidence: executed `<run> <probe>`, for the first two steps below; read `apps/desktop/src/daemon/daemon.ts:476`, `apps/desktop/src/renderer/renderer.ts:862` to `:885` and `apps/desktop/src/main/daemon-control.ts` for the end at 15 seconds, which no run reached
recurs: round-8#1
```

Why it matters: the fix covers a daemon that did not hear the stop, whose connection stays open. A daemon that heard it closes each window's connection as its stop begins.

1. The window says "Reconnecting to the daemon…" and loads its page again a second later. With the page goes the call that waits for the answer, and the dialog.
2. The new page asks for the daemon, is refused, and says "Owlery is quitting.". In the run that stood 1.3 seconds after the press.
3. Where git removes a work item's large folder for longer than 15 seconds, the main process answers "Owlery's background process did not stop. It is process N." to the page that is gone. It does not quit. The new page asks nothing more, so "Owlery is quitting." stays, though Owlery no longer quits.

So the sentence of the dialog, "Where the process does not stop, Owlery then says so in the status line", is false there. So are `changelog.md:9`, "Owlery says that the background process did not stop", and the step `says` of `user-flow.md`. The harm is small: the background process ends by itself once the removal is over, no session runs on, and the entry chosen again quits. The release branch has the same silence without this change, so the fix did not cause it.

The change lets the page that loaded meanwhile ask how the quit ended. It was not run.

```diff
--- a/apps/desktop/src/main/daemon-control.ts
+++ b/apps/desktop/src/main/daemon-control.ts
@@ export interface DaemonControl<Found>
   end(then: unknown, held?: unknown): Promise<DaemonEndAnswer>;
+  /** The answer of the complete quit asked for last, for a page that loaded while it waited, or null where none was. */
+  quitAnswer(): Promise<DaemonEndAnswer>;
 }
@@ export function daemonControl
   let under: Promise<DaemonEndAnswer> | undefined;
+  // The last quit's answer, which stays: the page asks for it after its request for the daemon was refused, and the quit can have failed between the two.
+  let lastQuit: Promise<DaemonEndAnswer> = Promise.resolve(null);
@@
-      if (quits) [quitting, under] = [true, answer];
+      if (quits) [quitting, under, lastQuit] = [true, answer, answer];
       return answer;
     },
+    quitAnswer: () => lastQuit,
   };
--- a/apps/desktop/src/main/daemon-control.ts
+++ b/apps/desktop/src/main/daemon-control.ts
@@
-const QUITTING = "Owlery is quitting.";
+export const QUITTING = "Owlery is quitting.";
--- a/apps/desktop/src/shared/ipc.ts
+++ b/apps/desktop/src/shared/ipc.ts
@@ export const Channel
   endDaemon: "owlery:end-daemon",
+  quitAnswer: "owlery:quit-answer",
@@ export interface DaemonFailure
   error: string;
+  /** True where a complete quit refused the request: the page then asks how that quit ended. */
+  quits: boolean;
 }
@@ export interface OwleryApi
   endDaemon(then: DaemonEnd, held?: number): Promise<DaemonEndAnswer>;
+  /** The answer of the complete quit asked for last, for a page that loaded while it waited. */
+  quitAnswer(): Promise<DaemonEndAnswer>;
--- a/apps/desktop/src/preload/preload.ts
+++ b/apps/desktop/src/preload/preload.ts
@@
   endDaemon: (then, held) => ipcRenderer.invoke(Channel.endDaemon, then, held),
+  quitAnswer: () => ipcRenderer.invoke(Channel.quitAnswer),
--- a/apps/desktop/src/main/main.ts
+++ b/apps/desktop/src/main/main.ts
@@ ipcMain.handle(Channel.daemon
-      return { error: error instanceof Error ? error.message : String(error) };
+      const says = error instanceof Error ? error.message : String(error);
+      return { error: says, quits: says === QUITTING };
@@
   ipcMain.handle(Channel.endDaemon, (_event, then: unknown, held: unknown): Promise<DaemonEndAnswer> => control.end(then, held));
+  ipcMain.handle(Channel.quitAnswer, (): Promise<DaemonEndAnswer> => control.quitAnswer());
--- a/apps/desktop/src/renderer/renderer.ts
+++ b/apps/desktop/src/renderer/renderer.ts
@@ async function connect
     tell(answer.error);
+    if (!answer.quits) return;
+    // The page that asked for the quit went with its connection, so this one says where the quit did not come.
+    const came = await window.owlery.quitAnswer();
+    if (came !== null) tell(typeof came === "string" ? came : silentBehindDialog("quit", came.held));
     return;
```

With it goes a case in `apps/desktop/test/daemon-control.test.ts`: a quit whose stop fails gives its sentence to `quitAnswer`, asked before the stop failed and after.

```aicd
verdict: deferred #2192
answer: The silence stays for #2192, by the rule on a chain of three findings, and no code of the diff is taken. The sentences it made false are true now: the dialog promises the status line for a process that does not answer, in the code, its case and both editions of `docs/design.md`, where the sentence on the closed dialog names the same condition; lines 9 and 10 of `changelog.md` say how long Owlery waits, what its window can go on saying after a quit and after a restart, that the process ends by itself and that the same entry chosen again quits or restarts; and the step `says` of `user-flow.md` says the same. Cases that drive another program: none in `apps/desktop/test/view-removal.test.ts`: it compares sentences.
```

## Confirmations

```aicd
confirms: round-8#1
```
What holds: where the daemon did not hear the end and the dialog was closed, or opened again since, the status line names the process, what Owlery did not do and the entry that offers the end. A refusal is told there too. The dialog opened since is left as it is, with its button on. The four walks:

- Two answers at once: a second press during a quit gets the first one's answer, so the line says it behind the open dialog and the dialog makes the offer. Both are true, and the line stays right after "Cancel".
- An answer told in both places: after "End It and Restart" the page loads again and the line is empty, and after "End It and Quit" the app is gone.
- A line that names a process already gone: the end of a daemon the window was attached to closes the connection, and the page loads again. A window that never attached keeps the line, and the entry it names then finds nobody and quits or restarts, as the person asked.
- Another notice at once: the window's own notices replace each other, and nothing takes this one but the person's next act or the connection's end. A daemon that is held sends no message that would.

The line above the buttons holds three lines in the dialog of the daemon's end alone (`#daemon-ends`), and the dialog of an answer keeps its two. In all four pictures no text is cut, the buttons stand at one distance below the lists, and the dark and the light one say the same.

The cleanup in `hold` ends a process only where the case's own folder is locked at that moment and the lock's file names the id that the case's own preload wrote. It runs before `app.stop()`, which removes the folder.

```aicd
confirms: round-8#2
```
What holds: `docs/architecture.ko.md` says that the window looks for the daemon once as it loads the page, and that the app has to be quit and opened again, as the English does.

What matched: the merge changed no line of `apps` or `docs` beyond what each side had. What it brought to `apps/desktop/src/daemon/held-stop.ts` and `apps/desktop/src/daemon/stop-record.ts` leaves the app's side true: the 15 seconds still stand past the end of a stop whose thread is held, and `apps/desktop/src/main/held-daemon.ts` reads the line of a stop's beginning, not the one whose words changed. `changelog.md` reads as one text: the first bullet's "but for the cases named below" is answered by the bullet on the process that does not answer, and the advice to use Activity Monitor is gone. Its line 9 is finding 1's.

Cases that drive another program:

- `apps/desktop/test/held-daemon-app.test.ts` "is named at": the presses in `pressed` and `asked` stand on the open dialog, by the waits before each; "Cancel" on the wait's words or the offer; the entry chosen again on the status line's sentence, by the wait at line 133
- `apps/desktop/test/held-daemon-app.test.ts` "is named by the window": the entry on the window's sentence, by the wait at line 160, and the press on the open dialog, by the wait at line 165
- `apps/desktop/test/held-daemon-app.test.ts` "stands in the status line": the stand-in on the attached window, by the wait at line 177; each answer on the press's request in the main process, by the wait at line 182; the reads after each on the sentence, by the waits at lines 192, 199 and 203. The invented process id is only shown, and the case makes no press that would end it
- `apps/desktop/test/screenshots-daemon.ts`: each press on the open dialog, by the wait before it, and each picture on the words it shows
- none in `apps/desktop/test/view-removal.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: they compare texts and names

One subject: `apps/desktop/src/renderer/index.html` is the window's one page and grew by the rule of the dialog's height. `apps/desktop/test/screenshots-daemon.ts` holds the two views of one dialog.

The two commands of the repository's own rules on a review print one line that no earlier round judged: `paired`, `apps/desktop/test/view-removal.test.ts:285` with cases of other files. They share the shape of two sentences compared, and no two hold one fact. `unreached` names two types of `apps/desktop/test/held-daemon-process.ts` and `VIEWS` of `apps/desktop/test/screenshots.ts`, which other files take through a function's type and through the command's run.

## Nits

| What differs | Location |
|---|---|
| none | |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The status line at the moment the 15 seconds end, in the built app | finding 1 | the case or the run that goes with its change |

## Probes

| Command | Result |
|---|---|
| `<run> <probe>`, the built app with a preload that puts off the daemon's `process.exit` by 20 seconds: "Restart Daemon…" and "Quit Owlery Completely…", each pressed with its dialog left open | after each press the window said "Reconnecting to the daemon…" within 0.2 seconds and loaded again after about 1; the dialog was gone; after the quit the line said "Owlery is quitting.". The run counts as failed by its time limit. It says nothing of the end at 15 seconds: with `process.exit` put off, the second daemon ran on without the folder's lock and was gone 7 seconds after the press, so that quit went through |
