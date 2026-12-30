# Review round 6: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 626a4c3f2 against origin/release/next
```

The round reads phase 4 alone, `git diff 7e27dc2f0..626a4c3f2`. `<run>` below is `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target, and `<probe>` a file of the round's own there. No probe and no break signalled a process the round had not started. The breaks ran over copies of the module, in single cases whose signals go to a list.

Carried from earlier rounds and not read again: what a stop does once the daemon hears it, and how `apps/desktop/src/daemon/held-stop.ts` ends a stop that a call holds.

## Findings

### 1. "Cancel" while the app waits, and then "Quit Owlery Completely…" again, says "Owlery is quitting." for good, and the offer to end the process never comes

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/main/daemon-control.ts:63`, `apps/desktop/src/main/daemon-control.ts:70`, `apps/desktop/src/renderer/removal.ts:506`, `apps/desktop/test/daemon-control.test.ts:129`
evidence: executed `<run> <probe>` whose case presses "Quit", then "Cancel" after a second, then the entry and "Quit" again, against a daemon of the built app held at a pipe; and `<run> <probe>` with the two cases below over `daemon-control.ts` as it stands and over a copy with the repair
```

Why it matters: the first *Done when* item of #2173 asks that the entry says that the process does not answer and offers its end. Before this phase a stop of such a daemon was over in a second. It now takes about six seconds, and up to nine with an unsaved edit, in which the dialog shows a button that is off and no word. A person who takes that for a press that failed presses "Cancel" and chooses the entry again. The run shows what they get:

- The second press is answered at once with "Owlery is quitting.", since `quitting` is set until the first stop is over.
- The first press's answer, which names the process, belongs to an earlier opening, so `removal.ts:506` drops it.
- 16 seconds later the dialog still said "Owlery is quitting.", with the app and the daemon alive. Nothing was quitting. Only a third press leads to the offer.

"Restart Daemon…" chosen in place of the second quit gives the same sentence.

The same variable fails the other way round. `quitting` is cleared by the failure of any end, also a restart's (`daemon-control.ts:70`). A quit asked for while a restart waits is then no longer marked, and a load of the window during that quit is served: it starts a daemon behind the app that quits. The second case below shows it at the target, where the request for the daemon is taken and not refused.

The repair gives a press made while a complete quit is under way that quit's own answer, and lets only a quit clear its own mark. With it the 22 cases of the file and the three below passed; at the target the three failed. No case holds today what the dialog does with the answer of an earlier opening, so the built app's case takes the steps of the first bullet too.

```diff
--- a/apps/desktop/src/main/daemon-control.ts
+++ b/apps/desktop/src/main/daemon-control.ts
@@ export function daemonControl
   let quitting = false;
+  // The answer of the complete quit under way, which a press made meanwhile is given too: a person can press Cancel while the app waits and choose an entry again.
+  let under: Promise<DaemonEndAnswer> | undefined;
   let last: Promise<unknown> = Promise.resolve();
@@
-    async end(then, held) {
-      if (quitting) return QUITTING;
-      if (then !== "restart" && then !== "quit") return NEITHER;
-      if (held !== undefined && !(Number.isSafeInteger(held) && (held as number) > 0)) return NO_PROCESS;
-      quitting = then === "quit";
-      try {
-        await inTurn(held === undefined ? acts.stop : () => acts.force(held as number));
-      } catch (error) {
-        quitting = false;
-        if (error instanceof DaemonHeld) return { held: error.pid };
-        return error instanceof Error ? error.message : String(error);
-      }
-      if (then === "quit") acts.quit();
-      return null;
-    },
+    end(then, held) {
+      if (quitting) return under ?? Promise.resolve(QUITTING);
+      if (then !== "restart" && then !== "quit") return Promise.resolve(NEITHER);
+      if (held !== undefined && !(Number.isSafeInteger(held) && (held as number) > 0)) return Promise.resolve(NO_PROCESS);
+      const ended = (async (): Promise<DaemonEndAnswer> => {
+        try {
+          await inTurn(held === undefined ? acts.stop : () => acts.force(held as number));
+        } catch (error) {
+          if (then === "quit") [quitting, under] = [false, undefined];
+          if (error instanceof DaemonHeld) return { held: error.pid };
+          return error instanceof Error ? error.message : String(error);
+        }
+        if (then === "quit") {
+          under = undefined;
+          acts.quit();
+        }
+        return null;
+      })();
+      if (then === "quit") [quitting, under] = [true, ended];
+      return ended;
+    },
--- a/apps/desktop/test/daemon-control.test.ts
+++ b/apps/desktop/test/daemon-control.test.ts
@@ describe("daemonControl")
+  it.each(["restart", "quit"])("gives a %s asked for while a complete quit waits the answer of that quit, whose daemon did not hear it", async (then) => {
+    const stop = gate();
+    const { calls, control } = recorded([stop.promise]);
+    const first = control.end("quit");
+    const second = control.end(then);
+    stop.fail(new DaemonHeld(7));
+    expect([await first, await second]).toEqual([{ held: 7 }, { held: 7 }]);
+    expect(calls).toEqual(["stop"]);
+  });
+
+  it("starts no daemon behind a complete quit asked for while a restart waited whose daemon did not hear it", async () => {
+    const [first, second] = [gate(), gate()];
+    const { calls, control } = recorded([first.promise, second.promise]);
+    const restarted = control.end("restart");
+    const ended = control.end("quit");
+    first.fail(new DaemonHeld(7));
+    expect(await restarted).toEqual({ held: 7 });
+    await expect(control.daemon()).rejects.toThrow(new Error("Owlery is quitting."));
+    second.open();
+    expect(await ended).toBeNull();
+    expect(calls.filter((call) => call === "start")).toEqual([]);
+  });
```

