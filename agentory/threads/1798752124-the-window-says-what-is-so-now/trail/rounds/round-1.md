# Review round 1: 1798752124-the-window-says-what-is-so-now

```aicd
target: 70ecc56d5 against origin/release/next
```

The round holds phase 2 alone (#2192). The code is that of c5a01a922: the two commits after it add `changelog.md` and `user-flow.md` and nothing else.

## Findings

### 1. The dialog says that Owlery starts a new background process, and the window then says to quit Owlery and open it again for one

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/removal.ts:258`, `apps/desktop/src/renderer/removal.ts:456`, `apps/desktop/src/main/daemon-look.ts:36`, `apps/desktop/test/view-removal.test.ts:267`
evidence: executed part B of the probe `test_tmp_refused.test.ts` (*Probes*) and `git grep -n -F "Owlery starts a new one"`
```

Why it matters: a person opens Owlery beside a process that does not answer, chooses "Quit Owlery Completely…" as the status line says, and is offered the end by force. The dialog advises the other way: "press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too, and Owlery starts a new one." In a window that never had its connection, nothing starts one. In the built app the process stopped 0.4 s after it came free, and the status line said "has ended. Quit Owlery and open it again to start a new one." No process held the run folder 12 s later. The person who trusts the dialog waits for a process that does not come, until they read the status line.

The dialog's sentence is true of a connected window alone, whose connection closes and whose page then loads again (`apps/desktop/src/renderer/connect.ts#loadsAtClose`). It was wrong in the unconnected window before this work too. This work writes the sentence that contradicts it, and its flow (`user-flow.md`, "choice, no, you press Cancel") leads through both.

The search printed the dialog's sentence, its case and a row of the frame's S11, which is right. It is a search on words and so a sample. `docs/design.md` and its Korean twin say of this paragraph only that the process still stops, which holds in both windows.

The fix was applied in a scratch clone: `tsc --noEmit` and `test/view-removal.test.ts` pass.

```diff
diff --git a/apps/desktop/src/renderer/removal.ts b/apps/desktop/src/renderer/removal.ts
index 239d523e4..55ef68a33 100644
--- a/apps/desktop/src/renderer/removal.ts
+++ b/apps/desktop/src/renderer/removal.ts
@@ -12,7 +12,7 @@
 import type { DaemonEnd } from "../shared/ipc";
 import type { ArchivePlan, WorkItemLoss } from "../shared/protocol-work-item";
 import { handedOverBeforeEnd } from "./file-edit";
-import { byId, held, request, send } from "./shared";
+import { byId, connected, held, request, send } from "./shared";
 import { tell } from "./sidebar";
 import { archivalOf, archiveAsks, archiveDialog, archiveRequest, daemonEnding, daemonSilent, daemonWaits, deleteChoice, deleteSays, deletionOf, keptFolderPlan, removalChoice, removalOf, runningSessions, silentBehindDialog, type Removal } from "./view/removal";
 import { type Asking, repositoryOf, waiting, opened, ask } from "./dialog";
@@ -453,7 +453,7 @@ function archiveNamed(): void {
 /** Draws the dialog that asks before the daemon ends, from the daemon's lists as they are now: its words for a restart or for a complete quit, or for a daemon that did not hear either, every session the window holds that runs, and apart from them every one that waits for the machine. The lists are hidden where none runs or waits. */
 export function showDaemonEnding(): void {
   if (ending === undefined) return;
-  const words = silent === undefined ? { ...daemonEnding(ending), loses: "" } : daemonSilent(ending, silent);
+  const words = silent === undefined ? { ...daemonEnding(ending), loses: "" } : daemonSilent(ending, silent, connected());
   byId("daemon-head").textContent = words.head;
   byId("daemon-says").textContent = words.says;
   byId("daemon-loses").textContent = words.loses;
diff --git a/apps/desktop/src/renderer/view/removal.ts b/apps/desktop/src/renderer/view/removal.ts
index ff7969ae9..304e4c095 100644
--- a/apps/desktop/src/renderer/view/removal.ts
+++ b/apps/desktop/src/renderer/view/removal.ts
@@ -251,11 +251,11 @@ export function daemonEnding(chosen: DaemonEnd): { head: string; says: string; b
   };
 }
 
-/** The words of the same dialog once the daemon did not hear the end: what does not answer, with its process id and what can hold it, what an end by force loses and what it can leave running, what a person has who presses Cancel instead, and the button that ends it by force. */
-export function daemonSilent(chosen: DaemonEnd, pid: number): { head: string; says: string; loses: string; button: string } {
+/** The words of the same dialog once the daemon did not hear the end: what does not answer, with its process id and what can hold it, what an end by force loses and what it can leave running, what a person has who presses Cancel instead, and the button that ends it by force. Once the process has stopped, a window that was connected to it loads again, which starts a new one, and one that never was (`connected`) starts none (../connect). */
+export function daemonSilent(chosen: DaemonEnd, pid: number, connected: boolean): { head: string; says: string; loses: string; button: string } {
   return {
     head: "Owlery's background process does not answer",
-    says: `Owlery asked its background process, process ${String(pid)}, to stop, and got no answer. A disk or a network folder that does not answer can hold the process up. If you know which one it is, press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too, and Owlery starts a new one.`,
+    says: `Owlery asked its background process, process ${String(pid)}, to stop, and got no answer. A disk or a network folder that does not answer can hold the process up. If you know which one it is, press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too${connected ? ", and Owlery starts a new one" : ". Then quit Owlery and open it again to start a new one"}.`,
     loses: "You can also end the process now, by force. That cuts the running sessions, though on a Mac too busy to list its programs an agent can go on working unseen. It also cuts whatever Owlery is in the middle of, such as making a work item, and loses any unsaved edit the process did not take. Every other work item, its folder and its branch stay as they are.",
     button: chosen === "restart" ? "End It and Restart" : "End It and Quit",
   };
diff --git a/apps/desktop/test/view-removal.test.ts b/apps/desktop/test/view-removal.test.ts
index 6f23998f9..babdcbd09 100644
--- a/apps/desktop/test/view-removal.test.ts
+++ b/apps/desktop/test/view-removal.test.ts
@@ -264,10 +264,13 @@ describe("daemonEnding", () => {
 });
 
 describe("daemonSilent", () => {
-  it.each([["restart", "End It and Restart"], ["quit", "End It and Quit"]] as const)("words the dialog once the daemon did not hear a %s: the process, what can hold it, what a person can do instead, what an end by force loses, what it can leave running and what stays, and its button (S26)", (chosen, button) => {
-    expect(daemonSilent(chosen, 4242)).toEqual({
+  it.each([
+    ["restart", "End It and Restart", true, ", and Owlery starts a new one."],
+    ["quit", "End It and Quit", false, ". Then quit Owlery and open it again to start a new one."],
+  ] as const)("words the dialog once the daemon did not hear a %s: the process, what can hold it, what a person can do instead and who starts a new one then, what an end by force loses, what it can leave running and what stays, and its button (S26)", (chosen, button, connected, after) => {
+    expect(daemonSilent(chosen, 4242, connected)).toEqual({
       head: "Owlery's background process does not answer",
-      says: "Owlery asked its background process, process 4242, to stop, and got no answer. A disk or a network folder that does not answer can hold the process up. If you know which one it is, press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too, and Owlery starts a new one.",
+      says: `Owlery asked its background process, process 4242, to stop, and got no answer. A disk or a network folder that does not answer can hold the process up. If you know which one it is, press Cancel and eject or disconnect it. The process then stops by itself, which ends the running sessions too${after}`,
       loses: "You can also end the process now, by force. That cuts the running sessions, though on a Mac too busy to list its programs an agent can go on working unseen. It also cuts whatever Owlery is in the middle of, such as making a work item, and loses any unsaved edit the process did not take. Every other work item, its folder and its branch stay as they are.",
       button,
     });
```

```aicd
verdict: fixed 8890e7fad
answer: the round's fix, applied as it stands after a reading against the code. `test/window-without-daemon-app.test.ts` now reads the offer in the built app, in a connected window and in one that never connected, so it holds what `renderer/removal.ts` passes; with `connected()` there replaced by `true` the case is red on the second of the two (`agentic mutate`). The other sentences of the dialog and the status line (`daemonEnding`, `daemonWaits`, `silentBehindDialog`, `silentSays`, `outlived`, `standsSays`, `unknownHolder`) were read and none takes the window for connected. The search still prints S11's row of the frame, which is right, the connected half of the sentence, its two cases and this record. Cases that drive another program: `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": each press of the menu's entry stands on the page, shown reached by the wait for its state or its sentence before it; the click of "Quit" on the open dialog, by `app.until(OPEN, …)`; the read of the offer on the end of the wait for the daemon, by the `app.until` on the button's words; the first reload after a press stands on the press sent, by the wait for the words of the wait; the read of the quit's end by the `app.until` on its sentence; none in `apps/desktop/test/view-removal.test.ts`: the words of the dialog alone
```

### 2. A page refused by a complete quit goes on saying "Owlery is quitting." for good where the request of the page before it fails after the refusal

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/main/daemon-look.ts:45`, `apps/desktop/src/main/main.ts:325`, `apps/desktop/test/daemon-look.test.ts`
evidence: executed part C of the probe `test_tmp_refused.test.ts` (*Probes*), and the case of the fix below without its guard
```

Why it matters: this is the harm of the issue's second case, in one order of events that the work leaves. S10 and the new rule of `docs/architecture.md` both say that such a page is told how the quit ended.

How one comes to it: Owlery opens beside a process that does not answer. In the ten seconds the start waits, the person chooses "Quit Owlery Completely…" and presses "Quit", sees nothing move, and loads the page again with "Reload" of the View menu. The new page is refused at once. Then the start of the page that is gone fails, and `failed` takes that failure for the looking page's: `refused` goes back to false. The quit then ends without quitting, and nobody is told. In the built app the status line stood at "Owlery is quitting." for the 30 s the probe watched, and a further press was offered the end, so the quit was over. Without the second load's overlap (part A) the page was told after 6 s.

The main process keeps one state for the page that looks, and any load's failure writes it. The fix has each load take its own ending, and only the newest one's counts. It was applied in a scratch clone: `tsc --noEmit` passes, the new case is red without `if (mine === loads)`, and `test/daemon-look.test.ts`, `test/daemon-control.test.ts` and `test/connect.test.ts` pass with it. The lines below replace `failed` in the interface, in the unit, in `main.ts` and in the cases.

```diff
diff --git a/apps/desktop/src/main/daemon-look.ts b/apps/desktop/src/main/daemon-look.ts
index b93b1928c..9e479a506 100644
--- a/apps/desktop/src/main/daemon-look.ts
+++ b/apps/desktop/src/main/daemon-look.ts
@@ -26,8 +26,8 @@ export interface DaemonLookOptions {
 
 /** The two calls of the main process's channels. */
 export interface DaemonLook {
-  /** Takes why a load got no daemon, and gives what its page is told. */
-  failed(error: unknown): DaemonFailure;
+  /** Hears that a page asks for the daemon at its load, and gives what takes why it got none, which gives what that page is told. */
+  load(): (error: unknown) => DaemonFailure;
   /** Answers a page's look: a daemon to reach, whose process exists and may not answer; what is new of what the page was told last; or null. */
   again(): DaemonConnection | DaemonFailure | null;
 }
@@ -40,11 +40,16 @@ export function daemonLook({ runDir, control, reach, exists = processExists }: D
   let refused = false;
   // The process the last sentence named.
   let told: number | undefined;
+  // How many loads asked. A page loaded again leaves its request under way, and a failure of that one says nothing of the page that looks.
+  let loads = 0;
   const pidOf = (error: unknown): number | undefined => (error instanceof DaemonStands ? error.pid : undefined);
   return {
-    failed(error) {
-      [refused, told] = [error instanceof Quitting, pidOf(error)];
-      return { error: error instanceof Error ? error.message : String(error) };
+    load() {
+      const mine = (loads += 1);
+      return (error) => {
+        if (mine === loads) [refused, told] = [error instanceof Quitting, pidOf(error)];
+        return { error: error instanceof Error ? error.message : String(error) };
+      };
     },
     again() {
       // A quit that ends well ends the page with the app. After a restart the page that asked for it loads again.
diff --git a/apps/desktop/src/main/main.ts b/apps/desktop/src/main/main.ts
index df5e657b8..859b61111 100644
--- a/apps/desktop/src/main/main.ts
+++ b/apps/desktop/src/main/main.ts
@@ -317,11 +317,12 @@ app.whenReady().then(() => {
   ipcMain.handle(Channel.daemon, async (): Promise<DaemonConnection | DaemonFailure> => {
     // Each load of the page asks, the first at the app's start among them, which is where macOS asks the person.
     void clicks.hear();
+    const failed = look.load();
     try {
       return reach(await control.daemon());
     } catch (error) {
       // Answered, not rejected: Electron puts its own words in front of a rejected request's message.
-      return look.failed(error);
+      return failed(error);
     }
   });
   ipcMain.handle(Channel.daemonAgain, (): DaemonConnection | DaemonFailure | null => look.again());
diff --git a/apps/desktop/test/daemon-look.test.ts b/apps/desktop/test/daemon-look.test.ts
index 63f562493..9f6bb8da5 100644
--- a/apps/desktop/test/daemon-look.test.ts
+++ b/apps/desktop/test/daemon-look.test.ts
@@ -47,7 +47,7 @@ function folder() {
   });
   const look = daemonLook({ runDir, control, reach: ({ pid }) => reached(pid), exists: (pid) => world.alive.has(pid) });
   /** The load of a page, whose request for the daemon is refused. */
-  const refused = async () => look.failed(await control.daemon().catch((error: unknown) => error));
+  const refused = async () => look.load()(await control.daemon().catch((error: unknown) => error));
   return { world, control, look, refused };
 }
 
@@ -56,7 +56,7 @@ const turn = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0
 describe("the look for a daemon after a start that failed", () => {
   it("gives the daemon the run folder names once its process exists, at every look, and starts none (S8)", () => {
     const { world, look } = folder();
-    expect(look.failed(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
+    expect(look.load()(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
     world.alive.add(7);
     expect([look.again(), look.again()]).toEqual([null, null]);
     world.names(7);
@@ -66,7 +66,7 @@ describe("the look for a daemon after a start that failed", () => {
 
   it("says once that the process its sentence named has ended, and gives a daemon that comes after (S11)", () => {
     const { world, look } = folder();
-    look.failed(new DaemonStands("no answer", 7));
+    look.load()(new DaemonStands("no answer", 7));
     world.alive.add(7);
     // The file still names the ended process, as a kill leaves it.
     world.names(7);
@@ -81,7 +81,7 @@ describe("the look for a daemon after a start that failed", () => {
 
   it("says nothing of an ended process whose place another took, before that one can be reached, and says it once that one has ended too (S11)", () => {
     const { world, look } = folder();
-    look.failed(outlived(6));
+    look.load()(outlived(6));
     world.holds(7);
     world.alive.add(7);
     expect([look.again(), look.again()]).toEqual([null, null]);
@@ -91,7 +91,7 @@ describe("the look for a daemon after a start that failed", () => {
 
   it("says nothing new of a start whose sentence named no process", () => {
     const { world, look } = folder();
-    look.failed(new Error("the copy could not be made"));
+    look.load()(new Error("the copy could not be made"));
     world.holds(7);
     expect(look.again()).toBeNull();
   });
@@ -115,11 +115,23 @@ describe("the look for a daemon after a start that failed", () => {
     expect([world.started, world.quits]).toEqual([0, 0]);
   });
 
+  it("tells a page refused by a complete quit how that quit ended where the request of the page before it fails meanwhile (S10)", async () => {
+    const { world, control, look, refused } = folder();
+    const before = look.load();
+    const quit = control.end("quit");
+    await refused();
+    expect(before(new DaemonStands("no answer", 7))).toEqual({ error: "no answer" });
+    await turn();
+    world.ends[0]?.fail(outlived(7));
+    await quit;
+    expect(look.again()).toEqual({ error: "Owlery's background process did not stop. It is process 7." });
+  });
+
   it("gives a page nothing while an end is under way, and nothing after a complete quit that went well", async () => {
     const { world, control, look, refused } = folder();
     world.names(7);
     world.alive.add(7);
-    look.failed(new DaemonStands("no answer", 7));
+    look.load()(new DaemonStands("no answer", 7));
     const restart = control.end("restart");
     await turn();
     world.alive.delete(7);
@@ -136,7 +148,7 @@ describe("the look for a daemon after a start that failed", () => {
 
   it("does not tell a page of a quit it was not refused by, whose answer went to its own dialog", async () => {
     const { world, control, look } = folder();
-    look.failed(new DaemonStands("no answer", 7));
+    look.load()(new DaemonStands("no answer", 7));
     world.names(7);
     world.alive.add(7);
     const quit = control.end("quit");
```

```aicd
verdict: fixed 8890e7fad
answer: the round's fix, applied as it stands. The new case of `test/daemon-look.test.ts` was shown red without its guard by the round (*Probes*) and was not broken again here. The built-app case now takes the same order of events: a page whose start waits, the quit, the page loaded once more, and then the sentence of how the quit ended; it passes, and the base's failure is the round's probe, part C. What holds the first load inside the window is the daemon stopped by SIGSTOP, for which its start waits until it gives up. The last sentence of `changelog.md` of a window opened under a complete quit holds as mended, and the rule of `docs/architecture.md` with it. The phase record quotes `return look.failed(error);` in a mutation claim of its own commit; HEAD holds `return failed(error);` there. Cases that drive another program: the built-app case as finding 1 gives it; none in `apps/desktop/test/daemon-look.test.ts`: a folder the case writes, and processes stood in for
```

### 3. The comment of `unquit` says that it gives nothing while a later quit is under way, and it gives the earlier quit's reason

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/daemon-control.ts:32`
evidence: executed the case "the reason a control gives while a later quit is under way" of the probe `test_tmp_refused.test.ts` (*Probes*), and `git grep -n unquit -- apps/desktop`
```

Why it matters: the sentence is the interface's promise to the next reader of `DaemonControl`. With a first quit that failed and a second one waiting, `unquit()` gave "the first quit's reason". The look is right only because it asks `ending()` first. Who reads `unquit` alone, trusting the comment, tells a person how an old quit ended while a new one runs. The condition was taken out as unreachable from the look, and the comment kept it. The search shows no other statement of it.

```diff
diff --git a/apps/desktop/src/main/daemon-control.ts b/apps/desktop/src/main/daemon-control.ts
index 2d502afc7..a35cfd8be 100644
--- a/apps/desktop/src/main/daemon-control.ts
+++ b/apps/desktop/src/main/daemon-control.ts
@@ -29,7 +29,7 @@ export interface DaemonControl<Found> {
   end(then: unknown, held?: unknown): Promise<DaemonEndAnswer>;
   /** Whether an end of the daemon that a person asked for is under way, a complete quit whose daemon has stopped and whose app has not quit yet among them. */
   ending(): boolean;
-  /** Why the last complete quit did not quit the app, or nothing where none ended so, or a later one is under way. */
+  /** Why the last complete quit that ended without quitting the app did not, or nothing where none ended so. While a later one is under way it still gives the earlier one's reason, so a reader asks `ending` first. */
   unquit(): Error | undefined;
 }
 
```

```aicd
verdict: fixed 8890e7fad
answer: the round's words, as they stand. `git grep -n unquit -- apps/desktop` prints no other statement of it, and its one reader, `daemon-look.ts`, asks `ending` first
```

## Confirmations

What matched: the change does what the issue asks. A process slow or held at its start, and one held later with its address already named, each have the window connect by itself, with the sentence gone (`apps/desktop/src/renderer/connect.ts#look`, and the build's case in `apps/desktop/test/window-without-daemon-app.test.ts`). A page refused by a complete quit that did not come is told in the built app (*Probes*, part A), but for finding 2. A process that ends is told within a look (part B).

What matched: the look stops, starts and signals nothing. `apps/desktop/src/main/daemon-look.ts#again` reads `daemon.json`, `daemon.lock` without its lock, and whether a process exists, by signal 0. A look and a load never run together in one page: the look begins only after the load's request failed, and ends at the daemon's `ready`.

What matched: one connection stands at a time. The earlier one is closed before the next is opened, and a closed one hands on no message. A daemon sends a client nothing before its `ready` (`apps/desktop/src/daemon/daemon-clients.ts#broadcast`), so the rule that anything else is no daemon's cuts off no daemon.

What matched: what worked before still works. A page whose load found its daemon takes the same steps in the same order as the base's `connect`, and a close loads the page again after a second.

What matched: each reader of a stop's rejection takes the new kind. `apps/desktop/src/main/daemon-control.ts#daemonControl` asks for `DaemonHeld`, which an ended wait's `DaemonStands` is not, so the dialog offers an end by force for the same rejections as before. `apps/desktop/src/main/daemon-files.ts` asks for `DaemonEnded` alone. Every other reader shows the message, which is unchanged but for the sentence of `silentSays`.

What matched: a number of a process is taken as evidence only to keep silent or to open a connection, and neither harms where another program has it. A number taken over keeps the old sentence, which `changelog.md` says. At an address that is no daemon's, the daemon's `ready` decides. Each number told comes from a rejection whose process was checked against the lock or had answered with the token.

What matched: the tests protect the change at the seams the diff touches. The build's claims for `daemon-look.ts`, `daemon-control.ts`, `connect.ts` and the two seams of `main.ts` hold by reading. The two it handed over were broken here and are red (*Probes*). Of the read for S8, the break shows the half on programs. The half on signals stands in the same list and the same line, and was read and not broken.

What matched: `changelog.md`, title and each sentence, holds against the code, with finding 2 as the one order of events in which its last sentence does not. `user-flow.md` draws what the code does.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so there is none to judge.

Cases that drive another program:

- `apps/desktop/test/window-without-daemon-app.test.ts` "connects by itself once the daemon goes on": the notes put into the main process and the page, and the read of the sentence, stand on a load whose start failed, shown reached by `app.until(SAYS_SILENT, …)` and by the wait of each `app.reload(SAYS_SILENT, …)`; the read that no `daemon.json` stands and each SIGCONT stand on a daemon that stopped, shown reached by `standsStill`, which reads `ps`; the read after three looks measures a span on purpose, and a late look makes it pass and not fail; the reads of the hellos, the programs, the signals and the load stand on the connected window, shown reached by the `app.until` on its lists; the last read stands on each holder of the folder ended, shown reached by the `until` that ends the holder at each poll
- `apps/desktop/test/held-daemon-app.test.ts` "is named by the window of an app whose daemon is held as it starts": the read of the status line stands on the failed start, shown reached by the wait for the sentence's opening words, and the holder's id by the `until` after it
- `apps/desktop/test/daemon-client.test.ts` "rejects at the end of the wait where the holder never answers", "fails with the process's id where the daemon outlives the wait" and "starts nothing where the stop of a daemon it replaces fails": each rejection stands on a stand-in that holds the folder or listens, shown reached by the waits of `silentHolder` and `standingIn`
- `apps/desktop/test/held-daemon.test.ts` "offers no end of one that is stopping already" and "offers no end of one that heard the ask", and `apps/desktop/test/held-daemon-guards.test.ts` "sends the one the person read of SIGKILL" and "signals nobody where the daemon began its stop since the offer": the stop or the end stands on a daemon that holds the folder, shown reached by the wait of `heldDaemon`, and in the first by the `until` on the `daemon.json` that went
- none in `apps/desktop/test/connect.test.ts`: the page's connection, with the main process, the socket and the clock stood in for; `apps/desktop/test/daemon-look.test.ts`: a folder the case writes, and processes stood in for; `apps/desktop/test/fixtures/stopped-at-start.cjs`: a preload by which a daemon stops its own process, read with the case it serves

## Nits

| What differs | Location |
|---|---|
| The phase record says that `## Rule changes` names no rule for *Scope* 2. Its first row does, and names the document the rule stands in | `agentory/threads/1798752124-the-window-says-what-is-so-now/trail/phases/phase-2.md` *What this phase found* |
| H1 gives a connection "where no complete quit is under way" and has the ask read `daemon.json` and whether the process exists. The build gives null during a restart too, and reads the id in `daemon.lock` where the named process has ended | `agentory/threads/1798752124-the-window-says-what-is-so-now/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck over the work item | `gaps.md`, row 1 | the broad run |

## Probes

Each ran in a clone of the target in the round's scratch folder, in `apps/desktop`. The probe file stays there.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app test/test_tmp_refused.test.ts`, the built app with `fixtures/stopped-at-start.cjs`, which has each daemon stop itself as it starts. Part A: a complete quit pressed after the failed start, and the page loaded again under it | the new page said "Owlery is quitting." and, 6.0 s later, that the process does not answer, so Owlery did not quit, and to choose the entry again |
| The same run, part B: the quit pressed again, the offer read, "Cancel" pressed, and the daemon let go by SIGCONT | the dialog said "and Owlery starts a new one"; 0.4 s after the SIGCONT the status line said that the process has ended and to quit Owlery and open it again; 12 s later nobody held the run folder and no `daemon.json` stood. Finding 1 |
| The same run, part C: the page loaded again, the quit pressed 1.5 s into the load's start, and the page loaded once more | "Owlery is quitting." stood for the 30 s watched and was still there after a further press of the entry had been offered the end. Finding 2 |
| The same file, "the reason a control gives while a later quit is under way", over `daemonControl` with its acts stood in for | `unquit()` gave the first quit's reason while `ending()` was true. Finding 3 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app --project daemon --project process test/window-without-daemon-app.test.ts test/daemon-client.test.ts -t "connects by itself once\|rejects at the end of the wait where the holder never answers"`, with two breaks at once. In `main.ts` the handler of `daemonAgain` asks `control.daemon()` before it answers with `look.again()` (`gaps.md` row 2) | red: "connects by itself once the daemon goes on" fails on `expect(await app.evaluateMain("globalThis.acts")).toEqual([])`, which lists a `spawn` for each daemon the look started |
| The same run, in `daemon-client.ts`: `ensureDaemon` rejects with `new DaemonStands(…, undefined)` (`gaps.md` row 3) | red: "rejects at the end of the wait where the holder never answers, names it by the id its file gives" fails on `expect(names).toBe(unnamed ? undefined : holder)`, with undefined in place of the id; its twin for a file that names nobody passes, as it should |
| `node scripts/test-in-electron.mjs --project logic test/daemon-look.test.ts` with finding 2's fix and without its guard, then with the guard over that file and `test/view-removal.test.ts`, `test/daemon-control.test.ts` and `test/connect.test.ts`; `tsc --noEmit` over the three fixes | the new case alone red, 8 passed; then 82 passed, exit 0; exit 0 |