```aicd
verdict: fixed fef4b7b61
answer: The control is repaired as the diff gives it: a press made while a complete quit waits for its stop is given that quit's answer, and only a quit clears its own mark. The three cases of the record stand in `apps/desktop/test/daemon-control.test.ts`, and the built app's case presses, closes the dialog, chooses the entry again and presses again. The replaced lines handled a press during a quit, whose sentence is dropped while the stop is waited for and kept once it has ended (the case "refuses a request for the daemon from the moment a complete quit begins"); a value that names neither, and one of `held` that names no process ("stops nothing and quits nothing at a request that names neither", "ends nothing and quits nothing at a request to end by force what is no process"); and a stop that failed ("does not quit where the stop of a complete quit failed"). Beside that, the dialog says from a press until its answer that Owlery waits, in the form the dialog of an answer has for its wait, and that closing the dialog does not take the press back (`apps/desktop/src/renderer/view/removal.ts#daemonWaits`). Seen red over copies: with "Owlery is quitting." given in place of the quit's answer both cases of the first title failed, and with a restart's failure clearing the mark the second case got a daemon in place of the refusal; c48166059 has that case say so and not time out. Cases that drive another program: `apps/desktop/test/held-daemon-app.test.ts` "is named at": the press at line 111 stands on the open dialog, shown reached by the wait at line 110; the press of "Cancel" at line 113 on the wait's words, by the wait at 112; the entry chosen at 115 on the closed dialog, by the wait at 114; the reads at 116 and 117 on the dialog's offer, by the wait in `asked`; the read of the ends at 121 on `untilGone`; none in `apps/desktop/test/daemon-control.test.ts`; `apps/desktop/test/view-removal.test.ts`: they call functions
location: `apps/desktop/src/renderer/view/removal.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/held-daemon-app.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 2. The sentence of a start tells the person to "open Owlery again" while Owlery is open, which does nothing

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/main/held-daemon.ts:53`, `apps/desktop/test/daemon-client.test.ts:181`, `apps/desktop/test/held-daemon-app.test.ts:135`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md:67`
evidence: executed `<run> <probe>` whose case holds the daemon at the app's start, reads the sentence, lets the daemon go on, waits for its `daemon.json`, has the app told of an open as a click on the Dock tells it, and reads the status line 5 seconds later; and `git grep -n -F "open Owlery again" -- docs apps/desktop/src apps/desktop/test agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs`
```

Why it matters: the window asks for the daemon once at its load and never again (`apps/desktop/src/renderer/renderer.ts`, `connect`). An open of an app that runs brings its window forward and loads nothing. At the commit before this phase the sentence said "Quit Owlery and open it again", which works. The new one drops the quit. S16 and S33 of `frame/design.md` promise a way out that opens Owlery.

In the run the daemon had come free, had written its `daemon.json` and held the folder in order. The window went on saying that the process does not answer. The person has then done what the sentence asked, reads it unchanged, and goes to its next part, "Quit Owlery Completely…". That stops a daemon that works, with every session it runs. The dialog names none of those sessions, because this window never got the daemon's lists: the run's dialog held no session part at all. The same comes on a slow Mac whose daemon needs more than ten seconds to start.

The search is a sample, by the sentence's words. It printed the places above, the second "and open Owlery again" of the same sentence, which stands after a complete quit and is right, S16, and two sentences of `apps/desktop/src/main/single-instance.ts` and its case, which an app that ended says.

```diff
--- a/apps/desktop/src/main/held-daemon.ts
+++ b/apps/desktop/src/main/held-daemon.ts
@@ export function silentSays
-Eject or disconnect that one, and open Owlery again. If the process still does not answer, ${end}.
+Eject or disconnect that one, then quit Owlery and open it again. If the process still does not answer, ${end}.
--- a/apps/desktop/test/daemon-client.test.ts
+++ b/apps/desktop/test/daemon-client.test.ts
@@ silentIn, and the same words in apps/desktop/test/held-daemon-app.test.ts:135
-Eject or disconnect that one, and open Owlery again.
+Eject or disconnect that one, then quit Owlery and open it again.
--- a/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md
+++ b/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md
@@
-    named -->|"You eject the disk and open Owlery again"| open
+    named -->|"You eject the disk, quit Owlery and open it again"| open
```

```aicd
verdict: fixed fef4b7b61
answer: The sentence says to eject or disconnect the disk or the folder, then to quit Owlery and open it again, in the code, both test files and the flow, and the policy says the same in both editions. The search of the finding still prints the second "and open Owlery again" of the sentence, which stands after a complete quit, in `apps/desktop/src/main/held-daemon.ts` and the two test files; the two sentences of `apps/desktop/src/main/single-instance.ts` and its case, which an app that ended says; S16 of `frame/design.md`, which the orchestrator writes; and this record. The sentence an app says where it cannot tell the process ("and try again") follows a press and stands. Cases that drive another program: none in `apps/desktop/test/daemon-client.test.ts`; `apps/desktop/test/held-daemon-app.test.ts`: the words of a sentence alone changed for this finding
location: `apps/desktop/src/main/held-daemon.ts`, `apps/desktop/test/daemon-client.test.ts`, `apps/desktop/test/held-daemon-app.test.ts`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. The dialog gives the cut of the running sessions as the price of the force alone, though they end after "Cancel" too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/removal.ts:258`, `apps/desktop/test/view-removal.test.ts:270`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md:15`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:13`
evidence: executed `git grep -n -F "stops by itself" -- docs apps/desktop/src apps/desktop/test agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs`; read `apps/desktop/src/main/held-daemon.ts:163`, `apps/desktop/src/daemon/main.ts:90`, and both pictures in `screenshots/`
```

Why it matters: the first press has sent the process a signal that waits in it. Once the process comes free, which can be hours after "Cancel", it stops as at any stop and ends every running session (S28). The dialog says of that way "The process then stops by itself, and Owlery starts a new one", and in the next paragraph of the other way "That cuts every running session". A person with an agent at work reads the two as a choice between keeping the session and losing it, presses "Cancel" to keep it, and loses it later with no question. What the force adds is that the sessions and the work under way are cut in the middle.

The search printed the four places and the rule of `docs/architecture.md`, which says it rightly and stays. Both pictures show the sentence and are taken again with it.

```diff
--- a/apps/desktop/src/renderer/view/removal.ts
+++ b/apps/desktop/src/renderer/view/removal.ts
@@ daemonSilent, and the same words in apps/desktop/test/view-removal.test.ts:270
-The process then stops by itself, and Owlery starts a new one.
+The process then stops by itself, which ends the running sessions too, and Owlery starts a new one.
--- a/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md
+++ b/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md
@@
-or you eject it, and the background process stops by itself"]
+or you eject it, and the background process stops by itself with its sessions"]
--- a/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md
+++ b/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md
@@
-Eject or disconnect that disk or folder, and the process stops by itself.
+Eject or disconnect that disk or folder, and the process stops by itself, with the running sessions.
```

```aicd
verdict: fixed fef4b7b61
answer: The texts are taken as given, the row of the dialog in `docs/design.md` and its Korean edition says it too, and both screenshots were taken again with the new sentence, committed in d071e89da. The search of the finding prints the places with the new words, the rule of `docs/architecture.md`, which says it rightly, the comment at the top of `apps/desktop/test/held-daemon-guards.test.ts`, which speaks of a daemon that is not signalled, and this record. Cases that drive another program: none in `apps/desktop/test/view-removal.test.ts`: its cases call functions
location: `apps/desktop/src/renderer/view/removal.ts`, `apps/desktop/test/view-removal.test.ts`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/user-flow.md`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/screenshots/`
```

### 4. Two sentences of the release note say more than the tree holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:13`, `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:20`
evidence: read `apps/desktop/src/main/held-daemon.ts:191`, `apps/desktop/src/daemon/daemon-children.ts:108`, `apps/desktop/src/renderer/view/removal.ts:259`
```

Why it matters: the release note is what a person reads before they press "End It".

- "Your work items, their folders and their branches stay." The one that is being made, deleted or settled at that moment is cut half way, as the dialog says with "Every other work item".
- "Owlery says so after five seconds and stays open." The press first looks twice, a second apart, then waits five seconds, and then gives the programs of the process one more second, so the sentence comes after about seven.

```diff
--- a/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md
+++ b/agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md
@@
-Your work items, their folders and their branches stay.
+Every other work item, its folder and its branch stay as they are.
@@
-Owlery says so after five seconds and stays open.
+Owlery says so after about seven seconds and stays open.
```

```aicd
verdict: fixed fef4b7b61
answer: Both sentences are taken as given.
```

## Confirmations

What matched: whether the change does what #2173 asks holds but for the order of presses of finding 1 and the sentence of finding 2. Read in the case of each menu entry with a daemon that is held, that answers late, that is stopping already, that nobody has, whose id cannot be told, that ends between the offer and the press, and that macOS keeps, at `apps/desktop/src/main/daemon-client.ts:223` and `apps/desktop/src/main/held-daemon.ts:163` and `:191`.

What matched: whether what worked before still works holds. A daemon that answers is stopped as before at `daemon-client.ts:227`, and a run folder nobody holds signals nobody. An update, a plain quit, and a logout or shutdown of the Mac call no stop (`apps/desktop/src/main/main.ts:127` and `:395`), so a silent daemon holds none of them up.

What matched: whether the tests protect the change holds for whom the module signals, by the three breaks below, and by the build's list of guards taken out, which the round read against the cases. It does not hold for the dialog's answer of an earlier opening, which finding 1 takes.

The process that is signalled. The round went through a reused id, a clock set back, a restored or copied run folder, two run folders, a daemon that takes the folder between the looks or while the programs are listed, and an id the file does not give. In each the lock, the two looks, the start of the process against the time of the file, and the look right before the signal leave nobody or the daemon that stands. One case is left, a run folder on a network home folder that two Macs hold at once, and it is a row of *Not judged*.

The daemon that works. One that comes back at the press has the waiting signal first, writes the line of its stop, and is given its 15 seconds. A Mac that slept through the wait gets the offer too early, and the press then finds the stop begun or the process gone.

"Every other work item, its folder and its branch stay as they are" holds in the dialog: the end touches no file, and a git that removes or makes a folder is left to end.

Cases that drive another program:

- `apps/desktop/test/held-daemon.test.ts` "offers its end after five seconds": the ask at line 44 stands on the stand-in's hold, shown reached by the wait in `apps/desktop/test/held-daemon-process.ts:57`; the reads at 53 and 54 stand on the ends awaited at 51 to 53
- `apps/desktop/test/held-daemon.test.ts` "lets it stop by itself": the release at line 62 stands on the pipe's reader, shown reached by the wait in `freed`; the reads after it stand on the end awaited at 63
- `apps/desktop/test/held-daemon.test.ts` "stops one whose thread comes free three seconds after": the thread comes free 3 seconds after the ask, and the signal, sent about a second after it, is waited for until the sixth, so a stand-in 2 seconds later still hears it in time; the read at 79 stands on the end awaited at 78
- `apps/desktop/test/held-daemon.test.ts` "stops at a %s one that answers its hello two seconds late", "offers no end of one that is stopping already" and "offers no end of one that heard the ask": the reads stand on the end, on the noted signal awaited at 98, and on the refusal
- `apps/desktop/test/held-daemon-guards.test.ts`, each case with a stand-in: the act stands on the stand-in's hold, awaited, and where a second takes the folder on the first one's end, awaited
- `apps/desktop/test/held-daemon-app.test.ts` "is named at" and "is named by the window of an app": each press stands on the dialog or the held daemon, shown reached by the waits in `hold` and `asked` and at lines 133 to 138; the reads of the ends stand on `untilGone`
- `apps/desktop/test/daemon-client.test.ts` "rejects at the end of the wait" and "names its own daemon", and `apps/desktop/test/run-folder-hold.test.ts` "gives the id a holder wrote" and "gives no id": each stands on the holder's lock, awaited before it
- `apps/desktop/test/screenshots-daemon.ts`: its shot stands on the dialog's words, shown reached by the wait at line 24
- none in `apps/desktop/test/daemon-control.test.ts`, `apps/desktop/test/stop-record.test.ts`, `apps/desktop/test/view-removal.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/fixtures/held-daemon.cjs` and `apps/desktop/test/fixtures/held-at-pipe.cjs`: they call functions with stand-ins, list the views, or are the stand-ins

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, and the phase adds the dialog's second paragraph where the dialog stands.

One subject: `apps/desktop/test/screenshots-views.ts` is the list of the screenshot run's views, and the phase adds one name to it, with the view itself in a file of its own.

One subject: `apps/desktop/test/daemon-release-close.test.ts` and `apps/desktop/test/settle.test.ts` grew in the phases below this one, and the round of those phases answers for them.

The lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints:

- `gated`, `apps/desktop/test/daemon-files-starts.test.ts:126`: it stands, since the mark it reads is macOS's own. The phase does not touch it.
- `unreached`, `HeldDaemon` and `Started` of `apps/desktop/test/held-daemon-process.ts`: types of the helper's own arguments and answers, with no case to reach them.
- `unreached`, `VIEWS` of `apps/desktop/test/screenshots.ts`: the screenshot command reads it, and `apps/desktop/test/screenshot-command.test.ts` through that command.

Both editions of the changed policy say one thing, and `docs/design.md` with its Korean edition describes the dialog as it is drawn. Both pictures show the two paragraphs, the sessions and both buttons whole.

## Nits

| What differs | Location |
|---|---|
| The way back into Owlery in S16 is written as "to open Owlery again", which finding 2 makes a quit and an open | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the lock on a network home folder that two Macs use at once is seen on both. Where it is, the file names a process of the other Mac, and a process of the person's here with the same id that began before the file was written would be sent SIGTERM at the first press, with no offer before it. The round had no such folder | `apps/desktop/src/main/held-daemon.ts:90` | the orchestrator, as a limit to sort |
| How a disk that fails, or a network folder of another kind than NFS, takes the SIGKILL | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/frame/grounding.md` F7 | a person who has such a disk, as F7 says |

## Probes

| Command | Result |
|---|---|
| `<run> <probe>`, the built app with a daemon held by `apps/desktop/test/fixtures/held-at-pipe.cjs`: "Quit Owlery Completely…", "Quit", "Cancel" after a second, the entry and "Quit" again | a second later and 16 seconds later the dialog held "Owlery is quitting." and its first words, and the app and the daemon were alive |
| `<run> <probe>`, the built app with its daemon held at its start by a pipe in the place of an archive's `manifest.json`, then let go | the daemon wrote its `daemon.json` and lived; 5 seconds after an `activate` of the app the status line still said that the process does not answer; the dialog of the menu's entry named no session |
| `<run>` of `apps/desktop/test/daemon-control.test.ts` with the three cases of finding 1, over the file at the target and over a copy with the repair | at the target 3 failed and 22 passed, two with "Owlery is quitting." in place of the process and one whose request for the daemon was not refused; with the repair 25 passed |
| `<run>` of single cases of `apps/desktop/test/held-daemon-guards.test.ts` over a copy without the look right before the signal | "signals nobody where another daemon takes the folder while it lists what the first had started" failed |
| The same over a copy that does not compare the start of the process with the time of the file | "where the file names a process that began after the file was written" failed |
| The same over a copy that does not read a stop that began since the offer | "signals nobody where the daemon began its stop since the offer" failed |
